import { defineConfig } from 'vite';

export default defineConfig({
  build: { chunkSizeWarningLimit: 3000 }, // Rapier's WASM is inlined
});
