import { useRef, useState } from 'react'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import Drawer from '../components/Drawer.jsx'
import Icon from '../components/Icon.jsx'
import LoadError from '../components/LoadError.jsx'
import PageHeader from '../components/PageHeader.jsx'
import { alertsOn, sampleAlert, setAlerts } from '../lib/alerts.js'
import { api } from '../lib/api.js'
import { niceDate, useFetch } from '../lib/useFetch.js'
import { fail, toast } from '../lib/toast.js'

function AddStaff({ onClose, onChanged }) {
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [busy, setBusy] = useState(false)
  const closer = useRef(() => {})
  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value })

  async function save() {
    setBusy(true)
    try {
      await api('/staff', { method: 'POST', body: form })
      toast('Staff added')
      onChanged()
      closer.current()
    } catch (err) {
      fail(err.message)
      setBusy(false)
    }
  }

  return (
    <Drawer
      title="Add staff"
      subtitle="They can do everything you can in this admin."
      onSubmit={save}
      onClose={onClose}
      footer={(close, formId) => {
        closer.current = close
        return (
        <>
          <span className="sp" />
          <button type="button" className="btn" onClick={close}>Cancel</button>
          <button type="submit" form={formId} className="btn primary" disabled={busy}>Add staff</button>
        </>
        )
      }}
    >
      <label className="field"><span>Name</span><input value={form.name} maxLength={80} onChange={set('name')} /></label>
      <label className="field"><span>Email</span><input type="email" value={form.email} onChange={set('email')} autoComplete="off" /></label>
      <label className="field">
        <span>Password</span>
        <input type="password" value={form.password} onChange={set('password')} autoComplete="new-password" />
        <small>At least 8 characters. Tell it to them yourself. Leave empty if they already have an account.</small>
      </label>
    </Drawer>
  )
}

export default function Settings({ label, hint }) {
  const settings = useFetch('/settings')
  const staff = useFetch('/staff')
  const [draft, setDraft] = useState(null)
  const [busy, setBusy] = useState(false)
  const [adding, setAdding] = useState(false)
  const [removing, setRemoving] = useState(null)
  const [alerts, setAlertsShown] = useState(alertsOn)
  const form = draft ?? settings.data
  const set = (field, value) => setDraft({ ...form, [field]: value })
  const input = (field, name, props) => (
    <label className={props?.full ? 'field full' : 'field'}>
      <span>{name}</span>
      <input type={props?.type ?? 'text'} maxLength={props?.max} value={form[field]} onChange={(e) => set(field, e.target.value)} />
      {props?.hint && <small>{props.hint}</small>}
    </label>
  )

  async function save() {
    setBusy(true)
    try {
      const { razorpay: _razorpay, ...body } = draft
      await api('/settings', { method: 'PUT', body })
      await settings.load()
      setDraft(null)
      toast('Changes saved')
    } catch (err) {
      fail(err.message)
    }
    setBusy(false)
  }

  async function remove(person) {
    setRemoving(null)
    try {
      await api(`/staff/${person.uid}`, { method: 'DELETE' })
      toast(`${person.email} removed`)
      staff.load()
    } catch (err) {
      fail(err.message)
    }
  }

  return (
    <>
      <PageHeader title={label} hint={hint} />
      {settings.error && <LoadError message={settings.error} onRetry={settings.load} />}
      {!form ? (
        !settings.error && <section className="card empty">Loading…</section>
      ) : (
        <div className="stack" style={{ maxWidth: 760 }}>
          <section className="card">
            <header><h2>Store details</h2></header>
            <div className="pad form">
              {input('storeName', 'Store name', { full: true, max: 60 })}
              {input('gstin', 'GST number', { max: 15 })}
              {input('fssai', 'FSSAI licence', { max: 14 })}
              <p className="small faint full">Printed on invoices. Phone, email and address are under Website content, Contact.</p>
            </div>
          </section>

          <section className="card">
            <header><h2>Payment</h2></header>
            <div className="pad stack">
              <label className="row b">Cash on delivery <input type="checkbox" className="sw" checked={form.cod} disabled={!form.razorpay && form.cod} onChange={(e) => set('cod', e.target.checked)} /></label>
              <div className="row">
                <span className="b">Online payment (Razorpay)</span>
                <span className={`pill ${form.razorpay ? 'green' : ''}`}>{form.razorpay ? 'Set up' : 'Not set up'}</span>
              </div>
              <p className="small faint">
                {form.razorpay ? 'Shoppers can pay by UPI, card or netbanking.' : 'Cash on delivery stays on until online payment works. The Razorpay keys are secret, so they go in the server’s settings file, not on this page.'}
              </p>
            </div>
          </section>

          <section className="card">
            <header>
              <h2>New order alerts</h2>
              <input type="checkbox" className="sw" aria-label="Pop-up and sound for new orders" checked={alerts} onChange={(e) => { setAlerts(e.target.checked); setAlertsShown(e.target.checked) }} />
            </header>
            <div className="pad stack">
              <div className="row">
                <span className="muted" style={{ flex: 1 }}>A pop-up and a sound when an order comes in, while this admin is open in this browser.</span>
                <button type="button" className="btn sm" onClick={sampleAlert}>Try a sample alert</button>
              </div>
              {input('alertEmail', 'Also email new orders and website messages to', { type: 'email' })}
            </div>
          </section>

          <section className="card">
            <header>
              <h2>Staff</h2>
              <button type="button" className="btn sm" onClick={() => setAdding(true)}><Icon name="plus" /> Add staff</button>
            </header>
            {staff.error && <div className="pad"><LoadError message={staff.error} onRetry={staff.load} /></div>}
            {!staff.data ? (
              !staff.error && <div className="empty">Loading…</div>
            ) : (
              <table className="stackable">
                <tbody>
                  {staff.data.map((s) => (
                    <tr key={s.uid}>
                      <td><div className="b">{s.name || s.email}</div><div className="small faint">{s.email}</div></td>
                      <td className="small faint">{s.lastSignIn ? `Last signed in ${niceDate(s.lastSignIn)}` : 'Never signed in'}</td>
                      <td className="r">{s.you ? <span className="small faint">You</span> : <button type="button" className="btn sm danger-text" onClick={() => setRemoving(s)}>Remove</button>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        </div>
      )}

      <div className={draft ? 'savebar show' : 'savebar'}>
        <span>Unsaved changes</span>
        <span>
          <button type="button" className="btn sm quiet" onClick={() => setDraft(null)} disabled={busy}>Discard</button>{' '}
          <button type="button" className="btn sm primary" onClick={save} disabled={busy}>Save changes</button>
        </span>
      </div>
      {adding && <AddStaff onClose={() => setAdding(false)} onChanged={staff.load} />}
      {removing && (
        <ConfirmDialog
          title="Remove this person?"
          message={`${removing.email} can no longer use the admin. A screen they already have open may still show information for up to an hour, but cannot change anything.`}
          confirmLabel="Remove"
          onConfirm={() => remove(removing)}
          onCancel={() => setRemoving(null)}
        />
      )}
    </>
  )
}
