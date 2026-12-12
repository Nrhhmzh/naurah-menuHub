import { AlertTriangle } from 'lucide-react'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'

export default function ConfirmDialog({ title, message, confirmLabel = 'Delete', onCancel, onConfirm, error = '' }) {
  const [isSubmitting, setIsSubmitting] = useState(false)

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

  const handleConfirm = async () => {
    setIsSubmitting(true)
    try {
      await onConfirm()
    } finally {
      setIsSubmitting(false)
    }
  }

  return createPortal(
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onCancel() }}>
      <section className="edit-modal confirmation-dialog" role="alertdialog" aria-modal="true" aria-labelledby="confirmation-title" aria-describedby="confirmation-message">
        <div className="confirmation-icon"><AlertTriangle size={20} /></div>
        <h2 id="confirmation-title">{title}</h2>
        <p id="confirmation-message">{message}</p>
        {error && <p className="data-error" role="alert">{error}</p>}
        <div className="confirmation-actions">
          <button className="button button-soft" type="button" autoFocus disabled={isSubmitting} onClick={onCancel}>Cancel</button>
          <button className="button button-danger" type="button" disabled={isSubmitting} onClick={handleConfirm}>{isSubmitting ? 'Deleting…' : confirmLabel}</button>
        </div>
      </section>
    </div>,
    document.body,
  )
}
