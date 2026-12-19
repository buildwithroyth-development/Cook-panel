import { useState } from 'react'
import Frame, { Actions } from './Frame.jsx'
import PhotoField from './PhotoField.jsx'
import Icon from '../components/Icon.jsx'
import { Field } from '../components/ui.jsx'
import { useStore, update, hasDraft, editDraft } from '../lib/store.js'
import { nextProductId } from '../lib/derived.js'
import { closeDrawer } from '../lib/drawer.js'
import { toast, fail } from '../lib/toast.js'

const BLANK = { name: '', img: '', shelf: '6 months', desc: '', ingredients: '', offer: { pct: 0, tag: '', start: '', end: '' }, sizes: [{ w: '200 g', price: '', mrp: '', stock: 0 }] }

export default function ProductForm({ id, cat }) {
  const { state } = useStore(), isNew = id === 'new'
  const old = isNew ? null : state.products.find(p => p.id === id)
  const [p, setP] = useState(() => structuredClone(old || { ...BLANK, cat: cat || state.cats[0]?.name }))
  const set = (k, v) => setP(x => ({ ...x, [k]: v }))
  const setOffer = (k, v) => setP(x => ({ ...x, offer: { ...x.offer, [k]: v } }))
  const setSize = (i, k, v) => setP(x => ({ ...x, sizes: x.sizes.map((z, j) => (j === i ? { ...z, [k]: v } : z)) }))

  const save = () => {
    const sizes = p.sizes.map(z => ({ batch: '', expiry: '', ...z, w: String(z.w).trim(), price: +z.price, mrp: +z.mrp || null, stock: Math.max(0, Math.floor(+z.stock || 0)) }))
    const offer = { ...p.offer, pct: Math.min(90, Math.max(0, +p.offer.pct || 0)), tag: p.offer.tag.trim() }
    const name = p.name.trim()
    if (!name || !sizes.length || sizes.some(z => !z.w || !(z.price > 0))) return fail('Enter a name, and a size and price for each pack')
    if (sizes.some(z => z.mrp && z.mrp < z.price)) return fail('MRP cannot be lower than the selling price')
    if (new Set(sizes.map(z => z.w.toLowerCase())).size < sizes.length) return fail('Two packs have the same size')
    if (offer.start && offer.end && offer.end < offer.start) return fail('The offer ends before it starts')
    const d = { ...p, name, shelf: p.shelf.trim(), desc: p.desc.trim(), ingredients: p.ingredients.trim(), offer, sizes }
    /* apply to saved data, and to unsaved inventory edits if there are any */
    const apply = products => {
      const i = products.findIndex(x => x.id === id)
      if (i > -1) products[i] = { ...products[i], ...d }
      else products.push({ ...d, id: nextProductId(products), on: true })
    }
    update(s => apply(s.products))
    if (hasDraft()) editDraft(dr => apply(dr.products))
    closeDrawer()
    toast('Product saved')
  }

  return (
    <Frame title={isNew ? 'Add product' : 'Edit product'} sub={isNew ? 'It appears on the website once saved.' : old?.name} onSubmit={save} footer={<Actions label="Save product" />}>
      <PhotoField src={p.img} onChange={v => set('img', v)} />
      <div className="form">
        <Field label="Product name" className="full"><input value={p.name} onChange={e => set('name', e.target.value)} /></Field>
        <Field label="Category"><select value={p.cat} onChange={e => set('cat', e.target.value)}>{state.cats.map(c => <option key={c.name}>{c.name}</option>)}</select></Field>
        <Field label="Shelf life"><input value={p.shelf} onChange={e => set('shelf', e.target.value)} /></Field>
        <div className="full packs">
          <h2>Pack sizes</h2>
          <p className="small faint" style={{ marginBottom: 8 }}>Selling price is what the customer pays. MRP is the price printed on the pack, shown crossed out.</p>
          <div className="size small b faint"><span>Size</span><span>Selling price ₹</span><span>MRP on pack ₹</span><span>Stock</span></div>
          {p.sizes.map((z, i) => (
            <div className="size" key={i}>
              <input value={z.w} aria-label="Size" placeholder="500 g" onChange={e => setSize(i, 'w', e.target.value)} />
              <input type="number" min="1" value={z.price} aria-label="Selling price" onChange={e => setSize(i, 'price', e.target.value)} />
              <input type="number" min="0" value={z.mrp ?? ''} aria-label="MRP" onChange={e => setSize(i, 'mrp', e.target.value)} />
              <input type="number" min="0" value={z.stock} aria-label="Stock" onChange={e => setSize(i, 'stock', e.target.value)} />
              <button type="button" className="btn sm icon quiet" aria-label="Remove size" onClick={() => set('sizes', p.sizes.filter((_, j) => j !== i))}><Icon n="x" s={14} /></button>
            </div>
          ))}
          <button type="button" className="btn sm" onClick={() => set('sizes', [...p.sizes, { w: '', price: '', mrp: '', stock: 0 }])}><Icon n="plus" s={14} />Add size</button>
        </div>
        <Field label="Description" className="full"><textarea rows={3} value={p.desc} onChange={e => set('desc', e.target.value)} /></Field>
        <Field label="Ingredients" className="full"><textarea rows={2} value={p.ingredients} onChange={e => set('ingredients', e.target.value)} /></Field>
        <h2 className="full">Offer on this product</h2>
        <Field label="Discount (%)" hint="Taken off the selling price. 0 means no offer."><input type="number" min="0" max="90" value={p.offer.pct} onChange={e => setOffer('pct', e.target.value)} /></Field>
        <Field label="Label shoppers see"><input value={p.offer.tag} placeholder="Diwali special" onChange={e => setOffer('tag', e.target.value)} /></Field>
        <Field label="Starts"><input type="date" value={p.offer.start} onChange={e => setOffer('start', e.target.value)} /></Field>
        <Field label="Ends"><input type="date" value={p.offer.end} onChange={e => setOffer('end', e.target.value)} /></Field>
      </div>
    </Frame>
  )
}
