import { Camera, Heart } from 'lucide-react'
import { Link, Outlet } from 'react-router-dom'
import Navbar from '../components/Navbar'

export default function PublicLayout() {
  return (
    <div className="public-site">
      <Navbar />
      <main><Outlet /></main>
      <footer className="site-footer" id="about">
        <div className="footer-main">
          <div className="footer-brand">
            <Link className="brand" to="/">
              <span className="brand-mark"><span>✿</span></span>
              <span className="brand-name">naurah's<span> kitchen</span></span>
            </Link>
            <p>A personal collection of recipes<br />made with love and shared with you.</p>
          </div>
          <div className="footer-note">
            <span className="eyebrow">FROM MY KITCHEN TO YOURS</span>
            <p><Heart size={15} /> Home cooking, made to be shared</p>
            <p>New recipes added along the way</p>
          </div>
          <a className="social-link" href="https://instagram.com" aria-label="Instagram">
            <Camera size={18} />
          </a>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Naurah's Kitchen. Made with a little love.</span>
          <span>Good things take time (and butter).</span>
        </div>
      </footer>
    </div>
  )
}
