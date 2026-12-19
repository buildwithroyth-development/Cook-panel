import { useState } from 'react'
import { Head, Seg, Search, Empty, Thumb, StockPill } from '../components/ui.jsx'
import { useStore, view, editDraft } from '../lib/store.js'
import { packs, lowPacks, LOW } from '../lib/derived.js'
import useParam from '../lib/useParam.js'

export default function Inventory() {
  const snap = useStore(), { products } = view(snap)
  const [tab, setTab] = useParam('tab', 'all')
  const [q, setQ] = useState('')
  const all = packs(products)
  const list = all.filter(({ p, z }) => (tab === 'all' || (tab === 'low' ? z.stock <= LOW : z.stock === 0)) && p.name.toLowerCase().includes(q.toLowerCase()))
  const set = (pi, i, key, value) => editDraft(d => { d.products[pi].sizes[i][key] = value })

  return (
    <>
      <Head title="Inventory" sub="One row for each pack size. Type the new count, then save." />
      <div className="bar">
        <Seg value={tab} onChange={setTab} items={[['all', 'All', all.length], ['low', 'Low', lowPacks(products).length], ['out', 'Out', all.filter(x => !x.z.stock).length]]} />
        <span className="sp" />
        <Search value={q} onChange={setQ} placeholder="Search products" />
      </div>
      <section className="card">
        {list.length ? (
          <table className="stackable">
            <thead><tr><th>Product</th><th style={{ width: 120 }}>In stock</th><th style={{ width: 150 }}>Batch no.</th><th style={{ width: 170 }}>Expiry</th></tr></thead>
            <tbody>
              {list.map(({ p, z, i, pi }) => (
                <tr key={p.id + '|' + i}>
                  <td><div className="prod"><Thumb src={p.img} /><div><div className="b">{p.name}</div><div className="small faint">{z.w}</div>{z.stock <= LOW && <StockPill n={z.stock} />}</div></div></td>
                  <td><input type="number" min="0" className="num" style={{ width: 90 }} value={z.stock} aria-label={`Stock of ${p.name} ${z.w}`}
                    onChange={e => set(pi, i, 'stock', Math.max(0, Math.floor(+e.target.value || 0)))} /></td>
                  <td><input value={z.batch} aria-label="Batch" onChange={e => set(pi, i, 'batch', e.target.value)} /></td>
                  <td><input type="date" value={z.expiry} aria-label="Expiry" onChange={e => set(pi, i, 'expiry', e.target.value)} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <Empty title="Nothing here">No packs match.</Empty>}
      </section>
    </>
  )
}
