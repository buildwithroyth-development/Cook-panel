import { useEffect, useState } from 'react'
import { NavLink, Navigate, Outlet, useBlocker, useLocation, useNavigate } from 'react-router-dom'
import Icon from './Icon.jsx'
import Toaster from './Toaster.jsx'
import SaveBar from './SaveBar.jsx'
import OrderAlert from './OrderAlert.jsx'
import DrawerHost from '../drawers/DrawerHost.jsx'
import { LOGO } from '../data/seed.js'
import { useStore, discardDraft } from '../lib/store.js'
import { closeDrawer } from '../lib/drawer.js'
import { signedIn, signOut } from '../lib/auth.js'

const NAV = [
  ['', [['/', 'Dashboard', 'home'], ['/orders', 'Orders', 'bag']]],
  ['Catalogue', [['/products', 'Products', 'box'], ['/categories', 'Categories', 'grid'], ['/inventory', 'Inventory', 'stock'], ['/coupons', 'Coupons & combos', 'tag']]],
  ['Customers', [['/customers', 'Customers', 'users'], ['/reviews', 'Reviews', 'star']]],
  ['Store', [['/content', 'Website content', 'page'], ['/reports', 'Reports', 'chart'], ['/settings', 'Settings', 'gear']]],
]
const SHOP_URL = import.meta.env.VITE_SHOP_URL || 'http://localhost:5173/'

export default function Layout() {
  const { state, draft } = useStore()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [menu, setMenu] = useState(false)

  /* unsaved edits: ask before leaving the page */
  const blocker = useBlocker(({ currentLocation, nextLocation }) => !!draft && currentLocation.pathname !== nextLocation.pathname)
  useEffect(() => {
    if (blocker.state !== 'blocked') return
    if (confirm('Leave without saving your changes?')) { discardDraft(); blocker.proceed() } else blocker.reset()
  }, [blocker])
  useEffect(() => {
    if (!draft) return
    const stop = e => e.preventDefault()
    addEventListener('beforeunload', stop)
    return () => removeEventListener('beforeunload', stop)
  }, [draft])

  useEffect(() => { setMenu(false); closeDrawer(); scrollTo(0, 0) }, [pathname])

  if (!signedIn()) return <Navigate to="/login" replace />

  const newOrders = state.orders.filter(o => o.status === 'New').length
  const badge = { '/orders': newOrders, '/reviews': state.reviews.filter(r => r.st === 'Pending').length }

  return (
    <>
      <div className="app">
        <aside className={'side' + (menu ? ' open' : '')}>
          <div className="brand"><img className="logo" src={LOGO} alt="" /><div><b>Cook with Sangeetha</b><span>Store admin</span></div></div>
          <nav>
            {NAV.map(([g, items]) => (
              <div key={g || 'main'}>
                {g && <div className="grp">{g}</div>}
                {items.map(([to, label, icon]) => (
                  <NavLink key={to} to={to} end={to === '/'} className="nav">
                    <Icon n={icon} s={17} />{label}{badge[to] ? <span className="count">{badge[to]}</span> : null}
                  </NavLink>
                ))}
              </div>
            ))}
          </nav>
          <div className="me">
            <span className="av">SO</span>
            <div style={{ flex: 1 }}><div className="b small">Store Owner</div><div className="small faint">Admin</div></div>
            <button type="button" className="btn sm icon quiet" aria-label="Sign out" title="Sign out" onClick={() => { signOut(); navigate('/login') }}><Icon n="out" /></button>
          </div>
        </aside>
        <div className="scrim" onClick={() => setMenu(false)} />
        <div>
          <div className="top">
            <button type="button" className="btn icon burger" aria-label="Menu" onClick={() => setMenu(m => !m)}><Icon n="menu" /></button>
            <span className="mockchip">Sample data · not live yet</span>
            <span className="sp" />
            <button type="button" className="btn sm" aria-label={newOrders + ' new orders'} onClick={() => navigate('/orders?tab=New')}><Icon n="bell" s={15} />{newOrders} new</button>
            <a className="btn sm" href={SHOP_URL} target="_blank" rel="noopener noreferrer">View website <Icon n="ext" s={14} /></a>
          </div>
          <main><Outlet /></main>
        </div>
      </div>
      <DrawerHost />
      <SaveBar />
      <OrderAlert />
      <Toaster />
    </>
  )
}
