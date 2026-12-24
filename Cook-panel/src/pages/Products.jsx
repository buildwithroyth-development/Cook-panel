import { useState } from 'react'
import Icon from '../components/Icon.jsx'
import ImportDrawer from '../components/ImportDrawer.jsx'
import LoadError from '../components/LoadError.jsx'
import PageHeader from '../components/PageHeader.jsx'
import ProductDrawer from '../components/ProductDrawer.jsx'
import ProductList from '../components/ProductList.jsx'
import { useCatalogue } from '../lib/catalogue.js'

export default function Products({ label, hint }) {
  const { products, categories, error, load, addCategory, toggle } = useCatalogue()
  const [editing, setEditing] = useState(null) // a product, 'new', or null
  const [importing, setImporting] = useState(false)

  return (
    <>
      <PageHeader
        title={label}
        hint={hint}
        actions={
          <>
            <button type="button" className="btn" onClick={() => setImporting(true)} disabled={!products}>
              Import CSV
            </button>
            <button type="button" className="btn primary" onClick={() => setEditing('new')} disabled={!products}>
              <Icon name="plus" />
              Add product
            </button>
          </>
        }
      />

      {error && <LoadError message={error} onRetry={load} />}

      {!products ? (
        !error && <section className="card empty">Loading products…</section>
      ) : (
        <ProductList
          products={products}
          categories={categories}
          onEdit={setEditing}
          onToggle={(p) => toggle('products', p)}
          showCategoryFilter
          searchLabel="Search products"
          emptyHint="Add your first one."
        />
      )}
      {importing && (
        <ImportDrawer
          onClose={() => setImporting(false)}
          onImported={load}
        />
      )}

      {editing && (
        <ProductDrawer
          product={editing === 'new' ? null : editing}
          categories={categories}
          onCategory={addCategory}
          onClose={() => setEditing(null)}
          onChanged={load}
        />
      )}
    </>
  )
}
