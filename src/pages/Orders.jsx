import { useState } from 'react'
import Icon from '../components/Icon.jsx'
import LoadError from '../components/LoadError.jsx'
import OrderDrawer from '../components/OrderDrawer.jsx'
import PageHeader from '../components/PageHeader.jsx'
import { Pager, SortHeader } from '../components/table.jsx'
import { Empty, SearchField, Seg, usePaging } from '../components/ui.jsx'
import { api } from '../lib/api.js'
import { downloadCsv } from '../lib/local.js'
import { LABEL, TONE, isSale, isToDo, itemsLine, matches, moneyNote, niceDay, nextStep, useOrders } from '../lib/orders.js'
import { inr } from '../lib/products.js'
import { fail, toast } from '../lib/toast.js'

const TABS = [
  ['all', 'All', () => true],
  ['todo', 'To do', isToDo],
  ['money', 'Money pending', (o) => isSale(o) && o.total > o.paid],
  ['Delivered', 'Delivered', (o) => o.status === 'Delivered'],
  ['dead', 'Cancelled', (o) => !isSale(o)],
]

const SORT_BY = {
  date: (o) => `${o.date}${o.time ?? ''}${String(o.id).padStart(8, '0')}`,
  name: (o) => o.name,
  total: (o) => o.total,
}

export default function Orders({ label, hint }) {
  const { orders, error, load } = useOrders()
  const [tab, setTab] = useState('todo')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState({ key: 'date', dir: -1 })
  const [open, setOpen] = useState(null)
  const [busy, setBusy] = useState('')

  const list = (orders ?? [])
    .filter((o) => TABS.find(([key]) => key === tab)[2](o) && matches(`${o.id}${o.name}${o.phone ?? ''}`, query))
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

  async function step(o) {
    setBusy(String(o.id))
    try {
      await api(`/orders/${o.id}`, { method: 'PATCH', body: { status: nextStep(o)[1] } })
      await load()
      toast(nextStep(o)[1] === 'Packed' ? `Order #${o.id} packed` : `Order #${o.id} delivered`)
    } catch (err) {
      fail(err.message)
    }
    setBusy('')
  }

  const exportCsv = () =>
    downloadCsv('orders.csv', [
      ['Order', 'Date', 'Customer', 'Phone', 'Items', 'Total', 'Paid', 'Payment', 'Status'],
      ...list.map((o) => [o.id, o.date, o.name, o.phone, (o.lines ?? []).map((l) => `${l.name} x${l.q}`).join('; '), o.total, o.paid, o.pay, LABEL[o.status]]),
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
        !error && <section className="card empty">Loading orders…</section>
      ) : (
        <>
          <div className="bar">
            <Seg tabs={TABS.map(([key, name, test]) => [key, name, orders.filter(test).length])} value={tab} onChange={filter(setTab)} />
          </div>
          <div className="bar">
            <SearchField label="Search order, name or phone" value={query} onChange={filter(setQuery)} />
          </div>
          <section className="card">
            {list.length === 0 ? (
              <Empty
                title={tab === 'todo' && !query ? 'Nothing to do' : 'No orders here'}
                note={tab === 'todo' && !query ? 'Every order is delivered.' : orders.length ? 'Try another tab or search.' : 'Orders from the website will show here.'}
              />
            ) : (
              <>
                <table className="stackable olist">
                  <thead>
                    <tr>
                      <SortHeader id="date" sort={sort} onSort={filter(setSort)}>Order</SortHeader>
                      <SortHeader id="name" sort={sort} onSort={filter(setSort)}>Customer</SortHeader>
                      <SortHeader id="total" sort={sort} onSort={filter(setSort)}>Amount</SortHeader>
                      <th>Status</th>
                      <th className="r">What to do</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paging.rows.map((o) => {
                      const money = moneyNote(o)
                      const next = nextStep(o)
                      return (
                        <tr key={o.id}>
                          <td>
                            <button type="button" className="b" onClick={() => setOpen(o)}>#{o.id}</button>
                            <div className="small faint">{niceDay(o.date)}{o.time ? `, ${o.time}` : ''}</div>
                          </td>
                          <td>
                            <div className="b">{o.name}</div>
                            <div className="small faint">{itemsLine(o)}</div>
                          </td>
                          <td>
                            <div className="num b">{inr(o.total)}</div>
                            <span className="small faint">{o.pay}</span>
                            {money && <span className={`payline pt-${money[1] === 'amber' ? 'amber' : money[1]}`}>{money[0]}</span>}
                          </td>
                          <td><span className={`pill ${TONE[o.status]}`}>{LABEL[o.status]}</span></td>
                          <td className="r">
                            {next ? (
                              <button type="button" className="btn sm step" disabled={busy === String(o.id)} aria-label={`${next[0]}, order ${o.id}`} onClick={() => step(o)}>{next[0]}</button>
                            ) : (
                              <button type="button" className="btn sm quiet" onClick={() => setOpen(o)}>View</button>
                            )}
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
      {open && <OrderDrawer order={open} onClose={() => setOpen(null)} onChanged={load} />}
    </>
  )
}
