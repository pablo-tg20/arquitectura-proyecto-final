import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// En desarrollo, las peticiones a /api se reenvían al backend FastAPI (puerto 8010)
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5180,
    proxy: { '/api': 'http://127.0.0.1:8010' },
  },
  preview: {
    port: 5180,
    proxy: { '/api': 'http://127.0.0.1:8010' },
  },
})
