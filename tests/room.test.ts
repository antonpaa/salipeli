import { expect, it } from 'vitest'
import data from '../game/art/room240/room240.json'
import { OX, OY, TW, TH, WORLD, stations, uses, project, depthFor } from '../game/floor'
import { spots, stance, seated, isRoomStation } from '../game/room'
import { exercises } from '../shared/scoring'

it('was baked with the world constants floor.ts owns',()=>{
  expect(data.meta).toMatchObject({OX,OY,KX:TW,KY:TH,world:[WORLD.width,WORLD.height]})
})
it('depth is the screen y of the ground point',()=>{
  for(const p of [{x:0,y:0},{x:12,y:7},{x:29,y:17}])expect(depthFor(p.x,p.y)).toBeCloseTo(project(p).y)
})
it('knows every station and NPC spot of the map',()=>{
  for(const s of [...stations,...uses])expect(isRoomStation(s.name),s.name).toBe(true)
  expect(spots.length).toBe(stations.length+uses.length)
})
it('has a stance for every exercise at each of its stations (except standing dumbbell work)',()=>{
  for(const s of stations)for(const e of exercises.filter(e=>e.station===s.kind&&s.kind!=='dumbbells'))
    expect(stance(e.id,s.name),`${e.id} @ ${s.name}`).toBeDefined()
})
it('seats the phone pose on every bench and never on a standing spot',()=>{
  for(const s of stations.filter(s=>s.kind==='bench'))expect(seated(s.name),s.name).toBe(true)
  for(const s of stations.filter(s=>['rack','platform','dumbbells'].includes(s.kind)))expect(seated(s.name),s.name).toBe(false)
})
