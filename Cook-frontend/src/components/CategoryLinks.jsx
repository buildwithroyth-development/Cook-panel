import { Link } from 'react-router-dom'
import { categories } from '../lib/categories.js'
import { IMG } from '../lib/images.js'

/* The category list shared by the desktop dropdown and the phone menu. */
export default function CategoryLinks() {
  return (
    <ul className="catlinks">
      {categories().map(c => (
        <li key={c.slug}>
          <Link to={`/shop?c=${c.slug}`}>
            <span className="pic" style={{ '--c': c.color }}>{c.pic ? <img src={IMG(c.pic)} alt="" loading="lazy" /> : c.icon}</span>
            <span><b>{c.name}</b><small>{c.count} product{c.count === 1 ? '' : 's'}</small></span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
