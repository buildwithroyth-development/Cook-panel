import { useState } from 'react'
import Drawer from '../components/Drawer.jsx'
import Icon from '../components/Icon.jsx'
import LoadError from '../components/LoadError.jsx'
import PageHeader from '../components/PageHeader.jsx'
import { Pager } from '../components/table.jsx'
import { LABEL, TONE, useOrders } from '../lib/orders.js'
import { inr } from '../lib/products.js'
import { niceDate, useFetch } from '../lib/useFetch.js'

const PER_PAGE = 20

function CustomerDrawer({ customer, orders, onClose }) {
  const mine = (orders ?? []).filter((o) => o.customerId === customer.id).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
  return (
    <Drawer title={customer.name || 'No name yet'} subtitle={customer.email} onSubmit={() => {}} onClose={onClose} footer={(close) => <><span className="sp" /><button type="button" className="btn" onClick={close}>Close</button></>}>
      <section>
        <div className="small faint">Contact</div>
        <div>{customer.phone ? `+91 ${customer.phone}` : 'No phone number'}</div>
        <div className="small faint">Joined {niceDate(customer.createdAt)} · last signed in {niceDate(customer.lastLoginAt)}</div>
      </section>
      <section>
        <div className="small faint">Saved addresses ({customer.addresses.length})</div>
        {customer.addresses.length === 0 && <div className="small">None</div>}
        {customer.addresses.map((a, i) => <div key={a.id ?? i} className="small" style={{ padding: '4px 0' }}>{a.name}, {a.line}, {a.city}, {a.state} {a.pin}</div>)}
      </section>
      <section>
        <div className="small faint">Orders ({customer.orders}) · spent {inr(customer.spent)}</div>
        {!orders && <div className="small">Loading…</div>}
        {orders && mine.length === 0 && <div className="small">No orders yet</div>}
        {mine.map((o) => (
          <div key={o.id} className="row" style={{ justifyContent: 'space-between', padding: '5px 0' }}>
            <span>#{o.id} <span className="small faint">{o.date}</span></span>
            <span><span className="num">{inr(o.total)}</span> <span className={`pill ${TONE[o.status]}`}>{LABEL[o.status]}</span></span>
          </div>
        ))}
      </section>
    </Drawer>
  )
}

export default function Customers({ label, hint }) {
  const { data, error, load } = useFetch('/customers')
  const { orders } = useOrders()
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [open, setOpen] = useState(null)

  const q = query.trim().toLowerCase()
  const list = (data ?? []).filter((c) => !q || [c.name, c.email, c.phone].some((v) => String(v).toLowerCase().includes(q)))
  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE))
  const current = Math.min(page, pages)
  const start = (current - 1) * PER_PAGE
  const rows = list.slice(start, start + PER_PAGE)
  const selected = data?.find((c) => c.id === open)

  return (
    <>
      <PageHeader title={label} hint={hint} />
      {error && <LoadError message={error} onRetry={load} />}
      {!data ? (
        !error && <section className="card empty">Loading customers…</section>
      ) : (
        <>
          <div className="bar">
            <label className="search">
              <Icon name="search" />
              <input aria-label="Search customers" placeholder="Search by name, email or phone" value={query} onChange={(e) => { setQuery(e.target.value); setPage(1) }} />
            </label>
            <span className="sp" />
            <span className="small muted">{data.length} customer{data.length === 1 ? '' : 's'}</span>
          </div>
          <section className="card">
            {list.length === 0 ? (
              <div className="empty"><div className="b">Nothing here</div>{data.length ? 'No customers match.' : 'Customers appear here when they sign in on the website.'}</div>
            ) : (
              <>
                <table className="stackable">
                  <thead><tr><th>Customer</th><th>Phone</th><th>Orders</th><th>Spent</th><th>Last order</th></tr></thead>
                  <tbody>
                    {rows.map((c) => (
                      <tr key={c.id}>
                        <td><button type="button" className="link b" onClick={() => setOpen(c.id)}>{c.name || 'No name yet'}</button><div className="small faint">{c.email}</div></td>
                        <td>{c.phone ? `+91 ${c.phone}` : '—'}</td>
                        <td className="num">{c.orders}</td>
                        <td className="num">{inr(c.spent)}</td>
                        <td>{niceDate(c.lastOrder)}</td>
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
      {selected && <CustomerDrawer key={selected.id} customer={selected} orders={orders} onClose={() => setOpen(null)} />}
    </>
  )
}
