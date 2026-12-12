import { useCallback, useEffect, useMemo, useState } from 'react'
import AdminAuthContext from '../contexts/AdminAuthContext'
import { isSupabaseConfigured, supabase } from '../services/supabase'

export default function AdminAuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [isLoading, setIsLoading] = useState(isSupabaseConfigured)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isSupabaseConfigured) {
      return undefined
    }

    let active = true
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (active) setSession(nextSession)
    })

    supabase.auth.getSession()
      .then(({ data, error: sessionError }) => {
        if (!active) return
        if (sessionError) setError(sessionError.message)
        else setSession(data.session)
      })
      .catch((sessionError) => {
        if (active) setError(sessionError.message || 'Unable to restore your Supabase session.')
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  const login = useCallback(async ({ email, password }) => {
    if (!supabase) throw new Error('Add your Supabase URL and anon key to .env.local before signing in.')

    setError('')
    const { error: loginError } = await supabase.auth.signInWithPassword({ email, password })
    if (loginError) throw loginError
  }, [])

  const logout = useCallback(async () => {
    if (!supabase) return

    setError('')
    const { error: logoutError } = await supabase.auth.signOut()
    if (logoutError) throw logoutError
  }, [])

  const value = useMemo(
    () => ({
      isAdmin: Boolean(session?.user),
      user: session?.user || null,
      isLoading,
      isConfigured: isSupabaseConfigured,
      error,
      login,
      logout,
    }),
    [session, isLoading, error, login, logout],
  )

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>
}
