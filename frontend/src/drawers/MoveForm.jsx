import { useState } from 'react'
import Frame, { Actions } from './Frame.jsx'
import { Thumb } from '../components/ui.jsx'
import { useStore, update } from '../lib/store.js'
import { closeDrawer } from '../lib/drawer.js'
import { toast, fail } from '../lib/toast.js'

export default function MoveForm({ i }) {
  const { state } = useStore(), c = state.cats[i]
  const [q, setQ] = useState(''), [ids, setIds] = useState([])
  const list = state.products.filter(p => p.cat !== c.name)
  const toggle = id => setIds(x => (x.includes(id) ? x.filter(y => y !== id) : [...x, id]))
  const save = () => {
    if (!ids.length) return fail('Tick at least one product')
    update(s => s.products.forEach(p => { if (ids.includes(p.id)) p.cat = c.name }))
    closeDrawer()
    toast(ids.length + ' moved to ' + c.name)
  }
  return (
    <Frame title={'Add to ' + c.name} sub="A product sits in one category, so it moves out of its current one." onSubmit={save} footer={<Actions label="Move here" />}>
      <input placeholder="Search products" aria-label="Search products" value={q} onChange={e => setQ(e.target.value)} />
      <div>
        {list.filter(p => (p.name + p.cat).toLowerCase().includes(q.toLowerCase())).map(p => (
          <label key={p.id} className="row pick" style={{ padding: '7px 0' }}>
            <input type="checkbox" checked={ids.includes(p.id)} onChange={() => toggle(p.id)} />
            <Thumb src={p.img} size={32} /><span>{p.name}</span><span className="faint small">{p.cat}</span>
          </label>
        ))}
      </div>
    </Frame>
  )
}
