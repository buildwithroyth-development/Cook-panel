import { useState } from 'react'
import PageHeader from '../components/PageHeader.jsx'
import { LocalNote, Switch } from '../components/ui.jsx'
import { useLocal } from '../lib/local.js'

const DEFAULTS = {
  store: 'Cook with Sangeetha',
  phone: '+91 90350 18089',
  email: 'cwsmasala@gmail.com',
  gst: '',
  fssai: '',
  cod: 'On',
  key: '',
  alerts: true,
}

const SECTIONS = [['set-store', 'Store details'], ['set-pay', 'Payment'], ['set-alerts', 'Order alerts']]

export default function Settings({ label, hint }) {
  const [s, setS] = useLocal('settings', DEFAULTS)
  const bind = (key, extra = {}) => ({ value: s[key], onChange: (e) => setS((all) => ({ ...all, [key]: e.target.value })), ...extra })

  return (
    <>
      <PageHeader title={label} hint={hint} />
      <LocalNote>Saved on this computer only for now.</LocalNote>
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
        </div>
      </div>
    </>
  )
}
