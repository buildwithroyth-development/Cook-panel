import { useState } from 'react'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import Icon from '../components/Icon.jsx'
import PageHeader from '../components/PageHeader.jsx'
import { LocalNote, Seg, Switch } from '../components/ui.jsx'
import { useLocal } from '../lib/local.js'
import { toast } from '../lib/toast.js'

const LINKS = ['All products', 'Offers', 'Combo packs', 'Our story']

const DEFAULTS = {
  promoOn: true,
  promo: 'Cash on delivery available · Use code WELCOME10 on your first order',
  slides: [
    { on: true, eyebrow: 'Fresh ground masalas', h: 'Authentic South Indian flavours, *ground fresh* by Sangeetha', p: 'Small-batch masalas, instant mixes and podis from Bangalore, made the way they are made at home.', btn: 'Shop now', link: 'All products' },
    { on: true, eyebrow: 'Quick and tasty · Millet mixes', h: 'Healthy breakfasts, *ready in minutes*', p: 'Ragi, kavuni, kodo and foxtail millet dosa mixes, health mixes and malts.', btn: 'Explore mixes', link: 'All products' },
    { on: true, eyebrow: 'Combo packs · Better savings', h: 'Curated combos, *made to save*', p: 'Breakfast, health and masala combos picked by our kitchen.', btn: 'See combos', link: 'Combo packs' },
  ],
  about: {
    sub: 'Homestyle South Indian food, made with love',
    p1: 'Cook with Sangeetha Masala began in a home kitchen in Bangalore with one idea: everyone should be able to taste traditional South Indian food without spending hours in the kitchen.',
    p2: '',
  },
  faq: [
    { q: 'Is cash on delivery available?', a: 'Yes, COD is available on all orders. You can also pay by UPI or card.' },
    { q: 'Do your products contain preservatives?', a: 'No. We use natural ingredients and no added colour or preservatives. Check the shelf life on each product page.' },
  ],
  pages: { Shipping: '', 'Returns and refunds': '', 'Privacy policy': '', 'Terms of use': '' },
  contact: { phone: '+91 90350 18089', whatsapp: '919035018089', email: 'cwsmasala@gmail.com', address: 'Babusapalya 2nd Cross, N-40 Mallappalout, Kalyan Nagar, Bangalore, Karnataka 560043' },
}

const WHERE = {
  banner: 'the large pictures at the top of the home page.',
  promo: 'the thin strip above every page.',
  about: 'the Our story page and the home page.',
  faq: 'the home page and the Contact page, in this order.',
  policy: 'the Policies pages linked in the footer.',
  contact: 'the footer, the Contact page and the WhatsApp button.',
}

// Words between *stars* are highlighted, the same way the website does it.
const highlight = (text) => text.split('*').map((part, i) => (i % 2 ? <em key={i}>{part}</em> : part))

function Field({ label, hint, className = '', children }) {
  return (
    <label className={`field ${className}`}>
      <span>{label}</span>
      {children}
      {hint && <small>{hint}</small>}
    </label>
  )
}

export default function Content({ label, hint }) {
  const [content, setContent] = useLocal('content', DEFAULTS)
  const [tab, setTab] = useState('banner')
  const [page, setPage] = useState(Object.keys(DEFAULTS.pages)[0])
  const [removing, setRemoving] = useState(null) // FAQ index
  const [resetting, setResetting] = useState(false)
  const c = content

  // Change one thing: a list of keys leading to it, and its new value.
  const put = (path, value) =>
    setContent((all) => {
      const next = structuredClone(all)
      let node = next
      path.slice(0, -1).forEach((key) => (node = node[key]))
      node[path.at(-1)] = value
      return next
    })
  const text = (path, value) => ({ value, onChange: (e) => put(path, e.target.value) })
  const move = (i, d) =>
    setContent((all) => {
      const faq = [...all.faq]
      ;[faq[i], faq[i + d]] = [faq[i + d], faq[i]]
      return { ...all, faq }
    })

  const body = {
    banner: () => (
      <div className="stack">
        {c.slides.map((s, i) => (
          <div className="two" key={i}>
            <div className="card">
              <header>
                <h2>Banner {i + 1}</h2>
                <label className="row small b">{s.on ? 'Shown' : 'Hidden'}<Switch checked={s.on} label={`Show banner ${i + 1}`} onChange={(on) => put(['slides', i, 'on'], on)} /></label>
              </header>
              <div className="pad form">
                <Field label="Small heading" className="full"><input {...text(['slides', i, 'eyebrow'], s.eyebrow)} /></Field>
                <Field label="Headline" className="full" hint="Put *stars* around words to highlight them."><input {...text(['slides', i, 'h'], s.h)} /></Field>
                <Field label="Description" className="full"><textarea rows="2" {...text(['slides', i, 'p'], s.p)} /></Field>
                <Field label="Button text"><input {...text(['slides', i, 'btn'], s.btn)} /></Field>
                <Field label="Button opens"><select {...text(['slides', i, 'link'], s.link)}>{LINKS.map((l) => <option key={l}>{l}</option>)}</select></Field>
              </div>
            </div>
            <div className="card pad" style={{ opacity: s.on ? 1 : 0.5 }}>
              <h2 style={{ marginBottom: 10 }}>Preview</h2>
              <div className="banner-pv">
                <small className="b muted">{s.eyebrow}</small>
                <h3>{highlight(s.h)}</h3>
                <p className="muted">{s.p}</p>
                {s.btn && <span className="btn primary" style={{ marginTop: 10 }}>{s.btn}</span>}
              </div>
            </div>
          </div>
        ))}
      </div>
    ),
    promo: () => (
      <div className="card pad stack" style={{ maxWidth: 640 }}>
        <label className="row b">Show the top strip<Switch checked={c.promoOn} label="Show the top strip" onChange={(on) => put(['promoOn'], on)} /></label>
        <Field label="Message"><input {...text(['promo'], c.promo)} /></Field>
      </div>
    ),
    about: () => (
      <div className="card pad stack" style={{ maxWidth: 640 }}>
        <Field label="Tagline"><input {...text(['about', 'sub'], c.about.sub)} /></Field>
        <Field label="Opening paragraph"><textarea rows="4" {...text(['about', 'p1'], c.about.p1)} /></Field>
        <Field label="Second paragraph"><textarea rows="4" {...text(['about', 'p2'], c.about.p2)} /></Field>
      </div>
    ),
    faq: () => (
      <div className="stack" style={{ maxWidth: 640 }}>
        {c.faq.map((f, i) => (
          <div className="card pad stack" key={i}>
            <Field label={`Question ${i + 1}`}><input {...text(['faq', i, 'q'], f.q)} /></Field>
            <Field label="Answer"><textarea rows="2" {...text(['faq', i, 'a'], f.a)} /></Field>
            <div className="row">
              <button type="button" className="btn sm" disabled={!i} onClick={() => move(i, -1)}>Move up</button>
              <button type="button" className="btn sm" disabled={i === c.faq.length - 1} onClick={() => move(i, 1)}>Move down</button>
              <span className="sp" style={{ flex: 1 }} />
              <button type="button" className="btn sm danger-text" onClick={() => setRemoving(i)}>Remove</button>
            </div>
          </div>
        ))}
        <div><button type="button" className="btn" onClick={() => put(['faq'], [...c.faq, { q: '', a: '' }])}><Icon name="plus" />Add question</button></div>
      </div>
    ),
    policy: () => (
      <div className="card pad stack" style={{ maxWidth: 640 }}>
        <Field label="Page"><select value={page} onChange={(e) => setPage(e.target.value)}>{Object.keys(c.pages).map((k) => <option key={k}>{k}</option>)}</select></Field>
        <Field label="Content" hint="Start a line with ## for a heading and - for a bullet.">
          <textarea rows="12" {...text(['pages', page], c.pages[page] ?? '')} />
        </Field>
      </div>
    ),
    contact: () => (
      <div className="card pad form" style={{ maxWidth: 640 }}>
        <Field label="Phone"><input {...text(['contact', 'phone'], c.contact.phone)} /></Field>
        <Field label="WhatsApp" hint="Country code and number, digits only."><input {...text(['contact', 'whatsapp'], c.contact.whatsapp)} /></Field>
        <Field label="Email" className="full"><input type="email" {...text(['contact', 'email'], c.contact.email)} /></Field>
        <Field label="Address" className="full"><input {...text(['contact', 'address'], c.contact.address)} /></Field>
      </div>
    ),
  }

  return (
    <>
      <PageHeader title={label} hint={hint} actions={<button type="button" className="btn danger-text" onClick={() => setResetting(true)}>Reset all</button>} />
      <LocalNote>Changes are saved on this computer as you type. They do not reach the website yet.</LocalNote>
      <div className="bar">
        <Seg
          tabs={[
            ['banner', 'Home banners', c.slides.filter((s) => s.on).length],
            ['promo', 'Announcement'],
            ['about', 'About'],
            ['faq', 'FAQ', c.faq.length],
            ['policy', 'Policies'],
            ['contact', 'Contact'],
          ]}
          value={tab}
          onChange={setTab}
        />
      </div>
      <p className="where"><Icon name="ext" size={14} /><span><b>Where it shows:</b> {WHERE[tab]}</span></p>
      {body[tab]()}
      {removing !== null && (
        <ConfirmDialog
          title="Remove this question?"
          message="It will be taken off the website. This cannot be undone."
          confirmLabel="Remove question"
          onConfirm={() => {
            put(['faq'], c.faq.filter((_, i) => i !== removing))
            setRemoving(null)
            toast('Question removed')
          }}
          onCancel={() => setRemoving(null)}
        />
      )}
      {resetting && (
        <ConfirmDialog
          title="Reset all website content?"
          message="Every banner, message and page here goes back to how it started. This cannot be undone."
          confirmLabel="Reset all"
          onConfirm={() => {
            setContent(DEFAULTS)
            setResetting(false)
            toast('Content reset')
          }}
          onCancel={() => setResetting(false)}
        />
      )}
    </>
  )
}
