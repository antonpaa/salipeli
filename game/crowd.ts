import { object, distance, stations, route, move, type Point } from './floor'
import b from '../shared/balance.json'
import fi from './fi.json'
import { exercises } from '../shared/scoring'

type Role=keyof typeof fi.npc
type State='rest'|'walk'|'train'|'wait'
export type Visitor={id:Role;pos:Point;path:Point[];state:State;until:number;station:string;pose:string;attention:number;left:boolean}
const spots=[{x:4,y:10},{x:8,y:5},{x:7,y:8},{x:3,y:5},{x:8,y:6},{x:11,y:8},{x:5,y:9},{x:7,y:5}]
function visitor(id:Role,pos:Point,until:number):Visitor{
  return {id,pos:{...pos},state:'rest',path:[],until,station:'',pose:'idle',attention:0,left:false}
}
const all=stations.filter(s=>!['platform','bar'].includes(s.name)).map(s=>s.name)
export class Crowd {
  people=[visitor('lifter',spots[3],3000),visitor('fan',spots[0],6900),visitor('phone',object('bench'),5600),visitor('mirror',object('mirror'),7700),visitor('pena',spots[1],9100)]
  private due=10500
  private nextTalk=3900
  private lifter?:Visitor
  private start=0
  constructor(private rnd:()=>number,private say:(v:Visitor,msg:string)=>void){
    Object.assign(this.people[2],{station:'bench',pose:'phone',state:'train'})
    Object.assign(this.people[3],{station:'mirror',pose:'flex',state:'train'})
  }
  private pick<T>(items:T[]){return items[Math.floor(this.rnd()*items.length)]}
  busy(name:string){return this.people.find(v=>v.station===name)}
  viewers(pos:Point,now:number){return this.people.filter(v=>v.attention<=now&&v!==this.lifter&&v.pose!=='phone'&&distance(v.pos,pos)<b.viewerDistance).slice(0,b.maxViewers)}
  get lifting(){return this.lifter}
  phase(now:number){return !this.lifter||this.lifter.state==='walk'?'idle':now<this.start?'warning':'active'}
  private send(v:Visitor,place?:string){
    v.path=route(v.pos,place?object(place):this.pick(spots));v.station=place??'';v.state='walk';v.pose='walk'
  }
  update(now:number,ms:number,protectedStation:string){
    if(now>=this.due&&!this.lifter&&protectedStation!=='platform'){
      const available=this.people.filter(v=>v.state==='rest'||(v.state==='walk'&&!v.station))
      if(available.length){
        this.lifter=this.pick(available);this.send(this.lifter,'platform')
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
          v.pose=v.station==='mirror'?'flex':v.id==='phone'?'phone':exercises.find(e=>e.station===v.station)?.id??'idle'
        }else{v.pose='idle';v.state='rest';v.until=now+2500+this.rnd()*3700}
      }else if(now>=v.until){
        if(v.state==='wait'){
          v.pose='snatch';v.state='train';v.until=now+b.liftMs
        }else if(v.state==='train'){
          if(v===this.lifter)this.lifter=undefined
          this.send(v)
        }else{
          const prefer=v.id==='phone'?'bench':v.id==='mirror'?'mirror':this.pick(all)
          // The phone scroller only sits where the room has a seat.
          const place=this.rnd()<.75?prefer:this.pick(v.id==='phone'?['bench','press','cable','extension']:all)
          this.send(v,this.busy(place)||place===protectedStation||v.id==='fan'?undefined:place)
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
export function inZone(p:Point){
  const z=object('zone')
  return p.x>=z.x-.5&&p.x<z.x+b.zoneWidth-.5&&p.y>=z.y-.5&&p.y<z.y+b.zoneHeight-.5
}
