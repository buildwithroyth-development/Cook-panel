import { useSyncExternalStore } from 'react'

let list = [], n = 0
const subs = new Set()
const emit = () => subs.forEach(f => f())

export function toast(msg, bad = false) {
  const id = ++n
  list = [...list, { id, msg, bad }].slice(-2)
  emit()
  setTimeout(() => { list = list.map(t => (t.id === id ? { ...t, out: true } : t)); emit() }, 2600)
  setTimeout(() => { list = list.filter(t => t.id !== id); emit() }, 2820)
}
export const fail = msg => toast(msg, true)
export const useToasts = () => useSyncExternalStore(f => (subs.add(f), () => subs.delete(f)), () => list)
