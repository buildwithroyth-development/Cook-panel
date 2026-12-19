# Cook with Sangeetha · Admin frontend

The store admin website (separate from the customer shop). Built from the admin design in
`reference/admin-mock.html`, in sage and green.

## Run it

```
npm install
npm run dev
```

Then open http://localhost:5174. Sign in with any email and password, then any 6 digits.

`npm run build` makes the production files in `dist/`.

## Notes

- No API yet: data starts from `src/data/seed.js` and changes are kept in this browser
  (Settings › Sample data › Hold to reset).
- "View website" opens the shop at `VITE_SHOP_URL` (default http://localhost:5173/).
- Pages are in `src/pages`, side panels in `src/drawers`, data actions in `src/lib`.
- Styles: `src/styles/admin.css` (colours are the variables at the top).
