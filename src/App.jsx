import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import Placeholder from './pages/Placeholder.jsx'
import { PAGES } from './nav.js'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        {PAGES.map((page) => (
          <Route key={page.path} path={page.path} element={<Placeholder {...page} />} />
        ))}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
