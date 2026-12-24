import { useEffect, useRef, useState } from 'react'
import { api } from '../lib/api.js'
import { shrinkPhoto } from '../lib/photo.js'
import { fail } from '../lib/toast.js'

// The photo chosen in a form. It is uploaded only when the form is saved.
export function usePhoto(saved) {
  const [url, setUrl] = useState(saved)
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState('')

  useEffect(() => {
    if (!file) return setPreview('')
    const local = URL.createObjectURL(file)
    setPreview(local)
    return () => URL.revokeObjectURL(local)
  }, [file])

  return {
    source: preview || url,
    async choose(chosen) {
      try {
        setFile(await shrinkPhoto(chosen))
      } catch (err) {
        fail(err.message)
      }
    },
    remove() {
      setFile(null)
      setUrl('')
    },
    // Returns the link to save with the record.
    async upload() {
      if (!file) return url
      const uploaded = (await api('/images', { method: 'POST', body: file, type: file.type })).url
      // Remember it, so saving again after an error does not upload twice.
      setUrl(uploaded)
      setFile(null)
      return uploaded
    },
  }
}

export default function PhotoField({ photo }) {
  const input = useRef(null)

  return (
    <div className="row photo">
      {photo.source ? (
        <img className="thumb" src={photo.source} alt="Chosen photo" style={{ width: 72, height: 72 }} />
      ) : (
        <span className="thumb" style={{ width: 72, height: 72 }} />
      )}
      <label className="field">
        <span>Photo</span>
        <input
          ref={input}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => e.target.files[0] && photo.choose(e.target.files[0])}
        />
        <small>JPG or PNG, resized automatically.</small>
      </label>
      {photo.source && (
        <button
          type="button"
          className="btn sm"
          onClick={() => {
            photo.remove()
            input.current.value = ''
          }}
        >
          Remove
        </button>
      )}
    </div>
  )
}
