import { Pencil, Plus, Trash2, X } from 'lucide-react'
import { yupResolver } from '@hookform/resolvers/yup'
import { useForm } from 'react-hook-form'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import * as yup from 'yup'
import ConfirmDialog from './admin/ConfirmDialog'
import { useRecipeData } from '../hooks/useRecipeData'

const categoryColors = ['category-rose', 'category-lilac', 'category-peach', 'category-green']

function categoryNameSchema(categories, excludedCategoryId) {
  return yup.object({
    name: yup.string()
      .trim()
      .required('Enter a category name.')
      .max(35, 'Use 35 characters or fewer.')
      .test(
        'unique-category',
        'That category already exists.',
        (value) => !value || !categories.some((category) =>
          category.id !== excludedCategoryId && category.name.toLowerCase() === value.toLowerCase()),
      ),
  })
}

export default function CategoryManagerDialog({ onCancel }) {
  const { categories, recipes, addCategory, updateCategory, deleteCategory, error } = useRecipeData()
  const [categoryToEdit, setCategoryToEdit] = useState(null)
  const [categoryToDelete, setCategoryToDelete] = useState(null)
  const editableCategories = categories.filter((category) => category.id !== 'all')
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { name: '' },
    resolver: yupResolver(categoryNameSchema(categories, categoryToEdit?.id)),
  })

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onCancel()
    }

    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [onCancel])

  const handleSaveCategory = async ({ name }) => {
    const saved = categoryToEdit
      ? await updateCategory(categoryToEdit.id, { name })
      : await addCategory(name)
    if (!saved) return
    setCategoryToEdit(null)
    reset({ name: '' })
  }

  const handleDeleteCategory = async () => {
    if (categoryToDelete && await deleteCategory(categoryToDelete.id)) setCategoryToDelete(null)
  }

  const startEditing = (category) => {
    reset({ name: category.name })
    setCategoryToEdit(category)
  }

  const cancelEditing = () => {
    reset({ name: '' })
    setCategoryToEdit(null)
  }

  return createPortal(
    <>
      <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onCancel() }}>
        <section className="edit-modal category-manager-dialog" role="dialog" aria-modal="true" aria-labelledby="category-manager-title">
          <div className="modal-heading">
            <div>
              <span className="eyebrow">KEEP YOUR RECIPES ORGANIZED</span>
              <h2 id="category-manager-title">Manage categories</h2>
            </div>
            <button className="modal-close" type="button" onClick={onCancel} aria-label="Close dialog"><X size={19} /></button>
          </div>
          {error && <p className="data-error" role="alert">{error}</p>}
          <form className="menu-form category-manager-form" noValidate onSubmit={handleSubmit(handleSaveCategory)}>
            <label htmlFor="public-category-name">{categoryToEdit ? `Edit ${categoryToEdit.name}` : 'Add a category'}</label>
            <div className="category-manager-controls">
              <input id="public-category-name" {...register('name')} maxLength="35" autoFocus aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'public-category-name-error' : undefined} placeholder="e.g. Family favorites" />
              <button className="button button-dark" type="submit" disabled={isSubmitting}>
                {categoryToEdit ? 'Save category' : <><Plus size={15} /> Add category</>}
              </button>
              {categoryToEdit && <button className="button button-soft" type="button" onClick={cancelEditing}>Cancel edit</button>}
            </div>
            {errors.name && <span className="form-error" id="public-category-name-error" role="alert">{errors.name.message}</span>}
          </form>
          <div className="category-manager-list-heading">
            <h3>Your categories <span className="count-badge">{editableCategories.length}</span></h3>
            <p>Changes here update the filters on this page.</p>
          </div>
          <div className="category-admin-grid">
            {editableCategories.map((category, index) => {
              const recipeCount = recipes.filter((recipe) => recipe.category === category.id).length
              const cannotDelete = recipeCount > 0 || editableCategories.length === 1
              return (
                <article className={`category-admin-card ${categoryColors[index % categoryColors.length]}`} key={category.id}>
                  <div className="category-admin-top">
                    <span className="category-admin-icon">{category.icon}</span>
                    <div className="category-admin-actions">
                      <button type="button" aria-label={`Edit ${category.name}`} title="Edit category" onClick={() => startEditing(category)}><Pencil size={14} /></button>
                      <button type="button" aria-label={`Delete ${category.name}`} title={cannotDelete ? 'Move recipes or keep at least one category' : 'Delete category'} disabled={cannotDelete} onClick={() => setCategoryToDelete(category)}><Trash2 size={15} /></button>
                    </div>
                  </div>
                  <h3>{category.name}</h3>
                  <div className="category-admin-bottom"><span>{recipeCount} {recipeCount === 1 ? 'recipe' : 'recipes'}</span><span>{recipeCount ? 'In use' : 'Empty'}</span></div>
                </article>
              )
            })}
          </div>
        </section>
      </div>
      {categoryToDelete && (
        <ConfirmDialog
          title="Delete category?"
          message={`Delete “${categoryToDelete.name}”? This category is empty and will be removed from your filters.`}
          confirmLabel="Delete category"
          error={error}
          onCancel={() => setCategoryToDelete(null)}
          onConfirm={handleDeleteCategory}
        />
      )}
    </>,
    document.body,
  )
}
