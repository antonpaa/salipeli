import { build } from 'esbuild'
import { fileURLToPath } from 'node:url'

// Bundle from the repository's lockfile; SAM only uploads the three output folders.
await build({
  absWorkingDir: fileURLToPath(new URL('.', import.meta.url)),
  entryPoints: ['startSession.ts', 'getScores.ts', 'postScore.ts'],
  outdir: 'dist',
  entryNames: '[name]/index',
  outExtension: { '.js': '.cjs' },
  platform: 'node',
  target: 'node22',
  format: 'cjs',
  bundle: true,
  minify: true,
  logLevel: 'info'
})
