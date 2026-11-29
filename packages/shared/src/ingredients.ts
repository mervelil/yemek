/** Serbest metni ("domates, 2 yumurta\nbiber") temiz malzeme listesine çevirir. */
export function parseIngredients(text: string): string[] {
  return text
    .split(/[,;\n]+/)
    .map((s) => s.trim().toLocaleLowerCase("tr-TR").replace(/\s+/g, " "))
    .filter((s) => s.length > 0);
}

/** Listeye yeni malzeme ekler; Türkçe büyük/küçük harf duyarsız tekrarları atar. */
export function addIngredients(current: string[], text: string): string[] {
  const seen = new Set(current.map((c) => c.toLocaleLowerCase("tr-TR")));
  const next = [...current];
  for (const item of parseIngredients(text)) {
    if (!seen.has(item)) {
      seen.add(item);
      next.push(item);
    }
  }
  return next;
}

export const SUGGESTED_INGREDIENTS = [
  "yumurta", "domates", "soğan", "biber", "patates", "kıyma", "tavuk göğsü",
  "pirinç", "bulgur", "makarna", "yoğurt", "peynir", "kabak", "patlıcan",
  "nohut", "mercimek", "sarımsak", "maydanoz", "limon", "tereyağı",
];
