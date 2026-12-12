import { useEffect, useMemo, useState } from 'react'
import { categories as initialCategories, recipes as initialRecipes } from '../data/demoData'
import RecipeDataContext from '../contexts/RecipeDataContext'
import { useAdminAuth } from '../hooks/useAdminAuth'
import { createCategory, deleteCategory as deleteCategoryFromSupabase, fetchCategories, updateCategoryRecord } from '../services/categoryService'
import { deleteRecipe as deleteRecipeFromSupabase, fetchRecipes, saveRecipe as saveRecipeToSupabase } from '../services/recipeService'
import { isSupabaseConfigured } from '../services/supabase'

export default function RecipeDataProvider({ children }) {
  const { isAdmin, isLoading: authLoading, user } = useAdminAuth()
  const [recipes, setRecipes] = useState(isSupabaseConfigured ? [] : initialRecipes)
  const [categories, setCategories] = useState(isSupabaseConfigured ? [{ id: 'all', name: 'All recipes', icon: '✳' }] : initialCategories)
  const [loadedForSession, setLoadedForSession] = useState(null)
  const [error, setError] = useState('')
  const sessionKey = isAdmin ? user?.id : 'guest'
  const isLoading = isSupabaseConfigured && (authLoading || loadedForSession !== sessionKey)

  useEffect(() => {
    if (!isSupabaseConfigured) return undefined
    if (authLoading) return undefined

    let active = true

    Promise.all([fetchRecipes(), fetchCategories()])
      .then(([nextRecipes, nextCategories]) => {
        if (!active) return
        setRecipes(nextRecipes)
        setCategories([{ id: 'all', name: 'All recipes', icon: '✳' }, ...nextCategories])
        setError('')
      })
      .catch((loadError) => {
        if (!active) return
        setRecipes([])
        setCategories([{ id: 'all', name: 'All recipes', icon: '✳' }])
        setError(loadError.message || 'Unable to load recipes from Supabase.')
      })
      .finally(() => {
        if (active) setLoadedForSession(sessionKey)
      })

    return () => {
      active = false
    }
  }, [authLoading, sessionKey])

  const runMutation = async (operation) => {
    setError('')
    try {
      await operation()
      return true
    } catch (mutationError) {
      setError(mutationError.message || 'The change could not be saved.')
      return false
    }
  }

  const persistChanges = isSupabaseConfigured && isAdmin

  const value = useMemo(
    () => ({
      recipes,
      categories,
      isLoading,
      error,
      clearError: () => setError(''),
      addRecipe: (recipe) => runMutation(async () => {
        const recipeId = persistChanges ? await saveRecipeToSupabase(null, recipe) : crypto.randomUUID()
        setRecipes((items) => [{ ...recipe, id: recipeId }, ...items])
      }),
      updateRecipe: (recipeId, updates) => runMutation(async () => {
        if (persistChanges) await saveRecipeToSupabase(recipeId, updates)
        setRecipes((items) => items.map((item) => (item.id === recipeId ? { ...item, ...updates } : item)))
      }),
      deleteRecipe: (recipeId) => runMutation(async () => {
        if (persistChanges) await deleteRecipeFromSupabase(recipeId)
        setRecipes((items) => items.filter((item) => item.id !== recipeId))
      }),
      addCategory: (name) => runMutation(async () => {
        const category = persistChanges
          ? await createCategory(user.id, name)
          : { id: `category-${crypto.randomUUID()}`, name, icon: '✿' }
        setCategories((items) => [...items, category])
      }),
      updateCategory: (categoryId, updates) => runMutation(async () => {
        if (persistChanges) await updateCategoryRecord(categoryId, updates)
        setCategories((items) => items.map((item) => (item.id === categoryId ? { ...item, ...updates } : item)))
      }),
      deleteCategory: (categoryId) => runMutation(async () => {
        if (persistChanges) await deleteCategoryFromSupabase(categoryId)
        setCategories((items) => items.filter((item) => item.id !== categoryId))
      }),
    }),
    [recipes, categories, isLoading, error, persistChanges, user],
  )

  return <RecipeDataContext.Provider value={value}>{children}</RecipeDataContext.Provider>
}
