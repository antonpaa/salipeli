import { type Character, type Exercise, type Result, groups } from '../shared/types'
import { exercises, maxKg, risk } from '../shared/scoring'
import b from '../shared/balance.json'
import { $, ctl, icon, number, sound, ui } from './view'
import fi from './fi.json'
import {project, stations} from './floor'

export function headsUp(){
  document.body.className='playing'
  // The UI root survives a workout, including a finish from the open panel.
  ui.classList.remove('choosing','performing')
  ui.innerHTML=`<div class="vignette"></div><div class="scoreboard"></div><div class="coverage"></div>
    <nav>${sound()}${ctl('pause','pause',fi.pause)}</nav>
    <div class="labels">${stations.map(s=>{
      const {x,y}=project(s)
      return `<button data-do="station" data-value="${s.name}" style="left:${x}px;top:${y-20}px"><span>${fi.stations[s.name as keyof typeof fi.stations]??s.name}</span></button>`
    }).join('')}</div>
    <div id="cue">${fi.walk}</div><div id="combo"></div><div id="panel"></div>
    <button id="roar" data-do="roar">${icon('bolt')}${fi.roar}</button>`
}
export function score(r:Result){
  $('.scoreboard').innerHTML=`${fi.score}<b>${number(r.score)}</b>`
  $('.coverage').innerHTML=groups.map(g=>`<span class="${r.coverage[g]>=1?'covered':''}"><b>${r.coverage[g]>=1?'✓':r.coverage[g]?'½':'○'}</b>${fi.groups[g]}</span>`).join('')+`<strong>×${number(r.multiplier)}</strong>`
  $('.vignette').classList.toggle('dim',r.energy<.15*b.maxEnergy)
  $('#roar').classList.toggle('boost',!!r.boost)
}
export const moveTitle=(e:Exercise)=>fi.moves[e.id as keyof typeof fi.moves]??e.id
export class Panel {
  exercise!:Exercise
  kg=0
  reps=8
  open=''
  private memory=new Map<string,{kg:number;reps:number}>()
  private available:Exercise[]=[]
  constructor(private c:Character){}
  close(){this.open='';$('#panel').replaceChildren();ui.classList.remove('choosing')}
  show(name:string,drank:boolean){
    this.open=name;ui.classList.add('choosing')
    const close=ctl('dismiss','close',fi.close)
    if(name==='bar'){
      $('#panel').innerHTML=`<div class="panel bar"><div><h3>${fi.stations.bar}</h3>${drank?fi.sold:fi.shakeHint}</div><button class="primary" data-do="shake" ${drank?'disabled':''}>${fi.shake}</button>${close}</div>`
      return
    }
    this.available=exercises.filter(e=>e.station===name)
    this.select(this.available.find(e=>this.c.L>=e.mobility)??this.available[0])
    const step=(cmd:string,label:string)=>`<div class="step"><button data-do="${cmd}" data-value="-1" aria-label="${label} −">−</button><div><small>${label}</small><b id="${cmd}"></b></div><button data-do="${cmd}" data-value="1" aria-label="${label} +">+</button></div>`
    $('#panel').innerHTML=`<div class="panel">
      <div class="moves">${this.available.map(e=>`<button data-do="exercise" data-value="${e.id}" ${this.c.L<e.mobility?'disabled':''}><div>${moveTitle(e)}<small>${this.c.L<e.mobility?`${icon('lock')}${fi.locked} (${e.mobility})`:e.groups.map(g=>fi.groups[g]).join(' + ')}</small></div></button>`).join('')}${close}</div>
      <div class="presets">${[50,75,90,100].map(n=>`<button data-do="preset" data-value="${n}">${n}%</button>`).join('')}<div id="risk"></div><div id="watchers"></div></div>
      <div class="controls">${step('kg',fi.weight)}${step('reps',fi.reps)}<button data-do="lift" class="primary">${fi.lift}</button></div></div>`
  }
  private select(e:Exercise){
    this.exercise=e
    const prev=this.memory.get(e.id)
    this.kg=prev?.kg??this.preset(75);this.reps=prev?.reps??8
  }
  private get max(){return Math.floor(b.maxLoad*maxKg(this.c,this.exercise)/b.kgStep)*b.kgStep}
  private preset(n:number){
    const steps=maxKg(this.c,this.exercise)*n/100/b.kgStep
    return Math.min(this.max,Math.max(1,n>=90?Math.ceil(steps):Math.floor(steps))*b.kgStep)
  }
  change(cmd:string,v:string){
    if(cmd==='kg')this.kg=Math.max(b.kgStep,Math.min(this.max,this.kg+Number(v)*b.kgStep))
    if(cmd==='reps')this.reps=Math.max(1,Math.min(b.maxReps,this.reps+Number(v)))
    if(cmd==='preset')this.kg=this.preset(Number(v))
    if(cmd==='exercise')this.select(this.available.find(e=>e.id===v)!)
    this.memory.set(this.exercise.id,{kg:this.kg,reps:this.reps})
  }
  refresh(r:Result,viewers:number){
    if(!this.open||this.open==='bar')return
    const e=this.exercise, locked=this.c.L<e.mobility
    $('#kg').textContent=number(this.kg)+' kg';$('#reps').textContent=String(this.reps)
    for(const el of ui.querySelectorAll<HTMLButtonElement>('[data-do=exercise]'))el.setAttribute('aria-pressed',String(el.dataset.value===e.id))
    for(const el of ui.querySelectorAll<HTMLButtonElement>('[data-do=preset]'))el.setAttribute('aria-pressed',String(this.preset(Number(el.dataset.value))===this.kg))
    for(const el of ui.querySelectorAll<HTMLButtonElement>('.controls button,.presets button')){
      const down=el.dataset.value==='-1'
      el.disabled=locked||el.dataset.do==='kg'&&(down?this.kg<=b.kgStep:this.kg>=this.max)||el.dataset.do==='reps'&&(down?this.reps<=1:this.reps>=b.maxReps)
    }
    const p=risk(this.c,e,this.kg,this.reps,r.energy,r.boost)
    $('#risk').textContent=locked?fi.locked:`${fi.risk} ${Math.round(p*100)} %`
    $('#risk').className=p>.5?'high':''
    const live=this.kg>=b.showLoad*maxKg(this.c,e)&&viewers>0&&!locked
    $('#watchers').innerHTML=`${icon('eye')} ${fi.fans} ${viewers} ${live?'+'+number(viewers*e.s*b.showPoints):''}`
    $('#watchers').className=live?'live':''
  }
}
