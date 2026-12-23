import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Keep the development overlay clear of the mobile navigation.
  devtools: false,
  plugins: [react(), tailwindcss()],
  // QynPOS's docs and settings expect QynMart here (QYNMART_APP_URL)
  server: { port: 5174 },
})
