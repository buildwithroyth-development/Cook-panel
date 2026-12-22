import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import Icon from './Icon.jsx'
import { NAV } from '../nav.js'
import { useSession } from '../lib/session.jsx'

const STORE_URL = import.meta.env.VITE_STORE_URL || 'https://gorgeous-syrniki-ae80cd.netlify.app/'

// "Catalogue / Products": where you are, in small type. The page title below says the rest.
function useCrumb() {
  const { pathname } = useLocation()
  const root = `/${pathname.split('/')[1]}`
  for (const section of NAV) {
    const item = section.items.find((i) => i.path === root)
    if (item) return [section.group, item.label].filter(Boolean)
  }
  return []
}

export default function TopBar({ menuOpen, onMenu }) {
  const { user, signOut } = useSession()
  const crumb = useCrumb()
  const [open, setOpen] = useState(false)
  const box = useRef(null)
  const email = user.email ?? ''

  useEffect(() => {
    if (!open) return
    const onDown = (e) => !box.current?.contains(e.target) && setOpen(false)
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <header className="top">
      <button type="button" className="btn icon burger" onClick={onMenu} aria-label="Menu" aria-controls="sidebar" aria-expanded={menuOpen}>
        <Icon name="menu" />
      </button>
      <nav className="crumb" aria-label="You are here">
        {crumb.map((part, i) => (
          <span key={part} {...(i === crumb.length - 1 && { 'aria-current': 'page' })}>{part}</span>
        ))}
      </nav>
      <span className="sp" />
      <a className="toplink" href={STORE_URL} target="_blank" rel="noopener noreferrer">
        View website <Icon name="ext" size={14} />
      </a>
      <div className="acct" ref={box}>
        <button type="button" className="acct-btn" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
          <span className="av">{email.slice(0, 2).toUpperCase() || 'AD'}</span>
          <span className="who-mail">{email.split('@')[0]}</span>
          <svg className="chev" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
        </button>
        {open && (
          <div className="acct-menu" role="menu">
            <div className="acct-id">
              <b>Signed in as</b>
              <span title={email}>{email}</span>
            </div>
            <button type="button" role="menuitem" onClick={signOut}>Sign out</button>
          </div>
        )}
      </div>
    </header>
  )
}
