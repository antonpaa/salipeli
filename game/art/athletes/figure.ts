import type { Point } from '../sprites/pixels'

type Palette = [string,string,string]
type Figure = {
  c:CanvasRenderingContext2D; id:string; pose:string; frame:number; bulk:number
  skin:Palette; shirt:Palette; arms:Point[][]; legs:Point[][]
  shoulder:(i:number)=>Point; chest:Point; face:Point; hip:Point
}
const ink='#372730', paper='#fff1ce', ivory='#fff9ea', gold='#ffbd49'
const offset=([x,y]:Point,u:number,v:number):Point=>[x+u,y+v]
// Idle poses: which hands (near, far) are open rather than gripping a prop or clenched.
const openHand:Record<string,[boolean,boolean]>={
  scroll:[false,false],'stretch-reach':[false,false],'stretch-quad':[false,true],'stretch-arm':[true,false],
  'stretch-side':[true,true],'pose-double':[false,false],'pose-lat':[false,false],drink:[true,false],
  watch:[true,true],recover:[true,true],chat:[true,true],wipe:[true,true],
}
const distance=([x,y]:Point,[u,v]:Point)=>Math.hypot(x-u,y-v)
const angle=([x,y]:Point,[u,v]:Point)=>Math.atan2(x-u,v-y)

/** Ink both parts first, then overpaint both: a continuous external contour
 * with no dividing line at a joint. Each interior mark follows a tendon or fold. */
export function illustrate({c,id,pose,frame,bulk,skin,shirt,arms,legs,shoulder,chest,face,hip}: Figure){
  const [glow,flesh,shade]=skin
  const [sun,cloth,fold]=shirt
  const deep=id==='phone'||id==='tiina'?'#411f31':'#873b3e'
  const pants=id==='tiina'?'#452f55':id==='jonna'?'#df8fb2':id==='mirror'?'#3675a7':id==='kalle'?'#1d305c':'#293247'
  const panel=id==='tiina'?'#795375':id==='jonna'?'#ffc9cf':id==='mirror'?'#7bb7cb':id==='kalle'?'#365993':'#48566c'
  const make=id==='make', kalle=id==='kalle', jonna=id==='jonna', tiina=id==='tiina'
  const fan=id==='fan', phone=id==='phone', lifter=id==='lifter'
  const jacket=kalle||phone||fan
  const leggings=jonna||fan||kalle||phone
  const runner=tiina||jonna||id==='tuula'
  const built=make||lifter||id==='mirror'
  const flex=pose==='flex'||pose==='pose-double'||pose==='pose-lat'||pose==='curl'&&Math.cos(frame*Math.PI/2)<-.5
  const down=pose==='down', walking=pose==='walk'
  const side=(i:number)=>i?1:-1
  const rim=(i:number)=>i?flesh:glow
  const skinBase=(i:number)=>i?shade:flesh
  const redKit='#393743'
  function place([x,y]:Point,theta:number,sx:number,sy:number,draw:()=>void){
    c.save(); c.translate(x,y); c.rotate(theta); c.scale(sx,sy); draw(); c.restore()
  }
  // Lay transparent colour over a broad wash; never shade around the joint itself.
  function paint(d:string,color:string|CanvasGradient,opacity=1){
    c.fillStyle=color;c.globalAlpha=opacity;c.fill(new Path2D(d));c.globalAlpha=1
  }
  function wash(d:string,r:number,colors:string[]){
    const g=c.createLinearGradient(-r,-1,r,3)
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
    paint(d,g)
  }
  function skinWash(d:string,r:number,i:number){
    wash(d,r,i?[shade,flesh,flesh,shade,deep]:[shade,glow,flesh,flesh,shade])
  }
  function line(d:string,color=ink,w=.65){c.strokeStyle=color;c.lineWidth=w*.55;c.stroke(new Path2D(d))}
  function shape(d:string,color:string,w=1.85){line(d,ink,w);paint(d,color)}
  function clip(d:string,draw:()=>void){c.save();c.clip(new Path2D(d));draw();c.restore()}

  function shoe(i:number,heel:Point,shin:number){
    const lift=walking?Math.max(0,100-heel[1]):0
    // A foot held behind the seat points its toes up along the shin, sole away from the body.
    const held=pose==='stretch-quad'&&!i
    const [k]=legs[i]
    const rotate=held?Math.atan2(heel[1]-k[1],heel[0]-k[0]):pose==='press'?-.85:pose==='extension'?shin*.7:down||pose==='crunch'?-.25:lift*.034
    const scale=make||lifter?.85:jonna?.67:.72
    place(heel,rotate,(down||pose==='crunch'?-1:1)*scale,(held?-1:1)*scale,()=>{
      shape('M-3.3 -2.9 L-.8 -1.9 Q1.3 -1.7 2.8 -3.3 L4.1 -2 L5.8 -.4 L10 1.3 L11.1 3.6 L10 5.1 L5 5.7 L1 5.1 L-3.2 5 L-4.1 3.2Z',i?'#a19b9a':paper,1.7)
      paint('M-3 -2.6 L-.2 -1.3 L1 1 L6.2 -.1 L9.8 1.4 L5.4 2.3 L2.7 3.1 L-.7 2.5 L-3.6 2.6Z',cloth)
      paint('M-3.4 .1 L-.2 .9 L1.9 2.8 L-3.6 2.6Z M2.3 -1.8 L3.1 -3 L6 .2 L3.4 1Z',fold)
      paint('M-3.9 2.7 L.8 2.8 L4 3.6 L10.8 3 L10 4.5 L5.7 5.2 L.4 4.4 L-3.2 4.3Z',i?'#c6c3bd':ivory)
      line('M-3.3 4.5 L.5 4.6 M4.2 5 L9.5 4.7 M-.3 -.7 L1.2 1.9 L5.8 .6',ink,.66)
      line('M2.1 -.6 L4 -1.3 M3.1 .5 L5 -.3',ivory,.67)
    })
  }

  function leg(i:number){
    const [knee,ankle]=legs[i]
    const root=offset(hip,side(i)*(runner?4.05:3.8+bulk),i?-.6:.6)
    const girth=make?1.22:lifter?1.1:tiina?.94:kalle?.76:jonna?.82:.87
    const sx=girth*(i?-1:1)
    const thigh='M-1 -3.8 C-4.5 -3.9 -5.7 -.7 -5.65 4.4 Q-5.7 8.4 -4.1 12.5 L-3.4 15.7 L-3.5 18.9 L-2 21.4 L1.8 22 L3.4 19.7 L3.1 17.7 C4.9 14 5.7 9 5.2 5.3 L4 -.9 Q2.1 -3.7 -1 -3.8Z'
    const calf='M-2.4 -1.7 L-3.4 .4 L-3.3 2 C-5 5.5 -4.6 7.4 -3.8 10.2 L-2.3 16.3 L-2.1 20.8 L2.5 20.8 L2 17.2 C2.6 12 3.7 8.8 3.3 5.4 L3 .8 L1.3 -1.8Z'
    const short='M-5.1 -3 L-6 2 L-6.4 7.8 L-5.9 8.6 L-6 11.4 L-3.7 10.1 Q-.7 12.5 5 12.5 L5.6 6 L4.8 -.5 L3 -3Z'
    const lower=(draw:()=>void)=>place(knee,angle(knee,ankle),sx,Math.max(.42,distance(knee,ankle)/20),draw)
    const upper=(draw:()=>void)=>place(root,angle(root,knee),sx,Math.max(.44,distance(root,knee)/20),draw)
    const stretch=leggings||tiina
    const mid=stretch?pants:skinBase(i), dark=stretch?(jonna?'#844163':ink):shade, light=stretch?panel:rim(i)
    upper(()=>line(thigh,ink,1.9));lower(()=>line(calf,ink,2))
    upper(()=>{
      if(stretch)wash(thigh,5.8,[dark,panel,mid,mid,dark]);else skinWash(thigh,5.8,i)
      paint('M.5 0 L4.9 4 L5.1 8.3 L4.5 12.6 L3 17 L1.1 18.4 L.5 15.5 L2.9 10.3 L2.3 7 L-1 3Z M-5.4 6 L-3.3 12.8 L-1.2 15.5 L-1.1 17.2 L-3.2 16.6Z',dark,.45)
      paint('M-4.7 2.2 Q-2.3 .7 .1 3.2 L1 7.2 L-.5 13.2 L-2.6 10.9 L-4.3 6.5Z',light,.45)
      if(jonna){
        clip(thigh,()=>{
          paint('M-6 9 Q-3 13 6 18 L5 23 L-6 23Z',ivory,.9)
          paint('M-6 11 Q-3 15 6 19 L5 23 L-6 23Z',cloth)
          line('M-5 0 Q-3 5 -5 13',ivory,.62)
        })
      }else if (leggings){
        if(!i)paint('M-5.5 .3 L-3 1.1 L-4.1 7 L-3.2 11 L-1 15 L-3.3 13.9 L-5.5 7Z',kalle?cloth:fold)
        line('M-4.1 .3 Q-5.2 7.9 -2.7 12.1 L-1 16',kalle?ivory:sun,kalle?.94:.57)
        if(phone)paint('M-5 7 L3 12 L-2.7 10.2 L1 12.7 L-4 11Z',ink)
      }else if(tiina){
        paint('M-5.7 3 L-4.8 10 L-2.9 12 L4.3 8 L4.6 10.4 L-3.7 14.5Z',cloth)
        line('M-3.3 15.5 L4.4 11',sun,.66)
      }else{
        shape(short,make?redKit:pants,1.28)
        paint('M-5.5 2.1 L-.4 8.4 L-2 3.4 L3.4 10.9 L4.8 5.9 L4.4 11.9 L-.4 11.6 L-3.4 9.8 L-5.6 10.3Z',ink,.45)
        paint('M-5.3 -.1 L-3.5 1.7 L-4 6 L-2.8 9 L-5.8 8Z',panel,.45)
        line('M-5.2 .2 L-5.7 7.4 L-4 9.3 L-1 10.8 L4.5 11.8',make?cloth:shirt[0],.86)
      }
    })
    lower(()=>{
      if(stretch)wash(calf,4.2,[dark,panel,mid,mid,dark]);else skinWash(calf,4.2,i)
      paint('M-3.8 5 Q-3.1 2 -1 2 L-1.7 6.7 L-1.1 8.6 L-1.7 15.2 L-3.9 8.5Z M-2.1 -1 L.4 -1 L1.6 .4 L-1.6 .8Z',light,.45)
      paint('M1.7 -1.1 L3.1 1.4 L3 6.3 L2 12 L1.4 18 L-.2 17.6 L.8 10 L-1 6.2 L1.1 4.7Z',dark,.45)
      line('M-2.3 1.3 L-.2 2.2 L1.7 1.8 M-3 6.6 L-2.1 9.6',stretch?'#111525':deep,.54)
      if(jonna)wash(calf,4.2,[fold,sun,cloth,cloth,fold])
      if(make||lifter){
        const wrap='M-3.4 -3.1 Q-.3 -1.9 3.3 -2.8 L3.6 2.4 Q2.1 6.1 -3.8 3.6Z'
        shape(wrap,ink,1.4);wash(wrap,4,[ink,'#aaa09a','#645d60','#332c31'])
        line('M-3 -1.4 L3.2 -.2 M-3.4 .9 L2.4 2.3',make?paper:cloth,.62)
      }
      if(kalle||phone)paint('M-3.5 7 L-1.3 11 L-2 14 L2 12 L-1 15.3 L2 15.1 L2.1 17.6 L-2.7 17.8Z',panel)
      if(tiina)paint('M-3.6 9.3 L.3 12.6 L1.8 16 L-2 15.1Z',cloth)
      shape('M-2.8 14.3 Q-.5 15.8 2.6 14.7 L2.4 20.3 L-2.4 20.3Z',i?'#d0c7bf':ivory,.96)
      line('M-2.3 15.6 L.5 16.2 L2.2 15.9',cloth,.85)
    })
    shoe(i,ankle,angle(knee,ankle))
  }

  /** `defer` returns the forearm painter, for a forearm that crosses in front of the torso. */
  function arm(i:number,defer=false){
    const start=shoulder(i),[e,h]=arms[i]
    const w=(make?1.48:lifter?1.24:jonna?.62:tiina?.76:runner?.78:jacket?.92:.99)*(i?-1:1)
    // Elbow radius in world units, independent of forearm foreshortening.
    const length=Math.max(.47,distance(start,e)/15)
    const bend=Math.min(2.8,2.15*Math.abs(w)/length)
    const upper=(draw:()=>void)=>place(start,angle(start,e),w,length,draw)
    const lower=(draw:()=>void)=>place(e,angle(e,h),w,Math.max(.44,distance(e,h)/15),draw)
    const triceps=flex?'C-6.4 5.5 -5.5 10.3 -3.4 12.5':'C-4.6 6.5 -3.9 10.2 -3 12.6'
    const bare=`M.8 -4.1 Q-2.4 -4.7 -4 -1.8 Q-5.25 1.1 -4.05 4.8 ${triceps} C-3 15 -2 ${15+bend} 0 ${15+bend} Q2.8 ${15+bend} 2.9 13 C3.1 10.6 4.5 8.2 3.8 5.5 L3.5 3 Q4 1.4 3.5 -.6 Q2.5 -3.2 .8 -4.1Z`
    const forearm='M-2.9 -.2 Q-4 3.7 -3.2 6 Q-1.4 10.6 -1.55 14.9 L1.9 15.4 L1.8 12 L3.1 7.6 Q3.9 2.2 2.3 -.6 Q0 -2.8 -2.9 -.2Z'
    const sleeve='M-2.6 -3.7 L.4 -4.6 L3.4 -2.2 L4.2 1 L3.8 5.6 L4.4 9.7 L3.3 12 L4 14.4 L2.7 16.3 L-3.6 16.7 L-4.9 14.7 L-4.2 12.7 L-5.1 9.6 L-4.8 3 L-5 .6Z'
    const cuffed='M-4 -.7 L-4.2 3.8 L-3.5 6.1 L-4 7.7 L-2.9 11 L-2.3 14.4 L2.6 14.7 L2.6 11 L3.5 9 L3 7.6 L4.1 4.3 L3.6 -.4Z'
    const top=jacket?sleeve:bare,bottom=jacket?cuffed:forearm
    upper(()=>line(top,ink,1.9));lower(()=>line(bottom,ink,1.9))
    upper(()=>{
      if(jacket)wash(top,5,[fold,sun,cloth,cloth,fold]);else skinWash(top,5,i)
      clip(top,()=>{
        if(jacket){
          paint('M-5 -2 L.1 -5 L-1 3 L-3 5 L-.6 11 L-2 10 L-2.3 15 L-6 11Z',sun)
          paint('M2 -2 L6 1 L5 16 L-1 17 L2 14 L-3 14 L1.6 12.2 L-2 8 L2 9 L1 5Z',fold)
          if(kalle)line('M-3 -3 Q-4 4 -2 8 L-2.8 16',ivory,1.28)
          if(fan)line('M-6 8 L5 8 M-5 10 L5 10',paper,1)
        }else{
          // The deltoid turns into the biceps with a tapered shadow, not a ring.
          paint('M-4.4 3 Q-3.1 -3.6 1 -3.2 Q-1.1 -2 -1.9 .9Z',glow,.55)
          paint('M1.8 -4 Q5 1 .2 4.8 Q2.6 4.1 3 3.4 Q2.5 8.4 -.8 10.2 Q1.9 9.5 2.1 9 Q1 12.4 .8 13.7 L3 15 L6 0Z',deep,.38)
          paint(flex?'M-4.9 8.5 Q-4.7 4.2 -.8 4.3 Q-3 6.1 -3.2 9.5Z':'M-3.3 6 Q-1.6 5.2 -.5 4.8 Q-2.3 6.8 -2.8 10.5Z',glow,.54)
          if(built){
            line('M-3.8 4.6 Q-3.3 4.9 -2.4 4.9 M1.9 9.3 Q.7 10.4 -.5 10.7',shade,.43)
            paint('M-2.5 12.2 Q-3.6 7 -1.3 6 Q-3.2 8.2 -2.5 12.2 M-3 1 Q-2 -2 .1 -2.3 Q-2 -1.2 -3 1',ivory,.39)
          }
          if(id==='pena'){
            shape('M-5 -5 L5 -6 L5 5.1 L-1 7.4 L-5 6Z',cloth,1.2)
            paint('M-5 2 L-2 -4 L1 -3 L-3 3Z',sun);line('M-5 5 L-.5 6 L4 4',paper,1.15)
          }
        }
      })
    })
    const forearmPaint=()=>lower(()=>{
      if(jacket)wash(bottom,4,[fold,sun,cloth,cloth,fold])
      else {
        // Opaque overpaint hides the internal ink; blend the colour towards the wrist.
        const g=c.createLinearGradient(0,-1,0,9)
        g.addColorStop(0,skinBase(i));g.addColorStop(.5,i?shade:flesh);g.addColorStop(1,i?flesh:glow)
        paint(bottom,g)
      }
      if(jacket){
        paint('M3 .4 L4 4.5 L2.8 8 L3.4 9.5 L2.1 11.2 L2.4 14 L-2.4 13.5 L1.6 11.3 L-2 9 L1 9.5 L-3.4 5.3 L2 6.8 L-.9 4.7Z',fold)
        paint('M-4 1 L-1.3 2.2 L-2.7 4.4 L-.6 7.5 L-3.1 6Z',sun)
        if(kalle)line('M-2.6 -.1 L-2.8 3.7 L-1 12.2',ivory,1.1)
      }else{
        paint('M-3.1 5 Q-2.4 1 -1.5 .3 Q-.9 2.4 .4 3 Q-2.4 4.3 -1.3 10 Q-2.7 7.6 -3.1 5',rim(i),.53)
        paint('M.8 .5 Q5.2 3.6 1.5 12.9 L-.5 12.3 Q2.4 5 .8 .5Z',deep,.36)
        paint('M-2.5 2 Q-.3 2 1 .1 Q-.1 2.4 -2.5 2 M.8 3 Q.1 4 -.9 9 Q.5 4.9 .8 3',deep,.48)
      }
      if(jacket||i===0||built){
        shape('M-2.4 10.2 Q-.1 11.3 2.4 10.7 L2.4 13.7 L-2 13.3Z',jacket?fold:cloth,.98)
        line('M-1.8 11.3 L.4 11.9 L2 11.6',tiina?gold:ivory,.73)
      }
    })
    if(defer||fan&&pose==='idle')return forearmPaint
    forearmPaint()
  }

  function grip(i:number){
    const [elbow,h]=arms[i]
    const open=openHand[pose]
    const relaxed=open!==undefined?open[i]:(pose==='idle'||walking||down||pose==='shake'&&!i)&&!(id==='pena'&&i)&&!fan
    const size=make?1.16:lifter?1.05:runner?.78:.91
    const turn=relaxed ? angle(elbow,h)+side(i)*.08 : pose==='phone'||pose==='scroll' ? -.35 : 0
    place(h,turn,i?-size:size,size,()=>{
      if(relaxed){
        shape('M-1.8 -1.3 L1.7 -1.2 L3.1 .6 L3.5 2.4 L2.3 2.1 L2 3.9 L.8 5.5 L-.6 5 L-1.4 4.8 L-2.5 3.2 L-2.7 .7Z',skinBase(i),1.34)
        paint('M-1.7 -.7 L.3 -.4 L1.5 1 L.5 2.1 L-1 1 L-2.1 2.2Z',rim(i))
        line('M2.5 2.2 L1 1.4 L1.2 3 L.3 4.8 M-.8 2.6 L-.9 4.1',deep,.59)
      }else{
        shape('M-3 .4 L-2.8 -1.9 L-1 -3.1 L.1 -2.7 L1.4 -3 L3 -1.5 L3.1 .8 L2.1 2.7 L-.8 3 L-2.6 2.2Z',flesh,1.6)
        paint('M-2 -1.8 L.4 -2.6 L2 -1.7 L2 -.7 L-.2 -.9 L-1.7 .2Z',glow)
        paint('M-3 1.7 L-.6 .5 L.6 1.2 L3 .2 L2 2.5 L-.9 2.9Z',shade)
        line('M-1.1 2.4 L-1.1 .6 M.5 2.3 L.5 .8 M3 .5 L1 -.5 L.3 .4 L-1.1 -.2',deep,.64)
      }
    })
  }

  function torso(){
    const width=make?1.43:lifter?1.25:id==='mirror'?1.04:jonna?.82:phone?1.04:runner?.91:kalle?.9:1
    const tall=Math.max(.61,distance(chest,hip)/22)
    place(chest,angle(chest,face)+Math.PI,width,Math.max(.55,distance(chest,face)/14),()=>{
      shape('M-9 -1 Q-4 -4.4 -3.4 -6 L-3.7 -11 L4 -11 L3.8 -5.4 L8 -1 L5 5 L-1 7Z',flesh,1.5)
      paint('M-4 -9 L5 -9 L3.6 -5.4 L1 0 L1.3 3 L-2.5 -1Z',shade)
      paint('M-4 -9 L4 -8 L.4 -3Z',deep)
    })
    place(chest,angle(chest,hip),width,tall,()=>{
      const core=runner?'M-8 -2 L-5 -3.9 Q-1 2 4 -3.8 L8 -2 Q13 4.3 10.1 8 L7.4 12.3 L6.9 15.6 L9 21 L7 23 L-8 22 L-7 16 L-8.5 11 L-10 6Z':'M-9 -1.8 L-5 -4 Q0 -2 4 -4 L9 -2 Q12 3 10 8 L8 13 L8 16 L9 20 L8 23 L-8 23 L-9 17 L-8 14 L-10 9 Q-11 5 -9 -1.8Z'
      shape(core,cloth,1.55)
      wash(core,11,[fold,cloth,cloth,sun,cloth,fold])
      clip(core,()=>{
        paint('M-11 -2 L-7 -3 L-4 1 L-.8 2.4 L-3.7 3 L-6.5 3.1 L-8.5 7.3 L-10 5Z M4 -.5 L8 -1 L10 3 L6 2.5Z',sun,.45)
        paint('M-12 2 L-7 6 L-3 8 L2 8.2 L-1 9.5 L-6 9 L-2 12 L3 12.5 L-5 13.2 L-2 15.5 L-8 14 L-6.5 17 L-8.6 21Z M11 4 L7.6 7.7 L3.9 8.5 L8.6 8.9 L5.7 12 L6.1 15 L4.3 17 L8 15 L7 19 L11 24 L13 5Z',fold,.45)
        paint('M-5 4 L-2 3.5 L.3 5 L-2 6.1 L-6 5.6Z M-2 16 L3 15 L1.8 16.4Z',sun,.45)
        if(built){
          shape('M-5.5 -5.5 Q-4.6 5.6 2.6 5.9 Q8 5.2 6 -5Z',flesh,1.25)
          paint('M-4 -4 L4 -4 L3 0 L1 1.4 L3.5 1 L5 2.4 L2.5 2.1 L2.9 5.5 L1 5 L.4 2 L-3 1Z',shade)
          line('M-4.8 -3 L-3 2 L.4 5.4 L3 6.1 L6.6 2.9 L6 -2',make?paper:sun,.72)
          line('M1 1.3 L1.3 4 M-1 8 L2 9 L5 8.7',deep,.64)
        }else if(!jacket){
          line('M-5.6 -3.5 Q.7 5.7 5.4 -3.5',fold,2);line('M-5.6 -3.5 Q.7 5.7 5.4 -3.5',sun,.95)
          paint('M-5.7 .7 L-5.6 2.9 L-3.9 2 L-2.9 .1 L-4 1Z',ivory)
        }
        if(make){
          // Chalk-white iron on the singlet, readable even when the sprite flips.
          line('M-4 10.7 L5.3 10.7 M-4.3 9.6 V11.8 M5.6 9.6 V11.8',paper,1.5)
          line('M-2.9 8.9 V12.4 M4.2 8.9 V12.4',ivory,2.45)
          line('M-2 14 Q1 15 3.5 14',fold,.7)
        }
        if(jonna||tiina){
          paint('M-9 12 Q1 14.5 9 11.5 L9 23 L-9 21Z',flesh)
          paint('M-8 12 L8 12 L5 14 L-2 14.6 L1 15.7 L-3 16.4 L-1 19 L-8 18Z M7 13 L4 16 L4.9 19 L9 20Z',shade)
          line('M-8.6 11.1 Q.5 13.2 9 10.8',ink,2.5);line('M-8.6 11 Q0 13.1 9 10.8',sun,1)
          line('M2 16 L2 17',deep,.7)
        }
        if(jacket){
          paint('M-12 -.4 L-8 -3 L2 5 L7 -2 L13 1 L3 9Z',kalle?ivory:sun)
          paint('M-11 3 L1.8 9.4 L11 3.4 L6.6 10 L2 11Z',fold)
          paint('M-8 12 L-4 14.5 L.6 15.4 L-5.4 15.8 L-7 18 L-7.6 14Z M8 14 L3.3 17 L7.2 16.6Z',fold)
          line('M-6 16 L-2.3 13 M8 16.3 L5 14',ink,.95)
          if(kalle){line('M1 -3 L2.4 20',ink,1.8);line('M1.1 -3 L2.6 20',sun,.85)}
        }
      })
      if(built){
        // Merge the clavicles into the neck above the singlet opening.
        paint('M-5 -3 Q-3 -4 -3 -5.1 L3.6 -5.1 L5.7 -3.3 L5 -.3 L1.5 1 L-3 .2Z',flesh)
        paint('M-3.5 -4.8 Q.6 -2.5 3.6 -5.1 L5.4 -3 L2.3 -1.7 L1.2 -.3Z',shade)
        line('M-3.6 -1.3 L-.4 -.7 L.7 .2 M2.3 -.2 L4.6 -1.3',shade,.76)
      }
      if(jacket){
        shape('M-8 -3 L-6 -6.4 L-1 -4 L1 1.7 L4.3 -4 L7 -5.2 L8 -.5 L1 3Z',fold,1.42)
        line('M-6 -5.5 L-1 -3.7 L1 1.1 L5 -3',kalle?ivory:sun,.85)
        if(!kalle)line('M-2 .4 L-3 8 M3 .8 L5 9',paper,.9)
      }
      const belt=bulk===2?'M-8.4 16.5 L1 17.6 L8.8 16.6 L9 21.4 L2 22.5 L-9 21Z':'M-8.6 18 Q0 20.1 8 17.6 L9 22 L5 24 L-.2 26.1 L-8.4 23Z'
      paint('M-8.6 18 L8 18 L8.4 23 L3 26 L-.8 27 L-7 24Z',make?redKit:pants)
      shape(belt,bulk===2?'#523630':pants,1.36)
      if(id==='mirror'){
        shape('M-9 16.6 Q0 19.3 8.8 16 L9.1 19 L-8.7 19.8Z',ink)
        shape('M-3 17.5 L8 16 L7.4 21 Q4.1 24 -2.4 22Z','#e28f34')
        line('M-2.3 19.1 L7 17.8 M5 18 L5.8 19.7',ink,1.33)
        return
      }
      if(bulk===2){
        paint('M-.7 18 L4.6 18 L4.4 21.7 L-.5 21.5Z',gold);paint('M.5 19 L3.6 19 L3.6 20.6 L.5 20.6Z',ink)
        line('M-7 18 L-2 18.5 M5.5 18 L8.4 17.4','#b78357',.75)
      }else if(jacket){
        shape('M-8.4 18.4 Q-.4 20.6 8.2 18.2 L8.3 21.6 Q2 23.5 -8.5 21.4Z',fold,1)
        line('M-7.6 19.3 L1.5 20.2 L8.1 19.2',sun,.86)
      }else{
        line('M-8.5 18.5 Q.8 20.8 8 18',tiina?sun:panel,1.35)
        if(!jonna&&!tiina)line('M.4 20 L2 21.8 L1 24 M1 21 L3.4 22.9',ivory,.75)
      }
    })
  }
  return {arm,leg,grip,torso}
}
