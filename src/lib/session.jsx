import { createContext, useContext, useEffect, useState } from 'react'
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth'
import { auth } from './firebase.js'
import { clearCatalogue } from './catalogue.js'
import { clearOrders } from './orders.js'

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
  if (SKIP_LOGIN) return <Session.Provider value={{ user: LOCAL_USER, signIn: async () => {}, signOut: () => {} }}>{children}</Session.Provider>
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

  return <Session.Provider value={{ user, signIn, signOut: () => signOut(auth) }}>{children}</Session.Provider>
}
