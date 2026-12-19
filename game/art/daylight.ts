// The title and share card look out across the same lake as the training floor.
import { mulberry32 } from '../../shared/scoring'

export function skyline(){
  const a=document.createElement('canvas');a.width=3520;a.height=1080
  const c=a.getContext('2d')!,random=mulberry32(187)
  c.scale(2,2)
  const fill=(color:string|CanvasGradient,x:number,y:number,w:number,h:number)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
  function wash(y:number,h:number,colors:string[]){
    const g=c.createLinearGradient(0,y,0,y+h)
    colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));fill(g,0,y,1760,h)
  }
  wash(0,540,['#93cbdb','#fff9e1','#fcf5dd'])
  const sun=c.createRadialGradient(1150,79,31,1150,79,409)
  sun.addColorStop(0,'#ffffeb');sun.addColorStop(.03,'#fff6be');sun.addColorStop(.12,'#ffefbbad');sun.addColorStop(1,'#ffffed00');fill(sun,0,0,1760,267)
  for(let i=0;i<68;i++){
    const x=random()*1760,y=48+random()*108
    c.fillStyle='#ffffef44';c.beginPath();c.ellipse(x,y,10+random()*140,random()*2.1,.003,0,Math.PI*2);c.fill()
  }
  function pine(x:number,base:number,h:number,color:string){
    c.fillStyle=color;c.beginPath()
    for(let i=0;i<64;i++){
      const t=.03+random()*.95,width=(i%2?1:-1)*(.013+.171*t)*(.55+.45*random())
      const y=base-h+h*t;c.moveTo(x,y-.06*h)
      for(let j=0;j<=8;j++){
        const px=width*h*j/8
        c.lineTo(x+px,y+Math.abs(px)*.72-random()*.03*h);c.lineTo(x+px,y+Math.abs(px)*.72)
      }
      c.lineTo(x,y+.044*h)
    }
    c.fill();c.fillRect(x-h*.006,base-h,h*.012,h)
  }
  const colors=['#b3cfd0','#a0c0bf','#73a59f','#417a72']
  for(let layer=0;layer<4;layer++){
    const color=colors[layer]
    for(let x=0;x<1760;x+=2){
      const y=126+layer*30+Math.sin(x*.009+layer*1.1)*23+Math.sin(x*.023+layer*1.5)*7
      fill(color,x,y,2,251-y)
      if(x%4===0)pine(x,y+9,8+random()*(5+layer*7),color)
    }
  }
  wash(245,295,['#e0eee4','#6fa4a0','#3f766f','#265c54'])
  for(let i=0;i<2500;i++)fill(random()>.7?'#fff9d562':'#31605a39',random()*1760,245+random()*295,random()*65,.5+random()*1.5)
  for(const side of [-1,1]){
    c.save();c.translate(880,0);c.scale(side,1)
    for(const [y,col] of [[385,'#639890'],[433,'#32665c'],[486,'#1c5047']] as const){
      for(let i=0;i<135;i++){
        const x=280+random()*600
        const base=y-60*Math.sin((x-260)*.007)
        pine(x,base,(.36+random()*.64)*Math.min(365,(x-250)*1.67),col)
        fill(col,x,base-33,28,240)
      }
    }
    c.restore()
  }
  const mist=c.createRadialGradient(861,51,10,861,51,440)
  mist.addColorStop(0,'#fffdf4e1');mist.addColorStop(1,'#fffbe700');fill(mist,0,0,1760,540)
  wash(340,200,['#17463e00','#12372fbd','#0c332c'])
  return a
}

export function logo(){
  const a=document.createElement('canvas');a.width=896;a.height=216
  const c=a.getContext('2d')!;c.scale(2,2);c.translate(33,10)
  c.beginPath();c.arc(72,22,13,0,Math.PI*2);c.fillStyle='#d86136';c.fill()
  c.fillStyle='#153d36';c.beginPath();c.moveTo(0,77);c.lineTo(48,10);c.lineTo(86,77);c.lineTo(65,77);c.lineTo(47,44);c.lineTo(24,77);c.fill()
  c.beginPath();c.moveTo(34,77);c.lineTo(47,58);c.lineTo(57,77);c.fill()
  c.font='italic 900 96px Barlow Condensed';c.textBaseline='alphabetic';c.fillText('SALIPELI',96,78,283)
  return a
}
