/* Talks to Cook-API. On your own computer /api is passed on by Vite (vite.config.js);
   when deployed, VITE_API_URL is the API's address. */
import { get, del } from './store.js'

const BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')

/* Photos uploaded through the admin panel are served by the API. */
export const apiUrl = path => BASE + path

export async function api(path, { method = 'GET', body } = {}) {
  const token = get('token', null)
  let res
  try {
    res = await fetch(BASE + '/api' + path, {
      method,
      headers: { ...(body && { 'Content-Type': 'application/json' }), ...(token && { Authorization: 'Bearer ' + token }) },
      body: body && JSON.stringify(body),
    })
  } catch {
    throw new Error('Cannot reach the shop right now. Please check your internet and try again.')
  }
  const data = res.status === 204 ? null : await res.json().catch(() => null)
  if (res.status === 401 && token) { del('token'); del('user') } // the session ended: sign out here too
  if (!res.ok) throw Object.assign(new Error(data?.error || 'Something went wrong. Please try again.'), { status: res.status })
  return data
}
