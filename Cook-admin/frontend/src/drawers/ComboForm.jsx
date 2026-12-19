import { useState } from 'react'
import Frame, { Actions } from './Frame.jsx'
import { Field, Hold } from '../components/ui.jsx'
import { useStore, update } from '../lib/store.js'
import { inr, sum } from '../lib/format.js'
import { closeDrawer } from '../lib/drawer.js'
import { toast, fail } from '../lib/toast.js'

export default function ComboForm({ i }) {
  const { state } = useStore(), isNew = i === 'new', old = isNew ? { name: '', price: '', items: [] } : state.combos[i]
  const [name, setName] = useState(old.name), [price, setPrice] = useState(old.price), [items, setItems] = useState(old.items)
  const toggle = id => setItems(x => (x.includes(id) ? x.filter(y => y !== id) : [...x, id]))
  const save = () => {
    const d = { name: name.trim(), price: +price, items }
    if (!d.name || !(d.price > 0) || d.items.length < 2) return fail('Enter a name, a price and at least two products')
    const full = sum(d.items, id => state.products.find(p => p.id === id)?.sizes[0].price || 0)
    if (d.price >= full) return fail('The combo price must be lower than buying the products separately')
    update(s => { if (isNew) s.combos.push({ ...d, on: true }); else Object.assign(s.combos[i], d) })
    closeDrawer()
    toast('Combo saved')
  }
  const remove = () => { update(s => { s.combos.splice(i, 1) }); closeDrawer(); toast('Combo deleted') }
  return (
    <Frame title={isNew ? 'New combo' : 'Edit combo'} sub="A set of products sold together at one price." onSubmit={save}
      footer={<>{!isNew && <Hold label="Hold to delete" onDone={remove} />}<Actions label="Save" /></>}>
      <Field label="Name"><input value={name} onChange={e => setName(e.target.value)} /></Field>
      <Field label="Combo price (₹)"><input type="number" min="1" value={price} onChange={e => setPrice(e.target.value)} /></Field>
      <div>
        <h2>Products in this combo</h2>
        {state.products.map(p => (
          <label key={p.id} className="row" style={{ padding: '6px 0' }}>
            <input type="checkbox" checked={items.includes(p.id)} onChange={() => toggle(p.id)} /> {p.name} <span className="faint small">{inr(p.sizes[0].price)}</span>
          </label>
        ))}
      </div>
    </Frame>
  )
}
