import { useState } from 'react'
import Frame, { Actions } from './Frame.jsx'
import { Field } from '../components/ui.jsx'
import { update } from '../lib/store.js'
import { nextProductId } from '../lib/derived.js'
import { closeDrawer } from '../lib/drawer.js'
import { toast, fail } from '../lib/toast.js'

export default function ImportCsv() {
  const [file, setFile] = useState(null)
  const run = async () => {
    if (!file) return fail('Choose a CSV file')
    const rows = (await file.text()).split(/\r?\n/).slice(1).map(l => l.split(',').map(c => c.trim().replace(/^"|"$/g, ''))).filter(r => r.some(Boolean))
    let added = 0, skipped = 0
    update(s => rows.forEach(([name, cat, w, price, stock]) => {
      const c = s.cats.find(x => x.name.toLowerCase() === cat?.toLowerCase())
      if (!name || !c || !w || !(+price > 0)) { skipped++; return }
      s.products.push({ id: nextProductId(s.products), name, cat: c.name, img: '', on: false, shelf: '', desc: '', ingredients: '', offer: { pct: 0, tag: '', start: '', end: '' },
        sizes: [{ w, price: +price, mrp: null, stock: Math.max(0, +stock || 0), batch: '', expiry: '' }] })
      added++
    }))
    closeDrawer()
    toast(`${added} added as hidden, ${skipped} skipped`)
  }
  return (
    <Frame title="Import products" sub="A CSV file with these columns: name, category, size, price, stock" onSubmit={run} footer={<Actions label="Import" />}>
      <Field label="CSV file"><input type="file" accept=".csv" onChange={e => setFile(e.target.files[0] || null)} /></Field>
      <p className="small muted">The category must already exist. Rows with a missing value are skipped.</p>
    </Frame>
  )
}
