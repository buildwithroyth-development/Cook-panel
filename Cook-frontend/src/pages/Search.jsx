import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Listing from '../components/Listing.jsx'
import ProductCard from '../components/ProductCard.jsx'
import { CONTENT } from '../data/catalog.js'
import { searchProducts } from '../lib/search.js'
import { telHref } from '../lib/format.js'
import useTitle from '../lib/useTitle.js'

const POPULAR = ['Sambar powder', 'Idli podi', 'Ragi', 'Biryani masala', 'Garlic podi', 'Malt', 'Dosa mix', 'Turmeric']

function Results({ query }) {
  const [withIngredients, setWithIngredients] = useState(false)
  const { main, extra, near } = searchProducts(query)
  const pool = withIngredients ? [...main, ...extra] : main.length ? main : extra
  const { phone } = CONTENT.contact

  let note = null
  if (!query) note = 'Type a product name in the search box above, for example sambar, ragi or garlic.'
  else if (main.length && extra.length) note = withIngredients
    ? <>Showing {main.length} by name and {extra.length} that contain “{query}”. <button className="lnk" onClick={() => setWithIngredients(false)}>Show name matches only</button></>
    : <>{main.length} matching “{query}”. <button className="lnk" onClick={() => setWithIngredients(true)}>Also show {extra.length} that contain it as an ingredient</button></>
  else if (!main.length && extra.length) note = <>No product is named “{query}”, but these contain it as an ingredient.</>

  return (
    <>
      <div className="page-h"><h1>{query ? `Results for “${query}”` : 'All products'}</h1><p>{note}</p></div>
      {pool.length ? <Listing key={String(withIngredients)} pool={pool} defaultSortLabel="Best match first" /> : (
        <div style={{ paddingBottom: 30 }}>
          <div className="empty">
            <h3>Sorry, we couldn't find “{query}”</h3>
            <p>Check the spelling, try a shorter word, or call us on <a href={telHref(phone)} style={{ color: 'var(--green)', fontWeight: 700, textDecoration: 'underline' }}>{phone}</a> and we will help.</p>
          </div>
          {near.length > 0 && <><div className="sec-h" style={{ marginTop: 26 }}><h2>Did you mean…</h2></div><div className="grid">{near.map(p => <ProductCard key={p.id} product={p} />)}</div></>}
          <div className="sec-h" style={{ marginTop: 26 }}><h2>Popular searches</h2></div>
          <div className="chips">{POPULAR.map(t => <Link key={t} className="chip" to={`/search?q=${encodeURIComponent(t)}`}>{t}</Link>)}</div>
        </div>
      )}
    </>
  )
}

export default function Search() {
  const [params] = useSearchParams()
  const query = (params.get('q') || '').trim()
  useTitle('Search')
  return (
    <div className="wrap">
      <div className="crumb"><Link to="/">Home</Link> › Search results</div>
      <Results key={query} query={query} />
    </div>
  )
}
