import { useEffect } from 'react'

export default function useTitle(title) {
  useEffect(() => { document.title = title ? `${title} – Cook with Sangeetha` : 'Cook with Sangeetha – Homemade Masalas & Mixes' }, [title])
}
