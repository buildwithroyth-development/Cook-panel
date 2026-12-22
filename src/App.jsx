import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout.jsx'
const Categories = lazy(() => import('./pages/Categories.jsx'))
const Category = lazy(() => import('./pages/Category.jsx'))
const Dashboard = lazy(() => import('./pages/Dashboard.jsx'))
const Content = lazy(() => import('./pages/Content.jsx'))
const Coupons = lazy(() => import('./pages/Coupons.jsx'))
const Customers = lazy(() => import('./pages/Customers.jsx'))
const Orders = lazy(() => import('./pages/Orders.jsx'))
const Users = lazy(() => import('./pages/Users.jsx'))
const Reviews = lazy(() => import('./pages/Reviews.jsx'))
const Settings = lazy(() => import('./pages/Settings.jsx'))
const Inventory = lazy(() => import('./pages/Inventory.jsx'))
const Placeholder = lazy(() => import('./pages/Placeholder.jsx'))
const Products = lazy(() => import('./pages/Products.jsx'))
const Reports = lazy(() => import('./pages/Reports.jsx'))
import Login from './pages/Login.jsx'
import { useSession } from './lib/session.jsx'
import { PAGES } from './nav.js'

const SCREENS = {
  '/': Dashboard,
  '/orders': Orders,
  '/products': Products,
  '/categories': Categories,
  '/inventory': Inventory,
  '/coupons': Coupons,
  '/customers': Customers,
  '/reviews': Reviews,
  '/content': Content,
  '/reports': Reports,
  '/settings': Settings,
  '/users': Users,
}

export default function App() {
  const { user } = useSession()
  if (user === undefined) return <div className="login" role="status" aria-label="Loading" />
  if (!user) return <Login />
  return (
    <Suspense fallback={<div className="login" role="status" aria-label="Loading" />}>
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
    </Suspense>
  )
}
