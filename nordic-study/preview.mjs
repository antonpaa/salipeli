// Live preview of the 240 m² room straight from the three.js scene (no bake).
// node nordic-study/preview.mjs [--draft] [--out=/tmp/salipeli-l2-caps]   (needs Vite on 5177, or BASE)
import { chromium } from 'playwright-core'
import { mkdir, writeFile } from 'node:fs/promises'
const out=(process.argv.find(a=>a.startsWith('--out='))||'--out=/tmp/salipeli-l2-caps').slice(6)
const draft=process.argv.includes('--draft')
const base=process.env.BASE||'http://localhost:5177'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome',args:['--enable-unsafe-swiftshader']})
try{
  const page=await browser.newPage()
  page.on('pageerror',e=>console.error(e));page.on('console',m=>{if(m.type()==='error')console.error(m.text())})
  page.setDefaultTimeout(600000)
  await page.goto(`${base}/nordic-study/room.html${draft?'?draft':''}`)
  await page.waitForFunction(()=>window.done,null,{timeout:600000})
  const t0=Date.now()
  const shots=await page.evaluate(async()=>{
    const b=window.bake,[W,H]=b.WORLD,s=b.SCALE
    const bg=b.backgroundCanvas([0,0,W,H])
    const pieces=b.allPieces()
    const full=document.createElement('canvas');full.width=bg.width;full.height=bg.height
    const c=full.getContext('2d');c.drawImage(bg,0,0)
    const flat=document.createElement('canvas');flat.width=bg.width;flat.height=bg.height;flat.getContext('2d').drawImage(bg,0,0)
    pieces.sort((a,b)=>a.key-b.key)
    for(const p of pieces)c.drawImage(p.canvas,Math.round(p.x*s),Math.round(p.y*s))
    // Debug: tint pieces by depth parity to check the cuts.
    const dbg=document.createElement('canvas');dbg.width=bg.width;dbg.height=bg.height;const d=dbg.getContext('2d');d.drawImage(bg,0,0)
    for(const p of pieces){d.drawImage(p.canvas,Math.round(p.x*s),Math.round(p.y*s));d.save();d.globalCompositeOperation='source-atop';d.restore()}
    const pc=document.createElement('canvas');pc.width=bg.width;pc.height=bg.height;const q=pc.getContext('2d')
    pieces.forEach((p,i)=>{const t=document.createElement('canvas');t.width=p.canvas.width;t.height=p.canvas.height;const tc=t.getContext('2d');tc.drawImage(p.canvas,0,0);tc.globalCompositeOperation='source-atop';tc.fillStyle=`hsla(${(i*67)%360},80%,55%,.55)`;tc.fillRect(0,0,t.width,t.height);q.drawImage(t,Math.round(p.x*s),Math.round(p.y*s))})
    d.drawImage(pc,0,0)
    const area=pieces.reduce((n,p)=>n+p.canvas.width*p.canvas.height,0)
    // Per-area crops at backing resolution.
    const map=(await import('/game/gym-240.json')).default
    const crops={}
    for(const o of map.layers[0].objects.filter(o=>o.type==='area')){
      const [x,y,w,h]=[o.x,o.y,o.width,o.height].map(v=>v/32),pts=[[x,y],[x+w,y],[x,y+h],[x+w,y+h]].map(([u,v])=>[b.OX+(u-v-0)*b.KX,b.OY+(u+v-1)*b.KY])
      const x0=Math.max(0,Math.min(...pts.map(p=>p[0]))-20),x1=Math.min(W,Math.max(...pts.map(p=>p[0]))+20),y0=Math.max(0,Math.min(...pts.map(p=>p[1]))-160),y1=Math.min(H,Math.max(...pts.map(p=>p[1]))+30)
      const cc=document.createElement('canvas');cc.width=Math.round((x1-x0)*s);cc.height=Math.round((y1-y0)*s)
      cc.getContext('2d').drawImage(full,-x0*s,-y0*s);crops[o.name]=cc.toDataURL('image/png')
    }
    return {full:full.toDataURL('image/png'),flat:flat.toDataURL('image/png'),dbg:dbg.toDataURL('image/png'),count:pieces.length,area,crops}
  })
  console.log(`rendered in ${((Date.now()-t0)/1000).toFixed(1)} s, ${shots.count} pieces, ${(shots.area/1e6).toFixed(2)} Mpx`)
  for(const k of ['full','flat','dbg'])await writeFile(`${out}/preview-${k}.png`,Buffer.from(shots[k].split(',')[1],'base64'))
  for(const [k,v] of Object.entries(shots.crops))await writeFile(`${out}/preview-area-${k}.png`,Buffer.from(v.split(',')[1],'base64'))
}finally{await browser.close()}
