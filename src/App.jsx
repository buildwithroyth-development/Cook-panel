import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import Categories from './pages/Categories.jsx'
import Category from './pages/Category.jsx'
import Placeholder from './pages/Placeholder.jsx'
import Products from './pages/Products.jsx'
import { PAGES } from './nav.js'

const SCREENS = { '/products': Products, '/categories': Categories }

export default function App() {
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
