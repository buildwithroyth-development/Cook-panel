import { useState } from 'react'
import ProductTable from '../components/ProductTable.jsx'
import Icon from '../components/Icon.jsx'
import { Head, Seg, Search, Empty } from '../components/ui.jsx'
import { useStore } from '../lib/store.js'
import { LOW } from '../lib/derived.js'
import { openDrawer } from '../lib/drawer.js'
import useParam from '../lib/useParam.js'

const isLow = p => p.sizes.some(z => z.stock <= LOW)

export default function Products() {
  const { state: { products, cats } } = useStore()
  const [tab, setTab] = useParam('tab', 'all')
  const [cat, setCat] = useState('')
  const [q, setQ] = useState('')
  const list = products.filter(p => (!cat || p.cat === cat) && (tab === 'all' || (tab === 'low' ? isLow(p) : !p.on)) && (p.name + p.cat).toLowerCase().includes(q.toLowerCase()))

  return (
    <>
      <Head title="Products" sub="Prices, photos, offers and visibility on the website.">
        <button type="button" className="btn" onClick={() => openDrawer('importCsv')}>Import CSV</button>
        <button type="button" className="btn primary" onClick={() => openDrawer('product', { id: 'new' })}><Icon n="plus" />Add product</button>
      </Head>
      <div className="bar">
        <Seg value={tab} onChange={setTab} items={[['all', 'All', products.length], ['low', 'Low stock', products.filter(isLow).length], ['hidden', 'Hidden', products.filter(p => !p.on).length]]} />
        <span className="sp" />
        <select value={cat} onChange={e => setCat(e.target.value)} aria-label="Category" style={{ width: 'auto' }}>
          <option value="">All categories</option>
          {cats.map(c => <option key={c.name}>{c.name}</option>)}
        </select>
        <Search value={q} onChange={setQ} placeholder="Search products" />
      </div>
      <section className="card">{list.length ? <ProductTable products={list} cats={cats} /> : <Empty title="No products found">Try another search or tab.</Empty>}</section>
    </>
  )
}
