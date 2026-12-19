import Icon from '../components/Icon.jsx'
import { Head, Chart, HBars } from '../components/ui.jsx'
import { TODAY } from '../data/seed.js'
import { useStore } from '../lib/store.js'
import { sold, daily, rank } from '../lib/derived.js'
import { inr, sum, csv } from '../lib/format.js'
import { toast } from '../lib/toast.js'
import useParam from '../lib/useParam.js'

const WEEK_FROM = (() => { const d = new Date(TODAY + 'T00:00Z'); d.setUTCDate(d.getUTCDate() - 6); return d.toISOString().slice(0, 10) })()

export default function Reports() {
  const { state: { orders, products, coupons } } = useStore()
  const [from, setFrom] = useParam('from', WEEK_FROM)
  const [to, setTo] = useParam('to', TODAY)
  const rows = orders.filter(o => o.date >= from && o.date <= to && sold(o)), total = sum(rows, o => o.total), gst = Math.round(total - total / 1.05)
  const lines = rows.flatMap(o => o.lines), amount = l => l.price * l.q, catOf = l => products.find(p => p.id === l.pid)?.cat || 'Other'

  const exportCsv = () => {
    csv('sales-report.csv', [['Order', 'Date', 'Customer', 'Payment', 'Taxable value', 'GST', 'Total'],
      ...rows.map(o => [o.id, o.date, o.name, o.pay, (o.total / 1.05).toFixed(2), (o.total - o.total / 1.05).toFixed(2), o.total])])
    toast('Report exported')
  }

  return (
    <>
      <Head title="Reports" sub="Cancelled and refunded orders are left out.">
        <button type="button" className="btn" onClick={exportCsv}><Icon n="dl" />Export CSV</button>
      </Head>
      <div className="bar">
        <label className="row small b">From <input type="date" value={from} max={TODAY} onChange={e => e.target.value && setFrom(e.target.value)} style={{ width: 160 }} /></label>
        <label className="row small b">To <input type="date" value={to} max={TODAY} onChange={e => e.target.value && setTo(e.target.value)} style={{ width: 160 }} /></label>
      </div>
      <div className="card stats">
        <div className="stat green"><small>Total sales</small><b className="num">{inr(total)}</b></div>
        <div className="stat blue"><small>Orders</small><b className="num">{rows.length}</b></div>
        <div className="stat amber"><small>Average order</small><b className="num">{inr(rows.length ? total / rows.length : 0)}</b></div>
        <div className="stat red"><small>GST included (5%)</small><b className="num">{inr(gst)}</b></div>
      </div>
      <div className="stack">
        <section className="card"><header><h2>Sales by day</h2></header><Chart rows={daily(orders, from, to)} /></section>
        <div className="half">
          <section className="card"><header><h2>By category</h2></header><div className="pad"><HBars rows={rank(lines, catOf, amount)} /></div></section>
          <section className="card"><header><h2>Top products</h2></header><div className="pad"><HBars rows={rank(lines, l => l.name, amount)} /></div></section>
          <section className="card"><header><h2>Coupon usage, all time</h2></header><div className="pad"><HBars rows={[...coupons].sort((a, b) => b.used - a.used).map(c => [c.code, c.used])} format={v => v + ' uses'} /></div></section>
          <section className="card"><header><h2>GST summary</h2></header>
            <table><tbody>
              <tr><td>Taxable value</td><td className="r num">{inr(total - gst)}</td></tr>
              <tr><td>GST at 5% (sample rate)</td><td className="r num">{inr(gst)}</td></tr>
              <tr><td className="b">Invoice total</td><td className="r num money">{inr(total)}</td></tr>
            </tbody></table>
          </section>
        </div>
      </div>
    </>
  )
}
