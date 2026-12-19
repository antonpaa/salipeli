import {chromium} from 'playwright-core';
const browser = await chromium.launch({channel:'chrome'});
try {
 const page=await browser.newPage({viewport:{width:1600,height:900}});
 page.on('pageerror',e=>console.error(e));
 await page.goto('http://localhost:5173/comic-study/');
 await page.waitForFunction(()=>window.finished,{},{timeout:5000});
 await page.screenshot({path:new URL('../captures/03-comic.png',import.meta.url).pathname});
} finally {await browser.close()}
