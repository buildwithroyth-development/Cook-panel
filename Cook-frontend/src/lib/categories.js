import { CATS, PRODUCTS } from '../data/catalog.js'

const countOf = slug => PRODUCTS.filter(p => p.cat === slug).length

/* flat strips of label, not pictures of packs */
const NOT_PACKS = ['cubes_1722840472073', 'granules_1722840507981', 'powder_1722840536874']
/* the best-selling pack, to stand on the category's shelf */
const packOf = slug => PRODUCTS.filter(p => p.cat === slug && p.img && !NOT_PACKS.some(name => p.img.includes(name)))
  .sort((a, b) => b.sold - a.sold)[0]?.img

/* every category with its picture and product count, fullest shelves first. A function, so it follows the admin's changes. */
export const categories = () => CATS
  .map(c => ({ ...c, count: countOf(c.slug), pack: packOf(c.slug), pic: c.img || PRODUCTS.find(p => p.cat === c.slug && p.img)?.img }))
  .sort((a, b) => b.count - a.count)
