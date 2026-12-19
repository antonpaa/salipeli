import { spot, distance, stations, uses, lanes, route, move, hazardTiles, passable, kindOf, type Point } from './floor'
import b from '../shared/balance.json'
import fi from './fi.json'
import { exercises } from '../shared/scoring'

type Role=keyof typeof fi.npc
type State='rest'|'walk'|'train'|'wait'
export type Visitor={id:Role;pos:Point;path:Point[];state:State;until:number;station:string;pose:string;attention:number;left:boolean}
// Resting spots spread over the hall and the back room (open floor, never a standing spot or the strip).
export const spots=[{x:5,y:8},{x:4,y:14},{x:6,y:15},{x:10,y:9},{x:17,y:9},{x:22,y:9},{x:15,y:11},{x:19,y:12},{x:12,y:13},{x:11,y:15},{x:16,y:14},{x:22,y:15},{x:26,y:9},{x:27,y:15},{x:4,y:2},{x:6,y:3}]
for(const s of spots)if(!passable(s))throw Error(`Rest spot ${s.x},${s.y} is not open floor`)
function visitor(id:Role,pos:Point,until:number):Visitor{
  return {id,pos:{...pos},state:'rest',path:[],until,station:'',pose:'idle',attention:0,left:false}
}
// Everything a visitor may use: player stations (except the platform lanes and the bar) and NPC equipment.
const all=[...stations,...uses].filter(s=>!['platform','bar'].includes(s.kind))
// The phone scroller only sits where the room has a seat.
const seats=all.filter(s=>['flatbench','bench'].includes(s.kind)).map(s=>s.name)
const seated=all.filter(s=>['flatbench','bench','press','cable','extension'].includes(s.kind)).map(s=>s.name)
// Home kinds per role; the rest of the time anything goes.
const likes:Partial<Record<Role,string[]>>={lifter:['rack','bench','dumbbells','cable'],pena:['dumbbells','pulldown','shoulderpress','cable','bench']}
const of=(kinds:string[])=>all.filter(s=>kinds.includes(s.kind)).map(s=>s.name)
const everything=all.map(s=>s.name)
export class Crowd {
  people=[visitor('lifter',spots[3],3000),visitor('fan',spots[4],6900),visitor('phone',spot('bench-5'),5600),visitor('mirror',spot('mirror'),7700),visitor('pena',spots[5],9100)]
  /** The lane the current platform lifter uses. */
  lane=''
  private due=10500
  private nextTalk=3900
  private lifter?:Visitor
  private start=0
  constructor(private rnd:()=>number,private say:(v:Visitor,msg:string)=>void){
    Object.assign(this.people[2],{station:'bench-5',pose:'phone',state:'train'})
    Object.assign(this.people[3],{station:'mirror',pose:'flex',state:'train'})
  }
  private pick<T>(items:T[]){return items[Math.floor(this.rnd()*items.length)]}
  busy(name:string){return this.people.find(v=>v.station===name)}
  viewers(pos:Point,now:number){return this.people.filter(v=>v.attention<=now&&v!==this.lifter&&v.pose!=='phone'&&distance(v.pos,pos)<b.viewerDistance).slice(0,b.maxViewers)}
  get lifting(){return this.lifter}
  phase(now:number){return !this.lifter||this.lifter.state==='walk'?'idle':now<this.start?'warning':'active'}
  /** Tiles to route around: the active lane's danger segment while it is telegraphed or in use. */
  avoid(now:number){return this.phase(now)==='idle'?undefined:hazardTiles(this.lane)}
  private send(v:Visitor,now:number,place?:string){
    v.path=route(v.pos,place?spot(place):this.pick(spots),this.avoid(now));v.station=place??'';v.state='walk';v.pose='walk'
  }
  update(now:number,ms:number,protectedStation:string){
    if(now>=this.due&&!this.lifter){
      const free=lanes.map(l=>l.name).filter(l=>l!==protectedStation)
      const available=this.people.filter(v=>v.state==='rest'||(v.state==='walk'&&!v.station))
      if(available.length&&free.length){
        this.lifter=this.pick(available);this.lane=this.pick(free);this.send(this.lifter,now,this.lane)
        this.due=now+b.npcLiftMinMs+this.rnd()*(b.npcLiftMaxMs-b.npcLiftMinMs)
      }
    }
    for(const v of this.people){
      if(v.state==='walk'){
        const x=v.pos.x-v.pos.y
        move(v.pos,v.path,ms*.0027)
        v.left=v.pos.x-v.pos.y<x
        if(v.path.length)continue
        v.left=v.pos.x>v.pos.y
        if(v===this.lifter){
          this.start=now+b.warningMs;v.state='wait';v.pose='idle';v.until=this.start
        }else if(v.station){
          v.state='train';v.until=now+4000+this.rnd()*4200
          const kind=kindOf(v.station)
          v.pose=v.station==='mirror'?'flex':v.id==='phone'?'phone':exercises.find(e=>e.station===kind)?.id??'idle'
        }else{v.pose='idle';v.state='rest';v.until=now+2500+this.rnd()*3700}
      }else if(now>=v.until){
        if(v.state==='wait'){
          v.pose='snatch';v.state='train';v.until=now+b.liftMs
        }else if(v.state==='train'){
          if(v===this.lifter){this.lifter=undefined;this.lane=''}
          this.send(v,now)
        }else{
          const home=v.id==='phone'?seats:v.id==='mirror'?['mirror']:of(likes[v.id]??[])
          const prefer=home.length?this.pick(home):this.pick(everything)
          const place=this.rnd()<.75?prefer:this.pick(v.id==='phone'?seated:everything)
          this.send(v,now,this.busy(place)||place===protectedStation||v.id==='fan'?undefined:place)
        }
      }
    }
    if(now>=this.nextTalk){
      const v=this.pick(this.people)
      if(v!==this.lifter)this.say(v,fi.npc[v.id])
      this.nextTalk=now+5200+this.rnd()*5000
    }
  }
}
