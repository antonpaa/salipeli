// Contact sheets of every exercise performed at its real machine in the running game.
// Usage: node tests/stations.mjs [character=jonna]   (BASE_URL defaults to the dev server)
import { chromium } from 'playwright-core'
import { mkdir, readFile, writeFile } from 'node:fs/promises'

const id=process.argv[2]||'jonna'
const map=JSON.parse(await readFile(new URL('../game/gym.json',import.meta.url)))
const moves=JSON.parse(await readFile(new URL('../shared/equipment.json',import.meta.url)))
const chars={make:2,jonna:8,tuula:5,tiina:4,kalle:6}
const order=['rack','bench','platform','press','dumbbells','cable','extension']
const at=name=>{
  const o=map.layers[0].objects.find(o=>o.name===name),x=o.x/32,y=o.y/32
  return {x:480+(x-y)*37.46261,y:86.86368+(x+y)*17.52461-(name==='platform'?17:0)}
}
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome'})
const shots=[], errors=[]
try{
  const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:2,hasTouch:true})
  page.on('pageerror',e=>errors.push(e))
  page.setDefaultTimeout(9000)
  await page.goto(process.env.BASE_URL||'http://localhost:5173/')
  await page.locator(`.fighter.${id}`).tap()
  await page.locator('input').fill('Kontakti')
  await page.locator('button[type=submit]').tap()
  await page.locator('[data-value=rack]').waitFor()
  const tap=sel=>page.locator(sel).tap()
  async function open(station){
    for(let i=0;i<20;i++){
      await page.locator('#roar:enabled').waitFor()
      await tap(`.labels [data-value=${station}]`)
      try{await page.locator('[data-do=lift]').waitFor({timeout:6000});return}
      catch{await page.waitForTimeout(1500)} // busy machine or a crossing freeze
    }
    throw Error(`Could not reach ${station}`)
  }
  for(const station of order){
    for(const move of moves.filter(m=>m.station===station)){
      if(chars[id]<move.mobility){console.log(`${id} cannot ${move.id} (mobility ${move.mobility})`);continue}
      await open(station)
      await tap(`[data-do=exercise][data-value=${move.id}]`)
      await tap('[data-do=preset][data-value="50"]')
      while(Number(await page.locator('#reps').innerText())>3)await tap('[data-do=reps][data-value="-1"]')
      const p=at(station),clip={x:p.x-100,y:p.y-128,width:200,height:150}
      await tap('[data-do=lift]')
      const start=Date.now(),frames=[]
      // Second repetition: an undisturbed full cycle after the camera settles.
      while(Date.now()-start<1450){
        const t=Date.now()-start
        const image=await page.screenshot({clip})
        if(t>=480)frames.push({t,image})
      }
      const pick=Array.from({length:6},(_,i)=>frames[Math.round(i*(frames.length-1)/5)])
      await page.waitForTimeout(Math.max(0,1700-(Date.now()-start)))
      const after=await page.screenshot({clip})
      await page.waitForTimeout(1400)
      const rest=await page.screenshot({clip})
      shots.push({station,move:move.id,frames:[...pick.map(f=>f.image),after,rest],times:[...pick.map(f=>f.t),1700,3100]})
      console.log(`${move.id}: ${frames.length} frames`)
    }
  }
  // Build the sheet in a blank page; no image libraries needed.
  const sheet=await browser.newPage()
  const png=await sheet.evaluate(async rows=>{
    const w=200,h=150,label=150,cv=document.createElement('canvas')
    cv.width=label+w*8;cv.height=rows.length*h+28
    const c=cv.getContext('2d');c.fillStyle='#f6f2e8';c.fillRect(0,0,cv.width,cv.height)
    c.fillStyle='#173b34';c.font='bold 15px sans-serif'
    ;['rep 2 →','','','','','','set done','idle'].forEach((t,i)=>c.fillText(t,label+i*w+6,19))
    for(const [r,row] of rows.entries()){
      c.fillText(row.move,8,28+r*h+24);c.font='12px sans-serif';c.fillText(row.station,8,28+r*h+42);c.font='bold 15px sans-serif'
      for(const [i,src] of row.frames.entries()){
        const img=new Image();img.src='data:image/png;base64,'+src;await img.decode()
        c.drawImage(img,label+i*w,28+r*h,w,h)
        c.font='11px sans-serif';c.fillText(row.times[i]+' ms',label+i*w+4,28+r*h+h-5);c.font='bold 15px sans-serif'
      }
      c.strokeStyle='#d8ccb4';c.beginPath();c.moveTo(0,28+r*h);c.lineTo(cv.width,28+r*h);c.stroke()
    }
    return cv.toDataURL().split(',')[1]
  },shots.map(s=>({...s,frames:s.frames.map(b=>b.toString('base64'))})))
  await mkdir('captures/stations',{recursive:true})
  await writeFile(`captures/40-stations-${id}.png`,Buffer.from(png,'base64'))
  // Full-resolution detail per station: three phases of the repetition, set done and rest.
  for(const station of order){
    const rows=shots.filter(s=>s.station===station)
    if(!rows.length)continue
    const detail=await sheet.evaluate(async rows=>{
      const w=400,h=300,cv=document.createElement('canvas');cv.width=w*5;cv.height=h*rows.length
      const c=cv.getContext('2d')
      for(const [r,row] of rows.entries())for(const [i,src] of row.entries()){
        const img=new Image();img.src='data:image/png;base64,'+src;await img.decode();c.drawImage(img,i*w,r*h)
      }
      return cv.toDataURL().split(',')[1]
    },rows.map(s=>[0,2,4,6,7].map(i=>s.frames[i].toString('base64'))))
    await writeFile(`captures/stations/${id}-${station}.png`,Buffer.from(detail,'base64'))
  }
  console.log(`${shots.length} exercises → captures/40-stations-${id}.png`)
  if(errors.length)throw errors[0]
}finally{await browser.close()}
