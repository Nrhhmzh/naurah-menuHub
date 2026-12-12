import { ArrowDown, ArrowUpRight, BookOpen, Plus, Search, Sparkles, Tags } from 'lucide-react'
import { useMemo, useState } from 'react'
import Breadcrumb from '../components/Breadcrumb'
import CategoryManagerDialog from '../components/CategoryManagerDialog'
import ConfirmDialog from '../components/admin/ConfirmDialog'
import CategoryTabs from '../components/CategoryTabs'
import RecipeCard from '../components/RecipeCard'
import RecipeFormDialog from '../components/RecipeFormDialog'
import { useAdminAuth } from '../hooks/useAdminAuth'
import { useRecipeData } from '../hooks/useRecipeData'

export default function Home() {
  const { isAdmin: isOwner, isConfigured } = useAdminAuth()
  const {
    recipes,
    categories,
    favorites,
    favoritesError,
    toggleFavorite,
    addRecipe,
    updateRecipe,
    deleteRecipe,
    isLoading,
    error,
  } = useRecipeData()
  const [activeCategory, setActiveCategory] = useState('all')
  const [search, setSearch] = useState('')
  const [modalRecipe, setModalRecipe] = useState(null)
  const [recipeToDelete, setRecipeToDelete] = useState(null)
  const [categoryManagerOpen, setCategoryManagerOpen] = useState(false)

  const visibleRecipes = useMemo(() => recipes.filter((recipe) => {
    const matchesCategory = activeCategory === 'all'
      || (activeCategory === 'favorites' ? favorites.includes(recipe.id) : recipe.category === activeCategory)
    const searchableText = [
      recipe.name,
      recipe.description,
      ...recipe.ingredients.map((ingredient) => ingredient.name),
    ].join(' ').toLowerCase()
    const matchesSearch = searchableText.includes(search.toLowerCase())
    return recipe.available && matchesCategory && matchesSearch
  }), [recipes, favorites, activeCategory, search])

  const saveRecipe = async (recipeData) => {
    const saved = modalRecipe === 'new'
      ? await addRecipe(recipeData)
      : await updateRecipe(modalRecipe.id, recipeData)
    if (saved) setModalRecipe(null)
  }

  const confirmDeleteRecipe = async () => {
    if (recipeToDelete && await deleteRecipe(recipeToDelete.id)) setRecipeToDelete(null)
  }

  return (
    <>
      <section className="hero-section">
        <div className="hero-wash hero-wash-pink" />
        <div className="hero-wash hero-wash-purple" />
        <div className="hero-inner">
          <div className="hero-copy">
            <div className="hero-kicker"><span className="kicker-sparkle">✳</span> RECIPES FROM MY LITTLE KITCHEN</div>
            <h1>Good food.<br /><em>Made at home.</em></h1>
            <p className="hero-description">
              A growing collection of the things I love to cook, share, and make again.
            </p>
            <div className="hero-actions">
              <a className="button button-dark" href="#recipes">Browse the recipes <ArrowDown size={16} /></a>
              <span className="hero-hours"><BookOpen size={15} /> <strong>{recipes.length}</strong> recipes and counting</span>
            </div>
            <div className="hero-footnote">
              <span className="tiny-flower">✿</span>
              Written from my kitchen, made for yours.
            </div>
          </div>
          <div className="hero-visual">
            <div className="hero-image-frame">
              <img
                src="https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=1200&q=90"
                alt="A colorful homemade meal with fresh ingredients"
              />
            </div>
            <div className="hero-sticker"><span>made with love</span><strong>from my<br />kitchen</strong><i>✿</i></div>
            <div className="hero-caption"><Sparkles size={14} /> A little joy, one recipe at a time</div>
          </div>
        </div>
        <div className="hero-bottom-note"><span>01</span><span className="note-line" /> A personal collection of recipes to keep</div>
      </section>

      <section className="menu-section section-wrap" id="recipes">
        <div className="section-topline">
          <Breadcrumb items={[{ label: 'Recipes' }]} />
          <span className="menu-updated"><span className="open-dot" /> FROM MY RECIPE BOX</span>
        </div>
        <div className="section-heading-row">
          <div>
            <span className="eyebrow">A FEW THINGS I LOVE TO MAKE</span>
            <h2>Find your next <em>favorite</em></h2>
            <p className="section-intro">Simple, comforting recipes with all the details to make them at home.</p>
          </div>
          <div className="menu-actions">
            <label className="menu-search">
              <Search size={16} />
              <input
                type="search"
                aria-label="Search recipes and ingredients"
                placeholder="Search recipes or ingredients..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
              <kbd>⌘ K</kbd>
            </label>
            <button className="button button-dark public-add-button" type="button" onClick={() => setModalRecipe('new')}>
              <Plus size={16} /> Add a recipe
            </button>
          </div>
        </div>
        <div className="category-filter-row">
          <CategoryTabs
            categories={[...categories, { id: 'favorites', name: 'Saved', icon: '♡' }]}
            activeCategory={activeCategory}
            onChange={setActiveCategory}
          />
          <button className="manage-categories-button" type="button" onClick={() => setCategoryManagerOpen(true)}>
            <Tags size={15} /> Manage categories
          </button>
        </div>
        <div className="public-edit-notice" role="note">
          <Sparkles size={15} />
          <span>
            {isOwner
              ? 'Owner mode: recipe and category changes are saved to Supabase.'
              : isConfigured
                ? 'Guest preview: try recipe and category edits; your changes are temporary and reset when you refresh.'
                : 'Demo preview: Supabase is not configured yet, so all changes are temporary.'}
          </span>
        </div>
        {error && <p className="data-error" role="alert">{error}</p>}
        {favoritesError && <p className="data-error" role="alert">{favoritesError}</p>}
        {isLoading ? (
          <div className="empty-menu"><p>Loading recipes…</p></div>
        ) : visibleRecipes.length ? (
          <div className="menu-grid">
            {visibleRecipes.map((recipe, index) => (
              <div className="menu-card-enter" style={{ '--card-index': index }} key={recipe.id}>
                <RecipeCard
                  recipe={recipe}
                  favorite={favorites.includes(recipe.id)}
                  onToggleFavorite={toggleFavorite}
                  onEdit={() => setModalRecipe(recipe)}
                  onDelete={() => setRecipeToDelete(recipe)}
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-menu">
            <span>✿</span>
            <h3>{activeCategory === 'favorites' ? 'No saved recipes yet' : 'No recipes found just yet'}</h3>
            <p>{activeCategory === 'favorites'
              ? 'Tap a heart on a recipe to save it in this browser.'
              : 'Try a different search or pick another category.'}</p>
          </div>
        )}
        <div className="menu-bottom-cta">
          <span>Every recipe is a little story from my kitchen.</span>
          <a href="#about">A little about me <ArrowUpRight size={15} /></a>
        </div>
      </section>

      <section className="quote-strip">
        <span className="quote-flower">✿</span>
        <p>“The best recipes are the ones you make your own.”</p>
        <span className="quote-byline">FROM MY KITCHEN TO YOURS</span>
      </section>
      {modalRecipe !== null && (
        <RecipeFormDialog
          recipe={modalRecipe}
          categories={categories}
          onSave={saveRecipe}
          onCancel={() => setModalRecipe(null)}
          error={error}
        />
      )}
      {recipeToDelete && (
        <ConfirmDialog
          title="Delete recipe?"
          message={`Delete “${recipeToDelete.name}” from the recipe collection? This cannot be undone in this preview.`}
          confirmLabel="Delete recipe"
          error={error}
          onCancel={() => setRecipeToDelete(null)}
          onConfirm={confirmDeleteRecipe}
        />
      )}
      {categoryManagerOpen && <CategoryManagerDialog onCancel={() => setCategoryManagerOpen(false)} />}
    </>
  )
}
