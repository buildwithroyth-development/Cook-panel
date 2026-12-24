# Cook with Sangeetha – storefront

React (Vite) version of the customer-facing shop. The admin portal is not part of this repo.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # output in dist/
```

## Layout

- `src/pages/` – one file per screen
- `src/components/` – header, footer, product card, listing, quick view
- `src/lib/` – API client, account, cart, orders, search, storage
- `src/data/catalog.js` – loads products, categories, combos and coupons from the API; page text
- `public/images/` – product and banner photos

## Backend

Everything comes from **Cook-API** (Firebase Firestore behind it): products, categories, prices,
stock, combos, coupons, customer accounts, orders, reviews, newsletter and contact messages.
On your own computer, start Cook-API first (see its README); Vite passes `/api` to port 3000.
When deployed, set `VITE_API_URL` to the API's address (see `.env.example`).

- Customers sign in with a 6-digit code emailed to them (no passwords).
- The cart is kept in the browser; the API bills the order again (prices, offers, coupons, stock).
- Payment: Razorpay (UPI, cards, netbanking) or cash on delivery. Without Razorpay keys in Cook-API,
  a test payment screen is shown on your own computer.
- Emails (login code, order confirmation, new-order alert, welcome, contact messages) are sent by
  Cook-API. Without SMTP settings they are saved in `Cook-API/mail-outbox/` and the login code is
  shown on the page.
- Still sample content: descriptions, ingredients, shelf life and family-pack prices of the seeded products.

## Deploying

Routes use clean URLs, so the host must serve `index.html` for unknown paths.
