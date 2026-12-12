import { LockKeyhole, Sparkles, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'

export default function OwnerLoginDialog({ onCancel, onLogin, isConfigured }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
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

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)
    try {
      await onLogin({ email, password })
      onCancel()
    } catch (loginError) {
      setError(loginError.message || 'Unable to sign in. Check your email and password.')
    } finally {
      setIsSubmitting(false)
    }
  }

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
          <p>
            <strong>Owner access</strong><br />
            {isConfigured
              ? 'Sign in with the owner email and password you created in Supabase.'
              : 'Add your Supabase project URL and anon key to .env.local before signing in.'}
          </p>
        </div>
        <form className="menu-form owner-login-form" onSubmit={handleSubmit}>
          <label htmlFor="owner-email">Email
            <input id="owner-email" type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} />
          </label>
          <label htmlFor="owner-password">Password
            <input id="owner-password" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} />
          </label>
          {error && <p className="data-error" role="alert">{error}</p>}
          <button className="button button-dark owner-login-submit" type="submit" disabled={!isConfigured || isSubmitting}>
            <LockKeyhole size={16} /> {isSubmitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </section>
    </div>,
    document.body,
  )
}
