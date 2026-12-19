import { chromium } from 'playwright-core'
import { mkdir } from 'node:fs/promises'
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome'})
try {
  const page=await browser.newPage({viewport:{width:960,height:540},hasTouch:true})
  const errors=[]
  page.on('pageerror',e=>{console.error(e);errors.push(e)})
  page.setDefaultTimeout(9000)
  await page.goto(process.env.BASE_URL||'http://localhost:5173/')
  // CAPTURE_DIR lets regression runs keep the signed-off reference captures untouched.
  const dir=process.env.CAPTURE_DIR||'captures'
  await mkdir(dir,{recursive:true})
  const capture=async name=>{await page.evaluate(()=>document.fonts.ready);await page.screenshot({path:`${dir}/${name}.png`})}
  await page.locator('.fighter canvas').first().waitFor()
  const mode=process.argv[2]
  await page.locator('.fighter.tiina').tap()
  await capture(mode||'21-tiina')
  await page.locator('.fighter.make').tap()
  if(!mode){
    await page.locator('.fighter.tuula').tap()
    await page.locator('input').fill('Spurtti')
    const doTap=cmd=>page.locator(`[data-do="${cmd}"]`).tap()
    await page.locator('button[type=submit]').tap()
    await page.locator('[data-value=rack]').waitFor()
    await page.waitForTimeout(380)
    await capture('22-training-floor')
    for(const label of await page.locator('.labels span').all()){
      const clickable=await label.evaluate(el=>{
        const b=el.getBoundingClientRect()
        return document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)?.closest('button')===el.parentElement
      })
      if(!clickable)throw Error(`Unreachable station sign: ${await label.innerText()}`)
    }
    await page.locator('[data-value=rack]').tap()
    await page.locator('[data-do=lift]').waitFor()
    await capture('23-set-options')
    await doTap('roar')
    await doTap('lift')
    await page.waitForTimeout(1200)
    await capture('24-squat')
    await page.waitForSelector('#roar:enabled')
    await doTap('pause')
    await doTap('finish')
    await page.locator('.recap').waitFor()
    await capture('25-result')
    await doTap('board')
    await page.getByText('Spurtti',{exact:true}).last().waitFor()
    await doTap('close')
    await doTap('again')
    await page.setViewportSize({width:812,height:375})
    await page.locator('.fighter.tiina').tap()
    await capture('26-mobile-roster')
    await page.locator('button[type=submit]').tap()
    await page.locator('[data-value=platform]').waitFor()
    await page.waitForTimeout(400)
    await capture('27-mobile-floor')
    await page.locator('[data-value=platform] span').tap()
    await page.locator('[data-do=lift]').waitFor()
    await capture('28-mobile-controls')
    await page.setViewportSize({width:375,height:812})
    await page.locator('#rotate').waitFor()
    await page.locator('.pauseActions').waitFor({state:'attached'})
    await page.setViewportSize({width:812,height:375})
    await page.locator('.pauseActions').waitFor()
    await doTap('finish')
    await doTap('again')
    await page.setViewportSize({width:960,height:540})
    await page.locator('.fighter.make').tap()
    await page.locator('button[type=submit]').tap()
    await page.locator('[data-value=rack]').waitFor()
    await page.waitForTimeout(380)
    await capture('30-make')
    await doTap('roar')
    await page.waitForTimeout(375)
    await capture('31-make-roar')
    console.log('Three workouts, ranking, replay, landscape, portrait interruption and Make’s roar OK')
  }
  if(errors.length)throw errors[0]
}finally{await browser.close()}
