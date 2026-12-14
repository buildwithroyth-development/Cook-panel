import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import LoadError from '../components/LoadError.jsx'
import PageHeader from '../components/PageHeader.jsx'
import { Donut, RankBars, SalesChart } from '../components/charts.jsx'
import { useCatalogue } from '../lib/catalogue.js'
import { byDay, rank, salesBetween, shift, sum, trend, useOrders } from '../lib/orders.js'
import { inr, today } from '../lib/products.js'
import { toast } from '../lib/toast.js'

const GST = 0.05 // a sample rate until the client confirms it
const CHART_DAYS = 62

const ranges = (now) => [
  ['today', 'Today', now],
  ['week', '7 days', shift(now, -6)],
  ['month', 'This month', `${now.slice(0, 8)}01`],
  ['long', '30 days', shift(now, -29)],
]

const beforeGst = (total) => total / (1 + GST)

// Quoted, and defused so a name starting with = cannot run as a formula in Excel.
const cell = (value) => {
  const text = String(value ?? '')
  return `"${(/^[=+\-@]/.test(text) ? `'${text}` : text).replace(/"/g, '""')}"`
}

function exportCsv(rows) {
  const table = [
    ['Order', 'Date', 'Customer', 'Payment', 'Taxable value', 'GST', 'Total'],
    ...rows.map((o) => [o.id, o.date, o.name, o.pay, beforeGst(o.total).toFixed(2), (o.total - beforeGst(o.total)).toFixed(2), o.total]),
  ]
  const file = new Blob(['\uFEFF' + table.map((r) => r.map(cell).join(',')).join('\n')], { type: 'text/csv' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(file)
  link.download = 'sales-report.csv'
  link.click()
  URL.revokeObjectURL(link.href)
  toast('Report exported')
}

export default function Reports({ label, hint }) {
  const now = today()
  const presets = ranges(now)
  const { state } = useLocation()
  const [from, setFrom] = useState(() => presets.find(([key]) => key === (state?.range ?? 'week'))[2])
  const [to, setTo] = useState(now)
  const [metric, setMetric] = useState('sales')
  const stock = useCatalogue()
  const sales = useOrders()
  const error = stock.error || sales.error
  const { orders } = sales
  const { products, categories } = stock

  const valid = Boolean(from && to && from <= to)
  const length = valid ? Math.round((Date.parse(to) - Date.parse(from)) / 864e5) + 1 : 0
  const rows = valid && orders ? salesBetween(orders, from, to) : []
  const previous = valid && orders ? salesBetween(orders, shift(from, -length), shift(from, -1)) : []
  const total = sum(rows, (o) => o.total)
  const was = sum(previous, (o) => o.total)
  const average = (list) => (list.length ? Math.round(sum(list, (o) => o.total) / list.length) : 0)
  const vs = length === 1 ? 'the day before' : `the ${length} days before`
  const gst = total - beforeGst(total)

  const lines = rows.flatMap((o) => o.lines)
  const amount = (line) => line.price * line.q
  const categoryOf = (line) => {
    const id = products?.find((p) => p.id === line.pid)?.categoryId
    return categories.find((c) => c.id === id)?.name ?? 'Other'
  }

  const tiles = [
    ['green', 'chart', 'Total sales', inr(total), trend(total, was, vs)],
    ['blue', 'bag', 'Orders', rows.length, trend(rows.length, previous.length, vs, String)],
    ['amber', 'tag', 'Average order', inr(average(rows)), trend(average(rows), average(previous), vs)],
    ['red', 'page', 'GST included', inr(gst), `At ${GST * 100}%, a sample rate`],
  ]

  const card = (title, body) => (
    <section className="card">
      <header><h2>{title}</h2></header>
      {body}
    </section>
  )

  return (
    <>
      <PageHeader
        title={label}
        hint={hint}
        actions={
          <button type="button" className="btn" onClick={() => exportCsv(rows)} disabled={!rows.length}>
            <Icon name="dl" /> Export CSV
          </button>
        }
      />

      {error && <LoadError message={error} onRetry={() => { stock.load(); sales.load() }} />}

      <div className="bar">
        <div className="seg" role="group" aria-label="Period">
          {presets.map(([key, name, start]) => (
            <button type="button" key={key} aria-pressed={from === start && to === now} onClick={() => { setFrom(start); setTo(now) }}>{name}</button>
          ))}
        </div>
        <span className="sp" />
        <label className="row small b">From <input type="date" value={from} max={now} style={{ width: 160 }} onChange={(e) => setFrom(e.target.value)} /></label>
        <label className="row small b">To <input type="date" value={to} max={now} style={{ width: 160 }} onChange={(e) => setTo(e.target.value)} /></label>
      </div>

      {!orders || !products ? (
        !error && <section className="card empty">Loading sales…</section>
      ) : !valid ? (
        <section className="card empty"><div className="b">Check the dates</div>Pick an end date on or after the start date.</section>
      ) : (
        <>
          <div className="kpis">
            {tiles.map(([tone, icon, name, value, note]) => (
              <div key={name} className={`card stat kpi ${tone}`}>
                <span className="kpi-top">
                  <small>{name}</small>
                  <span className="kpi-ic"><Icon name={icon} size={17} /></span>
                </span>
                <b className="num">{value}</b>
                <em>{note}</em>
              </div>
            ))}
          </div>

          {!rows.length ? (
            <section className="card empty">
              <div className="b">No sales in this period</div>
              {orders.length ? 'Try a longer period.' : 'Sales appear here once there are orders.'}
            </section>
          ) : (
            <div className="stack">
              <section className="card">
                <header>
                  <div>
                    <h2>{metric === 'sales' ? 'Sales' : 'Orders'} by day</h2>
                    {length > CHART_DAYS && <div className="small muted">The chart shows the last {CHART_DAYS} days.</div>}
                  </div>
                  <div className="seg">
                    {[['sales', 'Sales ₹'], ['orders', 'Orders']].map(([key, name]) => (
                      <button type="button" key={key} aria-pressed={metric === key} onClick={() => setMetric(key)}>{name}</button>
                    ))}
                  </div>
                </header>
                <SalesChart metric={metric} days={byDay(orders, length > CHART_DAYS ? shift(to, 1 - CHART_DAYS) : from, to)} />
              </section>
              <div className="half">
                {card('Sales by category', <RankBars rows={rank(lines, categoryOf, amount)} total={total} />)}
                {card('Top products', (
                  <table>
                    <thead><tr><th>Product</th><th className="r">Packs</th><th className="r">Sales</th></tr></thead>
                    <tbody>
                      {rank(lines, (l) => l.name, amount).map(([name, value], i) => (
                        <tr key={name}>
                          <td><span className="pos">{i + 1}</span>{name}</td>
                          <td className="r num">{sum(lines.filter((l) => l.name === name), (l) => l.q)}</td>
                          <td className="r num money">{inr(value)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ))}
                {card('How customers paid', <Donut rows={rank(rows, (o) => o.pay, (o) => o.total)} />)}
                {card('Where orders came from', <Donut rows={rank(rows, (o) => o.source, (o) => o.total)} />)}
                {card('GST summary', (
                  <table>
                    <tbody>
                      <tr><td>Taxable value</td><td className="r num">{inr(total - gst)}</td></tr>
                      <tr><td>GST at {GST * 100}% (sample rate)</td><td className="r num">{inr(gst)}</td></tr>
                      <tr><td className="b">Invoice total</td><td className="r num money">{inr(total)}</td></tr>
                    </tbody>
                  </table>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </>
  )
}
