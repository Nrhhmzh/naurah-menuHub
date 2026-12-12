import { ChevronRight, House } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Breadcrumb({ items = [], admin = false }) {
  const trail = admin
    ? [
        { label: 'Recipe book', to: '/admin/recipes', icon: true },
        ...items,
      ]
    : [{ label: 'Home', to: '/', icon: true }, ...items]

  return (
    <nav className={`breadcrumb${admin ? ' breadcrumb-admin' : ''}`} aria-label="Breadcrumb">
      {trail.map((item, index) => {
        const isCurrent = index === trail.length - 1
        return (
          <span className="breadcrumb-part" key={`${item.label}-${index}`}>
            {index > 0 && <ChevronRight size={13} aria-hidden="true" />}
            {isCurrent ? (
              <span aria-current="page">{item.label}</span>
            ) : (
              <Link to={item.to || '/admin/recipes'}>
                {item.icon && <House size={13} aria-hidden="true" />}
                {item.label}
              </Link>
            )}
          </span>
        )
      })}
    </nav>
  )
}
