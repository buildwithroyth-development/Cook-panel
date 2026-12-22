import Icon from './Icon.jsx'
import { useSession } from '../lib/session.jsx'

const STORE_URL = import.meta.env.VITE_STORE_URL || 'https://gorgeous-syrniki-ae80cd.netlify.app/'

export default function TopBar({ menuOpen, onMenu }) {
  const { user, signOut } = useSession()
  return (
    <header className="top">
      <button type="button" className="btn icon burger" onClick={onMenu} aria-label="Menu" aria-controls="sidebar" aria-expanded={menuOpen}>
        <Icon name="menu" />
      </button>
      <span className="sp" />
      <a className="btn sm" href={STORE_URL} target="_blank" rel="noopener noreferrer">
        View website <Icon name="ext" size={14} />
      </a>
      <span className="who-mail">{user.email}</span>
      <button type="button" className="btn sm" onClick={signOut}>Sign out</button>
    </header>
  )
}
