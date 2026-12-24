import { auth } from './firebase.js'

const BASE = import.meta.env.VITE_API_URL ?? ''

// Objects are sent as JSON. Give `type` to send text or a file as it is.
export async function api(path, { method = 'GET', body, type } = {}) {
  let res
  try {
    const token = await auth.currentUser?.getIdToken()
    res = await fetch(`${BASE}/api${path}`, {
      method,
      headers: {
        ...(body && { 'Content-Type': type ?? 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body && !type ? JSON.stringify(body) : body,
    })
  } catch {
    throw new Error('Cannot reach the server')
  }
  if (res.status === 204) return null
  const data = await res.json().catch(() => null)
  if (res.status === 401) auth.signOut()
  if (!res.ok || data === null) throw new Error(data?.error ?? 'Cannot reach the server')
  return data
}
