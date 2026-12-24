import { useState } from 'react'
import ComboDrawer from '../components/ComboDrawer.jsx'
import CouponDrawer from '../components/CouponDrawer.jsx'
import Icon from '../components/Icon.jsx'
import LoadError from '../components/LoadError.jsx'
import PageHeader from '../components/PageHeader.jsx'
import { api } from '../lib/api.js'
import { useFetch } from '../lib/useFetch.js'
import { inr } from '../lib/products.js'
import { fail, toast } from '../lib/toast.js'

const describe = (c) => (c.type === 'percent' ? `${c.value}% off${c.max ? `, up to ${inr(c.max)}` : ''}` : c.type === 'flat' ? `${inr(c.value)} off` : 'Free delivery')

export default function Coupons({ label, hint }) {
  const [tab, setTab] = useState('coupons')
  const coupons = useFetch('/coupons')
  const combos = useFetch('/combos')
  const products = useFetch('/products')
  const [editing, setEditing] = useState(null) // { kind, item }

  async function toggle(c) {
    try {
      await api(`/coupons/${c.code}/active`, { method: 'PATCH', body: { active: !c.active } })
      toast(`${c.code} is ${c.active ? 'off' : 'live'}`)
      coupons.load()
    } catch (err) {
      fail(err.message)
    }
  }

  const names = new Map((products.data ?? []).map((p) => [p.id, p.name]))
  const current = tab === 'coupons' ? coupons : combos

  return (
    <>
      <PageHeader
        title={label}
        hint={hint}
        actions={<button type="button" className="btn primary" onClick={() => setEditing({ kind: tab, item: null })}><Icon name="plus" /> Add {tab === 'coupons' ? 'coupon' : 'combo'}</button>}
      />
      <div className="bar">
        <div className="seg" role="group" aria-label="Show">
          <button type="button" aria-pressed={tab === 'coupons'} onClick={() => setTab('coupons')}>Coupons</button>
          <button type="button" aria-pressed={tab === 'combos'} onClick={() => setTab('combos')}>Combos</button>
        </div>
      </div>
      {current.error && <LoadError message={current.error} onRetry={current.load} />}
      {!current.data ? (
        !current.error && <section className="card empty">Loading…</section>
      ) : current.data.length === 0 ? (
        <section className="card empty"><div className="b">Nothing here yet</div>Use “Add” to create the first one.</section>
      ) : tab === 'coupons' ? (
        <section className="card">
          <table className="stackable">
            <thead><tr><th>Code</th><th>Offer</th><th>Minimum order</th><th>Used</th><th>Live</th></tr></thead>
            <tbody>
              {current.data.map((c) => (
                <tr key={c.code}>
                  <td><button type="button" className="link b" onClick={() => setEditing({ kind: 'coupons', item: c })}>{c.code}</button>{c.firstOrderOnly && <div className="small faint">First order only</div>}</td>
                  <td>{describe(c)}<div className="small faint">{c.desc}</div></td>
                  <td className="num">{c.min ? inr(c.min) : 'None'}</td>
                  <td className="num">{c.used ?? 0}</td>
                  <td><input type="checkbox" className="sw" checked={!!c.active} aria-label={`${c.code} is live`} onChange={() => toggle(c)} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ) : (
        <section className="card">
          <table className="stackable">
            <thead><tr><th>Combo</th><th>Products</th><th>Price</th><th>Status</th></tr></thead>
            <tbody>
              {current.data.map((c) => (
                <tr key={c.id}>
                  <td><button type="button" className="link b" onClick={() => setEditing({ kind: 'combos', item: c })}>{c.name}</button><div className="small faint">{c.desc}</div></td>
                  <td className="small">{c.items.map((id) => names.get(id) ?? 'Deleted product').join(', ')}</td>
                  <td className="num">{inr(c.price)}</td>
                  <td><span className={`pill ${c.active !== false ? 'green' : ''}`}>{c.active !== false ? 'Live' : 'Off'}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
      {editing?.kind === 'coupons' && <CouponDrawer key={editing.item?.code ?? 'new'} coupon={editing.item} onClose={() => setEditing(null)} onChanged={coupons.load} />}
      {editing?.kind === 'combos' && products.data && <ComboDrawer key={editing.item?.id ?? 'new'} combo={editing.item} products={products.data} onClose={() => setEditing(null)} onChanged={combos.load} />}
    </>
  )
}
