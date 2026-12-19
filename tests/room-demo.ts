// Phaser CANVAS harness for the 240 m² room: room.ts + real athlete bodies, depth-sorted like the game.
// Served by Vite at /tests/room-demo.html; driven by tests/room.mjs (window.scene(...) → PNG data URLs).
import Phaser from 'phaser'
import { body } from '../game/art/athlete'
import { loadRoom, buildRoom, depthFor, project, spots, stance, WORLD, type Room } from '../game/room'

export type Actor={id:string;x:number;y:number;pose?:string;frame?:number;left?:boolean;station?:string}
const S=5/3
let room:Room, scene:Phaser.Scene
const actors:Phaser.GameObjects.GameObject[]=[]
class Demo extends Phaser.Scene{
  constructor(){super('demo')}
  preload(){loadRoom(this)}
  create(){scene=this;room=buildRoom(this);this.cameras.main.setZoom(S).centerOn(WORLD.width/2,WORLD.height/2);(window as any).ready=true}
}
new Phaser.Game({type:Phaser.CANVAS,width:Math.round(WORLD.width*S),height:Math.round(WORLD.height*S),parent:'world',backgroundColor:'#eae5d9',banner:false,scene:[Demo],scale:{mode:Phaser.Scale.NONE},audio:{noAudio:true}})

function place(a:Actor){
  const pose=a.pose??'idle',frame=a.frame??0,key=`${a.id}:${pose}:${frame}`
  if(!scene.textures.exists(key)){const c=body(a.id,pose,frame,0);scene.textures.addCanvas(key,c)}
  const p=project(a),s=a.station?stance(pose,a.station):undefined
  const at={x:p.x+(s?.dx??0),y:p.y+(s?.dy??0)}
  const g=scene.add.graphics().setDepth(depthFor(a.x,a.y)-.2)
  g.fillStyle(0x33271c,.13).fillEllipse(at.x,at.y-2,42,10).fillStyle(0x241d18,.22).fillEllipse(at.x,at.y-2,31,5)
  if(a.station)g.lineStyle(2,0xffc764,.9).strokeEllipse(p.x,p.y-2,44,17)
  const img=scene.add.image(Math.round(at.x),Math.round(at.y)+2,key).setOrigin(.5,1).setScale(.5).setFlipX(s?.left??a.left??false).setDepth(depthFor(a.x,a.y)+(s?.depth??0))
  actors.push(g,img)
}
/** Lay out actors, then snapshot the world and optional crops (logical rects). */
async function shoot(list:Actor[],crops:Record<string,[number,number,number,number]>={},inUse:string[]=[]){
  for(const o of actors.splice(0))o.destroy()
  for(const p of room.pieces)p.setVisible(true)
  for(const s of spots)room.setInUse(s.name,false)
  for(const s of inUse)room.setInUse(s,true)
  for(const a of list)place(a)
  await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
  const canvas=scene.game.canvas, out:Record<string,string>={full:canvas.toDataURL('image/png')}
  for(const [name,[x,y,w,h]] of Object.entries(crops)){
    const c=document.createElement('canvas');c.width=Math.round(w*S);c.height=Math.round(h*S)
    c.getContext('2d')!.drawImage(canvas,-x*S,-y*S);out[name]=c.toDataURL('image/png')
  }
  return out
}
/** Union of piece rects per equipment item (logical px). */
function itemRects(){
  const out:Record<string,[number,number,number,number]>={}
  for(const p of room.pieces){const r=p.room,o=out[r.item];if(!o)out[r.item]=[r.x,r.y,r.w,r.h];else{const x=Math.min(o[0],r.x),y=Math.min(o[1],r.y);out[r.item]=[x,y,Math.max(o[0]+o[2],r.x+r.w)-x,Math.max(o[1]+o[3],r.y+r.h)-y]}}
  return out
}
Object.assign(window,{shoot,spots,project,stance,itemRects})
