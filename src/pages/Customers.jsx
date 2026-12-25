import { useEffect, useState } from 'react'
import Drawer from '../components/Drawer.jsx'
import Icon from '../components/Icon.jsx'
import LoadError from '../components/LoadError.jsx'
import PageHeader from '../components/PageHeader.jsx'
import { Pager, SortHeader } from '../components/table.jsx'
import { AVATAR_TONES, Empty, SearchField, initials, usePaging } from '../components/ui.jsx'
import { api } from '../lib/api.js'
import { downloadCsv } from '../lib/local.js'
import { LABEL, TONE, customersFrom, dueFrom, lastOrderDate, matches, niceDay, useOrders, waLink } from '../lib/orders.js'
import { inr } from '../lib/products.js'

const SORT_BY = {
  name: (c) => c.name,
  spent: (c) => c.spent,
  orders: (c) => c.orders.length,
  last: lastOrderDate,
}

const tone = (c) => AVATAR_TONES[Number(String(c.phone).slice(-1)) % AVATAR_TONES.length] ?? 'blue'

function CustomerDrawer({ customer: c, onClose }) {
  const sorted = [...c.orders].sort((a, b) => `${b.date}${b.time ?? ''}`.localeCompare(`${a.date}${a.time ?? ''}`))
  const due = dueFrom(c)
  return (
    <Drawer title={c.name} subtitle={c.phone} onSubmit={() => {}} onClose={onClose} footer={(close) => (
      <>
        <span className="sp" />
        <button type="button" className="btn" onClick={close}>Close</button>
        {c.phone && <a className="btn primary" href={waLink(c.phone)} target="_blank" rel="noopener noreferrer">WhatsApp</a>}
      </>
    )}>
      <div className="od-money">
        <div><small>Total spent</small><b className="num">{inr(c.spent)}</b></div>
        <div><small>Orders</small><b className="num">{c.orders.length}</b></div>
        <div className={due > 0 ? 'owe' : ''}><small>{due > 0 ? 'Still to collect' : 'Last order'}</small><b className="num">{due > 0 ? inr(due) : c.orders.length ? niceDay(lastOrderDate(c)) : '—'}</b></div>
      </div>

      <section className="od-card">
        <h3>Details</h3>
        <table className="kv">
          <tbody>
            <tr><th>Name</th><td>{c.name}</td></tr>
            <tr><th>Phone</th><td className="num">{c.phone || '—'}</td></tr>
            <tr><th>Email</th><td>{c.email || '—'}</td></tr>
            <tr><th>Address</th><td>{c.addr || '—'}</td></tr>
          </tbody>
        </table>
      </section>

      <section className="od-card">
        <h3>Orders <span className="faint">{sorted.length}</span></h3>
        <div className="scroll-x">
          <table className="mini">
            <thead>
              <tr><th>Order</th><th>Date</th><th className="r">Items</th><th className="r">Total</th><th>Status</th></tr>
            </thead>
            <tbody>
              {sorted.map((o) => (
                <tr key={o.id}>
                  <td className="b">#{o.id}</td>
                  <td className="muted">{niceDay(o.date)}</td>
                  <td className="r num">{(o.lines ?? []).reduce((n, l) => n + l.q, 0) || '—'}</td>
                  <td className="r num b">{inr(o.total)}</td>
                  <td><span className={`pill ${TONE[o.status]}`}>{LABEL[o.status]}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </Drawer>
  )
}

export default function Customers({ label, hint }) {
  const { orders, error, load } = useOrders()
  const [accounts, setAccounts] = useState(null)
  const [accountError, setAccountError] = useState('')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState({ key: 'last', dir: -1 })
  const [open, setOpen] = useState(null)

  function loadAccounts() {
    setAccountError('')
    api('/customers').then(setAccounts, (err) => setAccountError(err.message))
  }
  useEffect(loadAccounts, [])
  const ready = orders && accounts

  const list = customersFrom(orders ?? [], accounts ?? [])
    .filter((c) => matches(`${c.name}${c.phone}${c.email}`, query))
    .sort((a, b) => {
      const x = SORT_BY[sort.key](a)
      const y = SORT_BY[sort.key](b)
      return (typeof x === 'string' ? x.localeCompare(y) : x - y) * sort.dir
    })
  const paging = usePaging(list)
  const filter = (set) => (value) => {
    set(value)
    paging.reset()
  }
  const exportCsv = () =>
    downloadCsv('customers.csv', [
      ['Name', 'Phone', 'Email', 'Orders', 'Total spent'],
      ...list.map((c) => [c.name, c.phone, c.email, c.orders.length, c.spent]),
    ])

  return (
    <>
      <PageHeader
        title={label}
        hint={hint}
        actions={
          <button type="button" className="btn" onClick={exportCsv} disabled={!list.length}>
            <Icon name="dl" />
            Export CSV
          </button>
        }
      />
      {(error || accountError) && <LoadError message={error || accountError} onRetry={() => { load(); loadAccounts() }} />}
      {!ready ? (
        !error && !accountError && <section className="card empty">Loading customers…</section>
      ) : (
        <>
          <div className="bar">
            <SearchField label="Search name, phone or email" value={query} onChange={filter(setQuery)} />
            <span className="sp" />
            <span className="small muted">
              {list.length} customer{list.length === 1 ? '' : 's'}
              {list.some((c) => c.orders.length > 1) && ` · ${list.filter((c) => c.orders.length > 1).length} ordered more than once`}
            </span>
          </div>
          <section className="card">
            {list.length === 0 ? (
              <Empty title="No customers found" note={query ? 'Try another search.' : 'People who sign in or order on the website will show here.'} />
            ) : (
              <>
                <table className="stackable cust">
                  <thead>
                    <tr>
                      <SortHeader id="name" sort={sort} onSort={filter(setSort)}>Customer</SortHeader>
                      <SortHeader id="orders" sort={sort} onSort={filter(setSort)}>Orders</SortHeader>
                      <SortHeader id="spent" sort={sort} onSort={filter(setSort)}>Spent</SortHeader>
                      <SortHeader id="last" sort={sort} onSort={filter(setSort)}>Last order</SortHeader>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {paging.rows.map((c) => {
                      const due = dueFrom(c)
                      return (
                        <tr key={c.key}>
                          <td>
                            <div className="prod">
                              <span className={`av ${tone(c)}`}>{initials(c.name)}</span>
                              <div>
                                <button type="button" className="b" onClick={() => setOpen(c)}>{c.name}</button>
                                <div className="small faint num">{c.phone}</div>
                              </div>
                            </div>
                          </td>
                          <td className="num">{c.orders.length}<span className="only-s"> order{c.orders.length === 1 ? '' : 's'}</span></td>
                          <td>
                            <div className="num b">{inr(c.spent)}</div>
                            {due > 0 && <span className="small payline pt-amber">Collect {inr(due)}</span>}
                          </td>
                          <td className="num hide-s muted">{c.orders.length ? niceDay(lastOrderDate(c)) : '—'}</td>
                          <td className="r">
                            <button type="button" className="btn sm icon" title="View customer" aria-label={`View ${c.name}`} onClick={() => setOpen(c)}>
                              <Icon name="eye" size={14} />
                            </button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
                <Pager {...paging.pager} />
              </>
            )}
          </section>
        </>
      )}
      {open && <CustomerDrawer customer={open} onClose={() => setOpen(null)} />}
    </>
  )
}
