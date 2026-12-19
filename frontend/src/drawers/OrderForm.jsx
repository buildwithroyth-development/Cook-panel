import { useState } from 'react'
import Frame, { Actions } from './Frame.jsx'
import Icon from '../components/Icon.jsx'
import { Field } from '../components/ui.jsx'
import { useStore } from '../lib/store.js'
import { customers, sellPrice } from '../lib/derived.js'
import { inr, sum, digits } from '../lib/format.js'
import { openDrawer } from '../lib/drawer.js'
import { toast } from '../lib/toast.js'
import { saveOrder, priceLines } from '../lib/orders.js'

export default function OrderForm({ id }) {
  const { state } = useStore(), old = state.orders.find(x => x.id === id), isNew = id === 'new'
  const [f, setF] = useState(() => ({
    phone: old?.phone || '', name: old?.name || '', addr: old?.addr || '', source: old?.source || 'Phone', pay: old?.pay || 'COD', paid: false,
    picks: old?.lines.length ? old.lines.map(l => ({ key: l.pid + '|' + l.w, q: l.q })) : [{ key: '', q: 1 }],
  }))
  const set = (k, v) => setF(x => ({ ...x, [k]: v }))
  const setPick = (i, k, v) => setF(x => ({ ...x, picks: x.picks.map((p, j) => (j === i ? { ...p, [k]: v } : p)) }))

  const choices = state.products.flatMap(p => p.sizes.map(z => [p.id + '|' + z.w, `${p.name} · ${z.w} · ${inr(sellPrice(p, z))} (${z.stock} left)`]))
  const total = sum(priceLines(state.products, f.picks, old), l => l.price * (l.q > 0 ? l.q : 0))

  /* a known number fills in the name and address from their last order */
  const onPhone = v => {
    set('phone', v)
    const d = digits(v)
    const c = isNew && d.length === 10 && customers(state.orders).find(x => digits(x.phone) === d)
    if (c) { setF(x => ({ ...x, phone: v, name: c.name, addr: c.addr })); toast('Filled in from their last order') }
  }

  const submit = () => { const saved = saveOrder(id, f); if (saved) openDrawer('order', { id: saved }) }

  return (
    <Frame title={isNew ? 'New order' : 'Edit order #' + id} sub={isNew ? 'For orders taken by phone, WhatsApp or in person.' : 'Stock is adjusted when you save.'}
      onSubmit={submit} footer={<Actions label={isNew ? 'Create order' : 'Save changes'} />}>
      <div className="form">
        <Field label="Mobile number"><input value={f.phone} onChange={e => onPhone(e.target.value)} inputMode="numeric" placeholder="10 digits" /></Field>
        <Field label="Customer name"><input value={f.name} onChange={e => set('name', e.target.value)} /></Field>
        <Field label="Delivery address" className="full"><textarea rows={2} value={f.addr} onChange={e => set('addr', e.target.value)} /></Field>
        <Field label="Ordered by"><select value={f.source} onChange={e => set('source', e.target.value)}>{['Phone', 'WhatsApp', 'In person', 'Website'].map(o => <option key={o}>{o}</option>)}</select></Field>
        <Field label="Payment"><select value={f.pay} onChange={e => set('pay', e.target.value)}>{['COD', 'UPI', 'Card'].map(o => <option key={o}>{o}</option>)}</select></Field>
      </div>
      <div>
        <h2>Items</h2>
        {f.picks.map((p, i) => (
          <div className="oline" key={i}>
            <select value={p.key} aria-label="Product" onChange={e => setPick(i, 'key', e.target.value)}>
              <option value="">Choose a product</option>
              {choices.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
            <input type="number" min="1" value={p.q} aria-label="Quantity" onChange={e => setPick(i, 'q', e.target.value)} />
            <button type="button" className="btn sm icon quiet" aria-label="Remove item" onClick={() => set('picks', f.picks.filter((_, j) => j !== i))}><Icon n="x" s={14} /></button>
          </div>
        ))}
        <button type="button" className="btn sm" onClick={() => set('picks', [...f.picks, { key: '', q: 1 }])}><Icon n="plus" s={14} />Add item</button>
      </div>
      <div className="sum num"><b>Total</b><b>{inr(total)}</b></div>
      {isNew && <label className="row b"><input type="checkbox" checked={f.paid} onChange={e => set('paid', e.target.checked)} /> Money already received</label>}
    </Frame>
  )
}
