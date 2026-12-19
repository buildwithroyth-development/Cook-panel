import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

/* Runs on its own port so it can sit beside the customer site (5173). */
export default defineConfig({ plugins: [react()], server: { port: 5174 }, preview: { port: 4174 } })
