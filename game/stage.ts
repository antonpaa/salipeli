import Phaser from 'phaser'
import { body } from './art/athlete'
import nordic from './art/nordic.webp'
import emptyBars from './art/empty-bars.webp'
import { project, object, type Point } from './floor'
import b from '../shared/balance.json'
// --- L2 seam: 240 m² room (game/room.ts) owns stances for gym-240.json stations. ---
import { isRoomStation, stance as roomStance } from './room'

export const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
// The static light pass and the same view with resting barbells cleared.
export function loadRoom(scene:Phaser.Scene){
  if(!scene.textures.exists('room'))scene.load.image('room',nordic)
  if(!scene.textures.exists('empty'))scene.load.image('empty',emptyBars)
}
/** Warm the HTTP cache while the player is on the roster. */
export function prefetchRoom(){for(const src of [nordic,emptyBars])new Image().src=src}
const patches: Record<string,number[]>={platform:[425,117,120,76],rack:[261,115,115,81],bench:[281,260,114,77]}
/** Body offset (logical px from the station anchor) and facing on the baked machine.
 * Measured on nordic.webp so seats, pads, rails and pulleys meet hips, feet and hands.
 * The foot ring stays on the anchor; only the body moves onto the machine. */
export type Stance={dx:number;dy:number;left?:boolean;depth?:number}
const seated: Record<string,Stance>={bench:{dx:-39,dy:15,left:false},press:{dx:-11,dy:3,left:false},cable:{dx:4,dy:11,left:false},extension:{dx:-13,dy:-12,left:true}}
export function stance(pose:string,station:string):Stance|undefined{
  if(isRoomStation(station))return roomStance(pose,station) // L2 seam: new map, keyed by kind/model/front
  if(pose==='phone')return seated[station]
  switch(pose){
    case 'bench':return {dx:-32,dy:16,left:true}
    case 'press':return {dx:-11,dy:-9,left:false}
    case 'extension':return {dx:-15,dy:-9,left:true}
    case 'row':return {dx:-12,dy:-3,left:true}
    case 'twist':return {dx:4,dy:6,left:true}
    case 'crunch':return {dx:8,dy:7,left:true}
  }
}
// The resting platform bar, traced on nordic.webp: [x,y,rx,ry] discs swept front to back, then the shaft.
const restingBar={plates:[[443.6,173.4,8,11.2,455.5,168,8.6,12.2],[510.7,142,8,12,523.6,138.4,9.6,13.2]],shaft:[440,175.6,512,142.7]}
export class Stage {
  private actors=new Map<string,Phaser.GameObjects.Image>()
  private equipment=new Map<string,Phaser.GameObjects.Image>()
  private castShadows=new Map<string,Phaser.GameObjects.Image>()
  private frames=new Set<string>()
  // Plain textures: no CanvasTexture getImageData readback or ImageData copy.
  // 160 frames hold a 10-actor working set without re-rasterising (approx. 35 MiB RGBA at 2×).
  private texture(key:string,render:()=>HTMLCanvasElement){
    const manager=this.scene.textures
    if(!manager.exists(key)){
      const canvas=render()
      manager.create(key,canvas,canvas.width,canvas.height)?.add('__BASE',0,0,0,canvas.width,canvas.height)
    }
    this.frames.delete(key);this.frames.add(key)
    if(this.frames.size>160){
      const oldest=this.frames.values().next().value!
      this.frames.delete(oldest);this.release(oldest)
    }
  }
  // Drop the backing store now; Safari otherwise keeps canvas memory until a late GC.
  private release(key:string){
    const manager=this.scene.textures
    if(!manager.exists(key))return
    const source=manager.get(key).getSourceImage()
    manager.remove(key)
    if(source instanceof HTMLCanvasElement)source.width=source.height=0
  }
  // Project the actual silhouette away from the windows. Reuse one soft mask per actor.
  private cast(id:string,key:string,p:Point,left:boolean,sig=key){
    let shade=this.castShadows.get(id)
    if(!shade){
      const texture=this.scene.textures.createCanvas('shade:'+id,160,44)!
      shade=this.scene.add.image(0,0,texture).setOrigin(.4,.2).setDepth(2).setAlpha(.26)
      this.castShadows.set(id,shade)
    }
    if(shade.name!==sig+':'+left){
      const c=(shade.texture as Phaser.Textures.CanvasTexture).context
      c.clearRect(0,0,160,44);c.save()
      c.translate(64,8.8);c.transform(left?-1:1,0,-.74,-.29,0,0)
      c.filter='blur(2px)';c.drawImage(this.scene.textures.get(key).getSourceImage() as HTMLCanvasElement,-64,-106,128,108)
      c.restore();c.save();c.globalCompositeOperation='source-in'
      const fade=c.createLinearGradient(0,8,0,44)
      fade.addColorStop(0,'#302621');fade.addColorStop(1,'#2d27235c')
      c.fillStyle=fade;c.fillRect(0,0,160,44);c.restore()
      shade.name=sig+':'+left
    }
    shade.setPosition(p.x,p.y)
  }
  private shadows:Phaser.GameObjects.Graphics
  private details:Phaser.GameObjects.Graphics
  private bubbles=new Map<string,Phaser.GameObjects.Text>()
  constructor(private scene:Phaser.Scene){
    scene.add.image(0,0,'room').setOrigin(0).setDisplaySize(960,540)
    this.shadows=scene.add.graphics().setDepth(1)
    this.details=scene.add.graphics().setDepth(580)
    scene.events.once('destroy',()=>{
      for(const key of this.frames)this.release(key)
      for(const id of this.castShadows.keys())scene.textures.remove('shade:'+id)
      scene.textures.remove('rest:platform')
    })
    const ratio=scene.textures.get('empty').getSourceImage().width/960
    for(const [name,crop] of Object.entries(patches)){
      const [x,y,w,h]=crop.map(n=>Math.round(n*ratio))
      const patch=scene.add.image(0,0,'empty').setOrigin(0).setDisplaySize(960,540).setCrop(x,y,w,h).setVisible(false)
      this.equipment.set(name,patch)
    }
    this.bar=this.restingBar()
  }
  // A cut-out of the baked bar, drawn over the player's shins while they stand at the platform.
  private bar:Phaser.GameObjects.Image
  private restingBar(){
    const [x,y,w,h]=patches.platform, s=4
    if(!this.scene.textures.exists('rest:platform')){
      const texture=this.scene.textures.createCanvas('rest:platform',w*s,h*s)!, c=texture.context
      c.scale(s,s);c.translate(-x,-y);c.fillStyle='#000'
      for(const [x0,y0,rx0,ry0,x1,y1,rx1,ry1] of restingBar.plates)for(let t=0;t<=1;t+=.1){
        c.beginPath();c.ellipse(x0+(x1-x0)*t,y0+(y1-y0)*t,rx0+(rx1-rx0)*t,ry0+(ry1-ry0)*t,0,0,Math.PI*2);c.fill()
      }
      const [a,b,u,v]=restingBar.shaft
      c.lineWidth=2.6;c.lineCap='round';c.strokeStyle='#000';c.beginPath();c.moveTo(a,b);c.lineTo(u,v);c.stroke()
      c.globalCompositeOperation='source-in'
      c.drawImage(this.scene.textures.get('room').getSourceImage() as HTMLImageElement,0,0,960,540)
      texture.refresh()
    }
    return this.scene.add.image(x,y,'rest:platform').setOrigin(0).setScale(1/s).setDepth(556).setVisible(false)
  }
  clear(){
    this.shadows.clear();this.details.clear()
    for(const patch of this.equipment.values())patch.setVisible(false)
    this.bar.setVisible(false)
  }
  floor(path:Point[],phase:string,now:number){
    const g=this.shadows
    if(phase!=='idle'){
      const {x,y}=object('zone'),warning=phase==='warning'
      const col=warning&&(reduced||now%500<250)?0xffcf35:0xff365f
      g.fillStyle(col,.35).lineStyle(2,col,.9)
      for(let i=0;i<b.zoneWidth;i++)for(let j=0;j<b.zoneHeight;j++){
        const p=project({x:x+i,y:y+j})
        const points=[{x:p.x-37.46,y:p.y},{x:p.x,y:p.y-17.52},{x:p.x+37.46,y:p.y},{x:p.x,y:p.y+17.52}]
        g.fillPoints(points,true).strokePoints(points,true)
      }
    }
    path.forEach((tile,i)=>{
      const p=project(tile)
      if(i===path.length-1)g.lineStyle(3,0xffda53).strokeEllipse(p.x,p.y,44,21)
      else g.fillStyle(0xffefae,.95).fillCircle(p.x,p.y,4)
    })
  }
  person(id:string,pos:Point,pose:string,frame:number,left:boolean,station:string,now:number,fatigue=0,aura=0,player=false){
    const p=project(pos)
    const key=[id,pose,frame,fatigue].join(':')
    this.texture(key,()=>body(id,pose,frame,fatigue))
    let sprite=this.actors.get(id)
    if(!sprite){sprite=this.scene.add.image(0,0,key).setOrigin(.5,1).setScale(.5);this.actors.set(id,sprite)}
    // Step up onto the raised platform over the last tile, also for a lifter waiting there.
    const deck=object('platform'), off=Math.hypot(pos.x-deck.x,pos.y-deck.y)
    if(off<1)p.y-=17*(1-off)
    const lifting=['bench','squat','snatch','jerk','deadlift'].includes(pose)
    if(lifting)this.equipment.get(station)?.setVisible(true)
    // Standing at the bar puts it in front of the shins, not under the feet.
    if(off<.3&&!lifting&&pose!=='walk'&&pose!=='down')this.bar.setVisible(true).setDepth((player?555:project(pos).y)+.5)
    const g=this.shadows, d=this.details
    const s=stance(pose,station)
    const at={x:p.x+(s?.dx??0),y:p.y+(s?.dy??0)}
    if(s?.left!==undefined)left=s.left
    // Feet sit a few pixels above the texture edge to leave room for motion.
    const baseline=pose==='down'?0:2
    this.cast(id,key,at,left,`${id}:${pose}:${Math.floor(frame)}`)
    g.fillStyle(0x33271c,.13).fillEllipse(at.x,at.y-2,42,10)
    g.fillStyle(0x241d18,.22).fillEllipse(at.x,at.y-2,31,5)
    if(player){
      g.lineStyle(5,0x133b32).strokeEllipse(p.x,p.y-2,56,19)
      g.lineStyle(3,0xffc764).strokeEllipse(p.x,p.y-2,56,19)
      const y=p.y-100+(reduced?0:Math.round(2*Math.sin(now/170)))
      if(!this.bubbles.has(id)&&pose!=='down'){
        d.fillStyle(0x153b34).fillTriangle(p.x-12,y-10,p.x+12,y-10,p.x,y+4)
        d.fillStyle(0xffcf47).fillTriangle(p.x-9,y-9,p.x+9,y-9,p.x,y+1)
      }
      if(fatigue>0&&pose!=='down')for(let i=0;i<fatigue;i++){
        const x=p.x+22+i*5,y=p.y-65+Math.floor(((now+i*240)%780)/28)
        d.fillStyle(0x69f6ff).fillRect(x,y,4,7).fillRect(x-1,y+3,6,3)
      }
      if(aura>0){
        g.fillStyle(0xff274f,.35).fillEllipse(p.x,p.y-32,66+18*aura,94)
        for(let i=0;i<16;i++){
          const t=(now/600+i*.413)%1,x=p.x+Math.sin(i*140)*(22+14*aura),y=p.y-t*92
          d.fillStyle(i%2?0xff323c:0xffb942,1-t).fillRect(x,y,4,5+10*aura)
        }
      }
    }
    const jitter=!reduced&&fatigue===3?Math.round(Math.sin(now/31)*1.7):0
    sprite.setTexture(key).setPosition(Math.round(at.x)+jitter,Math.round(at.y)+baseline).setFlipX(left).setDepth((player?555:project(pos).y)+(s?.depth??0)) // L2 seam: depth bias on a machine
  }
  say(id:string,pos:Point,msg:string,color='#fff6d9',size=20,hold=1450){
    this.bubbles.get(id)?.destroy()
    const p=project(pos)
    const text=this.scene.add.text(0,0,msg,{fontFamily:'Barlow Condensed',resolution:2,fontStyle:'bold',fontSize:`${size}px`,backgroundColor:'#153b34',color,padding:{x:10,y:5}}).setDepth(620).setOrigin(.5,1)
    text.setPosition(Phaser.Math.Clamp(p.x,text.width/2+6,954-text.width/2),Math.max(104,p.y-95))
    this.bubbles.set(id,text)
    this.scene.time.delayedCall(hold,()=>{if(this.bubbles.get(id)===text){text.destroy();this.bubbles.delete(id)}})
  }
  pop(pos:Point,delta:number){
    const p=project(pos), x=p.x+(p.x>620?-74:74)
    const t=this.scene.add.text(x,p.y-38,(delta>=0?'+':'')+delta,{fontFamily:'Barlow Condensed',resolution:2,fontStyle:'bold',fontSize:'34px',color:delta>=0?'#85ffee':'#ff6786',stroke:'#153b34',strokeThickness:7}).setOrigin(.5).setDepth(610)
    this.scene.tweens.add({targets:t,y:t.y-(reduced?0:44),alpha:0,delay:480,duration:950,onComplete:()=>t.destroy()})
    if(delta>0&&!reduced)for(let i=0;i<14;i++){
      const star=this.scene.add.rectangle(p.x,p.y-36,5,8,i%2?0xffdb48:0x8affef).setDepth(600)
      this.scene.tweens.add({targets:star,x:p.x+Math.cos(i*2.4)*82,y:p.y-54+Math.sin(i*2.4)*65,angle:235,alpha:0,duration:650,onComplete:()=>star.destroy()})
    }
  }
  shake(){if(!reduced){this.scene.cameras.main.shake(200,.009);navigator.vibrate?.(120)}}
}
