import { useEffect, useRef, useState } from 'react'
import {
  DIETS, DIET_LABELS, SUGGESTED_INGREDIENTS, addIngredients, fetchRecipes,
  type ApiRecipe, type Diet,
} from '@buzdolabi/shared'
import { RecipeCard } from './RecipeCard.tsx'
import { DEMO_MODE, fetchDemoRecipes } from './demo.ts'

// Boş bırakılırsa Vite proxy'si üzerinden aynı origin kullanılır
const API_URL = import.meta.env.VITE_API_URL ?? ''
const STORAGE_KEY = 'buzdolabi:malzemeler'

function loadSaved(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as string[]) : []
  } catch {
    return []
  }
}

export default function App() {
  const [ingredients, setIngredients] = useState<string[]>(() => { const saved = loadSaved(); return saved.length || !DEMO_MODE ? saved : ['yumurta', 'domates', 'biber', 'patates', 'yoğurt'] })
  const [draft, setDraft] = useState('')
  const [diet, setDiet] = useState<Diet>('hepsi')
  const [maxMinutes, setMaxMinutes] = useState<number | undefined>(undefined)
  const [servings, setServings] = useState(2)
  const [strict, setStrict] = useState(false)
  const [recipes, setRecipes] = useState<ApiRecipe[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const abortRef = useRef<AbortController | null>(null)

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(ingredients)) } catch { /* gizli sekme */ }
  }, [ingredients])

  const commitDraft = () => {
    if (!draft.trim()) return
    setIngredients((cur) => addIngredients(cur, draft))
    setDraft('')
  }

  const remove = (item: string) => setIngredients((cur) => cur.filter((i) => i !== item))

  const generate = async () => {
    const list = draft.trim() ? addIngredients(ingredients, draft) : ingredients
    if (list.length === 0) {
      setError('Önce buzdolabındaki birkaç malzemeyi yaz.')
      return
    }
    setIngredients(list)
    setDraft('')
    abortRef.current?.abort()
    const ctrl = new AbortController()
    abortRef.current = ctrl
    setLoading(true)
    setError(null)
    try {
      const req = { ingredients: list, diet, maxMinutes, servings, strict }
      const res = DEMO_MODE ? await fetchDemoRecipes(req) : await fetchRecipes(API_URL, req, ctrl.signal)
      setRecipes(res.recipes)
    } catch (e) {
      if (!ctrl.signal.aborted) setError(e instanceof Error ? e.message : 'Bir hata oluştu.')
    } finally {
      if (abortRef.current === ctrl) setLoading(false)
    }
  }

  const suggestions = SUGGESTED_INGREDIENTS.filter((s) => !ingredients.includes(s)).slice(0, 10)

  return (
    <>
      <nav className="navbar" aria-label="Uygulama">
        <div className="navbar-inner">
          <span className="navbar-title">Buzdolabı Şefi</span>
          {DEMO_MODE && <span className="navbar-tag">Önizleme</span>}
        </div>
      </nav>

      <main className="page">
        <header className="hero">
          <p className="eyebrow">Yapay zekâ destekli tarifler</p>
          <h1>Dolabında ne varsa,<br />ondan güzel bir yemek.</h1>
          <p className="lede">Malzemeleri yaz, sana ev usulü tarifler hazırlayalım.</p>
        </header>

        <section className="group" aria-labelledby="ingredient-label">
          <h2 id="ingredient-label" className="group-title">Malzemeler</h2>
          <div className="surface">
            <div className="search">
              <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 4v12M4 10h12" /></svg>
              <input
                id="ingredient"
                value={draft}
                placeholder="Malzeme ekle (ör. yumurta, domates)"
                aria-labelledby="ingredient-label"
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); commitDraft() }
                }}
              />
              {draft.trim() && <button type="button" className="text-btn" onClick={commitDraft}>Ekle</button>}
            </div>

            {ingredients.length > 0 && (
              <ul className="tokens">
                {ingredients.map((i) => (
                  <li key={i} className="token">
                    {i}
                    <button type="button" aria-label={`${i} malzemesini çıkar`} onClick={() => remove(i)}>
                      <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 3l6 6M9 3l-6 6" /></svg>
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {suggestions.length > 0 && (
              <div className="suggest">
                <span className="suggest-label">Öneriler</span>
                <div className="suggest-row">
                  {suggestions.map((s) => (
                    <button key={s} type="button" className="suggest-chip" onClick={() => setIngredients((c) => addIngredients(c, s))}>{s}</button>
                  ))}
                </div>
              </div>
            )}
          </div>
          {ingredients.length > 0 && (
            <button type="button" className="text-btn group-foot" onClick={() => setIngredients([])}>Tümünü temizle</button>
          )}
        </section>

        <section className="group" aria-labelledby="pref-label">
          <h2 id="pref-label" className="group-title">Tercihler</h2>
          <div className="surface list">
            <div className="row">
              <span className="row-label">Beslenme</span>
              <Segmented name="diet" options={DIETS.map((d) => ({ label: DIET_LABELS[d], value: d }))} value={diet} onChange={setDiet} />
            </div>
            <div className="row">
              <span className="row-label">Süre</span>
              <Segmented name="time" options={TIMES} value={maxMinutes} onChange={setMaxMinutes} />
            </div>
            <div className="row">
              <span className="row-label">Kişi sayısı</span>
              <div className="stepper" role="group" aria-label="Kişi sayısı">
                <button type="button" aria-label="Azalt" disabled={servings <= 1} onClick={() => setServings((n) => Math.max(1, n - 1))}>−</button>
                <output aria-live="polite">{servings}</output>
                <button type="button" aria-label="Artır" disabled={servings >= 12} onClick={() => setServings((n) => Math.min(12, n + 1))}>+</button>
              </div>
            </div>
            <label className="row" htmlFor="strict">
              <span className="row-label">Sadece elimdekiler</span>
              <span className="switch">
                <input id="strict" type="checkbox" role="switch" checked={strict} onChange={(e) => setStrict(e.target.checked)} />
                <span aria-hidden="true" />
              </span>
            </label>
          </div>
        </section>

        <button type="button" className="cta" onClick={generate} disabled={loading}>
          {loading ? <><span className="spinner" aria-hidden="true" /> Hazırlanıyor</> : 'Tarif öner'}
        </button>
        {error && <p className="error" role="alert">{error}</p>}

        {loading && <p className="loading" aria-live="polite">Şef malzemelerine bakıyor, birkaç saniye sürebilir.</p>}

        {!loading && recipes.length > 0 && (
          <section className="results" aria-labelledby="results-label">
            <h2 id="results-label" className="section-title">Senin için {recipes.length} tarif</h2>
            {recipes.map((r, idx) => <RecipeCard key={`${r.title}-${idx}`} recipe={r} defaultOpen={idx === 0} />)}
          </section>
        )}

        <footer className="footer">Tarifler yapay zekâ ile üretilir. Pişirirken damak tadını ve alerjilerini göz önünde bulundur.</footer>
      </main>
    </>
  )
}

const TIMES: { label: string; value: number | undefined }[] = [
  { label: 'Fark etmez', value: undefined }, { label: '15 dk', value: 15 }, { label: '30 dk', value: 30 }, { label: '1 sa', value: 60 },
]

function Segmented<T>({ name, options, value, onChange }: { name: string; options: { label: string; value: T }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="segmented" role="radiogroup">
      {options.map((o) => (
        <label key={o.label} className={o.value === value ? 'on' : ''}>
          <input type="radio" name={name} checked={o.value === value} onChange={() => onChange(o.value)} />
          {o.label}
        </label>
      ))}
    </div>
  )
}
