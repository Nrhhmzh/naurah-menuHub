import { ArrowLeft, ArrowRight, BookOpen, LockKeyhole, Sparkles } from 'lucide-react'
import { Link, Navigate } from 'react-router-dom'
import { useAdminAuth } from '../../hooks/useAdminAuth'

export default function AdminLogin() {
  const { isAdmin, login } = useAdminAuth()

  if (isAdmin) return <Navigate to="/admin/recipes" replace />

  return (
    <main className="login-page">
      <div className="login-decoration login-decoration-one" />
      <div className="login-decoration login-decoration-two" />
      <Link className="login-back" to="/"><ArrowLeft size={15} /> Back to Naurah's Kitchen</Link>
      <div className="login-card">
        <div className="login-mark"><BookOpen size={25} /></div>
        <span className="eyebrow">YOUR RECIPE STUDIO</span>
        <h1>Welcome <em>back.</em></h1>
        <p className="login-subtitle">Your private workspace for the recipes you share with everyone.</p>
        <div className="login-demo-note">
          <Sparkles size={17} />
          <span><strong>Demo mode</strong><br />Sign-in is simulated and recipe changes are temporary.</span>
        </div>
        <button className="button button-dark login-submit" type="button" onClick={login}>
          Open my Recipe Studio <ArrowRight size={17} />
        </button>
        <p className="login-footnote"><LockKeyhole size={13} /> Owner authentication will be added before production.</p>
      </div>
      <p className="login-bottom">NAURAH'S KITCHEN · RECIPE BOOK</p>
    </main>
  )
}
