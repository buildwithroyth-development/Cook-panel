/* Shows the admin's changes without a page reload: asks the API every few seconds whether anything
   changed, and only then loads the shop's data again. Pauses while the tab is hidden. */
import { useSyncExternalStore } from 'react'
import { api } from './api.js'
import { loadCatalog } from '../data/catalog.js'

const EVERY = 4000
const listeners = new Set()
let current = ''

export const siteVersion = () => api('/shop/version').then(r => r.v, () => '')

const subscribe = f => { listeners.add(f); return () => listeners.delete(f) }
export const useSiteVersion = () => useSyncExternalStore(subscribe, () => current)

export function watchForChanges(loaded) {
  current = loaded
  let timer, busy = false
  async function check() {
    clearTimeout(timer)
    if (document.visibilityState === 'visible' && !busy) {
      busy = true
      try {
        const next = await siteVersion()
        if (next && next !== current) {
          await loadCatalog(next)
          current = next
          listeners.forEach(f => f())
        }
      } catch { /* offline for a moment: try again */ }
      busy = false
    }
    timer = setTimeout(check, EVERY)
  }
  timer = setTimeout(check, EVERY)
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check() })
}
