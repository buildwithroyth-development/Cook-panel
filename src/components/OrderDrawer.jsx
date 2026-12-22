import { useRef, useState } from 'react'
import StatusSelect from './StatusSelect.jsx'
import Drawer from './Drawer.jsx'
import { api } from '../lib/api.js'
import PayIcon from './PayIcon.jsx'
import { isSale, moneyNote, niceDay, waLink } from '../lib/orders.js'
import { inr } from '../lib/products.js'
import { fail, toast } from '../lib/toast.js'

// One order: its status and money first, then what is in it and who it is for.
export default function OrderDrawer({ order, onClose, onChanged }) {
  const closer = useRef(null)
  const [busy, setBusy] = useState(false)
  const o = order
  const money = moneyNote(o)
  const lines = o.lines ?? []
  const due = o.total - o.paid
  const phone10 = String(o.phone ?? '').replace(/\D/g, '').slice(-10)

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
              <span className="sp" />
              <button type="button" className="btn" onClick={close}>Close</button>
              {isSale(o) && o.total > o.paid && (
                <button type="button" className="btn primary" disabled={busy} onClick={() => change({ paid: o.total }, 'Marked as paid')}>Mark as paid</button>
              )}
            </>
          )
        }}
      >
        <div className="od-top">
          <StatusSelect order={o} onChanged={async () => { await onChanged(); closer.current() }} />
          <span className="sp" />
          <PayIcon method={o.pay} />
          {money && <span className={`pill ${money[1]}`}>{money[0]}</span>}
        </div>

        <div className="od-money">
          <div><small>Total</small><b className="num">{inr(o.total)}</b></div>
          <div><small>Paid</small><b className="num">{inr(o.paid)}</b></div>
          <div className={isSale(o) && due > 0 ? 'owe' : ''}>
            <small>{!isSale(o) ? 'To give back' : due < 0 ? 'To give back' : 'Still to collect'}</small>
            <b className="num">{inr(!isSale(o) ? o.paid : Math.abs(due))}</b>
          </div>
        </div>

        <section className="od-card">
          <h3>Items <span className="faint">{lines.length}</span></h3>
          <div className="scroll-x">
            <table className="mini">
              <thead>
                <tr><th>Item</th><th>Size</th><th className="r">Price</th><th className="r">Qty</th><th className="r">Total</th></tr>
              </thead>
              <tbody>
                {lines.map((l, i) => (
                  <tr key={i}>
                    <td className="b">{l.name}</td>
                    <td className="muted">{l.w || '—'}</td>
                    <td className="r num">{inr(l.price)}</td>
                    <td className="r num">{l.q}</td>
                    <td className="r num b">{inr(l.price * l.q)}</td>
                  </tr>
                ))}
                {!lines.length && <tr><td colSpan="5" className="faint">No items recorded.</td></tr>}
              </tbody>
              {lines.length > 0 && (
                <tfoot>
                  <tr><td colSpan="3" className="muted">Items total</td><td className="r num">{lines.reduce((n, l) => n + l.q, 0)}</td><td className="r num b">{inr(lines.reduce((t, l) => t + l.price * l.q, 0))}</td></tr>
                </tfoot>
              )}
            </table>
          </div>
        </section>

        <section className="od-card">
          <h3>
            Customer
            {o.phone && (
              <span className="od-acts">
                <a className="btn sm" href={`tel:+91${phone10}`}>Call</a>
                <a className="btn sm" href={waLink(o.phone)} target="_blank" rel="noopener noreferrer">WhatsApp</a>
              </span>
            )}
          </h3>
          <table className="kv">
            <tbody>
              <tr><th>Name</th><td className="b">{o.name}</td></tr>
              <tr><th>Phone</th><td className="num">{o.phone || '—'}</td></tr>
              <tr><th>Email</th><td>{o.email || '—'}</td></tr>
              <tr><th>Deliver to</th><td>{o.addr || '—'}</td></tr>
            </tbody>
          </table>
        </section>
      </Drawer>
    </>
  )
}
