// With the project Vite server running (default http://localhost:5177, override with BASE):
//   node nordic-study/bake.mjs            → 240 m² room: game/art/room240/ (background chunks, atlas, room240.json)
//   node nordic-study/bake.mjs --legacy   → old 13×13 room: game/art/nordic.webp + empty-bars.webp
import { chromium } from 'playwright-core'
import { writeFile, mkdir, readdir, rm } from 'node:fs/promises'

const base=process.env.BASE||'http://localhost:5177'
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome',args:['--enable-unsafe-swiftshader']})
try{
  if(process.argv.includes('--legacy'))await legacy()
  else await room240()
}finally{await browser.close()}

async function room240(){
  const quality=Number(process.env.Q_BG||.92), atlasQuality=Number(process.env.Q_ATLAS||.92)
  const page=await browser.newPage()
  page.on('pageerror',err=>console.error(err))
  page.on('console',msg=>{if(msg.type()==='error')console.error(msg.text())})
  page.setDefaultTimeout(600000)
  await page.goto(base+'/nordic-study/room.html',{timeout:120000})
  await page.waitForFunction(()=>window.done,null,{timeout:600000})
  const result=await page.evaluate(async({quality,atlasQuality})=>{
    const b=window.bake,[W,H]=b.WORLD,s=b.SCALE
    // Background in 2×2 chunks (≈1467×884 backing px each): smaller decodes, off-screen chunks cost nothing to draw.
    const cols=2,rows=2,background=[]
    for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
      const x=c*W/cols,y=r*H/rows,rect=[x,y,W/cols,H/rows]
      const url=b.background(rect,quality)
      background.push({file:`bg-${r}${c}.webp`,x,y,w:W/cols,h:H/rows,url})
    }
    // Equipment pieces, shelf-packed into ≤2048² atlas pages with 2 px gutters.
    const pieces=b.allPieces().map(p=>({...p,name:`${p.item}:${p.role}:${p.cell.join(',')}:${p.key}`}))
    pieces.sort((a,b)=>b.canvas.height-a.canvas.height||b.canvas.width-a.canvas.width)
    const MAX=2048,G=2,pages=[]
    let page=null
    for(const p of pieces){
      const w=p.canvas.width,h=p.canvas.height
      if(!page||(page.x+w+G>MAX&&page.y+page.row+h+2*G>MAX)){page={x:G,y:G,row:0,items:[],h:0};pages.push(page)}
      if(page.x+w+G>MAX){page.x=G;page.y+=page.row+G;page.row=0}
      p.page=pages.length-1;p.ax=page.x;p.ay=page.y
      page.x+=w+G;page.row=Math.max(page.row,h);page.h=Math.max(page.h,page.y+h+G);page.items.push(p)
    }
    const atlases=pages.map((pg,i)=>{
      const c=document.createElement('canvas');c.width=MAX;c.height=Math.ceil(pg.h/4)*4
      const ctx=c.getContext('2d')
      const frames={}
      for(const p of pg.items){ctx.drawImage(p.canvas,p.ax,p.ay);frames[p.name]={frame:{x:p.ax,y:p.ay,w:p.canvas.width,h:p.canvas.height},rotated:false,trimmed:false,spriteSourceSize:{x:0,y:0,w:p.canvas.width,h:p.canvas.height},sourceSize:{w:p.canvas.width,h:p.canvas.height}}}
      return {file:`atlas-${i}.webp`,w:c.width,h:c.height,frames,url:c.toDataURL('image/webp',atlasQuality)}
    })
    const meta={OX:b.OX,OY:b.OY,KX:b.KX,KY:b.KY,world:b.WORLD,scale:s}
    const list=pieces.map(p=>({frame:p.name,page:p.page,x:+p.x.toFixed(2),y:+p.y.toFixed(2),w:+(p.canvas.width/s).toFixed(2),h:+(p.canvas.height/s).toFixed(2),key:p.key,item:p.item,kind:p.kind,role:p.role,station:p.station,cell:p.cell}))
    list.sort((a,b)=>a.key-b.key||a.y-b.y)
    return {background,atlases,meta,pieces:list,items:b.items()}
  },{quality,atlasQuality})
  const dir=new URL('../game/art/room240/',import.meta.url)
  await mkdir(dir,{recursive:true})
  for(const f of await readdir(dir))if(f.endsWith('.webp'))await rm(new URL(f,dir))
  let total=0
  const save=async(file,url)=>{
    if(!url.startsWith('data:image/webp;base64,'))throw Error('WebP encoding unavailable')
    const bytes=Buffer.from(url.split(',')[1],'base64');total+=bytes.length
    await writeFile(new URL(file,dir),bytes);console.log(`${file}: ${(bytes.length/1024).toFixed(1)} KiB`)
  }
  for(const c of result.background)await save(c.file,c.url)
  for(const a of result.atlases)await save(a.file,a.url)
  const json={
    meta:result.meta,
    background:result.background.map(({url,...c})=>c),
    pages:result.atlases.map(({url,frames,...a})=>({...a,atlas:{frames,meta:{image:a.file,size:{w:a.w,h:a.h},scale:'1'}}})),
    pieces:result.pieces,
    items:result.items,
  }
  const text=JSON.stringify(json)
  await writeFile(new URL('room240.json',dir),text)
  console.log(`room240.json: ${(text.length/1024).toFixed(1)} KiB, ${result.pieces.length} pieces on ${result.atlases.length} page(s)`)
  console.log(`total room art: ${(total/1024).toFixed(1)} KiB (+json)`)
}

async function legacy(){
  const baseUrl=base+'/nordic-study/'
  // Padded [x,y,w,h] at 960×540. Phaser samples these three patches at 2×.
  const patches=[[425,117,120,76],[261,115,115,81],[281,260,114,77]]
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
}
