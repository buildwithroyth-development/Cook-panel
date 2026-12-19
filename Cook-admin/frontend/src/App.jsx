import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import Login from './pages/Login.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Orders from './pages/Orders.jsx'
import Products from './pages/Products.jsx'
import Categories from './pages/Categories.jsx'
import Inventory from './pages/Inventory.jsx'
import Coupons from './pages/Coupons.jsx'
import Customers from './pages/Customers.jsx'
import Reviews from './pages/Reviews.jsx'
import Content from './pages/Content.jsx'
import Reports from './pages/Reports.jsx'
import Settings from './pages/Settings.jsx'

const router = createBrowserRouter([
  { path: '/login', element: <Login /> },
  {
    element: <Layout />,
    children: [
      { index: true, element: <Dashboard /> },
      { path: 'orders', element: <Orders /> },
      { path: 'products', element: <Products /> },
      { path: 'categories', element: <Categories /> },
      { path: 'categories/:name', element: <Categories /> },
      { path: 'inventory', element: <Inventory /> },
      { path: 'coupons', element: <Coupons /> },
      { path: 'customers', element: <Customers /> },
      { path: 'reviews', element: <Reviews /> },
      { path: 'content', element: <Content /> },
      { path: 'reports', element: <Reports /> },
      { path: 'settings', element: <Settings /> },
      { path: '*', element: <Dashboard /> },
    ],
  },
], { basename: import.meta.env.BASE_URL.replace(/\/$/, '') || '/' })

export default function App() {
  return <RouterProvider router={router} />
}
