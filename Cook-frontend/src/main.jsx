import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { loadCatalog } from './data/catalog.js'
import { refreshAccount } from './lib/account.js'
import { siteVersion, watchForChanges } from './lib/live.js'
import { IMG } from './lib/images.js'
import './styles/global.css'
import './styles/home.css'
import './styles/offers.css'
import './styles/motion.css'
import './styles/theme.css'
import './styles/header.css'
import './styles/card.css'
import './styles/footer.css'

for (const k of ['spice', 'grind', 'pour']) document.documentElement.style.setProperty('--img-' + k, `url("${IMG(`local/${k}.jpg`)}")`)

const root = createRoot(document.getElementById('root'))

function Unavailable({ message }) {
  return (
    <div className="wrap" style={{ padding: '80px 20px', textAlign: 'center' }}>
      <h1>We will be right back</h1>
      <p style={{ margin: '12px auto 22px', color: 'var(--soft)' }}>{message}</p>
      <button className="btn" onClick={() => location.reload()}>Try again</button>
    </div>
  )
}

/* The products come from the API, so the pages start once they are loaded.
   App is imported afterwards because some pages sort the products when they load. */
async function start() {
  const version = await siteVersion()
  try {
    await loadCatalog(version)
  } catch (err) {
    root.render(<Unavailable message={err.message} />)
    return
  }
  watchForChanges(version) // the admin's changes appear without reloading the page
  refreshAccount() // brings the profile, addresses and wishlist up to date in the background
  const { default: App } = await import('./App.jsx')
  root.render(
    <StrictMode>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <App />
      </BrowserRouter>
    </StrictMode>,
  )
}
start()
