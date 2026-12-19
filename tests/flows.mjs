// Gameplay regression flows on the real production build with controlled time and randomness.
// Usage: BASE_URL=http://localhost:4175 node tests/flows.mjs [flow names…]
// Control lives only in this file: a fixed crypto seed (the workout seeds mulberry32 from it),
// Playwright's fake clock, and a handle on the running Phaser scene captured through the
// Phaser global during init. The game ships no debug hooks.
import { chromium } from 'playwright-core'
import { build } from 'esbuild'
import assert from 'node:assert/strict'

// Independent copy of the shared rules for comparing visible results with replay().
const bundled=await build({entryPoints:[new URL('../shared/scoring.ts',import.meta.url).pathname],bundle:true,format:'esm',write:false,logLevel:'silent'})
const scoring=await import('data:text/javascript;base64,'+Buffer.from(bundled.outputFiles[0].text).toString('base64'))
const {replay,maxKg,exercises}=scoring
const b=(await import('../shared/balance.json',{with:{type:'json'}})).default
const chars=(await import('data:text/javascript;base64,'+Buffer.from((await build({entryPoints:[new URL('../shared/types.ts',import.meta.url).pathname],bundle:true,format:'esm',write:false,logLevel:'silent'})).outputFiles[0].text).toString('base64'))).characters
const character=id=>chars.find(c=>c.id===id)
const fiNumber=n=>n.toLocaleString('fi-FI',{maximumFractionDigits:2})
const plain=s=>s.replace(/[\u2212]/g,'-').replace(/[\s\u00a0\u202f]/g,'')

const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome'})
const BASE=process.env.BASE_URL||'http://localhost:4175/'

async function open(){
  const page=await browser.newPage({viewport:{width:960,height:540},hasTouch:true})
  page.setDefaultTimeout(9000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e))
  await page.clock.install({time:0})
  await page.addInitScript(()=>{
    crypto.getRandomValues=a=>{a.fill(12345);return a}
    // Net click listeners on canvases, to catch leaks across replays.
    window.__clicks=0
    const add=HTMLCanvasElement.prototype.addEventListener,remove=HTMLCanvasElement.prototype.removeEventListener
    HTMLCanvasElement.prototype.addEventListener=function(t,f,o){if(t==='click')window.__clicks++;return add.call(this,t,f,o)}
    HTMLCanvasElement.prototype.removeEventListener=function(t,f,o){if(t==='click')window.__clicks--;return remove.call(this,t,f,o)}
    let P
    Object.defineProperty(window,'Phaser',{configurable:true,get(){return P},set(v){
      P=v
      const init=v.Scenes.Systems.prototype.init
      v.Scenes.Systems.prototype.init=function(game){
        if(this.settings.key==='Gym')window.__gym=this.scene
        return init.call(this,game)
      }
    }})
  })
  await page.goto(BASE)
  await page.clock.runFor(300)
  await page.locator('.fighter canvas').first().waitFor()
  const t={page,errors}
  t.adv=async ms=>{while(ms>0){const s=Math.min(ms,1000);await page.clock.runFor(s);ms-=s}}
  t.g=(fn,arg)=>page.evaluate(`(${fn})(window.__gym,${JSON.stringify(arg)})`)
  t.until=async(fn,max=30000,arg)=>{
    for(let waited=0;waited<=max;waited+=50){if(await t.g(fn,arg))return waited;await page.clock.runFor(50)}
    throw Error(`Timed out: ${fn}`)
  }
  t.S=()=>t.g(g=>({elapsed:g.elapsed,state:g.state,log:g.log,path:g.path.length,target:g.target,place:g.place,frozen:g.frozen,collapsed:g.collapsed,active:!!g.active,plate:!!g.plate,pos:{x:g.pos.x,y:g.pos.y},panel:g.panel.open,finished:g.finished}))
  t.tap=sel=>page.locator(sel).tap()
  t.start=async(id,nick='Testi')=>{
    await page.locator(`.fighter.${id}`).tap()
    await page.locator('input').fill(nick)
    await page.locator('button[type=submit]').tap()
    for(let i=0;i<100&&!await page.locator('.labels [data-value=rack]').count();i++)await page.clock.runFor(50)
    await page.locator('.labels [data-value=rack]').waitFor()
    await t.g(g=>{
      window.__said=[];window.__pops=[];window.__done=[];window.__fatigue=[]
      const say=g.art.say.bind(g.art),pop=g.art.pop.bind(g.art),person=g.art.person.bind(g.art),complete=g.complete
      g.art.say=(id,pos,msg,...r)=>{window.__said.push({id,msg,at:g.elapsed});return say(id,pos,msg,...r)}
      g.art.pop=(pos,d)=>{window.__pops.push({d,at:g.elapsed});return pop(pos,d)}
      g.art.person=(id,pos,pose,f,l,st,now,fatigue,...r)=>{if(id===g.c.id)window.__fatigue.push(fatigue);return person(id,pos,pose,f,l,st,now,fatigue,...r)}
      g.complete=(r,log,d)=>{window.__done.push({r,log:[...log],d});return complete(r,log,d)}
    })
  }
  // Freeze every visitor away from the action; optionally keep some at given tiles as viewers.
  t.quiet=(viewers=[])=>t.g((g,viewers)=>{
    g.crowd.due=1e12;g.crowd.nextTalk=1e12
    const far=[{x:0,y:12},{x:1,y:12},{x:12,y:0},{x:12,y:1},{x:12,y:12}]
    g.crowd.people.forEach((v,i)=>{
      const spot=viewers[i]
      Object.assign(v,{path:[],state:'rest',until:1e12,station:'',pose:'idle',attention:spot?0:1e12,pos:{...(spot??far[i])}})
    })
  },viewers)
  t.outcome=ok=>t.g((g,ok)=>{g.rnd=()=>ok?0.99999:0},ok)
  t.station=async name=>{
    await t.tap(`.labels [data-value=${name}]`)
    await t.until(g=>g.panel.open,20000)
  }
  t.screen=async p=>{
    const r=await page.locator('#world canvas').boundingBox()
    const s={x:480+(p.x-p.y)*37.46261,y:86.86368+(p.x+p.y)*17.52461}
    return {x:r.x+s.x*r.width/960,y:r.y+s.y*r.height/540}
  }
  t.floor=async p=>{const s=await t.screen(p);await page.mouse.click(s.x,s.y)}
  t.set=async({move,preset,reps,kg})=>{
    if(move)await t.tap(`[data-do=exercise][data-value=${move}]`)
    if(preset)await t.tap(`[data-do=preset][data-value="${preset}"]`)
    if(kg!==undefined)for(let i=0;i<200;i++){
      const now=await t.g(g=>g.panel.kg);if(now===kg)break
      await t.tap(`[data-do=kg][data-value="${now<kg?1:-1}"]`)
    }
    if(reps)for(let i=0;i<20;i++){
      const now=Number(await page.locator('#reps').innerText());if(now===reps)break
      await t.tap(`[data-do=reps][data-value="${now<reps?1:-1}"]`)
    }
  }
  t.lift=async opts=>{
    await t.set(opts)
    await t.tap('[data-do=lift]')
    await t.until(g=>!g.active,20000)
  }
  t.events=()=>page.evaluate(()=>({said:window.__said,pops:window.__pops,done:window.__done}))
  t.result=async()=>{
    await page.locator('.recap').waitFor()
    const rows=await page.locator('.breakdown div').allInnerTexts()
    return {rows,heading:await page.locator('h1.finish').innerText()}
  }
  // Proof screenshots only when asked (SHOTS=1); never touches the signed-off captures.
  t.shot=async name=>{if(process.env.SHOTS)await page.screenshot({path:`captures/b-${name}.png`})}
  t.close=async()=>{if(errors.length)throw errors[0];await page.close()}
  return t
}

// Visible breakdown must equal replay(character, log, duration) from shared/scoring.ts.
async function checkBreakdown(t,id){
  const {rows}=await t.result()
  const done=(await t.events()).done
  assert.equal(done.length,1,'complete() exactly once')
  const {r,log,d}=done[0]
  const expected=replay(character(id),log,d)
  assert.deepEqual({...r,boost:0,expires:0},{...expected,boost:0,expires:0},'result state equals replay')
  const values=rows.map(row=>plain(row.split('\n').pop()))
  assert.equal(values[0],plain(fiNumber(expected.points)),'sets')
  assert.equal(values[1],plain('× '+fiNumber(expected.multiplier)),'multiplier')
  assert.equal(values[2],plain(fiNumber(expected.show)),'show')
  assert.equal(values[3],plain(fiNumber(-Math.abs(expected.fines)||0)),'fines')
  assert.equal(values[4],plain(fiNumber(expected.score)),'total')
  // Every scoring event pops exactly once, and the pops add up to the total.
  const {pops}=await t.events()
  assert.equal(pops.length,log.filter(a=>['lift','cross','plate'].includes(a.kind)).length,'one pop per scoring event')
  assert.equal(pops.reduce((sum,p)=>sum+p.d,0),expected.score,'pops sum to the total')
  return {expected,log}
}

const flows={
  async busyAndRoutes(){
    const t=await open();await t.start('jonna')
    // The phone visitor starts on the bench: denied, with a reserved label and the busy line.
    assert.equal(await t.page.locator('.labels [data-value=bench]').getAttribute('class'),'reserved')
    await t.tap('.labels [data-value=bench]')
    let s=await t.S()
    assert.equal(s.path,0);assert.equal(s.target,'')
    let ev=await t.events()
    assert.deepEqual(ev.said.map(e=>[e.id,e.msg]),[['phone','Hetki vielä!']])
    await t.quiet()
    // Change route mid-walk.
    await t.tap('.labels [data-value=rack]');await t.adv(300)
    assert.equal((await t.S()).target,'rack')
    await t.tap('.labels [data-value=extension]');await t.adv(200)
    assert.equal((await t.S()).target,'extension')
    await t.until(g=>g.panel.open)
    s=await t.S();assert.equal(s.place,'extension');assert.deepEqual(s.pos,{x:10,y:6})
    // Tap the floor: the open deck closes first, the next tap walks.
    await t.floor({x:7,y:4});s=await t.S();assert.equal(s.panel,'');assert.equal(s.path,0)
    await t.tap('.labels [data-value=press]');await t.adv(400)
    s=await t.S();assert(s.path>0)
    // Tap the same target again: stop on the spot, no deck, a single stop line.
    await t.tap('.labels [data-value=press]')
    s=await t.S();assert.equal(s.path,0);assert.equal(s.target,'')
    const stopAt=s.pos;await t.adv(1500)
    s=await t.S();assert.deepEqual(s.pos,stopAt);assert.equal(s.panel,'')
    ev=await t.events();assert.equal(ev.said.filter(e=>e.msg==='Seis!').length,1)
    // A floor target works too, and the same tile stops.
    await t.floor({x:8,y:10});await t.adv(100);assert((await t.S()).path>0)
    await t.floor({x:8,y:10});assert.equal((await t.S()).path,0)
    assert.equal((await t.S()).log.length,0)
    await t.close()
  },

  async lockedMoves(){
    const t=await open()
    for(const c of chars){
      if(c!==chars[0]){await t.tap('[data-do=pause]');await t.tap('[data-do=finish]');await t.tap('[data-do=again]')}
      await t.start(c.id);await t.quiet()
      for(const station of ['rack','bench','platform','press','dumbbells','cable','extension']){
        await t.station(station)
        const moves=exercises.filter(e=>e.station===station)
        const open=moves.filter(e=>c.L>=e.mobility)
        for(const e of moves){
          const btn=t.page.locator(`[data-do=exercise][data-value=${e.id}]`)
          assert.equal(await btn.isDisabled(),c.L<e.mobility,`${c.id} ${e.id} lock`)
          if(c.L<e.mobility)assert((await btn.innerText()).includes(`Liikkuvuus ei riitä (${e.mobility})`))
        }
        const pressed=await t.page.locator('[data-do=exercise][aria-pressed=true]').getAttribute('data-value')
        assert.equal(pressed,(open[0]??moves[0]).id,`${c.id} default at ${station}`)
        assert.equal(await t.page.locator('[data-do=lift]').isDisabled(),!open.length,`${c.id} lift at ${station}`)
        if(!open.length)assert.equal(await t.page.locator('#risk').innerText(),'Liikkuvuus ei riitä')
        await t.tap('[data-do=dismiss]')
      }
      assert.equal((await t.S()).log.length,0)
    }
    await t.close()
  },

  async movesAndPresets(){
    const t=await open();await t.start('jonna');await t.quiet()
    const c=character('jonna'),[curl,raise]=['curl','raise'].map(id=>exercises.find(e=>e.id===id))
    const max=e=>Math.floor(b.maxLoad*maxKg(c,e)/b.kgStep)*b.kgStep
    const preset=(e,n)=>{const s=maxKg(c,e)*n/100/b.kgStep;return Math.min(max(e),Math.max(1,n>=90?Math.ceil(s):Math.floor(s))*b.kgStep)}
    const kg=()=>t.g(g=>g.panel.kg), reps=async()=>Number(await t.page.locator('#reps').innerText())
    await t.station('dumbbells')
    assert.equal(await kg(),preset(curl,75));assert.equal(await reps(),8)
    assert.equal(await t.page.locator('[data-do=preset][data-value="75"]').getAttribute('aria-pressed'),'true')
    for(const n of [50,90,100,75]){await t.set({preset:n});assert.equal(await kg(),preset(curl,n),`preset ${n}`)}
    await t.set({preset:90,reps:11})
    // Bounds disable their buttons.
    await t.set({kg:max(curl)});assert(await t.page.locator('[data-do=kg][data-value="1"]').isDisabled())
    await t.set({kg:b.kgStep});assert(await t.page.locator('[data-do=kg][data-value="-1"]').isDisabled())
    await t.set({preset:90})
    await t.set({reps:15});assert(await t.page.locator('[data-do=reps][data-value="1"]').isDisabled())
    await t.set({reps:1});assert(await t.page.locator('[data-do=reps][data-value="-1"]').isDisabled())
    await t.set({reps:11})
    await t.set({move:'raise'})
    assert.equal(await kg(),preset(raise,75));assert.equal(await reps(),8)
    await t.set({kg:preset(raise,75)+b.kgStep,reps:5})
    await t.set({move:'curl'})
    assert.equal(await kg(),preset(curl,90));assert.equal(await reps(),11)
    // Memory survives closing the deck and walking away.
    await t.tap('[data-do=dismiss]');await t.station('extension');await t.tap('[data-do=dismiss]')
    await t.station('dumbbells')
    assert.equal(await kg(),preset(curl,90));assert.equal(await reps(),11)
    await t.set({move:'raise'});assert.equal(await kg(),preset(raise,75)+b.kgStep);assert.equal(await reps(),5)
    await t.outcome(true);await t.lift({move:'curl'})
    const lift=(await t.S()).log.at(-1)
    assert.deepEqual([lift.exercise,lift.kg,lift.reps],['curl',preset(curl,90),11])
    await t.close()
  },

  async crossing(){
    const t=await open();await t.start('jonna')
    // A failed set first, so the final total is negative.
    await t.outcome(false);await t.station('extension');await t.lift({preset:50,reps:2})
    await t.until(g=>!g.plate)
    await t.floor({x:5,y:5})
    await t.until(g=>!g.path.length)
    await t.until(g=>g.crowd.phase(g.elapsed)==='warning',40000)
    const before=(await t.S()).state.score
    // Warning: no fine for standing in the zone.
    await t.until(g=>g.crowd.phase(g.elapsed)==='active',3000)
    let s=await t.S()
    let crosses=s.log.filter(a=>a.kind==='cross')
    assert.equal(crosses.length,1,'one fine at the start of the active lift')
    assert(crosses[0].at>=s.elapsed-60,'fined on the first active frame')
    assert.equal(s.state.score,before-100)
    assert.equal(s.frozen,crosses[0].at+b.freezeMs)
    const first=crosses[0].at, pos=s.pos
    await t.adv(200);await t.shot('crossing-fine')
    // Frozen: taps on floor and labels are ignored, roar disabled.
    assert(await t.page.locator('#roar').isDisabled())
    await t.floor({x:8,y:10});await t.tap('.labels [data-value=cable]')
    await t.adv(1500);s=await t.S()
    assert.equal(s.path,0);assert.deepEqual(s.pos,pos)
    await t.until((g,first)=>g.elapsed>=first+2000,1000,first)
    assert(!await t.page.locator('#roar').isDisabled())
    // Still in the zone: next fine only after the 3 s cooldown.
    await t.until((g,first)=>g.log.filter(a=>a.kind==='cross').length===2,2000,first)
    s=await t.S();crosses=s.log.filter(a=>a.kind==='cross')
    assert(crosses[1].at-first>=b.cooldownMs&&crosses[1].at-first<b.cooldownMs+60,'cooldown 3 s')
    await t.until(g=>!g.frozen,2500)
    await t.floor({x:6,y:9})
    await t.until(g=>g.crowd.phase(g.elapsed)==='idle',8000)
    s=await t.S();assert.equal(s.log.filter(a=>a.kind==='cross').length,2)
    // Next lift: enter during the warning and leave before it starts. No fine.
    await t.until(g=>!g.path.length)
    await t.floor({x:5,y:5});await t.until(g=>!g.path.length)
    await t.until(g=>g.crowd.phase(g.elapsed)==='warning',60000)
    await t.floor({x:6,y:9})
    await t.until(g=>g.crowd.phase(g.elapsed)==='idle',10000)
    s=await t.S();assert.equal(s.log.filter(a=>a.kind==='cross').length,2,'no fine for the warning')
    const ev=await t.events()
    assert.equal(ev.pops.filter(p=>p.d===-100).length,2)
    assert.equal(ev.said.filter(e=>e.msg==='ÄLÄ KULJE EDESTÄ!').length,2)
    await t.until(g=>!g.path.length)
    await t.tap('[data-do=pause]');await t.tap('[data-do=finish]')
    const {expected}=await checkBreakdown(t,'jonna')
    await t.shot('negative-result')
    assert(expected.score<0,'negative total');assert.equal(expected.fines%100,0)
    assert.match(await t.page.locator('.ranking').innerText(),/Sija/)
    await t.close()
  },

  async audience(){
    const t=await open();await t.start('tuula')
    const near=[{x:3,y:7},{x:4,y:6},{x:3,y:8},{x:4,y:7},{x:4,y:8}]
    await t.quiet(near.slice(0,4))
    await t.outcome(true);await t.station('rack')
    await t.set({preset:90,reps:3})
    assert.match(await t.page.locator('#watchers').innerText(),/Katsojat 3 \+150/)
    await t.lift({})
    await t.adv(150);await t.shot('audience-cheer')
    let s=await t.S(),lift=s.log.at(-1)
    assert.equal(lift.viewers,3,'capped at three');assert.equal(s.state.show,150)
    let ev=await t.events()
    assert.equal(ev.said.filter(e=>['VAU!','Mikä peto!','Huhhuh!'].includes(e.msg)).length,3)
    // Attention delay: the three who watched do not count for 16 s; the fourth was not counted.
    await t.station('rack')
    assert.match(await t.page.locator('#watchers').innerText(),/Katsojat 1 \+50/)
    await t.lift({preset:90,reps:3})
    s=await t.S();assert.equal(s.log.at(-1).viewers,1);assert.equal(s.state.show,200)
    // Below 90 %: viewers watch but nothing is at stake.
    await t.adv(16500);await t.station('rack')
    await t.lift({preset:75,reps:3})
    s=await t.S();assert.equal(s.log.at(-1).viewers,0);assert.equal(s.state.show,200)
    // Failure in front of the crowd: embarrassment.
    await t.station('rack');await t.outcome(false)
    await t.lift({preset:100,reps:2})
    s=await t.S();assert.equal(s.log.at(-1).viewers,3);assert.equal(s.state.show,200-75)
    ev=await t.events()
    assert.equal(ev.said.filter(e=>['Hähää!','Oho...','Ai että!'].includes(e.msg)).length,3)
    await t.until(g=>!g.plate)
    await t.tap('[data-do=pause]');await t.tap('[data-do=finish]')
    await checkBreakdown(t,'tuula')
    await t.close()
  },

  async plate(){
    const t=await open();await t.start('jonna');await t.quiet()
    await t.station('extension');await t.outcome(false)
    // Miss: nobody near the rolling plate.
    await t.lift({preset:50,reps:2})
    let s=await t.S();assert(s.plate,'failed set drops a plate');assert(await t.page.locator('#roar').isDisabled())
    await t.until(g=>!g.plate,2000)
    s=await t.S();assert.deepEqual(s.log.map(a=>a.kind),['lift'])
    assert(!await t.page.locator('#roar').isDisabled())
    // Hit: a visitor stands on the path at t=0.4.
    await t.g(g=>{
      const o={x:480+(g.pos.x-g.pos.y)*37.46261,y:86.86368+(g.pos.x+g.pos.y)*17.52461},dir=o.x>480?-1:1,tt=.4
      const dx=o.x+tt*215*dir,dy=o.y+tt*44-12-Math.abs(Math.cos(tt*9))*16*(1-tt)+14
      const d=(dx-480)/37.46261,sum=(dy-86.86368)/17.52461
      g.crowd.people[1].pos={x:(sum+d)/2,y:(sum-d)/2}
    })
    await t.station('extension');await t.lift({preset:50,reps:2})
    await t.until(g=>!g.plate,2000)
    s=await t.S();assert.deepEqual(s.log.map(a=>a.kind),['lift','lift','plate'])
    let ev=await t.events()
    assert.equal(ev.said.filter(e=>e.msg==='HEI!').length,1);assert.equal(ev.pops.filter(p=>p.d===-25).length,1)
    // Success with the same visitor in place: no plate, no fine.
    await t.station('extension');await t.outcome(true);await t.lift({preset:50,reps:2})
    s=await t.S();assert(!s.plate);await t.adv(1500)
    s=await t.S();assert.deepEqual(s.log.map(a=>a.kind),['lift','lift','plate','lift'])
    await t.tap('[data-do=pause]');await t.tap('[data-do=finish]')
    const {expected}=await checkBreakdown(t,'jonna');assert.equal(expected.fines,25)
    await t.close()
  },

  async roarAndShake(){
    const t=await open();await t.start('tuula');await t.quiet()
    const boost=()=>t.g(g=>g.state.boost)
    await t.tap('#roar');let s=await t.S()
    assert.equal(s.state.boost,1);assert.equal(s.state.energy,b.maxEnergy-b.roarCost)
    assert.match(await t.page.locator('#roar').getAttribute('class'),/boost/)
    await t.adv(10000);await t.tap('#roar')
    s=await t.S();assert.equal(s.state.boost,.5);assert.equal(s.state.energy,b.maxEnergy-2*b.roarCost)
    assert.equal(await t.page.locator('#combo').innerText(),'Ääni käheänä!')
    await t.adv(61000);assert.equal(await boost(),0)
    assert.doesNotMatch(await t.page.locator('#roar').getAttribute('class')??'',/boost/)
    // More than 180 s after the previous roar: full benefit again.
    const last=s.log.at(-1).at
    await t.until((g,last)=>g.elapsed>last+180000,130000,last)
    await t.tap('#roar');assert.equal(await boost(),1)
    // The next set uses and clears the boost; roar is locked while lifting.
    await t.station('rack');await t.outcome(true)
    await t.tap('[data-do=lift]');assert(await t.page.locator('#roar').isDisabled())
    await t.until(g=>!g.active)
    assert.equal(await boost(),0)
    // One shake only.
    await t.station('bar')
    const e0=(await t.S()).state.energy
    await t.tap('[data-do=shake]')
    s=await t.S();assert.equal(s.state.energy,Math.min(b.maxEnergy,e0+b.shake));assert.equal(s.panel,'')
    await t.station('bar')
    assert(await t.page.locator('[data-do=shake]').isDisabled())
    assert.match(await t.page.locator('.panel.bar').innerText(),/Shaket loppu!/)
    await t.page.locator('[data-do=shake]').dispatchEvent('click')
    s=await t.S();assert.equal(s.log.filter(a=>a.kind==='shake').length,1)
    const ev=await t.events()
    assert.equal(ev.said.filter(e=>e.msg==='Palautusjuoma!').length,1)
    assert.deepEqual(ev.said.filter(e=>/^(RÄ|NYT)/.test(e.msg)).map(e=>e.msg),['RÄH!','RÄÄÄÄH!!','NYT RÄHÄHTÄÄ!!!'])
    await t.tap('[data-do=dismiss]')
    await t.tap('[data-do=pause]');await t.tap('[data-do=finish]')
    await checkBreakdown(t,'tuula')
    await t.close()
  },

  async exhaustion(){
    const t=await open();await t.start('make');await t.quiet()
    await t.outcome(true)
    const dims=[]
    for(let i=0;i<40;i++){
      const s=await t.S();if(s.collapsed)break
      await t.station('bench');await t.lift({preset:100,reps:15,kg:Math.floor(b.maxLoad*maxKg(character('make'),exercises[1])/b.kgStep)*b.kgStep})
      dims.push(await t.page.locator('.vignette').evaluate(el=>el.classList.contains('dim')))
    }
    let s=await t.S()
    assert(s.collapsed,'collapsed');assert.equal(s.state.energy,0)
    const fat=await t.page.evaluate(()=>window.__fatigue)
    assert.deepEqual([...new Set(fat)],[0,1,2,3],'all fatigue states in order')
    // Dims once below 15 % of max energy and stays dim until the collapse.
    const first=dims.indexOf(true)
    assert(first>0&&dims.slice(first).every(Boolean),'dim only when nearly spent')
    // Collapsed: nothing works, nothing scores.
    assert(await t.page.locator('#roar').isDisabled())
    await t.tap('.labels [data-value=rack]').catch(()=>{})
    assert.equal((await t.S()).path,0)
    await t.until(g=>g.finished,2500)
    const r=await t.result();await t.shot('exhausted-result');assert.equal(r.heading.toLowerCase(),'sali suljettu!')
    await t.adv(10000)
    const ev=await t.events();assert.equal(ev.done.length,1)
    const log=ev.done[0].log;assert.equal(log.at(-1).kind,'lift')
    assert.equal(replay(character('make'),log.slice(0,-1),log.at(-1).at).energy>0,true)
    await t.page.locator('.ranking b').first().waitFor()
    const board=JSON.parse(await t.page.evaluate(()=>localStorage.getItem('salipeli.bests.2')))
    assert.equal(board.length,1)
    await checkBreakdown(t,'make')
    await t.close()
  },

  async exhaustInZone(){
    // Collapse in the danger zone during the warning: the active lift must not fine a spent player.
    const t=await open();await t.start('make');await t.quiet();await t.outcome(true)
    const kg=Math.floor(b.maxLoad*maxKg(character('make'),exercises[1])/b.kgStep)*b.kgStep
    // Heavy sets, then one trimmed set, so that two roars exhaust the player.
    const perRep=exercises[1].c*(b.energyBase+kg/maxKg(character('make'),exercises[1]))
    while((await t.S()).state.energy>10+15*perRep){await t.station('bench');await t.lift({kg,reps:15})}
    const left=(await t.S()).state.energy
    if(left>10){await t.station('bench');await t.lift({kg,reps:Math.max(1,Math.ceil((left-10)/perRep))})}
    const e=(await t.S()).state.energy
    assert(e>5&&e<=10,`energy ${e} before the roars`)
    await t.floor({x:5,y:5});await t.until(g=>!g.path.length)
    await t.tap('#roar')
    await t.g(g=>{g.crowd.due=g.elapsed})
    await t.until(g=>g.crowd.phase(g.elapsed)==='warning',30000)
    await t.tap('#roar')
    let s=await t.S();assert(s.collapsed);assert.equal(s.state.energy,0)
    await t.adv(2500)
    const ev=await t.events();assert.equal(ev.done.length,1)
    assert(!ev.done[0].log.some(a=>a.kind==='cross'))
    await checkBreakdown(t,'make')
    await t.close()
  },

  async pauseMidSet(){
    const t=await open();await t.start('tuula');await t.quiet();await t.outcome(true)
    await t.station('rack');await t.set({preset:50,reps:8});await t.tap('[data-do=lift]')
    await t.until(g=>g.elapsed-g.active.lift.at>=1200)
    const cue=await t.page.locator('#cue').innerText()
    assert.match(cue,/3 \/ 8/)
    await t.tap('[data-do=pause]')
    const s0=await t.S()
    assert(await t.page.locator('[data-do=finish]').isDisabled(),'cannot finish mid-set')
    await t.adv(10000)
    let s=await t.S();assert.equal(s.elapsed,s0.elapsed);assert(s.active)
    assert.equal(await t.page.locator('#cue').innerText(),cue)
    await t.tap('.pauseActions [data-do=close]')
    await t.until(g=>!g.active,5000)
    s=await t.S()
    const lift=s.log.at(-1)
    assert(s.elapsed-lift.at>=8*b.repMs&&s.elapsed-lift.at<8*b.repMs+60,'set lasted 4 s of active time')
    // Walking stops while paused too.
    await t.tap('.labels [data-value=extension]');await t.adv(300)
    const p=(await t.S()).pos
    await t.page.keyboard.press('Escape');await t.adv(3000)
    assert.deepEqual((await t.S()).pos,p)
    await t.page.keyboard.press('Escape');await t.until(g=>g.panel.open)
    await t.close()
  },

  async replays(){
    const t=await open()
    const ids=['tuula','tiina','make','kalle']
    for(const [i,id] of ids.entries()){
      await t.start(id,'Kierros')
      await t.quiet()
      assert.equal(await t.page.evaluate(()=>window.__clicks),1,'one canvas click listener')
      assert.equal(await t.page.evaluate(()=>[...document.querySelector('#ui').classList].join()),'')
      assert.equal(await t.g(g=>g.game.scene.scenes.length),1,'one gym scene')
      assert(!await t.page.locator('#roar').isDisabled(),'roar enabled after replay')
      // A visible label reacts after replay.
      const name=id==='make'?'press':'extension'
      await t.station(name)
      assert.match(await t.page.locator('#ui').getAttribute('class'),/choosing/)
      if(i===1){
        await t.outcome(true);await t.lift({preset:50,reps:2})
        await t.station(name)
      }
      // Finish with the deck open.
      await t.tap('[data-do=pause]');await t.tap('[data-do=finish]')
      await t.result()
      const ranking=await t.page.locator('.ranking').innerText()
      if(i===1)await t.page.locator('.ranking b').first().waitFor()
      else assert.equal(ranking,'Et ole vielä tehnyt sarjaa.')
      await t.adv(3000)
      assert.equal((await t.events()).done.length,1)
      await t.tap('[data-do=again]')
    }
    const board=JSON.parse(await t.page.evaluate(()=>localStorage.getItem('salipeli.bests.2')))
    assert.equal(board.length,1,'one ranked entry, no double record')
    await t.close()
  },

  async coverage(){
    const t=await open();await t.start('jonna');await t.quiet();await t.outcome(true)
    const marks=()=>t.page.locator('.coverage span b').allInnerTexts()
    await t.station('platform');await t.lift({move:'snatch',preset:50,reps:2})
    assert.deepEqual(await marks(),['½','○','½','○'])
    for(const [station,move,reps] of [['rack','squat',15],['bench','bench',8],['cable','row',8],['cable','crunch',8]]){
      await t.station(station);await t.lift({move,preset:75,reps})
    }
    assert.deepEqual(await marks(),['✓','✓','✓','✓'])
    const s=await t.S();assert(s.state.unbalanced);assert.equal(s.state.multiplier,1.85)
    assert.equal(await t.page.locator('.coverage strong').innerText(),'×1,85')
    await t.tap('[data-do=pause]');await t.tap('[data-do=finish]')
    await checkBreakdown(t,'jonna')
    assert.match((await t.result()).rows[1],/Yksipuolisuus/)
    await t.close()
  },

  async resultActions(){
    // Package D requests in main.ts: NFC nicknames, share before the card is ready, single completion.
    const t=await open()
    await t.page.evaluate(()=>{navigator.canShare=()=>true;navigator.share=async({files})=>{window.__shared=(window.__shared??0)+files.length}})
    await t.start('kalle','Ka\u0308lle')
    assert.equal(await t.page.evaluate(()=>localStorage.getItem('salipeli.nick')),'Källe')
    await t.quiet();await t.outcome(true);await t.station('extension');await t.lift({preset:50,reps:1})
    await t.tap('[data-do=pause]');await t.tap('[data-do=finish]')
    await t.result();await t.tap('[data-do=share]')
    for(let i=0;i<100&&!await t.page.evaluate(()=>window.__shared);i++)await t.adv(50)
    assert.equal(await t.page.evaluate(()=>window.__shared),1)
    await t.g(g=>g.finish());await t.adv(500)
    assert.equal((await t.events()).done.length,1,'a late finish() does not complete twice')
    await t.page.locator('.ranking b').first().waitFor()
    await t.close()
  },

  async protectedSpot(){
    // After a set the player still stands at the machine. Visitors must not claim it.
    const t=await open();await t.start('jonna');await t.outcome(true)
    await t.g(g=>{g.crowd.due=1e12})
    await t.station('extension');await t.lift({preset:50,reps:1})
    for(let i=0;i<120;i++){
      await t.adv(500)
      const claim=await t.g(g=>g.crowd.people.find(v=>v.station==='extension')?.id)
      assert.equal(claim,undefined,`a visitor claimed the player's machine after ${i/2} s`)
    }
    await t.tap('.labels [data-value=extension]');await t.until(g=>g.panel.open,1000)
    await t.close()
  },
}

const chosen=process.argv.slice(2)
let failed=0
for(const [name,flow] of Object.entries(flows)){
  if(chosen.length&&!chosen.includes(name))continue
  const t0=Date.now()
  try{await flow();console.log(`ok   ${name} (${Date.now()-t0} ms)`)}
  catch(e){failed++;console.log(`FAIL ${name}`);console.error(e)}
}
await browser.close()
if(failed){console.log(`${failed} flow(s) failed`);process.exit(1)}
