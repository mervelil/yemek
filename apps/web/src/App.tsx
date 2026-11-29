import { useEffect, useRef, useState } from 'react'
import {
  DIETS, DIET_LABELS, SUGGESTED_INGREDIENTS, addIngredients, fetchRecipesStream, ingredientEmoji,
  type ApiRecipe, type Diet,
} from '@buzdolabi/shared'
import { RecipeCard } from './RecipeCard.tsx'
import { CookingMode } from './CookingMode.tsx'
import { DEMO_MODE, fetchDemoRecipes, type RecipeSource } from './demo.ts'

// Boş bırakılırsa Vite proxy'si üzerinden aynı origin kullanılır
const API_URL = import.meta.env.VITE_API_URL ?? ''
const STORAGE_KEY = 'buzdolabi:malzemeler'
const MAGNET_TONES = ['saffron', 'tomato', 'mint', 'sky', 'lilac'] as const

function loadSaved(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as string[]) : []
  } catch {
    return []
  }
}

/** Her mıknatısa adından türeyen sabit bir eğim ve renk verir. */
function magnetStyle(name: string) {
  let h = 0
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) | 0
  const tilt = ((Math.abs(h) % 9) - 4) * 0.9
  return { tone: MAGNET_TONES[Math.abs(h) % MAGNET_TONES.length], tilt }
}

const TIMES: { label: string; value: number | undefined }[] = [
  { label: 'Acelem yok', value: undefined }, { label: '15 dk', value: 15 }, { label: '30 dk', value: 30 }, { label: '1 saat', value: 60 },
]

export default function App() {
  const [ingredients, setIngredients] = useState<string[]>(() => {
    const saved = loadSaved()
    return saved.length || !DEMO_MODE ? saved : ['yumurta', 'domates', 'biber', 'patates', 'kıyma', 'soğan']
  })
  const [draft, setDraft] = useState('')
  const [diet, setDiet] = useState<Diet>('hepsi')
  const [maxMinutes, setMaxMinutes] = useState<number | undefined>(undefined)
  const [servings, setServings] = useState(2)
  const [strict, setStrict] = useState(false)
  const [recipes, setRecipes] = useState<ApiRecipe[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [cooking, setCooking] = useState<ApiRecipe | null>(null)
  const [source, setSource] = useState<RecipeSource | null>(null)
  const [searched, setSearched] = useState(false)
  const abortRef = useRef<AbortController | null>(null)
  const resultsRef = useRef<HTMLElement | null>(null)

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
      setError('Dolap boş görünüyor. Önce birkaç malzeme ekle.')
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
      setRecipes([])
      setSource(null)
      setSearched(false)
      let first = true
      // Her tarif hazır olur olmaz ekrana ekle; ilk tarifte sonuçlara kaydır
      const onRecipe = (r: ApiRecipe) => {
        if (ctrl.signal.aborted) return
        setRecipes((cur) => [...cur, r])
        if (first) {
          first = false
          requestAnimationFrame(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
        }
      }
      if (DEMO_MODE) {
        const res = await fetchDemoRecipes(req, ctrl.signal, onRecipe)
        setSource(res.source)
      } else {
        await fetchRecipesStream(API_URL, req, onRecipe, ctrl.signal)
        setSource(null)
      }
      setSearched(true)
    } catch (e) {
      if (!ctrl.signal.aborted) setError(e instanceof Error ? e.message : 'Bir hata oluştu.')
    } finally {
      if (abortRef.current === ctrl) setLoading(false)
    }
  }

  const suggestions = SUGGESTED_INGREDIENTS.filter((s) => !ingredients.includes(s)).slice(0, 9)

  return (
    <div className="app">
      <header className="topbar">
        <span className="brand">
          <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="2.5" width="14" height="19" rx="3" /><path d="M5 9.5h14M8.5 5.5v2M8.5 12.5v3" /></svg>
          Buzdolabı Şefi
        </span>
        {DEMO_MODE && <span className="tag">Önizleme</span>}
      </header>

      <main className="layout">
        <section className="intro">
          <p className="kicker">Yapay zekâ ile ev yemekleri</p>
          <h1>Bugün dolapta<br /><span className="hl">ne var?</span></h1>
          <p className="lede">Malzemeleri kapağa yapıştır, şef sana o malzemelerle yapılacak ev usulü tarifler çıkarsın. İstersen adım adım birlikte pişirelim.</p>

          <div className="prefs" aria-label="Tercihler">
            <fieldset className="pref">
              <legend>Beslenme</legend>
              <div className="pills">
                {DIETS.map((d) => (
                  <label key={d} className={diet === d ? 'pill on' : 'pill'}>
                    <input type="radio" name="diet" checked={diet === d} onChange={() => setDiet(d)} />{DIET_LABELS[d]}
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset className="pref">
              <legend>Süre</legend>
              <div className="pills">
                {TIMES.map((t) => (
                  <label key={t.label} className={maxMinutes === t.value ? 'pill on' : 'pill'}>
                    <input type="radio" name="time" checked={maxMinutes === t.value} onChange={() => setMaxMinutes(t.value)} />{t.label}
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="pref-row">
              <div className="pref">
                <span className="legend" id="servings-label">Kaç kişi?</span>
                <div className="counter" role="group" aria-labelledby="servings-label">
                  <button type="button" aria-label="Azalt" disabled={servings <= 1} onClick={() => setServings((n) => Math.max(1, n - 1))}>−</button>
                  <output aria-live="polite">{servings}</output>
                  <button type="button" aria-label="Artır" disabled={servings >= 12} onClick={() => setServings((n) => Math.min(12, n + 1))}>+</button>
                </div>
              </div>
              <label className="toggle" htmlFor="strict">
                <input id="strict" type="checkbox" role="switch" checked={strict} onChange={(e) => setStrict(e.target.checked)} />
                <span className="track" aria-hidden="true" />
                <span>Markete çıkmam,<br />sadece elimdekiler</span>
              </label>
            </div>
          </div>
        </section>

        <section className={`fridge${loading ? ' shaking' : ''}`} aria-labelledby="fridge-title">
          <div className="fridge-handle" aria-hidden="true" />
          <div className="fridge-head">
            <h2 id="fridge-title">Dolabın</h2>
            <span className="count">{ingredients.length} malzeme</span>
          </div>

          <div className="label-maker">
            <input
              id="ingredient"
              value={draft}
              placeholder="Malzeme yaz, Enter'a bas"
              aria-label="Malzeme ekle"
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); commitDraft() } }}
            />
            <button type="button" onClick={commitDraft} disabled={!draft.trim()}>Yapıştır</button>
          </div>

          {ingredients.length === 0 ? (
            <p className="empty">Kapak boş. Yukarıya yaz ya da aşağıdan seç.</p>
          ) : (
            <ul className="magnets">
              {ingredients.map((i, idx) => {
                const m = magnetStyle(i)
                return (
                  <li key={i} className={`magnet ${m.tone}`} style={{ '--tilt': `${m.tilt}deg`, '--i': idx } as React.CSSProperties}>
                    <span className="emoji" aria-hidden="true">{ingredientEmoji(i)}</span>
                    <span>{i}</span>
                    <button type="button" aria-label={`${i} malzemesini çıkar`} onClick={() => remove(i)}>×</button>
                  </li>
                )
              })}
            </ul>
          )}

          {suggestions.length > 0 && (
            <div className="shelf">
              <span className="shelf-label">Hızlı ekle</span>
              <div className="shelf-row">
                {suggestions.map((s) => (
                  <button key={s} type="button" onClick={() => setIngredients((c) => addIngredients(c, s))}>
                    <span aria-hidden="true">{ingredientEmoji(s)}</span>{s}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="fridge-foot">
            {ingredients.length > 0 && <button type="button" className="ghost" onClick={() => setIngredients([])}>Kapağı temizle</button>}
            <button type="button" className="cook-btn" onClick={generate} disabled={loading}>
              {loading ? 'Şef düşünüyor…' : 'Ne pişirsem?'}
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </button>
          </div>
          {error && <p className="error" role="alert">{error}</p>}
        </section>
      </main>

      {loading && recipes.length === 0 && (
        <div className="pot-loader" aria-live="polite">
          <div className="pot" aria-hidden="true">
            {ingredients.slice(0, 5).map((i, idx) => <span key={i} style={{ '--d': `${idx * 0.25}s` } as React.CSSProperties}>{ingredientEmoji(i)}</span>)}
            <div className="pot-body" />
          </div>
          <LoaderLine />
        </div>
      )}

      {!loading && searched && recipes.length === 0 && (
        <section className="results" ref={resultsRef}>
          <div className="no-result">
            <h2>Bu dolaptan tarif çıkmadı</h2>
            <p>Seçtiğin malzemelerle ve tercihlerle uygun bir tarif bulamadım. Bir iki malzeme daha eklemeyi ya da "sadece elimdekiler" seçeneğini kapatmayı dene.</p>
          </div>
        </section>
      )}

      {recipes.length > 0 && (
        <section className="results" ref={resultsRef} aria-labelledby="results-title">
          <div className="results-head">
            <h2 id="results-title">{loading ? `${recipes.length} tarif hazır, şef devam ediyor` : `Dolabından çıkan ${recipes.length} tarif`}</h2>
            <p>Bir tarifi seç, malzemelere bak, sonra "Pişirmeye başla" ile adım adım ilerle.</p>
            {source && <p className={`source ${source}`}>{source === 'claude' ? 'Claude bu tarifleri senin dolabına göre az önce yazdı.' : 'Önizleme: Claude\'a bağlanılamadığı için tarifler, dolabındaki malzemelere göre örnek tarif kütüphanesinden seçildi.'}</p>}
          </div>
          <div className="cards">
            {recipes.map((r, idx) => <RecipeCard key={`${r.title}-${idx}`} recipe={r} index={idx} defaultOpen={idx === 0} onCook={() => setCooking(r)} />)}
            {loading && (
              <div className="card-writing" aria-live="polite">
                <span className="pen" aria-hidden="true">✍️</span>
                <p>Sıradaki tarif yazılıyor…</p>
                <div className="shimmer" aria-hidden="true"><i /><i /><i /></div>
              </div>
            )}
          </div>
        </section>
      )}

      <footer className="footer">Tarifler yapay zekâ ile üretilir. Pişirirken damak tadını ve alerjilerini göz önünde bulundur.</footer>

      {cooking && <CookingMode recipe={cooking} onClose={() => setCooking(null)} />}
    </div>
  )
}

const LOADER_LINES = [
  'Malzemeler tencereye giriyor…',
  'Şef dolabı karıştırıyor…',
  'Ocak ısınıyor, ilk tarif geliyor…',
  'Baharatlar tartılıyor…',
  'Tadına bakılıyor…',
]

/** Beklerken birkaç saniyede bir değişen esprili durum satırı. */
function LoaderLine() {
  const [i, setI] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % LOADER_LINES.length), 1800)
    return () => clearInterval(t)
  }, [])
  return <p key={i} className="loader-line">{LOADER_LINES[i]}</p>
}
