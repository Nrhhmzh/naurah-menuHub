import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { useEffect, useState } from 'react'
import PublicLayout from './layouts/PublicLayout'
import Home from './pages/Home'
import RecipeDetails from './pages/RecipeDetails'
import AdminAuthProvider from './providers/AdminAuthProvider'
import RecipeDataProvider from './providers/RecipeDataProvider'
import theme from './theme'

const themeStorageKey = 'naurahs-kitchen-theme'

function readThemePreference() {
  try {
    const preference = window.localStorage.getItem(themeStorageKey)
    if (preference === 'light' || preference === 'dark') return preference
  } catch (error) {
    console.warn('Unable to read the saved color theme.', error)
  }

  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function AppRoutes({ themeMode, onToggleTheme }) {
  return (
    <Routes>
      <Route element={<PublicLayout themeMode={themeMode} onToggleTheme={onToggleTheme} />}>
        <Route index element={<Home />} />
        <Route path="recipe/:recipeId" element={<RecipeDetails />} />
      </Route>
      <Route path="admin/*" element={<Navigate to="/" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  const [themeMode, setThemeMode] = useState(readThemePreference)
  const colors = themeMode === 'dark' ? theme.darkColors : theme.colors

  useEffect(() => {
    document.documentElement.dataset.theme = themeMode
    try {
      window.localStorage.setItem(themeStorageKey, themeMode)
    } catch (error) {
      console.warn('Unable to save the color theme preference.', error)
    }
  }, [themeMode])

  const toggleTheme = () => {
    setThemeMode((currentMode) => currentMode === 'dark' ? 'light' : 'dark')
  }

  return (
    <BrowserRouter>
      <AdminAuthProvider>
        <RecipeDataProvider>
          <div
            className="app-theme"
            data-theme={themeMode}
            style={{
              '--theme-ink': colors.ink,
              '--theme-muted': colors.muted,
              '--theme-paper': colors.paper,
              '--theme-blush': colors.blush,
              '--theme-pink': colors.pink,
              '--theme-lilac': colors.lilac,
              '--theme-purple': colors.purple,
              '--theme-line': colors.line,
              '--theme-green': colors.green,
            }}
          >
            <AppRoutes themeMode={themeMode} onToggleTheme={toggleTheme} />
          </div>
        </RecipeDataProvider>
      </AdminAuthProvider>
    </BrowserRouter>
  )
}
