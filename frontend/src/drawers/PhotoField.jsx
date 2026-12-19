import { Field, Thumb } from '../components/ui.jsx'
import { fail } from '../lib/toast.js'

/* Picks an image and shrinks it to at most 600px wide, as a data URL */
export default function PhotoField({ src, onChange }) {
  const pick = e => {
    const file = e.target.files[0]
    if (!file) return
    const url = URL.createObjectURL(file), im = new Image()
    im.onload = () => {
      const k = Math.min(1, 600 / im.width), cv = document.createElement('canvas')
      cv.width = im.width * k; cv.height = im.height * k
      cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height)
      onChange(cv.toDataURL('image/jpeg', 0.82))
      URL.revokeObjectURL(url)
    }
    im.onerror = () => { URL.revokeObjectURL(url); fail('That file is not an image') }
    im.src = url
  }
  return (
    <div className="photo">
      <Thumb src={src} size={72} />
      <Field label="Photo" hint="JPG or PNG, resized automatically."><input type="file" accept="image/*" onChange={pick} /></Field>
    </div>
  )
}
