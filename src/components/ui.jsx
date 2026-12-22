// Small pieces the new screens share.
import { useState } from 'react'
import Icon from './Icon.jsx'

export function Seg({ tabs, value, onChange }) {
  return (
    <div className="seg">
      {tabs.map(([key, name, count]) => (
        <button key={key} type="button" aria-pressed={value === key} onClick={() => onChange(key)}>
          {name}
          {count !== undefined && <i>{count}</i>}
        </button>
      ))}
    </div>
  )
}

export function SearchField({ label, value, onChange }) {
  return (
    <label className="search">
      <Icon name="search" />
      <input aria-label={label} placeholder={label} value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  )
}

export function Switch({ checked, onChange, label }) {
  return <input type="checkbox" className="sw" role="switch" aria-label={label} checked={checked} onChange={(e) => onChange(e.target.checked)} />
}

export function Kpi({ tone, icon, label, value, note, onClick, pressed }) {
  const body = (
    <>
      <span className="kpi-top">
        <small>{label}</small>
        <span className="kpi-ic"><Icon name={icon} size={17} /></span>
      </span>
      <b className="num">{value}</b>
      <em>{note}</em>
    </>
  )
  return onClick ? (
    <button type="button" className={`card stat kpi ${tone}`} aria-pressed={pressed} onClick={onClick}>{body}</button>
  ) : (
    <div className={`card stat kpi ${tone}`}>{body}</div>
  )
}

export function Empty({ title, note }) {
  return (
    <div className="empty">
      <div className="b">{title}</div>
      {note}
    </div>
  )
}

// A line that says the screen keeps its data on this computer only.
export function LocalNote({ children }) {
  return (
    <p className="where">
      <Icon name="warn" size={14} />
      <span>{children ?? 'Saved on this computer only for now. It does not reach the website yet.'}</span>
    </p>
  )
}

// Page numbers for a list: returns the visible slice and the props for <Pager>.
export function usePaging(list, perPage = 15) {
  const [page, setPage] = useState(1)
  const pages = Math.max(1, Math.ceil(list.length / perPage))
  const current = Math.min(page, pages)
  const start = (current - 1) * perPage
  const rows = list.slice(start, start + perPage)
  return { rows, reset: () => setPage(1), pager: { start, shown: rows.length, total: list.length, page: current, pages, onPage: setPage } }
}

export const initials = (name) => name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase()
export const AVATAR_TONES = ['violet', 'teal', 'pink', 'brown', 'blue']
