import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import CouponForm from '../components/CouponForm.jsx'
import EmailCodeForm from '../components/EmailCodeForm.jsx'
import { SHOP } from '../data/catalog.js'
import { api } from '../lib/api.js'
import { orderPlaced } from '../lib/orders.js'
import { cartLines, totals } from '../lib/shop.js'
import { useStored, get, set, EMPTY_LIST } from '../lib/store.js'
import { inr } from '../lib/format.js'
import { toast } from '../lib/toast.js'
import useTitle from '../lib/useTitle.js'

function Option({ name, checked, onChange, title, note }) {
  return (
    <label className={'opt' + (checked ? ' on' : '')}>
      <input type="radio" name={name} checked={checked} onChange={onChange} />
      <div><b>{title}</b><small>{note}</small></div>
    </label>
  )
}

const blank = user => ({ name: user?.name || '', phone: user?.phone || '', line: '', city: '', state: 'Karnataka', pin: '' })

export default function Checkout() {
  useTitle('Checkout')
  const navigate = useNavigate()
  const user = useStored('user', null)
  const saved = useStored('addresses', EMPTY_LIST)
  useStored('cart', EMPTY_LIST)
  const applied = useStored('coupon', null)
  // checked only on arrival: placing an order empties the cart while this page is still mounted
  const [emptyOnArrival] = useState(() => !cartLines().length)

  const [form, setForm] = useState(() => blank(get('user', null)))
  const online = SHOP.payment !== 'off'
  const [chosen, setPay] = useState(online ? 'Online' : 'COD')
  // the admin can switch cash off (or online payment can stop) while this page is open
  const pay = chosen === 'COD' && !SHOP.cod ? 'Online' : chosen === 'Online' && !online ? 'COD' : chosen
  const [code, setCode] = useState(applied || '')
  const [busy, setBusy] = useState(false)

  if (emptyOnArrival) return <Navigate to="/cart" replace />

  const t = totals()
  const field = key => ({ value: form[key], onChange: e => setForm({ ...form, [key]: e.target.value }) })

  const signedIn = ({ user: u }) => {
    setForm(f => ({ ...f, name: f.name || u.name, phone: f.phone || u.phone }))
    toast('Signed in ✓')
  }
  const fillSaved = e => {
    const a = saved.find(x => x.id === e.target.value)
    if (a) setForm({ ...form, name: a.name, line: a.line, city: a.city, state: a.state, pin: a.pin })
  }

  const place = async () => {
    if (!user) return toast('Please sign in with your email first')
    const f = Object.fromEntries(Object.entries(form).map(([k, v]) => [k, v.trim()]))
    if (!f.name || !f.line || !f.city || !f.state || !/^\d{6}$/.test(f.pin)) return toast('Please complete the address (6-digit pincode)')
    if (!/^[6-9]\d{9}$/.test(f.phone.replace(/\D/g, ''))) return toast('Enter a 10-digit mobile number for the delivery')
    setBusy(true)
    try {
      const result = await api('/shop/orders', {
        method: 'POST',
        body: {
          items: t.L.map(x => ({ id: x.id, w: x.variant.w, q: x.q })),
          coupon: t.coupon || '',
          pay,
          phone: f.phone,
          address: { name: f.name, line: f.line, city: f.city, state: f.state, pin: f.pin },
        },
      })
      if (result.order) return orderPlaced(result.order, navigate)
      set('pending', result.checkout)
      navigate('/payment')
    } catch (err) {
      toast(err.message)
      setBusy(false)
    }
  }

  return (
    <div className="wrap">
      <div className="page-h"><h1>Checkout</h1></div>
      <div className="two">
        <div>
          <div className="box">
            <h3><span className="stepno">1</span>Contact</h3>
            {user ? (
              <p>Signed in as <b>{user.name || user.email}</b>{user.name && <> ({user.email})</>} ✓ <span className="meta">Order updates are emailed here.</span></p>
            ) : (
              <>
                <p style={{ color: 'var(--mute)', marginBottom: 10 }}>Sign in with your email to place the order. We email you a code: no password needed. Your order updates and invoice go to this email.</p>
                <EmailCodeForm compact onDone={signedIn} />
              </>
            )}
          </div>

          <div className="box">
            <h3><span className="stepno">2</span>Delivery address</h3>
            {saved.length > 0 && (
              <div style={{ marginBottom: 10 }}>
                <label className="l" htmlFor="sv">Use a saved address</label>
                <select id="sv" defaultValue="" onChange={fillSaved}><option value="">Select…</option>{saved.map(a => <option key={a.id} value={a.id}>{a.name}, {a.line}, {a.city}</option>)}</select>
              </div>
            )}
            <div className="fg">
              <div><label className="l" htmlFor="nm">Full name</label><input id="nm" autoComplete="name" {...field('name')} /></div>
              <div><label className="l" htmlFor="ph">Mobile number (for the delivery)</label><input id="ph" autoComplete="tel-national" maxLength="10" inputMode="numeric" {...field('phone')} /></div>
              <div className="full"><label className="l" htmlFor="ln">Address</label><input id="ln" autoComplete="street-address" placeholder="House no., street, area" {...field('line')} /></div>
              <div><label className="l" htmlFor="ct">City</label><input id="ct" autoComplete="address-level2" {...field('city')} /></div>
              <div><label className="l" htmlFor="st">State</label><input id="st" autoComplete="address-level1" {...field('state')} /></div>
              <div><label className="l" htmlFor="pin">Pincode</label><input id="pin" autoComplete="postal-code" maxLength="6" inputMode="numeric" {...field('pin')} /></div>
            </div>
            <p className="meta" style={{ marginTop: 8 }}>The address is saved to your account for next time.</p>
          </div>

          <div className="box">
            <h3><span className="stepno">3</span>Payment method</h3>
            {online && <Option name="p" checked={pay === 'Online'} onChange={() => setPay('Online')} title="Pay online" note="UPI (GPay, PhonePe, Paytm), cards and netbanking, through Razorpay" />}
            {SHOP.cod && <Option name="p" checked={pay === 'COD'} onChange={() => setPay('COD')} title="Cash on delivery" note="Pay when your order arrives" />}
          </div>
        </div>

        <div className="box sum">
          <h3>Order summary</h3>
          {t.L.map(x => <div key={x.id + ':' + x.v} style={{ fontSize: '.92rem' }}><span>{x.p.name} ({x.variant.w}) × {x.q}</span><span>{inr(x.price * x.q)}</span></div>)}
          <div style={{ borderTop: '1px solid var(--line)', marginTop: 8 }}><span>Subtotal</span><span>{inr(t.sub)}</span></div>
          {t.combos.map(c => <div className="green" key={c.id}><span>{c.name}{c.q > 1 ? ` × ${c.q}` : ''} saving</span><span>− {inr(c.saving)}</span></div>)}
          {t.disc > 0 && <div className="green"><span>Coupon ({t.coupon})</span><span>− {inr(t.disc)}</span></div>}
          <div><span>Delivery</span><span>{t.ship ? inr(t.ship) : <span className="green">FREE</span>}</span></div>
          <div className="tot"><span>Total</span><span>{inr(t.total)}</span></div>
          <CouponForm code={code} setCode={setCode} ghost />
          {t.note && <p className="demo">{t.note}</p>}
          <button className="btn block" onClick={place} disabled={busy}>{busy ? 'Placing your order…' : pay === 'COD' ? 'Place order' : `Pay ${inr(t.total)}`}</button>
          <p className="meta" style={{ marginTop: 8 }}>By placing the order you accept our <Link to="/policies#terms" style={{ textDecoration: 'underline' }}>terms</Link>. Prices and stock are confirmed when you place the order.</p>
        </div>
      </div>
    </div>
  )
}
