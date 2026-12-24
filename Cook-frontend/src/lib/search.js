/* Forgiving spelling search, best matches first. */
import { PRODUCTS, CATS } from '../data/catalog.js'

const SYN = { biriyani: 'biryani', briyani: 'biryani', sambhar: 'sambar', idly: 'idli', dosai: 'dosa', dhosa: 'dosa', chili: 'chilli', chillies: 'chilli', kulambu: 'kuzhambu', kozhambu: 'kuzhambu', kolambu: 'kuzhambu', thoku: 'thokku', powders: 'powder', jeera: 'cumin', haldi: 'turmeric', manjal: 'turmeric', dhania: 'coriander', malli: 'coriander', milagai: 'chilli', milagu: 'pepper', perungayam: 'asafoetida', hing: 'asafoetida', bajra: 'kambu', nachni: 'ragi', kezhvaragu: 'ragi', millets: 'millet', masalas: 'masala', mixes: 'mix' }

const loose = t => String(t).toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter(Boolean)
  .map(w => (SYN[w] || w).replace(/h/g, '').replace(/y/g, 'i').replace(/z/g, 'l').replace(/(.)\1+/g, '$1')).join(' ')

const bigrams = t => { const a = [], s = ' ' + t + ' '; for (let i = 0; i < s.length - 1; i++) a.push(s.slice(i, i + 2)); return a }

function similarity(a, b) {
  const A = bigrams(a), B = bigrams(b), rest = B.slice()
  let m = 0
  A.forEach(x => { const i = rest.indexOf(x); if (i > -1) { m++; rest.splice(i, 1) } })
  return 2 * m / (A.length + B.length || 1)
}

export function searchProducts(q) {
  const words = loose(q).split(' ').filter(Boolean)
  if (!words.length) return { main: PRODUCTS.slice(), extra: [], near: [] }
  const has = (text, w) => loose(text).includes(w)
  const byTitle = [], byCategory = [], extra = []
  PRODUCTS.forEach(p => {
    const cn = CATS.find(c => c.slug === p.cat)?.name || ''
    if (words.every(w => has(p.name, w))) byTitle.push(p)
    else if (words.every(w => has(p.name + ' ' + cn, w))) byCategory.push(p)
    else if (words.every(w => has([p.name, cn, p.ingredients, p.desc, ...p.tags].join(' '), w))) extra.push(p)
  })
  const starts = p => loose(p.name).startsWith(words[0]) ? 0 : 1
  byTitle.sort((a, b) => starts(a) - starts(b) || a.name.length - b.name.length)
  const main = [...byTitle, ...byCategory]
  const near = main.length ? [] : PRODUCTS
    .map(p => ({ p, s: Math.max(...loose(p.name).split(' ').flatMap(n => words.map(w => similarity(n, w)))) }))
    .filter(x => x.s >= .45).sort((a, b) => b.s - a.s).slice(0, 6).map(x => x.p)
  return { main, extra, near }
}
