import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import OrderAlert from './OrderAlert.jsx'
import Sidebar from './Sidebar.jsx'
import TopBar from './TopBar.jsx'
import { PAGES } from '../nav.js'

export default function Layout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [mini, setMini] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => {
    const page = PAGES.find((p) => p.path === `/${pathname.split('/')[1]}`)
    document.title = `${page ? page.label : 'Store admin'} · Cook with Sangeetha`
    window.scrollTo(0, 0)
  }, [pathname])

  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e) => e.key === 'Escape' && setMenuOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen])

  return (
    <div className={mini ? 'app mini' : 'app'}>
      <Sidebar open={menuOpen} mini={mini} onNavigate={() => setMenuOpen(false)} onShrink={() => setMini((v) => !v)} />
      {menuOpen && <div className="scrim" onClick={() => setMenuOpen(false)} />}
      <div>
        <TopBar menuOpen={menuOpen} onMenu={() => setMenuOpen(true)} />
        <main>
          <Outlet />
        </main>
      </div>
      <OrderAlert />
    </div>
  )
}
