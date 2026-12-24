import { useEffect, useState } from 'react'
import { requestCode, verifyCode } from '../lib/account.js'
import { toast } from '../lib/toast.js'

/* Sign in with a 6-digit code sent by email. Used on the login page and inside checkout.
   onDone({ user, needsName }) runs once the code is right. */
export default function EmailCodeForm({ onDone, compact = false }) {
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [sentTo, setSentTo] = useState('')
  const [devCode, setDevCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [wait, setWait] = useState(0)

  useEffect(() => {
    if (!wait) return
    const timer = setTimeout(() => setWait(wait - 1), 1000)
    return () => clearTimeout(timer)
  }, [wait])

  const send = async e => {
    e?.preventDefault()
    const clean = email.trim().toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(clean)) return toast('Enter a valid email address')
    setBusy(true)
    try {
      const result = await requestCode(clean)
      setSentTo(clean)
      setCode('')
      setDevCode(result.devCode || '')
      setWait(30)
      toast('Code sent. Please check your email.')
    } catch (err) {
      toast(err.message)
    } finally {
      setBusy(false)
    }
  }

  const verify = async e => {
    e.preventDefault()
    if (!/^\d{6}$/.test(code.trim())) return toast('Enter the 6-digit code from the email')
    setBusy(true)
    try {
      onDone(await verifyCode(sentTo, code.trim()))
    } catch (err) {
      toast(err.message)
      setBusy(false)
    }
  }

  if (!sentTo) {
    return (
      <form onSubmit={send} noValidate>
        <label className="l" htmlFor="em-login">Email address</label>
        <div style={{ display: 'flex', gap: 8, flexWrap: compact ? 'wrap' : 'nowrap' }}>
          <input id="em-login" type="email" autoComplete="email" inputMode="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} />
          {compact && <button className="btn sm" disabled={busy}>{busy ? 'Sending…' : 'Send code'}</button>}
        </div>
        {!compact && <button className="btn block" style={{ marginTop: 14 }} disabled={busy}>{busy ? 'Sending…' : 'Send login code'}</button>}
      </form>
    )
  }

  return (
    <form onSubmit={verify} noValidate>
      <p style={{ color: 'var(--mute)', marginBottom: 10 }}>
        We sent a 6-digit code to <b style={{ color: 'var(--ink)' }}>{sentTo}</b>. <button type="button" className="lnk" onClick={() => setSentTo('')}>Change</button>
      </p>
      <label className="l" htmlFor="em-code">Login code</label>
      <input id="em-code" autoFocus autoComplete="one-time-code" maxLength="6" inputMode="numeric" placeholder="······"
        style={{ letterSpacing: '.5em', textAlign: 'center', fontSize: '1.3rem' }} value={code} onChange={e => setCode(e.target.value.replace(/\D/g, ''))} />
      <button className="btn block" style={{ marginTop: 12 }} disabled={busy}>{busy ? 'Checking…' : 'Verify and continue'}</button>
      <p style={{ marginTop: 10, fontSize: '.9rem', color: 'var(--mute)' }}>
        Did not get it? Check spam, or {wait ? `resend in ${wait}s` : <button type="button" className="lnk" onClick={send}>send a new code</button>}.
      </p>
      {devCode && <p className="demo">Testing on this computer: emails are not sent, so here is the code: <b>{devCode}</b></p>}
    </form>
  )
}
