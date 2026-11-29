import { ApiResponseSchema, type ApiResponse, type RecipeRequest } from "./schema.ts";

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
