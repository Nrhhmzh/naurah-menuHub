import { Navigate, useNavigate, useParams } from 'react-router-dom'
import RecipeForm from '../../components/admin/RecipeForm'
import { useRecipeData } from '../../hooks/useRecipeData'

export default function RecipeEditorPage() {
  const { recipeId } = useParams()
  const { recipes, categories, addRecipe, updateRecipe, error } = useRecipeData()
  const navigate = useNavigate()
  const recipe = recipeId ? recipes.find((item) => item.id === recipeId) : null
  const isEditing = Boolean(recipeId)

  if (isEditing && !recipe) return <Navigate to="/admin/recipes" replace />

  const handleSave = async (recipeData) => {
    const saved = recipe
      ? await updateRecipe(recipe.id, recipeData)
      : await addRecipe(recipeData)
    if (saved) navigate('/admin/recipes', { replace: true })
  }

  return (
    <div className="recipe-editor-page page-enter">
      <div className="admin-page-heading">
        <div>
          <span className="eyebrow">{isEditing ? 'A LITTLE RECIPE UPDATE' : 'SOMETHING NEW TO MAKE'}</span>
          <h1>{isEditing ? <>Edit <em>recipe</em></> : <>Add a <em>recipe</em></>}</h1>
          <p>Fill in the details, then save it to your recipe book.</p>
        </div>
      </div>
      <section className="admin-panel recipe-editor-page-panel">
        {error && <p className="data-error" role="alert">{error}</p>}
        <RecipeForm
          key={recipe?.id || 'new-recipe'}
          recipe={recipe}
          categories={categories}
          onSave={handleSave}
          onCancel={() => navigate('/admin/recipes')}
          submitLabel={isEditing ? 'Save recipe' : 'Add recipe'}
        />
      </section>
    </div>
  )
}
