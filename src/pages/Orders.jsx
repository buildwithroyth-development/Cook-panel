import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import LoadError from '../components/LoadError.jsx'
import OrderDrawer from '../components/OrderDrawer.jsx'
import PageHeader from '../components/PageHeader.jsx'
import { Pager } from '../components/table.jsx'
import { LABEL, TONE, isToDo, useOrders } from '../lib/orders.js'
import { inr } from '../lib/products.js'

const PER_PAGE = 20

const TILES = [
  ['todo', 'amber', 'bag', 'To do', 'Pack or deliver', isToDo],
  ['New', 'blue', 'box', 'To pack', 'Not packed yet', (o) => o.status === 'New'],
  ['Packed', 'violet', 'stock', 'To deliver', 'Packed, on the way', (o) => o.status === 'Packed'],
  ['Delivered', 'green', 'tag', 'Delivered', 'Done', (o) => o.status === 'Delivered'],
  ['all', 'blue', 'grid', 'All orders', 'Including cancelled', () => true],
]

export default function Orders({ label, hint }) {
  const { orders, error, load } = useOrders()
  const [tile, setTile] = useState('todo')
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [open, setOpen] = useState(null) // the order id being looked at
  // "View" on the new-order alert opens that order
  const { state, key: visit } = useLocation()
  useEffect(() => {
    if (state?.open) setOpen(state.open)
  }, [state, visit])

  const filter = (set) => (value) => {
    set(value)
    setPage(1)
  }

  const match = TILES.find(([key]) => key === tile)[5]
  const q = query.trim().toLowerCase()
  const list = (orders ?? [])
    .filter((o) => match(o) && (!q || [o.id, o.name, o.phone, o.email].some((v) => String(v).toLowerCase().includes(q))))
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE))
  const current = Math.min(page, pages)
  const start = (current - 1) * PER_PAGE
  const rows = list.slice(start, start + PER_PAGE)
  const selected = orders?.find((o) => o.id === open)

  return (
    <>
      <PageHeader title={label} hint={hint} />
      {error && <LoadError message={error} onRetry={load} />}
      {!orders ? (
        !error && <section className="card empty">Loading orders…</section>
      ) : (
        <>
          <div className="kpis">
            {TILES.map(([key, tone, icon, name, note, test]) => (
              <button key={key} type="button" className={`card stat kpi ${tone}`} aria-pressed={tile === key} onClick={() => filter(setTile)(key)}>
                <span className="kpi-top">
                  <small>{name}</small>
                  <span className="kpi-ic"><Icon name={icon} size={17} /></span>
                </span>
                <b className="num">{orders.filter(test).length}</b>
                <em>{note}</em>
              </button>
            ))}
          </div>

          <div className="bar">
            <label className="search">
              <Icon name="search" />
              <input aria-label="Search orders" placeholder="Search by order number, name, phone or email" value={query} onChange={(e) => filter(setQuery)(e.target.value)} />
            </label>
          </div>

          <section className="card">
            {list.length === 0 ? (
              <div className="empty">
                <div className="b">Nothing here</div>
                {orders.length ? 'No orders match.' : 'Orders from the website will appear here.'}
              </div>
            ) : (
              <>
                <table className="stackable">
                  <thead>
                    <tr><th>Order</th><th>Customer</th><th>Date</th><th>Total</th><th>Payment</th><th>Status</th></tr>
                  </thead>
                  <tbody>
                    {rows.map((o) => (
                      <tr key={o.id}>
                        <td><button type="button" className="link b" onClick={() => setOpen(o.id)}>#{o.id}</button></td>
                        <td>{o.name}<div className="small faint">+91 {o.phone}</div></td>
                        <td>{o.date}<div className="small faint">{o.time}</div></td>
                        <td className="num">{inr(o.total)}</td>
                        <td>{o.pay === 'COD' ? 'Cash on delivery' : o.pay}{o.paid < o.total && o.status !== 'Cancelled' && o.status !== 'Refunded' && <div className="small faint">Collect {inr(o.total - o.paid)}</div>}</td>
                        <td><span className={`pill ${TONE[o.status]}`}>{LABEL[o.status]}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <Pager start={start} shown={rows.length} total={list.length} page={current} pages={pages} onPage={setPage} />
              </>
            )}
          </section>
        </>
      )}
      {selected && <OrderDrawer key={selected.id} order={selected} onClose={() => setOpen(null)} onChanged={load} />}
    </>
  )
}
