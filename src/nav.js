// Screens marked soon are finished but only save on this computer, so they stay out of the menu.
// Set VITE_SHOW_UNFINISHED=true in the dev server to see them while working on them.
const SHOW_SOON = import.meta.env.DEV && import.meta.env.VITE_SHOW_UNFINISHED === 'true'

const ALL = [
  {
    items: [
      { path: '/', label: 'Dashboard', icon: 'home', hint: 'Orders to do, money to collect and stock running low.' },
      { path: '/orders', label: 'Orders', icon: 'bag', hint: 'Open an order to move it to the next step.' },
    ],
  },
  {
    group: 'Catalogue',
    items: [
      { path: '/products', label: 'Products', icon: 'box', hint: 'Prices, photos, offers and visibility on the website.' },
      { path: '/categories', label: 'Categories', icon: 'grid', hint: 'Open a category to see and add its products.' },
      { path: '/inventory', label: 'Stock', icon: 'stock', hint: 'Update stock counts, batch and expiry for every pack size in one table.' },
      { path: '/coupons', label: 'Coupons & combos', icon: 'tag', hint: 'Discount codes and combo packs.', soon: true },
    ],
  },
  {
    group: 'Customers',
    items: [
      { path: '/customers', label: 'Customers', icon: 'users', hint: 'Everyone who has ordered.' },
      { path: '/reviews', label: 'Reviews', icon: 'star', hint: 'Approve, reject or reply to customer reviews.', soon: true },
    ],
  },
  {
    group: 'Store',
    items: [
      { path: '/content', label: 'Website content', icon: 'page', hint: 'Banners, announcement, FAQ, policies and contact details.', soon: true },
      { path: '/reports', label: 'Reports', icon: 'chart', hint: 'Sales, top products and GST.' },
      { path: '/users', label: 'Users', icon: 'users', hint: 'People who can sign in to this panel.' },
      { path: '/settings', label: 'Settings', icon: 'gear', hint: 'Store details and payments.', soon: true },
    ],
  },
]

export const NAV = ALL.map((section) => ({ ...section, items: section.items.filter((item) => SHOW_SOON || !item.soon) })).filter((section) => section.items.length)

export const PAGES = NAV.flatMap((section) => section.items)
