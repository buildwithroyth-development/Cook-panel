import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import Icon from './Icon.jsx'
import { api } from '../lib/api.js'
import { inr } from '../lib/products.js'

const DEMO = import.meta.env.DEV && import.meta.env.VITE_DEMO_ORDERS === 'true'
const EVERY = DEMO ? 5000 : 30000
const TITLE = document.title

// Two soft notes. Browsers only allow sound after the admin has clicked something on the page, so this stays silent until then.
function chime() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    ;[[880, 0], [1175, 0.16]].forEach(([freq, at]) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.value = freq
      gain.gain.setValueAtTime(0.0001, ctx.currentTime + at)
      gain.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + at + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + at + 0.5)
      osc.connect(gain).connect(ctx.destination)
      osc.start(ctx.currentTime + at)
      osc.stop(ctx.currentTime + at + 0.55)
    })
    setTimeout(() => ctx.close(), 1200)
  } catch {
    /* no sound is fine */
  }
}

const alertsOn = () => {
  try {
    return JSON.parse(localStorage.getItem('cook.settings'))?.alerts !== false
  } catch {
    return true
  }
}

const SHOW_FOR = 6000

// Watches for orders that arrive while the panel is open.
//   fresh:  the orders in the pop-up right now (it goes away by itself)
//   unseen: how many have come in since the admin last opened Orders (the badge in the menu)
export function useNewOrders() {
  const { pathname } = useLocation()
  const known = useRef(null) // ids seen so far; null until the first load, so old orders do not ring
  const [fresh, setFresh] = useState([])
  const [unseen, setUnseen] = useState(0)

  const check = useCallback(async () => {
    if (document.visibilityState !== 'visible' && known.current) return
    let orders
    try {
      orders = await api('/orders')
    } catch {
      return
    }
    const ids = new Set(orders.map((o) => String(o.id)))
    if (known.current) {
      const arrived = orders.filter((o) => o.status === 'New' && !known.current.has(String(o.id)))
      if (arrived.length) {
        setUnseen((n) => n + arrived.length)
        if (alertsOn()) {
          setFresh((now) => [...arrived, ...now])
          chime()
        }
      }
    }
    known.current = ids
  }, [])

  useEffect(() => {
    check()
    const timer = setInterval(check, EVERY)
    document.addEventListener('visibilitychange', check)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', check)
    }
  }, [check])

  // Looking at the Orders screen counts as seeing them.
  useEffect(() => {
    if (pathname.startsWith('/orders')) setUnseen(0)
  }, [pathname, unseen])

  useEffect(() => {
    document.title = unseen ? `(${unseen}) ${TITLE}` : TITLE
    return () => {
      document.title = TITLE
    }
  }, [unseen])

  return { fresh, unseen, hide: () => setFresh([]) }
}

// The pop-up. It leaves after a few seconds; hovering or tabbing into it keeps it there.
export default function OrderAlert({ fresh, onHide }) {
  const navigate = useNavigate()
  const [held, setHeld] = useState(false)

  useEffect(() => {
    if (!fresh.length || held) return
    const timer = setTimeout(onHide, SHOW_FOR)
    return () => clearTimeout(timer)
  }, [fresh, held, onHide])

  if (!fresh.length) return null
  const [latest] = fresh
  const many = fresh.length > 1
  const items = (latest.lines ?? []).reduce((n, l) => n + (l.q ?? 1), 0)

  function view() {
    onHide()
    navigate('/orders', { state: { tab: 'todo', openId: many ? undefined : latest.id, at: Date.now() } })
  }

  return (
    <aside
      className="neworder"
      role="alert"
      aria-live="assertive"
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
    >
      <span className="bell"><Icon name="bell" size={20} /></span>
      <div className="what">
        <b>{many ? `${fresh.length} new orders` : `New order #${latest.id}`}</b>
        <span>
          {many
            ? `Latest from ${latest.name}, ${inr(latest.total)}`
            : `${latest.name} · ${inr(latest.total)} · ${items} ${items === 1 ? 'item' : 'items'}`}
        </span>
      </div>
      <button type="button" className="btn gold sm" onClick={view}>{many ? 'View orders' : 'View order'}</button>
      <button type="button" className="neworder-x" aria-label="Dismiss" onClick={onHide}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
      </button>
    </aside>
  )
}
