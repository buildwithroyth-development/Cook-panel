import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import LoadError from '../components/LoadError.jsx'
import PageHeader from '../components/PageHeader.jsx'
import { Pager, SortHeader, StockPill } from '../components/table.jsx'
import { api } from '../lib/api.js'
import { useCatalogue } from '../lib/catalogue.js'
import { LOW_STOCK, daysTo } from '../lib/products.js'
import { fail, toast } from '../lib/toast.js'

const PER_PAGE = 20
const EXPIRING_DAYS = 60

const TILES = [
  ['all', 'blue', 'box', 'All pack sizes', 'Tap a box to filter', () => true],
  ['low', 'amber', 'stock', 'Low stock', `${LOW_STOCK} or fewer`, ({ size }) => size.stock <= LOW_STOCK],
  ['out', 'red', 'warn', 'Out of stock', 'Nothing left to sell', ({ size }) => size.stock === 0],
  ['expiring', 'violet', 'tag', 'Expiring soon', `Within ${EXPIRING_DAYS} days`, ({ size }) => daysTo(size.expiry) <= EXPIRING_DAYS],
]

const SORT_BY = {
  name: ({ product }) => product.name,
  stock: ({ size }) => size.stock,
  expiry: ({ size }) => size.expiry || '9999',
}

function ExpiryNote({ date }) {
  const days = daysTo(date)
  if (days < 0) return <span className="tg red">Expired</span>
  if (days > EXPIRING_DAYS) return null
  return <span className="tg amber">{days === 0 ? 'Expires today' : `Expires in ${days} day${days === 1 ? '' : 's'}`}</span>
}

// One row for each pack size. Edits wait in `draft` until they are saved.
export default function Inventory({ label, hint }) {
  const { products, categories, error, load } = useCatalogue()
  const { state } = useLocation()
  const [tile, setTile] = useState(state?.tile ?? 'all')
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [sort, setSort] = useState({ key: 'name', dir: 1 })
  const [page, setPage] = useState(1)
  const [draft, setDraft] = useState({}) // { 'productId|size': { stock, batch, expiry } }
  const [busy, setBusy] = useState(false)
  const unsaved = Object.keys(draft).length > 0

  // The browser asks before a reload or closing the tab throws the edits away.
  useEffect(() => {
    if (!unsaved) return
    const warn = (e) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [unsaved])

  const filter = (set) => (value) => {
    set(value)
    setPage(1)
  }

  // Only what differs from the saved value is kept, so undoing by hand clears it.
  const edit = (key, size, field, value) =>
    setDraft((all) => {
      const { [key]: row = {}, ...rest } = all
      const next = { ...row, [field]: value }
      if (value === String(size[field] ?? '')) delete next[field]
      return Object.keys(next).length ? { ...rest, [key]: next } : rest
    })

  async function save() {
    const changes = []
    for (const [key, fields] of Object.entries(draft)) {
      if (fields.stock === '') return fail('Enter a stock count, or 0 if there is none')
      const [productId, ...w] = key.split('|')
      changes.push({ productId, w: w.join('|'), ...fields, ...(fields.stock !== undefined && { stock: Number(fields.stock) }) })
    }
    setBusy(true)
    try {
      await api('/products/stock', { method: 'PATCH', body: { changes } })
      await load()
      setDraft({})
      toast('Changes saved')
    } catch (err) {
      fail(err.message)
    }
    setBusy(false)
  }

  const categoryName = (id) => categories.find((c) => c.id === id)?.name ?? '—'
  const packs = (products ?? []).flatMap((product) =>
    product.sizes.map((size) => ({ key: `${product.id}|${size.w}`, product, size })),
  )
  const match = TILES.find(([key]) => key === tile)[5]
  const by = SORT_BY[sort.key]
  const list = packs
    .filter(
      (p) =>
        match(p) &&
        (!category || p.product.categoryId === category) &&
        p.product.name.toLowerCase().includes(query.trim().toLowerCase()),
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

  return (
    <>
      <PageHeader title={label} hint={hint} />

      {error && <LoadError message={error} onRetry={load} />}

      {!products ? (
        !error && <section className="card empty">Loading stock…</section>
      ) : (
        <>
          <div className="kpis">
            {TILES.map(([key, tone, icon, name, note, test]) => (
              <button key={key} type="button" className={`card stat kpi ${tone}`} aria-pressed={tile === key} onClick={() => filter(setTile)(key)}>
                <span className="kpi-top">
                  <small>{name}</small>
                  <span className="kpi-ic"><Icon name={icon} size={17} /></span>
                </span>
                <b className="num">{packs.filter(test).length}</b>
                <em>{note}</em>
              </button>
            ))}
          </div>

          <div className="bar">
            <label className="search">
              <Icon name="search" />
              <input data-search="stock" aria-label="Search products" placeholder="Search products" value={query} onChange={(e) => filter(setQuery)(e.target.value)} />
            </label>
            <span className="sp" />
            <select aria-label="Category" style={{ width: 'auto' }} value={category} onChange={(e) => filter(setCategory)(e.target.value)}>
              <option value="">All categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <section className="card">
            {list.length === 0 ? (
              <div className="empty">
                <div className="b">Nothing here</div>
                {packs.length ? 'No packs match.' : 'Add a product to count its stock.'}
              </div>
            ) : (
              <>
                <table className="stackable inv">
                  <thead>
                    <tr>
                      <SortHeader id="name" sort={sort} onSort={filter(setSort)}>Product</SortHeader>
                      <SortHeader id="stock" sort={sort} onSort={filter(setSort)}>In stock</SortHeader>
                      <th>Batch no.</th>
                      <SortHeader id="expiry" sort={sort} onSort={filter(setSort)}>Expiry</SortHeader>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map(({ key, product, size }) => {
                      const value = (field) => draft[key]?.[field] ?? String(size[field] ?? '')
                      const change = (field) => (e) => edit(key, size, field, e.target.value)
                      const name = `${product.name} ${size.w}`
                      return (
                        <tr key={key}>
                          <td>
                            <div className="prod">
                              {product.image ? <img className="thumb" src={product.image} alt="" /> : <span className="thumb" />}
                              <div>
                                <div className="b">{product.name}</div>
                                <div className="small faint">{size.w} · {categoryName(product.categoryId)}</div>
                                {size.stock <= LOW_STOCK && <StockPill count={size.stock} />}
                              </div>
                            </div>
                          </td>
                          <td>
                            <input type="number" min="0" className="num" style={{ width: 90 }} aria-label={`Stock of ${name}`} value={value('stock')} onChange={change('stock')} />
                          </td>
                          <td>
                            <input placeholder="Batch no." aria-label={`Batch of ${name}`} value={value('batch')} onChange={change('batch')} />
                          </td>
                          <td>
                            <span className="only-s small muted">Expiry</span>
                            <input type="date" aria-label={`Expiry of ${name}`} value={value('expiry')} onChange={change('expiry')} />
                            <ExpiryNote date={value('expiry')} />
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
                <Pager start={start} shown={rows.length} total={list.length} page={current} pages={pages} onPage={setPage} />
              </>
            )}
          </section>
        </>
      )}

      <div className={unsaved ? 'savebar show' : 'savebar'}>
        <span>Unsaved changes</span>
        <span>
          <button type="button" className="btn sm quiet" onClick={() => setDraft({})} disabled={busy}>Discard</button>{' '}
          <button type="button" className="btn sm primary" onClick={save} disabled={busy}>Save changes</button>
        </span>
      </div>
    </>
  )
}
