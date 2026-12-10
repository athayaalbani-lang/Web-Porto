import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
export default defineConfig({
  base: './',
  css: { postcss: { plugins: [] } },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/node_modules/three/')) return 'three';
        },
      },
      input: {
        portfolio: fileURLToPath(new URL('./index.html', import.meta.url)),
        work: fileURLToPath(new URL('./work/index.html', import.meta.url)),
        experience: fileURLToPath(new URL('./experience/index.html', import.meta.url)),
        hallOfFame: fileURLToPath(new URL('./hall-of-fame/index.html', import.meta.url)),
        card: fileURLToPath(new URL('./id-card.html', import.meta.url)),
        about: fileURLToPath(new URL('./about/index.html', import.meta.url)),
        build: fileURLToPath(new URL('./about/build/index.html', import.meta.url)),
        teach: fileURLToPath(new URL('./about/teach/index.html', import.meta.url)),
        lead: fileURLToPath(new URL('./about/lead/index.html', import.meta.url)),
      },
    },
  },
});
