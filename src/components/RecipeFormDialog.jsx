import { X } from 'lucide-react'
import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import RecipeForm from './admin/RecipeForm'

export default function RecipeFormDialog({ recipe, categories, onSave, onCancel, error }) {
  const isNew = recipe === 'new'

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

  return createPortal(
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onCancel() }}>
      <section className="edit-modal recipe-edit-modal" role="dialog" aria-modal="true" aria-labelledby="recipe-modal-title">
        <div className="modal-heading">
          <div>
            <span className="eyebrow">{isNew ? 'SOMETHING NEW TO MAKE' : 'A LITTLE RECIPE UPDATE'}</span>
            <h2 id="recipe-modal-title">{isNew ? 'Add a recipe' : 'Edit recipe'}</h2>
          </div>
          <button className="modal-close" type="button" onClick={onCancel} aria-label="Close dialog"><X size={19} /></button>
        </div>
        {error && <p className="data-error recipe-save-error" role="alert">{error}</p>}
        <RecipeForm
          recipe={isNew ? null : recipe}
          categories={categories}
          onSave={onSave}
          onCancel={onCancel}
          submitLabel={isNew ? 'Add recipe' : 'Save recipe'}
        />
      </section>
    </div>,
    document.body,
  )
}
