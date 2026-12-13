import { CookingPot, Heart } from 'lucide-react'
import { Link, Outlet } from 'react-router-dom'
import Navbar from '../components/Navbar'

export default function PublicLayout({ themeMode, onToggleTheme }) {
  return (
    <div className="public-site">
      <Navbar themeMode={themeMode} onToggleTheme={onToggleTheme} />
      <main><Outlet /></main>
      <footer className="site-footer" id="about">
        <div className="footer-main">
          <div className="footer-brand">
            <Link className="brand" to="/">
              <span className="brand-mark"><CookingPot size={21} strokeWidth={1.7} /></span>
              <span className="brand-name">naurah's<span> kitchen</span></span>
            </Link>
            <p>A personal collection of recipes<br />made with love and shared with you.</p>
          </div>
          <div className="footer-note">
            <span className="eyebrow">FROM MY KITCHEN TO YOURS</span>
            <p><Heart size={15} /> Home cooking, made to be shared</p>
            <p>New recipes added along the way</p>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Naurah's Kitchen. Made with a little love.</span>
          <span>Good things take time (and butter).</span>
        </div>
      </footer>
    </div>
  )
}
