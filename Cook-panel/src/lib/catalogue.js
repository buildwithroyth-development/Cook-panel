import { useEffect, useState, useSyncExternalStore } from 'react'
import { api } from './api.js'
import { fail, toast } from './toast.js'

// Products and categories are kept here, not in each screen, so moving between screens
// shows what was already loaded at once and refreshes it quietly in the background.
let state = { products: null, categories: [] }
let inflight = null
const listeners = new Set()
const subscribe = (fn) => (listeners.add(fn), () => listeners.delete(fn))
const getState = () => state
function set(patch) {
  state = { ...state, ...patch }
  listeners.forEach((fn) => fn())
}
const update = (key, fn) => set({ [key]: fn(state[key]) })

// Called on sign-out so the next admin never sees the last one's data.
export function clearCatalogue() {
  state = { products: null, categories: [] }
  listeners.forEach((fn) => fn())
}

function fetchCatalogue() {
  inflight ??= Promise.all([api('/products'), api('/categories')])
    .then(([products, categories]) => set({ products, categories }))
    .finally(() => {
      inflight = null
    })
  return inflight
}

export function useCatalogue() {
  const { products, categories } = useSyncExternalStore(subscribe, getState)
  const [error, setError] = useState('')

  async function load() {
    setError('')
    try {
      await fetchCatalogue()
    } catch (err) {
      setError(err.message)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const addCategory = (category) =>
    update('categories', (list) => [...list, category].sort((a, b) => a.name.localeCompare(b.name)))

  // Flips the "On website" switch at once, and flips it back if the server says no.
  async function toggle(kind, item) {
    const replace = (next) => update(kind, (list) => list.map((x) => (x.id === next.id ? next : x)))
    const visible = !item.visible
    replace({ ...item, visible })
    try {
      replace(await api(`/${kind}/${item.id}/visibility`, { method: 'PATCH', body: { visible } }))
      toast(`${item.name} is ${visible ? 'on' : 'off'}`)
    } catch (err) {
      replace(item)
      fail(err.message)
    }
  }

  return { products, categories, error, load, addCategory, toggle }
}
