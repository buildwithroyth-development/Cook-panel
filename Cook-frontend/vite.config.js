import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// /api is passed to Cook-API on port 3000, so the browser needs no CORS setup on your own computer.
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, proxy: { '/api': 'http://127.0.0.1:3000' } },
})
