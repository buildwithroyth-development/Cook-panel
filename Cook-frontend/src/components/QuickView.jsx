import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import ProductImage from './ProductImage.jsx'
import { cart, stockOf, category } from '../lib/shop.js'
import { inr, stars } from '../lib/format.js'

export default function QuickView({ product: p, onClose }) {
  const [picked, setV] = useState(0)
  const v = Math.min(picked, p.variants.length - 1)
  const [qty, setQty] = useState(1)
  const [on, setOn] = useState(false)
  const x = p.variants[v], stock = stockOf(p, v), q = Math.min(qty, Math.max(1, stock))

  // pointer closes fade out; the Escape key closes at once
  const timer = useRef()
  const close = () => { setOn(false); timer.current = setTimeout(onClose, 220) }
  useEffect(() => () => clearTimeout(timer.current), [])

  useEffect(() => {
    const frame = requestAnimationFrame(() => setOn(true))
    const esc = e => { if (e.key === 'Escape') onClose() }
    addEventListener('keydown', esc)
    return () => { cancelAnimationFrame(frame); removeEventListener('keydown', esc) }
  }, [onClose])

  return (
    <div className={'qv-ov' + (on ? ' on' : '')} role="dialog" aria-modal="true" aria-label={p.name} onClick={e => { if (e.target === e.currentTarget) close() }}>
      <div className="qv">
        <button type="button" className="qv-x" aria-label="Close" onClick={close}>✕</button>
        <div className="qv-img"><ProductImage product={p} /></div>
        <div className="qv-t">
          <small>{category(p.cat)?.name}</small>
          <h2>{p.name}</h2>
          <div className="stars">{p.reviews ? <>{stars(p.rating)} <span className="meta">{p.rating} · {p.reviews} review{p.reviews > 1 ? 's' : ''}</span></> : <span className="meta">No reviews yet</span>}</div>
          <div className="qv-p">{inr(x.p)}{x.mrp && <><s>{inr(x.mrp)}</s><em>Save {inr(x.mrp - x.p)}</em></>}</div>
          <p>{p.desc}</p>
          <div className="qv-sz">
            {p.variants.map((y, i) => (
              <button type="button" key={y.w} className={i === v ? 'on' : ''} disabled={stockOf(p, i) <= 0} onClick={() => { setV(i); setQty(1) }}>{y.w}<b>{inr(y.p)}</b></button>
            ))}
          </div>
          <p className="qv-st">{stock <= 0 ? 'Sold out in this size' : stock <= 10 ? `Only ${stock} left in this size` : 'In stock'}</p>
          <div className="qv-buy">
            <span className="step">
              <button type="button" aria-label="Remove one" onClick={() => setQty(Math.max(1, q - 1))}>−</button>
              <b>{q}</b>
              <button type="button" aria-label="Add one" onClick={() => setQty(q + 1)} disabled={q >= stock}>+</button>
            </span>
            <button type="button" className="btn qv-add" disabled={stock <= 0} onClick={() => { cart.add(p.id, v, q); close() }}>Add {q} to cart · {inr(x.p * q)}</button>
          </div>
          <Link className="qv-more" to={`/product/${p.id}`} onClick={onClose}>See full details, ingredients and reviews</Link>
        </div>
      </div>
    </div>
  )
}
