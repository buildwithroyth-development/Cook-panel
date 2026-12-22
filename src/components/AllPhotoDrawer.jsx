import { useRef, useState } from 'react'
import Drawer from './Drawer.jsx'
import PhotoField, { usePhoto } from './PhotoField.jsx'
import { api } from '../lib/api.js'
import { fail, toast } from '../lib/toast.js'

// The photo in the "All" circle on the website's Shop all page.
export default function AllPhotoDrawer({ image, onClose, onSaved }) {
  const closer = useRef(() => {})
  const photo = usePhoto(image)
  const [busy, setBusy] = useState(false)

  async function save() {
    if (busy) return
    setBusy(true)
    try {
      await api('/categories/all-photo', { method: 'PUT', body: { image: await photo.upload() } })
      toast('Photo saved')
      onSaved()
      closer.current()
    } catch (err) {
      fail(err.message)
      setBusy(false)
    }
  }

  return (
    <Drawer
      title="All products photo"
      subtitle="The first circle on Shop all. A square photo fits best. Without one it says All."
      onSubmit={save}
      onClose={onClose}
      footer={(close, formId) => {
        closer.current = close
        return (
          <>
            <span className="sp" />
            <button type="button" className="btn" onClick={close}>Cancel</button>
            <button type="submit" form={formId} className="btn primary" disabled={busy}>Save</button>
          </>
        )
      }}
    >
      <PhotoField photo={photo} />
    </Drawer>
  )
}
