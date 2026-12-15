import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import Categories from './pages/Categories.jsx'
import Category from './pages/Category.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Inventory from './pages/Inventory.jsx'
import Placeholder from './pages/Placeholder.jsx'
import Products from './pages/Products.jsx'
import Reports from './pages/Reports.jsx'
import Login from './pages/Login.jsx'
import { useSession } from './lib/session.jsx'
import { PAGES } from './nav.js'

const SCREENS = { '/': Dashboard, '/reports': Reports, '/products': Products, '/categories': Categories, '/inventory': Inventory }

export default function App() {
  const { user } = useSession()
  if (user === undefined) return <div className="login" role="status" aria-label="Loading" />
  if (!user) return <Login />
  return (
    <Routes>
      <Route element={<Layout />}>
        {PAGES.map((page) => {
          const Screen = SCREENS[page.path] ?? Placeholder
          return <Route key={page.path} path={page.path} element={<Screen {...page} />} />
        })}
        <Route path="/categories/:id" element={<Category />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
