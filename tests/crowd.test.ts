import { expect, it } from 'vitest'
import { Crowd, inZone } from '../game/crowd'
import { distance, object, stations } from '../game/floor'
import { mulberry32 } from '../shared/scoring'

it('protects player stations and telegraphs each platform lift before it starts',()=>{
  const crowd=new Crowd(mulberry32(8574),()=>{})
  let previous='idle', warnings=0, active=0
  for(let t=0;t<180000;t+=100){
    crowd.update(t,100,'rack')
    expect(crowd.busy('rack')).toBeUndefined()
    const claims=crowd.people.map(a=>a.station).filter(Boolean)
    expect(new Set(claims).size).toBe(claims.length)
    const phase=crowd.phase(t)
    if(phase==='warning'&&previous==='idle')warnings++
    if(phase==='active'&&previous!=='active'){
      expect(previous).toBe('warning');active++
      expect(distance(crowd.lifting!.pos,object('platform'))).toBe(0)
    }
    previous=phase
  }
  expect(active).toBeGreaterThanOrEqual(5)
  expect(active).toBeLessThanOrEqual(warnings)
})
it('keeps all stations clear of the temporary danger area',()=>{
  expect(inZone(object('zone'))).toBe(true)
  for(const station of stations)expect(inZone(station)).toBe(false)
})
it('counts at most three nearby, attentive viewers, never the phone sitter or the platform lifter',()=>{
  const crowd=new Crowd(mulberry32(1),()=>{})
  const at={x:6,y:7}
  for(const v of crowd.people)Object.assign(v,{pos:{x:6,y:8},attention:0,pose:'idle'})
  expect(crowd.viewers(at,0)).toHaveLength(3)
  crowd.people[0].attention=16000;crowd.people[1].attention=16000;crowd.people[2].pose='phone'
  expect(crowd.viewers(at,15999).map(v=>v.id)).toEqual(['mirror','pena'])
  expect(crowd.viewers(at,16000).map(v=>v.id)).toEqual(['lifter','fan','mirror'])
  crowd.people[4].pos={x:6+5,y:7}
  crowd.people[0].pos={x:6+4.9,y:7}
  expect(crowd.viewers(at,16000).map(v=>v.id)).toEqual(['lifter','fan','mirror'])
  // The NPC heading to the platform is busy lifting, not watching.
  crowd.update(10500,0,'')
  const lifter=crowd.lifting!
  expect(lifter).toBeDefined()
  expect(crowd.viewers(at,16000)).not.toContain(lifter)
})
