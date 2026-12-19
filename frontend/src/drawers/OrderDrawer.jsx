import Frame from './Frame.jsx'
import { Pill, MoneyTag, Thumb, Hold } from '../components/ui.jsx'
import { FLOW, NEXT, TONE } from '../data/seed.js'
import { useStore } from '../lib/store.js'
import { money } from '../lib/derived.js'
import { inr, nice, day, telHref, waLink, esc, printHtml } from '../lib/format.js'
import { openDrawer } from '../lib/drawer.js'
import { fail } from '../lib/toast.js'
import * as act from '../lib/orders.js'

function print(o, slip, s, address) {
  const m = money(o)
  const ok = printHtml((slip ? 'Packing slip ' : 'Invoice ') + o.id,
    `<h2>${esc(s.store)}</h2><p>${esc(address)} · GST ${esc(s.gst)} · FSSAI ${esc(s.fssai)}</p><h3>${slip ? 'Packing slip' : 'Tax invoice'} · #${o.id}</h3>
    <p>Date ${day(o.date)}<br>Deliver to: <b>${esc(o.name)}</b>, ${esc(o.addr)}<br>Phone ${esc(o.phone)}</p>
    <table><tr><th>Item</th><th>Qty</th>${slip ? '<th>Packed</th>' : '<th>Price</th><th>Amount</th>'}</tr>
    ${o.lines.map(l => `<tr><td>${esc(l.name)} (${esc(l.w)})</td><td>${l.q}</td>${slip ? '<td></td>' : `<td>${inr(l.price)}</td><td>${inr(l.price * l.q)}</td>`}</tr>`).join('')}</table>
    ${slip ? '' : `<h3>Total ${inr(o.total)} (incl. GST) · ${o.pay}${m ? ' · ' + m[0] : ''}</h3>`}`)
  if (!ok) fail('Allow pop-ups to print')
}

export default function OrderDrawer({ id }) {
  const { state } = useStore(), o = state.orders.find(x => x.id === id)
  if (!o) return <Frame title="Order not found" sub="" />
  const at = FLOW.indexOf(o.status), open = at > -1 && o.status !== 'Delivered', m = money(o)

  const footer = (
    <>
      {open && <><Hold label="Hold to cancel" onDone={() => act.cancel(id)} /><button type="button" className="btn" onClick={() => openDrawer('orderForm', { id })}>Edit</button></>}
      {o.status === 'Delivered' && <button type="button" className="btn" onClick={() => openDrawer('returnForm', { id })}>Return / refund</button>}
      {o.status === 'Cancelled' && <button type="button" className="btn" onClick={() => act.reopen(id)}>Reopen order</button>}
      {at > 0 && <button type="button" className="btn quiet" onClick={() => act.back(id)}>Back to {FLOW[at - 1]}</button>}
      <span className="sp" />
      <button type="button" className="btn" onClick={() => print(o, true, state.settings, state.content.contact.address)}>Packing slip</button>
      <button type="button" className="btn" onClick={() => print(o, false, state.settings, state.content.contact.address)}>Invoice</button>
      {NEXT[o.status] && <button type="button" className="btn primary" style={{ flexBasis: '100%', height: 44 }} onClick={() => act.advance(id)}>{NEXT[o.status]}</button>}
    </>
  )

  return (
    <Frame title={'Order #' + o.id} sub={`${nice(o.date)}, ${o.time} · ${o.pay}`} footer={footer}>
      {at < 0 ? (
        <div><Pill tone="red">{o.status}</Pill>{o.note && <p className="small muted" style={{ marginTop: 6 }}>{o.note}</p>}</div>
      ) : (
        <div className="steps">{FLOW.map((s, i) => <div key={s} className={i <= at ? 'on' : ''}>{s}</div>)}</div>
      )}
      {o.status === 'Delivered' && o.note && <p className="small muted">{o.note}</p>}
      <div>
        <h2>{o.name}</h2>
        <div className="muted">{o.phone}<br />{o.addr}</div>
        <div className="row" style={{ marginTop: 10 }}>
          <a className="btn sm" href={telHref(o.phone)}>Call</a>
          <a className="btn sm" href={waLink(o.phone)} target="_blank" rel="noopener noreferrer">WhatsApp</a>
          <span className="small faint">{o.source} order</span>
        </div>
      </div>
      {m && (
        <div className="row">
          <MoneyTag order={o} /><span style={{ flex: 1 }} />
          {m[0] !== 'Paid'
            ? <button type="button" className="btn sm" onClick={() => act.settle(id)}>{o.status === 'Cancelled' || o.total < o.paid ? 'Mark money returned' : 'Mark as paid'}</button>
            : o.pay === 'COD' && <button type="button" className="btn sm quiet" onClick={() => act.unpaid(id)}>Mark as not paid</button>}
        </div>
      )}
      <div>
        {o.lines.map((l, i) => (
          <div className="line-item" key={i}>
            <Thumb src={l.img} />
            <div><div className="b">{l.name}</div><div className="small faint num">{l.w} · {l.q} × {inr(l.price)}</div></div>
            <span className="num b">{inr(l.q * l.price)}</span>
          </div>
        ))}
        <div className="sum num"><b>Total</b><b>{inr(o.total)}</b></div>
      </div>
    </Frame>
  )
}
