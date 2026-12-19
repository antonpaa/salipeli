// The line art is drawn in layers, back to front. Each station has its own foot anchor.
export function machines({c,K,N,B,L,A,T,F,O,R,Y,W,H,rnd,p,line,box,el,at,clip,alpha,grad,screen,faint,lit,txt,sparkle,hatch,bolt}){
const cool=[A,T,H], hot=[O,R,'#ffb161'], lemon=[Y,'#cc5b22','#ffe7a6'], ice=['#509ff2','#344aaf','#9aedff'], graphite=[B,N,L]
function contact(w,h,d=72){
 const shape=[-w*.9,-h*.67,-w*.58,-h*1.65,-w*.31,-h*1.62,-w*.12,-h*2,w*.74,-h*1.33,w*.83,-h*1.09,w+d*.74,-h*.27+d*.22,w*.67+d*.41,d*.32,w*.79+d*.43,d*.4,w*.45+d*.23,d*.26,-w*.48,-1,-w*.52,-4,-w*.89,-h*.5];
 p(shape,'#1714337f');p(shape,faint);p([-w*.95,-h*.76,-w*.7,-h*1.43,0,-2*h,w*.79,-1.39*h,w,-.65*h,w*.41,0,-w*.45,0],'#0c0b1fcf')
}
function tube(x,y,u,v,w=7,col=L,light=F,shadow=B){
 let l=Math.hypot(x-u,y-v);at(x,y,()=>{
 box(-1,-w*.5,l+2,w,col,K,w>4?2.5:1.35,1);box(0,-w*.5+1,l,w*.21,light);box(0,w*.09,l,w*.38,shadow);if(l>14) p([l*.17,-w*.51+1.4,l*.73,-w*.51+1.4,l*.32,1],W)
 if(l>28){line([3,w*.35,l-2,w*.35],K,.62);line([l-7,-w*.5,l-7,w*.5],K,.8)}
 },1,1,0,Math.atan2(v-y,u-x))
}
function foot(x,y,w=20){p([x-w/2,y-1,x-3,y-6,x+w/2,y-2,x+w/2,y+2,x+3,y+5,x-w/2,y+3],N,K,2);p([x-w/2,y-1,x-3,y-5,x+w/2,y-2,x+3,y+2],B);line([x-w/2,y-1,x+3,y+2],L,.85);bolt(x,y-2,.95)}
function hoop(x,y,r,col=graphite,face=-1,h=.5,th=.33,hub=true){
 // Positive y is always the exposed end of a bar. The major diameter lies normal to its axis.
 at(x,y,()=>{
  const [clr,sh,hi]=col,t=r*th
  el(-t,0,r*.69,r,K,K,2.3);box(-t,-r,t,r*2,sh);p([-t,-r,-t-r*.42,-r*.74,-t-r*.62,-r*.29,1,-r*.34,1,-r],clr);p([-t,-r*.92,-t-r*.53,-r*.57,0,-r*.72,0,-r],hi)
  p([-t-r*.65,r*.32,-t-r*.37,r*.8,0,r*.8,0,r*.59],K)
  el(0,0,r*.69,r,clr,K,r>9?1.9:1.1);el(0,.2,r*.57,r*.84,sh,K,r>9?1.05:.7)
  if(r>=10){p([-.59*r,-r*.37,.29*r,-.8*r,.1*r,-.4*r,-.5*r,.21*r],clr);line(`M${-.56*r},${-.38*r}Q${-.28*r},${-r*1.16} ${r*.33},${-.72*r}`,hi,1.25);line(`M${-.15*r},${r*.82}Q${r*.46},${r*.84} ${.54*r},${r*.26}`,K,1.4)
   for(let i=0;i<3;i++){c.save();c.scale(.69,1);c.rotate(i*Math.PI*2/3+.51);line(`M${-r*.21} ${-r*.55}Q0 ${-r*.63} ${r*.21} ${-r*.55}`,K,.16*r);line([-r*.2,-r*.48,r*.02,-r*.51],hi,.62);c.restore()}
  }else{line([-r*.36,-r*.58,r*.12,-r*.76],hi,1)}
  if(hub){el(0,0,r*.21,r*.32,hi,K,1.2);el(.09*r,0,r*.15,r*.2,K)}
 },face,1,0,Math.atan(h))
}
function loaded(x,y,face,col,r=15){
 hoop(x-face*5,y-2.5,r*.96,graphite,face,face*.5);hoop(x,y,r,col,face,face*.5);hoop(x+face*5,y+2.5,r*.86,graphite,face,face*.5);tube(x+face*5,y+2.5,x+12*face,y+6,5);el(x+12*face,y+6,1.6,2.35,N,K,.97,face*.45)
}
function bar(x,y,u,v){
 const len=Math.hypot(x-u,y-v);at(x,y,()=>{
 tube(0,0,len,0,5);for(let a of [.24,.63]){box(a*len,-1.95,.135*len,3.9,N);for(let i=0;i<6;i++)line([a*len+1.8*i,-1.6,a*len+1.8*i+1,1.4],L,.5);line([a*len,-1.4,(a+.135)*len,-1.4],F,.7)}
 line([.46*len,-1.1,.55*len,-1.1],W,1.2)
 },1,1,0,Math.atan2(v-y,u-x))
}
function platform(){
 contact(73,23,53);p([-76,-41,1,-75,76,-40,76,-34,0,4,-76,-34],N,K,2.5);p([-76,-41,0,-79,76,-41,0,-3],Y,K,2)
 at(0,-79,()=>{c.transform(1,.5,-1,.5,0,0);box(0,0,76,76,'#f3a452',K,1);for(let j=0;j<10;j++){
  box(j*7.6,0,7.6,76,j%3===0?'#ffce71':'#ffb757','#94472a',.56);for(let v=0;v<7;v++){let x=j*7.6+1+rnd(6),y=rnd(59);p([x,y,x+.6,y+2,x,y+4+rnd(12)],'#a752327e')}
 }for(let y of [2,53]){box(2,y,72,21,N,K,1.8);box(2,y,72,21,screen);for(let i=0;i<7;i++)p([3+i*10,y+1,8+i*10,y+1,11+i*10,y+4,6+i*10,y+4],Y);box(3,y+18,69,1.4,Y)}
 })
 p([-45,-24,-37,-32,27,-64,56,-53,46,-49,35,-50,-17,-24,-24,-16],'#18132d95');tube(43,-79,30,-72,5);hoop(35,-75,14,graphite,-1,-.5);hoop(31,-73,15,hot,-1,-.5);hoop(26,-70.5,14,graphite,-1,-.5);bar(26,-70.5,-31,-42);loaded(-31,-42,-1,hot,15);sparkle(11,-66,.61);line([-73,-40,0,-4,74,-41],F,1.2)
}
function pad(a,col=hot,t=6){
 const [f,s,h]=col, [x,y,u,v,q,r,w,z]=a
 p([x,y,u,v,q,r,q,r+t,w,z+t,x,y+t],s,K,2.4);p([w,z,w,z+t,q,r+t,q,r],N);p(a,f,K,1.8);line([x+1,y,u,v+1,q-2,r],h,1.5);line([x+1,y+1,w,z+1,q-1,r+1],s,.9);p([x+2,y,u-2,v+1,(x+w+u+q)/4,(y+z+v+r)/4],h);line([x+3,y+2,w,z+2],F,.76)
}
function rack(){
 contact(57,19,97);for(let x of [28,-30]){
 let y=x>0?-34:-5;foot(x-17,y-8,15);foot(x+17,y+8,16);tube(x-16,y-10,x+17,y+6,8);tube(x-9,y-4,x-9,y-65,9,O,Y,R);tube(x+13,y+4,x+11,y-32,6,B,L,N);tube(x-8,y-22,x+14,y-11,5);tube(x-8,y-33,x+10,y-24,6,N,L,K)
 for(let j=0;j<8;j++) el(x-9,y-60+j*5,1.15,1.3,K)
 tube(x-12,y-64,x-3,y-60,8,O,Y,R);bolt(x-9,y-63);bolt(x-8,y-6)
 }
 tube(-39,-71,19,-100,7,O,Y,R);tube(-37,-66,20,-95,4,N,L,K);tube(-36,-10,19,-38,6,B,L,N)
 for(let i=0;i<2;i++){let x=i?21:-37,y=i?-82:-53;tube(x,y,x+10,y+5,6);tube(x+10,y+5,x+10,y,4)}
 tube(50,-91,36,-84,5);hoop(42,-87,15,graphite,-1,-.5);hoop(38,-85,15,hot,-1,-.5);hoop(33,-82.5,15,graphite,-1,-.5);bar(33,-82.5,-36,-48);loaded(-36,-48,-1,hot);sparkle(9,-73,.89);sparkle(-40,-57,.58)
}
function bench(){
 contact(54,16,73);foot(-42,-10,14);foot(-13,1,16);tube(-42,-12,-11,0,6);tube(-28,-6,-28,-26,7);tube(-27,-11,4,-32,6,N,L,K);tube(-31,-19,27,-48,8,N,L,K);
 for(let x of [-2,36]){let y=x*.5-27;foot(x+4,y+2);tube(x,y,x,y-49,7);tube(x-5,y-46,x+6,y-41,6,ice[0],H,ice[1]);tube(x,y-17,x+12,y-11,5);bolt(x,y-11)}
 at(0,-10,()=>{pad([-28,-20,13,-40.5,39,-27.5,-2,-7],ice);pad([-43,-12,-31,-18,0,-5,-12,1],ice);line([-25,-15,-6,-6],H,.7)})
 tube(36,-10,36,-58,7);tube(31,-55,42,-49,6,ice[0],H,ice[1]);tube(35,-30,41,-26,5,N,L,K);bolt(36,-16)
 tube(-30,-84,-18,-78,5);hoop(-19,-78.5,14,graphite,1);hoop(-15,-76.5,14,lemon,1);hoop(-10,-74,13.5,graphite,1);bar(-10,-74,44,-47);loaded(44,-47,1,lemon,14);sparkle(8,-66,.88)
}
function press(){
 contact(56,19,85);foot(-33,-7);foot(12,-1);foot(43,-17);foot(3,-41);tube(-45,-22,-8,-4,8);tube(-10,-5,49,-35,9);tube(-36,-20,18,-47,6);tube(48,-33,32,-70,8);tube(11,-49,-1,-86,8)
 p([-8,-11,28,-65,40,-60,1,-8],N,K,2);line([-5,-12,28,-60],A,1.8);p([-44,-27,-22,-41,-34,-64,-56,-52],T,K,2.5);pad([-56,-53,-35,-64,-24,-41,-45,-30],cool,4);pad([-43,-29,-30,-35,-6,-23,-19,-17],cool,5);tube(-12,-10,-31,-19,5,N,H,K);tube(-31,-19,-31,-26,4)
 p([-9,-84,1,-89,35,-73,41,-50,30,-44,0,-60],B,K,2);p([-9,-84,25,-68,30,-44,-3,-61],N,K,2);hatch(3,-60,7,12,L,2.5);line([-7,-82,24,-66,28,-45],H,1.35)
 hoop(22,-63,17,cool,1);hoop(27,-60,17,graphite,1);loaded(34,-57,1,cool,16);sparkle(25,-74,.63)
}
function dumbbells(){
 contact(58,18,52);
 function pair(x,y,n,col){at(x,y,()=>{hoop(8,-4,n,col,-1,.5,.54);tube(7,-3,-8,4,3.5);hoop(-8,4,n,col,-1,.5,.67);el(-9,4,n*.21,n*.26,F,K,.86)})}
 for(let x of [-38,38]){let y=x*.5-23;foot(x-15,y+9,17);foot(x+15,y-4,15);tube(x-15,y+8,x+15,y-7,6);tube(x-14,y+8,x+11,y-39,7);tube(x+11,y-38,x+16,y-8,6);bolt(x+10,y-34)}
 for(let j=0;j<2;j++)at(j?-9:7,j?-18:-40,()=>{
 tube(-30,-20,50,20,7,B,L,K);tube(-50,-10,30,30,7,N,L,K)
 for(let i=0;i<5;i++){let x=i*16-32;pair(x,x*.5-4,j?9:7.6,[cool,ice,graphite,hot,lemon][i])}
 line([-48,-8,29,30],K,2.7);line([-48,-9,28,29],L,.9)
 });sparkle(30,-36,.51)
}
function weightStack(x,y,w,h,col){at(x,y,()=>{
 p([0,-h,12,-h-6,w+12,-h-6,w+12,-7,w,0,0,0],col[1],K,2);p([0,-h,12,-h-6,w+12,-h-6,w,-h],col[0],K,1.7);box(0,-h,w,h,N,K,2);box(2,-h+3,w-4,h-6,K)
 for(let a of [4,w-5])tube(a,-h+5,a,-3,2.8);for(let i=0;i<8;i++){
 let y=-6-i*4.75;box(5,y-4,w-10,4.4,B,K,1.1,.7);box(6,y-3.5,w-15,.74,L);el(w/2,y-1.8,1.1,1.1,K);box(w-11,y-3,4,1,i%2?F:Y)
 }tube(w/2,-19,w/2-4,-17,2.7,Y,W,O);box(w+3,-h+3,3.5,h-12,col[0]);line([1,-h+1,w-1,-h+1],F,1)
 })}
function extension(){
 contact(53,16,85);weightStack(7,-16,31,54,lemon);tube(11,-17,-18,-4,7,N,L,K);foot(-14,-3);tube(-44,-21,-11,-5,7);tube(-26,-12,-21,-32,8);tube(-18,-10,17,-28,6)
 pad([-48,-58,-24,-70,-15,-43,-39,-31],lemon,5);pad([-39,-31,-14,-43,11,-31,-14,-19],lemon,7);line([-35,-28,-13,-17],F,1)
 line([-24,-19,-32,-23,-32,-29,-39,-33],K,4);line([-24,-19,-31,-23,-31,-29],L,1)
 tube(0,-22,21,-4,7);tube(20,-4,47,-17,5);hoop(0,-23,8,graphite,-1);el(0,-23,2.5,2.5,Y)
 for(let [x,y] of [[27,-35],[8,-26],[47,-18],[26,-8]]){tube(x,y,x-13,y+6.5,13,N,L,K);hoop(x-12,y+6,7,graphite,-1);el(x-12,y+6,2.4,2.6,Y,K,.88)}sparkle(-41,-60,.72)
}
function cable(){
 contact(60,17,89);foot(38,-7);foot(-5,-8);foot(-56,-23);tube(-6,-10,39,-6,8);tube(-6,-10,-50,-32,6);tube(36,-9,36,-95,7);tube(-9,-12,-9,-96,7);weightStack(-5,-9,34,63,cool)
 tube(11,-52,11,-92,3);tube(-10,-95,34,-95,9,T,A,N);tube(-11,-95,-45,-112,7);tube(-44,-112,-60,-104,6);tube(-45,-112,-45,-42,5,B,L,K)
 for(let [x,y] of [[-45,-111],[35,-94],[-10,-94],[-45,-40]]){el(x,y,6,6,N,K,2);el(x,y,3.7,3.7,B,K,1);bolt(x,y,1.9)}
 line([-61,-101,-61,-91,-77,-88,-49,-78,-46,-72],K,1.4);line([-61,-92,-49,-78],K,1.26);tube(-81,-87,-48,-76,3.4);tube(-86,-82,-76,-87,4.7,N,H,K);tube(-53,-78,-43,-70,4.7,N,H,K)
 tube(-51,-27,-29,-16,6);tube(-39,-21,-39,-34,6);pad([-55,-37,-42,-43,-21,-33,-34,-26],cool);tube(-25,-47,-11,-40,8,N,L,K);el(-25,-47,3.5,4.5,T,K,1.5);box(1,-70,22,8,T,K,1);txt('SISU',4,-64,7,F,16);sparkle(-11,-94,.62)
}
// Snack hatch and sidewalk props.
function kiosk(){
 contact(58,16,29);p([-51,-32,28,-27,52,-39,52,-10,28,2,-51,-3],R,K,2.4)
 at(-50,-32,()=>{box(0,0,78,28,O,K,1.8);box(2,3,74,20,faint);box(2,24,75,3,N);for(let i=0;i<7;i++)box(i*11+3,3,1,19,R);txt('PROTEIINI',7,19,16,F,64,2.4,K)},1,1,.063)
 p([-56,-34,-32,-46,56,-41,30,-28],F,K,2);tube(-42,-40,-42,-77,5);tube(40,-40,40,-77,5);box(-35,-69,67,23,N,K,2)
 for(let i=0;i<8;i++)at(-32+i*8,-45,()=>{p([-3,0,-3,-10,-1,-13,-1,-16,2,-16,2,-13,4,-10,4,0],[O,A,Y,F][i%4],K,1);box(-2,-9,5,5,F);box(-1,-6,3,2,R)})
 for(let i=0;i<7;i++){let x=-56+i*13;const s=i%2?F:O;p([x,-71,x+19,-85,x+32,-85,x+13,-71],s,K,1.1);p(`M${x} -71h13v3q-6 11 -13 0Z`,s,K,1.45);line([x+1,-72,x+13,-72],Y,.85)}
 p([35,-71,54,-85,54,-67,35,-61],R,K,2);line([-37,-85,54,-85],K,2)
 // Oversized shake with lightning label
 at(-19,-35,()=>{
 p([-14,-25,14,-25,10,1,-10,1],F,K,2);p([3,-25,14,-25,10,1,4,1],Y);p([-8,-26,-3,-35,10,-35,15,-26],O,K,2);box(-16,-28,32,5,O,K,2,2);p([-2,-20,7,-20,1,-13,6,-13,-6,-2,-3,-10,-8,-10],O,K,1)
 });for(let i=0;i<2;i++){let x=6+i*12;box(x,-47,10,14,i?Y:A,K,1.35,2);box(x+1,-48,8,3,F,K,1);line([x+2,-43,x+2,-37],W,1.5)}
}
function cooler(){
 el(1,-2,31,10,K);p([-21,-44,4,-40,22,-48,22,-6,4,4,-21,-3],L,K,2.5);p([-21,-45,3,-40,4,4,-21,-3],F,K,2);p([6,-40,21,-48,21,-29,6,-14],B);box(-16,-35,15,20,N,K,1.5);box(-14,-34,5,4,O);box(-7,-34,5,4,A);line([-14,-19,-3,-19],F,1);hatch(-15,-5,6,5,N,2)
 el(0,-46,22,9,F,K,2);box(-10,-57,20,12,T,K,1.55);p('M-10 -49Q-20 -55 -17 -75 Q-16 -85 0 -85 Q16 -84 17 -74 Q21 -55 10 -49Z',T,K,2.4);p('M-9 -53Q-17 -57 -15 -75 Q-11 -86 9 -81L13 -76Q13 -57 4 -52Z',A);line('M-12 -59Q-15 -66 -11 -76L-5 -80',F,2.5);line('M-16 -73Q0 -68 16 -73 M-16 -60Q0 -55 17 -60',T,1.8);sparkle(-12,-76,.66)
}
function plant(){el(-1,0,31,9,K);for(let i=0;i<11;i++)at(rnd(17)-9,-13,()=>{
 const h=36+rnd(51);p(`M0 0 Q-19 ${-h*.7} 2 ${-h} Q20 ${-h*.65} 0 0`,i%3?T:N,K,2);p([0,0,1,-h*.95,8,-h*.72,6,-h*.59,4,-h*.64,8,-h*.5],i%3?A:T);line([0,-1,1,-h*.93],K,.75)
 },1,1,0,(i-5)*.206);p([-22,-29,23,-29,15,-1,7,3,-10,3,-16,-1],R,K,2);p([-20,-28,6,-28,0,2,-14,-1],O);box(-24,-31,48,7,O,K,2,3);line([-19,-29,2,-29],F,1.6)}
at(480,195,platform);at(291,254,rack);at(674,259,cable);at(38,301,cooler);at(919,305,plant);at(795,317,kiosk);at(162,317,press);at(320,368,bench);at(639,369,extension);at(478,422,dumbbells)
}
