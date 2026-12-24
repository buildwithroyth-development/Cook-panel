import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import { missingSettings } from './lib/firebase.js'
import { SessionProvider } from './lib/session.jsx'
import './styles/global.css'

// An older copy of the panel may have left a service worker or cached files on this address.
// Remove them, so the browser always runs the current panel.
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistrations().then((list) => list.forEach((r) => r.unregister()))
}
if ('caches' in window) caches.keys().then((names) => names.forEach((n) => caches.delete(n)))

function SetupNeeded() {
  return (
    <main className="login">
      <div className="login-card">
        <img className="logo" src="/logo.png" alt="" />
        <h1>Setup needed</h1>
        <p className="small faint">
          The panel cannot reach Firebase because these settings are missing from <code>.env</code>:
        </p>
        <ul className="small">{missingSettings.map((k) => <li key={k}><code>{k}</code></li>)}</ul>
        <p className="small faint">
          Copy <code>.env.example</code> to <code>.env</code>, fill it in from the Firebase console
          (Project settings, Your apps), then restart <code>npm run dev</code>.
        </p>
      </div>
    </main>
  )
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {missingSettings.length ? (
      <SetupNeeded />
    ) : (
      <BrowserRouter>
        <SessionProvider>
          <App />
        </SessionProvider>
      </BrowserRouter>
    )}
  </StrictMode>,
)
