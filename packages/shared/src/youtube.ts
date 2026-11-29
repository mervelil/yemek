/** Yemeğin adıyla YouTube araması açan bağlantı. Video adresi uydurmamak için her zaman arama sayfasına gider. */
export function youtubeSearchUrl(dishTitle: string): string {
  const q = `${dishTitle.trim()} tarifi`;
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;
}

/** Tarif için gösterilecek video bağlantısı: backend gerçek bir video bulduysa o, yoksa arama sayfası. */
export function recipeVideoLink(recipe: { title: string; video?: { url: string; title: string } }): { url: string; label: string } {
  return recipe.video
    ? { url: recipe.video.url, label: "YouTube'da videosunu izle" }
    : { url: youtubeSearchUrl(recipe.title), label: "YouTube'da videosunu ara" };
}
