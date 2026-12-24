import { Link, useSearchParams } from 'react-router-dom'
import Listing from '../components/Listing.jsx'
import { CATS, PRODUCTS, SHOP } from '../data/catalog.js'
import { category } from '../lib/shop.js'
import { IMG } from '../lib/images.js'
import { inr } from '../lib/format.js'
import useTitle from '../lib/useTitle.js'

export default function Shop() {
  const [params] = useSearchParams()
  const cat = category(params.get('c'))
  const slug = cat ? cat.slug : 'all'
  const title = cat ? cat.name : 'All products'
  const pool = cat ? PRODUCTS.filter(p => p.cat === cat.slug) : PRODUCTS
  const rated = pool.filter(p => p.reviews > 0)
  const all = [{ slug: 'all', name: 'All products', img: SHOP.allImage }, ...CATS]
  useTitle(title)

  return (
    <div className="wrap">
      <div className="crumb"><Link to="/">Home</Link> › <span>{title}</span></div>
      <div className="cat-hero">
        <h1>{title}</h1>
        <p>{cat ? 'Freshly made in small batches in Bangalore' : 'Browse our full range of homestyle masalas, mixes, podis and more'}</p>
        {pool.length > 0 && (
          <div className="pills">
            <span><b>{pool.length}</b> product{pool.length === 1 ? '' : 's'}</span>
            <span>From <b>{inr(Math.min(...pool.map(p => p.variants[0].p)))}</b></span>
            {rated.length > 0 && <span>★ <b>{(rated.reduce((sum, p) => sum + p.rating, 0) / rated.length).toFixed(1)}</b> average rating</span>}
          </div>
        )}
      </div>
      <nav className="chipbar" aria-label="Categories">
        {all.map(c => (
          <Link key={c.slug} to={`/shop?c=${c.slug}`} className={c.slug === slug ? 'on' : ''} aria-current={c.slug === slug ? 'page' : undefined}>
            <i>{c.img ? <img src={IMG(c.img)} alt="" loading="lazy" /> : c.slug === 'all' ? <b>All</b> : <span className="emo" aria-hidden="true">{c.icon}</span>}</i>
            <span>{c.name}</span>
          </Link>
        ))}
      </nav>
      <Listing key={slug} pool={pool} defaultSortLabel="Featured" />
    </div>
  )
}
