import { useCallback, useEffect, useState } from 'react'
import { api } from './api.js'

// Loads a list from the API once, and again whenever load() is called.
export function useFetch(path) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const load = useCallback(async () => {
    try {
      setData(await api(path))
      setError('')
    } catch (err) {
      setError(err.message)
    }
  }, [path])
  useEffect(() => {
    load()
  }, [load])
  return { data, error, load }
}

export const niceDate = (iso) =>
  iso ? new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'
