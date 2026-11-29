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
    <div className="page">
      <header className="hero">
        <span className="hero-badge">Yapay zekâ destekli</span>
        <h1>Buzdolabı Şefi</h1>
        <p>Dolabında ne varsa yaz, sana ev usulü tarifler hazırlayalım.</p>
        {DEMO_MODE && <p className="demo-note">Önizleme modu: örnek tarifler gösteriliyor.</p>}
      </header>

      <section className="panel" aria-label="Malzemeler">
        <label htmlFor="ingredient" className="label">Buzdolabında neler var?</label>
        <div className="input-row">
          <input
            id="ingredient"
            value={draft}
            placeholder="ör. yumurta, domates, biber"
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); commitDraft() }
            }}
          />
          <button type="button" className="btn-secondary" onClick={commitDraft}>Ekle</button>
        </div>

        {ingredients.length > 0 && (
          <ul className="chips">
            {ingredients.map((i) => (
              <li key={i} className="chip">
                {i}
                <button type="button" aria-label={`${i} malzemesini çıkar`} onClick={() => remove(i)}>×</button>
              </li>
            ))}
            <li><button type="button" className="link" onClick={() => setIngredients([])}>Tümünü temizle</button></li>
          </ul>
        )}

        {suggestions.length > 0 && (
          <div className="suggest">
            <span>Hızlı ekle:</span>
            {suggestions.map((s) => (
              <button key={s} type="button" className="chip chip-ghost" onClick={() => setIngredients((c) => addIngredients(c, s))}>+ {s}</button>
            ))}
          </div>
        )}

        <div className="options">
          <label>
            Beslenme
            <select value={diet} onChange={(e) => setDiet(e.target.value as Diet)}>
              {DIETS.map((d) => <option key={d} value={d}>{DIET_LABELS[d]}</option>)}
            </select>
          </label>
          <label>
            Süre
            <select value={maxMinutes ?? ''} onChange={(e) => setMaxMinutes(e.target.value ? Number(e.target.value) : undefined)}>
              <option value="">Fark etmez</option>
              <option value="15">15 dk</option>
              <option value="30">30 dk</option>
              <option value="60">1 saat</option>
            </select>
          </label>
          <label>
            Kişi
            <select value={servings} onChange={(e) => setServings(Number(e.target.value))}>
              {[1, 2, 3, 4, 5, 6, 8].map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </label>
          <label className="check">
            <input type="checkbox" checked={strict} onChange={(e) => setStrict(e.target.checked)} />
            Sadece elimdekiler
          </label>
        </div>

        <button type="button" className="btn-primary" onClick={generate} disabled={loading}>
          {loading ? 'Tarifler hazırlanıyor…' : 'Tarif öner'}
        </button>
        {error && <p className="error" role="alert">{error}</p>}
      </section>

      {loading && (
        <div className="loading" aria-live="polite">
          <div className="pot" aria-hidden>🍲</div>
          Şef malzemelerine bakıyor, birkaç saniye sürebilir…
        </div>
      )}

      {!loading && recipes.length > 0 && (
        <section className="results" aria-label="Tarifler">
          {recipes.map((r, idx) => <RecipeCard key={`${r.title}-${idx}`} recipe={r} defaultOpen={idx === 0} />)}
        </section>
      )}

      <footer className="footer">Tarifler yapay zekâ ile üretilir; pişirirken kendi damak tadını ve alerjilerini göz önünde bulundur.</footer>
    </div>
  )
}
