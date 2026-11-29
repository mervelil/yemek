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
