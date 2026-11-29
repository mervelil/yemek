import { test } from "node:test";
import assert from "node:assert/strict";
import { addIngredients, parseIngredients } from "./ingredients.ts";

test("virgül ve satır sonuna göre ayırır, Türkçe küçük harfe çevirir", () => {
  assert.deepEqual(parseIngredients("Domates, İNCE  bulgur\nISPANAK;"), ["domates", "ince bulgur", "ıspanak"]);
});

test("tekrar eden malzemeleri eklemez", () => {
  assert.deepEqual(addIngredients(["yumurta"], "Yumurta, peynir, peynir"), ["yumurta", "peynir"]);
});

import { recipeVideoLink, youtubeSearchUrl } from "./youtube.ts";

test("YouTube arama bağlantısı Türkçe karakterleri kodlar", () => {
  assert.equal(youtubeSearchUrl("Kuru Fasulye"), "https://www.youtube.com/results?search_query=Kuru%20Fasulye%20tarifi");
});

test("backend video bulduysa onu kullanır", () => {
  const v = { url: "https://www.youtube.com/watch?v=abc", title: "x" };
  assert.equal(recipeVideoLink({ title: "Menemen", video: v }).url, v.url);
  assert.match(recipeVideoLink({ title: "Menemen" }).url, /results\?search_query=Menemen/);
});

import { ingredientEmoji, stepMinutes } from "./cooking.ts";

test("malzeme ikonları", () => {
  assert.equal(ingredientEmoji("Yeşil Biber"), "🫑");
  assert.equal(ingredientEmoji("tavuk göğsü"), "🍗");
  assert.equal(ingredientEmoji("kinoa"), "🫙");
});

test("adımdaki süreyi bulur", () => {
  assert.equal(stepMinutes("25-30 dakika kızarana kadar pişirin"), 30);
  assert.equal(stepMinutes("Kısık ateşte 1 saat pişirin"), 60);
  assert.equal(stepMinutes("Servis edin"), null);
});

import { inFridge, isStaple, reconcileRecipes } from "./reconcile.ts";

test("dolap eşleşmesi", () => {
  assert.ok(inFridge("yeşil biber", ["biber"]));
  assert.ok(inFridge("kaşar peyniri", ["kaşar"]));
  assert.ok(inFridge("peynir", ["kaşar peyniri"]));
  assert.ok(!inFridge("domates salçası", ["domates"]));
  assert.ok(!inFridge("yoğurt", ["kıyma", "patates"]));
  assert.ok(isStaple("tuz, karabiber, pul biber"));
  assert.ok(!isStaple("tereyağı"));
});

test("dolapta olmayan malzeme eksik sayılır, sadece elimdekiler modunda tarif elenir", () => {
  const r = {
    title: "Maydanozlu patates", description: "", category: "Meze", difficulty: "kolay" as const, prepMinutes: 5, cookMinutes: 20, servings: 2,
    ingredients: [{ name: "patates", amount: "3", fromFridge: true }, { name: "maydanoz", amount: "yarım demet", fromFridge: true }, { name: "tuz", amount: "", fromFridge: true }],
    missingIngredients: [], steps: [], tips: [],
  };
  const [fixed] = reconcileRecipes([r], ["patates", "kıyma"], false);
  assert.deepEqual(fixed.missingIngredients, ["maydanoz"]);
  assert.equal(fixed.ingredients[1].fromFridge, false);
  assert.equal(fixed.ingredients[2].fromFridge, false);
  assert.equal(reconcileRecipes([r], ["patates", "kıyma"], true).length, 0);
});

test("akıştaki yarım JSON'dan tamamlanan tarifler çıkarılır", async () => {
  const { extractCompletedRecipes } = await import("./stream.ts");
  const partial = '{"recipes":[{"title":"Menemen","steps":["a {b}","c \\"d\\""]},{"title":"Çor';
  assert.deepEqual(extractCompletedRecipes(partial), [{ title: "Menemen", steps: ["a {b}", 'c "d"'] }]);
  assert.equal(extractCompletedRecipes('{"reci').length, 0);
});

test("eksik ana malzeme (yoğurt) olan tarif elenir, küçük eksik (maydanoz) kalır", async () => {
  const { reconcileRecipes } = await import("./reconcile.ts");
  const mk = (title: string, names: string[]) => ({ title, description: "", category: "", difficulty: "kolay" as const, prepMinutes: 1, cookMinutes: 1, servings: 2, ingredients: names.map((name) => ({ name, amount: "1", fromFridge: true })), missingIngredients: [], steps: [], tips: [] });
  const out = reconcileRecipes([mk("Yoğurtlu", ["kıyma", "yoğurt"]), mk("Köfte", ["kıyma", "maydanoz"])], ["kıyma", "soğan"], false);
  assert.deepEqual(out.map((r) => r.title), ["Köfte"]);
});
