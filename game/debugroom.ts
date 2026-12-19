import Phaser from 'phaser'
import { WORLD, TW, TH, project, footprints, stations, uses, strip, mirror, walls, door, room, onFloor, type Point, type Box } from './floor'

/**
 * Placeholder room until the real room art (game/room.ts) lands: one baked image in world
 * coordinates with the L-shaped floor, walls, glass wall, mirror, painted strip and simple
 * labelled iso boxes for every footprint. Not final art.
 */
const SCALE=4/3
const heights:Record<string,number>={rack:46,platform:5,cable:52,pulldown:50,shoulderpress:34,press:30,extension:22,bench:16,flatbench:12,dumbbells:24,bar:30,box:22,bike:26,elliptical:34,treadmill:18,rower:12,dip:44,pullup:56,hipthrust:16,wallbars:58,abcrunch:30,abbench:16,calf:30}
const tones:Record<string,string>={rack:'#7c8f8a',platform:'#9b7a52',cable:'#7f8a99',bench:'#557567',flatbench:'#557567',dumbbells:'#6d6a73',bar:'#b86b45',box:'#8b7d6b'}
export function debugRoom(scene:Phaser.Scene){
  if(!scene.textures.exists('debugroom')){
    const canvas=document.createElement('canvas')
    canvas.width=Math.round(WORLD.width*SCALE);canvas.height=Math.round(WORLD.height*SCALE)
    const c=canvas.getContext('2d')!
    c.scale(SCALE,SCALE)
    draw(c)
    scene.textures.addCanvas('debugroom',canvas)
  }
  return scene.add.image(0,0,'debugroom').setOrigin(0).setDisplaySize(WORLD.width,WORLD.height).setDepth(0)
}
const corner=(x:number,y:number)=>project({x:x-.5,y:y-.5})
function poly(c:CanvasRenderingContext2D,pts:Point[],fill?:string,stroke?:string,width=1){
  c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.closePath()
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
}
const diamond=(b:Box,lift=0)=>[corner(b.x,b.y),corner(b.x+b.w,b.y),corner(b.x+b.w,b.y+b.h),corner(b.x,b.y+b.h)].map(p=>({x:p.x,y:p.y-lift}))
function wall(c:CanvasRenderingContext2D,a:Point,b:Point,h:number,fill:string,stroke='#00000022'){
  const p=corner(a.x,a.y),q=corner(b.x,b.y)
  poly(c,[p,q,{x:q.x,y:q.y-h},{x:p.x,y:p.y-h}],fill,stroke)
}
function draw(c:CanvasRenderingContext2D){
  c.fillStyle='#ede9de';c.fillRect(0,0,WORLD.width,WORLD.height)
  // Back walls: everything visible from the camera (north and west faces of the L).
  const outline=room
  for(let i=0;i<outline.length;i++){
    const a=outline[i],b=outline[(i+1)%outline.length]
    // North-facing (y constant, walking +x) and west-facing (x constant, walking -y) edges are back walls.
    if(a.y===b.y&&b.x>a.x||a.x===b.x&&b.y<a.y)wall(c,a,b,96,a.x===b.x?'#e4dccb':'#f1ebdd')
  }
  // Floor diamonds: warm oak checker.
  for(let y=0;y<18;y++)for(let x=0;x<30;x++){
    if(!onFloor({x,y}))continue
    poly(c,diamond({x,y,w:1,h:1}),(x+y)%2?'#d9c19a':'#d2b88f','#b9a07a55')
  }
  // Mirror wall behind the dumbbells.
  {
    const a=corner(mirror.x,mirror.y),b=corner(mirror.x+mirror.w,mirror.y)
    const g=c.createLinearGradient(a.x,a.y-80,b.x,b.y-10)
    g.addColorStop(0,'#cfe6ee');g.addColorStop(.5,'#f4fbfd');g.addColorStop(1,'#b9d6e2')
    poly(c,[{x:a.x,y:a.y-8},{x:b.x,y:b.y-8},{x:b.x,y:b.y-82},{x:a.x,y:a.y-82}],undefined,'#7da2b0',2)
    c.globalAlpha=.85;poly(c,[{x:a.x,y:a.y-8},{x:b.x,y:b.y-8},{x:b.x,y:b.y-82},{x:a.x,y:a.y-82}],undefined);c.fillStyle=g;c.fill();c.globalAlpha=1
    label(c,(a.x+b.x)/2,(a.y+b.y)/2-48,'Peiliseinä','#36606e')
  }
  // Door on the right wall.
  {
    const a=corner(door[0].x,door[0].y),b=corner(door[1].x,door[1].y)
    c.strokeStyle='#3c6b5e';c.lineWidth=5;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke()
    label(c,(a.x+b.x)/2+26,(a.y+b.y)/2+6,'Ovi','#3c6b5e')
  }
  // Painted strip in front of the platform.
  {
    const d=diamond(strip)
    poly(c,d,'#f4c84277','#c8961f',1.5)
    c.save();poly(c,d);c.clip()
    c.strokeStyle='#2d2a2433';c.lineWidth=6
    for(let i=-1200;i<1200;i+=22){c.beginPath();c.moveTo(d[0].x+i,d[0].y-400);c.lineTo(d[0].x+i+400,d[0].y+400);c.stroke()}
    c.restore()
    const m=project({x:strip.x+strip.w/2-.5,y:strip.y+strip.h/2-.5})
    c.save();c.translate(m.x,m.y);c.transform(1,-TH/TW,0,1,0,0);c.rotate(Math.atan2(2*TH,-2*TW)+Math.PI);label(c,0,0,'ÄLÄ KULJE EDESTÄ','#6b4d0c',13);c.restore()
  }
  // Footprints as simple iso boxes, far to near; the glass wall between the back room and the hall.
  const items=[...footprints].sort((a,b)=>(a.x+a.w+a.y+a.h)-(b.x+b.w+b.y+b.h))
  for(const f of items.filter(f=>f.y+f.h<=6))box(c,f)
  for(const line of walls)for(let i=1;i<line.length;i++){
    const a=corner(line[i-1].x,line[i-1].y),b=corner(line[i].x,line[i].y)
    poly(c,[a,b,{x:b.x,y:b.y-44},{x:a.x,y:a.y-44}],'#bfe3ee55','#6fa7b9',2)
  }
  for(const f of items.filter(f=>f.y+f.h>6))box(c,f)
  // Standing spots: small rings so a tester can see where actors go.
  for(const s of [...stations,...uses]){
    const p=project(s)
    c.strokeStyle=stations.includes(s)?'#0d6b52aa':'#55555566';c.lineWidth=1.5
    c.beginPath();c.ellipse(p.x,p.y,13,6,0,0,Math.PI*2);c.stroke()
  }
}
function box(c:CanvasRenderingContext2D,f:typeof footprints[number]){
  {
    const h=.6*(heights[f.kind]??24), base=diamond(f), top=diamond(f,h), tone=tones[f.kind]??'#7d8b86'
    poly(c,[base[1],base[2],top[2],top[1]],shade(tone,-.18),'#00000033')
    poly(c,[base[2],base[3],top[3],top[2]],shade(tone,-.3),'#00000033')
    poly(c,top,shade(tone,.12),'#00000044')
    const m={x:(top[0].x+top[2].x)/2,y:(top[0].y+top[2].y)/2}
    label(c,m.x,m.y+4,f.label,'#fffdf5',10,'#1d2b27aa')
  }
}
function label(c:CanvasRenderingContext2D,x:number,y:number,text:string,color:string,size=12,back?:string){
  c.font=`700 ${size}px "Barlow Condensed",sans-serif`;c.textAlign='center';c.textBaseline='middle'
  if(back){const w=c.measureText(text).width+8;c.fillStyle=back;c.beginPath();c.roundRect(x-w/2,y-size*.65,w,size*1.3,4);c.fill()}
  c.fillStyle=color;c.fillText(text,x,y)
}
function shade(hex:string,k:number){
  const n=parseInt(hex.slice(1),16),f=(v:number)=>Math.round(Math.min(255,Math.max(0,k<0?v*(1+k):v+(255-v)*k)))
  return `rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`
}
