import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// 5174 so the panel can run next to the storefront (5173).
export default defineConfig({ plugins: [react()], server: { port: 5174 } })
