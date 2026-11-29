import { test } from "node:test";
import assert from "node:assert/strict";
import { addIngredients, parseIngredients } from "./ingredients.ts";

test("virgül ve satır sonuna göre ayırır, Türkçe küçük harfe çevirir", () => {
  assert.deepEqual(parseIngredients("Domates, İNCE  bulgur\nISPANAK;"), ["domates", "ince bulgur", "ıspanak"]);
});

test("tekrar eden malzemeleri eklemez", () => {
  assert.deepEqual(addIngredients(["yumurta"], "Yumurta, peynir, peynir"), ["yumurta", "peynir"]);
});
