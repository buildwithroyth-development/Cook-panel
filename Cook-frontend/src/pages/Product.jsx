import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import ProductCard from '../components/ProductCard.jsx'
import ProductImage from '../components/ProductImage.jsx'
import { PRODUCTS } from '../data/catalog.js'
import { api } from '../lib/api.js'
import useApi from '../lib/useApi.js'
import { cart, wish, prod, category, stockOf, qtyInCart } from '../lib/shop.js'
import { useStored, EMPTY_LIST } from '../lib/store.js'
import { inr, stars } from '../lib/format.js'
import { toast } from '../lib/toast.js'
import useTitle from '../lib/useTitle.js'

function Reviews({ productId, count }) {
  const user = useStored('user', null)
  const { data, loading, error } = useApi('/shop/products/' + encodeURIComponent(productId) + '/reviews')
  const [mine, setMine] = useState(null)
  const [form, setForm] = useState({ s: '5', t: '' })
  const [busy, setBusy] = useState(false)
  const field = key => ({ value: form[key], onChange: e => setForm({ ...form, [key]: e.target.value }) })
  const all = mine ? [mine, ...(data || []).filter(r => r.name !== mine.name)] : data || []
  const submit = async () => {
    if (form.t.trim().length < 3) return toast('Please write a few words about the product')
    setBusy(true)
    try {
      setMine(await api('/me/reviews', { method: 'POST', body: { productId, rating: Number(form.s), text: form.t.trim() } }))
      setForm({ s: '5', t: '' })
      toast('Thanks for your review!')
    } catch (err) {
      toast(err.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      {loading && <p style={{ color: 'var(--mute)' }}>Loading reviews…</p>}
      {error && <p style={{ color: 'var(--mute)' }}>Reviews could not be loaded.</p>}
      {!loading && !all.length && !error && <p style={{ color: 'var(--mute)' }}>No reviews yet{count ? '' : '. Be the first to review it after you order'}.</p>}
      {all.map((r, i) => <div className="rev" key={r.name + i}><b>{r.name}</b> <span className="stars">{stars(r.rating)}</span> <span className="meta">{r.date}</span><p>{r.text}</p></div>)}
      <h4 style={{ margin: '18px 0 8px', color: 'var(--maroon)' }}>Write a review</h4>
      {!user ? (
        <p style={{ color: 'var(--mute)' }}><Link to={'/login?next=/product/' + productId} style={{ color: 'var(--maroon)', fontWeight: 600 }}>Sign in</Link> to review a product you have ordered.</p>
      ) : (
        <>
          <div className="fg">
            <select aria-label="Rating" {...field('s')}>{[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} star{n > 1 ? 's' : ''}</option>)}</select>
            <textarea className="full" rows="3" placeholder="How did you like it?" aria-label="Review" maxLength="1000" {...field('t')} />
          </div>
          <button className="btn sm" style={{ marginTop: 10 }} disabled={busy} onClick={submit}>{busy ? 'Posting…' : 'Post review'}</button>
          <p className="meta" style={{ marginTop: 6 }}>You can review products you have ordered. Reviews show your first name.</p>
        </>
      )}
    </>
  )
}

function Details({ p }) {
  const navigate = useNavigate()
  const [picked, setVi] = useState(0)
  const vi = Math.min(picked, p.variants.length - 1) // the admin may remove a pack size while this is open
  const [qty, setQty] = useState(1)
  const [tab, setTab] = useState('d')
  const liked = useStored('wish', EMPTY_LIST).includes(p.id)
  useTitle(p.name)

  const v = p.variants[vi], stock = stockOf(p, vi), low = stock <= 25, q = Math.min(qty, Math.max(1, stock))
  const cat = category(p.cat)
  const related = [...PRODUCTS.filter(x => x.cat === p.cat && x.id !== p.id), ...PRODUCTS.filter(x => x.cat !== p.cat)].slice(0, 4)
  const buyNow = () => {
    if (cart.add(p.id, vi, q) || qtyInCart(p.id, vi)) navigate('/checkout')
  }

  return (
    <div className="wrap">
      <div className="crumb"><Link to="/">Home</Link> › <Link to={`/shop?c=${cat.slug}`}>{cat.name}</Link> › {p.name}</div>
      <div className="pd">
        <div className="gal-w"><div className="gal"><ProductImage product={p} /></div></div>
        <div>
          <h1>{p.name}</h1>
          <div className="stars">{p.reviews ? <>{stars(p.rating)} <span className="meta">{p.rating} · {p.reviews} review{p.reviews > 1 ? 's' : ''}</span></> : <span className="meta">No reviews yet</span>}</div>
          <div className="tags">{p.tags.map(t => <span key={t}>{t}</span>)}</div>
          <p>{p.desc}</p>
          <div className="bigprice">{inr(v.p * q)}{v.mrp && <s>{inr(v.mrp * q)}</s>} <small style={{ fontSize: '.8rem', color: 'var(--mute)', fontWeight: 400 }}>(incl. GST)</small></div>
          <b>{p.variants.length > 1 ? 'Choose weight' : 'Pack'}</b>
          <div className="opts">{p.variants.map((x, i) => <button key={x.w} className={i === vi ? 'on' : ''} onClick={() => { setVi(i); setQty(1) }}>{x.w} · {inr(x.p)}</button>)}</div>
          <p style={{ marginBottom: 6, color: low ? '#b32020' : 'var(--green)' }}>{stock > 0 ? (low ? 'Only a few left' : 'In stock') : 'Out of stock'}</p>
          <div className="actions">
            <div className="qty">
              <button aria-label="Remove one" onClick={() => setQty(Math.max(1, q - 1))}>−</button>
              <span>{q}</span>
              <button aria-label="Add one" onClick={() => setQty(q + 1)} disabled={q >= stock}>+</button>
            </div>
            <button className="btn" disabled={stock <= 0} onClick={() => cart.add(p.id, vi, q)}>Add to cart</button>
            <button className="btn alt" disabled={stock <= 0} onClick={buyNow}>Buy now</button>
          </div>
          <button className="lnk save" aria-pressed={liked} onClick={() => wish.toggle(p.id)}>{liked ? '♥ Saved in your wishlist' : '♡ Save to wishlist'}</button>
          <ul className="assure">
            <li>Cash on delivery available</li>
            <li>Replaced if it arrives damaged</li>
          </ul>
        </div>
      </div>
      <div className="buybar">
        <div><small>{v.w}{q > 1 && ` × ${q}`}</small><b>{inr(v.p * q)}</b></div>
        <button className="btn" disabled={stock <= 0} onClick={() => cart.add(p.id, vi, q)}>{stock <= 0 ? 'Out of stock' : 'Add to cart'}</button>
      </div>

      <div className="tabs">
        {[['d', 'Description'], ['i', 'Ingredients'], ['s', 'Shelf life'], ['r', `Reviews (${p.reviews})`]].map(([key, label]) => (
          <button key={key} className={tab === key ? 'on' : ''} onClick={() => setTab(key)}>{label}</button>
        ))}
      </div>
      <div className="panel">
        {tab === 'd' && <><p>{p.desc}</p><p style={{ marginTop: 8 }}>Storage: keep in a cool, dry place and close the pack tightly after use.</p></>}
        {tab === 'i' && <p>{p.ingredients}</p>}
        {tab === 's' && <p>Best before: <b>{p.shelf}</b> from the date of packing.</p>}
        {tab === 'r' && <Reviews productId={p.id} count={p.reviews} />}
      </div>

      <div className="sec-h" style={{ marginTop: 36 }}><h2>You may also like</h2></div>
      <div className="grid" style={{ paddingBottom: 30 }}>{related.map(x => <ProductCard key={x.id} product={x} />)}</div>
    </div>
  )
}

export default function Product() {
  const { id } = useParams()
  const p = prod(id)
  if (!p) return <div className="wrap"><div className="empty" style={{ margin: '30px 0' }}><h3>This product is not available</h3><p>It may have sold out or been removed.</p><Link className="btn" style={{ marginTop: 14 }} to="/shop?c=all">See all products</Link></div></div>
  return <Details key={p.id} p={p} />
}
