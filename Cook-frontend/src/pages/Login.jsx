import { useState } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import EmailCodeForm from '../components/EmailCodeForm.jsx'
import { saveProfile } from '../lib/account.js'
import { get } from '../lib/store.js'
import { toast } from '../lib/toast.js'
import useTitle from '../lib/useTitle.js'

export default function Login() {
  useTitle('Login')
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const requested = params.get('next') || ''
  const next = /^\/(?![/\\])/.test(requested) ? requested : '/profile' // in-app paths only
  // Only someone already signed in when the page opens is sent on; a new sign-in may still need a name.
  const [signedIn] = useState(() => Boolean(get('user', null)))
  const [askName, setAskName] = useState(false)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [busy, setBusy] = useState(false)

  if (signedIn) return <Navigate to={next} replace />

  const done = ({ needsName }) => {
    if (needsName) setAskName(true)
    else { toast('Welcome back!'); navigate(next, { replace: true }) }
  }
  const finish = async e => {
    e.preventDefault()
    if (!name.trim()) return toast('Please enter your name')
    if (phone && !/^[6-9]\d{9}$/.test(phone)) return toast('Enter a valid 10-digit mobile number, or leave it empty')
    setBusy(true)
    try {
      await saveProfile({ name: name.trim(), phone })
      toast('Welcome to Cook with Sangeetha!')
      navigate(next, { replace: true })
    } catch (err) {
      toast(err.message)
      setBusy(false)
    }
  }

  return (
    <div className="wrap">
      <div className="otp-wrap box">
        {!askName ? (
          <>
            <h3>Login or sign up</h3>
            <p style={{ color: 'var(--mute)', marginBottom: 14 }}>Enter your email address. We will send you a one-time login code, so there is no password to remember.</p>
            <EmailCodeForm onDone={done} />
          </>
        ) : (
          <form onSubmit={finish} noValidate>
            <h3>Welcome! Tell us your name</h3>
            <p style={{ color: 'var(--mute)', marginBottom: 12 }}>So we know who to deliver to.</p>
            <label className="l" htmlFor="nm">Full name</label>
            <input id="nm" autoComplete="name" value={name} onChange={e => setName(e.target.value)} />
            <label className="l" htmlFor="ph" style={{ marginTop: 10 }}>Mobile number (for delivery updates)</label>
            <div style={{ display: 'flex', gap: 8 }}><input style={{ width: 70 }} value="+91" disabled aria-label="Country code" /><input id="ph" autoComplete="tel-national" maxLength="10" inputMode="numeric" placeholder="Optional" value={phone} onChange={e => setPhone(e.target.value.replace(/\D/g, ''))} /></div>
            <button className="btn block" style={{ marginTop: 14 }} disabled={busy}>{busy ? 'Saving…' : 'Continue'}</button>
          </form>
        )}
      </div>
    </div>
  )
}
