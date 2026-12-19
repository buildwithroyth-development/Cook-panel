import { Thumb, CatTag, StockPill, Switch, Tag } from './ui.jsx'
import { inr } from '../lib/format.js'
import { sellPrice, offerLive, stockOf, LOW } from '../lib/derived.js'
import { openDrawer } from '../lib/drawer.js'
import { update } from '../lib/store.js'
import { toast } from '../lib/toast.js'

export function setProductOn(id, on) {
  update(s => { const p = s.products.find(x => x.id === id); p.on = on; toast(p.name + (on ? ' is on' : ' is off')) })
}

export default function ProductTable({ products, cats }) {
  const open = id => openDrawer('product', { id })
  return (
    <table className="stackable">
      <thead><tr><th>Product</th><th>Price</th><th>Category</th><th>Stock</th><th className="r">On website</th></tr></thead>
      <tbody>
        {products.map(p => {
          const z = p.sizes[0], now = sellPrice(p, z), was = now < z.price ? (z.mrp || z.price) : z.mrp, low = Math.min(...p.sizes.map(s => s.stock))
          return (
            <tr key={p.id} onClick={() => open(p.id)} style={{ cursor: 'pointer' }}>
              <td><div className="prod"><Thumb src={p.img} /><div>
                <button type="button" className="b" style={{ textAlign: 'left' }} onClick={e => { e.stopPropagation(); open(p.id) }}>{p.name}</button>
                <div className="small faint">{p.sizes.map(s => s.w).join(' · ')}</div>
              </div></div></td>
              <td className="num"><span className="money">{inr(now)}</span> {was ? <s className="faint small">{inr(was)}</s> : null}
                {offerLive(p.offer) && <><br /><Tag tone="green">{p.offer.pct}% off</Tag></>}</td>
              <td className="hide-s"><CatTag cat={p.cat} cats={cats} /></td>
              <td><StockPill n={low <= LOW ? low : stockOf(p)} /></td>
              <td className="r" onClick={e => e.stopPropagation()}><Switch on={p.on} label={'Show ' + p.name + ' on website'} onChange={v => setProductOn(p.id, v)} /></td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
