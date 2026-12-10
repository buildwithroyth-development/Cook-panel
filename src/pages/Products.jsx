import { useEffect, useState } from 'react'
import ImportDrawer from '../components/ImportDrawer.jsx'
import PageHeader from '../components/PageHeader.jsx'
import ProductDrawer from '../components/ProductDrawer.jsx'
import { api } from '../lib/api.js'
import { LOW_STOCK, inr, isLow, offerLive, sellPrice } from '../lib/products.js'

const TABS = [
  ['all', 'All', () => true],
  ['low', 'Low stock', isLow],
  ['offer', 'On offer', (p) => offerLive(p.offer)],
  ['hidden', 'Hidden', (p) => !p.visible],
]

function Stock({ sizes }) {
  const lowest = Math.min(...sizes.map((s) => s.stock))
  const count = lowest <= LOW_STOCK ? lowest : sizes.reduce((sum, s) => sum + s.stock, 0)
  if (count === 0) return <span className="pill red">Out of stock</span>
  if (count <= LOW_STOCK) return <span className="pill amber">{count} left</span>
  return <span className="pill green">{count} in stock</span>
}

export default function Products({ label, hint }) {
  const [products, setProducts] = useState(null)
  const [categories, setCategories] = useState([])
  const [error, setError] = useState('')
  const [tab, setTab] = useState('all')
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [editing, setEditing] = useState(null) // a product, 'new', or null
  const [importing, setImporting] = useState(false)

  async function load() {
    setError('')
    try {
      const [list, cats] = await Promise.all([api('/products'), api('/categories')])
      setProducts(list)
      setCategories(cats)
    } catch (err) {
      setError(err.message)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const replace = (product) => setProducts((list) => list.map((p) => (p.id === product.id ? product : p)))

  async function toggle(product) {
    const visible = !product.visible
    setError('')
    replace({ ...product, visible })
    try {
      replace(await api(`/products/${product.id}/visibility`, { method: 'PATCH', body: { visible } }))
    } catch (err) {
      replace(product)
      setError(err.message)
    }
  }

  const categoryName = (id) => categories.find((c) => c.id === id)?.name ?? '—'
  const match = TABS.find(([key]) => key === tab)[2]
  const shown = (products ?? []).filter(
    (p) =>
      match(p) &&
      (!category || p.categoryId === category) &&
      `${p.name} ${categoryName(p.categoryId)}`.toLowerCase().includes(query.trim().toLowerCase()),
  )

  return (
    <>
      <PageHeader
        title={label}
        hint={hint}
        actions={
          <div className="row">
            <button type="button" className="btn" onClick={() => setImporting(true)} disabled={!products}>
              Import CSV
            </button>
            <button type="button" className="btn primary" onClick={() => setEditing('new')} disabled={!products}>
              Add product
            </button>
          </div>
        }
      />

      {error && (
        <div className="alert" role="alert">
          {error}
          <button type="button" className="btn sm" onClick={load}>Try again</button>
        </div>
      )}

      {!products ? (
        !error && <section className="card empty">Loading products…</section>
      ) : (
        <>
          <div className="bar">
            {TABS.map(([key, name, test]) => (
              <button key={key} type="button" className="btn sm tab" aria-pressed={tab === key} onClick={() => setTab(key)}>
                {name} {products.filter(test).length}
              </button>
            ))}
          </div>
          <div className="bar">
            <input className="search" type="search" aria-label="Search products" placeholder="Search products" value={query} onChange={(e) => setQuery(e.target.value)} />
            <span className="sp" />
            <select className="auto" aria-label="Category" value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="">All categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          {shown.length === 0 ? (
            <section className="card empty">
              {products.length ? 'No products found. Try another search or tab.' : 'No products yet. Add your first one.'}
            </section>
          ) : (
            <section className="card scroll">
              <table>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Price</th>
                    <th>Category</th>
                    <th>Stock</th>
                    <th className="r">On website</th>
                  </tr>
                </thead>
                <tbody>
                  {shown.map((p) => {
                    const first = p.sizes[0]
                    const now = sellPrice(p, first)
                    const was = now < first.price ? (first.mrp ?? first.price) : first.mrp
                    return (
                      <tr key={p.id}>
                        <td>
                          <div className="prod">
                            {p.image ? <img className="thumb" src={p.image} alt="" /> : <span className="thumb" />}
                            <div>
                              <button type="button" className="name-link" onClick={() => setEditing(p)}>{p.name}</button>
                              <div className="faint">{p.sizes.map((s) => s.w).join(' · ')}</div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className="money">{inr(now)}</span> {was > now && <s className="faint">{inr(was)}</s>}
                          {offerLive(p.offer) && <div><span className="pill green">{p.offer.pct}% off</span></div>}
                        </td>
                        <td>{categoryName(p.categoryId)}</td>
                        <td><Stock sizes={p.sizes} /></td>
                        <td className="r">
                          <input type="checkbox" className="sw" role="switch" aria-label={`Show ${p.name} on website`} checked={p.visible} onChange={() => toggle(p)} />
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </section>
          )}
        </>
      )}

      {importing && (
        <ImportDrawer
          onClose={() => setImporting(false)}
          onDone={() => {
            setImporting(false)
            load()
          }}
        />
      )}

      {editing && (
        <ProductDrawer
          product={editing === 'new' ? null : editing}
          categories={categories}
          onCategory={(c) => setCategories((list) => [...list, c].sort((a, b) => a.name.localeCompare(b.name)))}
          onClose={() => setEditing(null)}
          onDone={() => {
            setEditing(null)
            load()
          }}
        />
      )}
    </>
  )
}
