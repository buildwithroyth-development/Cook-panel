import { TODAY } from '../data/seed.js'

export const inr = n => '₹' + Math.round(n).toLocaleString('en-IN')
export const sum = (a, f) => a.reduce((t, x) => t + f(x), 0)
export const day = d => new Date(d + 'T00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
const yesterday = () => { const d = new Date(TODAY + 'T00:00Z'); d.setUTCDate(d.getUTCDate() - 1); return d.toISOString().slice(0, 10) }
export const nice = d => d === TODAY ? 'Today' : d === yesterday() ? 'Yesterday' : day(d)
export const now = () => new Date().toTimeString().slice(0, 5)
export const digits = s => String(s || '').replace(/\D/g, '')
export const telHref = phone => 'tel:+91' + digits(phone).slice(-10)
export const waLink = phone => 'https://wa.me/91' + digits(phone).slice(-10)
export const initials = name => name.split(' ').map(w => w[0]).join('').slice(0, 2)
export const validEmail = e => /^\S+@\S+\.\S+$/.test(e)

/* HTML-escape, for the print windows only (React escapes everything else) */
export const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))

/* CSV download. Cells that start like a formula are prefixed so spreadsheets do not run them. */
export function csv(name, rows) {
  const text = rows.map(r => r.map(c => {
    let v = String(c ?? '')
    if (/^[=+\-@]/.test(v)) v = "'" + v
    return '"' + v.replace(/"/g, '""') + '"'
  }).join(',')).join('\n')
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob(['\uFEFF' + text], { type: 'text/csv' }))
  a.download = name
  a.click()
  URL.revokeObjectURL(a.href)
}

/* Opens a print window. Returns false when pop-ups are blocked. */
export function printHtml(title, body) {
  const w = window.open('', '_blank')
  if (!w) return false
  w.document.write(`<title>${esc(title)}</title><style>body{font-family:Arial;padding:28px;color:#23302A}h2{color:#56755D}table{width:100%;border-collapse:collapse;margin:14px 0}td,th{border:1px solid #bbb;padding:8px;text-align:left;vertical-align:top}</style>${body}`)
  w.document.close()
  w.focus()
  w.print()
  return true
}
