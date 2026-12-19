import react from '@vitejs/plugin-react'
import { env } from 'node:process'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  devtools: env.VITE_DEVTOOLS === '1' ? { apply: 'serve' } : false,
  plugins: [react()],
  server: {
    proxy: {
      '/api': env.BACKEND_URL || 'http://127.0.0.1:8000',
      // The uploaded images of the courses
      '/storage': env.BACKEND_URL || 'http://127.0.0.1:8000',
    },
  },
})
