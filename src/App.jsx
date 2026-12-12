import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import PublicLayout from './layouts/PublicLayout'
import Home from './pages/Home'
import RecipeDetails from './pages/RecipeDetails'
import AdminAuthProvider from './providers/AdminAuthProvider'
import RecipeDataProvider from './providers/RecipeDataProvider'
import theme from './theme'

function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<Home />} />
        <Route path="recipe/:recipeId" element={<RecipeDetails />} />
      </Route>
      <Route path="admin/*" element={<Navigate to="/" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AdminAuthProvider>
        <RecipeDataProvider>
          <div
            className="app-theme"
            style={{
              '--theme-ink': theme.colors.ink,
              '--theme-muted': theme.colors.muted,
              '--theme-paper': theme.colors.paper,
              '--theme-blush': theme.colors.blush,
              '--theme-pink': theme.colors.pink,
              '--theme-lilac': theme.colors.lilac,
              '--theme-purple': theme.colors.purple,
              '--theme-line': theme.colors.line,
              '--theme-green': theme.colors.green,
            }}
          >
            <AppRoutes />
          </div>
        </RecipeDataProvider>
      </AdminAuthProvider>
    </BrowserRouter>
  )
}
