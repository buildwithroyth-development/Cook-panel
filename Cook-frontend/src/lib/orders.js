/* Orders as the API returns them: { id, date, status, statusLabel, pay, paid, lines: [{ pid, product, w, q, price }], sub, disc, ship, total, ... } */
import { cart } from './shop.js'
import { set } from './store.js'

/* After the API saved an order: keep it for the confirmation page, empty the cart and go there. */
export function orderPlaced(order, navigate) {
  set('lastOrder', order)
  set('pending', null)
  set('hasOrdered', true)
  cart.clear()
  navigate('/order-confirmation/' + order.id, { replace: true })
}

/* The colour class for a status (see .st-* in global.css). */
export const statusClass = status => 'status st-' + ({ New: 'Confirmed', Refunded: 'Cancelled' }[status] || status)

export const PAY_LABEL = { COD: 'Cash on delivery', UPI: 'UPI', Card: 'Card', Netbanking: 'Netbanking', Wallet: 'Wallet', Online: 'Online payment' }

export const isPaid = order => order.paid >= order.total
