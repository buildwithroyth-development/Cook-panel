import Frame from './Frame.jsx'
import { Pill, Hold } from '../components/ui.jsx'
import { TONE } from '../data/seed.js'
import { useStore, update } from '../lib/store.js'
import { customers } from '../lib/derived.js'
import { inr, nice } from '../lib/format.js'
import { openDrawer, closeDrawer } from '../lib/drawer.js'
import { toast } from '../lib/toast.js'

export default function CustomerDrawer({ phone }) {
  const { state } = useStore(), c = customers(state.orders).find(x => x.phone === phone), blocked = state.blocked.includes(phone)
  if (!c) return <Frame title="Customer not found" sub="" />
  const setBlocked = on => {
    update(s => { s.blocked = on ? [...s.blocked, phone] : s.blocked.filter(p => p !== phone) })
    closeDrawer()
    toast(on ? 'Customer blocked' : 'Customer unblocked')
  }
  return (
    <Frame title={c.name} sub={c.phone + (c.email ? ' · ' + c.email : '')}
      footer={blocked ? <button type="button" className="btn" onClick={() => setBlocked(false)}>Unblock customer</button> : <Hold label="Hold to block" onDone={() => setBlocked(true)} />}>
      <div><h2>Delivery address</h2><p className="muted">{c.addr}</p></div>
      <div>
        <h2>Orders ({c.orders.length})</h2>
        {c.orders.map(o => (
          <div className="line-item" key={o.id}>
            <div><button type="button" className="link" onClick={() => openDrawer('order', { id: o.id })}>#{o.id}</button><div className="small faint">{nice(o.date)}</div></div>
            <Pill tone={TONE[o.status]}>{o.status}</Pill>
            <span className="b num">{inr(o.total)}</span>
          </div>
        ))}
      </div>
    </Frame>
  )
}
