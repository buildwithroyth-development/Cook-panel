// Loading orders, and the sums the dashboard and reports are built from.
import { useCallback, useEffect, useState } from 'react'
import { api } from './api.js'
import { inr, today } from './products.js'

// Kept between screens so the dashboard and reports open with what was loaded last.
let cached = null

export function clearOrders() {
  cached = null
}

// Reload orders every minute and whenever the admin comes back to this tab.
export function useAutoRefresh(load) {
  useEffect(() => {
    const again = () => document.visibilityState === 'visible' && load()
    const timer = setInterval(again, 60000)
    document.addEventListener('visibilitychange', again)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', again)
    }
  }, [load])
}

export function useOrders() {
  const [orders, setOrdersState] = useState(cached)
  const setOrders = (list) => {
    cached = list
    setOrdersState(list)
  }
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    try {
      setOrders(await api('/orders'))
      setError('')
    } catch (err) {
      setError(err.message)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  return { orders, error, load }
}

export const LABEL = { New: 'Placed', Packed: 'Packed', Delivered: 'Delivered', Cancelled: 'Cancelled', Refunded: 'Refunded' }
export const TONE = { New: 'amber', Packed: 'blue', Delivered: 'green', Cancelled: 'red', Refunded: 'red' }

export const isSale = (o) => o.status !== 'Cancelled' && o.status !== 'Refunded'
export const isToDo = (o) => o.status === 'New' || o.status === 'Packed'
export const amountDue = (o) => (isSale(o) ? Math.max(0, o.total - o.paid) : 0)

export const sum = (list, value) => list.reduce((total, item) => total + value(item), 0)

export const shift = (date, days) => new Date(Date.parse(date) + days * 864e5).toISOString().slice(0, 10)

export const dayName = (date) => new Date(`${date}T00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })

export const niceDay = (date) =>
  date === today() ? 'Today' : date === shift(today(), -1) ? 'Yesterday' : dayName(date)

export const salesBetween = (orders, from, to) => orders.filter((o) => o.date >= from && o.date <= to && isSale(o))

// One entry per day from `from` to `to`, including days with nothing sold.
export function byDay(orders, from, to) {
  const days = []
  for (let date = from; date <= to; date = shift(date, 1)) {
    const list = salesBetween(orders, date, date)
    days.push({ date, sales: sum(list, (o) => o.total), orders: list.length })
  }
  return days
}

// The biggest six, as [name, value].
export function rank(rows, key, value) {
  const totals = new Map()
  for (const row of rows) totals.set(key(row), (totals.get(key(row)) ?? 0) + value(row))
  return [...totals].sort((a, b) => b[1] - a[1]).slice(0, 6)
}

export function trend(now, before, label, format = inr) {
  if (!before) return `No sales ${label}`
  if (now === before) return `Same as ${label}`
  return `${now > before ? '▲' : '▼'} ${format(Math.abs(now - before))} ${now > before ? 'more' : 'less'} than ${label}`
}

// ---- what the Orders and Customers screens show ----

// Money still to collect or give back on an order, as [words, tone], or null when there is nothing to say.
export function moneyNote(o) {
  if (!isSale(o)) return o.status === 'Cancelled' && o.paid > 0 ? [`Refund ${inr(o.paid)}`, 'red'] : null
  const due = o.total - o.paid
  return due > 0 ? [`Collect ${inr(due)}`, 'amber'] : due < 0 ? [`Return ${inr(-due)}`, 'red'] : ['Paid', 'green']
}

// The next job on an order: its label and the status it moves to.
export const nextStep = (o) =>
  o.status === 'New' ? ['Mark packed', 'Packed'] : o.status === 'Packed' ? ['Mark delivered', 'Delivered'] : null

export const itemsLine = (o) => {
  const lines = o.lines ?? []
  if (!lines.length) return 'No items'
  return `${lines[0].name} × ${lines[0].q}${lines.length > 1 ? ` +${lines.length - 1} more` : ''}`
}

export const waLink = (phone) => `https://wa.me/91${String(phone ?? '').replace(/\D/g, '').slice(-10)}`

export const matches = (text, query) => text.toLowerCase().replace(/\s/g, '').includes(query.toLowerCase().replace(/\s/g, ''))

// One entry per account. Orders with no account (or a deleted one) are grouped by phone number.
export function customersFrom(orders, accounts = []) {
  const map = new Map(accounts.map((a) => {
    const at = a.addresses?.[0]
    const addr = at ? [at.line, at.city, `${at.state ?? ''} ${at.pin ?? ''}`.trim()].filter(Boolean).join(', ') : ''
    return [a.id, { key: a.id, name: a.name, phone: a.phone, email: a.email ?? '', addr, orders: [], spent: 0 }]
  }))
  for (const o of orders) {
    const key = o.customerId || o.phone || o.name
    const c = map.get(key) ?? { key, name: '', phone: '', email: '', addr: '', orders: [], spent: 0 }
    c.name ||= o.name
    c.phone ||= o.phone ?? ''
    c.email ||= o.email ?? ''
    c.addr ||= o.addr ?? ''
    c.orders.push(o)
    if (isSale(o)) c.spent += o.total
    map.set(key, c)
  }
  return [...map.values()].map((c) => ({ ...c, name: c.name || c.email, phone: c.phone ?? '' }))
}

export const lastOrderDate = (c) => c.orders.reduce((latest, o) => (o.date > latest ? o.date : latest), '')
export const dueFrom = (c) => sum(c.orders.filter((o) => isSale(o) && o.total > o.paid), (o) => o.total - o.paid)
