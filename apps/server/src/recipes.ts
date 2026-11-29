import Anthropic from "@anthropic-ai/sdk";
import {
  RecipeResponseSchema, RecipeSchema, SYSTEM_PROMPT, buildUserPrompt, extractCompletedRecipes, reconcileRecipes,
  type Recipe, type RecipeRequestSchema, type RecipeResponse,
} from "@buzdolabi/shared";
import { z } from "zod";

const client = new Anthropic();
export const MODEL = process.env.CLAUDE_MODEL || "claude-opus-5-5";
// Tarif yazmak derin akıl yürütme istemez: düşük efor bekleme süresini belirgin kısaltır
const EFFORTS = ["low", "medium", "high"] as const;
const EFFORT = EFFORTS.find((e) => e === process.env.RECIPE_EFFORT) ?? "low";

// Structured outputs için JSON şeması (zod'dan üretiliyor, $schema anahtarı gerekmiyor)
const { $schema: _ignored, ...RESPONSE_JSON_SCHEMA } = z.toJSONSchema(RecipeResponseSchema) as Record<string, unknown>;

export class RecipeGenerationError extends Error {
  constructor(message: string, readonly status = 502) {
    super(message);
  }
}

type Req = z.output<typeof RecipeRequestSchema>;

/**
 * Tarifleri akışla üretir: her tarif yazılıp bittiği anda (dolap kontrolünden geçerse) onRecipe çağrılır.
 * Böylece kullanıcı ilk tarifi üçünün bitmesini beklemeden görür.
 */
export async function generateRecipes(req: Req, onRecipe?: (r: Recipe) => void, signal?: AbortSignal): Promise<RecipeResponse> {
  const stream = client.beta.messages.stream(
    {
      model: MODEL,
      max_tokens: 16000,
      // Güvenlik sınıflandırıcısı nadiren yanlış reddederse aynı istek otomatik olarak yedek modelde çalışır
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: {
        effort: EFFORT,
        format: { type: "json_schema", schema: RESPONSE_JSON_SCHEMA },
      },
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: buildUserPrompt(req) }],
    },
    { signal },
  );

  const recipes: Recipe[] = [];
  let text = "";
  let seen = 0;
  stream.on("text", (delta) => {
    text += delta;
    const done = extractCompletedRecipes(text);
    for (; seen < done.length; seen++) {
      const r = RecipeSchema.safeParse(done[seen]);
      if (!r.success) continue;
      // Modelin "dolapta var" işaretlerine güvenme: kullanıcının gerçek listesine göre yeniden hesapla
      const [ok] = reconcileRecipes([r.data], req.ingredients, req.strict);
      if (ok) {
        recipes.push(ok);
        onRecipe?.(ok);
      }
    }
  });

  const response = await stream.finalMessage();
  if (response.stop_reason === "refusal" && recipes.length === 0) {
    throw new RecipeGenerationError("Bu malzemelerle tarif oluşturamadım. Malzeme listesini değiştirip tekrar dener misin?", 422);
  }
  if (response.stop_reason === "max_tokens" && recipes.length === 0) {
    throw new RecipeGenerationError("Tarif yanıtı yarım kaldı, lütfen tekrar dene.");
  }
  if (recipes.length === 0) {
    throw new RecipeGenerationError("Bu malzemelerle uygun tarif çıkmadı. Birkaç malzeme daha ekleyip tekrar dener misin?", 422);
  }
  return { recipes };
}
