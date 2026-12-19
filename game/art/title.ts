// The title screen is a 2x pixel matte, wider than the playfield for long phones.
function paint(w:number,h:number) {
  const a=document.createElement('canvas'); a.width=w; a.height=h
  const ctx=a.getContext('2d')!
  const box=(color:string,x:number,y:number,width:number,height:number)=>{
    ctx.fillStyle=color; ctx.fillRect(Math.floor(x),Math.floor(y),Math.ceil(width),Math.ceil(height))
  }
  return {a,box,ctx}
}

export function skyline(){
  const {a,box,ctx}=paint(880,270)
  let seed=801
  const rnd=(n:number)=>Math.floor((seed=(seed*16807)%2147483647)/2147483647*n)
  const sky=ctx.createLinearGradient(0,0,0,167)
  ;['#302567','#6b4298','#c65799','#f97087','#ffae68','#ffe186'].forEach((c,i)=>sky.addColorStop(i/5,c))
  ctx.fillStyle=sky;ctx.fillRect(0,0,880,270)
  for(let i=0;i<160;i++){
    const x=rnd(880), y=rnd(74)
    box('#ffe9cea6',x,y,1,1)
    if(i%14===0){box('#ffebc7',x-1,y,3,1);box('#ffebc7',x,y-2,1,5)}
  }
  for(let i=0;i<56;i++){
    const x=rnd(880), y=38+rnd(100),w=14+rnd(72)
    const c=y<80?'#a45098':'#f26586'
    for(let j=0;j<5;j++)box(c,x+rnd(w/2),y-j*2,w-j*w/6,2)
    box('#ffb27c',x+9,y+2,w,1); box('#ff977b',x-5,y+4,w/2,1)
  }
  // Successive city planes, roof machinery, aerials, and office lights.
  for(let layer=0;layer<3;layer++){
    const c=['#9f4c88','#52336f','#292051'][layer]
    for(let x=0;x<880;){
      const w=10+rnd(22),y=111+layer*19+rnd(36)-Math.min(22,Math.abs(440-x)/10)
      box(c,x,y,w,120);box(c,x+5,y-4,6,4)
      if(rnd(3)===0){box(c,x+6,y-18,1,18);box('#ffcb88',x+6,y-18,1,1)}
      box(['#d4628b','#97508c','#5f387c'][layer],x<440?x+w-3:x,y,3,93)
      for(let u=x+4;u<x+w-4;u+=4)for(let v=y+3;v<185;v+=5){
        if(rnd(3)===0)box(rnd(4)?'#ffa468':'#fc6682',u,v,2,2)
      }
      x+=w-1
    }
  }
  // The ironwork frames the selection like a rooftop weight room.
  for(const dir of [-1,1]){
    ctx.save();ctx.translate(440,0);ctx.scale(dir,1)
    for(let x=191;x<450;x+=75){
      const ink='#241b4a'
      for(let y=0;y<180;y++){
        box(ink,x+(y%24<12?y%12:12-y%12),y,3,1)
        box(ink,x+12-(y%24<12?y%12:12-y%12),y,2,1)
        if(y%12===0)box(ink,x-1,y,17,2)
      }
      box(ink,x-2,0,4,184);box(ink,x+12,0,4,184);box('#85447a',x-2,0,1,179)
      for(let u=0;u<75;u++){
        box(ink,x+u,48+Math.sin(u*Math.PI/75)*16,1,2)
        box(ink,x+u,48+Math.sin(u*Math.PI/75)*11,1,1)
      }
      for(let u=0;u<4;u++){
        box(ink,x-5+u*6,72,7,12);box('#ff965c',x-4+u*6,73,5,7);box('#fff8b7',x-3+u*6,74,3,5)
      }
    }
    ctx.restore()
  }
  box('#151432',0,174,880,96);box('#f2648e',0,174,880,1);box('#4e3169',0,175,880,3)
  for(let y=179;y<270;y++){
    for(let i=-20;i<=20;i++)box('#392257',440+i*(22+(y-179)*.92),y,2,1)
  }
  for(const y of [181,186,194,207,229,266])box('#392257',0,y,880,1)
  const fade=ctx.createLinearGradient(0,175,0,268);fade.addColorStop(0,'#14112922');fade.addColorStop(1,'#100d27cb');ctx.fillStyle=fade;ctx.fillRect(0,175,880,95)
  return a
}

const letters:Record<string,string[]>={
  S:['111111','111111','110000','111110','011111','000011','111111','111111'],
  A:['011110','111111','110011','110011','111111','111111','110011','110011'],
  L:['11000','11000','11000','11000','11000','11000','11111','11111'],
  I:['111','111','111','111','111','111','111','111'],
  P:['111110','111111','110011','110011','111111','111110','110000','110000'],
  E:['111111','111111','110000','111110','111110','110000','111111','111111']
}
export function logo(){
  const {a,box}=paint(224,54),ink='#170f36'
  box(ink,0,20,224,11); box('#8483b2',1,22,222,7);box('#fff4da',1,22,222,2)
  for(const i of [0,1,2])for(const d of [-1,1]){
    const x=d===1?5+7*i:212-7*i, y=13-i*4,h=25+i*8
    box(ink,x,y,8,h); box('#534986',x+1,y+2,6,h-4);box('#9894cd',x+1,y+2,2,h-7)
    box('#e6eeff',x+1,y+3,5,3);box('#302859',x+1,y+h-8,6,6);box('#ff658d',x+1,y+h-5,4,2)
  }
  const stamp=(dy:number,pad:number,fill:string[])=>{
    let x=18
    for(const ch of 'SALIPELI'){
      const glyph=letters[ch]
      for(let y=0;y<32;y++)for(let k=0;k<glyph[0].length;k++)if(glyph[y>>2][k]==='1'){
        box(fill[Math.floor(y*fill.length/32)],x+k*4+Math.floor((32-y)/4)-pad,6+y-pad+dy,4+pad*2,1+pad*2)
      }
      x+=glyph[0].length*4+3
    }
  }
  for(let i=9;i>=0;i--)stamp(i,3,[ink])
  for(let i=6;i>0;i--)stamp(i,0,[i>3?'#ab2255':'#fa4b44'])
  stamp(0,0,['#fffde0','#fff5a5','#ffe778','#ffda49','#ffbe2e','#ffaf27','#ff9630','#ff852f'])
  for(const [x,y] of [[38,6],[191,27],[120,8]]){
    box('#fffeec',x-4,y,9,1);box('#fffeec',x,y-5,1,11);box('#fffeec',x-1,y-1,3,3)
  }
  return a
}
