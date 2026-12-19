import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import Frame, { Actions } from './Frame.jsx'
import PhotoField from './PhotoField.jsx'
import { Field, Hold } from '../components/ui.jsx'
import { useStore, update } from '../lib/store.js'
import { closeDrawer } from '../lib/drawer.js'
import { toast, fail } from '../lib/toast.js'

export default function CategoryForm({ i }) {
  const { state } = useStore(), isNew = i === 'new', c = isNew ? { name: '', img: '' } : state.cats[i]
  const [name, setName] = useState(c.name), [img, setImg] = useState(c.img)
  const { pathname } = useLocation(), navigate = useNavigate()
  const inUse = !isNew && state.products.some(p => p.cat === c.name)
  const onPage = pathname.startsWith('/categories/')

  const save = () => {
    const n = name.trim()
    if (!n) return fail('Enter a name')
    if (state.cats.some((x, j) => j !== i && x.name.toLowerCase() === n.toLowerCase())) return fail('That category already exists')
    update(s => {
      if (isNew) return void s.cats.push({ name: n, img, on: true, tone: 'blue' })
      const cat = s.cats[i]
      s.products.forEach(p => { if (p.cat === cat.name) p.cat = n })
      cat.name = n
      cat.img = img
    })
    closeDrawer()
    toast('Category saved')
    if (!isNew && onPage) navigate('/categories/' + encodeURIComponent(n), { replace: true })
  }
  const remove = () => {
    update(s => { s.cats.splice(i, 1) })
    closeDrawer()
    toast('Category deleted')
    if (onPage) navigate('/categories')
  }

  return (
    <Frame title={isNew ? 'Add category' : 'Edit category'} sub="Shown on the website home page and menu." onSubmit={save}
      footer={<>{!isNew && !inUse && <Hold label="Hold to delete" onDone={remove} />}<Actions label="Save" /></>}>
      <PhotoField src={img} onChange={setImg} />
      <Field label="Name"><input value={name} onChange={e => setName(e.target.value)} /></Field>
      {inUse && <p className="small faint">Move its products to another category before you can delete it.</p>}
    </Frame>
  )
}
