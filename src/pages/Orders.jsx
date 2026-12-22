import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import LoadError from '../components/LoadError.jsx'
import OrderDrawer from '../components/OrderDrawer.jsx'
import PageHeader from '../components/PageHeader.jsx'
import PayIcon from '../components/PayIcon.jsx'
import StatusSelect from '../components/StatusSelect.jsx'
import { Pager, SortHeader } from '../components/table.jsx'
import { AVATAR_TONES, Empty, SearchField, Seg, initials, usePaging } from '../components/ui.jsx'
import { downloadCsv } from '../lib/local.js'
import { LABEL, TONE, isSale, isToDo, itemsLine, matches, moneyNote, niceDay, useAutoRefresh, useOrders } from '../lib/orders.js'
import { inr } from '../lib/products.js'
import { api } from '../lib/api.js'
import { fail, toast } from '../lib/toast.js'

const owes = (o) => isSale(o) && o.total > o.paid

const TABS = [
  ['all', 'All', () => true],
  ['todo', 'To do', isToDo],
  ['Delivered', 'Delivered', (o) => o.status === 'Delivered'],
]

const SORT_BY = {
  date: (o) => `${o.date}${o.time ?? ''}${String(o.id).padStart(8, '0')}`,
  name: (o) => o.name,
  total: (o) => o.total,
}

export default function Orders({ label, hint }) {
  const { orders, error, load } = useOrders()
  const { state } = useLocation()
  const [tab, setTab] = useState(TABS.some(([key]) => key === state?.tab) ? state.tab : state?.unpaid ? 'all' : 'todo')
  const [unpaidOnly, setUnpaidOnly] = useState(Boolean(state?.unpaid))
  const [paying, setPaying] = useState('')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState({ key: 'date', dir: -1 })
  const [open, setOpen] = useState(null)
  useAutoRefresh(load)
  // Arriving from the new-order pop-up: open that order once the list has it.
  useEffect(() => {
    if (state?.openId === undefined || !orders) return
    const found = orders.find((o) => String(o.id) === String(state.openId))
    if (found) setOpen(found)
  }, [state?.at, orders === null]) // eslint-disable-line react-hooks/exhaustive-deps

  const list = (orders ?? [])
    .filter((o) => TABS.find(([key]) => key === tab)[2](o) && (!unpaidOnly || owes(o)) && matches(`${o.id}${o.name}${o.phone ?? ''}`, query))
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

  async function markPaid(o) {
    setPaying(String(o.id))
    try {
      await api(`/orders/${o.id}`, { method: 'PATCH', body: { paid: o.total } })
      await load()
      toast(`Order #${o.id} marked as paid`)
    } catch (err) {
      fail(err.message)
    }
    setPaying('')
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
          <>
            <button type="button" className="btn" onClick={() => load().then(() => toast('Orders updated'))}>Refresh</button>
            <button type="button" className="btn" onClick={exportCsv} disabled={!list.length}>
              <Icon name="dl" />
              Export CSV
            </button>
          </>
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
            {unpaidOnly && (
              <button type="button" className="btn sm" onClick={() => { setUnpaidOnly(false); paging.reset() }}>
                Showing orders with money to collect · Show all ×
              </button>
            )}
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
                      <th className="hide-s">Items</th>
                      <SortHeader id="total" sort={sort} onSort={filter(setSort)}>Total</SortHeader>
                      <th>Status</th>
                      <th className="hide-s">Payment</th>
                      <th className="hide-s hide-m">Date</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {paging.rows.map((o) => {
                      const money = moneyNote(o)
                      const lines = o.lines ?? []
                      return (
                        <tr key={o.id}>
                          <td className="c-order">
                            <button type="button" className="b" onClick={() => setOpen(o)}>#{o.id}</button>
                            <div className="small faint only-s">{niceDay(o.date)}</div>
                          </td>
                          <td className="c-cust">
                            <div className="prod">
                              <span className={`av ${AVATAR_TONES[Number(String(o.phone ?? '').slice(-1)) % AVATAR_TONES.length]}`}>{initials(o.name)}</span>
                              <div>
                                <div className="b">{o.name}</div>
                                {o.phone && <div className="small faint num">{o.phone}</div>}
                                <div className="small faint only-s">{itemsLine(o)}</div>
                              </div>
                            </div>
                          </td>
                          <td className="hide-s">
                            {lines.map((l, i) => (
                              <div className="il" key={i}>
                                <b className="num">{l.q}×</b> {l.name}{l.w && <span className="faint"> {l.w}</span>}
                              </div>
                            ))}
                            {!lines.length && <span className="faint">—</span>}
                          </td>
                          <td className="c-amt num b">{inr(o.total)}</td>
                          <td className="c-status"><StatusSelect order={o} onChanged={load} /></td>
                          <td className="hide-s c-pay">
                            <span className="payrow"><PayIcon method={o.pay} />{money && <span className={`pill ${money[1]}`}>{money[0]}</span>}</span>
                          </td>
                          <td className="hide-s hide-m small muted">{niceDay(o.date)}{o.time ? `, ${o.time}` : ''}</td>
                          <td className="r c-next">
                            <span className="acts">
                              {owes(o) && (
                                <button type="button" className="btn sm payit" title="Mark as paid" aria-label={`Mark order ${o.id} as paid`} disabled={paying === String(o.id)} onClick={() => markPaid(o)}>
                                  <Icon name="check" size={14} />
                                  Mark paid
                                </button>
                              )}
                              <button type="button" className="btn sm icon" title="View order" aria-label={`View order ${o.id}`} onClick={() => setOpen(o)}>
                                <Icon name="eye" size={14} />
                              </button>
                            </span>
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
