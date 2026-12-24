import { useRef, useState } from 'react'
import ConfirmDialog from './ConfirmDialog.jsx'
import Drawer from './Drawer.jsx'
import PhotoField, { usePhoto } from './PhotoField.jsx'
import { api } from '../lib/api.js'
import { fail, toast } from '../lib/toast.js'

// Add a category, or edit one. Only an empty category can be deleted.
export default function CategoryDrawer({ category, productCount = 0, onClose, onSaved, onDeleted }) {
  const closer = useRef(null)
  const [name, setName] = useState(category?.name ?? '')
  const photo = usePhoto(category?.image ?? '')
  const [busy, setBusy] = useState(false)
  const [confirming, setConfirming] = useState(false)

  async function run(task) {
    setBusy(true)
    try {
      await task()
    } catch (err) {
      fail(err.message)
    }
    setBusy(false)
  }

  const save = () => {
    if (busy) return
    if (!name.trim()) return fail('Enter a name')
    run(async () => {
      const body = { name, image: await photo.upload() }
      await api(category ? `/categories/${category.id}` : '/categories', { method: category ? 'PUT' : 'POST', body })
      toast('Category saved')
      onSaved()
      closer.current()
    })
  }

  const remove = () => {
    setConfirming(false)
    run(async () => {
      await api(`/categories/${category.id}`, { method: 'DELETE' })
      toast('Category deleted')
      closer.current()
      onDeleted()
    })
  }

  return (
    <>
      <Drawer
        title={category ? 'Edit category' : 'Add category'}
        subtitle="Shown on the website home page and menu."
        onSubmit={save}
        onClose={onClose}
        footer={(close, formId) => {
          closer.current = close
          return (
            <>
              {category && productCount === 0 && (
                <button type="button" className="btn danger-text" onClick={() => setConfirming(true)} disabled={busy}>Delete</button>
              )}
              <span className="sp" />
              <button type="button" className="btn" onClick={close}>Cancel</button>
              <button type="submit" form={formId} className="btn primary" disabled={busy}>Save</button>
            </>
          )
        }}
      >
        <PhotoField photo={photo} />
        <label className="field">
          <span>Name</span>
          <input name="name" value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        {category && productCount > 0 && (
          <p className="small faint">To delete this category, first move or delete its products.</p>
        )}
      </Drawer>
      {confirming && (
        <ConfirmDialog
          title="Delete this category?"
          message={`“${category.name}” will be removed for good. This cannot be undone.`}
          confirmLabel="Delete category"
          onConfirm={remove}
          onCancel={() => setConfirming(false)}
        />
      )}
    </>
  )
}
