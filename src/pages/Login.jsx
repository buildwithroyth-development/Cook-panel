import { useState } from 'react'
import { useSession } from '../lib/session.jsx'

export default function Login() {
  const { signIn, resetPassword } = useSession()
  const [forgot, setForgot] = useState(false)
  const [sentTo, setSentTo] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const show = (reset) => {
    setForgot(reset)
    setSentTo('')
    setError('')
    setPassword('')
  }

  async function sendLink() {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError('Enter your email address.')
    setBusy(true)
    setError('')
    try {
      await resetPassword(email)
      setSentTo(email.trim())
    } catch (err) {
      setError(err.message)
    }
    setBusy(false)
  }

  async function submit(e) {
    e.preventDefault()
    if (forgot) return sendLink()
    if (!email.trim() || !password) return setError('Enter your email and password.')
    setBusy(true)
    setError('')
    try {
      await signIn(email, password)
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <main className="login">
      <form className="login-card" onSubmit={submit} noValidate>
        <img className="logo" src="/logo.png" alt="" />
        <h1>Store admin</h1>
        <p className="small faint">{forgot ? 'Enter your email and we will send you a link to choose a new password.' : 'Sign in to manage Cook with Sangeetha.'}</p>
        <label className="field">
          <span>Email</span>
          <input type="email" autoComplete="username" autoFocus value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        {!forgot && (
          <label className="field">
            <span>Password</span>
            <input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>
        )}
        {error && <p className="login-error" role="alert">{error}</p>}
        {sentTo && <p className="login-sent" role="status">If {sentTo} is an admin account, a reset link is on its way. Check the spam folder too.</p>}
        <button type="submit" className="btn primary" disabled={busy}>
          {forgot ? (busy ? 'Sending…' : sentTo ? 'Send the link again' : 'Send reset link') : busy ? 'Signing in…' : 'Sign in'}
        </button>
        <button type="button" className="link" onClick={() => show(!forgot)} disabled={busy}>{forgot ? 'Back to sign in' : 'Forgot password?'}</button>
      </form>
    </main>
  )
}
