import { Pill, PayTag, MoneyTag, Empty } from './ui.jsx'
import { TONE } from '../data/seed.js'
import { inr, nice } from '../lib/format.js'
import { openDrawer } from '../lib/drawer.js'

export default function OrderTable({ orders }) {
  if (!orders.length) return <Empty title="No orders here">Try another tab or clear the search.</Empty>
  const open = id => openDrawer('order', { id })
  return (
    <table className="stackable">
      <thead><tr><th>Order</th><th>Status</th><th>Customer</th><th>Payment</th><th>Money</th><th className="r">Total</th></tr></thead>
      <tbody>
        {orders.map(o => (
          <tr key={o.id} onClick={() => open(o.id)} style={{ cursor: 'pointer' }}>
            <td><button type="button" className="b" onClick={e => { e.stopPropagation(); open(o.id) }}>#{o.id}</button><div className="small faint">{nice(o.date)}, {o.time}</div></td>
            <td><Pill tone={TONE[o.status]}>{o.status}</Pill></td>
            <td>{o.name}</td>
            <td className="hide-s"><PayTag pay={o.pay} /></td>
            <td><MoneyTag order={o} /></td>
            <td className="r num money">{inr(o.total)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
