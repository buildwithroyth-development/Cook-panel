import { useRef, useState } from 'react'
import Drawer from './Drawer.jsx'
import { api } from '../lib/api.js'
import { fail, toast } from '../lib/toast.js'

// Moves existing products into a category.
export default function MoveDrawer({ category, products, categories, onClose, onMoved }) {
  const closer = useRef(null)
  const [query, setQuery] = useState('')
  const [picked, setPicked] = useState([])
  const [busy, setBusy] = useState(false)

  const others = products.filter((p) => p.categoryId !== category.id)
  const shown = others.filter((p) => p.name.toLowerCase().includes(query.trim().toLowerCase()))
  const categoryName = (id) => categories.find((c) => c.id === id)?.name ?? '—'

  const pick = (id) => setPicked((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]))

  async function move() {
    if (busy) return
    if (!picked.length) return fail('Tick at least one product')
    setBusy(true)
    try {
      await api(`/categories/${category.id}/products`, { method: 'PUT', body: { productIds: picked } })
      toast(`${picked.length} moved to ${category.name}`)
      onMoved()
      closer.current()
    } catch (err) {
      fail(err.message)
    }
    setBusy(false)
  }

  return (
    <Drawer
      title={`Add to ${category.name}`}
      subtitle="A product sits in one category, so it moves out of its current one."
      onSubmit={move}
      onClose={onClose}
      footer={(close, formId) => {
        closer.current = close
        return (
          <>
            <span className="sp" />
            <button type="button" className="btn" onClick={close}>Cancel</button>
            <button type="submit" form={formId} className="btn primary" disabled={busy}>Move here</button>
          </>
        )
      }}
    >
      <input
        placeholder="Search products"
        aria-label="Search products"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
      />
      <div>
        {shown.map((p) => (
          <label className="row pick" style={{ padding: '7px 0' }} key={p.id}>
            <input type="checkbox" checked={picked.includes(p.id)} onChange={() => pick(p.id)} />
            {p.image ? <img className="thumb" src={p.image} alt="" style={{ width: 32, height: 32 }} /> : <span className="thumb" style={{ width: 32, height: 32 }} />}
            <span>{p.name}</span>
            <span className="faint small">{categoryName(p.categoryId)}</span>
          </label>
        ))}
        {!shown.length && <p className="small faint">{others.length ? 'No products found' : 'Every product is already in this category.'}</p>}
      </div>
    </Drawer>
  )
}
