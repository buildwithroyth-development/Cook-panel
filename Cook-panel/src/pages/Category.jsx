import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import CategoryDrawer from '../components/CategoryDrawer.jsx'
import Icon from '../components/Icon.jsx'
import LoadError from '../components/LoadError.jsx'
import MoveDrawer from '../components/MoveDrawer.jsx'
import PageHeader from '../components/PageHeader.jsx'
import ProductDrawer from '../components/ProductDrawer.jsx'
import ProductList from '../components/ProductList.jsx'
import { useCatalogue } from '../lib/catalogue.js'

// One category and the products in it.
export default function Category() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { products, categories, error, load, addCategory, toggle } = useCatalogue()
  const [editing, setEditing] = useState(null) // a product, 'new', or null
  const [drawer, setDrawer] = useState(null) // 'category', 'move', or null

  const category = categories.find((c) => c.id === id)
  const mine = products?.filter((p) => p.categoryId === id) ?? []
  const back = <Link className="link" to="/categories">‹ All categories</Link>

  if (error) return <>{back}<LoadError message={error} onRetry={load} /></>
  if (!products) return <section className="card empty">Loading category…</section>
  if (!category) return <>{back}<section className="card empty"><div className="b">Category not found</div></section></>

  return (
    <>
      {back}
      <PageHeader
        title={category.name}
        hint={`${mine.length} product${mine.length === 1 ? '' : 's'} · ${category.visible ? 'shown on the website' : 'hidden from the website'}`}
        actions={
          <>
            <button type="button" className="btn" onClick={() => setDrawer('category')}>Edit category</button>
            <button type="button" className="btn" onClick={() => setDrawer('move')}>Add existing</button>
            <button type="button" className="btn primary" onClick={() => setEditing('new')}>
              <Icon name="plus" />
              New product
            </button>
          </>
        }
      />

      <ProductList
        key={id}
        products={mine}
        categories={categories}
        onEdit={setEditing}
        onToggle={(p) => toggle('products', p)}
        searchLabel="Search in this category"
        emptyHint="Add a new product, or move an existing one here."
      />

      {drawer === 'category' && (
        <CategoryDrawer
          category={category}
          productCount={mine.length}
          onClose={() => setDrawer(null)}
          onSaved={load}
          onDeleted={() => navigate('/categories', { replace: true })}
        />
      )}
      {drawer === 'move' && (
        <MoveDrawer category={category} products={products} categories={categories} onClose={() => setDrawer(null)} onMoved={load} />
      )}
      {editing && (
        <ProductDrawer
          product={editing === 'new' ? null : editing}
          categories={categories}
          defaultCategory={id}
          onCategory={addCategory}
          onClose={() => setEditing(null)}
          onChanged={load}
        />
      )}
    </>
  )
}
