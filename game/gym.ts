import Phaser from 'phaser'
import './gym.css'
import type { Character, Action, Result, Lift } from '../shared/types'
import { maxKg, mulberry32, replay, risk } from '../shared/scoring'
import b from '../shared/balance.json'
import fi from './fi.json'
import { $, ui } from './view'
import { music, fx } from './audio'
import { headsUp, Panel, score, moveTitle } from './hud'
import { Stage, loadRoom } from './stage'
import { Crowd, inZone, type Visitor } from './crowd'
import { distance, move, route, same, tile, object, project, stations, walkable, type Point } from './floor'

type Finish=(r:Result,log:Action[],duration:number)=>void
let game:Phaser.Game|undefined
export async function enter(c:Character,complete:Finish){
  const scene=new Workout(c,complete)
  if(!game){
    // The shared 960×540 DOM and canvas parent handles FIT, including ultrawide phones.
    game=new Phaser.Game({type:Phaser.CANVAS,width:1600,height:900,parent:'world',pixelArt:false,roundPixels:false,backgroundColor:'#ede9de',banner:false,scene:[scene],scale:{mode:Phaser.Scale.NONE},audio:{noAudio:true}})
  }else game.scene.add('Gym',scene,true)
  await scene.ready
  return scene
}
const frame=(t:number,cycle:number)=>Math.floor(t*8/cycle)%8/2
export class Workout extends Phaser.Scene {
  private elapsed=0
  private log:Action[]=[]
  private resolve!:()=>void
  ready=new Promise<void>(resolve=>this.resolve=resolve)
  private rnd=mulberry32(crypto.getRandomValues(new Uint32Array(1))[0])
  private state:Result
  private art!:Stage
  private panel:Panel
  private crowd=new Crowd(this.rnd,(v,msg)=>this.art.say(v.id,v.pos,msg))
  private pos:Point={...object('start')}
  private path:Point[]=[]
  private target=''
  private place=''
  private left=false
  private active?:{lift:Lift;audience:Visitor[];rep:number}
  private collapsed=0
  private frozen=0
  private crossed=-Infinity
  private streak=0
  private comboUntil=0
  private poseUntil=0
  private pose='idle'
  private plate?:{start:number;origin:Point;direction:number;disc:Phaser.GameObjects.Container}
  private lastPhase='idle'
  private count=-1
  private isPaused=false
  private finished=false
  constructor(readonly c:Character,readonly complete:Finish){
    super('Gym');this.state=replay(c,[],0);this.panel=new Panel(c)
  }
  get paused(){return this.isPaused}
  set paused(p:boolean){
    this.isPaused=p;this.time.paused=p
    if(p)this.tweens.pauseAll();else this.tweens.resumeAll()
  }
  get busy(){return !!(this.active||this.collapsed||this.plate)}
  preload(){loadRoom(this)}
  create(){
    this.cameras.main.setZoom(1600/960).centerOn(480,270)
    this.art=new Stage(this);headsUp();score(this.state)
    const canvas=this.game.canvas
    canvas.addEventListener('click',this.tap)
    this.events.once('destroy',()=>canvas.removeEventListener('click',this.tap))
    this.resolve()
  }
  stop(){this.finished=true;this.scene.remove()}
  finish(){if(!this.busy&&!this.finished)this.complete(this.state,this.log,this.elapsed)}
  private tap=(e:MouseEvent)=>{
    if(this.paused||this.busy||this.elapsed<this.frozen||this.finished)return
    const rect=this.game.canvas.getBoundingClientRect()
    if(this.panel.open){this.panel.close();this.place='';return}
    const hit={x:(e.clientX-rect.left)*960/rect.width,y:(e.clientY-rect.top)*540/rect.height}
    const s=stations.find(s=>{const p=project(s);return Math.abs(p.x-hit.x)<53&&hit.y>=p.y-76&&hit.y<=p.y+15})
    if(s)this.go(s,s.name)
    else this.go(tile(hit),'')
  }
  private go(goal:Point,name:string){
    this.panel.close();this.place='';$('#cue').textContent=''
    if(this.path.length&&same(goal,this.path[this.path.length-1])){
      this.path=[];this.target='';this.art.say(this.c.id,this.pos,fi.stop);return
    }
    if(!walkable(goal))return
    // A floor tap on a machine's own tile is a request for that machine.
    name||=stations.find(s=>same(s,goal))?.name??''
    const v=this.crowd.busy(name)
    if(name&&v){this.art.say(v.id,goal,fi.busy);return}
    this.target=name;this.path=route(this.pos,goal)
    this.poseUntil=0
    if(!this.path.length&&same(this.pos,goal))this.arrive()
  }
  private arrive(){
    this.place=this.target;this.target=''
    if(this.place){
      this.panel.show(this.place,this.log.some(a=>a.kind==='shake'))
      this.refresh()
    }
  }
  private refresh(){
    this.count=this.crowd.viewers(this.pos,this.elapsed).length
    this.panel.refresh(this.state,this.count)
  }
  command(cmd:string,v:string){
    if(this.paused||this.busy||this.elapsed<this.frozen)return
    if(cmd==='station'){this.go(object(v),v);return}
    if(cmd==='roar'){
      this.apply({kind:'roar',at:this.elapsed})
      if(this.collapsed)return
      const count=this.log.filter(a=>a.kind==='roar').length
      this.art.shake();fx('roar');this.gesture('roar',920)
      this.art.say(this.c.id,this.pos,fi.roars[Math.min(2,count-1)],'#ffdc5e',24+Math.min(count,5)*3)
      if(this.state.boost<1)this.combo(fi.hoarse)
      this.refresh();return
    }
    if(!this.panel.open)return
    if(cmd==='dismiss'){this.place='';this.panel.close();return}
    if(cmd==='shake'){
      this.apply({kind:'shake',at:this.elapsed});this.panel.close();this.place=''
      this.gesture('shake',1200);fx('drink');this.art.say(this.c.id,this.pos,fi.drink);return
    }
    if(cmd==='lift'){
      const {kg,reps,exercise:e}=this.panel, viewers=this.crowd.viewers(this.pos,this.elapsed)
      const audience=kg>=maxKg(this.c,e)*b.showLoad?viewers:[]
      const success=this.rnd()>=risk(this.c,e,kg,reps,this.state.energy,this.state.boost)
      const lift:Lift={kind:'lift',at:this.elapsed,kg,reps,exercise:e.id,success,viewers:audience.length}
      this.active={lift,audience,rep:0}
      this.panel.close();this.gesture(e.id,0);ui.classList.add('performing')
      this.comboUntil=0;$('#cue').textContent=moveTitle(e);this.lockControls();return
    }
    this.panel.change(cmd,v);this.refresh()
  }
  private lockControls(){
    $<HTMLButtonElement>('#roar').disabled=this.busy||this.elapsed<this.frozen
  }
  private gesture(pose:string,ms:number){this.pose=pose;this.poseUntil=this.elapsed+ms}
  private combo(msg:string){$('#combo').textContent=msg;this.comboUntil=this.elapsed+2200}
  private apply(action:Action){
    const old=this.state
    this.log.push(action);this.state=replay(this.c,this.log,this.elapsed)
    score(this.state);music(true,!!this.state.boost)
    if(action.kind==='lift'||this.state.score!==old.score)this.art.pop(this.pos,this.state.score-old.score)
    if(!this.state.energy){
      this.collapsed=this.elapsed+1900;this.path=[];this.panel.close();this.art.shake();this.lockControls()
    }
  }
  private tickLift(){
    const current=this.active!,{lift,audience}=current
    const rep=Math.floor((this.elapsed-lift.at)/b.repMs)+1
    if(rep<=lift.reps){
      if(rep!==current.rep){
        current.rep=rep;fx('rep')
        $('#cue').textContent=`${moveTitle(this.panel.exercise)}　${lift.kg} kg　${rep} / ${lift.reps}`
      }
      return
    }
    this.active=undefined;this.apply(lift)
    $('#cue').textContent='';ui.classList.remove('performing')
    const ok=lift.success
    this.streak=ok?this.streak+1:0
    this.gesture(ok?'flex':'down',1100);fx(ok?'good':'fail')
    const lines=ok?fi.success:fi.fail
    this.art.say(this.c.id,this.pos,lines[Math.floor(this.rnd()*lines.length)],ok?'#87ffee':'#ff98a6',25)
    for(const [i,v] of audience.entries()){
      v.attention=this.elapsed+16000
      this.art.say(v.id,v.pos,(ok?fi.cheer:fi.laugh)[i%3])
    }
    if(this.streak>1)this.combo(`${this.streak} ${fi.streak}`)
    if(Object.values(this.state.coverage).every(n=>n>=1))this.combo(fi.all)
    if(!ok&&!this.collapsed)this.drop()
    this.place='';this.lockControls()
  }
  private drop(){
    const p=project(this.pos),direction=p.x>480?-1:1
    const disc=this.add.container(p.x,p.y-28,[this.add.circle(0,0,13,0x141129),this.add.circle(0,0,10,0xff505c),this.add.circle(0,0,4,0x17142d),this.add.rectangle(0,-7,4,4,0xffdb6a)]).setDepth(592)
    this.plate={start:this.elapsed,origin:p,direction,disc}
  }
  private roll(){
    const {start,origin,direction,disc}=this.plate!,t=(this.elapsed-start)/970
    disc.x=origin.x+t*215*direction;disc.y=origin.y+t*44-12-Math.abs(Math.cos(t*9))*16*(1-t);disc.angle=direction*t*720
    const victim=this.crowd.people.find(v=>{
      const p=project(v.pos);return distance({x:p.x,y:p.y-14},disc)<29
    })
    if(victim||t>=1){
      disc.destroy();this.plate=undefined;this.lockControls()
      if(victim){this.art.say(victim.id,victim.pos,fi.ouch);this.apply({kind:'plate',at:this.elapsed});fx('plate')}
    }
  }
  private etiquette(phase:string){
    if(phase!==this.lastPhase){
      this.lastPhase=phase
      if(phase==='warning'){
        fx('warn');this.art.say('warning',object('platform'),fi.warning,'#ffdb65',20,b.warningMs)
      }
    }
    if(phase==='active'&&inZone(this.pos)&&!this.busy&&this.elapsed-this.crossed>=b.cooldownMs){
      this.crossed=this.elapsed;this.frozen=this.elapsed+b.freezeMs
      this.apply({kind:'cross',at:this.elapsed});this.lockControls();this.art.shake();fx('fail')
      this.art.say('warning',object('platform'),fi.danger,'#ff8e7e',24,b.freezeMs)
    }
  }
  update(_time:number,delta:number){
    if(this.paused||this.finished)return
    const dt=Math.min(80,delta)
    this.elapsed+=dt
    const now=this.elapsed
    if(this.collapsed&&now>=this.collapsed){this.complete(this.state,this.log,now);return}
    if(this.state.boost&&now>=this.state.expires&&!this.active){
      this.state=replay(this.c,this.log,now);score(this.state);this.refresh();music(true)
    }
    if(this.active)this.tickLift()
    if(this.plate)this.roll()
    if(this.frozen&&now>=this.frozen){this.frozen=0;this.lockControls()}
    if(this.path.length&&!this.frozen){
      const x=this.pos.x-this.pos.y;move(this.pos,this.path,dt*.0044);this.left=this.pos.x-this.pos.y<x
      if(!this.path.length)this.arrive()
    }
    // Keep the machine the player walks to, uses or still stands at after a set.
    const here=this.path.length?'':stations.find(s=>same(s,this.pos))?.name??''
    this.crowd.update(now,dt,this.target||this.place||here)
    const phase=this.crowd.phase(now)
    this.etiquette(phase)
    const shift=this.panel.open?Math.max(0,project(this.pos).y-290):0
    this.cameras.main.centerOn(480,270+shift)
    if(this.panel.open&&this.count!==this.crowd.viewers(this.pos,now).length)this.refresh()
    if(this.comboUntil<now&&$('#combo').textContent)$('#combo').textContent=''
    // Leave the machine hit area fixed, but keep name tags off passing faces.
    if(!this.panel.open&&!this.active){
      const actors=[this.pos,...this.crowd.people.map(v=>v.pos)].map(project)
      const placed:Point[]=[]
      for(const tag of ui.querySelectorAll<HTMLButtonElement>('.labels button')){
        const name=tag.dataset.value!,p=project(object(name))
        tag.classList.toggle('reserved',!!this.crowd.busy(name))
        const offsets=[[0,0],[38,0],[-38,0],[52,0],[-52,0],[0,34],[82,0],[-82,0],[0,-32],[58,34],[-58,34]]
        const [dx,dy]=offsets.find(([dx,dy])=>{
          const x=p.x+dx,y=p.y+dy+16
          return y<468&&!placed.some(a=>Math.abs(a.x-x)<124&&Math.abs(a.y-y)<32)&&
            !actors.some(a=>Math.abs(x-a.x)<71&&a.y-y>10&&a.y-y<135)
        })??offsets[0]
        placed.push({x:p.x+dx,y:p.y+dy+16})
        const label=tag.firstElementChild as HTMLElement
        // Compare our own string: style.transform reads back re-serialised.
        const t=`translate(${dx}px,${dy}px)`
        if(label.dataset.at!==t){label.dataset.at=t;label.style.transform=t}
      }
    }
    this.art.clear();this.art.floor(this.path,phase,now)
    for(const v of this.crowd.people){
      const watching=this.active?.audience.includes(v)&&v.state!=='walk'
      this.art.person(v.id,v.pos,watching?'idle':v.pose,frame(now,v.path.length?550:1150),watching?project(v.pos).x>project(this.pos).x:v.left,v.state==='train'?v.station:'',now)
    }
    const energy=this.state.energy,share=energy/b.maxEnergy,fatigue=share>.6?0:share>=.35?1:share>=.15?2:3
    const pose=this.collapsed?'down':this.active?.lift.exercise??(this.frozen?'idle':this.path.length?'walk':this.poseUntil>now?this.pose:'idle')
    const f=this.active?frame(now-this.active.lift.at,b.repMs):frame(now,pose==='walk'?510:1100)
    this.art.person(this.c.id,this.pos,pose,f,this.left,this.place,now,fatigue,Math.max(0,(this.state.expires-now)/b.boostMs),true)
  }
}
