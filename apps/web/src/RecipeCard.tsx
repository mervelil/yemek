import { useState } from 'react'
import { recipeVideoLink, type ApiRecipe, type Recipe } from '@buzdolabi/shared'

const DIFFICULTY: Record<Recipe['difficulty'], string> = { kolay: 'Kolay', orta: 'Orta', zor: 'Zor' }

export function RecipeCard({ recipe, defaultOpen }: { recipe: ApiRecipe; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(!!defaultOpen)
  const total = recipe.prepMinutes + recipe.cookMinutes
  const video = recipeVideoLink(recipe)

  return (
    <article className="card">
      <button type="button" className="card-head" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <div>
          <span className="card-cat">{recipe.category}</span>
          <h2>{recipe.title}</h2>
          <p className="card-desc">{recipe.description}</p>
          <div className="meta">
            <span>⏱ {total} dk</span>
            <span>👥 {recipe.servings} kişilik</span>
            <span>📊 {DIFFICULTY[recipe.difficulty]}</span>
            {recipe.missingIngredients.length === 0
              ? <span className="ok">✓ Eksik malzeme yok</span>
              : <span className="warn">🛒 {recipe.missingIngredients.length} eksik</span>}
          </div>
        </div>
        <span className="chev" aria-hidden>{open ? '−' : '+'}</span>
      </button>

      {open && (
        <div className="card-body">
          <div>
            <h3>Malzemeler</h3>
            <ul className="ing">
              {recipe.ingredients.map((i) => (
                <li key={i.name} className={i.fromFridge ? 'have' : ''}>
                  <span className="amt">{i.amount}</span> {i.name}
                </li>
              ))}
            </ul>
            {recipe.missingIngredients.length > 0 && (
              <p className="missing"><strong>Alışveriş listesi:</strong> {recipe.missingIngredients.join(', ')}</p>
            )}
          </div>
          <div>
            <a className="video-link" href={video.url} target="_blank" rel="noopener noreferrer">
              <span className="yt" aria-hidden>▶</span> {video.label}
            </a>
            <h3>Hazırlanışı</h3>
            <ol className="steps">{recipe.steps.map((s, i) => <li key={i}>{s}</li>)}</ol>
            {recipe.tips.length > 0 && (
              <div className="tips">
                <h4>Püf noktaları</h4>
                <ul>{recipe.tips.map((t, i) => <li key={i}>{t}</li>)}</ul>
              </div>
            )}
          </div>
        </div>
      )}
    </article>
  )
}
