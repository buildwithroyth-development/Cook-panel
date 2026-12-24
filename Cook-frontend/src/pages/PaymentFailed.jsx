import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { api } from '../lib/api.js'
import { orderPlaced } from '../lib/orders.js'
import { get } from '../lib/store.js'
import { SHOP } from '../data/catalog.js'
import { toast } from '../lib/toast.js'
import useTitle from '../lib/useTitle.js'

export default function PaymentFailed() {
  useTitle('Payment not completed')
  const navigate = useNavigate()
  const [pending] = useState(() => get('pending', null))
  const [busy, setBusy] = useState(false)
  if (!pending) return <Navigate to="/cart" replace />

  const cod = async () => {
    setBusy(true)
    try {
      orderPlaced(await api(`/shop/checkouts/${pending.id}/cod`, { method: 'POST' }), navigate)
    } catch (err) {
      toast(err.message)
      setBusy(false)
    }
  }
  return (
    <div className="wrap">
      <div className="ok bad">
        <div className="big">❌</div>
        <h1>Payment not completed</h1>
        <p style={{ color: 'var(--mute)' }}>No order was placed and your cart is safe. If money was taken from your account, it is refunded automatically within 5–7 working days.</p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap', marginTop: 20 }}>
          <Link className="btn" to="/payment">Try paying again</Link>
          {SHOP.cod && <button className="btn alt" disabled={busy} onClick={cod}>{busy ? 'Placing order…' : 'Pay cash on delivery instead'}</button>}
          <Link className="btn ghost" to="/cart">Back to cart</Link>
        </div>
      </div>
    </div>
  )
}
