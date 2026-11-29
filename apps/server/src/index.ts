import Anthropic from "@anthropic-ai/sdk";
import express, { type NextFunction, type Request, type Response } from "express";
import { RecipeRequestSchema } from "@buzdolabi/shared";
import { MODEL, RecipeGenerationError, generateRecipes } from "./recipes.ts";
import { findRecipeVideo } from "./youtube.ts";

const app = express();
app.use(express.json({ limit: "20kb" }));

// Basit CORS: web uygulaması farklı porttan istek atar
const allowed = (process.env.ALLOWED_ORIGINS ?? "").split(",").map((s) => s.trim()).filter(Boolean);
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && (allowed.length === 0 || allowed.includes(origin))) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    res.setHeader("Access-Control-Allow-Methods", "POST, GET, OPTIONS");
  }
  if (req.method === "OPTIONS") return void res.sendStatus(204);
  next();
});

// IP başına dakikada 10 istek: API faturasını korur
const hits = new Map<string, number[]>();
function rateLimit(req: Request, res: Response, next: NextFunction) {
  const key = req.ip ?? "?";
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < 60_000);
  if (recent.length >= 10) return void res.status(429).json({ error: "Çok fazla istek gönderdin, bir dakika sonra tekrar dene." });
  recent.push(now);
  hits.set(key, recent);
  next();
}

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, model: MODEL });
});

function apiErrorResponse(err: unknown): { status: number; error: string } {
  if (err instanceof RecipeGenerationError) return { status: err.status, error: err.message };
  if (err instanceof Anthropic.AuthenticationError) {
    console.error("ANTHROPIC_API_KEY geçersiz ya da tanımlı değil");
    return { status: 500, error: "Sunucu yapılandırması eksik." };
  }
  if (err instanceof Anthropic.RateLimitError) return { status: 429, error: "Şu an çok yoğunuz, biraz sonra tekrar dene." };
  if (err instanceof Anthropic.APIError) {
    console.error(`Claude API hatası ${err.status}:`, err.message);
    return { status: 502, error: "Tarif servisi şu an yanıt vermiyor, tekrar dene." };
  }
  console.error(err);
  return { status: 500, error: "Beklenmeyen bir hata oluştu." };
}

// YOUTUBE_API_KEY varsa tarife gerçek bir video ekler (hata olursa atlanır)
async function withVideo<T extends { title: string }>(r: T) {
  const video = await findRecipeVideo(r.title);
  return video ? { ...r, video } : r;
}

app.post("/api/recipes", rateLimit, async (req, res) => {
  const parsed = RecipeRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    return void res.status(400).json({ error: "En az bir malzeme yazmalısın (en fazla 30)." });
  }
  try {
    const { recipes } = await generateRecipes(parsed.data);
    res.json({ recipes: await Promise.all(recipes.map(withVideo)) });
  } catch (err) {
    const { status, error } = apiErrorResponse(err);
    res.status(status).json({ error });
  }
});

// Akışlı uç nokta (Server-Sent Events): her tarif hazır olur olmaz "recipe" olayı olarak gönderilir
app.post("/api/recipes/stream", rateLimit, async (req, res) => {
  const parsed = RecipeRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    return void res.status(400).json({ error: "En az bir malzeme yazmalısın (en fazla 30)." });
  }
  res.writeHead(200, { "Content-Type": "text/event-stream; charset=utf-8", "Cache-Control": "no-cache", Connection: "keep-alive" });
  const send = (event: string, data: unknown) => res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  const ctrl = new AbortController();
  res.on("close", () => ctrl.abort());
  const pending: Promise<void>[] = [];
  try {
    await generateRecipes(parsed.data, (r) => pending.push(withVideo(r).then((v) => void send("recipe", v))), ctrl.signal);
    await Promise.all(pending);
    send("done", {});
  } catch (err) {
    if (!ctrl.signal.aborted) send("error", apiErrorResponse(err));
  }
  res.end();
});

const port = Number(process.env.PORT ?? 8787);
app.listen(port, () => {
  console.log(`Tarif sunucusu http://localhost:${port} adresinde (${MODEL})`);
  if (!process.env.ANTHROPIC_API_KEY && !process.env.ANTHROPIC_AUTH_TOKEN) {
    console.warn("Uyarı: ANTHROPIC_API_KEY tanımlı değil. apps/server/.env dosyasına ekle (bkz. .env.example).");
  }
});
