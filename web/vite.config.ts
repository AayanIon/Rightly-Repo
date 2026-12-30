import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// "npm run dev" proxies /api calls to the C++ server on port 8080.
// "npm run build" builds the finished website into ../public (relative paths, so the C++ server can serve it).
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  server: { proxy: { '/api': 'http://localhost:8080' } },
  // the finished website is written straight into the C++ server's public folder
  build: { outDir: '../public', emptyOutDir: true },
})
