import { Link, useNavigate } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import LoadError from '../components/LoadError.jsx'
import { HBars, WeekChart } from '../components/charts.jsx'
import { StockPill } from '../components/table.jsx'
import { useCatalogue } from '../lib/catalogue.js'
import StatusSelect from '../components/StatusSelect.jsx'
import { useAutoRefresh, amountDue, byDay, isToDo, niceDay, rank, salesBetween, shift, sum, trend, useOrders } from '../lib/orders.js'
import { LOW_STOCK, inr, today } from '../lib/products.js'

function greeting() {
  const hour = new Date().getHours()
  return hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
}

function Empty({ title, note }) {
  return (
    <div className="empty">
      <div className="b">{title}</div>
      {note}
    </div>
  )
}

export default function Dashboard() {
  const navigate = useNavigate()
  const stock = useCatalogue()
  const sales = useOrders()
  const error = stock.error || sales.error
  const { orders } = sales
  const { products } = stock
  useAutoRefresh(sales.load)

  if (!orders || !products) {
    return error ? (
      <LoadError message={error} onRetry={() => { stock.load(); sales.load() }} />
    ) : (
      <section className="card empty">Loading today…</section>
    )
  }

  const now = today()
  const week = byDay(orders, shift(now, -6), now)
  const weekTotal = sum(week, (d) => d.sales)
  const weekBefore = sum(salesBetween(orders, shift(now, -13), shift(now, -7)), (o) => o.total)
  const todayTotal = week[6].sales
  const toDo = orders.filter(isToDo)
  const unpaid = orders.filter((o) => amountDue(o) > 0)
  const low = products
    .flatMap((product) => product.sizes.map((size) => ({ product, size })))
    .filter((p) => p.size.stock <= LOW_STOCK)
    .sort((a, b) => a.size.stock - b.size.stock)
  const top = rank(salesBetween(orders, week[0].date, now).flatMap((o) => o.lines), (l) => l.name, (l) => l.price * l.q).slice(0, 5)

  const tiles = [
    ['green', 'chart', "Today's sales", inr(todayTotal), trend(todayTotal, week[5].sales, 'yesterday'), '/reports', { range: 'today' }],
    ['blue', 'bag', 'Orders to do', toDo.length, toDo.length ? 'Waiting for delivery' : 'Nothing waiting', '/orders'],
    ['amber', 'tag', 'Money to collect', inr(sum(unpaid, amountDue)), `From ${unpaid.length} order${unpaid.length === 1 ? '' : 's'}`, '/orders', { unpaid: true }],
    ['red', 'warn', 'Low stock', low.length, `Packs with ${LOW_STOCK} or fewer`, '/inventory', { tile: 'low' }],
  ]

  return (
    <>
      <section className="hero slim">
        <div>
          <p className="eyebrow">{new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
          <h1>{greeting()}, <em>here is today</em></h1>
        </div>
        <Link className="btn gold" to="/orders">View orders</Link>
      </section>

      {error && <LoadError message={error} onRetry={() => { stock.load(); sales.load() }} />}

      <div className="kpis">
        {tiles.map(([tone, icon, label, value, note, to, state]) => (
          <button type="button" key={label} className={`card stat kpi ${tone}`} onClick={() => navigate(to, { state })}>
            <span className="kpi-top">
              <small>{label}</small>
              <span className="kpi-ic"><Icon name={icon} size={17} /></span>
            </span>
            <b className="num">{value}</b>
            <em>{note}</em>
          </button>
        ))}
      </div>

      <div className="two">
        <div className="stack">
          <section className="card">
            <header>
              <h2>Orders to do <span className="n num">{toDo.length}</span></h2>
              <Link className="link" to="/orders">All orders</Link>
            </header>
            {toDo.length === 0 ? (
              <Empty title="All done" note="No orders are waiting." />
            ) : (
              <table className="stackable">
                <thead><tr><th>Order</th><th>Customer</th><th>Amount</th><th>Status</th></tr></thead>
                <tbody>
                  {toDo.map((o) => (
                    <tr key={o.id}>
                      <td><div className="b">#{o.id}</div><div className="small faint">{niceDay(o.date)}, {o.time}</div></td>
                      <td>
                        <div className="b">{o.name}</div>
                        <div className="small faint">{o.lines[0]?.name} × {o.lines[0]?.q}{o.lines.length > 1 && ` +${o.lines.length - 1} more`}</div>
                      </td>
                      <td className="num b">{inr(o.total)}</td>
                      <td><StatusSelect order={o} onChanged={sales.load} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
          <section className="card">
            <header>
              <div>
                <h2>Sales, last 7 days</h2>
                <div className="small muted"><b className="num">{inr(weekTotal)}</b> · {trend(weekTotal, weekBefore, 'the week before')}</div>
              </div>
              <Link className="link" to="/reports">Reports</Link>
            </header>
            <WeekChart days={week} />
          </section>
        </div>

        <div className="stack">
          <section className="card">
            <header>
              <h2>Running low</h2>
              <Link className="link" to="/inventory" state={{ tile: 'low' }}>Manage stock</Link>
            </header>
            {low.length === 0 ? (
              <Empty title="All stocked up" note="Nothing is running low." />
            ) : (
              <table>
                <tbody>
                  {low.slice(0, 6).map(({ product, size }) => (
                    <tr key={`${product.id}|${size.w}`}>
                      <td>
                        <div className="prod">
                          {product.image ? <img className="thumb" src={product.image} alt="" /> : <span className="thumb" />}
                          <div><div className="b">{product.name}</div><div className="small faint">{size.w}</div></div>
                        </div>
                      </td>
                      <td className="r"><StockPill count={size.stock} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
          <section className="card">
            <header><h2>Top products this week</h2></header>
            <div className="pad top5"><HBars rows={top} /></div>
          </section>
        </div>
      </div>
    </>
  )
}
