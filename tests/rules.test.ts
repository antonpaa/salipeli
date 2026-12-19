import { expect, it } from 'vitest'
import b from '../shared/balance.json'
import { characters } from '../shared/types'
import { exercises, maxKg } from '../shared/scoring'

// game/gym.ts and game/hud.ts decide whether viewers are at stake with kg >= showLoad × Wmax;
// replay() scores show/embarrassment with kg / Wmax >= showLoad. They must agree on every
// selectable weight, or the crowd would cheer for points that never arrive.
it('agrees with replay on the show-off threshold for every selectable weight',()=>{
  for(const c of characters)for(const e of exercises){
    const m=maxKg(c,e)
    for(let kg=b.kgStep;kg<=b.maxLoad*m;kg+=b.kgStep)expect(kg>=m*b.showLoad).toBe(kg/m>=b.showLoad)
  }
})
