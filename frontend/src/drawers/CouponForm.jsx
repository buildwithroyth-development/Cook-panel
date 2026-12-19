import { useState } from 'react'
import Frame, { Actions } from './Frame.jsx'
import { Field, Hold } from '../components/ui.jsx'
import { TODAY, KINDS } from '../data/seed.js'
import { useStore, update } from '../lib/store.js'
import { closeDrawer } from '../lib/drawer.js'
import { toast, fail } from '../lib/toast.js'

export default function CouponForm({ i }) {
  const { state } = useStore(), isNew = i === 'new'
  const [c, setC] = useState(() => (isNew ? { code: '', type: 'percent', value: 10, max: '', min: 299, limit: '', start: TODAY, end: '' } : { ...state.coupons[i] }))
  const set = (k, v) => setC(x => ({ ...x, [k]: v }))
  const save = () => {
    const d = { code: c.code.toUpperCase().replace(/\s/g, ''), type: c.type, value: +c.value || 0, max: +c.max || 0, min: +c.min || 0, limit: +c.limit || 0, start: c.start, end: c.end }
    if (!d.code) return fail('Enter a coupon code')
    if (state.coupons.some((x, j) => j !== i && x.code === d.code)) return fail('That code already exists')
    if (d.value <= 0 || (d.type === 'percent' && d.value > 90)) return fail('Enter a valid discount value')
    if (d.start && d.end && d.end < d.start) return fail('The coupon ends before it starts')
    update(s => { if (isNew) s.coupons.push({ ...d, used: 0, on: true }); else Object.assign(s.coupons[i], d) })
    closeDrawer()
    toast('Coupon saved')
  }
  const remove = () => { update(s => { s.coupons.splice(i, 1) }); closeDrawer(); toast('Coupon deleted') }
  return (
    <Frame title={isNew ? 'Create coupon' : 'Edit coupon'} sub={isNew ? 'Shoppers type this code in the cart.' : state.coupons[i].code} onSubmit={save}
      footer={<>{!isNew && <Hold label="Hold to delete" onDone={remove} />}<Actions label="Save" /></>}>
      <div className="form">
        <Field label="Code" className="full"><input value={c.code} style={{ textTransform: 'uppercase' }} onChange={e => set('code', e.target.value)} /></Field>
        <Field label="Type"><select value={c.type} onChange={e => set('type', e.target.value)}>{Object.entries(KINDS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></Field>
        <Field label="Value (% or ₹)"><input type="number" min="0" value={c.value} onChange={e => set('value', e.target.value)} /></Field>
        <Field label="Maximum discount (₹)" hint="For percent coupons."><input type="number" min="0" value={c.max || ''} onChange={e => set('max', e.target.value)} /></Field>
        <Field label="Minimum order (₹)"><input type="number" min="0" value={c.min} onChange={e => set('min', e.target.value)} /></Field>
        <Field label="Usage limit" className="full"><input type="number" min="0" value={c.limit || ''} placeholder="Unlimited" onChange={e => set('limit', e.target.value)} /></Field>
        <Field label="Starts"><input type="date" value={c.start} onChange={e => set('start', e.target.value)} /></Field>
        <Field label="Ends"><input type="date" value={c.end} onChange={e => set('end', e.target.value)} /></Field>
      </div>
    </Frame>
  )
}
