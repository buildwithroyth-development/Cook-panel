import { Link } from 'react-router-dom'
import Combos from '../components/Combos.jsx'
import { activeCoupons, applyCoupon, totals } from '../lib/shop.js'
import { useStored, EMPTY_LIST } from '../lib/store.js'
import { inr } from '../lib/format.js'
import { toast } from '../lib/toast.js'
import useTitle from '../lib/useTitle.js'

const copy = code => (navigator.clipboard ? navigator.clipboard.writeText(code) : Promise.reject(new Error('no clipboard')))
  .then(() => toast(`${code} copied`), () => toast(`Please type the code ${code} in your cart`))

/* What the coupon gives, in the fewest words. */
const headline = c => (c.type === 'percent' ? `${c.value}% off` : c.type === 'flat' ? `${inr(c.value)} off` : 'Free delivery')

function Coupon({ coupon, goods, applied, ordered }) {
  const { code, min, max, desc, type, firstOrderOnly } = coupon
  const short = min - goods
  const used = firstOrderOnly && ordered
  const on = applied === code && goods > 0 && short <= 0 && !used
  const terms = [min > 0 && `Orders from ${inr(min)}`, type === 'percent' && max && `up to ${inr(max)}`, firstOrderOnly && 'first order only'].filter(Boolean).join(', ')

  return (
    <li className={'tkt' + (on ? ' on' : '')}>
      <div className="tkt-what">
        <b>{headline(coupon)}</b>
        <p>{desc}</p>
        {terms && <p className="tkt-terms">{terms}</p>}
      </div>
      <button type="button" className="tkt-code" onClick={() => copy(code)} aria-label={`Copy code ${code}`} title="Copy code">{code}</button>
      <div className="tkt-state">
        {used ? <p>For first orders only</p>
          : on ? <p className="ok">Applied. <Link to="/cart">View cart</Link></p>
            : goods > 0 && short <= 0 ? <button type="button" className="btn sm" onClick={() => applyCoupon(code)}>Apply to my cart</button>
              : goods > 0 ? (
                <>
                  <p>Add {inr(short)} more to use it</p>
                  <span className="tkt-meter" aria-hidden="true"><i style={{ width: `${(goods / min) * 100}%` }} /></span>
                </>
              ) : <p>Add something to your cart to use it</p>}
      </div>
    </li>
  )
}

export default function Offers() {
  useTitle('Offers & combos')
  useStored('cart', EMPTY_LIST)
  const applied = useStored('coupon', null)
  const user = useStored('user', null)
  const ordered = useStored('hasOrdered', false) && Boolean(user)
  const { goods } = totals()
  const coupons = activeCoupons()

  return (
    <div className="wrap offers">
      <header className="offers-head">
        <h1>Offers &amp; combos</h1>
        <p>Take packs together and pay less. The combo price applies by itself, and you can add one coupon on top.</p>
      </header>

      <section aria-labelledby="cbH">
        <h2 id="cbH">Combo packs</h2>
        <Combos />
      </section>

      {coupons.length > 0 && (
        <section aria-labelledby="cpH">
          <h2 id="cpH">Coupons</h2>
          <ul className="tkts">
            {coupons.map(c => <Coupon key={c.code} coupon={c} goods={goods} applied={applied} ordered={ordered} />)}
          </ul>
        </section>
      )}
    </div>
  )
}
