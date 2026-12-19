// With Vite running: node studies/capture.mjs
import { chromium } from 'playwright-core'
import { fileURLToPath } from 'node:url'
const browser = await chromium.launch({ channel:'chrome', args:['--enable-unsafe-swiftshader'] })
try {
  const page = await browser.newPage({viewport:{width:1600, height:900}})
  page.on('console', m => { if (m.type()==='error') console.error(m.text()) })
  page.on('pageerror', console.error)
  await page.goto('http://localhost:5173/studies/' + (process.argv[2] || ''))
  await page.waitForFunction(() => window.done, null, {timeout:60000})
  await page.screenshot({path:fileURLToPath(new URL('../captures/02-diorama.png', import.meta.url))})
} finally { await browser.close() }
