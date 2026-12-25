import { useEffect, useState } from 'react'
import { ComboDrawer, CouponDrawer } from '../components/CouponDrawers.jsx'
import Icon from '../components/Icon.jsx'
import LoadError from '../components/LoadError.jsx'
import PageHeader from '../components/PageHeader.jsx'
import { Empty, Kpi, LocalNote, Seg, Switch } from '../components/ui.jsx'
import { api } from '../lib/api.js'
import { useCatalogue } from '../lib/catalogue.js'
import { useLocal } from '../lib/local.js'
import { daysTo, inr, today } from '../lib/products.js'
import { fail } from '../lib/toast.js'

// The server calls the on/off switch "active".
const fromServer = (c) => ({ ...c, on: c.active !== false })
const toServer = ({ name, desc = '', price, items, on }) => ({ name, desc, price, items, active: on })

const discount = (c) => (c.type === 'flat' ? `Flat ${inr(c.value)} off` : `${c.value}% off${c.max ? `, up to ${inr(c.max)}` : ''}`)

// [words, tone] for a coupon's state today.
function state(c) {
  const now = today()
  if (!c.on) return ['Off', '']
  if (c.end && c.end < now) return ['Expired', 'red']
  if (c.start && c.start > now) return ['Scheduled', 'blue']
  if (c.limit && c.used >= c.limit) return ['Used up', 'red']
  return ['Live', 'green']
}
const isLive = (c) => state(c)[0] === 'Live'
const ending = (c) => isLive(c) && c.end && daysTo(c.end) <= 30

export default function Coupons({ label, hint }) {
  const { products } = useCatalogue()
  const [coupons, setCoupons] = useLocal('coupons', [])
  const [loaded, setCombos] = useState(null) // combos are saved on the server
  const [comboError, setComboError] = useState('')
  const combos = loaded ?? []

  function loadCombos() {
    setComboError('')
    api('/combos').then((list) => setCombos(list.map(fromServer)), (err) => setComboError(err.message))
  }
  useEffect(loadCombos, [])

  async function saveCombo(combo, item) {
    const saved = fromServer(await api(combo ? `/combos/${combo.id}` : '/combos', { method: combo ? 'PUT' : 'POST', body: toServer(item) }))
    setCombos((all) => (combo ? all.map((x) => (x.id === saved.id ? saved : x)) : [saved, ...(all ?? [])]))
  }
  async function removeCombo(combo) {
    await api(`/combos/${combo.id}`, { method: 'DELETE' })
    setCombos((all) => all.filter((x) => x.id !== combo.id))
  }
  const [tab, setTab] = useState('all')
  const [editing, setEditing] = useState(null) // { kind: 'coupon' | 'combo', index: number | 'new' }

  const tabs = [
    ['all', 'All', () => true],
    ['live', 'Live', isLive],
    ['ending', 'Ending soon', ending],
    ['stopped', 'Not live', (c) => !isLive(c)],
  ]
  const shown = coupons.map((c, i) => [c, i]).filter(([c]) => tabs.find(([key]) => key === tab)[2](c))
  const replace = (list, index, item) => (index === 'new' ? [...list, item] : list.map((x, i) => (i === index ? item : x)))
  const drop = (list, index) => list.filter((_, i) => i !== index)

  return (
    <>
      <PageHeader
        title={label}
        hint={hint}
        actions={
          <>
            <button type="button" className="btn" onClick={() => setEditing({ kind: 'combo', index: 'new' })}><Icon name="plus" />New combo</button>
            <button type="button" className="btn primary" onClick={() => setEditing({ kind: 'coupon', index: 'new' })}><Icon name="plus" />Create coupon</button>
          </>
        }
      />
      <LocalNote>Coupons are saved on this computer only for now. Combos are saved on the server and reach the website.</LocalNote>
      {comboError && <LoadError message={comboError} onRetry={loadCombos} />}
      <div className="kpis">
        <Kpi tone="green" icon="tag" label="Live coupons" value={coupons.filter(isLive).length} note="Shoppers can use these" onClick={() => setTab('live')} pressed={tab === 'live'} />
        <Kpi tone="amber" icon="warn" label="Ending soon" value={coupons.filter(ending).length} note="Within 30 days" onClick={() => setTab('ending')} pressed={tab === 'ending'} />
        <Kpi tone="blue" icon="chart" label="Coupon uses" value={coupons.reduce((n, c) => n + c.used, 0)} note="All time" />
        <Kpi tone="violet" icon="box" label="Combos on show" value={combos.filter((c) => c.on).length} note={`Of ${combos.length}`} />
      </div>
      <div className="bar">
        <Seg tabs={tabs.map(([key, name, test]) => [key, name, coupons.filter(test).length])} value={tab} onChange={setTab} />
      </div>

      <div className="stack">
        <section className="card">
          <header><h2>Coupons</h2></header>
          {shown.length === 0 ? (
            <Empty title="No coupons here" note="Try another tab, or create one." />
          ) : (
            <table className="stackable">
              <thead>
                <tr><th>Code</th><th>Discount</th><th>Minimum order</th><th>Used</th><th>Ends</th><th>Status</th><th className="r">On</th><th /></tr>
              </thead>
              <tbody>
                {shown.map(([c, i]) => {
                  const [words, tone] = state(c)
                  return (
                    <tr key={c.code}>
                      <td><span className="code">{c.code}</span></td>
                      <td className="money">{discount(c)}</td>
                      <td className="num hide-s">{c.min ? inr(c.min) : '—'}</td>
                      <td className="hide-s">
                        {c.limit ? (
                          <>
                            <div className="num">{c.used} of {c.limit}</div>
                            <span className="meter" role="img" aria-label={`${Math.round((c.used / c.limit) * 100)}% used`}><i style={{ width: `${Math.min(100, (c.used / c.limit) * 100)}%` }} /></span>
                          </>
                        ) : (
                          <><span className="num">{c.used}</span> <span className="faint small">no limit</span></>
                        )}
                      </td>
                      <td className="hide-s">
                        {c.end ? (
                          <>
                            <div className="num">{c.end}</div>
                            {ending(c) && <span className="tg amber">{daysTo(c.end)} days left</span>}
                          </>
                        ) : (
                          <span className="faint">No end date</span>
                        )}
                      </td>
                      <td><span className={`pill ${tone}`}>{words}</span></td>
                      <td className="r"><Switch checked={c.on} label={`Activate ${c.code}`} onChange={(on) => setCoupons((all) => all.map((x, k) => (k === i ? { ...x, on } : x)))} /></td>
                      <td className="r"><button type="button" className="btn sm" onClick={() => setEditing({ kind: 'coupon', index: i })}>Edit</button></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </section>

        <section className="card">
          <header><h2>Combo packs</h2></header>
          {!loaded ? (
            <Empty title={comboError ? 'Combos not loaded' : 'Loading combos…'} note={comboError} />
          ) : combos.length === 0 ? (
            <Empty title="No combos" note="Bundle two or more products at one price." />
          ) : (
            <table className="stackable">
              <thead>
                <tr><th>Combo</th><th>Price</th><th>Includes</th><th>Customer saves</th><th className="r">On</th><th /></tr>
              </thead>
              <tbody>
                {combos.map((c, i) => {
                  const items = c.items.map((id) => products?.find((p) => p.id === id)).filter(Boolean)
                  const full = items.reduce((n, p) => n + (p.sizes[0]?.price ?? 0), 0)
                  const save = Math.max(0, full - c.price)
                  return (
                    <tr key={c.id}>
                      <td className="b">{c.name}</td>
                      <td className="num money">{inr(c.price)}</td>
                      <td className="hide-s small muted">{items.map((p) => p.name).join(' + ') || '—'}</td>
                      <td className="hide-s num">{inr(save)} <span className="faint small">({full ? Math.round((save / full) * 100) : 0}%)</span></td>
                      <td className="r"><Switch checked={c.on} label={`Show ${c.name}`} onChange={(on) => saveCombo(c, { ...c, on }).catch((err) => fail(err.message))} /></td>
                      <td className="r"><button type="button" className="btn sm" onClick={() => setEditing({ kind: 'combo', index: i })}>Edit</button></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </section>
      </div>

      {editing?.kind === 'coupon' && (
        <CouponDrawer
          coupon={editing.index === 'new' ? null : coupons[editing.index]}
          codes={coupons.map((c) => c.code)}
          onSave={(item) => setCoupons((all) => replace(all, editing.index, item))}
          onDelete={() => setCoupons((all) => drop(all, editing.index))}
          onClose={() => setEditing(null)}
        />
      )}
      {editing?.kind === 'combo' && (
        <ComboDrawer
          combo={editing.index === 'new' ? null : combos[editing.index]}
          products={products ?? []}
          onSave={(item) => saveCombo(combos[editing.index], item)}
          onDelete={() => removeCombo(combos[editing.index])}
          onClose={() => setEditing(null)}
        />
      )}
    </>
  )
}
