import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { defineConfig } from 'vite';

// `import data from './model.glb?base64'` gives the file's bytes as a base64 string,
// so binary assets ship inside the JS bundle instead of as separate files.
const base64Import = {
  name: 'base64-import',
  enforce: 'pre',
  resolveId(source, importer) {
    if (!source.endsWith('?base64') || !importer) return null;
    return resolve(dirname(importer), source.slice(0, -'?base64'.length)) + '?base64';
  },
  load(id) {
    if (!id.endsWith('?base64')) return null;
    const file = id.slice(0, -'?base64'.length);
    this.addWatchFile(file);
    return `export default ${JSON.stringify(readFileSync(file).toString('base64'))};`;
  },
};

export default defineConfig({
  base: './', // relative asset paths so dist/ works wherever it is hosted
  build: { chunkSizeWarningLimit: 6000 }, // Rapier's WASM is inlined
  plugins: [base64Import],
});
