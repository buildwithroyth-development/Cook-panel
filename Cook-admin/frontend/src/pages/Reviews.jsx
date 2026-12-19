import { Head, Seg, Empty } from '../components/ui.jsx'
import { useStore, update } from '../lib/store.js'
import { openDrawer } from '../lib/drawer.js'
import { toast } from '../lib/toast.js'
import useParam from '../lib/useParam.js'

const STATES = ['Pending', 'Approved', 'Rejected']
const setReview = (i, st) => { update(s => { s.reviews[i].st = st }); toast('Review ' + st.toLowerCase()) }

export default function Reviews() {
  const { state: { reviews } } = useStore()
  const [tab, setTab] = useParam('tab', 'Pending')
  const list = reviews.map((r, i) => [r, i]).filter(([r]) => r.st === tab)
  return (
    <>
      <Head title="Reviews" sub="Only approved reviews appear on the website." />
      <div className="bar"><Seg value={tab} onChange={setTab} items={STATES.map(s => [s, s, reviews.filter(r => r.st === s).length])} /></div>
      <section className="card">
        {list.length ? list.map(([r, i]) => (
          <article className="review" key={i}>
            <div className="row">
              <span className="stars" aria-label={`${r.s} out of 5`}>{'★'.repeat(r.s)}{'☆'.repeat(5 - r.s)}</span>
              <span className="b">{r.p}</span><span className="faint small">by {r.n}</span>
            </div>
            <p>{r.t}</p>
            {r.reply && <p className="muted small"><b>Your reply:</b> {r.reply}</p>}
            <div className="row">
              {r.st !== 'Approved' && <button type="button" className="btn sm primary" onClick={() => setReview(i, 'Approved')}>Approve</button>}
              {r.st !== 'Rejected' && <button type="button" className="btn sm" onClick={() => setReview(i, 'Rejected')}>Reject</button>}
              <button type="button" className="btn sm quiet" onClick={() => openDrawer('reply', { i })}>Reply</button>
            </div>
          </article>
        )) : <Empty title={'Nothing ' + tab.toLowerCase()}>You're all caught up.</Empty>}
      </section>
    </>
  )
}
