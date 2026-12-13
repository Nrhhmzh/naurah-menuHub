import { Eye, EyeOff, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import ConfirmDialog from '../../components/admin/ConfirmDialog'
import RecipeFormDialog from '../../components/RecipeFormDialog'
import { useRecipeData } from '../../hooks/useRecipeData'
import { formatDuration } from '../../theme'

export default function RecipeManagement() {
  const { recipes, categories, addRecipe, updateRecipe, deleteRecipe, error } = useRecipeData()
  const [query, setQuery] = useState('')
  const [modalRecipe, setModalRecipe] = useState(null)
  const [recipeToDelete, setRecipeToDelete] = useState(null)
  const navigate = useNavigate()

  const filteredRecipes = useMemo(
    () => recipes.filter((recipe) => `${recipe.name} ${recipe.description}`.toLowerCase().includes(query.toLowerCase())),
    [recipes, query],
  )

  const openNew = () => {
    if (window.matchMedia('(max-width: 760px)').matches) {
      navigate('/admin/recipes/new')
      return
    }
    setModalRecipe('new')
  }

  const openEdit = (recipe) => {
    if (window.matchMedia('(max-width: 760px)').matches) {
      navigate(`/admin/recipes/${recipe.id}/edit`)
      return
    }
    setModalRecipe(recipe)
  }

  const saveModalRecipe = async (recipeData) => {
    const saved = modalRecipe === 'new'
      ? await addRecipe(recipeData)
      : await updateRecipe(modalRecipe.id, recipeData)
    if (saved) setModalRecipe(null)
  }

  const confirmDeleteRecipe = () => {
    if (recipeToDelete) deleteRecipe(recipeToDelete.id)
    setRecipeToDelete(null)
  }

  return (
    <div className="management-page page-enter">
      <div className="admin-page-heading">
        <div><span className="eyebrow">YOUR LITTLE RECIPE BOX</span><h1>Your <em>recipes</em></h1><p>Add a new favorite or update one you've already made.</p></div>
        <button className="button button-dark admin-primary-button" type="button" onClick={openNew}><Plus size={16} /> Add a recipe</button>
      </div>
      <section className="admin-panel management-panel">
        <div className="management-toolbar">
          <div><h2>All recipes <span className="count-badge">{recipes.length}</span></h2><p>Ingredients, instructions, and little notes, all in one place.</p></div>
          <label className="admin-search"><Search size={16} /><input type="search" placeholder="Search recipes..." value={query} onChange={(event) => setQuery(event.target.value)} /></label>
        </div>
        <div className="admin-table-wrap">
          <table className="admin-table management-table">
            <thead><tr><th>RECIPE</th><th>CATEGORY</th><th>TOTAL TIME</th><th>STATUS</th><th className="actions-heading">ACTIONS</th></tr></thead>
            <tbody>
              {filteredRecipes.map((recipe) => {
                const category = categories.find((entry) => entry.id === recipe.category)
                return (
                  <tr key={recipe.id}>
                    <td><div className="table-menu-item"><img src={recipe.image} alt="" /><span><strong>{recipe.name}</strong><small>{recipe.ingredients.length} ingredients · {recipe.instructions.length} steps</small></span></div></td>
                    <td><span className="table-category">{category?.name || 'Other'}</span></td>
                    <td>{formatDuration(recipe.prepTime + recipe.cookTime)}</td>
                    <td><span className={`status-pill${recipe.available ? ' status-live' : ' status-hidden'}`}><span />{recipe.available ? 'Published' : 'Draft'}</span></td>
                    <td><div className="row-actions">
                      <button type="button" title={recipe.available ? 'Unpublish recipe' : 'Publish recipe'} aria-label={recipe.available ? `Unpublish ${recipe.name}` : `Publish ${recipe.name}`} onClick={() => updateRecipe(recipe.id, { available: !recipe.available })}>{recipe.available ? <EyeOff size={16} /> : <Eye size={16} />}</button>
                      <button type="button" title="Edit recipe" aria-label={`Edit ${recipe.name}`} onClick={() => openEdit(recipe)}><Pencil size={15} /></button>
                      <button type="button" title="Delete recipe" aria-label={`Delete ${recipe.name}`} onClick={() => setRecipeToDelete(recipe)}><Trash2 size={15} /></button>
                    </div></td>
                  </tr>
                )
              })}
              {!filteredRecipes.length && <tr><td className="table-empty" colSpan="5">No recipes found. Try a different search.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
      <div className="demo-disclaimer">Recipe edits are saved in memory for this preview only.</div>

      {modalRecipe !== null && (
        <RecipeFormDialog
          recipe={modalRecipe}
          categories={categories}
          onSave={saveModalRecipe}
          onCancel={() => setModalRecipe(null)}
          error={error}
        />
      )}
      {recipeToDelete && (
        <ConfirmDialog
          title="Delete recipe?"
          message={`Delete “${recipeToDelete.name}” from your recipe book? This cannot be undone.`}
          confirmLabel="Delete recipe"
          onCancel={() => setRecipeToDelete(null)}
          onConfirm={confirmDeleteRecipe}
        />
      )}
    </div>
  )
}
