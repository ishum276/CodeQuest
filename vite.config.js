import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/map':      { target: 'http://localhost:3000', changeOrigin: true },
      '/content':  { target: 'http://localhost:3000', changeOrigin: true },
      '/progress': { target: 'http://localhost:3000', changeOrigin: true },
    },
  },
})
