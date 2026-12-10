export const LOW_STOCK = 25

// Today as YYYY-MM-DD in the shop owner's own time zone.
const today = () => new Date().toLocaleDateString('en-CA')

export const offerLive = (offer) =>
  offer.pct > 0 && (!offer.start || offer.start <= today()) && (!offer.end || offer.end >= today())

export const sellPrice = (product, size) =>
  offerLive(product.offer) ? Math.round(size.price * (1 - product.offer.pct / 100)) : size.price

export const isLow = (product) => product.sizes.some((s) => s.stock <= LOW_STOCK)

export const inr = (n) => `₹${n.toLocaleString('en-IN')}`
