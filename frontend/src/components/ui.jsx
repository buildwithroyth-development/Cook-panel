import { useRef, useState } from 'react'
import Icon from './Icon.jsx'
import { inr } from '../lib/format.js'
import { money, LOW } from '../lib/derived.js'

export const Pill = ({ tone = '', children }) => <span className={'pill ' + tone}>{children}</span>
export const Tag = ({ tone, children }) => <span className={'tg ' + tone}>{children}</span>
export const CatTag = ({ cat, cats }) => <Tag tone={cats.find(c => c.name === cat)?.tone || 'blue'}>{cat}</Tag>
export const PayTag = ({ pay }) => <Tag tone={{ UPI: 'violet', Card: 'blue', COD: 'amber' }[pay]}>{pay}</Tag>
export function MoneyTag({ order }) {
  const m = money(order)
  return m ? <Tag tone={m[1]}>{m[0]}</Tag> : null
}
export const StockPill = ({ n }) =>
  n === 0 ? <Pill tone="red">Out of stock</Pill> : n <= LOW ? <Pill tone="amber">{n} left</Pill> : <Pill tone="green">{n} in stock</Pill>

export const Empty = ({ title, children }) => <div className="empty"><div className="b">{title}</div>{children}</div>

export const Head = ({ title, sub, children }) => (
  <div className="head">
    <div><h1>{title}</h1><p>{sub}</p></div>
    {children}
  </div>
)

export const Thumb = ({ src, size = 40 }) =>
  src ? <img className="thumb" src={src} alt="" style={{ width: size, height: size }} /> : <span className="thumb" style={{ width: size, height: size }} />

/* Segmented tabs: items are [value, label, count?] */
export const Seg = ({ value, onChange, items }) => (
  <div className="seg">
    {items.map(([v, l, n]) => (
      <button key={v} type="button" aria-pressed={value === v} onClick={() => onChange(v)}>
        {l}{n != null && <i>{n}</i>}
      </button>
    ))}
  </div>
)

export const Search = ({ value, onChange, placeholder }) => (
  <label className="search">
    <Icon n="search" />
    <input data-search value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} />
  </label>
)

export const Field = ({ label, hint, className = '', children }) => (
  <label className={'field ' + className}>
    <span>{label}</span>
    {children}
    {hint && <small>{hint}</small>}
  </label>
)

export const Switch = ({ on, onChange, label }) => (
  <input type="checkbox" className="sw" role="switch" aria-label={label} checked={!!on} onChange={e => onChange(e.target.checked)} />
)

/* Press and hold (pointer or keyboard) for actions that are hard to undo */
export function Hold({ label, onDone, className = '' }) {
  const [holding, setHolding] = useState(false)
  const timer = useRef(0)
  const start = () => {
    if (timer.current) return
    setHolding(true)
    timer.current = setTimeout(() => { stop(); onDone() }, 1400)
  }
  const stop = () => { clearTimeout(timer.current); timer.current = 0; setHolding(false) }
  return (
    <button type="button" className={`btn hold ${className} ${holding ? 'holding' : ''}`} title="Press and hold to confirm"
      onPointerDown={e => e.button === 0 && start()} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop}
      onKeyDown={e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) start() } }} onKeyUp={stop} onBlur={stop}>
      {label}<span className="fill" aria-hidden="true">Keep holding…</span>
    </button>
  )
}

/* Sales by day. rows: [label, amount] */
export function Chart({ rows }) {
  if (!rows.length) return <Empty title="No days selected">Pick an end date after the start date.</Empty>
  const mx = Math.max(1, ...rows.map(r => r[1])), skip = Math.ceil(rows.length / 10)
  return (
    <div className="chart">
      {rows.map(([d, v], i) => (
        <button key={i} type="button" className="col" aria-label={`${d}: ${inr(v)}`}>
          <u style={{ bottom: v / mx * 100 + '%' }}>{d}: {inr(v)}</u>
          <i style={{ height: v / mx * 100 + '%' }} />
          <span>{i % skip ? '' : d}</span>
        </button>
      ))}
    </div>
  )
}

/* Ranked horizontal bars. rows: [name, value] */
export function HBars({ rows, format = inr }) {
  if (!rows.length) return <p className="muted">No sales in this period.</p>
  return rows.map(([n, v]) => (
    <div className="hbar" key={n}>
      <span>{n}</span>
      <span><i style={{ width: v / Math.max(1, rows[0][1]) * 100 + '%' }} /></span>
      <span className="r num money">{format(v)}</span>
    </div>
  ))
}
