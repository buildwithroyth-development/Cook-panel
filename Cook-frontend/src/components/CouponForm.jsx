import { applyCoupon } from '../lib/shop.js'

export default function CouponForm({ code, setCode, ghost = false }) {
  return (
    <form className="coupon" onSubmit={e => { e.preventDefault(); applyCoupon(code) }}>
      <input placeholder="Enter code" aria-label="Coupon code" value={code} onChange={e => setCode(e.target.value)} />
      <button className={'btn sm' + (ghost ? ' ghost' : '')}>Apply</button>
    </form>
  )
}
