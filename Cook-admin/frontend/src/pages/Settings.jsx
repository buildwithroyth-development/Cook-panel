import { Head, Field, Pill, Hold, Switch } from '../components/ui.jsx'
import { useStore, view, editDraft, update, resetAll } from '../lib/store.js'
import { openDrawer } from '../lib/drawer.js'
import { testOrder } from '../lib/orders.js'
import { toast } from '../lib/toast.js'

export default function Settings() {
  const snap = useStore(), s = view(snap).settings, staff = snap.state.staff
  const f = (label, key, props = {}, className = '') => (
    <Field label={label} className={className}>
      <input value={s[key]} onChange={e => editDraft(d => { d.settings[key] = e.target.value })} {...props} />
    </Field>
  )
  const admins = staff.filter(x => x.r === 'Admin').length
  /* alerts apply straight away, without the save bar */
  const setAlerts = on => { update(st => { st.settings.alerts = on }); editDraft(d => { d.settings.alerts = on }); toast('Order alerts are ' + (on ? 'on' : 'off')) }

  return (
    <>
      <Head title="Settings" sub="Store details, payments and who can sign in." />
      <div className="stack" style={{ maxWidth: 760 }}>
        <section className="card"><header><h2>Store details</h2></header>
          <div className="pad form">{f('Store name', 'store', {}, 'full')}{f('Phone', 'phone')}{f('Email', 'email', { type: 'email' })}{f('GST number', 'gst')}{f('FSSAI licence', 'fssai')}</div>
        </section>
        <section className="card"><header><h2>Payment</h2></header>
          <div className="pad form">
            <Field label="Cash on delivery"><select value={s.cod} onChange={e => editDraft(d => { d.settings.cod = e.target.value })}><option>On</option><option>Off</option></select></Field>
            {f('Payment gateway key (Razorpay)', 'key', { type: 'password', autoComplete: 'off' }, 'full')}
          </div>
        </section>
        <section className="card"><header><h2>New order alerts</h2><Switch on={snap.state.settings.alerts} label="New order alerts" onChange={setAlerts} /></header>
          <div className="pad row"><span className="muted" style={{ flex: 1 }}>A pop-up and a sound when an order comes in.</span><button type="button" className="btn sm" onClick={testOrder}>Try a sample order</button></div>
        </section>
        <section className="card"><header><h2>Staff</h2><button type="button" className="btn sm" onClick={() => openDrawer('staff')}>Add staff</button></header>
          <table><tbody>
            {staff.map((x, i) => (
              <tr key={x.e}>
                <td><div className="b">{x.n}</div><div className="small faint">{x.e}</div></td>
                <td><Pill>{x.r}</Pill></td>
                <td className="r">{x.r === 'Admin' && admins === 1 ? <span className="small faint">Only admin</span>
                  : <Hold label="Hold to remove" className="sm" onDone={() => { update(st => { st.staff.splice(i, 1) }); toast('Staff removed') }} />}</td>
              </tr>
            ))}
          </tbody></table>
        </section>
        <section className="card"><header><h2>Sample data</h2></header>
          <div className="pad row"><span className="muted" style={{ flex: 1 }}>Until the API is connected, changes are kept in this browser. Reset to start again from the sample data.</span>
            <Hold label="Hold to reset" className="sm" onDone={() => { resetAll(); toast('Sample data restored') }} /></div>
        </section>
      </div>
    </>
  )
}
