import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // three.js is about 500 kB on its own; it loads after the page is readable.
  build: { chunkSizeWarningLimit: 650 },
})
