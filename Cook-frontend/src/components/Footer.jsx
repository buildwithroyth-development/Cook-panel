import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CONTENT, LOGO } from '../data/catalog.js'
import { categories } from '../lib/categories.js'
import { IMG } from '../lib/images.js'
import { api } from '../lib/api.js'
import { toast } from '../lib/toast.js'
import { telHref } from '../lib/format.js'
import Icon from './Icon.jsx'
import WhatsAppIcon from './WhatsAppIcon.jsx'

export default function Footer() {
  const [email, setEmail] = useState('')
  const { contact } = CONTENT
  const [busy, setBusy] = useState(false)
  const subscribe = async e => {
    e.preventDefault()
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return toast('Please type a valid email address')
    setBusy(true)
    try {
      await api('/shop/subscribe', { method: 'POST', body: { email: email.trim() } })
      setEmail('')
      toast('Thanks for subscribing ✓ Check your inbox for a welcome email')
    } catch (err) {
      toast(err.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <footer className="ftr">
      <div className="wrap">
        <div className="ftr-join">
          <div>
            <p className="kicker">Manakka manakka</p>
            <h2>From our kitchen to yours</h2>
            <p>New mixes and offers, sent to your email.</p>
          </div>
          <form className="news" onSubmit={subscribe} noValidate>
            <input type="email" aria-label="Email" placeholder="Your email address" value={email} onChange={e => setEmail(e.target.value)} />
            <button className="btn" disabled={busy}>{busy ? 'Joining…' : 'Subscribe'}</button>
          </form>
        </div>

        <div className="ftr-main">
          <div className="ftr-brand">
            <Link className="ftr-logo" to="/"><img src={IMG(LOGO)} alt="" />Cook with Sangeetha Masala</Link>
            <p>Homestyle South Indian instant mixes, masalas, podis, malts and thokku, made in small batches in Bangalore.</p>
            <div className="ftr-phone">
              <a className="btn alt" href={telHref(contact.phone)}><Icon name="phone" size={18} /> {contact.phone}</a>
              <a className="btn ghost" href={`https://wa.me/${contact.whatsapp}`} target="_blank" rel="noopener noreferrer"><WhatsAppIcon size={20} /> WhatsApp</a>
            </div>
            <ul className="ftr-where">
              <li><Icon name="mail" size={18} /><a href={`mailto:${contact.email}`}>{contact.email}</a></li>
              <li><Icon name="pin" size={18} /><span>{contact.address}</span></li>
            </ul>
          </div>

          <nav className="ftr-shop" aria-label="Shop by category">
            <h3>Shop our shelves</h3>
            <ul className="ftr-shelves">{categories().map(c => <li key={c.slug}><Link to={`/shop?c=${c.slug}`}>{c.name}</Link></li>)}</ul>
          </nav>
          <nav className="ftr-links" aria-label="Help">
            <h3>Help</h3>
            <ul>
              <li><Link to="/orders">My orders</Link></li>
              <li><Link to="/offers">Deals &amp; coupons</Link></li>
              <li><Link to="/about#faq">FAQ</Link></li>
              <li><Link to="/about#contact">Contact us</Link></li>
              <li><Link to="/wishlist">Wishlist</Link></li>
            </ul>
          </nav>
          <nav className="ftr-links" aria-label="Policies">
            <h3>Policies</h3>
            <ul>
              <li><Link to="/policies#terms">Terms &amp; conditions</Link></li>
              <li><Link to="/policies#privacy">Privacy policy</Link></li>
              <li><Link to="/policies#returns">Returns &amp; refunds</Link></li>
            </ul>
          </nav>
        </div>

        <div className="ftr-base">
          <small>© 2026 Cook with Sangeetha Masala</small>
          <button type="button" className="ftr-top-b" onClick={() => window.scrollTo(0, 0)}>Back to top <Icon name="chevron" size={16} /></button>
        </div>
      </div>
    </footer>
  )
}
