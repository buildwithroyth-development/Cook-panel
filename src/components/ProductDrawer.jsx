import { useEffect, useRef, useState } from 'react'
import ConfirmDialog from './ConfirmDialog.jsx'
import Drawer from './Drawer.jsx'
import Icon from './Icon.jsx'
import { api } from '../lib/api.js'
import { shrinkPhoto } from '../lib/photo.js'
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

const toForm = (product, categories) => ({
  name: product?.name ?? '',
  categoryId: product?.categoryId ?? categories[0]?.id ?? NEW_CATEGORY,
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

export default function ProductDrawer({ product, categories, onCategory, onClose, onChanged }) {
  const closer = useRef(null)
  const [form, setForm] = useState(() => toForm(product, categories))
  const [newCategory, setNewCategory] = useState('')
  const [busy, setBusy] = useState(false)
  const [confirming, setConfirming] = useState(false)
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
      let { image } = form
      if (photo) {
        image = (await api('/images', { method: 'POST', body: photo, type: photo.type })).url
        // Remember it, so saving again after an error does not upload twice.
        setForm((f) => ({ ...f, image }))
        setPhoto(null)
      }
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

  const source = preview || form.image

  return (
    <>
      <Drawer
        title={product ? 'Edit product' : 'Add product'}
        subtitle={product ? product.name : 'It appears on the website once saved.'}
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
        <div className="row photo">
          {source ? (
            <img className="thumb" src={source} alt="Product photo" style={{ width: 72, height: 72 }} />
          ) : (
            <span className="thumb" style={{ width: 72, height: 72 }} />
          )}
          <Field label="Photo" hint="JPG or PNG, resized automatically.">
            <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" onChange={choosePhoto} />
          </Field>
          {source && <button type="button" className="btn sm" onClick={removePhoto}>Remove</button>}
        </div>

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

          <div className="full">
            <h2>Pack sizes</h2>
            <p className="small faint" style={{ marginBottom: 8 }}>
              Selling price is what the customer pays. MRP is the price printed on the pack, shown crossed out.
            </p>
            <div className="size small b faint">
              <span>Size</span>
              <span>Selling price ₹</span>
              <span>MRP on pack ₹</span>
              <span>Stock</span>
            </div>
            {form.sizes.map((s) => (
              <div className="size" key={s.key}>
                <input aria-label="Size" placeholder="500 g" value={s.w} onChange={setSize(s.key, 'w')} />
                <input aria-label="Selling price" type="number" min="1" value={s.price} onChange={setSize(s.key, 'price')} />
                <input aria-label="MRP" type="number" min="0" value={s.mrp} onChange={setSize(s.key, 'mrp')} />
                <input aria-label="Stock" type="number" min="0" value={s.stock} onChange={setSize(s.key, 'stock')} />
                <button
                  type="button"
                  className="btn sm icon quiet"
                  aria-label="Remove size"
                  disabled={form.sizes.length === 1}
                  onClick={() => setForm((f) => ({ ...f, sizes: f.sizes.filter((x) => x.key !== s.key) }))}
                >
                  <Icon name="x" size={14} />
                </button>
              </div>
            ))}
            <button type="button" className="btn sm" onClick={() => setForm((f) => ({ ...f, sizes: [...f.sizes, sizeRow()] }))}>
              <Icon name="plus" size={14} />
              Add size
            </button>
          </div>

          <Field label="Description" full>
            <textarea rows="3" value={form.description} onChange={set('description')} />
          </Field>
          <Field label="Ingredients" full>
            <textarea rows="2" value={form.ingredients} onChange={set('ingredients')} />
          </Field>

          <h2 className="full">Offer on this product</h2>
          <Field label="Discount (%)" hint="Taken off the selling price. 0 means no offer.">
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
