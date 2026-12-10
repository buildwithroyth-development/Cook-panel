# Cook with Sangeetha – admin panel

React (Vite). The Products screen is built; the other pages are still empty.

Products needs `Cook-API` running on port 3000 (`npm run dev` there). There is no login yet, so set `AUTH_DISABLED=true` in its `.env`.

```bash
npm install
npm run dev      # http://localhost:5174
npm run build    # output in dist/
```

- `src/nav.js` – the menu and the page titles. Add a screen here.
- `src/components/` – layout, sidebar, top bar, page header, icons
- `src/pages/` – screens
- `mock/index.html` – the clickable design reference

Routes use clean URLs, so the host must serve `index.html` for unknown paths.
