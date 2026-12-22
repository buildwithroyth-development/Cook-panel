import { useRef, useState } from 'react'
import ConfirmDialog from './ConfirmDialog.jsx'
import Drawer from './Drawer.jsx'
import { api } from '../lib/api.js'
import { LABEL, TONE, isSale, moneyNote, niceDay, nextStep, waLink } from '../lib/orders.js'
import { inr } from '../lib/products.js'
import { fail, toast } from '../lib/toast.js'

const STEPS = ['New', 'Packed', 'Delivered']

// One order: where it is, what is in it, who it is for, and the buttons to move it on.
export default function OrderDrawer({ order, onClose, onChanged }) {
  const closer = useRef(null)
  const [busy, setBusy] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const o = order
  const step = nextStep(o)
  const money = moneyNote(o)
  const reached = STEPS.indexOf(o.status)

  async function change(body, done) {
    setBusy(true)
    try {
      await api(`/orders/${o.id}`, { method: 'PATCH', body })
      toast(done)
      await onChanged()
      closer.current()
    } catch (err) {
      fail(err.message)
    }
    setBusy(false)
  }

  return (
    <>
      <Drawer
        title={`Order #${o.id}`}
        subtitle={`${niceDay(o.date)}${o.time ? `, ${o.time}` : ''} · ${o.pay ?? 'Payment not set'}`}
        onSubmit={() => {}}
        onClose={onClose}
        footer={(close) => {
          closer.current = close
          return (
            <>
              {isSale(o) && o.status !== 'Delivered' && (
                <button type="button" className="btn danger-text" onClick={() => setConfirming(true)} disabled={busy}>Cancel order</button>
              )}
              <span className="sp" />
              <button type="button" className="btn" onClick={close}>Close</button>
              {isSale(o) && o.total > o.paid && (
                <button type="button" className="btn" disabled={busy} onClick={() => change({ paid: o.total }, 'Marked as paid')}>Mark as paid</button>
              )}
              {step && (
                <button type="button" className="btn primary" disabled={busy} onClick={() => change({ status: step[1] }, step[1] === 'Packed' ? 'Marked as packed' : 'Marked as delivered')}>
                  {step[0]}
                </button>
              )}
            </>
          )
        }}
      >
        {isSale(o) ? (
          <div className="steps" aria-label="Progress">
            {['Placed', 'Packed', 'Delivered'].map((name, i) => (
              <div key={name} className={i <= reached ? 'on' : ''}>{name}</div>
            ))}
          </div>
        ) : (
          <span className={`pill ${TONE[o.status]}`}>{LABEL[o.status]}</span>
        )}

        <div>
          <h2 style={{ fontSize: 14, marginBottom: 4 }}>Items</h2>
          {(o.lines ?? []).map((l, i) => (
            <div className="line-item" key={i}>
              <div>
                <div className="b">{l.name}</div>
                <div className="small faint">{[l.w, `${inr(l.price)} each`].filter(Boolean).join(' · ')}</div>
              </div>
              <span className="small muted num">× {l.q}</span>
              <span className="num b">{inr(l.price * l.q)}</span>
            </div>
          ))}
          <div className="sum">
            <span className="b">Total</span>
            <span className="num b">{inr(o.total)}</span>
            <span className="muted">Paid so far</span>
            <span className="num">{inr(o.paid)}</span>
          </div>
          {money && <p style={{ marginTop: 8 }}><span className={`tg ${money[1]}`}>{money[0]}</span></p>}
        </div>

        <div>
          <h2 style={{ fontSize: 14, marginBottom: 6 }}>Customer</h2>
          <div className="b">{o.name}</div>
          {o.phone && (
            <div className="small">
              <a className="link" href={`tel:+91${String(o.phone).replace(/\D/g, '').slice(-10)}`}>{o.phone}</a>
              {' · '}
              <a className="link" href={waLink(o.phone)} target="_blank" rel="noopener noreferrer">WhatsApp</a>
            </div>
          )}
          {o.email && <div className="small muted">{o.email}</div>}
          {o.addr && <p className="muted" style={{ marginTop: 6 }}>{o.addr}</p>}
        </div>
      </Drawer>
      {confirming && (
        <ConfirmDialog
          title="Cancel this order?"
          message={`Order #${o.id} will be marked as cancelled.${o.paid > 0 ? ` ${inr(o.paid)} was already paid, so it will show as a refund to give back.` : ''}`}
          confirmLabel="Cancel order"
          onConfirm={() => {
            setConfirming(false)
            change({ status: 'Cancelled' }, 'Order cancelled')
          }}
          onCancel={() => setConfirming(false)}
        />
      )}
    </>
  )
}
