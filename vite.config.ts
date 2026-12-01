import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

const SITES = ['icfab', 'saba'];

export default defineConfig(({ mode }) => {
  const site = SITES.includes(mode) ? mode : 'icfab';
  return {
    // Relative asset paths: the same build works at a domain root (Vercel, Netlify)
    // and under a sub-path (GitHub Pages /repo-name/).
    base: './',
    // Each site ships only its own static files (SABA has slide figures; IC Fab has none).
    publicDir: `public-${site}`,
    plugins: [react()],
    resolve: {
      alias: {
        '@content': fileURLToPath(new URL(`./src/content/${site}.json`, import.meta.url)),
        '@site': fileURLToPath(new URL(`./src/sites/${site}.ts`, import.meta.url))
      }
    },
    build: {
      chunkSizeWarningLimit: 1600
    }
  };
});
