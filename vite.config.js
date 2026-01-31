import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5175,
    allowedHosts: ['perpustakaan.hansenwinowatan.site'], // Domain kamu
    // --- TAMBAHAN BARU: PROXY ---
    proxy: {
      '/api-perpustakaan': {
        target: 'http://localhost:80', // Arahkan ke XAMPP (Apache)
        changeOrigin: true,
        secure: false,
      },
    },
  },
})