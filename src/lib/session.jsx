import { createContext, useContext, useEffect, useState } from 'react'
import { onAuthStateChanged, sendPasswordResetEmail, signInWithEmailAndPassword, signOut } from 'firebase/auth'
import { auth } from './firebase.js'
import { clearCatalogue } from './catalogue.js'
import { clearOrders } from './orders.js'
import { api } from './api.js'

const Session = createContext(null)
export const useSession = () => useContext(Session)

// On your own computer only: VITE_SKIP_LOGIN=true opens the panel without signing in. A built (deployed) panel ignores it.
const SKIP_LOGIN = import.meta.env.DEV && import.meta.env.VITE_SKIP_LOGIN === 'true'
const LOCAL_USER = { email: 'local test, not signed in' }

const MESSAGES = {
  'auth/invalid-credential': 'The email or password is not right.',
  'auth/invalid-email': 'Enter a valid email address.',
  'auth/user-disabled': 'This account has been turned off.',
  'auth/too-many-requests': 'Too many tries. Wait a few minutes and try again.',
  'auth/network-request-failed': 'Cannot reach the server. Check your internet.',
  'auth/operation-not-allowed': 'Email sign-in is not turned on for this project yet.',
}

export function SessionProvider({ children }) {
  if (SKIP_LOGIN) return <Session.Provider value={{ user: LOCAL_USER, signIn: async () => {}, register: async () => {}, resetPassword: async () => {}, signOut: () => {} }}>{children}</Session.Provider>
  // undefined while we find out, null when signed out
  const [user, setUser] = useState(undefined)
  useEffect(() => onAuthStateChanged(auth, async (u) => {
    if (!u) {
      clearCatalogue()
      clearOrders()
      return setUser(null)
    }
    const { claims } = await u.getIdTokenResult()
    if (claims.admin !== true) {
      await signOut(auth)
      return setUser(null)
    }
    setUser(u)
  }), [])

  async function signIn(email, password) {
    try {
      const { user: u } = await signInWithEmailAndPassword(auth, email.trim(), password)
      const { claims } = await u.getIdTokenResult(true)
      if (claims.admin !== true) {
        await signOut(auth)
        throw new Error(claims.pending ? 'Your account is waiting for an admin to approve it.' : 'This account is not an admin.')
      }
    } catch (e) {
      throw new Error(MESSAGES[e.code] ?? e.message ?? 'Could not sign in.')
    }
  }

  // Asks for an account. An admin has to approve it before it can sign in.
  const register = (name, email, password) => api('/auth/register', { method: 'POST', body: { name, email, password } })

  // Firebase emails a reset link. It answers the same whether or not the address has an account.
  async function resetPassword(email) {
    try {
      await sendPasswordResetEmail(auth, email.trim())
    } catch (e) {
      if (e.code === 'auth/user-not-found') return
      throw new Error(MESSAGES[e.code] ?? e.message ?? 'Could not send the email.')
    }
  }

  return <Session.Provider value={{ user, signIn, register, resetPassword, signOut: () => signOut(auth) }}>{children}</Session.Provider>
}
