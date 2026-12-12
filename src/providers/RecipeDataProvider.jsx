import { useMemo, useState } from 'react'
import { categories as initialCategories, recipes as initialRecipes } from '../data/demoData'
import RecipeDataContext from '../contexts/RecipeDataContext'

export default function RecipeDataProvider({ children }) {
  const [recipes, setRecipes] = useState(initialRecipes)
  const [categories, setCategories] = useState(initialCategories)

  const value = useMemo(
    () => ({
      recipes,
      categories,
      addRecipe: (recipe) => setRecipes((items) => [{ ...recipe, id: crypto.randomUUID() }, ...items]),
      updateRecipe: (recipeId, updates) =>
        setRecipes((items) => items.map((item) => (item.id === recipeId ? { ...item, ...updates } : item))),
      deleteRecipe: (recipeId) => setRecipes((items) => items.filter((item) => item.id !== recipeId)),
      addCategory: (name) =>
        setCategories((items) => [...items, { id: `category-${crypto.randomUUID()}`, name, icon: '✿' }]),
      updateCategory: (categoryId, updates) =>
        setCategories((items) => items.map((item) => (item.id === categoryId ? { ...item, ...updates } : item))),
      deleteCategory: (categoryId) =>
        setCategories((items) => items.filter((item) => item.id !== categoryId)),
    }),
    [recipes, categories],
  )

  return <RecipeDataContext.Provider value={value}>{children}</RecipeDataContext.Provider>
}
