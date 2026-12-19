import Phaser from 'phaser'
import { body } from './art/athlete'
import { project, depthFor, kindOf, lanes, WORLD, TW, TH, BACKGROUND_DEPTH, OVERLAY_DEPTH, type Point, type Box } from './floor'
import type { View } from './camera'
import { buildRoom, stance, type Room } from './room'
import { exercises } from '../shared/scoring'

export const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
// The 240 m² room art: game/room.ts (baked background chunks + depth-sorted equipment pieces).
export { loadRoom, prefetchRoom, stance, type Stance } from './room'
/** Poses that animate their own bar, handle or roller: the station's resting one is hidden meanwhile. */
const lifts=new Set(exercises.map(e=>e.id))
/** Platform deck height (logical px): a body steps up onto it over the last tile. */
const DECK=6
// Draw order. World: background < floor marks (path) < equipment pieces and actors, by depthFor(ground point).
// Overlays sit above every world depth.
const Z={marks:BACKGROUND_DEPTH+1,hazard:OVERLAY_DEPTH,details:OVERLAY_DEPTH+10,stars:OVERLAY_DEPTH+20,pop:OVERLAY_DEPTH+30,bubble:OVERLAY_DEPTH+40}
export const OVERLAY=Z
export class Stage {
  private actors=new Map<string,Phaser.GameObjects.Image>()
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
      shade=this.scene.add.image(0,0,texture).setOrigin(.4,.2).setAlpha(.26)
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
    return shade
  }
  /** Floor marks: path dots and the goal ring (under all equipment). */
  private marks:Phaser.GameObjects.Graphics
  /** Lane hazard overlay, above the world so it is never hidden behind the platform. */
  private hazard:Phaser.GameObjects.Graphics
  /** Per actor: contact shadow, player ring and aura, sorted just behind its body. */
  private feet=new Map<string,Phaser.GameObjects.Graphics>()
  /** Station whose resting bar/handle an actor is animating (hidden in the room meanwhile). */
  private using=new Map<string,string>()
  private details:Phaser.GameObjects.Graphics
  readonly room:Room
  private bubbles=new Map<string,{text:Phaser.GameObjects.Text;pos:Point;pinned:boolean}>()
  private z=1
  constructor(private scene:Phaser.Scene){
    this.room=buildRoom(scene)
    this.marks=scene.add.graphics().setDepth(Z.marks)
    this.hazard=scene.add.graphics().setDepth(Z.hazard)
    this.details=scene.add.graphics().setDepth(Z.details)
    scene.events.once('destroy',()=>{
      for(const key of this.frames)this.release(key)
      for(const id of this.castShadows.keys())scene.textures.remove('shade:'+id)
      this.room.destroy()
    })
  }
  clear(){this.marks.clear();this.hazard.clear();this.details.clear()}
  /** Hide an actor that is outside the camera view (no body frame is rendered for it). */
  hide(id:string){
    this.actors.get(id)?.setVisible(false);this.castShadows.get(id)?.setVisible(false);this.feet.get(id)?.setVisible(false)
    this.use(id,'')
  }
  /** Show the resting bar again when the actor leaves; hide it while a lift pose animates its own. */
  private use(id:string,station:string){
    const was=this.using.get(id)??''
    if(was===station)return
    if(was)this.room.setInUse(was,false)
    if(station){this.room.setInUse(station,true);this.using.set(id,station)}else this.using.delete(id)
  }
  floor(path:Point[],phase:string,now:number,zone?:Box){
    if(phase!=='idle'&&zone){
      const g=this.hazard
      const warning=phase==='warning'
      const col=warning&&(reduced||now%500<250)?0xffcf35:0xff365f
      g.fillStyle(col,.35).lineStyle(2,col,.9)
      for(let i=0;i<zone.w;i++)for(let j=0;j<zone.h;j++){
        const p=project({x:zone.x+i,y:zone.y+j})
        const points=[{x:p.x-TW,y:p.y},{x:p.x,y:p.y-TH},{x:p.x+TW,y:p.y},{x:p.x,y:p.y+TH}]
        g.fillPoints(points,true).strokePoints(points,true)
      }
    }
    const g=this.marks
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
    let g=this.feet.get(id)
    if(!g){g=this.scene.add.graphics();this.feet.set(id,g)}
    sprite.setVisible(true);g.setVisible(true).clear()
    const d=this.details
    // Step up onto the raised platform over the last tile, also for a lifter waiting at a lane.
    const off=Math.min(...lanes.map(l=>Math.hypot(pos.x-l.x,pos.y-l.y)))
    if(off<1)p.y-=DECK*(1-off)
    const s=station?stance(pose,station):undefined
    // A phone sitter on a bench also clears the resting bar so it does not cut across the body.
    this.use(id,station&&(lifts.has(pose)||pose==='phone'&&kindOf(station)==='bench')?station:'')
    const at={x:p.x+(s?.dx??0),y:p.y+(s?.dy??0)}
    if(s?.left!==undefined)left=s.left
    // Feet sit a few pixels above the texture edge to leave room for motion.
    const baseline=pose==='down'?0:2
    // Depth: the ground point under the feet, plus the machine's bias; the player wins exact ties.
    const z=depthFor(pos.x,pos.y)+(s?.depth??0)+(player?.01:0)
    this.cast(id,key,at,left,`${id}:${pose}:${Math.floor(frame)}`).setVisible(true).setDepth(z-.02)
    g.setDepth(z-.01)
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
    // The player wins ties so a visitor on the same row never hides them.
    sprite.setTexture(key).setPosition(Math.round(at.x)+jitter,Math.round(at.y)+baseline).setFlipX(left).setDepth(z)
  }
  /** Per frame: bubbles follow their speaker; pinned ones (lane warnings) stay inside the view. */
  frame(view:View){
    this.z=view.z
    for(const {text,pos,pinned} of this.bubbles.values()){
      const p=project(pos), s=1/view.z, w=text.width*s/2
      let x=p.x,y=p.y-95
      if(pinned||(x>view.x&&x<view.x+view.w&&p.y>view.y&&p.y<view.y+view.h+40)){
        x=Phaser.Math.Clamp(x,view.x+w+6*s,view.x+view.w-w-6*s)
        y=Phaser.Math.Clamp(y,view.y+104*s,view.y+view.h-90*s)
      }
      text.setScale(s).setPosition(x,y)
    }
  }
  say(id:string,pos:Point,msg:string,color='#fff6d9',size=20,hold=1450,pinned=false){
    this.bubbles.get(id)?.text.destroy()
    const text=this.scene.add.text(0,0,msg,{fontFamily:'Barlow Condensed',resolution:2,fontStyle:'bold',fontSize:`${size}px`,backgroundColor:'#153b34',color,padding:{x:10,y:5}}).setDepth(Z.bubble).setOrigin(.5,1)
    const bubble={text,pos,pinned}
    this.bubbles.set(id,bubble)
    text.setScale(1/this.z).setPosition(project(pos).x,Math.min(WORLD.height,project(pos).y-95))
    this.scene.time.delayedCall(hold,()=>{if(this.bubbles.get(id)===bubble){text.destroy();this.bubbles.delete(id)}})
  }
  /** Score pop beside the player; `right` = the player is on the right of the screen. */
  pop(pos:Point,delta:number,right=false){
    const p=project(pos), x=p.x+(right?-74:74)
    const t=this.scene.add.text(x,p.y-38,(delta>=0?'+':'')+delta,{fontFamily:'Barlow Condensed',resolution:2,fontStyle:'bold',fontSize:'34px',color:delta>=0?'#85ffee':'#ff6786',stroke:'#153b34',strokeThickness:7}).setOrigin(.5).setDepth(Z.pop)
    this.scene.tweens.add({targets:t,y:t.y-(reduced?0:44),alpha:0,delay:480,duration:950,onComplete:()=>t.destroy()})
    if(delta>0&&!reduced)for(let i=0;i<14;i++){
      const star=this.scene.add.rectangle(p.x,p.y-36,5,8,i%2?0xffdb48:0x8affef).setDepth(Z.stars)
      this.scene.tweens.add({targets:star,x:p.x+Math.cos(i*2.4)*82,y:p.y-54+Math.sin(i*2.4)*65,angle:235,alpha:0,duration:650,onComplete:()=>star.destroy()})
    }
  }
  shake(){if(!reduced){this.scene.cameras.main.shake(200,.009);navigator.vibrate?.(120)}}
}
