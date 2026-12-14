import { useEffect, useId, useRef } from 'react'

// A pop-up that asks before something that cannot be undone. Escape cancels.
export default function ConfirmDialog({ title, message, confirmLabel, onConfirm, onCancel }) {
  const dialog = useRef(null)
  const titleId = useId()
  const messageId = useId()

  useEffect(() => {
    if (!dialog.current.open) dialog.current.showModal()
  }, [])

  return (
    <dialog
      ref={dialog}
      className="confirm"
      role="alertdialog"
      aria-labelledby={titleId}
      aria-describedby={messageId}
      onClose={onCancel}
    >
      <h2 id={titleId}>{title}</h2>
      <p id={messageId} className="muted">{message}</p>
      <div className="actions">
        {/* Cancel comes first, so it has the focus when the pop-up opens. */}
        <button type="button" className="btn" onClick={() => dialog.current.close()}>Cancel</button>
        <button type="button" className="btn danger" onClick={onConfirm}>{confirmLabel}</button>
      </div>
    </dialog>
  )
}
