import { useEffect, useState } from 'react'
import { api } from './api.js'
import { fail, toast } from './toast.js'

// Products and categories, shared by the screens that show them.
export function useCatalogue() {
  const [products, setProducts] = useState(null)
  const [categories, setCategories] = useState([])
  const [error, setError] = useState('')

  async function load() {
    setError('')
    try {
      const [list, cats] = await Promise.all([api('/products'), api('/categories')])
      setCategories(cats)
      setProducts(list)
    } catch (err) {
      setError(err.message)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const addCategory = (category) =>
    setCategories((list) => [...list, category].sort((a, b) => a.name.localeCompare(b.name)))

  // Flips the "On website" switch at once, and flips it back if the server says no.
  async function toggle(kind, item) {
    const set = kind === 'products' ? setProducts : setCategories
    const replace = (next) => set((list) => list.map((x) => (x.id === next.id ? next : x)))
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
