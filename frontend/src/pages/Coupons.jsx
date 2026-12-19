import Icon from '../components/Icon.jsx'
import { Head, Pill, Switch, Empty } from '../components/ui.jsx'
import { useStore, update } from '../lib/store.js'
import { discount, couponState } from '../lib/derived.js'
import { inr, sum } from '../lib/format.js'
import { openDrawer } from '../lib/drawer.js'
import { toast } from '../lib/toast.js'

const toggle = (list, i, on) => update(s => { const x = s[list][i]; x.on = on; toast((x.name || x.code) + (on ? ' is on' : ' is off')) })

export default function Coupons() {
  const { state: { coupons, combos, products } } = useStore()
  const prod = id => products.find(p => p.id === id)
  return (
    <>
      <Head title="Coupons & combos" sub="Live coupons and combos show on the Offers page.">
        <button type="button" className="btn" onClick={() => openDrawer('combo', { i: 'new' })}><Icon n="plus" />New combo</button>
        <button type="button" className="btn primary" onClick={() => openDrawer('coupon', { i: 'new' })}><Icon n="plus" />Create coupon</button>
      </Head>
      <div className="stack">
        <section className="card">
          <header><h2>Coupons</h2></header>
          {coupons.length ? (
            <table className="stackable">
              <thead><tr><th>Code</th><th>Discount</th><th>Minimum order</th><th>Used</th><th>Status</th><th className="r">On</th><th /></tr></thead>
              <tbody>
                {coupons.map((c, i) => {
                  const [label, tone] = couponState(c)
                  return (
                    <tr key={c.code}>
                      <td><span className="code">{c.code}</span></td>
                      <td className="money">{discount(c)}</td>
                      <td className="num hide-s">{inr(c.min)}</td>
                      <td className="num hide-s">{c.used}{c.limit ? ' of ' + c.limit : ''}</td>
                      <td><Pill tone={tone}>{label}</Pill></td>
                      <td className="r"><Switch on={c.on} label={'Activate ' + c.code} onChange={v => toggle('coupons', i, v)} /></td>
                      <td className="r"><button type="button" className="btn sm" onClick={() => openDrawer('coupon', { i })}>Edit</button></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          ) : <Empty title="No coupons">Create one to offer a discount.</Empty>}
        </section>
        <section className="card">
          <header><h2>Combo packs</h2></header>
          {combos.length ? (
            <table className="stackable">
              <thead><tr><th>Combo</th><th>Price</th><th>Includes</th><th>Customer saves</th><th className="r">On</th><th /></tr></thead>
              <tbody>
                {combos.map((c, i) => {
                  const items = c.items.map(prod).filter(Boolean), full = sum(items, p => p.sizes[0].price)
                  return (
                    <tr key={c.name + i}>
                      <td className="b">{c.name}</td>
                      <td className="num money">{inr(c.price)}</td>
                      <td className="hide-s small muted">{items.map(p => p.name).join(' + ')}</td>
                      <td className="hide-s num">{inr(Math.max(0, full - c.price))}</td>
                      <td className="r"><Switch on={c.on} label={'Show ' + c.name} onChange={v => toggle('combos', i, v)} /></td>
                      <td className="r"><button type="button" className="btn sm" onClick={() => openDrawer('combo', { i })}>Edit</button></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          ) : <Empty title="No combos">Create one to sell products together.</Empty>}
        </section>
      </div>
    </>
  )
}
