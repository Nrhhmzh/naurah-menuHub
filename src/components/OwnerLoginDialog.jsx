import { LockKeyhole, Sparkles, X } from 'lucide-react'
import { useEffect } from 'react'
import { createPortal } from 'react-dom'

export default function OwnerLoginDialog({ onCancel, onLogin }) {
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
      <section className="edit-modal owner-login-modal" role="dialog" aria-modal="true" aria-labelledby="owner-login-title">
        <div className="modal-heading">
          <div>
            <span className="eyebrow">YOUR RECIPE STUDIO</span>
            <h2 id="owner-login-title">Owner sign in</h2>
          </div>
          <button className="modal-close" type="button" onClick={onCancel} aria-label="Close dialog"><X size={19} /></button>
        </div>
        <div className="owner-preview-note">
          <Sparkles size={18} />
          <p><strong>Frontend preview</strong><br />Sign-in is simulated. Supabase is not connected, so owner changes are temporary too.</p>
        </div>
        <button className="button button-dark owner-login-submit" type="button" onClick={onLogin}>
          <LockKeyhole size={16} /> Enter owner preview
        </button>
      </section>
    </div>,
    document.body,
  )
}
