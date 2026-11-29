import {
  JSON_FORMAT_HINT, RecipeResponseSchema, SYSTEM_PROMPT, buildUserPrompt, reconcileRecipes,
  type ApiResponse, type RecipeRequest,
} from '@buzdolabi/shared'
import { pickLibraryRecipes } from './library.ts'

/** VITE_DEMO=1 ile derlenince backend yerine önizleme modu çalışır (API anahtarı gerekmez). */
export const DEMO_MODE = import.meta.env.VITE_DEMO === '1'

export type RecipeSource = 'claude' | 'library'

type SampleFn = {
  json: (input: string, opts?: { signal?: AbortSignal; cache?: boolean }) => Promise<unknown>
}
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
export async function fetchDemoRecipes(req: RecipeRequest, signal?: AbortSignal): Promise<ApiResponse & { source: RecipeSource }> {
  const full = { diet: 'hepsi' as const, servings: 2, strict: false, ...req }
  const sample = await getSample()
  if (sample) {
    try {
      const raw = await sample.json(`${SYSTEM_PROMPT}\n\n${buildUserPrompt(full)}\n\n${JSON_FORMAT_HINT}`, { signal })
      const parsed = RecipeResponseSchema.safeParse(raw)
      if (parsed.success) {
        const recipes = reconcileRecipes(parsed.data.recipes, full.ingredients, full.strict)
        if (recipes.length > 0) return { recipes, source: 'claude' }
      }
    } catch (e) {
      const code = (e as { code?: string }).code
      if (code === 'cancelled') throw e
      if (code && ['not_granted', 'sampling_disabled', 'not_declared', 'capability_disabled', 'capability_removed'].includes(code)) sampleBlocked = true
    }
  } else {
    await new Promise((r) => setTimeout(r, 900))
  }
  return { recipes: pickLibraryRecipes(full), source: 'library' }
}
