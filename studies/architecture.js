import { Reflector } from 'three/addons/objects/Reflector.js'
import { T,scene,paint,flat,mat,group,box,cyl,line,ring,face,shadow,pi,sides,rand,metal,iron,black,white,point } from './studio.js'
const amber=flat(0xff8048,{toneMapped:false}), ice=flat(0x84eeff,{toneMapped:false})
function grain(c,w,h,strength){
  const image=c.getImageData(0,0,w,h),d=image.data
  for(let i=0;i<d.length;i+=4){const n=(rand()+rand()-1)*strength;d[i]+=n;d[i+1]+=n;d[i+2]+=n}
  c.putImageData(image,0,0)
}
const floor=paint(2048,2048,(c,w,h)=>{
  c.fillStyle='#1b1c23';c.fillRect(0,0,w,h)
  for(let i=0;i<w;i+=128)for(let j=0;j<h;j+=128){
    const v=62+rand()*7;c.fillStyle=`rgb(${v},${v+4},${v+9})`;c.fillRect(i,j,126,126)
    c.fillStyle='#ffffff22';c.fillRect(i,j,126,1);c.fillRect(i,j,1,126)
  }
  for(let i=0;i<400;i++){
    const x=rand()*w,y=rand()*h;c.save();c.translate(x,y);c.rotate(rand()*pi)
    c.fillStyle=i%2?'#ffffff09':'#08091718';c.fillRect(0,0,rand()*46,3);c.restore()
    if(i%5===0)for(let j=0;j<95;j++){c.fillStyle='#eae6d82a';c.fillRect(x+(rand()-.5)*rand()*90,y+(rand()-.5)*rand()*70,1.5,2)}
  }
  grain(c,w,h,28)
  for(let i=0;i<110000;i++){c.fillStyle=i%3?'#14192182':'#b6b6b956';c.fillRect(rand()*w,rand()*h,1.6,1.6)}
  c.strokeStyle='#ddd4b754';c.lineWidth=3;c.strokeRect(43,43,w-86,h-86);c.setLineDash([4,18]);c.strokeRect(53,53,w-106,h-106)
})
box(scene,black,0,-.18,0,12.22,.33,12.22,.04)
face(scene,mat(0xffffff,.12,.59,{map:floor,bumpMap:floor,bumpScale:.18}),0,0,0,12,12).rotation.x=-pi/2
for(const angle of [0,pi/2]){
  const p=group(0,0,0,angle)
  box(p,iron,0,-.04,6.02,12.18,.08,.08);box(p,angle?ice:amber,0,-.16,6.115,12.2,.025,.025)
  box(p,0x141725,0,-2.8,5.72,11.8,5,.28)
  for(let j=-6;j<=6;j+=2){box(p,iron,j,-2.85,5.93,.15,5.1,.2);if(j<6)for(const k of sides)line(p,black,[j,-1.65+k*1.2,5.95],[j+2,-1.65-k*1.2,5.95],.1,.13)}
}
const wall=paint(2048,768,(c,w,h)=>{
  c.fillStyle='#282931';c.fillRect(0,0,w,h)
  for(let i=0;i<h;i+=32)for(let j=(i%64?-48:0);j<w;j+=96){const a=55+rand()*12;c.fillStyle=`rgb(${a},${a+4},${a+10})`;c.fillRect(j,i,93,29);c.fillStyle='#ffffff1f';c.fillRect(j,i,93,2)}
  grain(c,w,h,34)
})
const brick=mat(0xffffff,0,.9,{map:wall,bumpMap:wall,bumpScale:.3})
const left=group(0,0,0,pi/2)
for(const [p,x,w] of [[scene,0,12],[left,4.2,3.6]]){
  box(p,black,x,2.3,-6.145,w,4.6,.26);face(p,brick,x,2.3,-6.005,w,4.6)
  box(p,iron,0,.14,-5.94,12,.28,.15);box(p,black,0,.3,-5.94,12,.035,.17)
  for(let i=-6;i<6;i++)shadow(p,i+.5,-5.94,3.4,1.15)
}
// The distant city uses a de-skewed canvas so the horizon stays level in the orthographic shot.
const skyline=paint(1248,960,(c,w,h)=>{
  c.transform(2.42,1.21,0,3.1,-151,-586)
  const g=c.createLinearGradient(0,-30,0,370)
  for(const [p,color] of [[0,'#576096'],[.28,'#d46980'],[.49,'#ffac62'],[.66,'#ffd483'],[1,'#db6164']])g.addColorStop(p,color)
  c.fillStyle=g;c.fillRect(0,-300,800,1100)
  for(let i=0;i<120;i++){c.fillStyle=i%2?'#ffe29730':'#ff936a49';c.fillRect(rand()*660,rand()*240,rand()*140,rand()*2.5)}
  c.fillStyle='#fffee4';c.beginPath();c.arc(294,183,44,0,pi*2);c.fill()
  for(let i=0;i<3;i++){
    const color=['#be6864','#82465a','#473249'][i]
    for(let x=0;x<660;){const y=230+38*i-rand()**2*85-rand()*28,ww=8+rand()*24+i*6
      c.fillStyle=color;c.fillRect(x,y,ww,450);c.fillRect(x+ww*.25,y-4,ww*.43,5)
      if(rand()>.62)c.fillRect(x+6,y-31,1.5,35)
      c.fillStyle='#ffa55752';c.fillRect(x+(x<240?ww-4:0),y,4,420)
      for(let k=0;k<ww-6;k+=5)for(let j=0;j<180;j+=6)if(rand()>.67){c.fillStyle=rand()>.2?'#ffbc7966':'#ffe78aaa';c.fillRect(x+k+3,y+j+5,2.5,3)}
      x+=ww+1
    }
  }
  c.strokeStyle='#674052';c.lineWidth=1.3
  for(let i=0;i<7;i++){const x=344+rand()*85,y=91+rand()*44;c.beginPath();c.moveTo(x-6,y-3);c.lineTo(x,y);c.lineTo(x+4,y-4);c.stroke()}
})
face(left,flat(0xffffff,{map:skyline,toneMapped:false}),-1.8,2.59,-6.13,8.48,4.2)
box(left,iron,-1.8,.28,-6.05,8.5,.56,.21);box(left,metal,-1.8,.6,-5.96,8.5,.085,.36)
for(let i=0;i<=12;i++)box(left,black,-6+i*.7,2.57,-6.02,i%4?.041:.12,4.04,.13)
for(const y of [1.44,3.72,4.59])box(left,black,-1.8,y,-6,8.5,.068,.14)
for(const x of [-5.95,-3.2,-.4,2.4]){
  box(left,iron,x,2.29,-5.91,.13,4.58,.16)
  for(const y of [.75,3.63]){box(left,black,x,y,-5.83,.2,.32,.06);for(const s of sides)cyl(left,metal,x,y+s*.1,-5.79,.023,.025,'z',6)}
}
for(const [p,x] of [[left,5.86],[scene,-.58],[scene,4.53],[scene,5.94]]){
  box(p,iron,x,2.3,-5.87,.22,4.6,.27);box(p,black,x,2.3,-5.72,.28,4.6,.055)
  for(const y of [.5,2.93,4.08]){box(p,iron,x,y,-5.67,.31,.23,.05);for(const k of sides)cyl(p,metal,x+k*.096,y,-5.63,.026,.025,'z',6)}
}
// Clock and flag in the deadlift bay.
const clock=paint(384,384,c=>{
  c.fillStyle='#f8ead1';c.fillRect(0,0,384,384);c.translate(192,192)
  for(let j=0;j<60;j++){c.fillStyle='#1a1b21';c.fillRect(-3,-177,j%5?3:7,j%5?9:25);c.rotate(pi/30)}
  c.fillRect(-6,-122,12,132);c.rotate(-1.97);c.fillRect(-7,-90,14,98);c.rotate(4.2);c.fillStyle='#f74a23';c.fillRect(-3,-143,6,173)
})
cyl(left,iron,4.93,1.95,-5.9,.43,.14,'z',64);ring(left,metal,4.93,1.95,-5.825,.404,.019,'z')
const dial=new T.Mesh(new T.CircleGeometry(.394,64),flat(0xffffff,{map:clock}));dial.position.set(4.93,1.95,-5.815);left.add(dial)
box(left,black,3.54,1.95,-5.962,1.49,1.01,.08);box(left,white,3.54,1.95,-5.91,1.35,.86,.04)
box(left,0x104e99,3.38,1.95,-5.88,.23,.86,.022);box(left,0x104e99,3.54,1.95,-5.88,1.35,.23,.023)
box(left,amber,4.18,1.16,-5.92,2.81,.035,.09)
for(const x of [-4.85,-3.76,-2.67]){
  const a=group(x,1.68,-5.85);const m=x===-3.76?0x126779:0x963427
  box(a,m,0,0,0,.84,1.32,.05);box(a,0xf4ae54,0,-.55,.031,.84,.05,.01)
  for(const s of sides){box(a,0xf4ae54,.105*s,.18,.034,.09,.4,.015).rotation.z=s*.38;box(a,0xf4ae54,s*.16,-.25,.034,.22,.035,.01)}
  cyl(a,metal,0,.69,0,.02,.99,'x')
}
box(scene,ice,-3.2,2.52,-5.84,4.5,.048,.105);point(scene,0x3edcff,-3.2,2.47,-5.55,2.2,2.5)
for(const y of [2.84,3.07,3.73]){
  cyl(scene,iron,-.2,y,-5.73,.063,11.5,'x');for(let x=-5.66;x<6;x+=1.65)cyl(scene,metal,x,y,-5.73,.072,.056,'x')
}
for(const x of [4.97,5.27,5.66]){cyl(scene,metal,x,2.3,-5.68,.07,4.6);for(let y=.58;y<4.5;y+=1.14)cyl(scene,iron,x,y,-5.68,.088,.08)}
const reflect=new Reflector(new T.PlaneGeometry(4.68,1.98),{textureWidth:1440,textureHeight:900,color:0x8296a5})
reflect.position.set(1.98,1.48,-5.77);scene.add(reflect)
for(let i=0;i<=5;i++)box(scene,metal,-.36+i*.936,1.48,-5.739,.027,1.99,.034)
for(const y of [.45,2.51]){box(scene,black,1.98,y,-5.75,4.76,.1,.2);box(scene,ice,1.98,y,-5.635,4.7,.035,.025)}
box(scene,black,1.98,3.06,-5.66,4.76,.99,.17)
for(let x=-.32;x<4.33;x+=.087)box(scene,0x744026,x,3.06,-5.54,.055,.97,.08)
const sign=paint(1024,210,(c,w,h)=>{
  c.fillStyle='#fff7e5';c.font='italic 1000 190px Arial';c.textAlign='center';c.fillText('S I S U',w*.57,173)
  c.transform(1,0,-.34,1,0,0);c.fillStyle='#ff7628';for(let i=0;i<3;i++)c.fillRect(133+i*47,39,34,135)
})
face(scene,flat(0xffffff,{map:sign,transparent:true,toneMapped:false}),1.98,3.06,-5.46,4.25,.92)
for(const x of [.36,2,3.6])point(scene,0xff7a26,x,3.07,-5.18,.96,1.45)
