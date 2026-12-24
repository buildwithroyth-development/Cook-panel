import { useRef, useState } from 'react'
import { api } from '../lib/api.js'
import { inr } from '../lib/products.js'
import { fail, toast } from '../lib/toast.js'
import ConfirmDialog from './ConfirmDialog.jsx'
import Drawer from './Drawer.jsx'

export default function ComboDrawer({ combo, products, onClose, onChanged }) {
  const closer = useRef(() => {})
  const [form, setForm] = useState({
    name: combo?.name ?? '',
    desc: combo?.desc ?? '',
    price: combo?.price ?? '',
    items: combo?.items ?? [],
    active: combo?.active !== false,
  })
  const [query, setQuery] = useState('')
  const [busy, setBusy] = useState(false)
  const [confirming, setConfirming] = useState(false)

  const byId = new Map(products.map((p) => [p.id, p]))
  const usual = form.items.reduce((total, id) => total + (byId.get(id)?.sizes[0]?.price ?? 0), 0)
  const toggle = (id) => setForm((f) => ({ ...f, items: f.items.includes(id) ? f.items.filter((x) => x !== id) : [...f.items, id] }))
  const shown = products.filter((p) => p.name.toLowerCase().includes(query.trim().toLowerCase()))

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
    if (!form.name.trim()) return fail('Enter a name')
    if (form.items.length < 2) return fail('Choose at least 2 products')
    if (!Number(form.price)) return fail('Enter the combo price')
    if (usual && Number(form.price) >= usual) return fail(`The combo price must be less than ${inr(usual)}, or shoppers save nothing`)
    const body = { name: form.name, desc: form.desc, price: Number(form.price), items: form.items, active: form.active }
    run(() => api(combo ? `/combos/${combo.id}` : '/combos', { method: combo ? 'PUT' : 'POST', body }), 'Combo saved')
  }

  return (
    <>
      <Drawer
        title={combo ? 'Edit combo' : 'Add combo'}
        subtitle="A bundle shown on the Offers page."
        onSubmit={save}
        onClose={onClose}
        footer={(close, formId) => {
          closer.current = close
          return (
            <>
              {combo && <button type="button" className="btn danger-text" onClick={() => setConfirming(true)} disabled={busy}>Delete</button>}
              <span className="sp" />
              <button type="button" className="btn" onClick={close}>Cancel</button>
              <button type="submit" form={formId} className="btn primary" disabled={busy}>Save combo</button>
            </>
          )
        }}
      >
        <label className="field"><span>Name</span><input value={form.name} maxLength={60} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
        <label className="field"><span>Short description</span><input value={form.desc} maxLength={160} onChange={(e) => setForm({ ...form, desc: e.target.value })} /></label>
        <div className="field">
          <span>Products in this combo ({form.items.length} chosen)</span>
          <input aria-label="Search products" placeholder="Search products" value={query} onChange={(e) => setQuery(e.target.value)} />
          <div style={{ maxHeight: 220, overflow: 'auto', marginTop: 8, border: '1px solid var(--line)', borderRadius: 9 }}>
            {shown.length === 0 && <div className="empty small">No products match.</div>}
            {shown.map((p) => (
              <label key={p.id} className="row" style={{ padding: '7px 10px', borderBottom: '1px solid var(--line)' }}>
                <input type="checkbox" checked={form.items.includes(p.id)} onChange={() => toggle(p.id)} />
                <span style={{ flex: 1 }}>{p.name}</span>
                <span className="small faint num">{inr(p.sizes[0]?.price ?? 0)}</span>
              </label>
            ))}
          </div>
        </div>
        <label className="field">
          <span>Combo price (₹)</span>
          <input type="number" min="1" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
          <small>{usual ? `Bought one by one these cost ${inr(usual)}.` : 'Choose products to see their usual total.'}</small>
        </label>
        <label className="row"><input type="checkbox" className="sw" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} /> <span className="b">Live on the website</span></label>
        <p className="small faint">The website only shows a combo while all its products are on sale. A shopper who has all these products (standard packs) in the cart gets the combo price automatically.</p>
      </Drawer>
      {confirming && (
        <ConfirmDialog title="Delete this combo?" message={`“${combo.name}” is removed from the Offers page. The products stay.`} confirmLabel="Delete combo" onConfirm={() => { setConfirming(false); run(() => api(`/combos/${combo.id}`, { method: 'DELETE' }), 'Combo deleted') }} onCancel={() => setConfirming(false)} />
      )}
    </>
  )
}
