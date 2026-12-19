/* Things you can do to an order. Each changes the saved data and shows a toast. */
import { useSyncExternalStore } from 'react'
import { FLOW, TODAY } from '../data/seed.js'
import { update, getState } from './store.js'
import { toast, fail } from './toast.js'
import { restock, packOf, nextId, sellPrice } from './derived.js'
import { sum, now, digits } from './format.js'

const withOrder = (id, fn) => update(s => fn(s.orders.find(o => o.id === id), s))

export const advance = id => withOrder(id, o => { o.status = FLOW[FLOW.indexOf(o.status) + 1]; toast('Order #' + id + ' is now ' + o.status.toLowerCase()) })
export const back = id => withOrder(id, o => { o.status = FLOW[FLOW.indexOf(o.status) - 1]; toast('Moved back to ' + o.status) })
export const cancel = id => withOrder(id, (o, s) => { o.status = 'Cancelled'; o.note = 'Stock was returned to inventory.'; restock(s.products, o); toast('Order cancelled, stock restored') })
export const settle = id => withOrder(id, o => { o.paid = o.status === 'Cancelled' ? 0 : o.total; toast('Payment updated') })
export const unpaid = id => withOrder(id, o => { o.paid = 0; toast('Marked as not paid') })

export function reopen(id) {
  const s = getState(), o = s.orders.find(x => x.id === id)
  const short = o.lines.find(l => (packOf(s.products, l.pid, l.w)?.stock ?? 0) < l.q)
  if (short) return fail('Not enough stock of ' + short.name)
  withOrder(id, (o, s) => { o.lines.forEach(l => { packOf(s.products, l.pid, l.w).stock -= l.q }); o.status = 'New'; o.note = ''; toast('Order reopened') })
}

/* refund: true to refund the money, false for a replacement. Returns true when saved. */
export function recordReturn(id, { refund, note, restocked }) {
  if (!note) return fail('Enter a reason'), false
  withOrder(id, (o, s) => {
    if (restocked) restock(s.products, o)
    o.note = (refund ? 'Refunded: ' : 'Replacement sent: ') + note
    if (refund) o.status = 'Refunded'
  })
  toast(refund ? 'Refund recorded' : 'Replacement noted')
  return true
}

/* Price lines from the chosen packs. Items already on the order keep the price they were sold at. */
export function priceLines(products, picks, old) {
  return picks.filter(x => x.key).map(x => {
    const [id, w] = x.key.split('|'), p = products.find(y => y.id === +id), z = p.sizes.find(y => y.w === w)
    const was = old?.lines.find(l => l.pid === p.id && l.w === w)
    return { pid: p.id, w, name: p.name, price: was ? was.price : sellPrice(p, z), img: p.img, q: Math.floor(+x.q) }
  })
}

/* Create or edit an order. Returns the order id, or null when something is wrong. */
export function saveOrder(id, f) {
  const s = getState(), old = s.orders.find(x => x.id === id), d = digits(f.phone).slice(-10)
  if (d.length !== 10) return fail('Enter a 10-digit mobile number'), null
  if (!f.name.trim() || !f.addr.trim()) return fail('Enter the name and delivery address'), null
  const phone = d.slice(0, 5) + ' ' + d.slice(5)
  if (s.blocked.includes(phone)) return fail('This customer is blocked'), null
  const lines = priceLines(s.products, f.picks, old)
  if (!lines.length || lines.some(l => !(l.q > 0))) return fail('Add at least one item with a quantity'), null
  /* stock needed, allowing for what this order already holds */
  const need = {}, held = {}
  lines.forEach(l => { need[l.pid + '|' + l.w] = (need[l.pid + '|' + l.w] || 0) + l.q })
  old?.lines.forEach(l => { held[l.pid + '|' + l.w] = (held[l.pid + '|' + l.w] || 0) + l.q })
  const short = lines.find(l => need[l.pid + '|' + l.w] > packOf(s.products, l.pid, l.w).stock + (held[l.pid + '|' + l.w] || 0))
  if (short) return fail('Not enough stock of ' + short.name + ' (' + short.w + ')'), null

  const total = sum(lines, l => l.price * l.q)
  const d2 = { name: f.name.trim(), phone, addr: f.addr.trim(), source: f.source, pay: f.pay, lines, total }
  return update(s => {
    const o = s.orders.find(x => x.id === id)
    if (o) restock(s.products, o)
    lines.forEach(l => { packOf(s.products, l.pid, l.w).stock -= l.q })
    if (o) { Object.assign(o, d2); toast('Order updated'); return o.id }
    const n = { ...d2, id: nextId(s.orders), email: '', date: TODAY, time: now(), status: 'New', note: '', paid: f.paid ? total : 0 }
    s.orders.unshift(n)
    toast('Order #' + n.id + ' created')
    return n.id
  })
}

/* ---- new order alert ---- */
let alertId = null
const subs = new Set()
const setAlert = id => { alertId = id; subs.forEach(f => f()) }
export const useAlert = () => useSyncExternalStore(f => (subs.add(f), () => subs.delete(f)), () => alertId)
export const dismissAlert = () => setAlert(null)

function beep() {
  try {
    const a = new AudioContext(), o = a.createOscillator(), g = a.createGain()
    o.frequency.value = 880; g.gain.value = 0.08
    o.connect(g); g.connect(a.destination); o.start(); o.stop(a.currentTime + 0.25)
    o.onended = () => a.close()
  } catch { /* no audio */ }
}

/* Adds a sample website order, as a real one would arrive from the API */
export function testOrder() {
  const id = update(s => {
    const p = s.products.find(x => x.sizes[0].stock > 0), z = p.sizes[0]
    z.stock--
    const o = { id: nextId(s.orders), name: 'Anitha R', phone: '90080 12345', email: '', addr: '7, 2nd Main, HRBR Layout, Bangalore 560043', date: TODAY, time: now(), pay: 'COD', paid: 0, source: 'Website', status: 'New', note: '', total: z.price, lines: [{ pid: p.id, w: z.w, name: p.name, price: z.price, img: p.img, q: 1 }] }
    s.orders.unshift(o)
    return o.id
  })
  if (getState().settings.alerts) { beep(); setAlert(id) } else toast('Sample order added. Alerts are off.')
}
