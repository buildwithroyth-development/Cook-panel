import { useEffect, useRef, useState } from 'react'
import { onToast } from '../lib/toast.js'

export default function Toaster() {
  const [message, setMessage] = useState('')
  const [show, setShow] = useState(false)
  const timer = useRef()
  useEffect(() => onToast(m => {
    setMessage(m)
    setShow(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setShow(false), 2200)
  }), [])
  return <div className={'toast' + (show ? ' show' : '')} role="status">{message}</div>
}
