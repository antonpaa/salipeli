// With the project Vite server running, node nordic-study/bake.mjs.
import { chromium } from 'playwright-core'
import { writeFile } from 'node:fs/promises'

const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
const baseUrl='http://localhost:5173/nordic-study/'
// Padded [x,y,w,h] at 960×540. Phaser samples these three patches at 2×.
const patches=[[425,117,120,76],[261,115,115,81],[281,260,114,77]]
try {
  const page=await browser.newPage({ viewport:{width:1920,height:1080} })
  page.on('pageerror', err=>console.error(err))
  page.on('console',msg=>{if(msg.type()==='error')console.error(msg.text())})
  const frames=[]
  for(const frame of ['nordic','empty-bars']){
    await page.goto(baseUrl+'?bake'+(frame==='empty-bars'?'&empty':''),{waitUntil:'commit',timeout:80000})
    await page.waitForFunction(()=>window.done,null,{timeout:80000})
    const dataUrl=await page.evaluate(rects=>{
      const scene=document.querySelector('canvas')
      if(!rects)return scene.toDataURL('image/webp',.95)
      const layer=document.createElement('canvas')
      layer.width=scene.width;layer.height=scene.height
      const ctx=layer.getContext('2d')
      for(const rect of rects){
        const source=rect.map(n=>n*2)
        ctx.drawImage(scene,...source,...source)
      }
      return layer.toDataURL('image/webp',.95)
    },frame==='empty-bars'?patches:null)
    if(!dataUrl.startsWith('data:image/webp;base64,'))throw Error('WebP encoding unavailable')
    const bytes=Buffer.from(dataUrl.split(',')[1],'base64')
    console.log(`${frame}: ${(bytes.length/1024).toFixed(1)} KiB`)
    frames.push(dataUrl)
    await page.goto('about:blank')
  }
  // Validate before writing; Vite can reload pages on changes to generated assets.
  const result=await page.evaluate(async ({frames,patches})=>{
    const buffers=[]
    for(const src of frames){
      const image=new Image();image.src=src;await image.decode()
      if(image.width!==1920||image.height!==1080)throw Error('Unexpected bake size')
      const ctx=new OffscreenCanvas(1920,1080).getContext('2d')
      ctx.drawImage(image,0,0);buffers.push(ctx.getImageData(0,0,1920,1080).data)
    }
    const [a,b]=buffers, bounds={deadlift:[960,540,0,0],squat:[960,540,0,0],bench:[960,540,0,0]}
    // Ignore small compression and indirect lighting differences; report visible changes in game pixels.
    for(let i=0;i<a.length;i+=4){
      const x=Math.floor(i/8)%960,y=Math.floor(i/(1920*4*2))
      const inside=patches.some(([l,t,w,h])=>x>=l&&x<l+w&&y>=t&&y<t+h)
      if(b[i+3] !== (inside?255:0))throw Error(`Wrong patch opacity at ${x},${y}`)
      if(!inside||Math.max(...[0,1,2].map(j=>Math.abs(a[i+j]-b[i+j])))<29)continue
      const r=y>234?bounds.bench:x>408?bounds.deadlift:bounds.squat
      r[0]=Math.min(r[0],x);r[1]=Math.min(r[1],y);r[2]=Math.max(r[2],x);r[3]=Math.max(r[3],y)
    }
    return bounds
  },{frames,patches})
  console.log('Visible crop extents @960x540, left/top/right/bottom',result)
  for(const [index,name] of ['nordic','empty-bars'].entries()){
    await writeFile(new URL(`../game/art/${name}.webp`,import.meta.url),Buffer.from(frames[index].split(',')[1],'base64'))
  }
} finally {await browser.close()}
