import { useState } from 'react'
import OrderTable from '../components/OrderTable.jsx'
import Icon from '../components/Icon.jsx'
import { Head, Seg, Search } from '../components/ui.jsx'
import { FLOW } from '../data/seed.js'
import { useStore } from '../lib/store.js'
import { isTodo, moneyDue } from '../lib/derived.js'
import { csv } from '../lib/format.js'
import { openDrawer } from '../lib/drawer.js'
import { toast } from '../lib/toast.js'
import useParam from '../lib/useParam.js'

const inTab = (o, t) => t === 'all' || (t === 'todo' ? isTodo(o) : t === 'money' ? moneyDue(o) : o.status === t)

export default function Orders() {
  const { state: { orders } } = useStore()
  const [tab, setTab] = useParam('tab', 'all')
  const [q, setQ] = useState('')
  const needle = q.toLowerCase().replace(/\s/g, '')
  const list = orders.filter(o => inTab(o, tab) && (o.id + o.name + o.phone).toLowerCase().replace(/\s/g, '').includes(needle))
  const count = t => orders.filter(o => inTab(o, t)).length

  const exportCsv = () => {
    csv('orders.csv', [['Order', 'Date', 'Customer', 'Phone', 'Payment', 'Status', 'Total'], ...orders.map(o => [o.id, o.date, o.name, o.phone, o.pay, o.status, o.total])])
    toast('Orders exported')
  }

  return (
    <>
      <Head title="Orders" sub="Open an order to move it to the next step.">
        <button type="button" className="btn" onClick={exportCsv}><Icon n="dl" />Export CSV</button>
        <button type="button" className="btn" onClick={() => openDrawer('deliveryList')}>Delivery list</button>
        <button type="button" className="btn primary" onClick={() => openDrawer('orderForm', { id: 'new' })}><Icon n="plus" />New order</button>
      </Head>
      <div className="bar">
        <Seg value={tab} onChange={setTab} items={[['all', 'All', orders.length], ['todo', 'To deliver', count('todo')], ['money', 'Money due', count('money')], ...[...FLOW, 'Cancelled', 'Refunded'].map(s => [s, s, count(s)])]} />
        <span className="sp" />
        <Search value={q} onChange={setQ} placeholder="Search order, name or phone" />
      </div>
      <section className="card"><OrderTable orders={list} /></section>
    </>
  )
}
