import { useState } from 'react'
import PageHeader from '../components/PageHeader.jsx'
import { Empty, LocalNote, Seg } from '../components/ui.jsx'
import { useLocal } from '../lib/local.js'
import { toast } from '../lib/toast.js'

const SAMPLE = [
  { id: 'r1', product: 'Idli Podi', name: 'Ravi Kumar', stars: 4, text: 'Good taste, packaging is neat.', status: 'Pending', reply: '' },
  { id: 'r2', product: 'Sambar Powder', name: 'Meena S', stars: 5, text: 'Tastes just like homemade. Will order again.', status: 'Pending', reply: '' },
  { id: 'r3', product: 'Ragi Malt', name: 'Anil P', stars: 2, text: 'The pack arrived with a small tear.', status: 'Pending', reply: '' },
  { id: 'r4', product: 'Veg Masala', name: 'Divya R', stars: 5, text: 'Very fresh and fragrant.', status: 'Approved', reply: 'Thank you, Divya!' },
]

const stars = (n) => '★'.repeat(n) + '☆'.repeat(5 - n)

export default function Reviews({ label, hint }) {
  const [reviews, setReviews] = useLocal('reviews', SAMPLE)
  const [tab, setTab] = useState('Pending')
  const [rating, setRating] = useState('')
  const [replying, setReplying] = useState(null) // review id
  const [draft, setDraft] = useState('')

  const n = reviews.length
  const avg = n ? reviews.reduce((t, r) => t + r.stars, 0) / n : 0
  const list = reviews.filter((r) => r.status === tab && (!rating || r.stars === Number(rating)))
  const update = (id, change, message) => {
    setReviews((all) => all.map((r) => (r.id === id ? { ...r, ...change } : r)))
    if (message) toast(message)
  }

  return (
    <>
      <PageHeader title={label} hint={hint} />
      <LocalNote>Sample reviews, saved on this computer only for now. Shoppers' reviews do not reach this screen yet.</LocalNote>
      <div className="half sumrow">
        <section className="card pad">
          <small className="b muted">Average rating</small>
          <div className="big num">{avg.toFixed(1)} <span className="stars" aria-hidden="true">{stars(Math.round(avg))}</span></div>
          <p className="small muted">From {n} review{n === 1 ? '' : 's'}, including ones not yet approved</p>
        </section>
        <section className="card pad">
          {[5, 4, 3, 2, 1].map((s) => {
            const c = reviews.filter((r) => r.stars === s).length
            return (
              <div className="starbar" key={s}>
                <span className="num">{s} ★</span>
                <span className="meter"><i style={{ width: `${n ? (c / n) * 100 : 0}%` }} /></span>
                <span className="num r">{c}</span>
              </div>
            )
          })}
        </section>
      </div>
      <div className="bar">
        <Seg tabs={['Pending', 'Approved', 'Rejected'].map((s) => [s, s, reviews.filter((r) => r.status === s).length])} value={tab} onChange={setTab} />
        <span className="sp" />
        <select aria-label="Rating" style={{ width: 'auto' }} value={rating} onChange={(e) => setRating(e.target.value)}>
          <option value="">All ratings</option>
          {[5, 4, 3, 2, 1].map((s) => <option key={s} value={s}>{s} star</option>)}
        </select>
      </div>
      <section className="card">
        {list.length === 0 ? (
          <Empty title={`Nothing ${tab.toLowerCase()}`} note={rating ? 'Try another rating.' : "You're all caught up."} />
        ) : (
          list.map((r) => (
            <article key={r.id} className={`review${r.stars <= 2 ? ' low' : ''}`}>
              <div className="row">
                <span className="stars" role="img" aria-label={`${r.stars} out of 5`}>{stars(r.stars)}</span>
                <span className="b">{r.product}</span>
                <span className="faint small">by {r.name}</span>
                {r.stars <= 2 && <span className="tg red">Unhappy customer</span>}
              </div>
              <p>{r.text}</p>
              {r.reply && replying !== r.id && <p className="muted small"><b>Your reply:</b> {r.reply}</p>}
              {replying === r.id && (
                <div className="stack">
                  <textarea rows="2" aria-label="Your reply" value={draft} onChange={(e) => setDraft(e.target.value)} />
                  <div className="row">
                    <button type="button" className="btn sm primary" onClick={() => { update(r.id, { reply: draft.trim() }, 'Reply saved'); setReplying(null) }}>Save reply</button>
                    <button type="button" className="btn sm quiet" onClick={() => setReplying(null)}>Cancel</button>
                  </div>
                </div>
              )}
              <div className="row">
                {r.status !== 'Approved' && <button type="button" className="btn sm primary" onClick={() => update(r.id, { status: 'Approved' }, 'Review approved')}>Approve</button>}
                {r.status !== 'Rejected' && <button type="button" className="btn sm" onClick={() => update(r.id, { status: 'Rejected' }, 'Review rejected')}>Reject</button>}
                {replying !== r.id && <button type="button" className="btn sm quiet" onClick={() => { setReplying(r.id); setDraft(r.reply) }}>{r.reply ? 'Edit reply' : 'Reply'}</button>}
              </div>
            </article>
          ))
        )}
      </section>
    </>
  )
}
