import { today } from './products.js'

// Sample orders for trying the panel. Used only when VITE_DEMO_ORDERS=true in the dev server.
// They live in memory: buttons work, and a page reload starts them over. Nothing reaches the database.

const PEOPLE = [
  ['Ravi Kumar', '9845012345', 'Indiranagar, Bangalore 560038'],
  ['Meena Subramanian', '9900112233', 'Jayanagar 4th Block, Bangalore 560011'],
  ['Anil Prakash', '9731456780', 'Whitefield, Bangalore 560066'],
  ['Divya Rao', '9886677889', 'HSR Layout, Bangalore 560102'],
  ['Lakshmi Narayan', '9845998877', 'Malleshwaram, Bangalore 560003'],
  ['Farhan Sheikh', '9019283746', 'Kalyan Nagar, Bangalore 560043'],
  ['Priya Menon', '9620345671', 'Koramangala, Bangalore 560034'],
  ['Suresh Babu', '9448123409', 'Banashankari, Bangalore 560070'],
  ['Kavitha Iyer', '9742001122', 'JP Nagar, Bangalore 560078'],
  ['Arjun Reddy', '9663350021', 'Marathahalli, Bangalore 560037'],
]
const ITEMS = [
  ['p1', 'Sambar Powder', '200 g', 120], ['p2', 'Idli Podi', '100 g', 90], ['p3', 'Ragi Dosa Mix', '500 g', 160],
  ['p4', 'Veg Masala', '100 g', 85], ['p5', 'Rasam Powder', '200 g', 110], ['p6', 'Ragi Malt', '250 g', 180],
  ['p7', 'Kavuni Dosa Mix', '500 g', 190], ['p8', 'Curry Leaf Podi', '100 g', 95],
]
const PAY = ['UPI', 'Card', 'Cash on delivery']
const shiftDay = (d, n) => {
  const x = new Date(`${d}T12:00:00`)
  x.setDate(x.getDate() + n)
  return x.toLocaleDateString('en-CA')
}

function build() {
  const now = today()
  return Array.from({ length: 30 }, (_, i) => {
    const age = Math.floor(i * 0.9) // newest first, spread over about four weeks
    const [name, phone, addr] = PEOPLE[(i * 7) % PEOPLE.length]
    const lines = Array.from({ length: 1 + (i % 3) }, (_, k) => {
      const [pid, item, w, price] = ITEMS[(i * 3 + k * 5) % ITEMS.length]
      return { pid, name: item, w, price, q: 1 + ((i + k) % 3) }
    })
    const total = lines.reduce((t, l) => t + l.price * l.q, 0) + (i % 4 === 0 ? 0 : 40)
    const pay = PAY[i % 3]
    const status = age < 1 && i % 2 === 0 ? 'New' : age < 3 ? 'New' : i % 11 === 0 ? 'Cancelled' : i % 13 === 0 ? 'Refunded' : 'Delivered'
    const cod = pay === 'Cash on delivery'
    const paid = status === 'Cancelled' ? 0 : status === 'Refunded' ? total : cod && status !== 'Delivered' ? 0 : total
    return {
      id: 1040 - i,
      date: shiftDay(now, -age),
      time: `${String(9 + ((i * 5) % 11)).padStart(2, '0')}:${String((i * 17) % 60).padStart(2, '0')}`,
      name, phone, email: `${name.split(' ')[0].toLowerCase()}@example.com`, addr,
      status, total, paid, pay, source: 'Website', lines,
    }
  })
}

let orders = build()

// The same follow-on changes the real API makes: cash is collected on delivery, a refund leaves nothing paid.
const followOn = (o, change) => {
  if (change.paid !== undefined) return {}
  if (change.status === 'Delivered' && /cash|cod/i.test(o.pay ?? '') && o.paid < o.total) return { paid: o.total }
  if (change.status === 'Refunded' && o.paid > 0) return { paid: 0 }
  return {}
}

// Answers the same paths the real API does, for orders only.
export function demoApi(path, method, body) {
  if (!path.startsWith('/orders')) return undefined
  if (method === 'PATCH') {
    const id = Number(path.split('/')[2])
    orders = orders.map((o) => (o.id === id ? { ...o, ...body, ...followOn(o, body) } : o))
    return orders.find((o) => o.id === id)
  }
  return orders
}
