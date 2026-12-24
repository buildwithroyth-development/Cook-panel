import { Link } from 'react-router-dom'
import ProductImage from './ProductImage.jsx'
import { COMBOS } from '../data/catalog.js'
import { addCombo, comboWas, missingFromCombo, prod, stockOf } from '../lib/shop.js'
import { useStored, EMPTY_LIST } from '../lib/store.js'
import { inr } from '../lib/format.js'

/* One combo: its packs standing on a shelf, and the bill for taking them together. */
function Combo({ combo }) {
  const packs = combo.items.map(prod)
  const was = comboWas(combo), save = was - combo.price
  const missing = missingFromCombo(combo)
  const soldOut = missing.some(id => stockOf(prod(id), 0) < 1)
  const have = packs.length - missing.length

  return (
    <article className="cmb">
      <div className="cmb-side">
        <h3>{combo.name}</h3>
        {combo.desc && combo.desc !== packs.map(p => p.name).join(' + ') && <p className="cmb-desc">{combo.desc}</p>}
        <ul className="cmb-shelf">
          {packs.map(p => (
            <li key={p.id} className={missing.includes(p.id) ? '' : 'in'}>
              <Link to={`/product/${p.id}`}>
                <span className="cmb-pack"><ProductImage product={p} /></span>
                <span className="cmb-name">{p.name}</span>
                <span className="cmb-price">{inr(p.variants[0].p)}{!missing.includes(p.id) && <em>In cart</em>}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div className="cmb-bill">
        {save > 0 && (
          <dl>
            <div><dt>Bought separately</dt><dd><s>{inr(was)}</s></dd></div>
            <div className="cmb-save"><dt>You save</dt><dd>{inr(save)}</dd></div>
          </dl>
        )}
        <p className="cmb-total"><span>Combo price</span><b>{inr(Math.min(combo.price, was))}</b></p>
        {!missing.length ? (
          <>
            <p className="cmb-done">All {packs.length} packs are in your cart.</p>
            <Link className="btn" to="/cart">View cart</Link>
          </>
        ) : (
          <button className="btn" disabled={soldOut} onClick={() => addCombo(combo)}>
            {soldOut ? 'Sold out for now' : have ? `Add the other ${missing.length === 1 ? 'pack' : `${missing.length} packs`}` : `Add all ${packs.length} to cart`}
          </button>
        )}
      </div>
    </article>
  )
}

/* Used on the home page and the Offers page. */
export default function Combos() {
  useStored('cart', EMPTY_LIST)
  if (!COMBOS.length) return <p className="cmb-none">No combo packs right now. New ones show up here as soon as the kitchen adds them.</p>
  return <div className="cmbs">{COMBOS.map(c => <Combo key={c.id} combo={c} />)}</div>
}
