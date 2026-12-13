import { supabase } from './supabase'

const recipeImagesBucket = 'recipe-images'
const imageExtensions = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
}
const maxImageSize = 5 * 1024 * 1024

function throwOnError(error) {
  if (error) throw error
}

export async function uploadRecipeImage(file, ownerId) {
  const extension = imageExtensions[file.type]
  if (!extension) throw new Error('Choose a JPG, PNG, or WEBP image.')
  if (file.size > maxImageSize) throw new Error('Choose an image smaller than 5 MB.')
  if (!ownerId) throw new Error('Sign in before uploading a recipe image.')

  const path = `${ownerId}/${crypto.randomUUID()}.${extension}`
  const { data, error } = await supabase.storage
    .from(recipeImagesBucket)
    .upload(path, file, {
      cacheControl: '3600',
      contentType: file.type,
      upsert: false,
    })

  throwOnError(error)
  return supabase.storage.from(recipeImagesBucket).getPublicUrl(data.path).data.publicUrl
}

function mapRecipe(row) {
  return {
    id: row.id,
    name: row.name,
    category: row.category_id,
    description: row.description,
    tips: row.tips || '',
    prepTime: row.prep_time,
    cookTime: row.cook_time,
    servings: row.servings,
    difficulty: row.difficulty,
    tag: row.tag,
    image: row.image_url,
    available: row.is_published,
    color: row.color,
    ingredients: (row.recipe_ingredients || [])
      .sort((left, right) => left.sort_order - right.sort_order)
      .map(({ amount, name }) => ({ amount, name })),
    instructions: (row.recipe_steps || [])
      .sort((left, right) => left.sort_order - right.sort_order)
      .map(({ instruction }) => instruction),
  }
}

export async function fetchRecipes() {
  const { data, error } = await supabase
    .from('recipes')
    .select('id, name, category_id, description, tips, prep_time, cook_time, servings, difficulty, tag, image_url, is_published, color, recipe_ingredients(amount, name, sort_order), recipe_steps(instruction, sort_order)')
    .order('created_at', { ascending: false })

  throwOnError(error)
  return data.map(mapRecipe)
}

export async function saveRecipe(recipeId, recipe) {
  const { data, error } = await supabase.rpc('save_recipe', {
    p_recipe_id: recipeId,
    p_category_id: recipe.category,
    p_name: recipe.name,
    p_description: recipe.description,
    p_tips: recipe.tips || '',
    p_prep_time: recipe.prepTime,
    p_cook_time: recipe.cookTime,
    p_servings: recipe.servings,
    p_difficulty: recipe.difficulty,
    p_tag: recipe.tag || '',
    p_image_url: recipe.image || '',
    p_is_published: recipe.available,
    p_color: recipe.color || 'rose',
    p_ingredients: recipe.ingredients,
    p_instructions: recipe.instructions,
  })

  throwOnError(error)
  return data
}

export async function deleteRecipe(recipeId) {
  const { data, error } = await supabase
    .from('recipes')
    .delete()
    .eq('id', recipeId)
    .select('id')
    .maybeSingle()

  throwOnError(error)
  if (!data) throw new Error('Recipe was not found or you do not have permission to delete it.')
}
