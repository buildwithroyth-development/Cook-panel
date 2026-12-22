import { useRef, useState } from 'react'
import ConfirmDialog from './ConfirmDialog.jsx'
import Drawer from './Drawer.jsx'
import Icon from './Icon.jsx'
import PhotoField, { usePhoto } from './PhotoField.jsx'
import { Switch } from './ui.jsx'
import { api } from '../lib/api.js'
import { fail, toast } from '../lib/toast.js'

const NEW_CATEGORY = '__new'

let nextKey = 0
const sizeRow = (s = {}) => ({
  key: nextKey++,
  w: s.w ?? '',
  price: s.price ?? '',
  mrp: s.mrp ?? '',
  stock: s.stock ?? '',
  batch: s.batch ?? '',
  expiry: s.expiry ?? '',
})

const toForm = (product, categories, defaultCategory) => ({
  name: product?.name ?? '',
  categoryId: product?.categoryId ?? defaultCategory ?? categories[0]?.id ?? NEW_CATEGORY,
  shelfLife: product?.shelfLife ?? '6 months',
  description: product?.description ?? '',
  ingredients: product?.ingredients ?? '',
  visible: product?.visible ?? true,
  offer: { pct: 0, tag: '', start: '', end: '', ...product?.offer },
  sizes: product ? product.sizes.map(sizeRow) : [sizeRow({ w: '200 g' })],
})

// Number inputs hold text; the API wants numbers.
const toBody = (form) => ({
  ...form,
  offer: { ...form.offer, pct: Number(form.offer.pct || 0) },
  sizes: form.sizes.map(({ key, ...s }) => ({
    ...s,
    price: Number(s.price),
    // An old printed price that is now below the selling price would be refused by the API, so drop it.
    mrp: s.mrp === '' || Number(s.mrp) < Number(s.price) ? null : Number(s.mrp),
    stock: Number(s.stock || 0),
  })),
})

function Field({ label, hint, full, children }) {
  return (
    <label className={full ? 'field full' : 'field'}>
      <span>{label}</span>
      {children}
      {hint && <small>{hint}</small>}
    </label>
  )
}

export default function ProductDrawer({ product, categories, defaultCategory, onCategory, onClose, onChanged }) {
  const closer = useRef(null)
  const [form, setForm] = useState(() => toForm(product, categories, defaultCategory))
  const [newCategory, setNewCategory] = useState('')
  const [busy, setBusy] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const photo = usePhoto(product?.image ?? '')

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))
  const setOffer = (key) => (e) => setForm((f) => ({ ...f, offer: { ...f.offer, [key]: e.target.value } }))
  const setSize = (key, field) => (e) =>
    setForm((f) => ({ ...f, sizes: f.sizes.map((s) => (s.key === key ? { ...s, [field]: e.target.value } : s)) }))

  async function run(task) {
    setBusy(true)
    try {
      await task()
    } catch (err) {
      fail(err.message)
    }
    setBusy(false)
  }

  const addCategory = () =>
    run(async () => {
      const created = await api('/categories', { method: 'POST', body: { name: newCategory } })
      onCategory(created)
      setForm((f) => ({ ...f, categoryId: created.id }))
      setNewCategory('')
    })

  const save = () => {
    if (busy) return
    if (form.categoryId === NEW_CATEGORY) return fail('Choose a category, or add the new one first')
    run(async () => {
      const image = await photo.upload()
      await api(product ? `/products/${product.id}` : '/products', { method: product ? 'PUT' : 'POST', body: toBody({ ...form, image }) })
      toast('Product saved')
      onChanged()
      closer.current()
    })
  }

  const remove = () => {
    setConfirming(false)
    run(async () => {
      await api(`/products/${product.id}`, { method: 'DELETE' })
      toast('Product deleted')
      onChanged()
      closer.current()
    })
  }

  return (
    <>
      <Drawer
        title={product ? 'Edit product' : 'Add product'}
        subtitle={product ? product.name : 'It is saved in your catalogue.'}
        onSubmit={save}
        onClose={onClose}
        footer={(close, formId) => {
          closer.current = close
          return (
            <>
              {product && (
                <button type="button" className="btn danger-text" onClick={() => setConfirming(true)} disabled={busy}>Delete</button>
              )}
              <span className="sp" />
              <button type="button" className="btn" onClick={close}>Cancel</button>
              <button type="submit" form={formId} className="btn primary" disabled={busy}>Save product</button>
            </>
          )
        }}
      >
        <section className="od-card">
          <h3>
            Basics
            <label className="row small b" style={{ gap: 8 }}>
              {form.visible ? 'Visible to shoppers' : 'Hidden from shoppers'}
              <Switch checked={form.visible} label="Show on the website" onChange={(visible) => setForm((f) => ({ ...f, visible }))} />
            </label>
          </h3>
          <div className="od-body">
            <PhotoField photo={photo} />
            <div className="form">
              <Field label="Product name" full>
                <input name="name" value={form.name} onChange={set('name')} />
              </Field>
              <Field label="Category">
                <select value={form.categoryId} onChange={set('categoryId')}>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                  <option value={NEW_CATEGORY}>+ New category…</option>
                </select>
              </Field>
              <Field label="Shelf life">
                <input value={form.shelfLife} onChange={set('shelfLife')} />
              </Field>
              {form.categoryId === NEW_CATEGORY && (
                <Field label="New category name" full>
                  <div className="row" style={{ flexWrap: 'nowrap' }}>
                    <input
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key !== 'Enter') return
                        e.preventDefault()
                        if (newCategory.trim()) addCategory()
                      }}
                    />
                    <button type="button" className="btn" onClick={addCategory} disabled={busy || !newCategory.trim()}>Add</button>
                  </div>
                </Field>
              )}
            </div>
          </div>
        </section>

        <section className="od-card">
          <h3>Pack sizes and prices <span className="faint">{form.sizes.length}</span></h3>
          <div className="scroll-x">
            <table className="mini sizes">
              <thead>
                <tr><th>Size</th><th>Price ₹</th>{Number(form.offer.pct) > 0 && <th>With offer</th>}<th>Stock</th><th /></tr>
              </thead>
              <tbody>
                {form.sizes.map((s) => (
                  <tr key={s.key}>
                    <td><input aria-label="Size" placeholder="500 g" value={s.w} onChange={setSize(s.key, 'w')} /></td>
                    <td><input aria-label="Price" type="number" min="1" value={s.price} onChange={setSize(s.key, 'price')} /></td>
                    {Number(form.offer.pct) > 0 && <td className="num muted">{s.price ? `₹${Math.round(Number(s.price) * (1 - Number(form.offer.pct) / 100))}` : '—'}</td>}
                    <td><input aria-label="Stock" type="number" min="0" value={s.stock} onChange={setSize(s.key, 'stock')} /></td>
                    <td className="r">
                      <button
                        type="button"
                        className="btn sm icon quiet"
                        aria-label="Remove size"
                        disabled={form.sizes.length === 1}
                        onClick={() => setForm((f) => ({ ...f, sizes: f.sizes.filter((x) => x.key !== s.key) }))}
                      >
                        <Icon name="x" size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="od-foot">
            <button type="button" className="btn sm" onClick={() => setForm((f) => ({ ...f, sizes: [...f.sizes, sizeRow()] }))}>
              <Icon name="plus" size={14} />
              Add size
            </button>
            <small className="faint">One price for each size. A sale goes in the offer below.</small>
          </div>
        </section>

        <section className="od-card">
          <h3>Description and ingredients</h3>
          <div className="od-body">
            <Field label="Description" full>
              <textarea rows="3" value={form.description} onChange={set('description')} />
            </Field>
            <Field label="Ingredients" full>
              <textarea rows="2" value={form.ingredients} onChange={set('ingredients')} />
            </Field>
          </div>
        </section>

        <section className="od-card">
          <h3>Offer on this product{Number(form.offer.pct) > 0 && <span className="tg green">{form.offer.pct}% off</span>}</h3>
          <div className="od-body form">
            <Field label="Discount (%)" hint="Taken off the price. 0 means no offer.">
              <input type="number" min="0" max="90" value={form.offer.pct} onChange={setOffer('pct')} />
            </Field>
            <Field label="Label shoppers see">
              <input value={form.offer.tag} onChange={setOffer('tag')} placeholder="Diwali special" />
            </Field>
            <Field label="Starts">
              <input type="date" value={form.offer.start} onChange={setOffer('start')} />
            </Field>
            <Field label="Ends">
              <input type="date" value={form.offer.end} onChange={setOffer('end')} />
            </Field>
          </div>
        </section>
      </Drawer>
      {confirming && (
        <ConfirmDialog
          title="Delete this product?"
          message={`“${product.name}” will be removed for good. This cannot be undone.`}
          confirmLabel="Delete product"
          onConfirm={remove}
          onCancel={() => setConfirming(false)}
        />
      )}
    </>
  )
}
