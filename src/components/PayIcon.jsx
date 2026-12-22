// Payment methods as small logo chips. Images live in public/pay.
const LOGOS = [
  [/upi|gpay|google\s*pay|phonepe|paytm/i, ['upi']],
  [/cash|cod/i, ['cash']],
  [/visa/i, ['visa']],
  [/master/i, ['mastercard']],
  [/card/i, ['visa', 'mastercard']], // brand not recorded: show the two common ones
]

export default function PayIcon({ method }) {
  const name = method || 'Payment not set'
  const logos = LOGOS.find(([re]) => re.test(name))?.[1] ?? ['cash']
  return (
    <span className="payicon" title={name} role="img" aria-label={name}>
      {logos.map((l) => <img key={l} src={`/pay/${l}.svg`} alt="" height="14" />)}
    </span>
  )
}
