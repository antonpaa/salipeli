import { storage } from './board'

// Small monophonic voices with separate envelopes; no samples or autoplay.
let ctx:AudioContext|undefined, timer:number|undefined, step=0
let mute=storage.read('salipeli.mute')==='1', running=false, fast=false
export const muted=()=>mute
export function unlock(){
  if(mute || !window.AudioContext)return
  ctx??=new AudioContext()
  if(ctx.state==='suspended')void ctx.resume().catch(()=>{})
}
export function toggle(){
  mute=!mute; storage.put('salipeli.mute',mute?'1':'0')
  if(mute)void ctx?.suspend();else{unlock();fx('select')}
}
function note(freq:number,duration:number,level:number,type:OscillatorType='square',delay=0,end=freq){
  if(!ctx||mute||document.hidden||ctx.state!=='running')return
  const t=ctx.currentTime+delay, osc=ctx.createOscillator(), g=ctx.createGain()
  osc.type=type;osc.frequency.setValueAtTime(freq,t);osc.frequency.exponentialRampToValueAtTime(end,t+duration)
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(level,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+duration)
  osc.connect(g).connect(ctx.destination);osc.start(t);osc.stop(t+duration+.01)
}
const riffs={select:[523,784], start:[330,494,659,988],good:[440,659,880],fail:[220,164,98],warn:[698,698],finish:[392,494,587,784,988,1175,1568],drink:[262,330,392,523],roast:[392,370,330,262]}
export function fx(kind:keyof typeof riffs|'rep'|'roar'|'plate'){
  if(kind==='roar'){[80,120,159].forEach(f=>note(f,.56,.053,'sawtooth',0,3*f));return}
  if(kind==='rep'||kind==='plate'){
    note(165,.13,.1,'sine',0,42);note(1160,.07,.016,'square',.02,kind==='rep'?800:240);return
  }
  riffs[kind].forEach((f,i)=>note(f,.17,.045,'square',i*(kind==='select'?.045:.09)))
}
function beat(){
  if(!running)return
  const i=step++%32, root=[110,87.31,130.81,98][i>>3]
  if(i%2===0)note(135,.15,.084,'sine',0,39)
  else note(root,.16,.05,'triangle')
  if(i%4===2)note(520,.05,.012,'sawtooth',0,145)
  if([0,3,5,7].includes(i%8))note(root*[4,6,8,6,4,6,4,8][i%8],.14,.012,'square')
  timer=window.setTimeout(beat,fast?186:231)
}
export function music(on:boolean,boost=false){
  fast=boost
  if(on===running)return
  running=on;clearTimeout(timer);if(on)beat()
}
