import { useState } from 'react'
import Icon from '../components/Icon.jsx'
import { Head, Seg, Field, Hold } from '../components/ui.jsx'
import { DEFAULT_CONTENT } from '../data/seed.js'
import { useStore, view, editDraft } from '../lib/store.js'
import { toast } from '../lib/toast.js'
import useParam from '../lib/useParam.js'

const narrow = { maxWidth: 640 }
const TABS = [['banner', 'Home banners'], ['promo', 'Announcement'], ['about', 'About'], ['faq', 'FAQ'], ['policy', 'Policies'], ['contact', 'Contact']]

/* Edit a value at a path inside content, e.g. set(['slides', 0, 'h'], 'Hello') */
const set = (path, value) => editDraft(d => {
  const last = path.at(-1), obj = path.slice(0, -1).reduce((o, k) => o[k], d.content)
  obj[last] = value
})

const highlight = text => String(text).split(/\*(.+?)\*/g).map((part, i) => (i % 2 ? <em key={i}>{part}</em> : part))

function BannerPreview({ s }) {
  return (
    <div className="banner-pv">
      <div className="small b" style={{ color: 'var(--brand)' }}>{s.eyebrow}</div>
      <h3>{highlight(s.h)}</h3>
      <p className="muted small">{s.p}</p>
      <span className="btn sm primary" style={{ marginTop: 12 }}>{s.btn}</span>
    </div>
  )
}

const Text = ({ path, value, ...rest }) => <input value={value} onChange={e => set(path, e.target.value)} {...rest} />
const Area = ({ path, value, rows }) => <textarea rows={rows} value={value} onChange={e => set(path, e.target.value)} />

export default function Content() {
  const snap = useStore(), c = view(snap).content, cats = snap.state.cats
  const [tab, setTab] = useParam('tab', 'banner')
  const [page, setPage] = useState(Object.keys(c.pages)[0])

  const body = {
    banner: () => (
      <div className="stack">
        {c.slides.map((s, i) => (
          <div className="two" key={i}>
            <div className="card">
              <header><h2>Banner {i + 1}</h2>
                <label className="row small b">{s.on ? 'Shown' : 'Hidden'}<input type="checkbox" className="sw" checked={s.on} onChange={e => set(['slides', i, 'on'], e.target.checked)} /></label>
              </header>
              <div className="pad form">
                <Field label="Small heading" className="full"><Text path={['slides', i, 'eyebrow']} value={s.eyebrow} /></Field>
                <Field label="Headline" className="full" hint="Put *stars* around words to highlight them."><Text path={['slides', i, 'h']} value={s.h} /></Field>
                <Field label="Description" className="full"><Area path={['slides', i, 'p']} value={s.p} rows={2} /></Field>
                <Field label="Button text"><Text path={['slides', i, 'btn']} value={s.btn} /></Field>
                <Field label="Button opens">
                  <select value={s.link} onChange={e => set(['slides', i, 'link'], e.target.value)}>
                    {['All products', 'Offers', 'Combo packs', 'Our story', ...cats.map(x => x.name)].map(o => <option key={o}>{o}</option>)}
                  </select>
                </Field>
              </div>
            </div>
            <div className="card pad" style={{ opacity: s.on ? 1 : 0.5 }}><h2 style={{ marginBottom: 10 }}>Preview</h2><BannerPreview s={s} /></div>
          </div>
        ))}
      </div>
    ),
    promo: () => (
      <div className="card pad stack" style={narrow}>
        <label className="row b">Show the top strip<input type="checkbox" className="sw" checked={c.promoOn} onChange={e => set(['promoOn'], e.target.checked)} /></label>
        <Field label="Message"><Text path={['promo']} value={c.promo} /></Field>
      </div>
    ),
    about: () => (
      <div className="card pad stack" style={narrow}>
        <Field label="Tagline"><Text path={['about', 'sub']} value={c.about.sub} /></Field>
        <Field label="Opening paragraph"><Area path={['about', 'p1']} value={c.about.p1} rows={4} /></Field>
        <Field label="Second paragraph"><Area path={['about', 'p2']} value={c.about.p2} rows={4} /></Field>
      </div>
    ),
    faq: () => (
      <div className="stack" style={narrow}>
        {c.faq.map((f, i) => (
          <div className="card pad stack" key={i}>
            <Field label={'Question ' + (i + 1)}><Text path={['faq', i, 'q']} value={f.q} /></Field>
            <Field label="Answer"><Area path={['faq', i, 'a']} value={f.a} rows={2} /></Field>
            <div><Hold label="Hold to remove" className="sm" onDone={() => editDraft(d => { d.content.faq.splice(i, 1) })} /></div>
          </div>
        ))}
        <div><button type="button" className="btn" onClick={() => editDraft(d => { d.content.faq.push({ q: '', a: '' }) })}><Icon n="plus" />Add question</button></div>
      </div>
    ),
    policy: () => (
      <div className="card pad stack" style={narrow}>
        <Field label="Page"><select value={page} onChange={e => setPage(e.target.value)}>{Object.keys(c.pages).map(p => <option key={p}>{p}</option>)}</select></Field>
        <Field label="Content" hint="Start a line with ## for a heading and - for a bullet."><Area path={['pages', page]} value={c.pages[page]} rows={12} /></Field>
      </div>
    ),
    contact: () => (
      <div className="card pad form" style={narrow}>
        <Field label="Phone"><Text path={['contact', 'phone']} value={c.contact.phone} /></Field>
        <Field label="WhatsApp" hint="Country code and number, digits only."><Text path={['contact', 'whatsapp']} value={c.contact.whatsapp} inputMode="numeric" /></Field>
        <Field label="Email"><Text path={['contact', 'email']} value={c.contact.email} type="email" /></Field>
        <Field label="Address"><Text path={['contact', 'address']} value={c.contact.address} /></Field>
      </div>
    ),
  }

  return (
    <>
      <Head title="Website content" sub="Change what shoppers read, without a developer.">
        <Hold label="Hold to reset all" onDone={() => { editDraft(d => { d.content = structuredClone(DEFAULT_CONTENT) }); toast('Original text restored. Save to keep it.') }} />
      </Head>
      <div className="bar"><Seg value={tab} onChange={setTab} items={TABS} /></div>
      {(body[tab] || body.banner)()}
    </>
  )
}
