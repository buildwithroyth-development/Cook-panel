import { useLayoutEffect, useRef, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import Icon from './Icon.jsx'
import { NAV } from '../nav.js'
import { useSession } from '../lib/session.jsx'

export default function Sidebar({ unseen = 0, open, mini, onNavigate, onShrink }) {
  const { user } = useSession()
  const email = user?.email ?? ''
  const nav = useRef(null)
  const { pathname } = useLocation()
  // One highlight that slides to the current page, instead of each row lighting up on its own.
  const [pill, setPill] = useState(null)
  const [ready, setReady] = useState(false)
  useLayoutEffect(() => {
    const box = nav.current
    function place() {
      const on = box.querySelector('[aria-current]')
      if (!on) return setPill(null)
      setPill({ y: on.offsetTop, x: on.offsetLeft, w: on.offsetWidth, h: on.offsetHeight })
    }
    place()
    const watch = new ResizeObserver(place)
    watch.observe(box)
    const frame = requestAnimationFrame(() => setReady(true))
    return () => {
      watch.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [pathname, mini])
  return (
    <aside id="sidebar" className={open ? 'side open' : 'side'}>
      <div className="brand">
        <img className="logo" src="/logo.png" alt="" />
        <div>
          <b>Cook with Sangeetha</b>
          <span>Store admin</span>
        </div>
      </div>
      <nav aria-label="Main" ref={nav}>
        {pill && (
          <span
            className={ready ? 'nav-pill ready' : 'nav-pill'}
            aria-hidden="true"
            style={{ width: pill.w, height: pill.h, transform: `translate(${pill.x}px, ${pill.y}px)` }}
          />
        )}
        {NAV.map((section) => (
          <div key={section.group ?? 'main'}>
            {section.group && <div className="grp">{section.group}</div>}
            {section.items.map((item) => (
              <NavLink key={item.path} to={item.path} end={item.path === '/'} className="nav" title={mini ? item.label : undefined} onClick={onNavigate}>
                <Icon name={item.icon} size={18} />
                <span className="lbl">{item.label}</span>
                {item.path === '/orders' && unseen > 0 && (
                  <span key={unseen} className="wa-badge" role="status" aria-label={`${unseen} new ${unseen === 1 ? 'order' : 'orders'}`}>{unseen > 99 ? '99+' : unseen}</span>
                )}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>
      <button type="button" className="collapse" aria-pressed={mini} title={mini ? 'Widen menu' : undefined} onClick={onShrink}>
        <span aria-hidden="true">{mini ? '»' : '«'}</span>
        <span className="lbl">Shrink menu</span>
      </button>
      <div className="me">
        <span className="av">{email.slice(0, 2).toUpperCase() || 'AD'}</span>
        <div className="who">
          <div className="b small" title={email}>{email.split('@')[0] || 'Store admin'}</div>
          <div className="small faint">Admin</div>
        </div>
      </div>
    </aside>
  )
}
