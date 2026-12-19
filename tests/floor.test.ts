import {expect,it} from 'vitest'
import {stations,route,move,project,tile,object,walkable} from '../game/floor'
import {exercises} from '../shared/scoring'

it('gives every exercise a reachable machine',()=>{
  for(const e of exercises)expect(stations.some(s=>s.name===e.station)).toBe(true)
  for(const a of [object('start'),...stations])for(const b of stations){
    const path=route(a,b), point={x:a.x,y:a.y}
    expect(path.every(walkable)).toBe(true)
    move(point,path,100)
    expect(point).toEqual(tile(project(b)))
  }
})
