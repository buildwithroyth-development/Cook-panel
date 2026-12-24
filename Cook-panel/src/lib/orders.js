// Loading orders, and the sums the dashboard and reports are built from.
import { useCallback, useEffect, useState } from 'react'
import { api } from './api.js'
import { inr, today } from './products.js'

// Kept between screens so the dashboard and reports open with what was loaded last.
let cached = null

export function clearOrders() {
  cached = null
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
    window.addEventListener('orders:new', load) // the new-order alert saw one: show it
    return () => window.removeEventListener('orders:new', load)
  }, [load])

  return { orders, error, load }
}

export const LABEL = { New: 'To pack', Packed: 'To deliver', Delivered: 'Delivered', Cancelled: 'Cancelled', Refunded: 'Refunded' }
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
