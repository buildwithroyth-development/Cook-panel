// Pieces shared by the tables.
import { LOW_STOCK } from '../lib/products.js'

export function SortHeader({ id, sort, onSort, children }) {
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

export function StockPill({ count }) {
  if (count === 0) return <span className="pill red">Out of stock</span>
  if (count <= LOW_STOCK) return <span className="pill amber">{count} left</span>
  return <span className="pill green">{count} in stock</span>
}

export function Pager({ start, shown, total, page, pages, onPage }) {
  return (
    <nav className="pager" aria-label="Pages">
      <span className="muted num">Showing {start + 1}–{start + shown} of {total}</span>
      <span className="row">
        <button type="button" className="btn sm" disabled={page === 1} onClick={() => onPage(page - 1)}>Previous</button>
        <span className="small b num">Page {page} of {pages}</span>
        <button type="button" className="btn sm" disabled={page === pages} onClick={() => onPage(page + 1)}>Next</button>
      </span>
    </nav>
  )
}
