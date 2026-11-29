import { ApiRecipeSchema, ApiResponseSchema, type ApiRecipe, type ApiResponse, type RecipeRequest } from "./schema.ts";

export class RecipeApiError extends Error {
  readonly status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.status = status;
  }
}

/** Web ve mobil uygulamanın backend'e tarif isteği gönderdiği tek fonksiyon. */
export async function fetchRecipes(baseUrl: string, req: RecipeRequest, signal?: AbortSignal): Promise<ApiResponse> {
  let res: Response;
  try {
    res = await fetch(`${baseUrl.replace(/\/$/, "")}/api/recipes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(req),
      signal,
    });
  } catch {
    throw new RecipeApiError("Sunucuya ulaşılamadı. İnternet bağlantını ve sunucu adresini kontrol et.");
  }
  const body: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    const msg = (body as { error?: string } | null)?.error ?? "Tarif oluşturulamadı, lütfen tekrar dene.";
    throw new RecipeApiError(msg, res.status);
  }
  return ApiResponseSchema.parse(body);
}

/**
 * Akışlı istek: sunucu her tarifi hazır olur olmaz gönderir, onRecipe hemen çağrılır.
 * Tarayıcı akışı desteklemiyorsa normal isteğe düşer.
 */
export async function fetchRecipesStream(
  baseUrl: string,
  req: RecipeRequest,
  onRecipe: (r: ApiRecipe) => void,
  signal?: AbortSignal,
): Promise<ApiRecipe[]> {
  let res: Response;
  try {
    res = await fetch(`${baseUrl.replace(/\/$/, "")}/api/recipes/stream`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "text/event-stream" },
      body: JSON.stringify(req),
      signal,
    });
  } catch {
    throw new RecipeApiError("Sunucuya ulaşılamadı. İnternet bağlantını ve sunucu adresini kontrol et.");
  }
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { error?: string } | null;
    throw new RecipeApiError(body?.error ?? "Tarif oluşturulamadı, lütfen tekrar dene.", res.status);
  }
  if (!res.body) {
    const { recipes } = await fetchRecipes(baseUrl, req, signal);
    recipes.forEach(onRecipe);
    return recipes;
  }
  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  const recipes: ApiRecipe[] = [];
  let buf = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += value;
    let sep: number;
    while ((sep = buf.indexOf("\n\n")) >= 0) {
      const chunk = buf.slice(0, sep);
      buf = buf.slice(sep + 2);
      const event = /^event: (.*)$/m.exec(chunk)?.[1];
      const data = /^data: (.*)$/m.exec(chunk)?.[1];
      if (!event || data === undefined) continue;
      const payload: unknown = JSON.parse(data);
      if (event === "recipe") {
        const r = ApiRecipeSchema.safeParse(payload);
        if (r.success) {
          recipes.push(r.data);
          onRecipe(r.data);
        }
      } else if (event === "error") {
        const e = payload as { error?: string; status?: number };
        if (recipes.length === 0) throw new RecipeApiError(e.error ?? "Tarif oluşturulamadı.", e.status);
      }
    }
  }
  return recipes;
}
