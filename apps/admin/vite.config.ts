import path from 'node:path';
import { reactRouter } from '@react-router/dev/vite';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  resolve: {
    alias: { '@': path.resolve(import.meta.dirname, './app') },
  },
  server: {
    // Same origin in the browser, so no CORS and the refresh cookie of phase 2 just works.
    proxy: { '/api': 'http://127.0.0.1:3000' },
  },
  build: {
    // Vite puts small files inside the JavaScript. For pictures that means loading all of them up front,
    // instead of only those on screen. `undefined` keeps the default for everything else.
    assetsInlineLimit: (file) => (file.endsWith('.webp') ? false : undefined),
  },
  plugins: [tailwindcss(), reactRouter()],
});
