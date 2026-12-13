import { supabase } from './supabase'

function throwOnError(error) {
  if (error) throw error
}

export async function fetchCategories() {
  const { data, error } = await supabase
    .from('categories')
    .select('id, name, icon')
    .order('created_at', { ascending: true })

  throwOnError(error)
  return data.map((category) => ({
    ...category,
    icon: category.icon === '✿' ? '🍳' : category.icon,
  }))
}

export async function createCategory(ownerId, name) {
  const { data, error } = await supabase
    .from('categories')
    .insert({ owner_id: ownerId, name, icon: '🍳' })
    .select('id, name, icon')
    .single()

  throwOnError(error)
  return data
}

export async function updateCategoryRecord(categoryId, updates) {
  const { data, error } = await supabase
    .from('categories')
    .update(updates)
    .eq('id', categoryId)
    .select('id, name, icon')
    .single()

  throwOnError(error)
  return data
}

export async function deleteCategory(categoryId) {
  const { data, error } = await supabase
    .from('categories')
    .delete()
    .eq('id', categoryId)
    .select('id')
    .maybeSingle()

  throwOnError(error)
  if (!data) throw new Error('Category was not found or you do not have permission to delete it.')
}