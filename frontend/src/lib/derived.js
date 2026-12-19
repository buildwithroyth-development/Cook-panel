/* Figures worked out from the data */
import { TODAY } from '../data/seed.js'
import { inr, sum, day } from './format.js'

export const LOW = 25
export const sold = o => o.status !== 'Cancelled' && o.status !== 'Refunded'
export const isTodo = o => ['New', 'Confirmed', 'Packed'].includes(o.status)
export const todo = orders => orders.filter(isTodo)

/* What still has to happen with the money: [label, tone] or null */
export function money(o) {
  if (!sold(o)) return o.status === 'Cancelled' && o.paid > 0 ? ['Refund ' + inr(o.paid), 'red'] : null
  const due = o.total - o.paid
  return due > 0 ? ['Collect ' + inr(due), 'amber'] : due < 0 ? ['Return ' + inr(-due), 'red'] : ['Paid', 'green']
}
export const moneyDue = o => { const m = money(o); return !!m && m[0] !== 'Paid' }

export const stockOf = p => sum(p.sizes, z => z.stock)
export const packs = products => products.flatMap((p, pi) => p.sizes.map((z, i) => ({ p, z, i, pi })))
export const lowPacks = products => packs(products).filter(x => x.z.stock <= LOW).sort((a, b) => a.z.stock - b.z.stock)
export const packOf = (products, pid, w) => products.find(p => p.id === pid)?.sizes.find(z => z.w === w)
export const byId = (products, id) => products.find(p => p.id === id)

export const offerLive = o => o.pct > 0 && (!o.start || o.start <= TODAY) && (!o.end || o.end >= TODAY)
export const sellPrice = (p, z) => (offerLive(p.offer) ? Math.round(z.price * (1 - p.offer.pct / 100)) : z.price)

/* Put an order's packs back into stock (mutates `products`) */
export const restock = (products, o) => o.lines.forEach(l => { const z = packOf(products, l.pid, l.w); if (z) z.stock += l.q })

export function customers(orders) {
  const m = new Map()
  orders.forEach(o => {
    if (!m.has(o.phone)) m.set(o.phone, { name: o.name, phone: o.phone, email: o.email, addr: o.addr, orders: [], spent: 0 })
    const c = m.get(o.phone)
    c.orders.push(o)
    if (sold(o)) c.spent += o.total
  })
  return [...m.values()]
}

/* [label, total] for each day from..to (at most 62 days) */
export function daily(orders, from, to) {
  const out = []
  for (let d = new Date(from + 'T00:00Z'); out.length < 62; d.setUTCDate(d.getUTCDate() + 1)) {
    const k = d.toISOString().slice(0, 10)
    if (k > to) break
    out.push([day(k), sum(orders.filter(o => o.date === k && sold(o)), o => o.total)])
  }
  return out
}

export const rank = (rows, key, val) =>
  Object.entries(rows.reduce((m, r) => ((m[key(r)] = (m[key(r)] || 0) + val(r)), m), {})).sort((a, b) => b[1] - a[1]).slice(0, 6)

export const discount = c => (c.type === 'flat' ? 'Flat ' + inr(c.value) + ' off' : c.value + '% off' + (c.max ? ', up to ' + inr(c.max) : ''))
export const couponState = c =>
  !c.on ? ['Off', ''] : c.end && c.end < TODAY ? ['Expired', 'red'] : c.start > TODAY ? ['Scheduled', 'blue'] : c.limit && c.used >= c.limit ? ['Used up', 'red'] : ['Live', 'green']

export const nextId = list => String(Math.max(0, ...list.map(x => +x.id)) + 1)
export const nextProductId = products => Math.max(-1, ...products.map(p => p.id)) + 1
