import { useRef, useState } from 'react'
import ConfirmDialog from './ConfirmDialog.jsx'
import Drawer from './Drawer.jsx'
import { Switch } from './ui.jsx'
import { inr } from '../lib/products.js'
import { fail, toast } from '../lib/toast.js'

const num = (v) => (v === '' ? 0 : Number(v))

// Add a coupon, or edit one.
export function CouponDrawer({ coupon, codes, onSave, onDelete, onClose }) {
  const closer = useRef(null)
  const [f, setF] = useState(() => ({ code: '', type: 'percent', value: '', max: '', min: '', limit: '', start: '', end: '', on: true, ...coupon }))
  const [confirming, setConfirming] = useState(false)
  const set = (key) => (e) => setF({ ...f, [key]: e.target.value })

  function save() {
    const code = f.code.trim().toUpperCase()
    if (!/^[A-Z0-9]{3,20}$/.test(code)) return fail('Use 3 to 20 letters or numbers for the code')
    if (codes.includes(code) && code !== coupon?.code) return fail('That code already exists')
    const value = num(f.value)
    if (!(value > 0) || (f.type === 'percent' && value > 100)) return fail(f.type === 'percent' ? 'Enter a discount from 1 to 100' : 'Enter the rupees off')
    if (f.start && f.end && f.end < f.start) return fail('The end date is before the start date')
    onSave({ ...f, code, value, max: f.type === 'percent' ? num(f.max) : 0, min: num(f.min), limit: num(f.limit), used: coupon?.used ?? 0 })
    toast('Coupon saved')
    closer.current()
  }

  return (
    <>
      <Drawer
        title={coupon ? 'Edit coupon' : 'Create coupon'}
        subtitle="Shoppers type this code in their cart."
        onSubmit={save}
        onClose={onClose}
        footer={(close, formId) => {
          closer.current = close
          return (
            <>
              {coupon && <button type="button" className="btn danger-text" onClick={() => setConfirming(true)}>Delete</button>}
              <span className="sp" />
              <button type="button" className="btn" onClick={close}>Cancel</button>
              <button type="submit" form={formId} className="btn primary">Save</button>
            </>
          )
        }}
      >
        <div className="form">
          <label className="field full"><span>Code</span><input value={f.code} onChange={set('code')} placeholder="e.g. WELCOME10" style={{ textTransform: 'uppercase' }} /></label>
          <label className="field"><span>Type</span>
            <select value={f.type} onChange={set('type')}><option value="percent">Percent off</option><option value="flat">Rupees off</option></select>
          </label>
          <label className="field"><span>{f.type === 'percent' ? 'Percent' : 'Rupees off'}</span><input type="number" min="0" value={f.value} onChange={set('value')} /></label>
          <label className="field"><span>Minimum order (₹)</span><input type="number" min="0" value={f.min || ''} onChange={set('min')} placeholder="None" /></label>
          <label className="field"><span>Ends</span><input type="date" value={f.end} onChange={set('end')} /></label>
          <details className="more full" open={Boolean(f.max || f.limit || f.start)}>
            <summary>More options</summary>
            <div className="form">
              {f.type === 'percent' && (
                <label className="field"><span>Up to (₹)</span><input type="number" min="0" value={f.max || ''} onChange={set('max')} placeholder="No cap" /></label>
              )}
              <label className="field"><span>Times it can be used</span><input type="number" min="0" value={f.limit || ''} onChange={set('limit')} placeholder="No limit" /></label>
              <label className="field"><span>Starts</span><input type="date" value={f.start} onChange={set('start')} /></label>
            </div>
          </details>
          <label className="row b full">Active <Switch checked={f.on} label="Active" onChange={(on) => setF({ ...f, on })} /></label>
        </div>
      </Drawer>
      {confirming && (
        <ConfirmDialog
          title="Delete this coupon?"
          message={`${coupon.code} will stop working for good. This cannot be undone.`}
          confirmLabel="Delete coupon"
          onConfirm={() => {
            onDelete()
            toast('Coupon deleted')
            closer.current()
          }}
          onCancel={() => setConfirming(false)}
        />
      )}
    </>
  )
}

// Add a combo pack, or edit one.
export function ComboDrawer({ combo, products, onSave, onDelete, onClose }) {
  const closer = useRef(null)
  const [f, setF] = useState(() => ({ name: '', price: '', items: [], on: true, ...combo }))
  const [confirming, setConfirming] = useState(false)
  const full = f.items.reduce((total, id) => total + (products.find((p) => p.id === id)?.sizes[0]?.price ?? 0), 0)
  const toggle = (id) => setF({ ...f, items: f.items.includes(id) ? f.items.filter((x) => x !== id) : [...f.items, id] })

  const busy = useRef(false)
  async function run(action, done) {
    if (busy.current) return
    busy.current = true
    try {
      await action()
      toast(done)
      closer.current()
    } catch (err) {
      fail(err.message)
    } finally {
      busy.current = false
    }
  }

  function save() {
    if (!f.name.trim()) return fail('Enter a name')
    if (f.items.length < 2) return fail('Pick at least two products')
    if (!(num(f.price) > 0)) return fail('Enter the combo price')
    run(() => onSave({ ...f, name: f.name.trim(), price: num(f.price) }), 'Combo saved')
  }

  return (
    <>
      <Drawer
        title={combo ? 'Edit combo' : 'New combo'}
        subtitle="Bundle products at one price."
        onSubmit={save}
        onClose={onClose}
        footer={(close, formId) => {
          closer.current = close
          return (
            <>
              {combo && <button type="button" className="btn danger-text" onClick={() => setConfirming(true)}>Delete</button>}
              <span className="sp" />
              <button type="button" className="btn" onClick={close}>Cancel</button>
              <button type="submit" form={formId} className="btn primary">Save</button>
            </>
          )
        }}
      >
        <label className="field"><span>Name</span><input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="e.g. Breakfast Combo" /></label>
        <label className="field">
          <span>Combo price (₹)</span>
          <input type="number" min="0" value={f.price} onChange={(e) => setF({ ...f, price: e.target.value })} />
          {full > 0 && <small>Bought separately: {inr(full)}{num(f.price) > 0 && full > num(f.price) ? ` · customer saves ${inr(full - num(f.price))}` : ''}</small>}
        </label>
        <div className="field">
          <span>Products in it ({f.items.length})</span>
          <div style={{ maxHeight: 280, overflow: 'auto', border: '1px solid var(--line)', borderRadius: 10, padding: 6 }}>
            {products.map((p) => (
              <label key={p.id} className="row" style={{ padding: '6px 8px', gap: 10 }}>
                <input type="checkbox" checked={f.items.includes(p.id)} onChange={() => toggle(p.id)} />
                <span style={{ flex: 1 }}>{p.name}</span>
                <span className="small faint num">{inr(p.sizes[0]?.price ?? 0)}</span>
              </label>
            ))}
          </div>
        </div>
        <label className="row b">Show on the website <Switch checked={f.on} label="Show on the website" onChange={(on) => setF({ ...f, on })} /></label>
      </Drawer>
      {confirming && (
        <ConfirmDialog
          title="Delete this combo?"
          message={`“${combo.name}” will be removed for good. This cannot be undone.`}
          confirmLabel="Delete combo"
          onConfirm={() => {
            setConfirming(false)
            run(onDelete, 'Combo deleted')
          }}
          onCancel={() => setConfirming(false)}
        />
      )}
    </>
  )
}
