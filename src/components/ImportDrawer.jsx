import { useEffect, useRef, useState } from 'react'
import { api } from '../lib/api.js'

const SAMPLE = 'name,category,size,price,stock,mrp\nIdli Podi,Podi Varieties,200 g,80,30,90\nIdli Podi,Podi Varieties,500 g,180,12,\n'

export default function ImportDrawer({ onClose, onDone }) {
  const dialog = useRef(null)
  const latest = useRef(0)
  const [csv, setCsv] = useState('')
  const [preview, setPreview] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!dialog.current.open) dialog.current.showModal()
  }, [])

  const send = (body, dryRun) => api(`/products/import?dryRun=${dryRun}`, { method: 'POST', body, type: 'text/csv' })

  async function choose(e) {
    const file = e.target.files[0]
    const turn = ++latest.current
    setPreview(null)
    setError('')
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
      if (turn === latest.current) setError(err.message)
    }
    setBusy(false)
  }

  async function run(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await send(csv, false)
      onDone()
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  const count = preview?.products.length ?? 0

  return (
    <dialog ref={dialog} className="drawer" onClose={onClose} aria-labelledby="import-title">
      <form onSubmit={run}>
        <header>
          <h2 id="import-title">Import products</h2>
          <button type="button" className="btn sm" onClick={onClose}>Close</button>
        </header>

        <div className="body">
          <p>
            A CSV file with these columns: <b>name, category, size, price, stock</b>, and <b>mrp</b> if you have it.
            One row for each pack size.{' '}
            <a className="name-link" href={`data:text/csv;charset=utf-8,${encodeURIComponent(SAMPLE)}`} download="products-sample.csv">
              Download a sample
            </a>
          </p>
          <label className="field">
            <span>CSV file</span>
            <input type="file" accept=".csv,text/csv" onChange={choose} />
          </label>

          {preview && (
            <div aria-live="polite">
              <h3>{count} {count === 1 ? 'product' : 'products'} ready to import</h3>
              <p className="faint">They start hidden. Check them, then switch them on.</p>
              {preview.newCategories.length > 0 && <p>New categories: {preview.newCategories.join(', ')}</p>}
              {preview.skipped.length > 0 && (
                <>
                  <h3>{preview.skipped.length} {preview.skipped.length === 1 ? 'row' : 'rows'} will be skipped</h3>
                  <ul className="skipped">
                    {preview.skipped.map((s) => (
                      <li key={s.line}>Line {s.line}: {s.reason}</li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          )}
        </div>

        <footer>
          {error && <p className="error full" role="alert">{error}</p>}
          <span className="sp" />
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn primary" disabled={busy || count === 0}>Import</button>
        </footer>
      </form>
    </dialog>
  )
}
