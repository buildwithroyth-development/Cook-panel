import { useEffect, useId, useRef, useState } from 'react'
import ConfirmDialog from './ConfirmDialog.jsx'
import Icon from './Icon.jsx'
import { api } from '../lib/api.js'
import { LABEL, TONE } from '../lib/orders.js'
import { inr } from '../lib/products.js'
import { fail, toast } from '../lib/toast.js'

// Where an order may go from each status. Keep in step with NEXT in Cook-API's order.service.js.
// Packed is left out of every list: the panel no longer offers it.
const NEXT = {
  New: ['Delivered', 'Cancelled', 'Refunded'],
  Packed: ['Delivered', 'Cancelled', 'Refunded'],
  Delivered: ['Refunded'],
  Cancelled: ['Refunded'],
  Refunded: [],
}
const MENU_HEIGHT = 168

// The order's status: a coloured pill that opens a small menu. Cancelling or refunding asks first.
export default function StatusSelect({ order: o, onChanged, disabled }) {
  const id = useId()
  const button = useRef(null)
  const [busy, setBusy] = useState(false)
  const [asking, setAsking] = useState(null) // 'Cancelled' | 'Refunded'
  const [menu, setMenu] = useState(null) // { left, top, up } while open
  const [active, setActive] = useState(0)

  const choices = [o.status, ...(NEXT[o.status] ?? [])]
  const final = choices.length === 1

  useEffect(() => {
    if (!menu) return
    const close = () => setMenu(null)
    window.addEventListener('scroll', close, true)
    window.addEventListener('resize', close)
    return () => {
      window.removeEventListener('scroll', close, true)
      window.removeEventListener('resize', close)
    }
  }, [menu])

  async function save(status) {
    setBusy(true)
    try {
      await api(`/orders/${o.id}`, { method: 'PATCH', body: { status } })
      const cash = status === 'Delivered' && /cash|cod/i.test(o.pay ?? '') && o.paid < o.total
      toast(`Order #${o.id} is now ${LABEL[status].toLowerCase()}${cash ? ' and the cash is marked as collected' : ''}`)
      await onChanged()
    } catch (err) {
      fail(err.message)
    }
    setBusy(false)
  }

  function open() {
    const r = button.current.getBoundingClientRect()
    const up = r.bottom + MENU_HEIGHT > window.innerHeight && r.top > MENU_HEIGHT
    setActive(Math.max(0, choices.indexOf(o.status)))
    setMenu({ left: r.left, top: up ? r.top - 6 : r.bottom + 6, up })
  }

  function pick(status) {
    setMenu(null)
    button.current?.focus()
    if (status === o.status) return
    if (status === 'Cancelled' || status === 'Refunded') setAsking(status)
    else save(status)
  }

  function onKey(e) {
    if (!menu) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
        e.preventDefault()
        open()
      }
      return
    }
    if (e.key === 'Escape') {
      e.preventDefault()
      setMenu(null)
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((i) => (i + (e.key === 'ArrowDown' ? 1 : choices.length - 1)) % choices.length)
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      pick(choices[active])
    } else if (e.key === 'Tab') {
      setMenu(null)
    }
  }

  return (
    <>
      <button
        ref={button}
        type="button"
        className={`sx ${TONE[o.status]}${final ? ' final' : ''}`}
        aria-haspopup="listbox"
        aria-expanded={Boolean(menu)}
        aria-controls={menu ? id : undefined}
        aria-label={`Status of order ${o.id}: ${LABEL[o.status]}.${final ? '' : ' Change'}`}
        disabled={busy || disabled || final}
        title={final ? 'This status cannot be changed' : undefined}
        onClick={() => (menu ? setMenu(null) : open())}
        onKeyDown={onKey}
      >
        <i aria-hidden="true" />
        {LABEL[o.status]}
        {!final && <Icon name="chev" size={12} />}
      </button>
      {menu && (
        <>
          <div className="sx-scrim" onClick={() => setMenu(null)} />
          <ul
            id={id}
            role="listbox"
            className={`sx-menu${menu.up ? ' up' : ''}`}
            style={{ left: menu.left, top: menu.top }}
            aria-label="Change status"
          >
            {choices.map((s, i) => (
              <li
                key={s}
                role="option"
                aria-selected={s === o.status}
                data-tone={TONE[s]}
                className={`${i === active ? 'on' : ''}${s === 'Cancelled' ? ' split' : ''}`}
                onMouseEnter={() => setActive(i)}
                onClick={() => pick(s)}
              >
                <i aria-hidden="true" />
                <span>{LABEL[s]}</span>
                {s === o.status && <Icon name="check" size={14} />}
              </li>
            ))}
          </ul>
        </>
      )}
      {asking && (
        <ConfirmDialog
          title={asking === 'Cancelled' ? 'Cancel this order?' : 'Mark this order as refunded?'}
          message={
            asking === 'Cancelled'
              ? `Order #${o.id} will be marked as cancelled.${o.paid > 0 ? ` ${inr(o.paid)} was already paid, so it will show as money to give back.` : ''}`
              : `Order #${o.id} will be marked as refunded. Do this after the money has gone back to the customer. The paid amount will be set to zero.`
          }
          confirmLabel={asking === 'Cancelled' ? 'Cancel order' : 'Mark refunded'}
          onConfirm={() => {
            const status = asking
            setAsking(null)
            save(status)
          }}
          onCancel={() => setAsking(null)}
        />
      )}
    </>
  )
}
