import { useState } from 'react'
import { recipeVideoLink, type ApiRecipe, type Recipe } from '@buzdolabi/shared'

const DIFFICULTY: Record<Recipe['difficulty'], string> = { kolay: 'Kolay', orta: 'Orta', zor: 'Zor' }

export function RecipeCard({ recipe, defaultOpen }: { recipe: ApiRecipe; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(!!defaultOpen)
  const total = recipe.prepMinutes + recipe.cookMinutes
  const video = recipeVideoLink(recipe)
  const missing = recipe.missingIngredients.length

  return (
    <article className={`card${open ? ' open' : ''}`}>
      <button type="button" className="card-head" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span className="card-cat">{recipe.category}</span>
        <h3>{recipe.title}</h3>
        <p className="card-desc">{recipe.description}</p>
        <dl className="facts">
          <div><dt>Süre</dt><dd>{total} dk</dd></div>
          <div><dt>Porsiyon</dt><dd>{recipe.servings} kişi</dd></div>
          <div><dt>Zorluk</dt><dd>{DIFFICULTY[recipe.difficulty]}</dd></div>
          <div><dt>Eksik</dt><dd className={missing ? 'warn' : 'ok'}>{missing ? `${missing} malzeme` : 'Yok'}</dd></div>
        </dl>
        <svg className="chev" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4" /></svg>
      </button>

      {open && (
        <div className="card-body">
          <div className="col">
            <h4>Malzemeler</h4>
            <ul className="ing">
              {recipe.ingredients.map((i) => (
                <li key={i.name}>
                  <span className={`dot${i.fromFridge ? ' have' : ''}`} aria-label={i.fromFridge ? 'Dolapta var' : undefined} />
                  <span className="ing-name">{i.name}</span>
                  <span className="amt">{i.amount}</span>
                </li>
              ))}
            </ul>
            {missing > 0 && (
              <p className="missing"><strong>Alınacaklar</strong>{recipe.missingIngredients.join(', ')}</p>
            )}
            <a className="video-link" href={video.url} target="_blank" rel="noopener noreferrer">
              <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" /><path d="M8 6.5v7l5.5-3.5z" /></svg>
              {video.label}
            </a>
          </div>
          <div className="col">
            <h4>Hazırlanışı</h4>
            <ol className="steps">{recipe.steps.map((s, i) => <li key={i}><span className="num">{i + 1}</span><p>{s}</p></li>)}</ol>
            {recipe.tips.length > 0 && (
              <aside className="tips">
                <h5>Püf noktaları</h5>
                <ul>{recipe.tips.map((t, i) => <li key={i}>{t}</li>)}</ul>
              </aside>
            )}
          </div>
        </div>
      )}
    </article>
  )
}
