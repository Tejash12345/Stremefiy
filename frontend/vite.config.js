import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // profile photos have addresses under /api, which is the backend's port in development
  server: { proxy: { '/api': 'http://localhost:5001' } },
})
