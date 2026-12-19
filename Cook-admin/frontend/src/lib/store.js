/* The admin's data, kept in this browser until the API exists.
   `state` is the saved data. `draft` holds unsaved edits from the Inventory, Website content
   and Settings pages; the save bar commits or discards it. */
import { useSyncExternalStore } from 'react'
import { seed } from '../data/seed.js'

const KEY = 'cws_admin_v1'
const subs = new Set()

function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY))
    if (s && s.v === 1) return s
  } catch { /* storage blocked or bad JSON */ }
  return seed()
}

let snap = { state: load(), draft: null }

function emit(next) {
  snap = next
  try { localStorage.setItem(KEY, JSON.stringify(snap.state)) } catch { /* keep in memory */ }
  subs.forEach(f => f())
}

export const getState = () => snap.state
export const useStore = () => useSyncExternalStore(f => (subs.add(f), () => subs.delete(f)), () => snap)

/* Change saved data: `fn` mutates a copy. Returns whatever `fn` returns. */
export function update(fn) {
  const next = structuredClone(snap.state)
  const out = fn(next)
  emit({ ...snap, state: next })
  return out
}

/* Draft: the parts of the data edited on pages with a save bar */
const DRAFTED = ['products', 'content', 'settings']
export function editDraft(fn) {
  const draft = structuredClone(snap.draft || Object.fromEntries(DRAFTED.map(k => [k, snap.state[k]])))
  fn(draft)
  emit({ ...snap, draft })
}
export const hasDraft = () => !!snap.draft
export function saveDraft() {
  emit({ state: { ...snap.state, ...snap.draft }, draft: null })
}
export function discardDraft() {
  if (snap.draft) emit({ ...snap, draft: null })
}
/* What pages show: saved data with any unsaved edits on top */
export const view = s => (s.draft ? { ...s.state, ...s.draft } : s.state)

export function resetAll() {
  emit({ state: seed(), draft: null })
}

window.addEventListener('storage', e => {
  if (e.key === KEY) emit({ state: load(), draft: snap.draft })
})
