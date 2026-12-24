/* Cart, wishlist, coupons and totals. The cart lives in this browser; prices, stock and coupons
   come from the API, which checks everything again when the order is placed. */
import { PRODUCTS, CATS, COMBOS, COUPONS, SHOP } from '../data/catalog.js'
import { get, set, del, EMPTY_LIST } from './store.js'
import { saveWishlist } from './account.js'
import { inr } from './format.js'
import { toast } from './toast.js'

export const freeAbove = () => SHOP.freeDeliveryAbove
export const expressFee = () => SHOP.expressFee

export const prod = id => PRODUCTS.find(p => p.id === String(id))
export const category = slug => CATS.find(c => c.slug === slug)

export const stockOf = (p, v = 0) => Math.max(0, p?.stock[v] ?? 0)

/* ---- cart: [{id, v, q}], v is the pack's position in the product's variants ---- */
const getCart = () => get('cart', EMPTY_LIST)
const find = (id, v) => getCart().find(x => x.id === id && x.v === v)
export const qtyInCart = (id, v = 0) => find(id, v)?.q || 0

export const cart = {
  /* Returns true when at least one unit was added. */
  add(id, v = 0, q = 1, message = 'Added to cart ✓') {
    const p = prod(id)
    if (!p) return false
    const have = qtyInCart(id, v), max = stockOf(p, v), next = Math.min(max, have + q)
    if (next <= have) { toast(max ? `Only ${max} in stock` : 'Out of stock'); return false }
    set('cart', have ? getCart().map(x => x.id === id && x.v === v ? { ...x, q: next } : x) : [...getCart(), { id, v, q: next }])
    toast(next < have + q ? `Only ${max} in stock` : message)
    return true
  },
  set(id, v, q) {
    const max = stockOf(prod(id), v)
    if (q > max) { toast(`Only ${max} in stock`); return }
    set('cart', getCart().map(x => x.id === id && x.v === v ? { ...x, q } : x).filter(x => x.q > 0))
  },
  remove(id, v) { set('cart', getCart().filter(x => !(x.id === id && x.v === v))) },
  clear() { set('cart', []); del('coupon') },
}

/* The products of a combo not yet in the cart (in their standard pack). */
export const missingFromCombo = c => c.items.filter(id => !qtyInCart(id, 0))
/* Adds what is missing to complete the combo. All of it or none: part of a combo would not get its price. */
export const addCombo = combo => {
  const missing = missingFromCombo(combo)
  if (missing.some(id => stockOf(prod(id), 0) < 1)) { toast('Sorry, part of this combo is out of stock'); return }
  missing.forEach(id => cart.add(id, 0, 1))
  toast('Combo added to cart ✓')
}
export const comboWas = c => c.items.reduce((a, id) => a + (prod(id)?.variants[0].p || 0), 0)

/* ---- wishlist: saved to the account when signed in ---- */
export const wish = {
  toggle(id) {
    const w = get('wish', EMPTY_LIST), on = w.includes(id)
    saveWishlist(on ? w.filter(x => x !== id) : [...w, id])
    toast(on ? 'Removed from wishlist' : 'Added to wishlist ♥')
  },
  remove(id) { saveWishlist(get('wish', EMPTY_LIST).filter(x => x !== id)) },
}

/* ---- coupons and totals (the same rules as the API, so the summary matches the bill) ---- */
export const activeCoupons = () => COUPONS

export function applyCoupon(code) {
  const c = COUPONS.find(k => k.code === String(code || '').trim().toUpperCase())
  if (!c) { toast('Invalid or expired coupon'); return false }
  set('coupon', c.code)
  toast(`Coupon ${c.code} applied${c.firstOrderOnly ? ' (first order only)' : ''}`)
  return true
}

/* The same rule as the API: every product of a combo in its standard pack earns the combo price,
   once per complete set; a pack counts towards one combo only, biggest saving first. */
function comboSavings(lines) {
  const left = new Map(lines.filter(x => x.v === 0).map(x => [x.id, x.q]))
  const earned = []
  COMBOS.filter(c => c.items.every(id => left.has(id)))
    .map(c => ({ ...c, saving: comboWas(c) - c.price }))
    .filter(c => c.saving > 0)
    .sort((a, b) => b.saving - a.saving || a.name.localeCompare(b.name))
    .forEach(c => {
      const q = Math.min(...c.items.map(id => left.get(id)))
      if (q < 1) return
      c.items.forEach(id => left.set(id, left.get(id) - q))
      earned.push({ id: c.id, name: c.name, q, saving: c.saving * q })
    })
  return earned
}

/* Lines whose product or pack is no longer sold are left out. */
export const cartLines = () => getCart().flatMap(x => {
  const p = prod(x.id), variant = p?.variants[x.v]
  return variant ? [{ ...x, p, variant, price: variant.p }] : []
})

export function totals({ express = false } = {}) {
  const L = cartLines(), sub = L.reduce((a, x) => a + x.price * x.q, 0), code = get('coupon', null)
  const combos = comboSavings(L), comboDisc = combos.reduce((a, c) => a + c.saving, 0)
  const goods = sub - comboDisc // what coupons and free delivery count
  let disc = 0, shipFree = false, note = ''
  if (code) {
    const c = COUPONS.find(k => k.code === code)
    if (!c) note = 'Invalid or expired coupon'
    else if (c.firstOrderOnly && get('user', null) && get('hasOrdered', false)) note = `${c.code} is only for your first order`
    else if (goods < c.min) note = `Add ${inr(c.min - goods)} more to use ${c.code}`
    else if (c.type === 'percent') disc = Math.min(Math.round(goods * c.value / 100), c.max || Infinity)
    else if (c.type === 'flat') disc = Math.min(c.value, goods)
    else shipFree = true
  }
  const ship = sub === 0 ? 0 : (goods >= SHOP.freeDeliveryAbove || shipFree ? 0 : SHOP.deliveryFee) + (express ? SHOP.expressFee : 0)
  return { L, sub, combos, comboDisc, goods, disc, ship, total: goods - disc + ship, coupon: note ? null : code, note }
}

/* An order line ({ pid, w, q }) back into a cart line, if the pack is still sold. */
export function fromLine(line) {
  const p = prod(line.pid), v = p ? p.variants.findIndex(x => x.w === line.w) : -1
  return v < 0 ? null : { id: p.id, v, q: line.q }
}
