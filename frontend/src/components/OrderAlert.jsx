import Icon from './Icon.jsx'
import { useAlert, dismissAlert } from '../lib/orders.js'
import { useStore } from '../lib/store.js'
import { openDrawer } from '../lib/drawer.js'
import { inr } from '../lib/format.js'

export default function OrderAlert() {
  const id = useAlert(), { state } = useStore()
  const o = id && state.orders.find(x => x.id === id)
  if (!o) return null
  return (
    <div className="alert" role="alert">
      <Icon n="bell" s={20} />
      <div><b>New order #{o.id}</b><div className="small muted">{o.name} · {inr(o.total)}</div></div>
      <button type="button" className="btn sm primary" onClick={() => { dismissAlert(); openDrawer('order', { id: o.id }) }}>View</button>
      <button type="button" className="btn sm icon quiet" aria-label="Dismiss" onClick={dismissAlert}><Icon n="x" s={14} /></button>
    </div>
  )
}
