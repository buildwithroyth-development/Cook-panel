import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// 5174 so the panel can run next to the storefront (5173).
// /api is passed to Cook-API, so the browser needs no CORS setup.
export default defineConfig({
  plugins: [react()],
  server: { port: 5174, proxy: { '/api': 'http://127.0.0.1:3000' } },
})
