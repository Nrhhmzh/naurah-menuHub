import { ArrowLeft, Bookmark, ChefHat, Clock3, CookingPot, UsersRound } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Breadcrumb from '../components/Breadcrumb'
import { useRecipeData } from '../hooks/useRecipeData'
import { formatDuration } from '../theme'

export default function RecipeDetails() {
  const { recipeId } = useParams()
  const { recipes, categories, favorites, favoritesError, toggleFavorite, isLoading, error } = useRecipeData()
  const [checkedIngredients, setCheckedIngredients] = useState([])
  const recipe = recipes.find((item) => item.id === recipeId)
  const saved = favorites.includes(recipeId)

  if (isLoading) {
    return <section className="detail-not-found section-wrap"><p>Loading recipe…</p></section>
  }

  if (!recipe) {
    return (
      <section className="detail-not-found section-wrap">
        <span className="eyebrow">A PAGE FROM THE RECIPE BOOK IS MISSING</span>
        <h1>This recipe isn't here (yet).</h1>
        <p>{error || "It may have been removed or the link may be a little old."}</p>
        <Link className="button button-dark" to="/">Back to all recipes <ArrowLeft size={16} /></Link>
      </section>
    )
  }

  const category = categories.find((entry) => entry.id === recipe.category)
  const totalTime = recipe.prepTime + recipe.cookTime

  const toggleIngredient = (index) => {
    setCheckedIngredients((checked) =>
      checked.includes(index) ? checked.filter((item) => item !== index) : [...checked, index],
    )
  }

  return (
    <section className="recipe-detail section-wrap">
      <Breadcrumb items={[{ label: 'Recipes', to: '/#recipes' }, { label: recipe.name }]} />
      <Link to="/#recipes" className="back-link"><ArrowLeft size={15} /> Back to all recipes</Link>
      <div className="recipe-detail-hero">
        <div className={`recipe-detail-image ${recipe.color || 'rose'}`}>
          <img src={recipe.image} alt={recipe.name} />
          {recipe.tag && <span className="detail-image-caption"><CookingPot size={13} />{recipe.tag}</span>}
        </div>
        <div className="recipe-detail-copy">
          <span className="eyebrow">{category?.name || 'FROM MY RECIPE BOX'}</span>
          <h1>{recipe.name}</h1>
          <p className="detail-description">{recipe.description}</p>
          <div className="recipe-facts">
            <span><Clock3 size={17} /><small>PREP</small><strong>{formatDuration(recipe.prepTime)}</strong></span>
            <span><CookingPot size={17} /><small>COOK</small><strong>{formatDuration(recipe.cookTime)}</strong></span>
            <span><UsersRound size={17} /><small>SERVES</small><strong>{recipe.servings}</strong></span>
            <span><ChefHat size={17} /><small>LEVEL</small><strong>{recipe.difficulty}</strong></span>
          </div>
          <div className="recipe-total-time">Ready in about <strong>{formatDuration(totalTime)}</strong></div>
          <button
            className={`button recipe-save-button${saved ? ' is-saved' : ''}`}
            type="button"
            aria-label={saved ? `Remove ${recipe.name} from saved recipes` : `Save ${recipe.name}`}
            aria-pressed={saved}
            onClick={() => toggleFavorite(recipe.id)}
          >
            <Bookmark size={16} fill={saved ? 'currentColor' : 'none'} />
            {saved ? 'Saved to your favorites' : 'Save this recipe'}
          </button>
          {favoritesError && <p className="data-error" role="alert">{favoritesError}</p>}
        </div>
      </div>

      <div className="recipe-body">
        <section className="ingredients-panel" aria-labelledby="ingredients-heading">
          <div className="recipe-section-heading">
            <span className="eyebrow">GET EVERYTHING READY</span>
            <h2 id="ingredients-heading">Ingredients</h2>
            <p>For {recipe.servings} {recipe.servings === 1 ? 'serving' : 'servings'} · tap to check things off</p>
          </div>
          <ul className="ingredient-list">
            {recipe.ingredients.map((ingredient, index) => {
              const isChecked = checkedIngredients.includes(index)
              return (
                <li className={isChecked ? 'ingredient-checked' : ''} key={`${ingredient.name}-${index}`}>
                  <label>
                    <input type="checkbox" checked={isChecked} onChange={() => toggleIngredient(index)} />
                    <span className="ingredient-checkmark" />
                    <span className="ingredient-amount">{ingredient.amount}</span>
                    <span>{ingredient.name}</span>
                  </label>
                </li>
              )
            })}
          </ul>
          {recipe.tips?.trim() && (
            <div className="recipe-note">
              <CookingPot size={16} />
              <p><strong>A little tip:</strong> {recipe.tips}</p>
            </div>
          )}
        </section>

        <section className="instructions-panel" aria-labelledby="instructions-heading">
          <div className="recipe-section-heading">
            <span className="eyebrow">LET'S MAKE IT</span>
            <h2 id="instructions-heading">A few simple steps</h2>
            <p>Take your time and enjoy the process.</p>
          </div>
          <ol className="instruction-list">
            {recipe.instructions.map((step, index) => (
              <li key={`${index}-${step}`}>
                <span className="instruction-number">{String(index + 1).padStart(2, '0')}</span>
                <p>{step}</p>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </section>
  )
}
