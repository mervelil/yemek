import Anthropic from "@anthropic-ai/sdk";
import { RecipeResponseSchema, SYSTEM_PROMPT, buildUserPrompt, reconcileRecipes, type RecipeRequestSchema, type RecipeResponse } from "@buzdolabi/shared";
import { z } from "zod";

const client = new Anthropic();
export const MODEL = process.env.CLAUDE_MODEL ?? "claude-opus-5-5";

// Structured outputs için JSON şeması (zod'dan üretiliyor, $schema anahtarı gerekmiyor)
const { $schema: _ignored, ...RESPONSE_JSON_SCHEMA } = z.toJSONSchema(RecipeResponseSchema) as Record<string, unknown>;

export class RecipeGenerationError extends Error {
  constructor(message: string, readonly status = 502) {
    super(message);
  }
}

export async function generateRecipes(req: z.output<typeof RecipeRequestSchema>): Promise<RecipeResponse> {
  const response = await client.beta.messages.create({
    model: MODEL,
    max_tokens: 16000,
    // Güvenlik sınıflandırıcısı nadiren yanlış reddederse aynı istek otomatik olarak yedek modelde çalışır
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: {
      effort: "medium",
      format: { type: "json_schema", schema: RESPONSE_JSON_SCHEMA },
    },
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: buildUserPrompt(req) }],
  });

  if (response.stop_reason === "refusal") {
    throw new RecipeGenerationError("Bu malzemelerle tarif oluşturamadım. Malzeme listesini değiştirip tekrar dener misin?", 422);
  }
  if (response.stop_reason === "max_tokens") {
    throw new RecipeGenerationError("Tarif yanıtı yarım kaldı, lütfen tekrar dene.");
  }

  const text = response.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("");
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new RecipeGenerationError("Yapay zekâ yanıtı okunamadı, lütfen tekrar dene.");
  }
  const result = RecipeResponseSchema.safeParse(parsed);
  if (!result.success) throw new RecipeGenerationError("Yapay zekâ yanıtı beklenen biçimde değil, lütfen tekrar dene.");
  // Modelin "dolapta var" işaretlerine güvenme: kullanıcının gerçek listesine göre yeniden hesapla
  const recipes = reconcileRecipes(result.data.recipes, req.ingredients, req.strict);
  if (recipes.length === 0) {
    throw new RecipeGenerationError("Bu malzemelerle uygun tarif çıkmadı. Birkaç malzeme daha ekleyip tekrar dener misin?", 422);
  }
  return { recipes };
}
