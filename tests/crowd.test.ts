import { expect, it } from 'vitest'
import { Crowd, spots } from '../game/crowd'
import { distance, spot, stations, lanes, inHazard, passable, hazardTiles, key } from '../game/floor'
import { mulberry32 } from '../shared/scoring'
import { seated } from '../game/room'

it('protects player stations and telegraphs each platform lift before it starts',()=>{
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
  for(const v of crowd.people)Object.assign(v,{pos:{x:16,y:10},attention:0,pose:'idle'})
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
