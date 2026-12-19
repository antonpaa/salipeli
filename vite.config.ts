/// <reference types="vitest/config" />
import { defineConfig } from 'vite'

export default defineConfig({
  server: { watch: { ignored: ['**/captures/**', '**/.claude/worktrees/**'] } },
  // Agent worktrees hold full copies of the repo; never collect their tests.
  test: { exclude: ['**/node_modules/**', '**/dist/**', '**/.claude/worktrees/**'] },
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 1600,
    rollupOptions: { output: { manualChunks: { phaser: ['phaser'] } } }
  }
})
