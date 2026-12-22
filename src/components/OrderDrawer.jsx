import { useRef, useState } from 'react'
import { api } from '../lib/api.js'
import { LABEL, TONE } from '../lib/orders.js'
import { inr } from '../lib/products.js'
import { fail, toast } from '../lib/toast.js'
import ConfirmDialog from './ConfirmDialog.jsx'
import Drawer from './Drawer.jsx'

// What the shop can do next with an order. Cancelled and Refunded are final.
const NEXT = {
  New: { step: ['Packed', 'Mark as packed'], cancel: true },
  Packed: { step: ['Delivered', 'Mark as delivered'], cancel: true },
  Delivered: { refund: true },
}

const WHEN = { Packed: 'packed', Delivered: 'delivered', Cancelled: 'cancelled', Refunded: 'refunded' }

export default function OrderDrawer({ order, onClose, onChanged }) {
  const [busy, setBusy] = useState(false)
  const [confirming, setConfirming] = useState(null) // 'Cancelled' or 'Refunded'
  const closer = useRef(() => {})
  const next = NEXT[order.status]

  async function change(status) {
    setConfirming(null)
    setBusy(true)
    try {
      await api(`/orders/${order.id}/status`, { method: 'PATCH', body: { status } })
      toast(`Order #${order.id} ${WHEN[status]}. The customer was emailed.`)
      onChanged()
      closer.current()
    } catch (err) {
      fail(err.message)
      setBusy(false)
    }
  }

  const online = order.pay !== 'COD'
  const CONFIRM = {
    Cancelled: {
      title: `Cancel order #${order.id}?`,
      message: `The stock goes back on the shelf and the customer is emailed.${online && order.paid > 0 ? ` They paid ${inr(order.paid)} online, so you must refund it in Razorpay yourself.` : ''} This cannot be undone.`,
      label: 'Cancel order',
    },
    Refunded: {
      title: `Mark order #${order.id} as refunded?`,
      message: `Only do this after you have returned ${inr(order.total)} to the customer. They are emailed, and this cannot be undone.`,
      label: 'Mark as refunded',
    },
  }

  return (
    <>
      <Drawer
        title={`Order #${order.id}`}
        subtitle={`${order.date}, ${order.time} · ${order.source}`}
        onSubmit={() => next?.step && change(next.step[0])}
        onClose={onClose}
        footer={(close, formId) => {
          closer.current = close
          return (
            <>
              {next?.cancel && <button type="button" className="btn danger-text" onClick={() => setConfirming('Cancelled')} disabled={busy}>Cancel order</button>}
              {next?.refund && <button type="button" className="btn danger-text" onClick={() => setConfirming('Refunded')} disabled={busy}>Mark as refunded</button>}
              <span className="sp" />
              <button type="button" className="btn" onClick={close}>Close</button>
              {next?.step && <button type="submit" form={formId} className="btn primary" disabled={busy}>{next.step[1]}</button>}
            </>
          )
        }}
      >
        <div>
          <span className={`pill ${TONE[order.status]}`}>{LABEL[order.status]}</span>{' '}
          {order.express && <span className="pill amber">Express</span>}{' '}
          {order.stockShort && <span className="pill red">Stock ran short</span>}
        </div>

        <section>
          <div className="small faint">Customer</div>
          <div className="b">{order.name}</div>
          <div className="small">+91 {order.phone} · {order.email}</div>
          <div className="small" style={{ marginTop: 6 }}>{order.addr}</div>
        </section>

        <section>
          <div className="small faint">Items</div>
          {order.lines.map((l, i) => (
            <div key={i} className="row" style={{ justifyContent: 'space-between', padding: '6px 0' }}>
              <span>{l.product ?? l.name} <span className="faint">{l.w} × {l.q}</span></span>
              <span className="num">{inr(l.price * l.q)}</span>
            </div>
          ))}
          <div className="row small" style={{ justifyContent: 'space-between' }}><span>Subtotal</span><span className="num">{inr(order.sub)}</span></div>
          {order.combos?.map((c) => <div key={c.id} className="row small" style={{ justifyContent: 'space-between' }}><span>{c.name}{c.q > 1 ? ` × ${c.q}` : ''} saving</span><span className="num">− {inr(c.saving)}</span></div>)}
          {order.disc > 0 && <div className="row small" style={{ justifyContent: 'space-between' }}><span>Coupon {order.coupon}</span><span className="num">− {inr(order.disc)}</span></div>}
          <div className="row small" style={{ justifyContent: 'space-between' }}><span>{order.express ? 'Express delivery' : 'Delivery'}</span><span className="num">{order.ship ? inr(order.ship) : 'Free'}</span></div>
          <div className="row b" style={{ justifyContent: 'space-between', paddingTop: 6 }}><span>Total</span><span className="num">{inr(order.total)}</span></div>
        </section>

        <section>
          <div className="small faint">Payment</div>
          <div className="b">{order.pay === 'COD' ? 'Cash on delivery' : `Paid online (${order.pay})`}</div>
          <div className="small">{order.paid >= order.total ? `Paid ${inr(order.paid)}` : `Collect ${inr(order.total - order.paid)} on delivery`}</div>
        </section>

        {order.history?.length > 0 && (
          <section>
            <div className="small faint">History</div>
            {order.history.map((h) => (
              <div key={h.status} className="small">{LABEL[h.status]} · {new Date(h.at).toLocaleString('en-IN')}</div>
            ))}
          </section>
        )}
      </Drawer>
      {confirming && (
        <ConfirmDialog title={CONFIRM[confirming].title} message={CONFIRM[confirming].message} confirmLabel={CONFIRM[confirming].label} onConfirm={() => change(confirming)} onCancel={() => setConfirming(null)} />
      )}
    </>
  )
}
