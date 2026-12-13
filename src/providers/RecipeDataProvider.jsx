import { useCallback, useEffect, useMemo, useState } from 'react'
import { categories as initialCategories, recipes as initialRecipes } from '../data/demoData'
import RecipeDataContext from '../contexts/RecipeDataContext'
import { useAdminAuth } from '../hooks/useAdminAuth'
import { createCategory, deleteCategory as deleteCategoryFromSupabase, fetchCategories, updateCategoryRecord } from '../services/categoryService'
import { deleteRecipe as deleteRecipeFromSupabase, fetchRecipes, saveRecipe as saveRecipeToSupabase, uploadRecipeImage } from '../services/recipeService'
import { isSupabaseConfigured } from '../services/supabase'

const favoriteStorageKey = 'naurahs-kitchen-favorites'

function readStoredFavorites() {
  try {
    const storedFavorites = localStorage.getItem(favoriteStorageKey)
    if (!storedFavorites) return { favorites: [], error: '' }

    const favorites = JSON.parse(storedFavorites)
    if (!Array.isArray(favorites) || !favorites.every((id) => typeof id === 'string')) {
      return { favorites: [], error: 'Saved recipes could not be read from this browser.' }
    }

    return { favorites: [...new Set(favorites)], error: '' }
  } catch {
    return { favorites: [], error: 'Saved recipes could not be read from this browser.' }
  }
}

export default function RecipeDataProvider({ children }) {
  const { isAdmin, isLoading: authLoading, user } = useAdminAuth()
  const [recipes, setRecipes] = useState(isSupabaseConfigured ? [] : initialRecipes)
  const [categories, setCategories] = useState(isSupabaseConfigured ? [{ id: 'all', name: 'All recipes', icon: '✳' }] : initialCategories)
  const [loadedForSession, setLoadedForSession] = useState(null)
  const [error, setError] = useState('')
  const [storedFavorites] = useState(readStoredFavorites)
  const [favorites, setFavorites] = useState(storedFavorites.favorites)
  const [favoritesError, setFavoritesError] = useState(storedFavorites.error)
  const sessionKey = isAdmin ? user?.id : 'guest'
  const isLoading = isSupabaseConfigured && (authLoading || loadedForSession !== sessionKey)

  const toggleFavorite = useCallback((recipeId) => {
    const nextFavorites = favorites.includes(recipeId)
      ? favorites.filter((id) => id !== recipeId)
      : [...favorites, recipeId]

    setFavorites(nextFavorites)
    try {
      localStorage.setItem(favoriteStorageKey, JSON.stringify(nextFavorites))
      setFavoritesError('')
    } catch {
      setFavoritesError('Saved recipes could not be stored in this browser.')
    }
  }, [favorites])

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

  const prepareRecipe = useCallback(async (recipe) => {
    const { imageFile, ...recipeData } = recipe
    if (!imageFile) return recipeData

    return {
      ...recipeData,
      image: persistChanges
        ? await uploadRecipeImage(imageFile, user?.id)
        : URL.createObjectURL(imageFile),
    }
  }, [persistChanges, user])

  const value = useMemo(
    () => ({
      recipes,
      categories,
      favorites,
      favoritesError,
      toggleFavorite,
      isLoading,
      error,
      clearError: () => setError(''),
      addRecipe: (recipe) => runMutation(async () => {
        const recipeData = await prepareRecipe(recipe)
        const recipeId = persistChanges ? await saveRecipeToSupabase(null, recipeData) : crypto.randomUUID()
        setRecipes((items) => [{ ...recipeData, id: recipeId }, ...items])
      }),
      updateRecipe: (recipeId, updates) => runMutation(async () => {
        const recipeData = await prepareRecipe(updates)
        if (persistChanges) await saveRecipeToSupabase(recipeId, recipeData)
        setRecipes((items) => items.map((item) => (item.id === recipeId ? { ...item, ...recipeData } : item)))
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
    [recipes, categories, favorites, favoritesError, toggleFavorite, isLoading, error, persistChanges, prepareRecipe, user],
  )

  return <RecipeDataContext.Provider value={value}>{children}</RecipeDataContext.Provider>
}
