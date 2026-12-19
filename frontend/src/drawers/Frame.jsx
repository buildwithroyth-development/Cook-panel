import Icon from '../components/Icon.jsx'
import { closeDrawer } from '../lib/drawer.js'

/* Header, scrolling body and footer of the drawer. With onSubmit the whole panel is a form. */
export default function Frame({ title, sub, footer, onSubmit, children }) {
  const inner = (
    <>
      <header>
        <div><h1 style={{ fontSize: 20 }}>{title}</h1><div className="small muted">{sub}</div></div>
        <button type="button" className="btn icon quiet" aria-label="Close" onClick={closeDrawer}><Icon n="x" /></button>
      </header>
      <div className="body">{children}</div>
      {footer && <footer>{footer}</footer>}
    </>
  )
  return onSubmit ? <form noValidate onSubmit={e => { e.preventDefault(); onSubmit() }}>{inner}</form> : inner
}

/* Cancel + submit, pushed to the right */
export const Actions = ({ label }) => (
  <>
    <span className="sp" />
    <button type="button" className="btn" onClick={closeDrawer}>Cancel</button>
    <button className="btn primary">{label}</button>
  </>
)
