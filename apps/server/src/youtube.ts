import type { RecipeVideo } from "@buzdolabi/shared";

const API_KEY = process.env.YOUTUBE_API_KEY;

/**
 * YOUTUBE_API_KEY tanımlıysa YouTube Data API ile yemeğin en alakalı Türkçe videosunu bulur.
 * Anahtar yoksa ya da arama başarısız olursa undefined döner; uygulama o zaman arama bağlantısı gösterir.
 */
export async function findRecipeVideo(dishTitle: string): Promise<RecipeVideo | undefined> {
  if (!API_KEY) return undefined;
  const params = new URLSearchParams({
    part: "snippet",
    type: "video",
    maxResults: "1",
    q: `${dishTitle} tarifi`,
    relevanceLanguage: "tr",
    regionCode: "TR",
    safeSearch: "strict",
    videoEmbeddable: "true",
    key: API_KEY,
  });
  try {
    const res = await fetch(`https://www.googleapis.com/youtube/v3/search?${params}`, { signal: AbortSignal.timeout(4000) });
    if (!res.ok) {
      console.warn(`YouTube araması başarısız: HTTP ${res.status}`);
      return undefined;
    }
    const data = (await res.json()) as { items?: { id?: { videoId?: string }; snippet?: { title?: string } }[] };
    const item = data.items?.[0];
    const id = item?.id?.videoId;
    if (!id) return undefined;
    return { url: `https://www.youtube.com/watch?v=${id}`, title: item?.snippet?.title ?? dishTitle };
  } catch (err) {
    console.warn("YouTube araması başarısız:", err instanceof Error ? err.message : err);
    return undefined;
  }
}
