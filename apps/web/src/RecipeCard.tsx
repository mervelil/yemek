import { useState } from 'react'
import { fridgeMatch, ingredientEmoji, recipeVideoLink, type ApiRecipe, type Recipe } from '@buzdolabi/shared'

const DIFFICULTY: Record<Recipe['difficulty'], string> = { kolay: 'Kolay', orta: 'Orta', zor: 'Zor' }
const TONES = ['tomato', 'saffron', 'mint'] as const

export function RecipeCard({ recipe, index, defaultOpen, onCook }: { recipe: ApiRecipe; index: number; defaultOpen?: boolean; onCook: () => void }) {
  const [open, setOpen] = useState(!!defaultOpen)
  const total = recipe.prepMinutes + recipe.cookMinutes
  const video = recipeVideoLink(recipe)
  const { have, total: all } = fridgeMatch(recipe.ingredients)
  const hero = recipe.ingredients.find((i) => i.fromFridge)?.name ?? recipe.ingredients[0]?.name ?? recipe.title
  const tone = TONES[index % TONES.length]

  return (
    <article className={`recipe ${tone}${open ? ' open' : ''}`}>
      <div className="recipe-cover">
        <span className="cover-emoji" aria-hidden="true">{ingredientEmoji(hero)}</span>
        <span className="cover-cat">{recipe.category}</span>
        <div className="match" aria-label={`${all} malzemenin ${have} tanesi dolabında`}>
          <svg viewBox="0 0 36 36" aria-hidden="true">
            <circle cx="18" cy="18" r="15" className="ring-bg" />
            <circle cx="18" cy="18" r="15" className="ring" style={{ strokeDasharray: `${(have / Math.max(all, 1)) * 94.2} 94.2` }} />
          </svg>
          <span><b>{have}/{all}</b> dolapta</span>
        </div>
      </div>

      <div className="recipe-main">
        <h3>{recipe.title}</h3>
        <p className="recipe-desc">{recipe.description}</p>
        <ul className="stats">
          <li><b>{total}</b> dk</li>
          <li><b>{recipe.servings}</b> kişilik</li>
          <li>{DIFFICULTY[recipe.difficulty]}</li>
          {recipe.missingIngredients.length > 0
            ? <li className="warn">{recipe.missingIngredients.length} eksik</li>
            : <li className="ok">Eksik yok</li>}
        </ul>
        <div className="recipe-actions">
          <button type="button" className="primary" onClick={onCook}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" /></svg>
            Pişirmeye başla
          </button>
          <button type="button" className="secondary" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            {open ? 'Tarifi gizle' : 'Tarifi gör'}
          </button>
          <a className="yt" href={video.url} target="_blank" rel="noopener noreferrer">{video.label}</a>
        </div>

        {open && (
          <div className="recipe-body">
            <div>
              <h4>Malzemeler</h4>
              <ul className="ing">
                {recipe.ingredients.map((i) => (
                  <li key={i.name} className={i.fromFridge ? 'have' : ''}>
                    <span className="ing-emoji" aria-hidden="true">{ingredientEmoji(i.name)}</span>
                    <span className="ing-name">{i.name}</span>
                    <span className="ing-amt">{i.amount}</span>
                  </li>
                ))}
              </ul>
              {recipe.missingIngredients.length > 0 && (
                <p className="receipt"><span>Market fişi</span>{recipe.missingIngredients.join(' · ')}</p>
              )}
            </div>
            <div>
              <h4>Hazırlanışı</h4>
              <ol className="steps">{recipe.steps.map((s, i) => <li key={i}>{s}</li>)}</ol>
              {recipe.tips.length > 0 && (
                <aside className="tips"><h5>Şefin notu</h5>{recipe.tips.map((t, i) => <p key={i}>{t}</p>)}</aside>
              )}
            </div>
          </div>
        )}
      </div>
    </article>
  )
}
