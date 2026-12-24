import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { addAddress, removeAddress, saveProfile, signOut } from '../lib/account.js'
import { useStored, EMPTY_LIST } from '../lib/store.js'
import { toast } from '../lib/toast.js'
import useTitle from '../lib/useTitle.js'

const BLANK = { name: '', pin: '', line: '', city: '', state: 'Karnataka' }

/* Runs an API call, shows its error as a toast, and reports whether it worked. */
async function attempt(task, done) {
  try { await task(); if (done) toast(done); return true } catch (err) { toast(err.message); return false }
}

function Account({ user, onLogout }) {
  const addresses = useStored('addresses', EMPTY_LIST)
  const [name, setName] = useState(user.name)
  const [phone, setPhone] = useState(user.phone || '')
  const [address, setAddress] = useState(BLANK)
  const [busy, setBusy] = useState('')
  const field = key => ({ value: address[key], onChange: e => setAddress({ ...address, [key]: e.target.value }) })

  const save = async () => {
    if (!name.trim()) return toast('Please enter your name')
    if (phone && !/^[6-9]\d{9}$/.test(phone)) return toast('Enter a valid 10-digit mobile number')
    setBusy('profile')
    await attempt(() => saveProfile({ name: name.trim(), phone }), 'Profile saved ✓')
    setBusy('')
  }
  const add = async () => {
    const a = Object.fromEntries(Object.entries(address).map(([k, v]) => [k, v.trim()]))
    if (!a.name || !/^\d{6}$/.test(a.pin) || !a.line || !a.city || !a.state) return toast('Fill all fields (6-digit pincode)')
    setBusy('address')
    if (await attempt(() => addAddress(a), 'Address saved ✓')) setAddress(BLANK)
    setBusy('')
  }

  return (
    <div className="wrap">
      <div className="page-h"><h1>My account</h1></div>
      <div className="two">
        <div>
          <div className="box">
            <h3>Personal details</h3>
            <div className="fg">
              <div><label className="l" htmlFor="n">Name</label><input id="n" autoComplete="name" value={name} onChange={e => setName(e.target.value)} /></div>
              <div><label className="l" htmlFor="p">Mobile</label><input id="p" autoComplete="tel-national" maxLength="10" inputMode="numeric" value={phone} onChange={e => setPhone(e.target.value.replace(/\D/g, ''))} /></div>
              <div className="full"><label className="l" htmlFor="e">Email (you sign in with this)</label><input id="e" type="email" value={user.email} disabled /></div>
            </div>
            <button className="btn sm" style={{ marginTop: 12 }} disabled={busy === 'profile'} onClick={save}>{busy === 'profile' ? 'Saving…' : 'Save changes'}</button>
          </div>
          <div className="box">
            <h3>Saved addresses</h3>
            {!addresses.length && <p style={{ color: 'var(--mute)' }}>No saved addresses yet. The address you order with is saved here.</p>}
            {addresses.map(a => (
              <div className="addr" key={a.id}>
                <div><b>{a.name}</b><br />{a.line}, {a.city}, {a.state} – {a.pin}</div>
                <button className="rm" onClick={() => attempt(() => removeAddress(a.id), 'Address removed')}>Remove</button>
              </div>
            ))}
            <h4 style={{ margin: '14px 0 8px' }}>Add new address</h4>
            <div className="fg">
              <input placeholder="Name" aria-label="Name" {...field('name')} />
              <input placeholder="Pincode" aria-label="Pincode" maxLength="6" inputMode="numeric" {...field('pin')} />
              <input className="full" placeholder="House no., street, area" aria-label="Street address" {...field('line')} />
              <input placeholder="City" aria-label="City" {...field('city')} />
              <input placeholder="State" aria-label="State" {...field('state')} />
            </div>
            <button className="btn sm ghost" style={{ marginTop: 12 }} disabled={busy === 'address'} onClick={add}>{busy === 'address' ? 'Saving…' : 'Add address'}</button>
          </div>
        </div>
        <div>
          <div className="box">
            <h3>Quick links</h3>
            <p><Link to="/orders" style={{ color: 'var(--maroon)', fontWeight: 600 }}>My orders →</Link></p>
            <p style={{ marginTop: 8 }}><Link to="/wishlist" style={{ color: 'var(--maroon)', fontWeight: 600 }}>My wishlist →</Link></p>
            <button className="btn ghost block" style={{ marginTop: 16 }} onClick={onLogout}>Logout</button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Profile() {
  useTitle('My profile')
  const navigate = useNavigate()
  const user = useStored('user', null)
  const [leaving, setLeaving] = useState(false)
  const logout = () => { setLeaving(true); signOut(); toast('Signed out'); navigate('/', { replace: true }) }
  if (user) return <Account user={user} onLogout={logout} />
  return leaving ? null : <Navigate to="/login?next=/profile" replace />
}
