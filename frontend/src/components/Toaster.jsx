import { useEffect, useRef } from 'react'
import Icon from './Icon.jsx'
import { useToasts } from '../lib/toast.js'

/* A popover, so toasts show above the open drawer too */
export default function Toaster() {
  const list = useToasts(), box = useRef(null)
  useEffect(() => {
    const el = box.current
    if (!el?.showPopover) return
    if (el.matches(':popover-open')) el.hidePopover()
    if (list.length) el.showPopover()
  }, [list])
  return (
    <div id="toasts" popover="manual" ref={box} aria-live="polite">
      {list.map(t => (
        <div key={t.id} className={'toast' + (t.bad ? ' bad' : '') + (t.out ? ' out' : '')}><Icon n={t.bad ? 'warn' : 'check'} />{t.msg}</div>
      ))}
    </div>
  )
}
