import { describe, it, expect } from 'vitest'
import { poseRig, knee } from '../game/art/sprites/pose'
import { exercises } from '../shared/scoring'

// Check the midpoint at the loop boundary too: a snapped elbow there is visible every rep.
describe('athlete motion',()=>{
  for(const pose of ['walk','flex','idle',...exercises.map(e=>e.id)]){
    it(`keeps the ${pose} elbows and grips in phase`,()=>{
      for(const [id,bulk] of [['make',2],['tiina',1],['jonna',0]] as const){
        const key=(f:number)=>poseRig(id,pose,f,2,bulk)
        for(let f=0;f<4;f++){
          const a=key(f),mid=key(f+.5),b=key((f+1)%4)
          expect(mid.bar).toBe(a.bar)
          const start=a.arms.flat(2),end=b.arms.flat(2)
          expect(mid.arms.flat(2)).toEqual(start.map((x,i)=>(x+end[i])/2))
        }
      }
    })
  }
})

// Seated machines: contact points come from the rig, so pin them to the baked hardware.
describe('machine contact',()=>{
  const px=([x,y]:[number,number])=>[x*2.1,y*2.85]
  const length=(a:[number,number],b:[number,number])=>Math.hypot(px(a)[0]-px(b)[0],px(a)[1]-px(b)[1])
  it('folds a seated knee upwards with equal thigh and shin',()=>{
    const hip:[number,number]=[-3,28],foot:[number,number]=[4,24],k=knee(hip,foot)
    expect(length(hip,k)).toBeCloseTo(19.5,1);expect(length(k,foot)).toBeCloseTo(19.5,1)
    expect(k[1]).toBeLessThan(Math.min(hip[1],foot[1]))
  })
  it('keeps leg-press feet on the fixed footplate through the rep',()=>{
    for(let f=0;f<4;f+=.5){
      const [near]=poseRig('tiina','press',f,0,1).legs
      const [x,y]=px(near[1])
      // Baked sled face in rig pixels, given the measured press stance in game/stage.ts.
      expect(x).toBeGreaterThan(5);expect(x).toBeLessThan(28);expect(y).toBeGreaterThan(40);expect(y).toBeLessThan(72)
    }
  })
  it('anchors cable ends on the baked pulleys, not in mid-air',()=>{
    expect(poseRig('jonna','crunch',0,0,0).cable).toEqual([8.6,0])
    expect(poseRig('jonna','row',0,0,0).cable).toEqual([20.3,29])
  })
})
