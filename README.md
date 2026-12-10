# Cook with Sangeetha – admin panel

React (Vite). So far this is the layout only: sidebar, top bar, routes and empty pages.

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
