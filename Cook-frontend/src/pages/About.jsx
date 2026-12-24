import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CONTENT, SHOP } from '../data/catalog.js'
import { IMG } from '../lib/images.js'
import { telHref } from '../lib/format.js'
import { api } from '../lib/api.js'
import { toast } from '../lib/toast.js'
import WhatsAppIcon from '../components/WhatsAppIcon.jsx'
import Icon from '../components/Icon.jsx'
import useTitle from '../lib/useTitle.js'

const BLANK = { n: '', c: '', t: '' }

const PROMISES = [
  ['No added colour', 'and no preservatives, ever.'],
  ['Small batches', 'from recipes tested in our home kitchen.'],
]

export default function About() {
  useTitle('About, Contact & FAQ')
  const { about, contact, faq } = CONTENT
  const [message, setMessage] = useState(BLANK)
  const [missing, setMissing] = useState('')
  const field = key => ({
    value: message[key],
    'aria-invalid': missing === key || undefined,
    onChange: e => { setMessage({ ...message, [key]: e.target.value }); setMissing('') },
  })
  const [busy, setBusy] = useState(false)
  const send = async form => {
    const empty = ['n', 't'].find(key => !message[key].trim())
    if (empty) {
      setMissing(empty)
      form.querySelector('#m-' + empty).focus()
      return toast(empty === 'n' ? 'Please type your name' : 'Please write your message')
    }
    setBusy(true)
    try {
      await api('/shop/contact', { method: 'POST', body: { name: message.n.trim(), contact: message.c.trim(), message: message.t.trim() } })
      setMessage(BLANK)
      toast('Message sent ✓ We will get back to you soon')
    } catch (err) {
      toast(err.message)
    } finally {
      setBusy(false)
    }
  }
  const whatsApp = `https://wa.me/${contact.whatsapp}`
  const map = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(contact.address)}`

  return (
    <div className="ab">
      <div className="wrap">
        <nav className="ab-jump" aria-label="On this page">
          <Link to="/about#about">Our story</Link>
          <Link to="/about#contact">Contact</Link>
          <Link to="/about#faq">Help</Link>
        </nav>

        <section id="about" className="ab-story" aria-labelledby="abH">
          <div>
            <p className="kicker">Manakka manakka</p>
            <h1 id="abH">{about.sub}</h1>
            <p className="ab-lead">{about.p1}</p>
            <p>{about.p2}</p>
          </div>
          <div className="ab-photos">
            <img className="ab-arch" src={IMG('local/grind.jpg')} alt="Spices being ground by hand in a stone mortar" />
            <img className="ab-round" src={IMG('local/spice.jpg')} alt="" />
          </div>
        </section>
        <ul className="ab-promises">
          {[...PROMISES, ...(SHOP.fssai ? [['FSSAI licensed', `licence ${SHOP.fssai}.`]] : [])].map(([title, rest]) => <li key={title}><b>{title}</b><span>{rest}</span></li>)}
        </ul>
      </div>

      <section id="contact" className="ab-contact" aria-labelledby="ctH">
        <div className="wrap">
          <div className="ab-head">
            <p className="kicker">Say hello</p>
            <h2 id="ctH">We would love to hear from you</h2>
            <p>Ask about an order, a product or bulk buying. We usually reply within one working day.</p>
          </div>
          <div className="ab-grid">
            <ul className="ab-ways">
              <li><a href={telHref(contact.phone)}>
                <span className="ab-ic"><Icon name="phone" size={22} /></span>
                <span><small>Call us</small><b>{contact.phone}</b></span>
                <Icon name="chevron" size={18} />
              </a></li>
              <li><a className="ab-wa" href={whatsApp} target="_blank" rel="noopener noreferrer">
                <span className="ab-ic"><WhatsAppIcon size={22} /></span>
                <span><small>Chat on WhatsApp</small><b>{contact.phone}</b></span>
                <Icon name="chevron" size={18} />
              </a></li>
              <li><a href={`mailto:${contact.email}`}>
                <span className="ab-ic"><Icon name="mail" size={22} /></span>
                <span><small>Email us</small><b>{contact.email}</b></span>
                <Icon name="chevron" size={18} />
              </a></li>
              <li><a href={map} target="_blank" rel="noopener noreferrer">
                <span className="ab-ic"><Icon name="pin" size={22} /></span>
                <span><small>Visit us, get directions</small><address>{contact.addressLines.map(line => <span key={line}>{line}</span>)}</address></span>
                <Icon name="chevron" size={18} />
              </a></li>
            </ul>
            <form className="ab-form" onSubmit={e => { e.preventDefault(); send(e.currentTarget) }} noValidate>
              <h3>Send us a message</h3>
              <div className="ab-two">
                <div>
                  <label className="l" htmlFor="m-n">Your name</label>
                  <input id="m-n" autoComplete="name" {...field('n')} />
                </div>
                <div>
                  <label className="l" htmlFor="m-c">Phone or email</label>
                  <input id="m-c" autoComplete="tel" {...field('c')} />
                </div>
              </div>
              <label className="l" htmlFor="m-t">How can we help?</label>
              <textarea id="m-t" rows="5" {...field('t')} />
              <button className="btn block" disabled={busy}>{busy ? 'Sending…' : 'Send message'}</button>
            </form>
          </div>
        </div>
      </section>

      <section id="faq" className="wrap ab-help" aria-labelledby="hpH">
        <div className="ab-side">
          <p className="kicker">Need help?</p>
          <h2 id="hpH">Common questions</h2>
          <ul className="ab-quick">
            <li><Link to="/orders"><Icon name="bag" size={20} />My orders</Link></li>
            <li><Link to="/policies#returns"><Icon name="basket" size={20} />Returns and refunds</Link></li>
          </ul>
          <p>Still stuck? <a href={telHref(contact.phone)}>Call us</a> or <a href={whatsApp} target="_blank" rel="noopener noreferrer">send a WhatsApp</a>.</p>
        </div>
        <div className="faq">
          {faq.map((f, i) => <details key={f.q} name="faq" open={i === 0}><summary>{f.q}</summary><p>{f.a}</p></details>)}
        </div>
      </section>
    </div>
  )
}
