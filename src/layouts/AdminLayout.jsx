import { ArrowUpRight, BookOpen, CookingPot, LogOut, PanelsTopLeft } from 'lucide-react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import Breadcrumb from '../components/Breadcrumb'
import { useAdminAuth } from '../hooks/useAdminAuth'
import { useRecipeData } from '../hooks/useRecipeData'

const adminSections = [
  { to: '/admin/recipes', label: 'Recipes', icon: BookOpen },
  { to: '/admin/categories', label: 'Categories', icon: PanelsTopLeft },
]

export default function AdminLayout() {
  const { logout } = useAdminAuth()
  const { recipes } = useRecipeData()
  const location = useLocation()
  const page = location.pathname.split('/').filter(Boolean).at(-1)
  const pageLabel = location.pathname.endsWith('/new')
    ? 'Add recipe'
    : location.pathname.endsWith('/edit')
      ? 'Edit recipe'
      : page === 'categories'
        ? 'Categories'
        : 'Recipes'

  return (
    <div className="admin-app">
      <aside className="admin-sidebar">
        <NavLink className="admin-brand" to="/admin/recipes">
          <span className="brand-mark"><CookingPot size={20} /></span>
          <span>naurah's<span> kitchen</span><small>RECIPE STUDIO</small></span>
        </NavLink>
        <div className="sidebar-label">MY RECIPE STUDIO</div>
        <nav className="admin-nav" aria-label="Recipe studio navigation">
          {adminSections.map(({ to, label, icon: Icon }) => (
            <NavLink className={({ isActive }) => `admin-nav-link${isActive ? ' active' : ''}`} to={to} key={to}>
              <Icon size={17} strokeWidth={1.8} /> {label}
              {label === 'Recipes' && <span className="nav-count">{String(recipes.length).padStart(2, '0')}</span>}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="admin-profile">
            <span className="avatar">NK</span>
            <span><strong>Naurah</strong><small>Studio owner</small></span>
          </div>
          <button className="logout-button" type="button" onClick={logout}>
            <LogOut size={16} /> Sign out
          </button>
        </div>
      </aside>
      <div className="admin-main">
        <header className="admin-topbar">
          <Breadcrumb admin items={[{ label: pageLabel }]} />
          <a className="view-site-link" href="/" target="_blank" rel="noreferrer">
            View recipe site <ArrowUpRight size={15} />
          </a>
        </header>
        <main className="admin-content"><Outlet /></main>
      </div>
    </div>
  )
}
