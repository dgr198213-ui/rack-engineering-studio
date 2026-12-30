import { defineConfig } from 'vite'

export default defineConfig({
  root: 'experiments/occt-wasm-poc',
  base: './',
  worker: { format: 'es' },
  build: {
    outDir: '../../dist-occt-wasm-poc',
    emptyOutDir: true,
  },
})
