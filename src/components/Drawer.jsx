import { useEffect, useId, useRef } from 'react'
import Icon from './Icon.jsx'

// The design's side drawer. `footer` gets close() for its Cancel button, and the form's id
// for its submit button, which sits outside the form.
export default function Drawer({ title, subtitle, footer, onSubmit, onClose, children }) {
  const dialog = useRef(null)
  const titleId = useId()
  const formId = useId()
  const close = () => dialog.current.close()

  useEffect(() => {
    if (!dialog.current.open) dialog.current.showModal()
  }, [])

  return (
    <dialog
      ref={dialog}
      className="drawer"
      aria-labelledby={titleId}
      // Wait for the slide-out before removing the drawer.
      onClose={() => setTimeout(onClose, 220)}
      onMouseDown={(e) => e.target === dialog.current && close()}
    >
      <header>
        <div>
          <h1 id={titleId} style={{ fontSize: 20 }}>{title}</h1>
          <div className="small muted">{subtitle}</div>
        </div>
        <button type="button" className="btn icon quiet" onClick={close} aria-label="Close">
          <Icon name="x" />
        </button>
      </header>
      <form
        id={formId}
        className="body"
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          onSubmit()
        }}
      >
        {children}
      </form>
      <footer>{footer(close, formId)}</footer>
    </dialog>
  )
}
