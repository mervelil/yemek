import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Geliştirmede /api isteklerini backend'e yönlendir
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: { '/api': process.env.VITE_API_PROXY ?? 'http://localhost:8787' },
  },
})
