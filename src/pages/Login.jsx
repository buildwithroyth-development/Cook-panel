import { useState } from 'react'
import { useSession } from '../lib/session.jsx'

export default function Login() {
  const { signIn, register, resetPassword } = useSession()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [mode, setMode] = useState('signin') // signin | forgot | create
  const forgot = mode === 'forgot'
  const [name, setName] = useState('')
  const [sent, setSent] = useState(false)

  async function submit(e) {
    e.preventDefault()
    if (mode === 'create') {
      if (!name.trim()) return setError('Enter your name.')
      if (!email.trim()) return setError('Enter your email.')
      if (password.length < 8) return setError('The password needs at least 8 characters.')
      setBusy(true)
      setError('')
      try {
        await register(name.trim(), email.trim(), password)
        setSent(true)
        setPassword('')
      } catch (err) {
        setError(err.message)
      }
      return setBusy(false)
    }
    if (forgot) {
      if (!email.trim()) return setError('Enter your email.')
      setBusy(true)
      setError('')
      try {
        await resetPassword(email)
        setSent(true)
      } catch (err) {
        setError(err.message)
      }
      return setBusy(false)
    }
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

  function switchMode(next) {
    setMode(next)
    setSent(false)
    setError('')
  }

  return (
    <main className="login">
      <form className="login-card" onSubmit={submit} noValidate>
        <img className="logo" src="/logo.png" alt="" />
        <h1>{mode === 'create' ? 'Create user' : forgot ? 'Reset password' : 'Store admin'}</h1>
        <p className="small faint">{mode === 'create' ? 'An admin has to approve your account before you can sign in.' : forgot ? 'We will email you a link to choose a new password.' : 'Sign in to manage Cook with Sangeetha.'}</p>
        {mode === 'create' && (
          <label className="field">
            <span>Name</span>
            <input autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
          </label>
        )}
        <label className="field">
          <span>Email</span>
          <input type="email" autoComplete="username" autoFocus value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        {!forgot && (
          <label className="field">
            <span>Password</span>
            <input type="password" autoComplete={mode === 'create' ? 'new-password' : 'current-password'} value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>
        )}
        {error && <p className="login-error" role="alert">{error}</p>}
        {sent && <p className="small" role="status">{mode === 'create' ? 'Account created. You can sign in once an admin approves it.' : 'If an account exists for that email, a reset link is on its way. Check your spam folder too.'}</p>}
        <button type="submit" className="btn primary" disabled={busy}>
          {mode === 'create' ? (busy ? 'Creating…' : 'Create user') : forgot ? (busy ? 'Sending…' : sent ? 'Send again' : 'Send reset link') : busy ? 'Signing in…' : 'Sign in'}
        </button>
        {mode === 'signin' ? (
          <>
            <button type="button" className="btn quiet" onClick={() => switchMode('create')}>Create user</button>
            <button type="button" className="btn quiet" onClick={() => switchMode('forgot')}>Forgot password?</button>
          </>
        ) : (
          <button type="button" className="btn quiet" onClick={() => switchMode('signin')}>Back to sign in</button>
        )}
      </form>
    </main>
  )
}
