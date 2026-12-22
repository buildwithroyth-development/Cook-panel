import { useState } from 'react'
import { Link } from 'react-router-dom'
import AllPhotoDrawer from '../components/AllPhotoDrawer.jsx'
import CategoryDrawer from '../components/CategoryDrawer.jsx'
import Icon from '../components/Icon.jsx'
import LoadError from '../components/LoadError.jsx'
import PageHeader from '../components/PageHeader.jsx'
import { useCatalogue } from '../lib/catalogue.js'
import { isLow } from '../lib/products.js'
import { useFetch } from '../lib/useFetch.js'

const count = (n, one, many) => `${n} ${n === 1 ? one : many}`

export default function Categories({ label, hint }) {
  const { products, categories, error, load, toggle } = useCatalogue()
  const [editing, setEditing] = useState(null) // a category, 'new', or null

  const allPhoto = useFetch('/categories/all-photo') // the "All" circle is not a category
  const [editingAll, setEditingAll] = useState(false)

  const inCategory = (id) => products.filter((p) => p.categoryId === id)

  return (
    <>
      <PageHeader
        title={label}
        hint={products ? `${count(categories.length, 'category', 'categories')}, ${count(products.length, 'product', 'products')}. Open one to see and add its products.` : hint}
        actions={
          <button type="button" className="btn primary" onClick={() => setEditing('new')} disabled={!products}>
            <Icon name="plus" />
            Add category
          </button>
        }
      />

      {error && <LoadError message={error} onRetry={load} />}

      {!products ? (
        !error && <section className="card empty">Loading categories…</section>
      ) : categories.length === 0 ? (
        <section className="card empty">
          <div className="b">No categories yet</div>
          Add your first one.
        </section>
      ) : (
        <div className="cats">
          <article className="card cat">
            <div className="open">
              {allPhoto.data?.image ? <img className="ring" src={allPhoto.data.image} alt="" /> : <span className="ring">All</span>}
              <h2>All products</h2>
              <span className="small faint">The first circle on Shop all</span>
            </div>
            <p />
            <footer>
              <button type="button" className="btn sm" disabled={!allPhoto.data} onClick={() => setEditingAll(true)}>Change photo</button>
            </footer>
          </article>
          {categories.map((c) => {
            const mine = inCategory(c.id)
            const low = mine.filter(isLow).length
            return (
              <article className={c.visible ? 'card cat' : 'card cat off'} key={c.id}>
                <Link className="open" to={`/categories/${c.id}`}>
                  {c.image ? <img className="ring" src={c.image} alt="" /> : <span className="ring">{c.name[0]}</span>}
                  <h2>{c.name}</h2>
                  <span className="link">View {count(mine.length, 'product', 'products')} ›</span>
                </Link>
                <p />
                {mine.length > 0 && (low ? <span className="tg red">{low} low on stock</span> : <span className="tg green">Stock is fine</span>)}
                <footer>
                  <button type="button" className="btn sm" onClick={() => setEditing(c)}>Edit</button>
                  <label className="small b">
                    {c.visible ? 'Shown' : 'Hidden'}{' '}
                    <input type="checkbox" className="sw" role="switch" aria-label={`Show ${c.name}`} checked={c.visible} onChange={() => toggle('categories', c)} />
                  </label>
                </footer>
              </article>
            )
          })}
        </div>
      )}

      {editingAll && <AllPhotoDrawer image={allPhoto.data.image} onClose={() => setEditingAll(false)} onSaved={allPhoto.load} />}

      {editing && (
        <CategoryDrawer
          category={editing === 'new' ? null : editing}
          productCount={editing === 'new' ? 0 : inCategory(editing.id).length}
          onClose={() => setEditing(null)}
          onSaved={load}
          onDeleted={load}
        />
      )}
    </>
  )
}
