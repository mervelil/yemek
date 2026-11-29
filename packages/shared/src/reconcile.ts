import type { Recipe } from "./schema.ts";

const norm = (s: string) => s.toLocaleLowerCase("tr-TR").replace(/\s+/g, " ").trim();

/** Evde olduğu varsayılan temel malzemeler: eksik sayılmaz. */
const STAPLES = ["tuz", "karabiber", "pul biber", "toz biber", "kırmızı toz biber", "kimyon", "kuru nane", "su", "sıcak su",
  "sıvı yağ", "ayçiçek yağı", "zeytinyağı", "zeytin yağı", "yağ", "şeker", "toz şeker", "un", "sirke", "baharat"];

export function isStaple(name: string): boolean {
  const n = norm(name);
  // "tuz, karabiber, pul biber" gibi birleşik satırlar: her parçası temel malzemeyse temel say
  const parts = n.split(/,| ve /).map((p) => p.trim()).filter(Boolean);
  return parts.length > 0 && parts.every((p) => STAPLES.some((s) => p === s || p.endsWith(" " + s) || p === s + "lar"));
}

/** Malzeme dolapta var mı? "biber" ↔ "yeşil biber", "kaşar" ↔ "kaşar peyniri" gibi eşleşmeleri kabul eder. */
/** "domates salçası", "limon suyu" gibi türev ürünler, ana malzeme dolapta diye dolapta sayılmaz. */
const PRODUCT_WORDS = ["salçası", "suyu", "sosu", "ezmesi", "unu", "yağı", "sirkesi", "kabuğu", "tozu", "püresi"];

export function inFridge(name: string, fridge: string[]): boolean {
  const n = norm(name);
  const nWords = n.split(" ");
  if (nWords.length > 1 && PRODUCT_WORDS.includes(nWords[nWords.length - 1]) && !fridge.some((f) => norm(f) === n)) return false;
  return fridge.some((raw) => {
    const f = norm(raw);
    if (!f) return false;
    const words = n.split(" ");
    return n === f || words.includes(f) || n.startsWith(f + " ") || f.split(" ").every((w) => words.includes(w)) || f.startsWith(n + " ") || (n.length >= 4 && !n.includes(" ") && f.split(" ").some((w) => w.startsWith(n)));
  });
}

/**
 * Modelin cevabını kullanıcının gerçek dolabına göre düzeltir: "dolapta var" işaretini ve eksik listesini
 * yeniden hesaplar. Sadece elimdekiler seçiliyse eksik malzemesi olan tarifleri eler.
 */
// Eksikse tarifin özü değişen ana malzemeler: bunlar dolapta yoksa tarif hiç önerilmez
const MAIN_WORDS = ["kıyma", "et", "dana", "kuzu", "tavuk", "hindi", "balık", "somon", "ton", "karides", "sucuk", "pastırma", "yoğurt", "süt", "peynir", "kaşar", "lor", "krema", "tereyağı", "yumurta", "pirinç", "bulgur", "makarna", "mercimek", "nohut", "fasulye"];
function isMain(name: string): boolean {
  const first = name.toLocaleLowerCase("tr").trim().split(/\s+/)[0] ?? "";
  return MAIN_WORDS.some((w) => first === w || (w.length > 3 && first.startsWith(w)));
}

export function reconcileRecipes(recipes: Recipe[], fridge: string[], strict: boolean): Recipe[] {
  const out: Recipe[] = [];
  for (const r of recipes) {
    const ingredients = r.ingredients.map((i) => ({ ...i, fromFridge: !isStaple(i.name) && inFridge(i.name, fridge) }));
    const missing = ingredients.filter((i) => !i.fromFridge && !isStaple(i.name)).map((i) => i.name);
    const usesFridge = ingredients.some((i) => i.fromFridge);
    if (!usesFridge) continue;
    if (strict ? missing.length > 0 : missing.length > 2) continue;
    if (missing.some(isMain)) continue;
    out.push({ ...r, ingredients, missingIngredients: missing });
  }
  return out;
}
