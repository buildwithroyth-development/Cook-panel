/* One side drawer for the whole app. open('order', {id}) shows the matching panel. */
import { useSyncExternalStore } from 'react'

let cur = { open: false, type: null, props: {}, key: 0 }
const subs = new Set()
const emit = () => subs.forEach(f => f())

export function openDrawer(type, props = {}) {
  cur = { open: true, type, props, key: cur.key + 1 }
  emit()
}
export function closeDrawer() {
  if (!cur.open) return
  cur = { ...cur, open: false } /* keep the content while it slides out */
  emit()
}
export const useDrawer = () => useSyncExternalStore(f => (subs.add(f), () => subs.delete(f)), () => cur)
