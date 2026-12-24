import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import ProductCard from '../components/ProductCard.jsx'
import Icon from '../components/Icon.jsx'
import WhatsAppIcon from '../components/WhatsAppIcon.jsx'
import Combos from '../components/Combos.jsx'
import { PRODUCTS, CONTENT, SHOP, TESTIMONIALS, LOGO } from '../data/catalog.js'
import { IMG } from '../lib/images.js'
import { categories } from '../lib/categories.js'
import { telHref } from '../lib/format.js'
import useTitle from '../lib/useTitle.js'

const PHOTOS = [['grind', 'center 60%'], ['pour', 'center 30%'], ['spice', 'center']]
const photo = name => IMG(`local/${name}.jpg`)
const discount = p => (p.variants[0].mrp - p.variants[0].p) / p.variants[0].mrp
/* the three product tabs; a product shows in one of them only */
function shelves() {
  const used = new Set()
  const pick = list => list.filter(p => !used.has(p.id)).slice(0, 8).map(p => (used.add(p.id), p))
  return [
    ['best', 'Best sellers', pick([...PRODUCTS].filter(p => p.sold > 0).sort((a, b) => b.sold - a.sold))],
    ['trend', 'New & trending', pick([...PRODUCTS].sort((a, b) => b.createdAt.localeCompare(a.createdAt)))],
    ['offer', 'Biggest savings', pick(PRODUCTS.filter(p => p.variants[0].mrp).sort((a, b) => discount(b) - discount(a)))],
  ].filter(t => t[2].length)
}

/* drawn pan for categories that have no photo yet (Kitchenware) */
const Pan = () => (
  <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <ellipse cx="20" cy="26" rx="15" ry="6" /><path d="M5 26v3c0 3.3 6.7 6 15 6s15-2.7 15-6v-3" /><path d="M34.5 24.5L45 20" /><path d="M15 15c0-2 2-2 2-4M21 15c0-2 2-2 2-4M27 15c0-2 2-2 2-4" />
  </svg>
)

function Categories() {
  return (
    <section className="cats" aria-labelledby="cH">
      <div className="wrap">
        <div className="sec-h">
          <div><span className="kicker">Our shelves</span><h2 id="cH">What would you like to cook?</h2><p>Pick a shelf to see everything on it.</p></div>
          <Link className="more" to="/shop?c=all">See all {PRODUCTS.length} products</Link>
        </div>
        <ul className="shelves">
          {categories().map(c => (
            <li key={c.slug}>
              <Link className="bay" to={`/shop?c=${c.slug}`}>
                {/* one of the category's own packs */}
                <span className="packs" aria-hidden="true">
                  {c.pack ? <img src={IMG(c.pack)} alt="" loading="lazy" /> : <span className="pan"><Pan /></span>}
                </span>
                <span className="plank" aria-hidden="true" />
                <span className="ticket"><b>{c.name}</b><small>{c.count} product{c.count === 1 ? '' : 's'}</small></span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

const AUTO_MS = 4000

/* Sliding banner: moves on by itself every AUTO_MS, always, until someone presses Pause.
   Arrows, dots and swipes change the slide and restart the count. */
function Hero() {
  const SLIDES = CONTENT.slides.filter(s => s.on)
  const [slide, setAt] = useState(0)
  const at = slide % SLIDES.length
  const [stopped, setStopped] = useState(false)
  const touchX = useRef(null)
  const { contact } = CONTENT
  const many = SLIDES.length > 1
  const go = n => setAt((n + SLIDES.length) % SLIDES.length)

  useEffect(() => {
    if (!many || stopped) return
    const t = setTimeout(() => go(at + 1), AUTO_MS)
    return () => clearTimeout(t)
  }, [at, stopped, many]) // eslint-disable-line react-hooks/exhaustive-deps

  const swipe = {
    onTouchStart: e => { touchX.current = e.touches[0].clientX },
    onTouchEnd: e => {
      if (touchX.current === null) return
      const dx = e.changedTouches[0].clientX - touchX.current
      touchX.current = null
      if (Math.abs(dx) > 45) go(at + (dx < 0 ? 1 : -1))
    },
  }

  return (
    <section className="hero" aria-roledescription="carousel" aria-label="Featured">
      <div className="track" style={{ transform: `translateX(${-100 * at}%)` }} {...swipe}>
        {SLIDES.map((s, k) => {
          const [name, pos] = PHOTOS[k % 3], Heading = k ? 'h2' : 'h1'
          return (
            <div key={k} className={`sl${k === at ? ' on' : ''}${k % 3 ? ' tall' : ''}`}
              role="group" aria-roledescription="slide" aria-label={`${k + 1} of ${SLIDES.length}`} aria-hidden={k !== at} inert={k !== at}>
              <div className="ph"><img src={photo(name)} alt="" style={{ objectPosition: pos }} loading={k ? 'lazy' : 'eager'} /></div>
              <div className="tx"><div>
                {/* words between *stars* are the accent */}
                <Heading>{s.h.split('*').map((part, i) => (i % 2 ? <em key={i}>{part}</em> : part))}</Heading>
                <p>{s.p.replace(/<\/?b>/g, '')}</p>
                <div className="cta">
                  <Link className="btn" to={s.link}>{s.btn}</Link>
                  <a className="btn ghost" href={telHref(contact.phone)}><Icon name="phone" size={18} /> Call {contact.phone}</a>
                </div>
              </div></div>
            </div>
          )
        })}
      </div>
      {many && (
        <div className="bnav">
          <button className="ar" type="button" aria-label="Previous banner" onClick={() => go(at - 1)}>‹</button>
          {SLIDES.map((s, k) => <button key={k} type="button" className={'dt' + (k === at ? ' on' : '')} aria-label={`Banner ${k + 1}`} aria-current={k === at} onClick={() => go(k)} />)}
          <button className="ar" type="button" aria-label="Next banner" onClick={() => go(at + 1)}>›</button>
          <button className="pp" type="button" aria-label={stopped ? 'Play slideshow' : 'Pause slideshow'} title={stopped ? 'Play' : 'Pause'} onClick={() => setStopped(!stopped)}>
            {stopped
              ? <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
              : <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z" /></svg>}
          </button>
        </div>
      )}
    </section>
  )
}

/* the four steps of an order, each one opening the page where it happens */
const ORDER_STEPS = [
  { icon: 'jar', title: 'Choose your items', text: <>Pick a category, then press <b>Add to cart</b>.</>, to: '/shop?c=all', go: 'Browse products' },
  { icon: 'bag', title: 'Check your cart', text: 'Change quantities and add a coupon code if you have one.', to: '/cart', go: 'Open cart' },
  { icon: 'pin', title: 'Give your address', text: 'Sign in with your email and type where to deliver.', to: '/login', go: 'Log in' },
  { icon: 'wallet', title: 'Pay your way', text: 'Cash on delivery, UPI or card, whichever suits you.', to: '/orders', go: 'View my orders' },
]

export default function Home() {
  useTitle('')
  const [chosen, setTab] = useState('best')
  const TABS = shelves()
  const [tab, , shelf = []] = TABS.find(t => t[0] === chosen) || TABS[0] || []
  const { contact, about, faq } = CONTENT

  return (
    <>
      <Hero />
      <div className="strip"><ul>{SHOP.cod && <li>Cash on delivery</li>}<li>No added colour or preservatives</li>{SHOP.fssai && <li>FSSAI licence {SHOP.fssai}</li>}</ul></div>

      <Categories />

      <section className="blk tint shop" aria-labelledby="pH"><div className="wrap">
        <div className="head"><span className="kicker">Loved at home</span><h2 id="pH">Our kitchen favourites</h2><p>Press <b>Add to cart</b>, then use <b>−</b> and <b>+</b> to change how many.</p></div>
        <div className="ptabs" role="group" aria-label="Choose products to show">
          {TABS.map(([key, label]) => <button type="button" key={key} className={key === tab ? 'on' : ''} aria-pressed={key === tab} onClick={() => setTab(key)}>{label}</button>)}
        </div>
        <div className="grid">{shelf.map(p => <ProductCard key={p.id} product={p} />)}</div>
        <div className="allbtn">
          <Link className="btn ghost" to={tab === 'offer' ? '/offers' : '/shop?c=all'}>{tab === 'offer' ? 'See all offers' : `See all ${PRODUCTS.length} products`}</Link>
        </div>
      </div></section>

      <section className="craft" aria-labelledby="crH"><div className="wrap">
        <div className="ttl"><span className="kicker">The old way</span><h2 id="crH">From our stone mortar to your kitchen</h2><p>The slow, traditional way, so every pack tastes like home.</p></div>
        <div className="cards">
          {[
            ['spice', 'Whole cinnamon, cardamom and star anise in a stone mortar', 'Hand-picked spices', 'We choose whole spices, dals and millets with care. Nothing artificial goes in.'],
            ['grind', 'Spices being ground by hand in a traditional stone mortar', 'Roasted & stone ground', 'Roasted slowly and ground in small batches, the way it is done at home.'],
            ['pour', 'Fresh masala powder pouring from a bowl', 'Packed fresh', 'Packed fresh in small batches and sent to your door.'],
          ].map(([img, alt, title, text]) => (
            <figure key={title}><div className="im"><img src={photo(img)} alt={alt} loading="lazy" /></div><figcaption><h3>{title}</h3><p>{text}</p></figcaption></figure>
          ))}
        </div>
      </div></section>

      <section className="blk" id="combos"><div className="wrap">
        <div className="sec-h"><div><h2>Combo packs</h2><p>Bundle your favourites and save more</p></div><Link className="more" to="/offers">All offers &amp; coupons</Link></div>
        <Combos />
      </div></section>

      <section className="blk tint story" aria-labelledby="sH"><div className="wrap in">
        <div>
          
          <span className="kicker">Manakka manakka</span>
          <h2 id="sH">Meet Sangeetha</h2>
          <p>{about.p1}</p><p>{about.p2}</p>
          <ul><li>Small-batch, freshly ground spices</li><li>Millet-rich instant mixes and health mixes</li><li>FSSAI licensed and GST registered</li></ul>
          <Link className="btn" to="/about#about">Read our story</Link>
        </div>
        <div className="frame">
          <img className="lg" src={IMG(LOGO)} alt="Cook with Sangeetha logo" />
          {TESTIMONIALS.map(([name, text]) => <blockquote key={text}>“{text}”<cite>{name}, feedback on cookwithsangeetha.com</cite></blockquote>)}
        </div>
      </div></section>

      <section className="blk" aria-labelledby="hH"><div className="wrap">
        <div className="ttl"><span className="kicker">Four easy steps</span><h2 id="hH">How to order</h2></div>
        <ol className="steps">
          {ORDER_STEPS.map((step, i) => (
            <li key={step.title}>
              <Link to={step.to}>
                <span className="dot"><Icon name={step.icon} size={30} /><i aria-hidden="true">{i + 1}</i></span>
                <span className="what">
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                  <span className="go">{step.go} <Icon name="arrow" size={16} /></span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
        <div className="byphone">
          <p><b>Rather talk to us?</b> We will take your order on the phone.</p>
          <a className="btn" href={telHref(contact.phone)}><Icon name="phone" size={18} /> Call {contact.phone}</a>
          <a className="btn ghost" href={`https://wa.me/${contact.whatsapp}`} target="_blank" rel="noopener noreferrer"><WhatsAppIcon size={20} /> WhatsApp</a>
        </div>
      </div></section>

      <section className="blk tint faq" aria-labelledby="fH"><div className="wrap faqw">
        <div className="ttl"><h2 id="fH">Common questions</h2></div>
        {faq.map(f => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}
        <p style={{ textAlign: 'center', margin: '20px auto 0' }}><Link className="btn ghost" to="/about#contact">Still need help? Contact us</Link></p>
      </div></section>
    </>
  )
}
