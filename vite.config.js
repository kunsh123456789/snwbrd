import { defineConfig } from 'vite';

export default defineConfig({
  base: './', // relative asset paths so dist/ works wherever it is hosted
  build: { chunkSizeWarningLimit: 6000 }, // Rapier's WASM is inlined
});
