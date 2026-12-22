export const NAV = [
  {
    items: [
      { path: '/', label: 'Dashboard', icon: 'home', hint: 'Today at a glance.' },
      { path: '/orders', label: 'Orders', icon: 'bag', hint: 'Open an order to move it to the next step.' },
    ],
  },
  {
    group: 'Catalogue',
    items: [
      { path: '/products', label: 'Products', icon: 'box', hint: 'Prices, photos, offers and visibility on the website.' },
      { path: '/categories', label: 'Categories', icon: 'grid', hint: 'Open a category to see and add its products.' },
      { path: '/inventory', label: 'Inventory', icon: 'stock', hint: 'One row for each pack size.' },
      { path: '/coupons', label: 'Coupons & combos', icon: 'tag', hint: 'Live coupons and combos show on the website.' },
    ],
  },
  {
    group: 'Customers',
    items: [
      { path: '/customers', label: 'Customers', icon: 'users', hint: 'Everyone who has ordered.' },
      { path: '/reviews', label: 'Reviews', icon: 'star', hint: 'Hide a review to take it off the website.' },
      { path: '/inbox', label: 'Messages', icon: 'bell', hint: 'Contact-form messages and newsletter subscribers.' },
    ],
  },
  {
    group: 'Store',
    items: [
      { path: '/content', label: 'Website content', icon: 'page', hint: 'Change what shoppers read, without a developer.' },
      { path: '/reports', label: 'Reports', icon: 'chart', hint: 'Sales, top products and GST.' },
      { path: '/settings', label: 'Settings', icon: 'gear', hint: 'Store details, payments and who can sign in.' },
    ],
  },
]

export const PAGES = NAV.flatMap((section) => section.items)
