import { useContext } from 'react'
import RecipeDataContext from '../contexts/RecipeDataContext'

export function useRecipeData() {
  const context = useContext(RecipeDataContext)
  if (!context) throw new Error('useRecipeData must be used within RecipeDataProvider')
  return context
}
