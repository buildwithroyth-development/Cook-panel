/* Small localStorage-backed store. Components re-render through useStored(). */
import { useSyncExternalStore } from 'react'

const PREFIX = 'cws_'
const cache = new Map()
const subs = new Set()
const emit = () => subs.forEach(f => f())

export function get(key, fallback) {
  if (!cache.has(key)) {
    let v = null
    try { v = JSON.parse(localStorage.getItem(PREFIX + key)) } catch { /* storage blocked or bad JSON */ }
    cache.set(key, v)
  }
  return cache.get(key) ?? fallback
}

export function set(key, value) {
  cache.set(key, value)
  try { localStorage.setItem(PREFIX + key, JSON.stringify(value)) } catch { /* keep in memory */ }
  emit()
}

export function del(key) {
  cache.set(key, null)
  try { localStorage.removeItem(PREFIX + key) } catch { /* ignore */ }
  emit()
}

const subscribe = f => { subs.add(f); return () => subs.delete(f) }

/* `fallback` must be a stable value (a constant), not a new object on each call. */
export const useStored = (key, fallback) => useSyncExternalStore(subscribe, () => get(key, fallback))

window.addEventListener('storage', () => { cache.clear(); emit() }) // other tabs

export const EMPTY_LIST = []
export const EMPTY_OBJ = {}
