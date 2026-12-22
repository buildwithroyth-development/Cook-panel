import { useState } from 'react'
import Drawer from '../components/Drawer.jsx'
import Icon from '../components/Icon.jsx'
import LoadError from '../components/LoadError.jsx'
import PageHeader from '../components/PageHeader.jsx'
import { Pager, SortHeader } from '../components/table.jsx'
import { AVATAR_TONES, Empty, SearchField, initials, usePaging } from '../components/ui.jsx'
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
  return (
    <Drawer title={c.name} subtitle={c.phone} onSubmit={() => {}} onClose={onClose} footer={(close) => (
      <>
        <span className="sp" />
        {c.phone && <a className="btn" href={waLink(c.phone)} target="_blank" rel="noopener noreferrer">WhatsApp</a>}
        <button type="button" className="btn primary" onClick={close}>Close</button>
      </>
    )}>
      <div className="half">
        <div className="card pad"><small className="b muted">Total spent</small><div className="big num">{inr(c.spent)}</div></div>
        <div className="card pad"><small className="b muted">Orders</small><div className="big num">{c.orders.length}</div></div>
      </div>
      {(c.email || c.addr) && (
        <div>
          <h2 style={{ fontSize: 14, marginBottom: 6 }}>Contact</h2>
          {c.email && <div className="small">{c.email}</div>}
          {c.addr && <p className="muted" style={{ marginTop: 4 }}>{c.addr}</p>}
        </div>
      )}
      <div>
        <h2 style={{ fontSize: 14, marginBottom: 6 }}>Orders</h2>
        {sorted.map((o) => (
          <div className="line-item" key={o.id}>
            <div>
              <div className="b">#{o.id}</div>
              <div className="small faint">{niceDay(o.date)}</div>
            </div>
            <span className={`pill ${TONE[o.status]}`}>{LABEL[o.status]}</span>
            <span className="num b">{inr(o.total)}</span>
          </div>
        ))}
      </div>
    </Drawer>
  )
}

export default function Customers({ label, hint }) {
  const { orders, error, load } = useOrders()
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState({ key: 'last', dir: -1 })
  const [open, setOpen] = useState(null)

  const list = customersFrom(orders ?? [])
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
      {error && <LoadError message={error} onRetry={load} />}
      {!orders ? (
        !error && <section className="card empty">Loading customers…</section>
      ) : (
        <>
          <div className="bar">
            <SearchField label="Search name, phone or email" value={query} onChange={filter(setQuery)} />
          </div>
          <section className="card">
            {list.length === 0 ? (
              <Empty title="No customers found" note={orders.length ? 'Try another search.' : 'People who order from the website will show here.'} />
            ) : (
              <>
                <table className="stackable cust">
                  <thead>
                    <tr>
                      <SortHeader id="name" sort={sort} onSort={filter(setSort)}>Customer</SortHeader>
                      <SortHeader id="spent" sort={sort} onSort={filter(setSort)}>Total spent</SortHeader>
                      <SortHeader id="orders" sort={sort} onSort={filter(setSort)}>Orders</SortHeader>
                      <SortHeader id="last" sort={sort} onSort={filter(setSort)}>Last order</SortHeader>
                      <th>Money due</th>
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
                          <td className="num money">{inr(c.spent)}</td>
                          <td className="num">
                            {c.orders.length}
                            <span className="only-s"> order{c.orders.length > 1 ? 's' : ''}</span>{' '}
                            {c.orders.length > 1 && <span className="tg violet">Repeat</span>}
                          </td>
                          <td className="num hide-s">{niceDay(lastOrderDate(c))}</td>
                          <td>{due ? <span className="tg amber">Collect {inr(due)}</span> : <span className="faint hide-s">—</span>}</td>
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
