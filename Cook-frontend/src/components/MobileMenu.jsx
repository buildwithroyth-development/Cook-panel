import { useEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import CategoryLinks from './CategoryLinks.jsx'
import Icon from './Icon.jsx'
import WhatsAppIcon from './WhatsAppIcon.jsx'
import { CONTENT } from '../data/catalog.js'
import { telHref } from '../lib/format.js'

/* The phone menu: slides in from the left with every page and category. */
export default function MobileMenu({ open, onClose, links, isActive }) {
  const dialog = useRef(null)
  const { pathname, search, hash } = useLocation()
  const { contact } = CONTENT

  useEffect(() => {
    if (open && !dialog.current.open) dialog.current.showModal()
    if (!open && dialog.current.open) dialog.current.close()
  }, [open])
  useEffect(() => { onClose() }, [pathname, search, hash]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <dialog className="menu" ref={dialog} aria-label="Menu" onClose={onClose}
      onClick={e => { if (e.target === e.currentTarget || e.target.closest('a')) onClose() }}>
      <div className="menu-in">
        <div className="menu-h">
          <b>Menu</b>
          <button type="button" aria-label="Close menu" onClick={onClose}><Icon name="x" /></button>
        </div>
        <nav aria-label="Main">
          {links.map(([to, label]) => <Link key={to} to={to} className={isActive(to) ? 'on' : ''}>{label}</Link>)}
        </nav>
        <h2>Shop by category</h2>
        <CategoryLinks />
        <div className="menu-f">
          <a className="btn" href={telHref(contact.phone)}><Icon name="phone" size={18} /> Call {contact.phone}</a>
          <a className="btn ghost" href={`https://wa.me/${contact.whatsapp}`} target="_blank" rel="noopener noreferrer"><WhatsAppIcon size={20} /> WhatsApp</a>
        </div>
      </div>
    </dialog>
  )
}
