import { ArrowUpRight, Clock3, Heart, Pencil, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatDuration } from '../theme'

export default function RecipeCard({ recipe, favorite, onToggleFavorite, onEdit, onDelete }) {
  const totalTime = recipe.prepTime + recipe.cookTime

  return (
    <article className="menu-card">
      <Link className={`menu-card-image ${recipe.color || 'rose'}`} to={`/recipe/${recipe.id}`}>
        <img src={recipe.image} alt={recipe.name} loading="lazy" />
        {recipe.tag && <span className="menu-card-tag">{recipe.tag}</span>}
      </Link>
      <div className="menu-card-copy">
        <div className="menu-card-heading">
          <Link to={`/recipe/${recipe.id}`} className="menu-card-title">{recipe.name}</Link>
          <button
            className={`favorite-button${favorite ? ' is-favorite' : ''}`}
            type="button"
            aria-label={favorite ? `Remove ${recipe.name} from saved recipes` : `Save ${recipe.name}`}
            aria-pressed={favorite}
            onClick={() => onToggleFavorite(recipe.id)}
          >
            <Heart size={17} fill={favorite ? 'currentColor' : 'none'} />
          </button>
        </div>
        <p>{recipe.description}</p>
        <div className="menu-card-footer">
          <span className="recipe-card-time"><Clock3 size={14} /> {formatDuration(totalTime)}</span>
          <div className="recipe-card-actions">
            <button className="recipe-card-edit" type="button" aria-label={`Edit ${recipe.name}`} title="Edit recipe" onClick={onEdit}><Pencil size={14} /></button>
            <button className="recipe-card-delete" type="button" aria-label={`Delete ${recipe.name}`} title="Delete recipe" onClick={onDelete}><Trash2 size={14} /></button>
            <Link className="card-link" to={`/recipe/${recipe.id}`} aria-label={`View ${recipe.name} recipe`}>
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
      </div>
    </article>
  )
}
