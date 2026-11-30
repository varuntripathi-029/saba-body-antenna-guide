import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

const SITES: Record<string, { base: string }> = {
  icfab: { base: '/ic-fab-exam-guide/' },
  saba: { base: '/saba-body-antenna-guide/' }
};

export default defineConfig(({ mode }) => {
  const site = SITES[mode] ? mode : 'icfab';
  return {
    base: SITES[site].base,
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
