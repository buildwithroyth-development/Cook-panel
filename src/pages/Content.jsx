import { useEffect, useState } from 'react'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import Icon from '../components/Icon.jsx'
import LoadError from '../components/LoadError.jsx'
import PageHeader from '../components/PageHeader.jsx'
import { api } from '../lib/api.js'
import { useFetch } from '../lib/useFetch.js'
import { fail, toast } from '../lib/toast.js'

const TABS = [['slides', 'Home banners'], ['promo', 'Announcement'], ['about', 'About'], ['faq', 'FAQ'], ['pages', 'Policies'], ['contact', 'Contact']]
const PAGE_NAMES = { terms: 'Terms & conditions', privacy: 'Privacy policy', returns: 'Returns & refunds' }
const LINKS = [['/shop?c=all', 'All products'], ['/offers', 'Offers'], ['#combos', 'Combo packs'], ['/about#about', 'Our story']]

function Field({ label, hint, full, value, onChange, rows, ...rest }) {
  const Box = rows ? 'textarea' : 'input'
  return (
    <label className={full ? 'field full' : 'field'}>
      <span>{label}</span>
      <Box value={value} rows={rows} onChange={(e) => onChange(e.target.value)} {...rest} />
      {hint && <small>{hint}</small>}
    </label>
  )
}

// *word* is highlighted, as on the website.
const accent = (text) => text.split('*').map((part, i) => (i % 2 ? <em key={i}>{part}</em> : part))

export default function Content({ label, hint }) {
  const { data, error, load } = useFetch('/content')
  const categories = useFetch('/categories')
  const [draft, setDraft] = useState(null) // edits not saved yet
  const [tab, setTab] = useState('slides')
  const [page, setPage] = useState('terms')
  const [busy, setBusy] = useState(false)
  const [confirming, setConfirming] = useState(false)

  useEffect(() => {
    if (!draft) return
    const warn = (e) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [draft])

  const content = draft ?? data
  // edit((c) => { ... }) changes a copy of what is on screen
  const edit = (change) => setDraft((current) => {
    const next = structuredClone(current ?? data)
    change(next)
    return next
  })

  async function send(method, body, done) {
    setBusy(true)
    try {
      await api('/content', { method, body })
      await load()
      setDraft(null)
      toast(done)
    } catch (err) {
      fail(err.message)
    }
    setBusy(false)
  }

  const links = [...LINKS, ...(categories.data ?? []).map((c) => [`/shop?c=${c.id}`, c.name])]

  return (
    <>
      <PageHeader title={label} hint={hint} actions={<button type="button" className="btn" disabled={!content || busy} onClick={() => setConfirming(true)}>Reset all text</button>} />
      {error && <LoadError message={error} onRetry={load} />}
      {!content ? (
        !error && <section className="card empty">Loading…</section>
      ) : (
        <>
          <div className="bar">
            <div className="seg" role="group" aria-label="Part of the website">
              {TABS.map(([key, name]) => <button type="button" key={key} aria-pressed={tab === key} onClick={() => setTab(key)}>{name}</button>)}
            </div>
          </div>

          {tab === 'slides' && (
            <div className="stack">
              {content.slides.map((s, i) => {
                const set = (field) => (value) => edit((c) => { c.slides[i][field] = value })
                return (
                  <div className="two" key={i}>
                    <section className="card">
                      <header>
                        <h2>Banner {i + 1}</h2>
                        <label className="row small b">{s.on ? 'Shown' : 'Hidden'} <input type="checkbox" className="sw" checked={s.on} onChange={(e) => set('on')(e.target.checked)} /></label>
                      </header>
                      <div className="pad form">
                        <Field full label="Small heading" value={s.eyebrow} onChange={set('eyebrow')} maxLength={80} />
                        <Field full label="Headline" value={s.h} onChange={set('h')} maxLength={120} hint="Put *stars* around words to highlight them." />
                        <Field full label="Description" rows={3} value={s.p} onChange={set('p')} maxLength={260} />
                        <Field label="Button text" value={s.btn} onChange={set('btn')} maxLength={30} />
                        <label className="field">
                          <span>Button opens</span>
                          <select value={s.link} onChange={(e) => set('link')(e.target.value)}>
                            {!links.some(([value]) => value === s.link) && <option value={s.link}>{s.link}</option>}
                            {links.map(([value, name]) => <option key={value} value={value}>{name}</option>)}
                          </select>
                        </label>
                      </div>
                    </section>
                    <section className="card pad" style={{ opacity: s.on ? 1 : 0.5 }}>
                      <h2 style={{ marginBottom: 10 }}>Preview</h2>
                      <div className="banner-pv">
                        <div className="small faint">{s.eyebrow}</div>
                        <h3>{accent(s.h)}</h3>
                        <p className="small">{s.p}</p>
                        <span className="btn sm primary" style={{ marginTop: 10 }}>{s.btn}</span>
                      </div>
                    </section>
                  </div>
                )
              })}
            </div>
          )}

          {tab === 'promo' && (
            <section className="card pad stack" style={{ maxWidth: 640 }}>
              <label className="row b">Show the top strip <input type="checkbox" className="sw" checked={content.promoOn} onChange={(e) => edit((c) => { c.promoOn = e.target.checked })} /></label>
              <Field label="Message" value={content.promo} onChange={(v) => edit((c) => { c.promo = v })} maxLength={120} hint="Put **two stars** around words to make them bold. If you name a coupon code, check it is live under Coupons & combos." />
            </section>
          )}

          {tab === 'about' && (
            <section className="card pad stack" style={{ maxWidth: 640 }}>
              <Field label="Tagline" value={content.about.sub} onChange={(v) => edit((c) => { c.about.sub = v })} maxLength={100} />
              <Field label="Opening paragraph" rows={5} value={content.about.p1} onChange={(v) => edit((c) => { c.about.p1 = v })} maxLength={800} />
              <Field label="Second paragraph" rows={5} value={content.about.p2} onChange={(v) => edit((c) => { c.about.p2 = v })} maxLength={800} />
            </section>
          )}

          {tab === 'faq' && (
            <div className="stack" style={{ maxWidth: 640 }}>
              {content.faq.map((f, i) => (
                <section className="card pad stack" key={i}>
                  <Field label={`Question ${i + 1}`} value={f.q} onChange={(v) => edit((c) => { c.faq[i].q = v })} maxLength={160} />
                  <Field label="Answer" rows={3} value={f.a} onChange={(v) => edit((c) => { c.faq[i].a = v })} maxLength={600} />
                  <div><button type="button" className="btn sm danger-text" onClick={() => edit((c) => { c.faq.splice(i, 1) })}>Remove question</button></div>
                </section>
              ))}
              <div><button type="button" className="btn" disabled={content.faq.length >= 20} onClick={() => edit((c) => { c.faq.push({ q: '', a: '' }) })}><Icon name="plus" /> Add question</button></div>
            </div>
          )}

          {tab === 'pages' && (
            <section className="card pad stack" style={{ maxWidth: 720 }}>
              <label className="field">
                <span>Page</span>
                <select value={page} onChange={(e) => setPage(e.target.value)}>
                  {Object.entries(PAGE_NAMES).map(([key, name]) => <option key={key} value={key}>{name}</option>)}
                </select>
              </label>
              <Field label="Content" rows={16} value={content.pages[page]} onChange={(v) => edit((c) => { c.pages[page] = v })} maxLength={8000} hint="Start a line with ## for a heading and - for a bullet. **Two stars** make words bold." />
            </section>
          )}

          {tab === 'contact' && (
            <section className="card pad form" style={{ maxWidth: 640 }}>
              <Field label="Phone" value={content.contact.phone} onChange={(v) => edit((c) => { c.contact.phone = v })} maxLength={20} />
              <Field label="WhatsApp" value={content.contact.whatsapp} onChange={(v) => edit((c) => { c.contact.whatsapp = v })} maxLength={20} hint="Country code and number, digits only." />
              <Field full label="Email shoppers see" type="email" value={content.contact.email} onChange={(v) => edit((c) => { c.contact.email = v })} />
              <Field full label="Address" rows={3} value={content.contact.address} onChange={(v) => edit((c) => { c.contact.address = v })} maxLength={250} />
              <p className="small faint full">Also printed on invoices and at the foot of the shop’s emails.</p>
            </section>
          )}
        </>
      )}

      <div className={draft ? 'savebar show' : 'savebar'}>
        <span>Unsaved changes</span>
        <span>
          <button type="button" className="btn sm quiet" onClick={() => setDraft(null)} disabled={busy}>Discard</button>{' '}
          <button type="button" className="btn sm primary" onClick={() => send('PUT', draft, 'Saved. The website updates within a minute or so.')} disabled={busy}>Save changes</button>
        </span>
      </div>
      {confirming && (
        <ConfirmDialog
          title="Reset all website text?"
          message="Banners, announcement, About, FAQ, policies and contact details go back to the original text. This cannot be undone."
          confirmLabel="Reset text"
          onConfirm={() => { setConfirming(false); send('DELETE', undefined, 'Original text restored') }}
          onCancel={() => setConfirming(false)}
        />
      )}
    </>
  )
}
