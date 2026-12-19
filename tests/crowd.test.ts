import { expect, it } from 'vitest'
import { Crowd, Fidget, spots, profiles, type Visitor } from '../game/crowd'
import { distance, spot, stations, uses, lanes, inHazard, passable, hazardTiles, key, kindOf } from '../game/floor'
import { mulberry32 } from '../shared/scoring'
import { seated } from '../game/room'

it('protects player stations and runs each platform lift with an internal warm-up before it starts',()=>{
  const crowd=new Crowd(mulberry32(8574),()=>{})
  let previous='idle', warnings=0, active=0
  const used=new Set<string>()
  for(let t=0;t<240000;t+=100){
    crowd.update(t,100,'rack-1')
    expect(crowd.busy('rack-1')).toBeUndefined()
    const claims=crowd.people.map(a=>a.station).filter(Boolean)
    expect(new Set(claims).size).toBe(claims.length)
    const phase=crowd.phase(t)
    if(phase==='warning'&&previous==='idle'){warnings++;used.add(crowd.lane)}
    if(phase==='active'&&previous!=='active'){
      expect(previous).toBe('warning');active++
      expect(distance(crowd.lifting!.pos,spot(crowd.lane))).toBe(0)
    }
    previous=phase
  }
  expect(active).toBeGreaterThanOrEqual(5)
  expect(active).toBeLessThanOrEqual(warnings)
  expect(used.size).toBeGreaterThan(1)
})
it('never picks the lane the player is using',()=>{
  const crowd=new Crowd(mulberry32(3),()=>{})
  for(let t=0;t<400000;t+=100){
    crowd.update(t,100,'platform-2')
    if(crowd.lifting)expect(crowd.lane).not.toBe('platform-2')
  }
})
it('keeps all stations and rest spots clear of the danger segments',()=>{
  for(const l of lanes){
    for(const station of stations)expect(inHazard(station,l.name),`${station.name} in ${l.name}`).toBe(false)
    for(const s of spots)expect(hazardTiles(l.name).has(key(s))).toBe(false)
  }
  for(const s of spots)expect(passable(s)).toBe(true)
})
it('counts at most three nearby, attentive viewers, never the phone sitter or the platform lifter',()=>{
  const crowd=new Crowd(mulberry32(1),()=>{})
  const at={x:16,y:9}
  // Only the five personalities stand here; the regulars are elsewhere.
  for(const v of crowd.people)Object.assign(v,{pos:{x:16,y:10},attention:0,pose:'idle'})
  for(const v of crowd.people.slice(5))v.pos={x:2,y:2}
  expect(crowd.viewers(at,0)).toHaveLength(3)
  crowd.people[0].attention=16000;crowd.people[1].attention=16000;crowd.people[2].pose='phone'
  expect(crowd.viewers(at,15999).map(v=>v.id)).toEqual(['mirror','pena'])
  expect(crowd.viewers(at,16000).map(v=>v.id)).toEqual(['lifter','fan','mirror'])
  crowd.people[4].pos={x:16+5,y:9}
  crowd.people[0].pos={x:16+4.9,y:9}
  expect(crowd.viewers(at,16000).map(v=>v.id)).toEqual(['lifter','fan','mirror'])
  // The NPC heading to the platform is busy lifting, not watching.
  for(const v of crowd.people)v.state='rest'
  crowd.update(10500,0,'')
  const lifter=crowd.lifting!
  expect(lifter).toBeDefined()
  expect(crowd.viewers(at,16000)).not.toContain(lifter)
})
it('seats the phone scroller and sends the mirror visitor to the mirror',()=>{
  const crowd=new Crowd(mulberry32(77),()=>{})
  const phone=crowd.people.find(v=>v.id==='phone')!, mirror=crowd.people.find(v=>v.id==='mirror')!
  const seats=new Set<string>(), mirrors=new Set<string>()
  for(let t=0;t<600000;t+=100){
    crowd.update(t,100,'')
    if(phone.state==='train'&&phone!==crowd.lifting)seats.add(phone.station)
    if(mirror.state==='train')mirrors.add(mirror.station)
  }
  // Only where the room art has a seat for the sitting phone pose.
  expect(seats.size).toBeGreaterThan(0)
  for(const s of seats)expect(seated(s),s).toBe(true)
  expect(mirrors.has('mirror')).toBe(true)
})

const run=(crowd:Crowd,from:number,to:number,protect='',each?:(t:number)=>void)=>{for(let t=from;t<to;t+=100){crowd.update(t,100,protect);each?.(t)}}
it('has ten or more visitors, each with a profile, and every role is data',()=>{
  const crowd=new Crowd(mulberry32(5),()=>{})
  expect(crowd.people.length).toBeGreaterThanOrEqual(10)
  expect(new Set(crowd.people.map(v=>v.id)).size).toBe(crowd.people.length)
  for(const v of crowd.people)expect(profiles[v.id].rest.length).toBeGreaterThan(0)
})
it('keeps every regular near its home equipment and plays matching idle poses',()=>{
  const crowd=new Crowd(mulberry32(21),()=>{})
  const seen=new Map<string,Set<string>>(), stations_=new Map<string,Set<string>>()
  run(crowd,0,900000,'',()=>{
    for(const v of crowd.people){
      if(!seen.has(v.id))seen.set(v.id,new Set());seen.get(v.id)!.add(v.pose)
      if(v.state==='train'&&v.station){if(!stations_.has(v.id))stations_.set(v.id,new Set());stations_.get(v.id)!.add(kindOf(v.station))}
    }
  })
  expect([...stations_.get('runner')!].filter(k=>['treadmill','elliptical','bike','rower'].includes(k)).length).toBeGreaterThan(1)
  expect([...stations_.get('calis')!].some(k=>['dip','pullup','wallbars','abbench','abcrunch','calf','hipthrust'].includes(k))).toBe(true)
  expect([...stations_.get('bro')!].some(k=>['flatbench','bench'].includes(k))).toBe(true)
  expect(seen.get('phone')!.has('scroll')).toBe(true)
  expect([...seen.get('stretch')!].some(p=>p.startsWith('stretch-'))).toBe(true)
  expect([...seen.get('mirror')!].some(p=>['pose-double','pose-lat','flex'].includes(p))).toBe(true)
  const all=new Set([...seen.values()].flatMap(s=>[...s]))
  for(const p of ['recover','drink','wipe','watch'])expect(all.has(p),p).toBe(true)
})
it('alternates speakers, faces the partners and releases both afterwards',()=>{
  const log:string[]=[]
  const crowd=new Crowd(mulberry32(9),(v:Visitor)=>{if(v.id==='lifter'||v.id==='fan')log.push(v.id)})
  for(const v of crowd.people)Object.assign(v,{state:'rest',until:1e12,path:[],station:'',pose:'idle',pos:{x:3+crowd.people.indexOf(v)*2.2,y:15}})
  ;(crowd as unknown as {nextTalk:number}).nextTalk=1e12
  const a=crowd.people[0],b=crowd.people[1]
  a.pos={x:12,y:9};b.pos={x:13,y:9}
  crowd.update(0,0,'');crowd.update(500,0,'')
  let t=500
  while(!a.mate&&t<20000){t+=100;crowd.update(t,100,'')}
  expect(a.mate).toBe(b)
  expect(a.pose).toBe('chat');expect(b.pose).toBe('chat')
  expect(a.left).not.toBe(b.left)
  const talk=log.length
  while(a.mate&&t<60000){t+=100;crowd.update(t,100,'')}
  expect(a.mate).toBeUndefined();expect(b.mate).toBeUndefined()
  const speakers=log.slice(talk)
  expect(new Set(speakers).size).toBe(2)
  expect(speakers[0]).not.toBe(speakers[1])
  expect(a.until).toBeLessThan(1e12)
})
it('keeps claims unique with eleven visitors and never gives them the protected station',()=>{
  for(const seed of [1,2,3]){
    const crowd=new Crowd(mulberry32(seed),()=>{})
    run(crowd,0,300000,'press-1',()=>{
      const claims=crowd.people.map(a=>a.station).filter(Boolean)
      expect(new Set(claims).size).toBe(claims.length)
      expect(crowd.busy('press-1')).toBeUndefined()
    })
  }
})
it('never stands on a machine spot or inside an active lane hazard, and walks around lit lanes',()=>{
  const crowd=new Crowd(mulberry32(33),()=>{})
  const anchors=new Set([...stations,...uses].filter(s=>!s.through).map(s=>key(s)))
  let active=0
  run(crowd,0,600000,'',t=>{
    const phase=crowd.phase(t)
    for(const v of crowd.people){
      if(v.state==='train'||v.state==='cool'||v.state==='walk'||v.station||v===crowd.lifting)continue
      expect(anchors.has(key({x:Math.round(v.pos.x),y:Math.round(v.pos.y)})),`${v.id} rests on a machine`).toBe(false)
    }
    if(phase==='active'){
      active++
      for(const v of crowd.people)if(v!==crowd.lifting)expect(inHazard({x:Math.round(v.pos.x),y:Math.round(v.pos.y)},crowd.lane)&&v.state!=='walk',`${v.id} waits in the lit lane`).toBe(false)
    }
  })
  expect(active).toBeGreaterThan(0)
})
it('walks the PT with the client and keeps them together',()=>{
  const crowd=new Crowd(mulberry32(12),()=>{})
  const pt=crowd.people.find(v=>v.id==='pt')!, client=crowd.people.find(v=>v.id==='client')!
  let near=0
  run(crowd,0,400000,'',t=>{
    if(t<30000)return
    if(client.state==='train'&&pt.state==='rest'&&distance(pt.pos,client.pos)<3.5)near++
  })
  expect(near).toBeGreaterThan(50)
  expect(pt.station).toBe('')
  expect(crowd.lifting).not.toBe(pt);expect(crowd.lifting).not.toBe(client)
})
it('is deterministic for a seed',()=>{
  const trace=(seed:number)=>{
    const crowd=new Crowd(mulberry32(seed),()=>{})
    run(crowd,0,120000)
    return crowd.people.map(v=>[v.id,v.pose,v.state,v.station,v.pos.x.toFixed(2),v.pos.y.toFixed(2)].join())
  }
  expect(trace(7)).toEqual(trace(7))
})
it('fidgets after four seconds of standing and stops on input',()=>{
  const f=new Fidget(mulberry32(3))
  for(let t=0;t<3900;t+=100)expect(f.update(t,true)).toBe('')
  f.update(4100,true)
  expect(f.pose).not.toBe('')
  f.stop(4200);expect(f.pose).toBe('')
  expect(f.update(4300,true)).toBe('')
  expect(f.update(8500,true)).not.toBe('')
  expect(f.update(8600,false)).toBe('')
})

const cardio=['treadmill','elliptical','bike','rower']
it('commits to one exercise for four sets with rests in between and keeps the station reserved',()=>{
  const crowd=new Crowd(mulberry32(4),()=>{})
  const current=new Map<string,{station:string;sets:number;rests:number}>()
  const done:{id:string;station:string;sets:number;rests:number}[]=[]
  run(crowd,0,900000,'',()=>{
    for(const v of crowd.people){
      if(v===crowd.lifting||v.id==='pt')continue
      if(v.state==='rest'&&v.station){
        // Resting between sets: still reserved and standing at the machine.
        expect(crowd.busy(v.station)).toBe(v)
        expect(distance(v.pos,spot(v.station))).toBeLessThan(.01)
      }
      const c=current.get(v.id)
      if(c&&c.station!==v.station){done.push({id:v.id,...c});current.delete(v.id)}
      if(v.station&&(v.state==='train'||v.state==='rest'||v.state==='cool')){
        const n=current.get(v.id)??{station:v.station,sets:0,rests:0}
        n.sets=Math.max(n.sets,v.sets+(v.state==='train'?1:0));if(v.state==='rest')n.rests=Math.max(n.rests,v.sets)
        current.set(v.id,n)
      }
    }
  })
  const normal=done.filter(b=>profiles[b.id as keyof typeof profiles].sets===undefined&&!['mirror'].includes(b.id)||b.id==='mirror')
  expect(normal.length).toBeGreaterThan(20)
  // Almost every block is the full four sets with three rests; only chat visits cut one short.
  expect(normal.filter(b=>b.sets===4&&b.rests===3).length/normal.length).toBeGreaterThan(.8)
  expect(normal.every(b=>b.sets<=4)).toBe(true)
  // Cardio regulars and the phone sitter stay on one machine for a long block.
  const long=done.filter(b=>b.id==='runner')
  expect(long.every(b=>b.sets===1)).toBe(true)
  expect(long.length).toBeLessThan(20)
  expect(done.some(b=>b.id==='runner'&&cardio.includes(kindOf(b.station)))).toBe(true)
})
it('walks far less than before: most of the time is spent at a station',()=>{
  for(const seed of [1,2,3]){
    const crowd=new Crowd(mulberry32(seed),()=>{})
    let walking=0,total=0
    run(crowd,0,300000,'',t=>{
      if(t<30000)return
      for(const v of crowd.people){if(v.id==='pt')continue;total++;if(v.state==='walk')walking++}
    })
    // The aimless version walked about 45 % of the time.
    expect(walking/total).toBeLessThan(.25)
  }
})
it('lets the PT stand by the client through the client\'s four sets',()=>{
  const crowd=new Crowd(mulberry32(15),()=>{})
  const pt=crowd.people.find(v=>v.id==='pt')!, client=crowd.people.find(v=>v.id==='client')!
  let trained=0,together=0
  run(crowd,0,500000,'',t=>{
    if(t<30000||!client.station||client.state==='walk')return
    trained++
    if(distance(pt.pos,client.pos)<3.5&&pt.state==='rest')together++
  })
  expect(trained).toBeGreaterThan(1000)
  expect(together/trained).toBeGreaterThan(.9)
})
it('lets the platform lifter snatch, clean and jerk or deadlift; only snatch and jerk are dangerous',()=>{
  const crowd=new Crowd(mulberry32(6),()=>{})
  const kinds=new Map<string,{dangerous:boolean;poses:Set<string>;avoid:boolean;exposed:boolean}>()
  run(crowd,0,1200000,'',t=>{
    const l=crowd.lifting
    if(!l||l.state!=='train')return
    const k=kinds.get(crowd.kind)??{dangerous:true,poses:new Set<string>(),avoid:false,exposed:false}
    kinds.set(crowd.kind,k)
    k.poses.add(l.pose);k.dangerous=crowd.dangerous
    if(crowd.avoid(t))k.avoid=true
    if(crowd.exposed(t))k.exposed=true
  })
  expect([...kinds.keys()].sort()).toEqual(['deadlift','jerk','snatch'])
  for(const [kind,k] of kinds){
    expect([...k.poses]).toEqual([kind])
    expect(k.dangerous).toBe(kind!=='deadlift')
    expect(k.avoid).toBe(kind!=='deadlift')
    expect(k.exposed).toBe(kind!=='deadlift')
  }
})
