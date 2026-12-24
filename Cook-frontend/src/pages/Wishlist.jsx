import { Link } from 'react-router-dom'
import ProductImage from '../components/ProductImage.jsx'
import { cart, wish, prod } from '../lib/shop.js'
import { useStored, EMPTY_LIST } from '../lib/store.js'
import { inr } from '../lib/format.js'
import useTitle from '../lib/useTitle.js'

export default function Wishlist() {
  useTitle('Wishlist')
  const items = useStored('wish', EMPTY_LIST).map(prod).filter(Boolean)
  const move = id => { if (cart.add(id)) wish.remove(id) }
  return (
    <div className="wrap">
      <div className="page-h"><h1>My wishlist</h1><p style={{ color: 'var(--mute)' }}>Products you saved for later</p></div>
      <div style={{ paddingBottom: 30 }}>
        {!items.length ? (
          <div className="empty"><h3>Your wishlist is empty</h3><p>Tap the heart on any product to save it here.</p><Link className="btn" style={{ marginTop: 14 }} to="/shop?c=all">Browse products</Link></div>
        ) : (
          <div className="grid">
            {items.map(p => (
              <article className="pc" key={p.id}>
                <div className="pc-top"><Link to={`/product/${p.id}`} className="pc-img"><ProductImage product={p} /></Link></div>
                <span className="pc-ledge" aria-hidden="true" />
                <div className="pc-body">
                  <h3><Link to={`/product/${p.id}`}>{p.name}</Link></h3>
                  <p className="pc-price"><b>{inr(p.variants[0].p)}</b><span className="meta">{p.variants[0].w}</span></p>
                  <button className="btn sm" onClick={() => move(p.id)}>Move to cart</button>
                  <button className="rm" onClick={() => wish.remove(p.id)}>Remove</button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
