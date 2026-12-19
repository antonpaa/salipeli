import { machines } from './weights.js'
// Work at double print resolution. Coordinates are in the game's 960×540 space.
const cv=document.querySelector('canvas'), c=cv.getContext('2d'); c.scale(10/3,10/3)
c.lineJoin='round'; c.lineCap='round'
const K='#10102a', N='#292848', B='#44477a', L='#848db2', A='#15decf', T='#137791', F='#fff4d2', O='#ff6037', R='#be3245', Y='#ffbd4d', W='#fffee4', H='#8afdff'
let seed=7134; function rnd(n=1){seed=(seed*1664525+1013904223)>>>0; return seed*n/4294967296}
function path(a){if(typeof a==='string')return new Path2D(a); const p=new Path2D(); p.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)p.lineTo(a[i],a[i+1]); return p}
function finish(p,f,s,w){if(f){c.fillStyle=f;c.fill(p)} if(s&&w){c.lineWidth=w;c.strokeStyle=s;c.stroke(p)}return p}
function p(a,f=K,s=null,w=1.5){const q=path(a);q.closePath();return finish(q,f,s,w)}
function line(a,s=K,w=1){finish(path(a),null,s,w)}
function box(x,y,w,h,f,s,t=1.6,r=0){const q=new Path2D();q.roundRect(x,y,w,h,r);return finish(q,f,s,t)}
function el(x,y,rx,ry,f,s,t=1.6,a=0){const q=new Path2D();q.ellipse(x,y,rx,ry,a,0,2*Math.PI);return finish(q,f,s,t)}
function at(x,y,fn,sx=1,sy=1,sl=0,r=0){c.save();c.translate(x,y);c.rotate(r);c.transform(sx,sl,0,sy,0,0);fn();c.restore()}
function clip(q,fn){c.save();c.clip(q);fn();c.restore()}
function alpha(a,fn){c.save();c.globalAlpha*=a;fn();c.restore()}
function grad(x,y,u,v,...cols){const g=c.createLinearGradient(x,y,u,v);cols.forEach((col,i)=>g.addColorStop(i/(cols.length-1),col));return g}
function dots(ink,rad=0.9,d=5){const tile=document.createElement('canvas');tile.width=tile.height=d*4;const z=tile.getContext('2d');z.fillStyle=ink; for(const x of [d,3*d]){z.beginPath();z.arc(x,x,rad*4,0,Math.PI*2);z.fill()} const pat=c.createPattern(tile,'repeat');pat.setTransform(new DOMMatrix().scale(.25));return pat}
const screen=dots(K,.85,5),faint=dots('#17153a52',.56,4),lit=dots('#fffdba8a',.67,5)
function txt(str,x,y,h,f,w,sw=0,sc=K){c.save();c.font=`1000 ${h}px Arial, sans-serif`;c.textBaseline='alphabetic';c.translate(x,y);if(w)c.scale(w/c.measureText(str).width,1);if(sw){c.strokeStyle=sc;c.lineWidth=sw;c.strokeText(str,0,0)} c.fillStyle=f;c.fillText(str,0,0);c.restore()}
function sparkle(x,y,s,col=W){at(x,y,()=>p([-12,0,-1,-.9,2,-9,1,-1,10,0,1,1,-2,8,-1,1],col),s,s,0,-.23)}
function hatch(x,y,n,h,col=K,g=3){for(let i=0;i<n;i++){let a=x+g*i,b=h*(rnd(.4)+.65);p([a,y,a+g*.52,y,a+b*.55,y-b],col)}}
function bolt(x,y,r=1.45){el(x,y,r,r,L,K,.6);line([x-r*.46,y-r*.35,x+r*.22,y-r*.5],W,.65)}
// Cutaway of an old tram depot, with the city and harbour behind it.
box(0,0,960,540,K)
for(let flip of [0,1]) at(flip*960,0,()=>{
 p([0,263,480,488,480,560,0,560],grad(0,298,0,550,N,'#181634',K))
 p([0,264,480,506,480,540,331,540,0,338],screen)
 for(let i=0;i<6;i++)at(i*92,306+i*46,()=>{
  line([0,9,92,159,92,46,0,105,0,4],K,11);line([2,13,92,159],B,1);line([0,105,92,46],B,.7)
  box(-5,2,13,245,N,K,3);box(-4,3,3,180,B);box(5,10,5,200,K);box(-6,5,15,20,N,K,2);bolt(0,19)
 })
 p([0,286,480,518,480,536,0,310],N,K,3);line([0,296,478,531],B,2)
 for(let j=0;j<19;j++) {let y=329+j*12;el(122+(j%2)*1.5,y,j%2?1.4:3.3,7,null,K,3);line([120+(j%2)*2,y-3,120+(j%2)*2,y+1],B,1.1)}
},flip?-1:1)
const sky=p([0,0,395,0,396,169,0,337],grad(0,0,0,246,'#533373','#d43c5f',O,'#ffae4d','#f34843'))
clip(sky,()=>{
 box(0,0,395,102,grad(0,0,0,102,'#27175399','#c33e5400'));box(0,0,395,68,faint)
 el(147,108,60,60,grad(0,40,0,168,W,'#ffe885'))
 for(let i=0;i<57;i++){let x=rnd(340),y=rnd(151);p([x,y,x+24+rnd(90),y,x+13,y+rnd(2)],i%3?'#fff59c9a':'#ff725199')}
 p('M0 85L57 82 38 80 77 76 0 76 M110 32L263 29 225 27 264 21 289 23 320 19 380 26 367 32 M0 99L42 98 59 106 136 108 0 108','#ff8150')
 for(let layer=0;layer<3;layer++){
  const col=['#cb4252','#84335b','#37274f'][layer];let x=-5
  while(x<340){let w=9+rnd(27), y=155+36*layer-rnd(40)-Math.abs(140-x)*.21;x+=w-3;box(x-w,y,w,182,col);box(x-10,y-rnd(13),6,17,col);if(rnd()<.3)line([x-7,y-28,x-7,y],col,1.15)
   for(let a=0;a<10;a++)for(let b=0;b<w-6;b+=5)if(rnd()<.23)box(x-w+b+2,y+4+a*6,rnd(2)+1,1.3,layer===0?Y:O)
  }
  if(!layer){p('M187 145V114L195 110 Q196 98 205 97 L208 87 211 97 Q220 99 221 110 L230 115 V144Z',col);line([208,84,208,98],col,1.2);line([205,87,211,87],col,.9)
   for(let x of [64,253]){line([x,140,x,73,x+43,73],col,4);line([x-15,74,x+4,63,x+30,74,x+30,95],col,1);line([x+6,75,x+6,120],col,1.6);box(x+27,94,5,3,col)}
  }
 }
 // Dome, belfries and twin harbour cranes in warm haze.
 at(216,126,()=>{
  const shade='#a53756';p('M-24 6V-10H-20V-20L-17 -28 -14 -20V-13H-10V-21 Q-10 -32 -2 -33 L0 -40 2 -33Q11 -32 11 -21 V-12H14V-20L17 -28 20 -20V-10L24 -9V6Z',shade);line([0,-42,0,-32],shade,1.2);line([-2,-40,2,-40],shade,1.2)
  line([-10,-20,10,-20,-10,-20,1,-23,10,-20],O,.6)
  for(let x=-18;x<23;x+=5)box(x,-5,1.3,5,Y)
 })
 at(72,147,()=>{const shade='#933359';line([0,0,0,-49,3,-49,3,0],shade,1.2);line([-16,-48,51,-48],shade,2.3);line([-13,-48,2,-56,31,-48,31,-36],shade,.84);box(-16,-46,9,5,shade);box(29,-36,4,2,shade);line([-7,-48,-7,-44,1,-44],shade,1);for(let j=0;j<6;j++)line([0,-42+j*6,3,-48+j*6],shade,.64)})
 p([38,255,339,28,339,51], '#ffcf8c36');p([68,239,323,46,327,47],'#ffdf9355')
 for(let x of [38,108,184,259,319]) {line([x,0,x,300],K,5);line([x+2,0,x+2,277],O,.9)}
 for(let y of [121,204,282]){line([0,y,340,y-170],K,6);line([0,y+2,340,y-168],R,1)}
 line('M0 33Q170 105 319 -22 M0 49Q130 97 310 -26',K,2.6)
})
// Walls use local, sheared coordinates. Brick faces and chipped mortar.
function brick(w,light){box(0,-242,w,242,light?B:N,K,3);for(let j=0;j<18;j++){
 let y=-14*(j+1);for(let x=-31*(j%2);x<w;x+=62){let a=Math.max(0,x),b=Math.min(w,x+62);box(a,y,b-a,14,[B,N,L,'#614567'][Math.floor(rnd(4))]+'49',K,.94);line([a+1,y+1,b-10,y+1],'#9893ba5c',.64);if(rnd()<.5)box(a,y,b-a,14,faint)}
 }box(0,-16,w,16,K);box(0,-13,w,2,light?O:A);box(0,-7,w,1.2,B)
 for(let i=0;i<450;i++){let x=rnd(w),y=-rnd(200);p([x,y,x+rnd(6),y,x,y+rnd(2.5)],i%3?'#0b0a2466':'#ffe8a738')}
}
at(322,160,()=>{
 brick(158,true);box(12,-76,75,49,K);box(16,-74,70,43,F,K,2);box(36,-73,11,41,'#1a5296');box(17,-57,68,10,'#1a5296');p([16,-30,86,-74,86,-30],faint);box(14,-27,70,2.5,O)
 el(117,-47,21,21,K);el(115,-49,19,19,F,K,2);el(115,-49,16.8,16.8,null,R,.8);for(let j=0;j<12;j++) at(115,-49,()=>line([0,-14,0,-11],K,1.3),1,1,0,j*.524)
 line([107,-56,115,-49,124,-59],K,2);line([115,-49,116,-37],O,1.3);el(115,-49,2,2,O,K,.7)
 line([10,-96,130,-96,150,-111],K,6);line([12,-98,132,-98,150,-113],L,1)
},1,1,-.5)
// Hand-inked home club mural: winter bear and custom speed lettering.
function mural(){
 const frame=box(9,-128,171,106,O,K,3);clip(frame,()=>{
 box(9,-128,171,106,faint);el(56,-74,47,47,Y);p([8,-27,180,-102,180,-29],R);p([15,-47,180,-100,83,-51,168,-68,160,-33,13,-24],screen)
 for(let i=0;i<19;i++){let x=16+rnd(140),y=-122+rnd(108);p([x,y,x+100,y-32,x+21,y-3],i%2?F:K)}
 at(10,-105,()=>{
 p('M9 78L20 59 7 58 13 49 4 45 12 42 8 29 24 25 31 18 48 13Q59 -3 69 11L72 21 86 26 81 27 102 39 89 38 111 64 96 59 102 83 84 73 83 88 57 96 31 89 46 84 40 79 22 87 24 78Z',F,K,3)
 p('M13 78L25 58 10 56 20 48Q44 36 52 45Q62 54 40 71L23 79 26 72Z');p('M24 67Q31 55 39 59L50 54 43 64 29 69Z',O)
 p('M18 47L23 57 25 46 29 48 32 42 36 45 41 40 48 47 52 42 49 36 27 39 M25 68L29 63 29 68 33 61 35 66 44 62 47 55 48 64 30 73',W,K,1)
 p('M7 32L21 28 17 38 10 38 M27 27L51 18 42 29 37 27 37 32 M55 22Q61 4 68 16L63 25 62 20 M57 28L43 34 54 37 49 30 M60 35L71 43 64 43Q72 55 54 65L64 61 48 77 76 69 68 79 86 71 78 52 92 61 73 32 79 48 M23 37L32 34 29 36')
 p([34,26,42,24,39,28],O);line([10,32,17,30],W,1);p([71,27,97,39,83,36,101,55,84,44,95,69,83,58],A);hatch(42,78,5,9,K,2)
 },.95,.885)
 p([69,-34,88,-85,143,-108,134,-99,184,-116,170,-74,180,-78,161,-44,78,-20]);
 at(81,-40,()=>{c.transform(.96,-.27,-.28,1,0,0);for(let j of [0,1])at(j*35,0,()=>p([0,0,0,-12,7,-12,7,-7,13,-7,13,-17,0,-17,0,-37,20,-37,20,-26,13,-26,13,-30,7,-30,7,-24,20,-24,20,0],F));box(24,-37,7,37,F);p([59,-37,66,-37,66,-7,73,-7,73,-37,80,-37,80,0,59,0],F);p([-5,9,0,4,88,4],O)})
 for(let i=0;i<180;i++){let x=9+rnd(170),y=-126+rnd(104);p([x,y,x+2*rnd(),y-1,x,y+1],i%2?K:F)}
 });box(9,-128,171,106,null,K,3)
}
at(480,81,()=>{
 brick(515,false); at(1,0,mural,.993,1)
 // Freight lift, frosted glass with bright cyan rim.
 box(208,-160,151,163,K);box(215,-115,136,114,T,K,2)
 for(let x of [218,284]){
 box(x,-109,64,108,grad(x,-110,x,-2,H,'#4d9cbd',B),K,2);box(x+3,-105,58,102,null,N,.8)
 p([x+4,-37,x+37,-106,x+59,-106,x+7,-4,x+4,-4], '#efffedad');p([x+16,-5,x+60,-96,x+60,-85,x+23,-5],H)
 box(x+4,-23,56,19,faint);box(x,-109,2,108,A)
 }
 box(215,-118,134,6,A);box(219,-118,126,1.6,W);box(214,-155,137,30,R,K,2);box(217,-152,131,24,O,K,1.4);txt('H I S S I',232,-133,20,W,78,1.7,R);p([318,-141,324,-148,330,-141],F);p([328,-140,334,-133,340,-140],F)
 box(226,-172,108,10,K);for(let j=0;j<5;j++)box(227,-171+j*2,105,1,L)
 for(let x of [383,408,463]){box(x,-286,11,285,K);box(x+2,-287,6,286,B);box(x+3,-280,1.4,275,L);for(let j=0;j<5;j++)box(x-2,-34-j*60,15,5,B,K,1.5)}
 el(393,-80,13,13,null,K,5);el(393,-80,13,13,null,O,2.4);line([380,-80,406,-80,393,-80,393,-93,393,-67],O,2.6);el(393,-80,4,4,R,K,1.7)
 line('M335 -300 Q360 -130 510 -136 M295 -300 Q360 -128 510 -115',K,3)
},1,1,.5)
function column(x,y,ref){at(x,y,()=>{box(-10,-340,20,341,N,K,3);box(-8,-340,2,340,ref);box(4,-340,4,340,K);for(let j=0;j<5;j++){let a=-11-68*j;box(-10,a,20,12,B,K,2);bolt(-5,a+6);bolt(5,a+6);line([-9,a+1,7,a+1],L,1)}})}
for(let [x,y] of [[30,294],[321,159],[479,81],[667,175],[848,265],[923,295]])column(x,y,x<500?O:T)
// Deck edge with neon strip, wear, truss plates.
for(let b of [0,1])at(480,509,()=>{box(-435,0,435,14,N,K,2.5);box(-423,3,422,3,b?A:O);box(-423,3,422,1,F);for(let i=1;i<9;i++){let x=-i*54;box(x,1,8,11,N,K,1.3);bolt(x+4,7)}},b?-1:1,1,.5)
const floor=p([48,293,480,77,912,293,480,509],grad(160,120,808,391,'#895476','#9a7892','#717aa3','#596491','#39395f'),K,3)
clip(floor,()=>{
 // Shafts from the west-facing windows.
 const beam=grad(260,160,540,427,'#ff975fdb','#ffb66879','#ffe8ae0d');
 for(let i=0;i<4;i++){let x=60+i*68,y=294-.5*x+25;p([x,y,x+61,y-30,x+512,y+161,x+437,y+205],beam);p([x,y,x+302,y+144,x+311,y+141],'#ffe6ad4d')}
 p([0,311,482,70,969,315,836,342,583,201,560,202,441,135,453,132,420,120,90,292,126,310,132,329],'#16153967');p([0,311,482,70,969,315,837,331,474,107,93,291],faint)
 p([661,200,816,243,535,384,486,367],grad(766,216,578,344,'#3cf8f674','#85fffc00'))
 for(let j=0;j<14;j++)for(let i=0;i<14;i++){
 let x=480+(i-j)*32,y=77+(i+j)*16
 p([x,y,x+32,y+16,x,y+32,x-32,y+16],rnd()<.4?'#211c3c0f':'#fff0cc09','#14153580',.7);line([x-29,y+15.5,x,y+1,x+25,y+13.6],'#fff6da44',.66)
 if(rnd()<.15) p([x-29,y+16,x,y+3,x+30,y+16,x,y+30],faint)
 }
 for(let i=0;i<2000;i++){let x=rnd(960),y=rnd(510),l=rnd()**5*13;p([x,y,x+1+l,y+.46*l,x-.82,y+.9],i%3?'#11113054':'#ffedb577')}
 for(let flip of [-1,1])at(480,497,()=>{line([0,0,396,-198],F,1);line([0,-4,380,-194],K,.65);for(let i=0;i<23;i++){let x=i*16;line([x,-x*.5,x+5,-x*.5+2],F,1)}},flip)
})
machines({c,K,N,B,L,A,T,F,O,R,Y,W,H,rnd,p,line,box,el,at,clip,alpha,grad,screen,faint,lit,txt,sparkle,hatch,bolt})
// Print tooth over both colour plates and ink.
const page=c.getImageData(0,0,cv.width,cv.height), data=page.data
for(let i=0;i<data.length;i+=4){const value=(rnd()-.5)*22; for(let j=i;j<i+3;j++)data[j]+=value}
c.putImageData(page,0,0);window.finished=true
