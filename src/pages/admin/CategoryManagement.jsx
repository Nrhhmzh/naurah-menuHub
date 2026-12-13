import { Check, CookingPot, Pencil, Plus, Trash2, X } from 'lucide-react'
import { yupResolver } from '@hookform/resolvers/yup'
import { useForm } from 'react-hook-form'
import { createPortal } from 'react-dom'
import { useEffect, useState } from 'react'
import * as yup from 'yup'
import ConfirmDialog from '../../components/admin/ConfirmDialog'
import { useRecipeData } from '../../hooks/useRecipeData'

const categoryColors = ['category-rose', 'category-lilac', 'category-peach', 'category-green']

function categoryNameSchema(categories, excludedCategoryId) {
  return yup.object({
    name: yup.string()
      .trim()
      .required('Enter a category name.')
      .max(35, 'Use 35 characters or fewer.')
      .test(
        'unique-category',
        'That category already exists in your recipe box.',
        (value) => !value || !categories.some((category) =>
          category.id !== excludedCategoryId && category.name.toLowerCase() === value.toLowerCase()),
      ),
  })
}

export default function CategoryManagement() {
  const { categories, recipes, addCategory, updateCategory, deleteCategory } = useRecipeData()
  const [categoryToDelete, setCategoryToDelete] = useState(null)
  const [categoryToEdit, setCategoryToEdit] = useState(null)
  const customCategories = categories.filter((category) => category.id !== 'all')
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { name: '' },
    resolver: yupResolver(categoryNameSchema(categories)),
  })
  const {
    register: registerEdit,
    handleSubmit: handleEditSubmit,
    reset: resetEditForm,
    formState: { errors: editErrors, isSubmitting: isEditSubmitting },
  } = useForm({
    defaultValues: { name: '' },
    resolver: yupResolver(categoryNameSchema(categories, categoryToEdit?.id)),
  })

  useEffect(() => {
    if (!categoryToEdit) return undefined

    const previousOverflow = document.body.style.overflow
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setCategoryToEdit(null)
    }

    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [categoryToEdit])

  const handleAddCategory = ({ name }) => {
    addCategory(name)
    reset()
  }

  const openEditCategory = (category) => {
    resetEditForm({ name: category.name })
    setCategoryToEdit(category)
  }

  const closeEditCategory = () => {
    setCategoryToEdit(null)
    resetEditForm({ name: '' })
  }

  const handleEditCategory = ({ name }) => {
    if (!categoryToEdit) return
    updateCategory(categoryToEdit.id, { name })
    closeEditCategory()
  }

  const confirmDeleteCategory = () => {
    if (categoryToDelete) deleteCategory(categoryToDelete.id)
    setCategoryToDelete(null)
  }

  return (
    <div className="management-page page-enter">
      <div className="admin-page-heading">
        <div><span className="eyebrow">KEEP YOUR RECIPES ORGANIZED</span><h1>Recipe <em>categories</em></h1><p>Make it easy to find just the right thing to cook.</p></div>
      </div>
      <section className="admin-panel category-create-panel">
        <div className="category-create-copy"><span className="category-create-icon"><CookingPot size={18} /></span><div><h2>Add a category</h2><p>Give a collection of recipes a home.</p></div></div>
        <form className="category-create-form" noValidate onSubmit={handleSubmit(handleAddCategory)}>
          <label htmlFor="category-name">Category name</label>
          <div className="category-create-controls">
            <input id="category-name" {...register('name')} maxLength="35" aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'category-name-error' : undefined} placeholder="e.g. Family favorites" />
            <button className="button button-dark" type="submit" disabled={isSubmitting}><Plus size={16} /> Add category</button>
          </div>
          {errors.name && <span className="form-error" id="category-name-error" role="alert">{errors.name.message}</span>}
        </form>
      </section>
      <div className="category-list-heading"><div><h2>Your categories <span className="count-badge">{customCategories.length}</span></h2><p>Categories are shown as filters on your public recipe page.</p></div></div>
      <div className="category-admin-grid">
        {customCategories.map((category, index) => {
          const recipeCount = recipes.filter((recipe) => recipe.category === category.id).length
          return (
            <article className={`category-admin-card ${categoryColors[index % categoryColors.length]}`} key={category.id}>
              <div className="category-admin-top">
                <span className="category-admin-icon">{category.icon}</span>
                <div className="category-admin-actions">
                  <button type="button" aria-label={`Edit ${category.name}`} title="Edit category" onClick={() => openEditCategory(category)}><Pencil size={14} /></button>
                  <button type="button" aria-label={`Delete ${category.name}`} title={recipeCount ? 'Move recipes to another category first' : customCategories.length === 1 ? 'Keep at least one category' : 'Delete category'} disabled={recipeCount > 0 || customCategories.length === 1} onClick={() => setCategoryToDelete(category)}><Trash2 size={15} /></button>
                </div>
              </div>
              <h3>{category.name}</h3>
              <div className="category-admin-bottom"><span>{recipeCount} {recipeCount === 1 ? 'recipe' : 'recipes'}</span><span>{recipeCount ? 'In use' : 'Empty'}</span></div>
            </article>
          )
        })}
      </div>
      <div className="category-tip"><span><Check size={16} /></span> Keep category names short and sweet, so browsing stays a breeze.</div>
      <div className="demo-disclaimer">Your categories are saved in memory for this preview only.</div>
      {categoryToEdit && createPortal(
        <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) closeEditCategory() }}>
          <section className="edit-modal category-edit-modal" role="dialog" aria-modal="true" aria-labelledby="edit-category-title">
            <div className="modal-heading">
              <div><span className="eyebrow">KEEP YOUR RECIPE BOX TIDY</span><h2 id="edit-category-title">Edit category</h2></div>
              <button className="modal-close" type="button" onClick={closeEditCategory} aria-label="Close dialog"><X size={19} /></button>
            </div>
            <form className="menu-form category-edit-form" noValidate onSubmit={handleEditSubmit(handleEditCategory)}>
              <label htmlFor="edit-category-name">Category name</label>
              <input id="edit-category-name" {...registerEdit('name')} maxLength="35" autoFocus aria-invalid={Boolean(editErrors.name)} aria-describedby={editErrors.name ? 'edit-category-name-error' : undefined} />
              {editErrors.name && <span className="form-error" id="edit-category-name-error" role="alert">{editErrors.name.message}</span>}
              <div className="modal-actions">
                <button className="button button-soft" type="button" onClick={closeEditCategory}>Cancel</button>
                <button className="button button-dark" type="submit" disabled={isEditSubmitting}>Save category</button>
              </div>
            </form>
          </section>
        </div>,
        document.body,
      )}
      {categoryToDelete && (
        <ConfirmDialog
          title="Delete category?"
          message={`Delete “${categoryToDelete.name}”? This category is empty and will be removed from your recipe filters.`}
          confirmLabel="Delete category"
          onCancel={() => setCategoryToDelete(null)}
          onConfirm={confirmDeleteCategory}
        />
      )}
    </div>
  )
}
