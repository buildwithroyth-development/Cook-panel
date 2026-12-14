import { useState } from 'react'
import Icon from './Icon.jsx'
import { CATEGORY_TONE, LOW_STOCK, inr, isLow, offerLive, sellPrice, shownStock } from '../lib/products.js'

const PER_PAGE = 20

const TABS = [
  ['all', 'All', () => true],
  ['low', 'Low stock', isLow],
  ['offer', 'On offer', (p) => offerLive(p.offer)],
  ['hidden', 'Hidden', (p) => !p.visible],
]

const SORT_BY = {
  name: (p) => p.name,
  price: (p) => sellPrice(p, p.sizes[0]),
  stock: shownStock,
}

function Stock({ product }) {
  const count = shownStock(product)
  if (count === 0) return <span className="pill red">Out of stock</span>
  if (count <= LOW_STOCK) return <span className="pill amber">{count} left</span>
  return <span className="pill green">{count} in stock</span>
}

function SortHeader({ id, sort, onSort, children }) {
  const active = sort.key === id
  return (
    <th aria-sort={active ? (sort.dir > 0 ? 'ascending' : 'descending') : undefined}>
      <button type="button" className="sort" onClick={() => onSort({ key: id, dir: active ? -sort.dir : 1 })}>
        {children}
        <span aria-hidden="true">{active ? (sort.dir > 0 ? '▲' : '▼') : '↕'}</span>
      </button>
    </th>
  )
}

// Tabs, search, table and pages for a set of products.
export default function ProductList({ products, categories, onEdit, onToggle, showCategoryFilter, searchLabel, emptyHint }) {
  const [tab, setTab] = useState('all')
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [sort, setSort] = useState({ key: 'name', dir: 1 })
  const [page, setPage] = useState(1)

  // Go back to page 1 whenever the list is filtered or sorted differently.
  const filter = (set) => (value) => {
    set(value)
    setPage(1)
  }

  const categoryName = (id) => categories.find((c) => c.id === id)?.name ?? '—'
  const match = TABS.find(([key]) => key === tab)[2]
  const by = SORT_BY[sort.key]
  const list = products
    .filter(
      (p) =>
        match(p) &&
        (!category || p.categoryId === category) &&
        `${p.name} ${categoryName(p.categoryId)}`.toLowerCase().includes(query.trim().toLowerCase()),
    )
    .sort((a, b) => {
      const x = by(a)
      const y = by(b)
      return (typeof x === 'string' ? x.localeCompare(y) : x - y) * sort.dir
    })
  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE))
  const current = Math.min(page, pages)
  const start = (current - 1) * PER_PAGE
  const rows = list.slice(start, start + PER_PAGE)

  const tabs = (
    <div className="seg">
      {TABS.map(([key, name, test]) => (
        <button key={key} type="button" aria-pressed={tab === key} onClick={() => filter(setTab)(key)}>
          {name}
          <i>{products.filter(test).length}</i>
        </button>
      ))}
    </div>
  )
  const search = (
    <label className="search">
      <Icon name="search" />
      <input data-search="products" aria-label={searchLabel} placeholder={searchLabel} value={query} onChange={(e) => filter(setQuery)(e.target.value)} />
    </label>
  )

  return (
    <>
      {/* With the category filter, search gets a row of its own below the tabs. */}
      {showCategoryFilter ? (
        <>
          <div className="bar">{tabs}</div>
          <div className="bar">
            {search}
            <span className="sp" />
            <select aria-label="Category" style={{ width: 'auto' }} value={category} onChange={(e) => filter(setCategory)(e.target.value)}>
              <option value="">All categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
        </>
      ) : (
        <div className="bar">
          {tabs}
          <span className="sp" />
          {search}
        </div>
      )}

      <section className="card">
        {list.length === 0 ? (
          <div className="empty">
            <div className="b">{products.length ? 'No products found' : 'No products yet'}</div>
            {products.length ? 'Try another search or tab.' : emptyHint}
          </div>
        ) : (
          <>
            <table className="stackable">
              <thead>
                <tr>
                  <SortHeader id="name" sort={sort} onSort={filter(setSort)}>Product</SortHeader>
                  <SortHeader id="price" sort={sort} onSort={filter(setSort)}>Price</SortHeader>
                  <th>Category</th>
                  <SortHeader id="stock" sort={sort} onSort={filter(setSort)}>Stock</SortHeader>
                  <th className="r">On website</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((p) => {
                  const first = p.sizes[0]
                  const now = sellPrice(p, first)
                  const was = now < first.price ? (first.mrp ?? first.price) : first.mrp
                  const name = categoryName(p.categoryId)
                  return (
                    <tr key={p.id} data-act="product" onClick={() => onEdit(p)}>
                      <td>
                        <div className="prod">
                          {p.image ? <img className="thumb" src={p.image} alt="" /> : <span className="thumb" />}
                          <div>
                            <button type="button" className="b" style={{ textAlign: 'left' }}>{p.name}</button>
                            <div className="small faint">{p.sizes.map((s) => s.w).join(' · ')}</div>
                          </div>
                        </div>
                      </td>
                      <td className="num">
                        <span className="money">{inr(now)}</span> {was > now && <s className="faint small">{inr(was)}</s>}
                        {offerLive(p.offer) && (
                          <>
                            <br />
                            <span className="tg green">{p.offer.pct}% off</span>
                          </>
                        )}
                      </td>
                      <td className="hide-s"><span className={`tg ${CATEGORY_TONE[name] ?? 'blue'}`}>{name}</span></td>
                      <td><Stock product={p} /></td>
                      <td className="r" onClick={(e) => e.stopPropagation()}>
                        <input type="checkbox" className="sw" role="switch" aria-label={`Show ${p.name} on website`} checked={p.visible} onChange={() => onToggle(p)} />
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            <nav className="pager" aria-label="Pages">
              <span className="muted num">Showing {start + 1}–{start + rows.length} of {list.length}</span>
              <span className="row">
                <button type="button" className="btn sm" disabled={current === 1} onClick={() => setPage(current - 1)}>Previous</button>
                <span className="small b num">Page {current} of {pages}</span>
                <button type="button" className="btn sm" disabled={current === pages} onClick={() => setPage(current + 1)}>Next</button>
              </span>
            </nav>
          </>
        )}
      </section>
    </>
  )
}
