import { useState } from 'react'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import LoadError from '../components/LoadError.jsx'
import PageHeader from '../components/PageHeader.jsx'
import { api } from '../lib/api.js'
import { fail, toast } from '../lib/toast.js'
import { niceDate, useFetch } from '../lib/useFetch.js'

const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v)
const digits = (v) => v.replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '')

export default function Inbox({ label, hint }) {
  const [tab, setTab] = useState('messages')
  const messages = useFetch('/messages')
  const subscribers = useFetch('/subscribers')
  const [deleting, setDeleting] = useState(null) // { kind, item }

  async function run(job, done, reload) {
    try {
      await job()
      if (done) toast(done)
      reload()
    } catch (err) {
      fail(err.message)
    }
  }

  const unread = (messages.data ?? []).filter((m) => !m.read).length
  const mark = (m, read) => run(() => api(`/messages/${m.id}/read`, { method: 'PATCH', body: { read } }), '', messages.load)

  async function copyEmails() {
    try {
      await navigator.clipboard.writeText(subscribers.data.map((s) => s.email).join(', '))
      toast(`${subscribers.data.length} email${subscribers.data.length === 1 ? '' : 's'} copied`)
    } catch {
      fail('Could not copy. Select the emails and copy them yourself.')
    }
  }

  const current = tab === 'messages' ? messages : subscribers

  return (
    <>
      <PageHeader
        title={label}
        hint={hint}
        actions={tab === 'subscribers' && subscribers.data?.length > 0 && <button type="button" className="btn" onClick={copyEmails}>Copy all emails</button>}
      />
      <div className="bar">
        <div className="seg" role="group" aria-label="Show">
          <button type="button" aria-pressed={tab === 'messages'} onClick={() => setTab('messages')}>Messages{unread ? ` (${unread} new)` : ''}</button>
          <button type="button" aria-pressed={tab === 'subscribers'} onClick={() => setTab('subscribers')}>Newsletter subscribers{subscribers.data ? ` (${subscribers.data.length})` : ''}</button>
        </div>
      </div>
      {current.error && <LoadError message={current.error} onRetry={current.load} />}
      {!current.data ? (
        !current.error && <section className="card empty">Loading…</section>
      ) : current.data.length === 0 ? (
        <section className="card empty"><div className="b">Nothing here yet</div>{tab === 'messages' ? 'Messages from the website contact form appear here.' : 'People who join the newsletter appear here.'}</section>
      ) : tab === 'messages' ? (
        <section className="card">
          {messages.data.map((m) => (
            <article key={m.id} style={{ padding: '14px 18px', borderBottom: '1px solid var(--line)', background: m.read ? undefined : 'var(--sunk)' }}>
              <div className="row" style={{ justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                <div><span className="b">{m.name}</span> {!m.read && <span className="pill amber">New</span>}<div className="small faint">{m.contact || 'No contact given'} · {niceDate(m.createdAt)}</div></div>
                <div className="row" style={{ gap: 6 }}>
                  {isEmail(m.contact) && <a className="btn sm" href={`mailto:${m.contact}?subject=${encodeURIComponent('Re: your message to Cook with Sangeetha Masala')}`}>Reply by email</a>}
                  {!isEmail(m.contact) && digits(m.contact).length === 10 && <a className="btn sm" href={`https://wa.me/91${digits(m.contact)}`} target="_blank" rel="noreferrer">WhatsApp</a>}
                  <button type="button" className="btn sm" onClick={() => mark(m, !m.read)}>{m.read ? 'Mark as new' : 'Mark as read'}</button>
                  <button type="button" className="btn sm danger-text" onClick={() => setDeleting({ kind: 'message', item: m })}>Delete</button>
                </div>
              </div>
              <p style={{ margin: '8px 0 0', whiteSpace: 'pre-wrap' }}>{m.message}</p>
            </article>
          ))}
        </section>
      ) : (
        <section className="card">
          <table className="stackable">
            <thead><tr><th>Email</th><th>Joined</th><th /></tr></thead>
            <tbody>
              {subscribers.data.map((s) => (
                <tr key={s.id}>
                  <td className="b">{s.email}</td>
                  <td>{niceDate(s.createdAt)}</td>
                  <td className="r"><button type="button" className="btn sm danger-text" onClick={() => setDeleting({ kind: 'subscriber', item: s })}>Remove</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
      {deleting && (
        <ConfirmDialog
          title={deleting.kind === 'message' ? 'Delete this message?' : 'Remove this subscriber?'}
          message={deleting.kind === 'message' ? `The message from ${deleting.item.name} is deleted for good.` : `${deleting.item.email} will no longer be on the list. They can join again from the website.`}
          confirmLabel={deleting.kind === 'message' ? 'Delete message' : 'Remove subscriber'}
          onConfirm={() => {
            const d = deleting
            setDeleting(null)
            run(() => api(`/${d.kind === 'message' ? 'messages' : 'subscribers'}/${d.item.id}`, { method: 'DELETE' }), d.kind === 'message' ? 'Message deleted' : 'Subscriber removed', d.kind === 'message' ? messages.load : subscribers.load)
          }}
          onCancel={() => setDeleting(null)}
        />
      )}
    </>
  )
}
