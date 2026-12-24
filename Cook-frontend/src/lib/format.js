export const inr = n => '₹' + Number(n).toLocaleString('en-IN')
export const stars = r => '★'.repeat(Math.round(r)) + '☆'.repeat(5 - Math.round(r))
export const telHref = phone => 'tel:+' + String(phone).replace(/\D/g, '')
export const today = () => new Date().toISOString().slice(0, 10)
