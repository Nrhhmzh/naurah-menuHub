import { ArrowUpRight, Flower2, LogOut, LockKeyhole } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useState } from 'react'
import OwnerLoginDialog from './OwnerLoginDialog'
import { useAdminAuth } from '../hooks/useAdminAuth'

export default function Navbar() {
  const { isAdmin, login, logout, isLoading, isConfigured } = useAdminAuth()
  const [loginOpen, setLoginOpen] = useState(false)
  const [authError, setAuthError] = useState('')

  const handleLogout = async () => {
    setAuthError('')
    try {
      await logout()
    } catch (error) {
      setAuthError(error.message || 'Unable to sign out.')
    }
  }

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link className="brand" to="/" aria-label="Naurah's Kitchen home">
          <span className="brand-mark"><Flower2 size={21} strokeWidth={1.7} /></span>
          <span className="brand-name">naurah's<span> kitchen</span></span>
        </Link>
        <nav className="public-nav" aria-label="Main navigation">
          <a href="/#recipes">Recipes</a>
          <a href="/#about">About me</a>
        </nav>
        <div className="header-actions">
          <button
            className="owner-access-button"
            type="button"
            aria-label={isAdmin ? 'Sign out of owner mode' : 'Owner sign in'}
            disabled={isLoading}
            onClick={() => isAdmin ? handleLogout() : setLoginOpen(true)}
          >
            {isAdmin ? <LogOut size={15} /> : <LockKeyhole size={15} />}
            <span>{isLoading ? 'Checking session…' : isAdmin ? 'Owner mode · Sign out' : 'Owner sign in'}</span>
          </button>
          <a className="header-cta" href="/#recipes">
            Find a recipe <ArrowUpRight size={15} />
          </a>
        </div>
      </div>
      {authError && <p className="header-auth-error" role="alert">{authError}</p>}
      {loginOpen && (
        <OwnerLoginDialog
          isConfigured={isConfigured}
          onCancel={() => setLoginOpen(false)}
          onLogin={login}
        />
      )}
    </header>
  )
}