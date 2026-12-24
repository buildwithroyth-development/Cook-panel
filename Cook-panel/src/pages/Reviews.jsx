import { useState } from 'react'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import LoadError from '../components/LoadError.jsx'
import PageHeader from '../components/PageHeader.jsx'
import { api } from '../lib/api.js'
import { fail, toast } from '../lib/toast.js'
import { niceDate, useFetch } from '../lib/useFetch.js'

const Stars = ({ n }) => <span aria-label={`${n} out of 5`} style={{ color: 'var(--gold, #c9a227)', letterSpacing: 1 }}>{'★'.repeat(n)}<span style={{ opacity: 0.25 }}>{'★'.repeat(5 - n)}</span></span>

export default function Reviews({ label, hint }) {
  const { data, error, load } = useFetch('/reviews')
  const [show, setShow] = useState('all')
  const [deleting, setDeleting] = useState(null)

  async function run(job, done) {
    try {
      await job()
      toast(done)
      load()
    } catch (err) {
      fail(err.message)
    }
  }

  const list = (data ?? []).filter((r) => show === 'all' || (show === 'hidden') === r.hidden)
  const hiddenCount = (data ?? []).filter((r) => r.hidden).length

  return (
    <>
      <PageHeader title={label} hint={hint} />
      {error && <LoadError message={error} onRetry={load} />}
      {!data ? (
        !error && <section className="card empty">Loading reviews…</section>
      ) : (
        <>
          <div className="bar">
            <div className="seg" role="group" aria-label="Show">
              {[['all', `All (${data.length})`], ['shown', `On the website (${data.length - hiddenCount})`], ['hidden', `Hidden (${hiddenCount})`]].map(([key, name]) => (
                <button type="button" key={key} aria-pressed={show === key} onClick={() => setShow(key)}>{name}</button>
              ))}
            </div>
          </div>
          <section className="card">
            {list.length === 0 ? (
              <div className="empty"><div className="b">Nothing here</div>{data.length ? 'No reviews in this view.' : 'Reviews from customers who bought a product appear here.'}</div>
            ) : (
              <table className="stackable">
                <thead><tr><th>Product</th><th>Review</th><th>Customer</th><th>Status</th><th /></tr></thead>
                <tbody>
                  {list.map((r) => (
                    <tr key={r.id}>
                      <td className="b">{r.product}</td>
                      <td><Stars n={r.rating} /><div>{r.text}</div></td>
                      <td>{r.name}<div className="small faint">{niceDate(r.createdAt)}</div></td>
                      <td><span className={`pill ${r.hidden ? 'red' : 'green'}`}>{r.hidden ? 'Hidden' : 'Shown'}</span></td>
                      <td className="r">
                        <button type="button" className="btn sm" onClick={() => run(() => api(`/reviews/${r.id}/hidden`, { method: 'PATCH', body: { hidden: !r.hidden } }), r.hidden ? 'Review is on the website again' : 'Review hidden from the website')}>{r.hidden ? 'Show' : 'Hide'}</button>{' '}
                        <button type="button" className="btn sm danger-text" onClick={() => setDeleting(r)}>Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        </>
      )}
      {deleting && (
        <ConfirmDialog
          title="Delete this review?"
          message={`${deleting.name}'s review of ${deleting.product} is removed for good, and the star rating is recalculated. To keep it, hide it instead.`}
          confirmLabel="Delete review"
          onConfirm={() => { const r = deleting; setDeleting(null); run(() => api(`/reviews/${r.id}`, { method: 'DELETE' }), 'Review deleted') }}
          onCancel={() => setDeleting(null)}
        />
      )}
    </>
  )
}
