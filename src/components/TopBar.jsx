import Icon from './Icon.jsx'
import { useSession } from '../lib/session.jsx'

// The customer website. Set VITE_STORE_URL to its address when deployed; on your own computer it is the storefront on port 5173.
const STORE_URL = import.meta.env.VITE_STORE_URL || (import.meta.env.DEV ? 'http://localhost:5173' : '')

export default function TopBar({ menuOpen, onMenu }) {
  const { user, signOut } = useSession()
  return (
    <header className="top">
      <button type="button" className="btn icon burger" onClick={onMenu} aria-label="Menu" aria-controls="sidebar" aria-expanded={menuOpen}>
        <Icon name="menu" />
      </button>
      <span className="sp" />
      {STORE_URL && (
        <a className="btn sm" href={STORE_URL} title={STORE_URL} target="_blank" rel="noopener noreferrer">
          View website <Icon name="ext" size={14} />
        </a>
      )}
      <span className="who-mail">{user.email}</span>
      <button type="button" className="btn sm" onClick={signOut}>Sign out</button>
    </header>
  )
}
