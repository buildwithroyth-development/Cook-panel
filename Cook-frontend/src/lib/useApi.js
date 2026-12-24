import { useEffect, useRef, useState } from 'react'
import { api } from './api.js'
import { useSiteVersion } from './live.js'

/* Loads from the API: { data, error, loading }. `path` null skips loading.
   Loads again, quietly, when the admin changes something (an order's status, a hidden review). */
export default function useApi(path) {
  const version = useSiteVersion()
  const shown = useRef(null)
  const [state, setState] = useState({ data: null, error: '', loading: Boolean(path) })
  useEffect(() => {
    if (!path) return
    let live = true
    const again = shown.current === path
    if (!again) setState(s => ({ ...s, loading: true, error: '' }))
    api(path).then(
      data => { if (live) { shown.current = path; setState({ data, error: '', loading: false }) } },
      err => { if (live && !again) setState({ data: null, error: err.message, loading: false }) },
    )
    return () => { live = false }
  }, [path, version])
  return state
}
