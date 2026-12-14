export const LOW_STOCK = 25

// Today as YYYY-MM-DD in the shop owner's own time zone.
export const today = () => new Date().toLocaleDateString('en-CA')

// Whole days from today until a YYYY-MM-DD date. No date means never.
export const daysTo = (date) => (date ? Math.round((Date.parse(date) - Date.parse(today())) / 864e5) : Infinity)

export const offerLive = (offer) =>
  offer.pct > 0 && (!offer.start || offer.start <= today()) && (!offer.end || offer.end >= today())

export const sellPrice = (product, size) =>
  offerLive(product.offer) ? Math.round(size.price * (1 - product.offer.pct / 100)) : size.price

export const isLow = (product) => product.sizes.some((s) => s.stock <= LOW_STOCK)

export const inr = (n) => `₹${Math.round(n).toLocaleString('en-IN')}`

// The number shown for a product: its lowest pack when that is low, otherwise the total.
export const shownStock = (product) => {
  const lowest = Math.min(...product.sizes.map((s) => s.stock))
  return lowest <= LOW_STOCK ? lowest : product.sizes.reduce((sum, s) => sum + s.stock, 0)
}

// Tag colours from the design. New categories are blue.
export const CATEGORY_TONE = {
  'Instant Mix': 'amber',
  'Podi Varieties': 'red',
  Flour: 'brown',
  'Health Mix': 'teal',
  Malt: 'pink',
  'Mudavattukal Soup Mix': 'green',
  'Non-Veg Masala': 'brown',
  Thokku: 'violet',
  'Veg Masala': 'amber',
}
