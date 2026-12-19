import Frame from './Frame.jsx'
import { Pill, MoneyTag, Empty } from '../components/ui.jsx'
import { TONE, TODAY } from '../data/seed.js'
import { useStore } from '../lib/store.js'
import { todo, money } from '../lib/derived.js'
import { day, esc, telHref, printHtml } from '../lib/format.js'
import { openDrawer } from '../lib/drawer.js'
import { fail } from '../lib/toast.js'

export default function DeliveryList() {
  const list = todo(useStore().state.orders)
  const print = () => {
    const ok = printHtml('Delivery list', `<h2>Delivery list · ${day(TODAY)}</h2><table><tr><th>Order</th><th>Customer</th><th>Address</th><th>Items</th><th>Money</th><th>Done</th></tr>${list.map(o =>
      `<tr><td>#${o.id}</td><td>${esc(o.name)}<br>${esc(o.phone)}</td><td>${esc(o.addr)}</td><td>${o.lines.map(l => esc(l.name) + ' (' + esc(l.w) + ') × ' + l.q).join('<br>')}</td><td>${money(o)?.[0] || ''}</td><td></td></tr>`).join('')}</table>`)
    if (!ok) fail('Allow pop-ups to print')
  }
  return (
    <Frame title="Delivery list" sub={list.length + ' orders still to deliver'}
      footer={list.length ? <><span className="sp" /><button type="button" className="btn primary" onClick={print}>Print list</button></> : null}>
      {list.length ? list.map(o => (
        <div className="drop" key={o.id}>
          <div className="row"><button type="button" className="link" onClick={() => openDrawer('order', { id: o.id })}>#{o.id}</button><b>{o.name}</b><span style={{ flex: 1 }} /><Pill tone={TONE[o.status]}>{o.status}</Pill></div>
          <div className="muted">{o.addr}</div>
          <div className="row"><a className="link" href={telHref(o.phone)}>{o.phone}</a><MoneyTag order={o} /></div>
        </div>
      )) : <Empty title="All delivered">Nothing is waiting.</Empty>}
    </Frame>
  )
}
