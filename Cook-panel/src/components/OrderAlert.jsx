import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from './Icon.jsx'
import { alertsOn, chime, soundReady } from '../lib/alerts.js'
import { api } from '../lib/api.js'
import { inr } from '../lib/products.js'

const EVERY = 20_000
// The newest order already seen. Kept in the browser, so orders that arrive while the
// admin is closed are announced when it is opened again.
const SEEN = 'cws_admin_seen'
const SAMPLE = [{ id: 'SAMPLE', name: 'Anitha R', total: 249, pay: 'COD', sample: true }]

export default function OrderAlert() {
  const [orders, setOrders] = useState([])
  const [silent, setSilent] = useState(false)
  const rung = useRef(new Set())
  const navigate = useNavigate()

  const ring = useCallback((list) => {
    setOrders(list)
    setSilent(!soundReady())
    chime()
  }, [])

  useEffect(() => {
    let stopped = false
    let timer
    async function check() {
      try {
        const after = localStorage.getItem(SEEN)
        const data = await api(`/orders/new${after ? `?after=${encodeURIComponent(after)}` : ''}`)
        if (stopped) return
        if (!after) localStorage.setItem(SEEN, data.now)
        else if (data.orders.some((o) => !rung.current.has(o.id))) {
          data.orders.forEach((o) => rung.current.add(o.id))
          window.dispatchEvent(new Event('orders:new'))
          if (alertsOn()) ring(data.orders)
          else localStorage.setItem(SEEN, data.orders.at(-1).createdAt)
        }
      } catch {
        // the server is briefly unreachable: try again next time
      }
      if (!stopped) timer = setTimeout(check, EVERY)
    }
    check()
    const sample = () => ring(SAMPLE)
    window.addEventListener('orders:sample', sample)
    return () => {
      stopped = true
      clearTimeout(timer)
      window.removeEventListener('orders:sample', sample)
    }
  }, [ring])

  if (!orders.length) return null
  const newest = orders.at(-1)

  function close() {
    if (!newest.sample) localStorage.setItem(SEEN, newest.createdAt)
    setOrders([])
  }
  function view() {
    close()
    navigate('/orders', { state: { open: newest.sample ? null : newest.id } })
  }

  return (
    <div className="alert" role="alert" key={newest.id}>
      <span className="ring"><Icon name="bell" size={24} /></span>
      <div className="what">
        <b>{orders.length > 1 ? `${orders.length} new orders` : newest.sample ? 'Sample order' : `New order #${newest.id}`}</b>
        <div>{newest.name} · {inr(newest.total)}</div>
        {silent && <div className="small">Click anywhere once to turn the sound on.</div>}
      </div>
      <button type="button" className="btn sm primary" onClick={view}>View</button>
      <button type="button" className="btn sm icon quiet" onClick={close} aria-label="Dismiss"><Icon name="x" size={14} /></button>
    </div>
  )
}
