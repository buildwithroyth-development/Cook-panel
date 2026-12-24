import { Link, useParams } from 'react-router-dom'
import ProductImage from '../components/ProductImage.jsx'
import { DELIVERY_DAYS } from '../data/catalog.js'
import { PAY_LABEL, isPaid } from '../lib/orders.js'
import { prod } from '../lib/shop.js'
import { get } from '../lib/store.js'
import useApi from '../lib/useApi.js'
import { inr } from '../lib/format.js'
import useTitle from '../lib/useTitle.js'

const eta = (date, express) => new Date(Date.parse(date + 'T00:00:00') + (express ? DELIVERY_DAYS.express : DELIVERY_DAYS.standard) * 864e5)
  .toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })

export default function OrderConfirmation() {
  useTitle('Order confirmed')
  const { id } = useParams()
  const last = get('lastOrder', null)
  const fresh = last?.id === id ? last : null
  const { data, loading } = useApi(fresh ? null : '/me/orders/' + encodeURIComponent(id))
  const order = fresh || data

  if (!order) {
    if (loading) return <div className="wrap"><p style={{ padding: '40px 0', color: 'var(--mute)' }}>Loading your order…</p></div>
    return <div className="wrap"><div className="empty" style={{ margin: '30px 0' }}><h3>Order not found</h3><p>Sign in with the email you ordered with to see it.</p><Link className="btn" style={{ marginTop: 14 }} to="/orders">My orders</Link></div></div>
  }

  return (
    <div className="wrap">
      <div className="ok">
        <div className="big">✅</div>
        <h1>Thank you! Your order is confirmed</h1>
        <p>Order number <b>#{order.id}</b></p>
        <p style={{ color: 'var(--mute)' }}>Expected delivery by <b>{eta(order.date, order.express)}</b> · {isPaid(order) ? `Paid by ${PAY_LABEL[order.pay] || order.pay}` : 'Pay cash on delivery'}</p>
        <p style={{ color: 'var(--mute)' }}>📧 A confirmation has been emailed to <b>{order.email}</b>.</p>
      </div>
      <div className="two">
        <div className="box">
          <h3>Order summary</h3>
          {order.lines.map(l => {
            const p = prod(l.pid)
            return (
              <div className="cartrow" key={l.pid + ':' + l.w} style={{ gridTemplateColumns: '60px 1fr auto' }}>
                <div className="th" style={{ width: 60, height: 60 }}>{p && <ProductImage product={p} />}</div>
                <div><b>{l.product}</b><div className="meta">{l.w} × {l.q}</div></div>
                <b>{inr(l.price * l.q)}</b>
              </div>
            )
          })}
          <div className="sum">
            <div><span>Subtotal</span><span>{inr(order.sub)}</span></div>
            {order.combos?.map(c => <div className="green" key={c.id}><span>{c.name}{c.q > 1 ? ` × ${c.q}` : ''} saving</span><span>− {inr(c.saving)}</span></div>)}
            {order.disc > 0 && <div className="green"><span>Coupon {order.coupon}</span><span>− {inr(order.disc)}</span></div>}
            <div><span>Delivery</span><span>{order.ship ? inr(order.ship) : <span className="green">FREE</span>}</span></div>
            <div className="tot"><span>Total</span><span>{inr(order.total)}</span></div>
          </div>
        </div>
        <div className="box">
          <h3>Delivering to</h3>
          <p><b>{order.name}</b><br />{order.addr}<br />+91 {order.phone}</p>
          <Link className="btn block" style={{ marginTop: 16 }} to="/orders">View my orders</Link>
          <Link className="btn ghost block" style={{ marginTop: 10 }} to="/shop?c=all">Continue shopping</Link>
        </div>
      </div>
    </div>
  )
}
