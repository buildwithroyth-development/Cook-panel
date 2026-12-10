import { useEffect, useRef, useState } from 'react'
import { api } from '../lib/api.js'
import { shrinkPhoto } from '../lib/photo.js'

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

const toForm = (product, categories) => ({
  name: product?.name ?? '',
  categoryId: product?.categoryId ?? categories[0]?.id ?? '',
  image: product?.image ?? '',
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
    mrp: s.mrp === '' ? null : Number(s.mrp),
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

export default function ProductDrawer({ product, categories, onCategory, onClose, onDone }) {
  const dialog = useRef(null)
  const [form, setForm] = useState(() => toForm(product, categories))
  const [newCategory, setNewCategory] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [photo, setPhoto] = useState(null) // a newly chosen photo, uploaded on save
  const [preview, setPreview] = useState('')
  const fileInput = useRef(null)

  useEffect(() => {
    if (!photo) return setPreview('')
    const url = URL.createObjectURL(photo)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [photo])

  const choosePhoto = (e) => {
    const file = e.target.files[0]
    if (!file) return
    run(async () => setPhoto(await shrinkPhoto(file)))
  }

  const removePhoto = () => {
    setPhoto(null)
    setForm((f) => ({ ...f, image: '' }))
    fileInput.current.value = ''
  }

  useEffect(() => {
    if (!dialog.current.open) dialog.current.showModal()
  }, [])

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))
  const setOffer = (key) => (e) => setForm((f) => ({ ...f, offer: { ...f.offer, [key]: e.target.value } }))
  const setSize = (key, field) => (e) =>
    setForm((f) => ({ ...f, sizes: f.sizes.map((s) => (s.key === key ? { ...s, [field]: e.target.value } : s)) }))

  async function run(task) {
    setBusy(true)
    setError('')
    try {
      await task()
    } catch (err) {
      setError(err.message)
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

  function save(e) {
    e.preventDefault()
    run(async () => {
      let { image } = form
      if (photo) {
        image = (await api('/images', { method: 'POST', body: photo, type: photo.type })).url
        // Remember it, so saving again after an error does not upload twice.
        setForm((f) => ({ ...f, image }))
        setPhoto(null)
      }
      await api(product ? `/products/${product.id}` : '/products', { method: product ? 'PUT' : 'POST', body: toBody({ ...form, image }) })
      onDone()
    })
  }

  function remove() {
    if (!window.confirm(`Delete “${product.name}”? This cannot be undone.`)) return
    run(async () => {
      await api(`/products/${product.id}`, { method: 'DELETE' })
      onDone()
    })
  }

  return (
    <dialog ref={dialog} className="drawer" onClose={onClose} aria-labelledby="drawer-title">
      <form onSubmit={save}>
        <header>
          <h2 id="drawer-title">{product ? 'Edit product' : 'Add product'}</h2>
          <button type="button" className="btn sm" onClick={onClose}>Close</button>
        </header>

        <div className="body form">
          <div className="full photo">
            {preview || form.image ? <img className="thumb" src={preview || form.image} alt="Product photo" /> : <span className="thumb" />}
            <label className="field">
              <span>Photo</span>
              <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" onChange={choosePhoto} />
              <small>JPG or PNG, resized automatically.</small>
            </label>
            {(preview || form.image) && <button type="button" className="btn sm" onClick={removePhoto}>Remove</button>}
          </div>
          <Field label="Product name" full>
            <input value={form.name} onChange={set('name')} required />
          </Field>
          <Field label="Category">
            <select value={form.categoryId} onChange={set('categoryId')} required>
              <option value="" disabled>Choose a category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </Field>
          <Field label="Or add a new category">
            <div className="row">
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
          <Field label="Shelf life" full>
            <input value={form.shelfLife} onChange={set('shelfLife')} />
          </Field>

          <div className="full">
            <h3>Pack sizes</h3>
            <p className="faint">Selling price is what the customer pays. MRP is the price printed on the pack.</p>
            <div className="size faint">
              <span>Size</span>
              <span>Price ₹</span>
              <span>MRP ₹</span>
              <span>Stock</span>
            </div>
            {form.sizes.map((s) => (
              <div className="size" key={s.key}>
                <input aria-label="Size" placeholder="500 g" value={s.w} onChange={setSize(s.key, 'w')} required />
                <input aria-label="Selling price" type="number" min="0.01" step="any" value={s.price} onChange={setSize(s.key, 'price')} required />
                <input aria-label="MRP" type="number" min="0.01" step="any" value={s.mrp} onChange={setSize(s.key, 'mrp')} />
                <input aria-label="Stock" type="number" min="0" step="1" value={s.stock} onChange={setSize(s.key, 'stock')} />
                <button
                  type="button"
                  className="btn sm"
                  aria-label="Remove size"
                  disabled={form.sizes.length === 1}
                  onClick={() => setForm((f) => ({ ...f, sizes: f.sizes.filter((x) => x.key !== s.key) }))}
                >
                  ×
                </button>
              </div>
            ))}
            <button type="button" className="btn sm" onClick={() => setForm((f) => ({ ...f, sizes: [...f.sizes, sizeRow()] }))}>
              Add size
            </button>
          </div>

          <Field label="Description" full>
            <textarea rows="3" value={form.description} onChange={set('description')} />
          </Field>
          <Field label="Ingredients" full>
            <textarea rows="2" value={form.ingredients} onChange={set('ingredients')} />
          </Field>

          <h3 className="full">Offer on this product</h3>
          <Field label="Discount (%)" hint="0 means no offer.">
            <input type="number" min="0" max="90" step="1" value={form.offer.pct} onChange={setOffer('pct')} />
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

        <footer>
          {error && <p className="error full" role="alert">{error}</p>}
          {product && (
            <button type="button" className="btn danger" onClick={remove} disabled={busy}>Delete</button>
          )}
          <span className="sp" />
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn primary" disabled={busy}>Save product</button>
        </footer>
      </form>
    </dialog>
  )
}
