import { z } from "zod";

/** Kullanıcının mutfakta olduğunu söylediği temel malzemeler (tuz, su, yağ...) */
export const PANTRY_STAPLES = ["tuz", "karabiber", "su", "sıvı yağ", "zeytinyağı", "şeker", "un"] as const;

export const DIETS = ["hepsi", "vejetaryen", "vegan", "glutensiz"] as const;
export type Diet = (typeof DIETS)[number];

export const DIET_LABELS: Record<Diet, string> = {
  hepsi: "Fark etmez",
  vejetaryen: "Vejetaryen",
  vegan: "Vegan",
  glutensiz: "Glutensiz",
};

export const RecipeRequestSchema = z.object({
  ingredients: z.array(z.string().trim().min(1).max(60)).min(1).max(30),
  diet: z.enum(DIETS).default("hepsi"),
  maxMinutes: z.number().int().min(5).max(480).optional(),
  servings: z.number().int().min(1).max(12).default(2),
  /** Sadece buzdolabındakileri kullan, eksik malzeme önermesin */
  strict: z.boolean().default(false),
});
export type RecipeRequest = z.input<typeof RecipeRequestSchema>;

export const RecipeSchema = z.object({
  title: z.string(),
  description: z.string(),
  category: z.string(),
  difficulty: z.enum(["kolay", "orta", "zor"]),
  prepMinutes: z.number(),
  cookMinutes: z.number(),
  servings: z.number(),
  ingredients: z.array(
    z.object({
      name: z.string(),
      amount: z.string(),
      fromFridge: z.boolean(),
    }),
  ),
  missingIngredients: z.array(z.string()),
  steps: z.array(z.string()),
  tips: z.array(z.string()),
});
export type Recipe = z.infer<typeof RecipeSchema>;

export const RecipeResponseSchema = z.object({
  recipes: z.array(RecipeSchema),
});
export type RecipeResponse = z.infer<typeof RecipeResponseSchema>;

/** Backend'in uygulamaya döndürdüğü yanıt: modelin tariflerine isteğe bağlı YouTube videosu eklenir. */
export const RecipeVideoSchema = z.object({ url: z.string(), title: z.string() });
export type RecipeVideo = z.infer<typeof RecipeVideoSchema>;

export const ApiRecipeSchema = RecipeSchema.extend({ video: RecipeVideoSchema.optional() });
export type ApiRecipe = z.infer<typeof ApiRecipeSchema>;

export const ApiResponseSchema = z.object({ recipes: z.array(ApiRecipeSchema) });
export type ApiResponse = z.infer<typeof ApiResponseSchema>;
