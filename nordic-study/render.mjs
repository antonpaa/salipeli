import { chromium } from 'playwright-core'
import {fileURLToPath} from 'node:url'
const browser = await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try {
 const page=await browser.newPage({viewport:{width:1600,height:900}})
 page.on('pageerror', err=>console.error(err))
 page.on('console', msg=>console.log(msg.text()))
 await page.goto('http://localhost:5173/nordic-study/'+(process.argv.includes('--draft')?'?draft':''))
 await page.waitForFunction(()=>window.done,null,{timeout:80000})
 await page.screenshot({path:fileURLToPath(new URL('../captures/04-nordic.png', import.meta.url))})
} finally {await browser.close()}
