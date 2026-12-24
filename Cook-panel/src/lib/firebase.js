import { initializeApp } from 'firebase/app'
import { connectAuthEmulator, getAuth } from 'firebase/auth'

const env = import.meta.env

// Without these the Firebase SDK throws on start and the page stays blank,
// so main.jsx shows a setup message instead of the app.
export const missingSettings = ['VITE_FIREBASE_API_KEY', 'VITE_FIREBASE_AUTH_DOMAIN', 'VITE_FIREBASE_PROJECT_ID'].filter((k) => !env[k])

export const auth = missingSettings.length
  ? null
  : getAuth(
      initializeApp({
        apiKey: env.VITE_FIREBASE_API_KEY,
        authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
        projectId: env.VITE_FIREBASE_PROJECT_ID,
        appId: env.VITE_FIREBASE_APP_ID || undefined,
      }),
    )

// Local development against the Firebase emulator (see Cook-API's `npm run emulators`).
if (auth && env.VITE_FIREBASE_AUTH_EMULATOR) {
  connectAuthEmulator(auth, env.VITE_FIREBASE_AUTH_EMULATOR, { disableWarnings: true })
}
