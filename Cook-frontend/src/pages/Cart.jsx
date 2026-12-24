import { useState } from 'react'
import { Link } from 'react-router-dom'
import ProductImage from '../components/ProductImage.jsx'
import CouponForm from '../components/CouponForm.jsx'
import { cart, totals, activeCoupons, applyCoupon } from '../lib/shop.js'
import { useStored, EMPTY_LIST } from '../lib/store.js'
import { inr } from '../lib/format.js'
import useTitle from '../lib/useTitle.js'
import ProductCard from '../components/ProductCard.jsx'
import { PRODUCTS } from '../data/catalog.js'

export default function Cart() {
  useTitle('Cart')
  useStored('cart', EMPTY_LIST)
  const applied = useStored('coupon', null)
  const [code, setCode] = useState(applied || '')
  const t = totals()
  const popular = [...PRODUCTS].sort((a, b) => b.sold - a.sold).slice(0, 4)

  return (
    <div className="wrap">
      <div className="page-h"><h1>Your cart</h1></div>
      {!t.L.length ? (
        <>
          <div className="empty" style={{ marginBottom: 30 }}><h3>Your cart is empty</h3><p>Add some tasty masalas and mixes.</p><Link className="btn" style={{ marginTop: 14 }} to="/shop?c=all">Start shopping</Link></div>
          <div className="sec-h"><h2>Popular right now</h2><Link className="more" to="/shop?c=all">See all products</Link></div>
          <div className="grid" style={{ paddingBottom: 30 }}>{popular.map(p => <ProductCard key={p.id} product={p} />)}</div>
        </>
      ) : (
        <div className="two">
          <div className="box">
            {t.L.map(x => (
              <div className="cartrow" key={x.id + ':' + x.v}>
                <div className="th"><ProductImage product={x.p} /></div>
                <div>
                  <Link to={`/product/${x.id}`}><b>{x.p.name}</b></Link>
                  <div className="meta">{x.variant.w} · {inr(x.price)}</div>
                  <button className="rm" onClick={() => cart.remove(x.id, x.v)}>Remove</button>
                </div>
                <div className="qty">
                  <button aria-label="Remove one" onClick={() => cart.set(x.id, x.v, x.q - 1)}>−</button>
                  <span>{x.q}</span>
                  <button aria-label="Add one" onClick={() => cart.set(x.id, x.v, x.q + 1)}>+</button>
                </div>
                <b>{inr(x.price * x.q)}</b>
              </div>
            ))}
          </div>
          <div className="box sum">
            <h3>Order summary</h3>
            <label className="l">Have a coupon?</label>
            <CouponForm code={code} setCode={setCode} />
            <div className="chips">{activeCoupons().map(c => <button type="button" className="chip" key={c.code} onClick={() => { setCode(c.code); applyCoupon(c.code) }}>{c.code}</button>)}</div>
            {t.note && <p className="demo">{t.note}</p>}
            <div style={{ marginTop: 12 }}><span>Subtotal</span><span>{inr(t.sub)}</span></div>
            {t.combos.map(c => <div className="green" key={c.id}><span>{c.name}{c.q > 1 ? ` × ${c.q}` : ''} saving</span><span>− {inr(c.saving)}</span></div>)}
            {t.disc > 0 && <div className="green"><span>Coupon discount ({t.coupon})</span><span>− {inr(t.disc)}</span></div>}
            <div><span>Delivery</span><span>{t.ship ? inr(t.ship) : <span className="green">FREE</span>}</span></div>
            <div className="tot"><span>Total</span><span>{inr(t.total)}</span></div>
            <p className="meta">Inclusive of GST</p>
            <Link className="btn block" style={{ marginTop: 14 }} to="/checkout">Proceed to checkout</Link>
            <Link className="btn ghost block" style={{ marginTop: 10 }} to="/shop?c=all">Continue shopping</Link>
          </div>
        </div>
      )}
    </div>
  )
}
