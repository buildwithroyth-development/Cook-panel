import { createContext, useContext, useEffect, useState } from 'react'
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth'
import { api } from './api.js'
import { auth } from './firebase.js'
import { clearCatalogue } from './catalogue.js'
import { clearOrders } from './orders.js'

const Session = createContext(null)
export const useSession = () => useContext(Session)

const MESSAGES = {
  'auth/invalid-credential': 'The email or password is not right.',
  'auth/invalid-email': 'Enter a valid email address.',
  'auth/user-disabled': 'This account has been turned off.',
  'auth/too-many-requests': 'Too many tries. Wait a few minutes and try again.',
  'auth/network-request-failed': 'Cannot reach the server. Check your internet.',
  'auth/operation-not-allowed': 'Email sign-in is not turned on for this project yet.',
}

export function SessionProvider({ children }) {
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
        throw new Error('This account is not an admin.')
      }
    } catch (e) {
      throw new Error(MESSAGES[e.code] ?? e.message ?? 'Could not sign in.')
    }
  }

  // The API emails the link. An address that is not an admin gets the same answer,
  // so this page does not tell strangers who the staff are.
  const resetPassword = (email) => api('/auth/reset-password', { method: 'POST', body: { email: email.trim() } })

  return <Session.Provider value={{ user, signIn, resetPassword, signOut: () => signOut(auth) }}>{children}</Session.Provider>
}
