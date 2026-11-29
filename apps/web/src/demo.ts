import {
  JSON_FORMAT_HINT, RecipeSchema, SYSTEM_PROMPT, buildUserPrompt, extractCompletedRecipes, reconcileRecipes,
  type ApiResponse, type Recipe, type RecipeRequest,
} from '@buzdolabi/shared'
import { pickLibraryRecipes } from './library.ts'

/** VITE_DEMO=1 ile derlenince backend yerine önizleme modu çalışır (API anahtarı gerekmez). */
export const DEMO_MODE = import.meta.env.VITE_DEMO === '1'

export type RecipeSource = 'claude' | 'library'

type SampleFn = (
  input: string,
  opts?: { signal?: AbortSignal; cache?: boolean; modelTier?: 'quick' | 'default' | 'complex'; onText?: (e: { text: string }) => void },
) => Promise<{ text: string; truncated?: boolean }>
type ClaudeRuntime = { use: (name: string) => Promise<unknown> }

let samplePromise: Promise<SampleFn | null> | null = null
let sampleBlocked = false

/** claude.ai önizlemesinde çalışıyorsa sayfanın Claude'a soru sorma yeteneğini alır. */
function getSample(): Promise<SampleFn | null> {
  const rt = (window as unknown as { claude?: ClaudeRuntime }).claude
  if (!rt?.use || sampleBlocked) return Promise.resolve(null)
  samplePromise ??= rt.use('sample').then((s) => (s as SampleFn | null) ?? null).catch(() => null)
  return samplePromise
}

/**
 * Önizlemede tarif üretir: önce Claude'a (görüntüleyenin kendi hesabıyla) sorar, olmazsa
 * dolaba göre seçim yapan yerel kütüphaneye düşer. Her iki yolda da dolapta olmayan malzeme "var" sayılmaz.
 */
export async function fetchDemoRecipes(
  req: RecipeRequest,
  signal?: AbortSignal,
  onRecipe?: (r: Recipe) => void,
): Promise<ApiResponse & { source: RecipeSource }> {
  const full = { diet: 'hepsi' as const, servings: 2, strict: false, ...req }
  const sample = await getSample()
  if (sample) {
    const recipes: Recipe[] = []
    let seen = 0
    // Akışla gelen metinde her tarif tamamlandığında hemen göster (üçünün bitmesini bekleme)
    const take = (text: string) => {
      const done = extractCompletedRecipes(text)
      for (; seen < done.length; seen++) {
        const r = RecipeSchema.safeParse(done[seen])
        if (!r.success) continue
        const [ok] = reconcileRecipes([r.data], full.ingredients, full.strict)
        if (ok) {
          recipes.push(ok)
          onRecipe?.(ok)
        }
      }
    }
    try {
      const prompt = `${SYSTEM_PROMPT}\n\n${buildUserPrompt(full)}\n\n${JSON_FORMAT_HINT}`
      // "quick" seviyesi: tarif yazmak hızlı bir model için yeterince kolay, bekleme kısalır
      const res = await sample(prompt, { signal, modelTier: 'quick', onText: ({ text }) => take(text) })
      take(res.text)
      if (recipes.length > 0) return { recipes, source: 'claude' }
    } catch (e) {
      const code = (e as { code?: string }).code
      if (code === 'cancelled') throw e
      if (recipes.length > 0) return { recipes, source: 'claude' }
      if (code && ['not_granted', 'sampling_disabled', 'not_declared', 'capability_disabled', 'capability_removed'].includes(code)) sampleBlocked = true
    }
  } else {
    await new Promise((r) => setTimeout(r, 400))
  }
  const recipes = pickLibraryRecipes(full)
  recipes.forEach((r) => onRecipe?.(r))
  return { recipes, source: 'library' }
}
