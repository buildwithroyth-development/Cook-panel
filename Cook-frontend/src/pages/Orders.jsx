import { Link, Navigate, useNavigate } from 'react-router-dom'
import { downloadInvoice } from '../lib/invoice.js'
import { statusClass } from '../lib/orders.js'
import { cart, fromLine } from '../lib/shop.js'
import { useStored } from '../lib/store.js'
import useApi from '../lib/useApi.js'
import { inr } from '../lib/format.js'
import { toast } from '../lib/toast.js'
import useTitle from '../lib/useTitle.js'

const niceDate = d => new Date(d + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })

export default function Orders() {
  useTitle('My orders')
  const navigate = useNavigate()
  const user = useStored('user', null)
  const { data: orders, error, loading } = useApi(user ? '/me/orders' : null)
  if (!user) return <Navigate to="/login?next=/orders" replace />

  const reorder = order => {
    const lines = order.lines.map(fromLine).filter(Boolean)
    if (!lines.length) return toast('These products are no longer sold')
    lines.forEach(l => cart.add(l.id, l.v, l.q, 'Added to cart ✓'))
    if (lines.length < order.lines.length) toast('Some items are no longer sold and were left out')
    navigate('/cart')
  }

  return (
    <div className="wrap">
      <div className="page-h"><h1>My orders</h1><p style={{ color: 'var(--mute)' }}>Track your orders, download invoices or reorder</p></div>
      <div style={{ paddingBottom: 30 }}>
        {loading && <p style={{ color: 'var(--mute)' }}>Loading your orders…</p>}
        {error && <div className="empty"><h3>Could not load your orders</h3><p>{error}</p></div>}
        {orders && !orders.length && <div className="empty"><h3>No orders yet</h3><p>Your orders will appear here after you place one.</p><Link className="btn" style={{ marginTop: 14 }} to="/shop?c=all">Start shopping</Link></div>}
        {orders?.map(o => (
          <div className="ord" key={o.id}>
            <div className="ord-h">
              <div><Link to={'/order-confirmation/' + o.id}><b>#{o.id}</b></Link> <span className="meta">· {niceDate(o.date)}</span></div>
              <div><span className={statusClass(o.status)}>{o.statusLabel}</span> <b style={{ marginLeft: 10 }}>{inr(o.total)}</b></div>
            </div>
            <p style={{ color: 'var(--mute)', fontSize: '.9rem' }}>{o.lines.map(l => `${l.product} (${l.w}) × ${l.q}`).join(', ')}</p>
            <div style={{ display: 'flex', gap: 10, marginTop: 12, flexWrap: 'wrap' }}>
              <button className="btn sm ghost" onClick={() => downloadInvoice(o)}>Download invoice</button>
              <button className="btn sm" onClick={() => reorder(o)}>Reorder</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
