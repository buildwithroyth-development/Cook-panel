import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import ProductTable from '../components/ProductTable.jsx'
import Icon from '../components/Icon.jsx'
import { Head, Search, Empty, Switch } from '../components/ui.jsx'
import { useStore, update } from '../lib/store.js'
import { openDrawer } from '../lib/drawer.js'
import { toast } from '../lib/toast.js'

const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's')

function setCatOn(i, on) {
  update(s => { s.cats[i].on = on; toast(s.cats[i].name + (on ? ' is on' : ' is off')) })
}

export default function Categories() {
  const { name } = useParams()
  const { state: { cats, products } } = useStore()
  const [q, setQ] = useState('')
  const countIn = n => products.filter(p => p.cat === n).length
  const open = cats.findIndex(c => c.name === name)

  if (open > -1) {
    const c = cats[open], all = products.filter(p => p.cat === c.name), list = all.filter(p => p.name.toLowerCase().includes(q.toLowerCase()))
    return (
      <>
        <Link className="link" to="/categories">‹ All categories</Link>
        <Head title={c.name} sub={`${plural(all.length, 'product')} · ${c.on ? 'shown on the website' : 'hidden from the website'}`}>
          <button type="button" className="btn" onClick={() => openDrawer('category', { i: open })}>Edit category</button>
          <button type="button" className="btn" onClick={() => openDrawer('move', { i: open })}>Add existing</button>
          <button type="button" className="btn primary" onClick={() => openDrawer('product', { id: 'new', cat: c.name })}><Icon n="plus" />New product</button>
        </Head>
        <div className="bar"><Search value={q} onChange={setQ} placeholder="Search in this category" /></div>
        <section className="card">
          {list.length ? <ProductTable products={list} cats={cats} />
            : <Empty title={all.length ? 'No products found' : 'No products yet'}>{all.length ? 'Try another search.' : 'Add a new product, or move an existing one here.'}</Empty>}
        </section>
      </>
    )
  }

  return (
    <>
      <Head title="Categories" sub="Open a category to see and add its products.">
        <button type="button" className="btn primary" onClick={() => openDrawer('category', { i: 'new' })}><Icon n="plus" />Add category</button>
      </Head>
      <div className="cats">
        {cats.map((c, i) => (
          <article key={c.name} className={'card cat' + (c.on ? '' : ' off')}>
            <Link className="open" to={'/categories/' + encodeURIComponent(c.name)}>
              {c.img ? <img className="ring" src={c.img} alt="" /> : <span className="ring">{c.name[0]}</span>}
              <h2>{c.name}</h2>
              <span className="link">View {plural(countIn(c.name), 'product')} ›</span>
            </Link>
            <footer>
              <button type="button" className="btn sm" onClick={() => openDrawer('category', { i })}>Edit</button>
              <label className="small b">{c.on ? 'Shown' : 'Hidden'} <Switch on={c.on} label={'Show ' + c.name} onChange={v => setCatOn(i, v)} /></label>
            </footer>
          </article>
        ))}
      </div>
    </>
  )
}
