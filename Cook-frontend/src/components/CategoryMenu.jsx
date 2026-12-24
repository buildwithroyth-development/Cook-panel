import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import CategoryLinks from './CategoryLinks.jsx'
import Icon from './Icon.jsx'

/* "Categories" in the desktop menu: opens a panel of every shelf. */
export default function CategoryMenu() {
  const [open, setOpen] = useState(false)
  const box = useRef(null)
  const button = useRef(null)
  const { pathname, search } = useLocation()

  useEffect(() => setOpen(false), [pathname, search])
  useEffect(() => {
    if (!open) return
    const away = e => { if (!box.current.contains(e.target)) setOpen(false) }
    const esc = e => { if (e.key === 'Escape') { setOpen(false); button.current.focus() } }
    addEventListener('pointerdown', away)
    addEventListener('keydown', esc)
    return () => { removeEventListener('pointerdown', away); removeEventListener('keydown', esc) }
  }, [open])

  return (
    <div className="catmenu" ref={box} onBlur={e => { if (!box.current.contains(e.relatedTarget)) setOpen(false) }}>
      <button type="button" ref={button} aria-expanded={open} onClick={() => setOpen(!open)}>
        Categories <Icon name="chevron" size={16} />
      </button>
      {/* clicking the category already open changes no address, so close here too */}
      <div className={'catpanel' + (open ? ' open' : '')} onClick={e => { if (e.target.closest('a')) setOpen(false) }}>
        <CategoryLinks />
      </div>
    </div>
  )
}
