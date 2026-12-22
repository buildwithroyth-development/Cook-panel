// Small charts drawn with plain elements. Styles are in global.css.
import { dayName } from '../lib/orders.js'
import { inr, today } from '../lib/products.js'

const orderCount = (n) => `${n} order${n === 1 ? '' : 's'}`

export function WeekChart({ days }) {
  const max = Math.max(1, ...days.map((d) => d.sales))
  const best = days.findIndex((d) => d.sales === max)
  return (
    <div className="chart week">
      {days.map((d, i) => {
        const bottom = `${(d.sales / max) * 100}%`
        const name = `${dayName(d.date)}: ${inr(d.sales)}`
        return (
          <button type="button" className="col" key={d.date} aria-label={name}>
            {i === best || i === days.length - 1 ? (
              <strong className="num" style={{ bottom }}>{inr(d.sales)}</strong>
            ) : (
              <u style={{ bottom }}>{name}</u>
            )}
            <i style={{ height: bottom, ...(!d.sales && { minHeight: 0 }) }} />
            <span>{d.date === today() ? 'Today' : dayName(d.date)}</span>
          </button>
        )
      })}
    </div>
  )
}

export function HBars({ rows }) {
  if (!rows.length) return <p className="muted">No sales in this period.</p>
  return rows.map(([name, value]) => (
    <div className="hbar" key={name}>
      <span>{name}</span>
      <span><i style={{ width: `${(value / Math.max(1, rows[0][1])) * 100}%` }} /></span>
      <span className="r num money">{inr(value)}</span>
    </div>
  ))
}

export function RankBars({ rows, total }) {
  return (
    <div className="pad rank">
      {rows.map(([name, value]) => (
        <div className="r1" key={name}>
          <span>{name}</span>
          <b className="num">{inr(value)}</b>
          <em className="num">{Math.round((value / Math.max(1, total)) * 100)}%</em>
          <span className="track"><i style={{ width: `${(value / Math.max(1, rows[0][1])) * 100}%` }} /></span>
        </div>
      ))}
    </div>
  )
}

// A fixed colour for each name, so changing the period never repaints a slice.
const HUE = { UPI: '#2E78C7', Card: '#7B4FB8', COD: '#C58511', Website: '#56755D', Phone: '#2E78C7', WhatsApp: '#14976B', 'In person': '#C58511' }
const hue = (name) => HUE[name] ?? '#8A7F76'

export function Donut({ rows }) {
  const total = Math.max(1, rows.reduce((t, [, v]) => t + v, 0))
  let at = 0
  return (
    <div className="donut">
      <div className="ringwrap">
        <svg viewBox="0 0 42 42" role="img" aria-label={rows.map(([k, v]) => `${k} ${Math.round((v / total) * 100)}%`).join(', ')}>
          {rows.map(([name, value]) => {
            const share = (value / total) * 100
            const length = Math.max(0.3, share - (rows.length > 1 ? 0.7 : 0))
            const offset = 25 - at
            at += share
            return (
              <circle key={name} cx="21" cy="21" r="15.915" fill="none" stroke={hue(name)} strokeWidth="6" strokeDasharray={`${length} ${100 - length}`} strokeDashoffset={offset}>
                <title>{`${name}: ${inr(value)} (${Math.round(share)}%)`}</title>
              </circle>
            )
          })}
        </svg>
        <div className="mid"><b className="num">{inr(total)}</b><small>total</small></div>
      </div>
      <ul>
        {rows.map(([name, value]) => (
          <li key={name}>
            <i style={{ background: hue(name) }} />
            <span>{name}</span>
            <b className="num">{Math.round((value / total) * 100)}%</b>
            <em className="num">{inr(value)}</em>
          </li>
        ))}
      </ul>
    </div>
  )
}

const niceTop = (value) => {
  const power = 10 ** Math.floor(Math.log10(Math.max(value, 1)))
  return [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find((step) => value / power <= step) * power
}
const short = (v) => (v >= 1000 ? `₹${(v / 1000).toLocaleString('en-IN', { maximumFractionDigits: 2 })}k` : `₹${v}`)
const STEPS = [0, 1, 2, 3, 4]

// Bars for a few days, a line for many. `metric` is 'sales' or 'orders'.
export function SalesChart({ days, metric }) {
  const money = metric === 'sales'
  const value = (d) => (money ? d.sales : d.orders)
  const max = Math.max(...days.map(value))
  const top = money ? niceTop(Math.max(max, 400) / 4) * 4 : Math.max(4, Math.ceil(max / 4) * 4)
  const n = days.length
  const line = n > 10
  const average = days.reduce((t, d) => t + value(d), 0) / n
  const x = (i) => ((i + 0.5) / n) * 100
  const points = days.map((d, i) => `${x(i)},${100 - (value(d) / top) * 100}`).join(' ')
  const every = Math.ceil(n / 7)

  return (
    <>
      <div className={line ? 'plot line' : 'plot bars'}>
        <div className="yaxis" aria-hidden="true">
          {STEPS.map((i) => (
            <span key={i} style={{ bottom: `${i * 25}%` }}>{money ? short((top * i) / 4) : (top * i) / 4}</span>
          ))}
        </div>
        <div className="area">
          {STEPS.map((i) => <i key={i} className={i ? 'grid' : 'grid base'} style={{ bottom: `${i * 25}%` }} />)}
          {line && (
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <defs>
                <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#56755D" stopOpacity=".28" />
                  <stop offset="1" stopColor="#56755D" stopOpacity="0" />
                </linearGradient>
              </defs>
              <polygon points={`${x(0)},100 ${points} ${x(n - 1)},100`} fill="url(#fade)" />
              <polyline points={points} fill="none" stroke="#56755D" strokeWidth="2.5" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            </svg>
          )}
          {n > 1 && average > 0 && <i className="avg" style={{ bottom: `${(average / top) * 100}%` }} />}
          <div className="days">
            {days.map((d, i) => {
              const height = (value(d) / top) * 100
              return (
                <button type="button" key={d.date} className={x(i) > 70 ? 'd left' : 'd'} aria-label={`${dayName(d.date)}: ${inr(d.sales)}, ${orderCount(d.orders)}`}>
                  {line ? (
                    <i className="dot" style={{ bottom: `${height}%` }} />
                  ) : (
                    <i className="bar_" style={{ height: `${height}%` }}>
                      {value(d) > 0 && <b className="num">{money ? inr(value(d)) : value(d)}</b>}
                    </i>
                  )}
                  <span className="tipbox" style={{ bottom: `min(${height}%, 62%)` }}>
                    <b>{dayName(d.date)}</b>
                    <span>{inr(d.sales)}</span>
                    <span>{orderCount(d.orders)}</span>
                  </span>
                </button>
              )
            })}
          </div>
        </div>
        <div className="xaxis" aria-hidden="true">
          {days.map((d, i) => (
            <span key={d.date}>{(n - 1 - i) % every ? '' : d.date === today() ? 'Today' : dayName(d.date)}</span>
          ))}
        </div>
      </div>
      <div className="legend small muted">
        <span><i className="k solid" />{money ? 'Sales' : 'Orders'} each day</span>
        {n > 1 && average > 0 && (
          <span><i className="k dash" />Average {money ? inr(average) : `${average.toFixed(1)} orders`} a day</span>
        )}
      </div>
    </>
  )
}
