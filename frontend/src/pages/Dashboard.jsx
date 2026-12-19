import { Link, useNavigate } from 'react-router-dom'
import OrderTable from '../components/OrderTable.jsx'
import { Chart, Empty, StockPill, Thumb } from '../components/ui.jsx'
import { TODAY } from '../data/seed.js'
import { useStore } from '../lib/store.js'
import { todo, sold, daily, lowPacks } from '../lib/derived.js'
import { inr, sum } from '../lib/format.js'
import { openDrawer } from '../lib/drawer.js'

const WEEK_FROM = (() => { const d = new Date(TODAY + 'T00:00Z'); d.setUTCDate(d.getUTCDate() - 6); return d.toISOString().slice(0, 10) })()
const hello = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening' }

export default function Dashboard() {
  const { state } = useStore(), navigate = useNavigate()
  const { orders, products } = state
  const waiting = todo(orders), today = orders.filter(o => o.date === TODAY && sold(o)), week = daily(orders, WEEK_FROM, TODAY), low = lowPacks(products)
  const dateLabel = new Date(TODAY + 'T00:00').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })

  return (
    <>
      <section className="hero">
        <div>
          <p className="eyebrow">{dateLabel}</p>
          <h1>{hello()}, <em>here is today</em></h1>
          <p>{waiting.length} orders are waiting to be delivered.</p>
        </div>
        <span className="row">
          <button type="button" className="btn gold" onClick={() => openDrawer('orderForm', { id: 'new' })}>New order</button>
          <button type="button" className="btn gold" onClick={() => navigate('/orders?tab=todo')}>View orders</button>
        </span>
      </section>

      <div className="card stats">
        <button type="button" className="stat green" onClick={() => navigate(`/reports?from=${TODAY}&to=${TODAY}`)}><small>Today's sales</small><b className="num">{inr(sum(today, o => o.total))}</b><em>{today.length} orders so far</em></button>
        <button type="button" className="stat blue" onClick={() => navigate(`/reports?from=${WEEK_FROM}&to=${TODAY}`)}><small>Last 7 days</small><b className="num">{inr(sum(week, d => d[1]))}</b><em>Including today</em></button>
        <button type="button" className="stat amber" onClick={() => navigate('/orders?tab=todo')}><small>To deliver</small><b className="num">{waiting.length}</b><em>{orders.filter(o => o.status === 'New').length} not confirmed yet</em></button>
        <button type="button" className="stat red" onClick={() => navigate('/inventory?tab=low')}><small>Low stock</small><b className="num">{low.length}</b><em>Packs with 25 or fewer</em></button>
      </div>

      <div className="two">
        <div className="stack">
          <section className="card"><header><h2>Orders to deliver</h2><Link className="link" to="/orders">All orders</Link></header><OrderTable orders={waiting} /></section>
          <section className="card"><header><h2>Sales, last 7 days</h2><Link className="link" to="/reports">Reports</Link></header><Chart rows={week} /></section>
        </div>
        <section className="card">
          <header><h2>Running low</h2><Link className="link" to="/inventory">Manage stock</Link></header>
          {low.length ? (
            <table><tbody>
              {low.slice(0, 8).map(({ p, z }) => (
                <tr key={p.id + z.w} onClick={() => openDrawer('product', { id: p.id })} style={{ cursor: 'pointer' }}>
                  <td><div className="prod"><Thumb src={p.img} /><div><div className="b">{p.name}</div><div className="small faint">{z.w}</div></div></div></td>
                  <td className="r"><StockPill n={z.stock} /></td>
                </tr>
              ))}
            </tbody></table>
          ) : <Empty title="All stocked up">Nothing is running low.</Empty>}
        </section>
      </div>
    </>
  )
}
