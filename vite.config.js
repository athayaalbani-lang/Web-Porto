import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
export default defineConfig({
  base: './',
  css: { postcss: { plugins: [] } },
  build: {
    rollupOptions: {
      input: {
        portfolio: fileURLToPath(new URL('./index.html', import.meta.url)),
        card: fileURLToPath(new URL('./id-card.html', import.meta.url)),
      },
    },
  },
});
