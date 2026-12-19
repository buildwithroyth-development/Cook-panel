import { useSearchParams } from 'react-router-dom'

/* A value kept in the address (?tab=low), so links can open a page on a given tab */
export default function useParam(key, fallback) {
  const [params, setParams] = useSearchParams()
  const value = params.get(key) ?? fallback
  const set = v => setParams(p => { if (v === fallback) p.delete(key); else p.set(key, v); return p }, { replace: true })
  return [value, set]
}
