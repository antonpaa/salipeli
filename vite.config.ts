import { defineConfig } from 'vite'

export default defineConfig({
  server: { watch: { ignored: ['**/captures/**'] } },
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 1600,
    rollupOptions: { output: { manualChunks: { phaser: ['phaser'] } } }
  }
})
