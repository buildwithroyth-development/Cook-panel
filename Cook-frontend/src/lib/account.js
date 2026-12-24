/* Signing in with an emailed code, and the account kept on the server:
   profile, saved addresses and wishlist. */
import { api } from './api.js'
import { get, set, del, EMPTY_LIST } from './store.js'

/* Keeps the signed-in customer in the store, where the pages read 'user', 'addresses' and 'wish'. */
function keep(customer) {
  const { addresses = [], wishlist = [], hasOrdered, ...user } = customer
  if (hasOrdered !== undefined) set('hasOrdered', hasOrdered)
  set('user', user)
  set('addresses', addresses)
  set('wish', wishlist)
  return user
}

/* Returns { devCode } on your own computer when emails are not really sent. */
export const requestCode = email => api('/shop/auth/code', { method: 'POST', body: { email } })

/* Signs in. The wishlist saved in this browser before signing in is added to the account's. */
export async function verifyCode(email, code) {
  const { token, customer } = await api('/shop/auth/verify', { method: 'POST', body: { email, code } })
  set('token', token)
  const local = get('wish', EMPTY_LIST)
  const merged = [...new Set([...customer.wishlist, ...local])]
  const user = keep(merged.length !== customer.wishlist.length ? await api('/me/wishlist', { method: 'PUT', body: { ids: merged } }) : customer)
  refreshAccount() // also says whether this shopper has ordered before (first-order coupons)
  return { user, needsName: !user.name }
}

export async function refreshAccount() {
  if (!get('token', null)) return null
  try { return keep(await api('/me')) } catch { return null }
}

export const saveProfile = async profile => keep(await api('/me', { method: 'PUT', body: profile }))
export const addAddress = async address => keep(await api('/me/addresses', { method: 'POST', body: address }))
export const removeAddress = async id => keep(await api('/me/addresses/' + encodeURIComponent(id), { method: 'DELETE' }))

/* Saves the wishlist to the account when signed in. The local copy is updated first, so the heart responds at once. */
export function saveWishlist(ids) {
  set('wish', ids)
  if (get('token', null)) api('/me/wishlist', { method: 'PUT', body: { ids } }).catch(() => {})
}

export function signOut() {
  del('token'); del('user'); del('addresses'); del('hasOrdered'); set('wish', [])
}
