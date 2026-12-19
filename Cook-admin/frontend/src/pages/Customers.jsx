import { useState } from 'react'
import Icon from '../components/Icon.jsx'
import { Head, Search, Empty, Pill } from '../components/ui.jsx'
import { useStore } from '../lib/store.js'
import { customers } from '../lib/derived.js'
import { inr, csv, initials } from '../lib/format.js'
import { openDrawer } from '../lib/drawer.js'
import { toast } from '../lib/toast.js'

const TONES = ['violet', 'teal', 'pink', 'brown', 'blue']

export default function Customers() {
  const { state: { orders, blocked } } = useStore()
  const [q, setQ] = useState('')
  const all = customers(orders), needle = q.toLowerCase().replace(/\s/g, '')
  const list = all.filter(c => (c.name + c.phone + c.email).toLowerCase().replace(/\s/g, '').includes(needle))
  const exportCsv = () => {
    csv('customers.csv', [['Name', 'Phone', 'Email', 'Orders', 'Total spent'], ...all.map(c => [c.name, c.phone, c.email, c.orders.length, c.spent])])
    toast('Customers exported')
  }
  const open = phone => openDrawer('customer', { phone })

  return (
    <>
      <Head title="Customers" sub="Everyone who has ordered.">
        <button type="button" className="btn" onClick={exportCsv}><Icon n="dl" />Export CSV</button>
      </Head>
      <div className="bar"><Search value={q} onChange={setQ} placeholder="Search name, phone or email" /></div>
      <section className="card">
        {list.length ? (
          <table className="stackable">
            <thead><tr><th>Customer</th><th>Total spent</th><th>Phone</th><th>Orders</th><th className="r">Status</th></tr></thead>
            <tbody>
              {list.map((c, i) => (
                <tr key={c.phone} onClick={() => open(c.phone)} style={{ cursor: 'pointer' }}>
                  <td><div className="prod"><span className={'av ' + TONES[i % 5]}>{initials(c.name)}</span>
                    <button type="button" className="b" onClick={e => { e.stopPropagation(); open(c.phone) }}>{c.name}</button></div></td>
                  <td className="num money">{inr(c.spent)}</td>
                  <td className="num muted">{c.phone}</td>
                  <td className="num">{c.orders.length}</td>
                  <td className="r">{blocked.includes(c.phone) ? <Pill tone="red">Blocked</Pill> : <Pill tone="green">Active</Pill>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <Empty title="No customers found">Try another search.</Empty>}
      </section>
    </>
  )
}
