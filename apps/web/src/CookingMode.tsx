import { useCallback, useEffect, useRef, useState } from 'react'
import { stepMinutes, type ApiRecipe } from '@buzdolabi/shared'

function fmt(sec: number) {
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

/** Tam ekran, adım adım pişirme modu: büyük yazı, klavye okları, adımdaki süreye göre zamanlayıcı. */
export function CookingMode({ recipe, onClose }: { recipe: ApiRecipe; onClose: () => void }) {
  const [step, setStep] = useState(0)
  const [left, setLeft] = useState<number | null>(null)
  const closeRef = useRef<HTMLButtonElement | null>(null)
  const last = recipe.steps.length - 1
  const minutes = stepMinutes(recipe.steps[step] ?? '')

  const go = useCallback((d: number) => {
    setStep((s) => Math.min(last, Math.max(0, s + d)))
    setLeft(null)
  }, [last])

  useEffect(() => {
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = prev }
  }, [go, onClose])

  useEffect(() => {
    if (left === null || left <= 0) return
    const t = setTimeout(() => setLeft((l) => (l === null ? null : l - 1)), 1000)
    return () => clearTimeout(t)
  }, [left])

  return (
    <div className="cook" role="dialog" aria-modal="true" aria-label={`${recipe.title} pişirme modu`}>
      <div className="cook-top">
        <div>
          <p className="cook-kicker">Pişirme modu</p>
          <p className="cook-title">{recipe.title}</p>
        </div>
        <button ref={closeRef} type="button" className="cook-close" onClick={onClose} aria-label="Pişirme modunu kapat">×</button>
      </div>

      <div className="cook-progress" aria-hidden="true">
        {recipe.steps.map((_, i) => <span key={i} className={i <= step ? 'done' : ''} />)}
      </div>

      <div className="cook-stage" key={step}>
        <p className="cook-num">Adım {step + 1}<span> / {recipe.steps.length}</span></p>
        <p className="cook-text">{recipe.steps[step]}</p>
        {minutes && (
          <div className="timer">
            {left === null ? (
              <button type="button" onClick={() => setLeft(minutes * 60)}>⏱ {minutes} dakikalık zamanlayıcı başlat</button>
            ) : left > 0 ? (
              <><span className="time" aria-live="off">{fmt(left)}</span><button type="button" onClick={() => setLeft(null)}>Durdur</button></>
            ) : (
              <span className="time ding" role="status">Süre doldu!</span>
            )}
          </div>
        )}
      </div>

      <div className="cook-nav">
        <button type="button" onClick={() => go(-1)} disabled={step === 0}>← Önceki</button>
        {step < last
          ? <button type="button" className="next" onClick={() => go(1)}>Sonraki adım →</button>
          : <button type="button" className="next" onClick={onClose}>Afiyet olsun! Bitir</button>}
      </div>
    </div>
  )
}
