import { useRef, useState } from 'react'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import Drawer from '../components/Drawer.jsx'
import PageHeader from '../components/PageHeader.jsx'
import { LocalNote, Switch } from '../components/ui.jsx'
import { useLocal } from '../lib/local.js'
import { fail, toast } from '../lib/toast.js'

const DEFAULTS = {
  store: 'Cook with Sangeetha',
  phone: '+91 90350 18089',
  email: 'cwsmasala@gmail.com',
  gst: '',
  fssai: '',
  cod: 'On',
  key: '',
  alerts: true,
  staff: [{ name: 'Store Owner', email: 'admin@cookwithsangeetha.in', role: 'Admin' }],
}

const SECTIONS = [['set-store', 'Store details'], ['set-pay', 'Payment'], ['set-alerts', 'Order alerts'], ['set-staff', 'Staff']]

function StaffDrawer({ onAdd, onClose }) {
  const closer = useRef(null)
  const [f, setF] = useState({ name: '', email: '', role: 'Orders only' })
  function save() {
    if (!f.name.trim()) return fail('Enter a name')
    if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) return fail('Enter a valid email')
    onAdd({ ...f, name: f.name.trim(), email: f.email.trim() })
    toast('Staff added')
    closer.current()
  }
  return (
    <Drawer
      title="Add staff"
      subtitle="Choose what they can do in the panel."
      onSubmit={save}
      onClose={onClose}
      footer={(close, formId) => {
        closer.current = close
        return (
          <>
            <span className="sp" />
            <button type="button" className="btn" onClick={close}>Cancel</button>
            <button type="submit" form={formId} className="btn primary">Add staff</button>
          </>
        )
      }}
    >
      <label className="field"><span>Name</span><input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
      <label className="field"><span>Email</span><input type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
      <label className="field"><span>Can do</span>
        <select value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })}><option>Orders only</option><option>Admin</option></select>
      </label>
    </Drawer>
  )
}

export default function Settings({ label, hint }) {
  const [s, setS] = useLocal('settings', DEFAULTS)
  const [adding, setAdding] = useState(false)
  const [removing, setRemoving] = useState(null) // staff index
  const bind = (key, extra = {}) => ({ value: s[key], onChange: (e) => setS((all) => ({ ...all, [key]: e.target.value })), ...extra })
  const admins = s.staff.filter((x) => x.role === 'Admin').length

  return (
    <>
      <PageHeader title={label} hint={hint} />
      <LocalNote>Saved on this computer only for now. Who can sign in is still managed in Firebase.</LocalNote>
      <div className="setwrap">
        <nav className="setnav" aria-label="Settings sections">
          {SECTIONS.map(([id, name]) => (
            <button key={id} type="button" onClick={() => document.getElementById(id)?.scrollIntoView({ block: 'start' })}>{name}</button>
          ))}
        </nav>
        <div className="stack">
          <section className="card" id="set-store">
            <header><h2>Store details</h2></header>
            <div className="pad form">
              <label className="field full"><span>Store name</span><input {...bind('store')} /></label>
              <label className="field"><span>Phone</span><input {...bind('phone')} /></label>
              <label className="field"><span>Email</span><input type="email" {...bind('email')} /></label>
              <label className="field"><span>GST number</span><input {...bind('gst')} /></label>
              <label className="field"><span>FSSAI licence</span><input {...bind('fssai')} /></label>
            </div>
          </section>
          <section className="card" id="set-pay">
            <header><h2>Payment</h2></header>
            <div className="pad form">
              <label className="field"><span>Cash on delivery</span><select {...bind('cod')}><option>On</option><option>Off</option></select></label>
              <label className="field full"><span>Payment gateway key (Razorpay)</span><input type="password" autoComplete="off" {...bind('key')} /><small>Kept in this browser only. Do not use a secret key here.</small></label>
            </div>
          </section>
          <section className="card" id="set-alerts">
            <header>
              <h2>New order alerts</h2>
              <Switch checked={s.alerts} label="New order alerts" onChange={(alerts) => setS((all) => ({ ...all, alerts }))} />
            </header>
            <div className="pad row"><span className="muted" style={{ flex: 1 }}>A pop-up when an order comes in.</span></div>
          </section>
          <section className="card" id="set-staff">
            <header><h2>Staff</h2><button type="button" className="btn sm" onClick={() => setAdding(true)}>Add staff</button></header>
            <table className="staff">
              <tbody>
                {s.staff.map((x, i) => (
                  <tr key={x.email}>
                    <td><div className="b">{x.name}</div><div className="small faint">{x.email}</div></td>
                    <td><span className="pill">{x.role}</span></td>
                    <td className="r">
                      {x.role === 'Admin' && admins === 1 ? <span className="small faint">Only admin</span> : <button type="button" className="btn sm danger-text" onClick={() => setRemoving(i)}>Remove</button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </div>
      </div>
      {adding && <StaffDrawer onAdd={(x) => setS((all) => ({ ...all, staff: [...all.staff, x] }))} onClose={() => setAdding(false)} />}
      {removing !== null && (
        <ConfirmDialog
          title="Remove this person?"
          message={`${s.staff[removing].name} will be taken off the staff list.`}
          confirmLabel="Remove"
          onConfirm={() => {
            setS((all) => ({ ...all, staff: all.staff.filter((_, i) => i !== removing) }))
            setRemoving(null)
            toast('Staff removed')
          }}
          onCancel={() => setRemoving(null)}
        />
      )}
    </>
  )
}
