import type { Point } from './sprites/pixels'
import { isIdlePose } from './sprites/pose'

// Drawn in a 100-unit portrait space; the eyes are the pivot. Light from high left.
const ink='#281d2b', ivory='#fff8e7'
const skin={
  light:['#ffe8bf','#efb284','#cb7658','#874135'],
  warm:['#ffda9d','#dc9361','#b05b40','#713338'],
  deep:['#eea977','#b36a4b','#883f36','#552634'],
}
const hair={
  gold:['#fff3b1','#f4c35c','#bd692f','#713535'], russet:['#ffc47b','#ce6131','#913425','#522126'],
  violet:['#e29ccc','#9e579d','#67346f','#391e4b'], rose:['#ffa2ae','#d34c73','#933453','#572344'],
  navy:['#98adc1','#465574','#293650','#161f34'], silver:['#fffaf1','#dedbd4','#9b9a9a','#605c67'],
}
export function paintFace(c:CanvasRenderingContext2D,at:Point,id:string,pose:string,frame:number,fatigue:number,dye?:string,tone?:string){
  const make=id==='make', older=id==='lifter', glasses=id==='kalle', shades=id==='mirror'
  const bun=id==='tuula', puff=id==='tiina', pony=id==='jonna', fan=id==='fan', phone=id==='phone', cap=id==='pena'
  const broad=make||older||cap, down=pose==='down', roar=pose==='roar'
  const idle=isIdlePose(pose), k=Math.floor(frame)&3, half=frame-Math.floor(frame)
  // Head tilt per idle key (radians, + looks down towards the facing side); halves blend.
  const lookTable:Record<string,number[]>={
    scroll:[.3,.33,.3,.28], watch:[.08,.2,.3,.22], drink:[0,-.12,-.3,-.16], recover:[.12,.1,.06,.1],
    'stretch-side':[-.06,-.16,-.24,-.16], 'stretch-reach':[-.04,-.1,-.13,-.08], wipe:[.22,.24,.22,.2],
    chat:[0,.05,-.03,.04], 'stretch-arm':[-.05,-.1,-.12,-.1], 'pose-double':[-.04,-.08,-.1,-.08],
  }
  const looks=lookTable[pose], look=looks?looks[k]+(looks[(k+1)&3]-looks[k])*half:0
  const strain=!['walk','idle','phone','flex','shake','down'].includes(pose) && !idle && frame>=1 && frame<3
  const panting=pose==='recover', talking=pose==='chat'&&(k===1||k===3)
  const wave=Math.sin(frame*Math.PI/2), blink=pose==='idle'&&frame===3.5
  const [sun,base,shade,dark]=tone?skin[tone as keyof typeof skin]:puff||phone?skin.deep:pony||shades||older?skin.warm:skin.light
  const [shine,hue,low,deep]=dye?hair[dye as keyof typeof hair]:puff?hair.violet:fan?hair.rose:pony||shades?hair.gold:older?hair.silver:bun||cap?hair.russet:hair.navy
  const tilt=idle?look+(fatigue>=2?.08:0):down?.72:pose==='bench'?-.91:phone&&pose==='phone'?.39:roar?-.26:pose==='press'?-.38:fatigue>=2?.19:pony?-.08:glasses?.1:0
  c.save(); c.translate(...at); c.rotate(tilt+wave*(pose==='walk'?.055:.025));c.scale(make?.146:broad?.136:.119,.14)
  const draw=(d:string,color:string|CanvasGradient,edge=0,border=ink)=>{
    const path=new Path2D(d)
    if(edge){c.strokeStyle=border;c.lineWidth=edge*.76;c.stroke(path)}
    c.fillStyle=color;c.fill(path)
  }
  const line=(d:string,color:string,w:number)=>{c.strokeStyle=color;c.lineWidth=w;c.stroke(new Path2D(d))}
  const spot=(x:number,y:number,r:number,color:string)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
  function tint(x:number,y:number,r:number,light:string,mid:string,shadow:string){
    const g=c.createRadialGradient(x,y,1,x,y,r)
    g.addColorStop(0,light);g.addColorStop(.53,mid);g.addColorStop(1,shadow)
    return g
  }
  const complexion=tint(4,-10,54,sun,base,shade)
  if(pony){
    c.save();c.translate(-34,-35);c.rotate(wave*(pose==='walk'?.26:.095))
    draw('M8 6 Q-8 -40 -37 -26 C-73 -12 -37 46 -75 67 Q-48 69 -36 54 L-49 70 Q-14 58 -20 10 Q-22 -3 8 6',low,7)
    draw('M-1 -8 C-29 -46 -55 -16 -49 21 Q-42 50 -64 61 Q-32 53 -33 15 Q-35 -18 -1 -8',hue)
    draw('M-44 21 Q-54 -18 -31 -19 Q-42 -13 -44 21 M-40 45 L-48 54 L-42 40',shine)
    line('M-9 -10 L-14 4','#008e83',12);c.restore()
  }
  if(bun||puff||fan){
    for(const x of fan?[-38,30]:[puff?-9:-14]){
      c.save();c.translate(x,(fan?-44:puff?-56:-58)+wave*2);if(fan)c.scale(.68,.72)
      if(bun){
        draw('M-28 8 Q-45 -5 -27 -18 L-38 -19 Q-20 -31 -10 -25 Q-1 -40 17 -26 Q35 -28 34 -10 L42 -13 Q43 2 26 10Z',low,6)
        draw('M-32 -5 Q-28 -23 -5 -20 L-12 -11 Q6 -37 23 -19 L15 -18 Q29 -20 32 -8 L9 -3Z',hue)
        draw('M-27 -9 L-22 -16 L-8 -18 L-18 -13 M-1 -15 Q7 -29 20 -19 L11 -20Z',shine)
      }else{
        draw('M-42 15 Q-59 1 -44 -12 Q-45 -28 -26 -28 Q-16 -47 3 -35 Q17 -42 26 -29 Q44 -30 46 -16 Q61 0 42 15 L20 30Z',deep,6)
        draw('M-42 3 Q-52 -10 -35 -13 Q-40 -27 -22 -24 Q-14 -42 3 -31 Q20 -37 24 -23 Q44 -25 42 -8 L32 1 L31 -10 Q23 -4 17 -15 Q7 -5 0 -14 Q-8 -4 -22 -10 L-18 -4Z',hue)
        draw('M-38 -15 Q-32 -26 -23 -20 L-27 -17 M-18 -23 Q-12 -37 0 -30 L-9 -29 L-9 -24 M10 -29 L19 -28 L22 -20 L13 -25',shine)
        line('M-28 -2 Q-23 -15 -12 -7 M7 -13 Q23 -23 24 -8 M-2 -29 Q7 -26 3 -20',low,5)
      }
      c.restore()
    }
  }
  const jaw=broad?'M-40 1 C-55 -78 37 -79 44 -29 L44 -4 L51 10 L45 14 L46 31 Q39 52 9 48 L-23 37 L-37 16Z':
    glasses?'M-40 -13 Q-38 -61 28 -41 L42 -15 L42 2 L52 10 L43 14 L38 33 L16 49 L-22 29Z':
    'M-39 -4 Q-42 -66 20 -47 Q45 -43 42 -3 L47 9 L42 13 Q45 31 20 43 Q12 49 -15 32 L-34 12Z'
  draw(jaw,shade,6)
  draw('M-34 -14 Q-26 -49 14 -45 Q43 -41 39 -6 L44 8 L38 11 L37 25 Q26 43 14 40 Q-10 34 -18 11Z',complexion)
  draw('M-18 7 Q-3 4 6 10 L-12 15 M16 -8 L24 7 L15 5Z',sun+'87')
  // Temple, cheekbone, nasal bridge and planes of the jaw.
  draw('M-26 -19 L-11 -9 L-16 1 L-7 8 L-21 9 L-13 20 L-11 28 L-25 18Z M13 -10 L19 -4 L28 9 L17 13 L11 8 L17 6Z M24 -12 L38 -16 L41 -3 L27 -2Z',shade+'aa')
  draw('M15 -8 L20 -7 L26 6 L19 7Z M1 35 L12 33 L27 32 L21 38 L10 38Z',sun+'bf')
  draw('M11 7 L16 9 L27 7 L23 12 L17 12Z M-17 15 L-6 13 L-9 17 L-9 22Z',dark+'ab')
  if(make){
    draw('M-40 -12 C-43 -65 26 -78 40 -31 L28 -23 L14 -29 L-6 -23 L-24 -26Z',complexion)
    draw('M-38 -23 Q-30 -58 14 -55 Q-13 -51 -18 -36 L-29 -35Z',sun)
  }else{
    draw('M-36 13 Q-65 -45 -26 -55 Q18 -76 46 -32 L43 -20 Q24 -28 11 -25 L-10 -30 L-23 -18 L-28 7Z',deep,5)
    if(pony||bun||puff||fan){
      draw('M-48 -16 Q-52 -48 -25 -53 Q18 -68 42 -32 L19 -34 Q12 -43 1 -48 L8 -36 L-28 -31Z',hue)
      draw('M-45 -29 Q-39 -54 -12 -52 L-31 -43 L-33 -37 M-21 -42 L-2 -54 L-13 -42Z',shine)
      draw('M-31 -27 L-18 -47 L-23 -31 M-8 -34 L0 -46 L0 -33 M16 -39 L10 -49 L28 -39',low)
      const band=pony?'#00bca4':bun?'#ffbf32':puff?'#e43e80':'#1a725f'
      draw('M-45 -7 Q-24 -44 39 -35 L45 -21 Q0 -29 -40 4Z',band,4)
      line('M-38 -12 Q-14 -35 20 -33',ivory,3)
      if(bun)draw('M-39 -8 Q-23 -17 -27 5 L-34 18 L-32 3Z',low)
      line('M-40 -31 Q-37 -49 -14 -53 M-34 -29 Q-31 -46 -5 -55 M-22 -35 Q-14 -48 1 -52 M9 -53 Q25 -52 37 -36',shine+'ad',1.4)
      line('M-29 -26 Q-20 -48 0 -54 M1 -54 Q17 -49 22 -39 M-40 -11 Q-20 -39 27 -35',deep+'9b',1.3)
      if(bun)line('M-35 -28 Q-53 -18 -43 4 Q-35 20 -46 26 M39 -20 Q49 -15 43 -8',deep,1.9)
      if(pony)line('M-22 -52 C-46 -66 -64 -47 -59 -5 Q-54 20 -76 30 M-73 -43 C-92 -27 -62 11 -94 27',shine,1.8)
    }else if(cap){
      draw('M-44 -10 Q-53 -64 -4 -61 Q30 -64 43 -31 L65 -23 L-6 -16Z','#24584f',6)
      draw('M-41 -24 Q-33 -64 0 -56 Q-22 -47 -15 -28Z','#518476')
      line('M-43 -14 Q-12 -26 57 -24','#f7c272',5)
    }else if(glasses){
      draw('M-42 0 Q-55 -30 -39 -45 Q-34 -63 -9 -61 C15 -60 36 -70 47 -55 Q55 -39 34 -28 Q20 -24 2 -31 Q-15 -37 -27 -19 L-31 3Z',low,5)
      draw('M-39 -21 Q-43 -54 -13 -54 Q25 -55 38 -60 Q32 -52 16 -48 Q33 -47 43 -53 Q34 -38 11 -38 Q-19 -44 -39 -21Z',hue)
      line('M-33 -36 Q-23 -48 -5 -48 L16 -49 M-29 -33 Q-17 -43 -4 -43 M8 -43 Q31 -42 37 -48',shine,1.7)
    }else{
      draw('M-40 -6 Q-55 -13 -48 -34 L-57 -34 Q-50 -58 -26 -58 L-37 -66 Q-3 -57 25 -70 L20 -60 L56 -71 Q55 -52 40 -42 L53 -43 Q39 -21 14 -26 L-5 -32 L-27 -19 L-26 -4Z',low,6)
      draw('M-46 -24 Q-41 -53 -13 -52 L-22 -43 L13 -59 L9 -50 L43 -62 L29 -46 L42 -49 Q19 -30 -3 -39 L-31 -29 L-29 -37Z',hue)
      draw('M-43 -37 Q-39 -47 -23 -49 L-36 -42 M-18 -43 L5 -54 L-6 -44 M14 -49 L36 -58 L23 -50Z',shine)
    }
  }
  draw('M-29 1 C-48 -20 -57 15 -32 20 L-26 14',base,4,dark)
  draw('M-40 1 L-32 4 L-37 13',shade)
  if(puff||pony||bun){spot(-34,17,4,ivory);if(puff)line('M-36 15 C-54 39 -19 41 -30 19','#ffce4f',5)}
  if(phone){line('M-41 4 Q-44 -76 20 -55','#67dfcf',8);spot(-38,5,17,ink);spot(-39,4,13,'#29a99d');spot(-40,3,8,'#284b50')}
  if(make){
    draw('M-33 10 Q-17 23 -12 13 Q-5 9 11 13 L24 10 L37 14 L44 7 Q54 24 44 49 L36 59 L38 53 Q27 65 10 61 L4 64 Q-24 54 -33 10Z','#422c25',4)
    draw('M-27 20 L-12 30 L-14 25 L-3 38 L-5 30 L11 46 L32 40 L24 54 L31 50 Q12 68 -10 43Z','#624131')
    line('M-24 25 L-18 34 M-17 32 Q-15 38 -6 44 M0 43 Q4 50 11 51 M2 51 L11 57 M41 33 L36 42','#a36b43',2)
    draw('M-41 -11 Q-42 -57 -8 -58 Q26 -63 37 -39 L27 -42 L32 -34 L11 -40 L-11 -37 L-26 -29 L-31 -5Z','#402821',4)
    draw('M-39 -15 Q-35 -48 -12 -52 L-25 -41 L-4 -49 L-18 -39 L-31 -30 L-33 -12Z','#916149')
    line('M-15 -49 L-5 -54 M-7 -48 L7 -55 M4 -47 L13 -51 M17 -45 L21 -49','#ab7855',1.9)
    line('M-12 -27 Q0 -23 9 -24 M-4 -21 L7 -21',dark,1.9)
  }
  if(older||cap){
    draw('M-30 6 L-10 19 L4 14 L30 15 L44 9 L43 36 L22 55 L21 50 L5 55 L-19 39Z',low,4)
    draw('M-24 17 L-10 25 L-5 36 L-4 24 L9 36 L27 32 L14 47 L-10 39Z',hue)
  }
  if(bun||pony||puff){
    draw('M-21 9 Q-15 6 4 10 L-5 20 Q-19 21 -21 9',tint(-10,13,12,'#c9444859','#d350422b','#dc405000'))
    if(bun)for(const [x,y] of [[-14,9],[-10,12],[-5,9],[-3,13],[1,10],[6,11],[34,8],[36,11]])spot(x,y,1.07,dark)
  }
  if(fatigue>=2||strain)draw('M-19 10 L5 8 L14 14 L32 9 L40 15 L37 20 L-10 19Z','#da383e77')
  for(const far of [false,true]){
    c.save();c.translate(far?33:0,far?-2:0);if(far)c.scale(-.69,.96)
    draw('M-18 -8 Q-8 -18 12 -6 L8 1 L-11 -1Z',dark+'ae')
    if(down||fatigue===3)line('M-8 -5 L6 6 M-8 6 L5 -6',ink,5)
    else if((strain||roar)&&!make||blink||pose==='phone'||(pose==='drink'&&k===2)||(far&&pony&&pose==='flex'))line('M-12 2 Q-3 -6 9 1',ink,4.6)
    else{
      draw('M-12 -1 Q-5 -7 10 -.6 Q3 5 -6 3Z',ivory,1.7)
      spot(1.7,-.4,3.9,pony?'#287674':bun?'#668464':'#593833');spot(2,-.3,2.6,ink);spot(.8,-1.8,1.12,ivory)
      line(broad?'M-13 -4 Q-5 -6 10 -1':'M-15 -5 L-10 -3 Q-5 -7 10 -1',ink,2.8)
      line('M-11 3 Q-4 7 4 5',shade,1.2)
    }
    draw(strain||roar||broad?'M-17 -17 L11 -9 L10 -4 L-13 -10Z':'M-20 -9 Q-12 -20 11 -12 L10 -9 Q-10 -15 -20 -9Z',ink)
    if(shades||glasses){
      draw('M-19 -11 L14 -10 L11 7 Q2 16 -14 9Z',shades?'#1c2c39':'#7ecdf44f',6)
      draw('M-14 -8 L-8 -8 L-13 -2 M-9 7 L5 -8 L8 -8 L-6 7Z',ivory+'bb')
    }
    c.restore()
  }
  if(glasses||shades)line('M-35 -6 L-16 -5 M11 -5 L24 -5',ink,5)
  if(make&&roar){
    draw('M-8 20 Q7 10 34 16 Q45 26 34 46 Q5 58 -8 20Z',ink,4)
    draw('M-4 20 Q13 15 33 19 L32 24 L0 25Z M6 41 Q21 46 34 38 L31 44 Q18 51 6 41Z',ivory)
    draw('M6 38 Q20 26 31 36 L20 41Z','#eb8273')
  }else if(roar||fatigue===3||down||panting){
    draw('M-1 24 Q11 10 33 18 L30 32 Q11 44 -1 24',ink,3)
    draw('M4 21 Q14 16 30 20 L29 23 L7 24Z',ivory)
    draw('M10 33 Q17 24 27 31 L20 35Z','#f67579')
  }else if(make&&!strain&&pose!=='flex'){
    draw('M0 23 Q13 14 34 21 L30 26 L22 23 L13 24Z','#d69873')
    line('M1 23 Q16 19 30 23',ink,3)
  }else if(strain||pose==='flex'||pose==='pose-double'||pose==='pose-lat'||talking||fan||pony||cap){
    draw(strain?'M-4 25 Q14 13 33 19 L31 26 L2 30Z':'M-4 17 Q9 23 34 16 Q16 38 -4 17Z',ink,3)
    draw(strain?'M0 25 Q14 18 30 20 L29 24 L4 27Z':'M0 19 Q12 23 30 17 Q19 28 7 24Z',ivory)
  }else{
    draw('M0 22 L13 18 L17 20 L21 18 L30 20 Q18 34 4 23Z',puff?'#8c3145':bun?'#ba5246':dark)
    line(older||phone?'M0 23 L16 22 L28 22':bun?'M0 23 Q17 22 29 19':'M-1 19 Q7 27 29 20',ink,2.25)
    line('M12 25 Q15 27 19 25',sun,1.7)
    line('M11 29 L20 28',shade,2.7)
  }
  if(make||shades){
    draw('M-25 24 Q-10 18 -5 13 Q6 7 16 11 Q23 6 36 11 Q42 16 49 12 Q46 23 35 19 Q24 14 16 17 Q-1 14 -9 23 Q-20 28 -25 24Z','#452920',3)
    line('M-11 19 Q-3 12 10 13 M25 12 L33 14','#986244',2.1)
  }
  if(fatigue>0)draw('M-24 -16 Q-10 4 -23 3 Q-31 2 -24 -16','#acf1ee',2,'#387d93')
  c.restore()
}
