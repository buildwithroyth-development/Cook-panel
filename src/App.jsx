import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import Placeholder from './pages/Placeholder.jsx'
import Products from './pages/Products.jsx'
import { PAGES } from './nav.js'

const SCREENS = { '/products': Products }

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        {PAGES.map((page) => {
          const Screen = SCREENS[page.path] ?? Placeholder
          return <Route key={page.path} path={page.path} element={<Screen {...page} />} />
        })}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
