import { useRef, useState } from 'react'
import Drawer from './Drawer.jsx'
import { api } from '../lib/api.js'
import { fail, toast } from '../lib/toast.js'

const SAMPLE = 'name,category,size,price,stock,mrp\nIdli Podi,Podi Varieties,200 g,80,30,90\nIdli Podi,Podi Varieties,500 g,180,12,\n'

export default function ImportDrawer({ onClose, onImported }) {
  const closer = useRef(null)
  const latest = useRef(0)
  const [csv, setCsv] = useState('')
  const [preview, setPreview] = useState(null)
  const [busy, setBusy] = useState(false)

  const send = (body, dryRun) => api(`/products/import?dryRun=${dryRun}`, { method: 'POST', body, type: 'text/csv' })

  async function choose(e) {
    const file = e.target.files[0]
    const turn = ++latest.current
    setPreview(null)
    setCsv('')
    if (!file) return
    setBusy(true)
    try {
      const text = await file.text()
      const result = await send(text, true)
      if (turn !== latest.current) return // another file was chosen meanwhile
      setCsv(text)
      setPreview(result)
    } catch (err) {
      if (turn === latest.current) fail(err.message)
    }
    setBusy(false)
  }

  async function run() {
    if (busy || count === 0) return
    setBusy(true)
    try {
      const result = await send(csv, false)
      toast(`${result.products.length} added as hidden, ${result.skipped.length} skipped`)
      onImported()
      closer.current()
    } catch (err) {
      fail(err.message)
      setBusy(false)
    }
  }

  const count = preview?.products.length ?? 0

  return (
    <Drawer
      title="Import products"
      subtitle="A CSV file with these columns: name, category, size, price, stock"
      onSubmit={run}
      onClose={onClose}
      footer={(close, formId) => {
        closer.current = close
        return (
          <>
            <span className="sp" />
            <button type="button" className="btn" onClick={close}>Cancel</button>
            <button type="submit" form={formId} className="btn primary" disabled={busy || count === 0}>Import</button>
          </>
        )
      }}
    >
      <label className="field">
        <span>CSV file</span>
        <input type="file" accept=".csv,text/csv" onChange={choose} />
      </label>
      <p className="small muted">
        One row for each pack size. Add an mrp column if you have it.{' '}
        <a className="link" href={`data:text/csv;charset=utf-8,${encodeURIComponent(SAMPLE)}`} download="products-sample.csv">
          Download a sample
        </a>
      </p>

      {preview && (
        <div aria-live="polite">
          <h2>{count} {count === 1 ? 'product' : 'products'} ready to import</h2>
          <p className="small faint">They start hidden. Check them, then switch them on.</p>
          {preview.newCategories.length > 0 && <p>New categories: {preview.newCategories.join(', ')}</p>}
          {preview.skipped.length > 0 && (
            <>
              <h2>{preview.skipped.length} {preview.skipped.length === 1 ? 'row' : 'rows'} will be skipped</h2>
              <ul className="skipped">
                {preview.skipped.map((row) => (
                  <li key={row.line}>Line {row.line}: {row.reason}</li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}
    </Drawer>
  )
}
