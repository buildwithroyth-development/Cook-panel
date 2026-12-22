import { useRef, useState } from 'react'
import { api } from '../lib/api.js'
import { fail, toast } from '../lib/toast.js'
import ConfirmDialog from './ConfirmDialog.jsx'
import Drawer from './Drawer.jsx'

const TYPES = [['percent', 'Percent off'], ['flat', 'Flat amount off'], ['ship', 'Free delivery']]

export default function CouponDrawer({ coupon, onClose, onChanged }) {
  const closer = useRef(() => {})
  const [form, setForm] = useState({
    code: coupon?.code ?? '',
    type: coupon?.type ?? 'percent',
    value: coupon?.value ?? '',
    min: coupon?.min ?? 0,
    max: coupon?.max ?? '',
    desc: coupon?.desc ?? '',
    active: coupon?.active ?? true,
    firstOrderOnly: coupon?.firstOrderOnly ?? false,
  })
  const [busy, setBusy] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))

  async function run(job, done) {
    setBusy(true)
    try {
      await job()
      toast(done)
      onChanged()
      closer.current()
    } catch (err) {
      fail(err.message)
      setBusy(false)
    }
  }

  function save() {
    const body = {
      type: form.type,
      value: form.type === 'ship' ? 0 : Number(form.value),
      min: Number(form.min || 0),
      max: form.type === 'percent' && form.max !== '' ? Number(form.max) : null,
      desc: form.desc,
      active: form.active,
      firstOrderOnly: form.firstOrderOnly,
    }
    if (!coupon && !form.code.trim()) return fail('Enter a code')
    run(
      () => (coupon ? api(`/coupons/${coupon.code}`, { method: 'PUT', body }) : api('/coupons', { method: 'POST', body: { ...body, code: form.code } })),
      'Coupon saved',
    )
  }

  return (
    <>
      <Drawer
        title={coupon ? `Edit ${coupon.code}` : 'Add coupon'}
        subtitle={coupon ? `Used ${coupon.used ?? 0} time${coupon.used === 1 ? '' : 's'}` : 'Shoppers type the code at checkout.'}
        onSubmit={save}
        onClose={onClose}
        footer={(close, formId) => {
          closer.current = close
          return (
            <>
              {coupon && <button type="button" className="btn danger-text" onClick={() => setConfirming(true)} disabled={busy}>Delete</button>}
              <span className="sp" />
              <button type="button" className="btn" onClick={close}>Cancel</button>
              <button type="submit" form={formId} className="btn primary" disabled={busy}>Save coupon</button>
            </>
          )
        }}
      >
        <label className="field">
          <span>Code</span>
          <input value={form.code} onChange={set('code')} disabled={!!coupon} placeholder="WELCOME10" style={{ textTransform: 'uppercase' }} />
          <small>{coupon ? 'A code cannot be renamed. Add a new one instead.' : 'Letters and numbers only, 3 to 20 characters.'}</small>
        </label>
        <label className="field">
          <span>What it does</span>
          <select value={form.type} onChange={set('type')}>
            {TYPES.map(([key, name]) => <option key={key} value={key}>{name}</option>)}
          </select>
        </label>
        {form.type !== 'ship' && (
          <label className="field">
            <span>{form.type === 'percent' ? 'Percent off (1 to 90)' : 'Amount off (₹)'}</span>
            <input type="number" min="1" value={form.value} onChange={set('value')} />
          </label>
        )}
        {form.type === 'percent' && (
          <label className="field">
            <span>Most it can take off (₹)</span>
            <input type="number" min="1" value={form.max} onChange={set('max')} placeholder="No limit" />
          </label>
        )}
        <label className="field">
          <span>Minimum order (₹)</span>
          <input type="number" min="0" value={form.min} onChange={set('min')} />
        </label>
        <label className="field">
          <span>Description shoppers see</span>
          <input value={form.desc} onChange={set('desc')} maxLength={120} placeholder="10% off on your first order above ₹299" />
        </label>
        <label className="row"><input type="checkbox" className="sw" checked={form.firstOrderOnly} onChange={set('firstOrderOnly')} /> <span className="b">First order only</span></label>
        <label className="row"><input type="checkbox" className="sw" checked={form.active} onChange={set('active')} /> <span className="b">Live on the website</span></label>
      </Drawer>
      {confirming && (
        <ConfirmDialog
          title={`Delete ${coupon.code}?`}
          message="Shoppers can no longer use it. Orders that already used it keep their discount."
          confirmLabel="Delete coupon"
          onConfirm={() => { setConfirming(false); run(() => api(`/coupons/${coupon.code}`, { method: 'DELETE' }), 'Coupon deleted') }}
          onCancel={() => setConfirming(false)}
        />
      )}
    </>
  )
}
