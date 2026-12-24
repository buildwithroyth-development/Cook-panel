import { useContext, useState } from 'react'
import { Link } from 'react-router-dom'
import ProductImage from './ProductImage.jsx'
import { IMG, backImage } from '../lib/images.js'
import { QuickViewContext } from './quickViewContext.js'
import { cart, wish, stockOf, qtyInCart, category } from '../lib/shop.js'
import { useStored, EMPTY_LIST } from '../lib/store.js'
import { inr } from '../lib/format.js'
import { toast } from '../lib/toast.js'

function QtyControl({ product }) {
  useStored('cart', EMPTY_LIST)
  const q = qtyInCart(product.id), max = stockOf(product)
  if (max <= 0 && !q) return <span className="qc"><button className="btn sm" disabled>Out of stock</button></span>
  const step = d => {
    cart.set(product.id, 0, q + d)
    if (q + d <= 0) toast('Removed from cart')
  }
  return (
    <span className="qc">
      {q ? (
        <span className="step">
          <button type="button" aria-label="Remove one" onClick={() => step(-1)}>−</button>
          <b aria-live="polite">{q}</b>
          <button type="button" aria-label="Add one" onClick={() => cart.add(product.id)} disabled={q >= max}>+</button>
        </span>
      ) : <button className="btn sm" onClick={() => cart.add(product.id)}>Add to cart</button>}
    </span>
  )
}

/* The image that replaces the pack while the mouse is over the card. */
function HoverImage({ product: p }) {
  const [failed, setFailed] = useState(null)
  const src = p.img2 && failed !== p.id ? IMG(p.img2) : backImage(p)
  return <img className="pc-alt" loading="lazy" alt="" aria-hidden="true" src={src} onError={() => setFailed(p.id)} />
}

export default function ProductCard({ product: p }) {
  const quickView = useContext(QuickViewContext)
  const liked = useStored('wish', EMPTY_LIST).includes(p.id)
  const v = p.variants[0], save = v.mrp ? v.mrp - v.p : 0, left = stockOf(p)
  return (
    <article className="pc">
      <div className="pc-top">
        <Link to={`/product/${p.id}`} className="pc-img"><ProductImage product={p} /><HoverImage product={p} /></Link>
        {left <= 10 && <span className="pc-few">{left <= 0 ? 'Sold out' : `Only ${left} left`}</span>}
        <button type="button" className={'wish' + (liked ? ' on' : '')} onClick={() => wish.toggle(p.id)} title="Add to wishlist" aria-label={`Add ${p.name} to wishlist`} aria-pressed={liked}>♥</button>
        <button type="button" className="pc-qv" onClick={() => quickView(p)} aria-label={`Quick view of ${p.name}`}>
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></svg>
          <span>Quick view</span>
        </button>
      </div>
      <span className="pc-ledge" aria-hidden="true" />
      <div className="pc-body">
        <p className="pc-cat">{category(p.cat)?.name}</p>
        <h3><Link to={`/product/${p.id}`}>{p.name}</Link></h3>
        <p className="pc-rate">{p.reviews ? <><i aria-hidden="true">★</i> {p.rating.toFixed(1)} <small>({p.reviews} review{p.reviews > 1 ? 's' : ''})</small></> : <small>{p.offerTag || 'Freshly made'}</small>}</p>
        <p className="pc-price"><b>{inr(v.p)}</b>{save > 0 && <><s>{inr(v.mrp)}</s><em>Save {inr(save)}</em></>}</p>
        <QtyControl product={p} />
      </div>
    </article>
  )
}
