import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Field } from '../components/ui.jsx'
import Toaster from '../components/Toaster.jsx'
import { LOGO } from '../data/seed.js'
import { toast, fail } from '../lib/toast.js'
import { signIn } from '../lib/auth.js'
import { validEmail } from '../lib/format.js'

export default function Login() {
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [email, setEmail] = useState('admin@cookwithsangeetha.in')
  const [pass, setPass] = useState('')
  const [otp, setOtp] = useState('')

  const submit = e => {
    e.preventDefault()
    if (step === 1) {
      if (!validEmail(email.trim()) || !pass) return fail('Enter your email and password')
      return setStep(2)
    }
    if (!/^\d{6}$/.test(otp)) return fail('Enter the 6-digit code')
    signIn()
    navigate('/', { replace: true })
  }

  return (
    <div className="signin">
      <form className="card" onSubmit={submit} noValidate>
        <img className="logo" src={LOGO} alt="" />
        <div>
          <h1>{step === 1 ? 'Sign in' : 'Enter your code'}</h1>
          <p className="muted">{step === 1 ? 'Cook with Sangeetha store admin' : 'We sent a 6-digit code to your phone.'}</p>
        </div>
        {step === 1 ? (
          <>
            <Field label="Email"><input type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="username" /></Field>
            <Field label="Password"><input type="password" value={pass} onChange={e => setPass(e.target.value)} autoComplete="current-password" /></Field>
          </>
        ) : (
          <Field label="Code"><input className="otp" inputMode="numeric" maxLength={6} autoComplete="one-time-code" placeholder="······" value={otp} onChange={e => setOtp(e.target.value.replace(/\D/g, ''))} autoFocus /></Field>
        )}
        <button className="btn primary" style={{ height: 42 }}>{step === 1 ? 'Continue' : 'Verify and sign in'}</button>
        <button type="button" className="link" onClick={() => toast(step === 1 ? 'Password reset link sent' : 'A new code has been sent')}>{step === 1 ? 'Forgot password?' : 'Send the code again'}</button>
        <p className="small faint">Until the API is connected, any password and any 6 digits work.</p>
      </form>
      <Toaster />
    </div>
  )
}
