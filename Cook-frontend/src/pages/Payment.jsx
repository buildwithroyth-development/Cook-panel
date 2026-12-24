import { useEffect, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { api } from '../lib/api.js'
import { orderPlaced } from '../lib/orders.js'
import { get } from '../lib/store.js'
import { inr } from '../lib/format.js'
import { toast } from '../lib/toast.js'
import useTitle from '../lib/useTitle.js'

/* Loads Razorpay's checkout script once. */
let script
const loadRazorpay = () => (script ??= new Promise((resolve, reject) => {
  const tag = document.createElement('script')
  tag.src = 'https://checkout.razorpay.com/v1/checkout.js'
  tag.onload = () => resolve(window.Razorpay)
  tag.onerror = () => { script = null; reject(new Error('The payment page could not be opened. Please check your internet and try again.')) }
  document.head.appendChild(tag)
}))

export default function Payment() {
  useTitle('Secure payment')
  const navigate = useNavigate()
  const [pending] = useState(() => get('pending', null))
  const [busy, setBusy] = useState(false)

  const confirm = async body => {
    setBusy(true)
    try {
      orderPlaced(await api(`/shop/checkouts/${pending.id}/pay`, { method: 'POST', body }), navigate)
    } catch (err) {
      toast(err.message)
      setBusy(false)
    }
  }

  const openRazorpay = async () => {
    setBusy(true)
    try {
      const Razorpay = await loadRazorpay()
      const r = pending.razorpay
      const checkout = new Razorpay({
        key: r.keyId, amount: r.amount, currency: r.currency, order_id: r.orderId,
        name: r.name, description: 'Order payment',
        prefill: { email: r.email, contact: '+91' + r.phone },
        theme: { color: '#56755D' },
        handler: confirm,
        modal: { ondismiss: () => setBusy(false) },
      })
      checkout.on('payment.failed', () => { checkout.close(); navigate('/payment-failed') })
      checkout.open()
    } catch (err) {
      toast(err.message)
      setBusy(false)
    }
  }

  // Razorpay opens by itself; the button below is there if it was closed.
  useEffect(() => { if (pending?.mode === 'razorpay') openRazorpay() }, []) // eslint-disable-line react-hooks/exhaustive-deps

  if (!pending) return <Navigate to="/cart" replace />

  return (
    <div className="wrap">
      <div className="pay">
        <div className="pay-h">
          <div><b>Secure payment</b><div style={{ fontSize: '.8rem', opacity: .8 }}>Cook with Sangeetha</div></div>
          <div style={{ textAlign: 'right' }}><div style={{ fontSize: '.8rem', opacity: .8 }}>Amount</div><b style={{ fontSize: '1.4rem' }}>{inr(pending.total)}</b></div>
        </div>
        <div className="pay-b">
          {pending.mode === 'razorpay' ? (
            <>
              <p style={{ color: 'var(--mute)', marginBottom: 12 }}>Pay with UPI, card or netbanking on Razorpay's secure page. Your order is placed as soon as the payment goes through.</p>
              <button className="btn block" style={{ marginTop: 6 }} disabled={busy} onClick={openRazorpay}>{busy ? 'Waiting for payment…' : `Pay ${inr(pending.total)}`}</button>
            </>
          ) : (
            <>
              <p className="demo" style={{ marginBottom: 12 }}>Test payment, only on this computer: Razorpay keys are not set up yet, so no real money is taken.</p>
              <button className="btn block" disabled={busy} onClick={() => confirm({ test: true })}>{busy ? 'Confirming…' : `Pay ${inr(pending.total)} (test)`}</button>
              <button className="btn ghost block" style={{ marginTop: 10, color: '#b32020', borderColor: '#b32020' }} disabled={busy} onClick={() => navigate('/payment-failed')}>Try a failed payment</button>
            </>
          )}
          <button className="btn ghost block" style={{ marginTop: 10 }} disabled={busy} onClick={() => navigate('/payment-failed')}>Pay another way</button>
        </div>
      </div>
    </div>
  )
}
