import { useMemo, useState } from 'react'
import AdminAuthContext from '../contexts/AdminAuthContext'

export default function AdminAuthProvider({ children }) {
  const [isAdmin, setIsAdmin] = useState(() => sessionStorage.getItem('menuhub-demo-admin') === 'true')

  const value = useMemo(
    () => ({
      isAdmin,
      login: () => {
        sessionStorage.setItem('menuhub-demo-admin', 'true')
        setIsAdmin(true)
      },
      logout: () => {
        sessionStorage.removeItem('menuhub-demo-admin')
        setIsAdmin(false)
      },
    }),
    [isAdmin],
  )

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>
}
