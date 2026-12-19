import {T,scene,group,mat,flat,paint,box,cyl,ring,line,shadow,face,pi,sides,rand,black,iron,metal,rubber,orange,leather,white,point,add} from './studio.js'
const maple=mat(0xc06a33),mint=mat(0x52b79f),cream=mat(0xfff2d7),light=flat(0xffebbd),gold=mat(0xffaf27)
function bottle(p,x,y,z,m=orange,h=.26){
  cyl(p,m,x,y+h*.39,z,.062,h*.78,'y',16,.052);cyl(p,black,x,y+h*.825,z,.065,h*.129)
  cyl(p,m,x,y+h*.932,z,.029,h*.087);cyl(p,white,x,y+h*.42,z,.06,h*.172)
}
// Timber slat juice kiosk, bottles, oranges, ice blender, register and service pendant.
const stall=group(3.651,0,-4.159)
shadow(stall,0,0,4.21,2.181)
for(const x of [-.9,0,.9])shadow(stall,x,0,1.562,1.722)
box(stall,black,0,.485,0,2.13,.954,.777,.042)
for(let i=-12;i<=12;i++)box(stall,maple,i*.085,.494,.413,.057,.763,.073,.009)
for(let i=-4;i<=4;i++)box(stall,maple,1.094,.494,i*.085,.073,.763,.057,.009)
box(stall,light,0,.881,0,2.23,.028,.934);box(stall,cream,0,.984,0,2.339,.163,1.037,.035)
box(stall,black,0,.577,.458,.598,.52,.028,.022)
for(let i=0;i<3;i++)box(stall,light,(i-1)*.121,.577,.477,.078,.311,.021).rotation.z=-.36
for(const s of sides){cyl(stall,iron,s*1.011,1.706,-.186,.029,1.29);cyl(stall,metal,s*1.011,1.111,-.186,.046,.097)}
box(stall,black,0,2.2,-.144,2.385,.391,.497,.062);box(stall,light,0,1.992,-.102,2.237,.032,.378)
const label=paint(768,146,(c,w,h)=>{
  c.fillStyle='#ffebbd';c.font='italic bold 94px Arial';c.textAlign='center';c.fillText('F U E L   B A R',w/2,105)
})
face(stall,flat(0xffffff,{map:label,transparent:true,toneMapped:false}),0,2.207,.112,2.26,.401)
point(stall,0xffb856,0,1.877,.121,1.62,1.971);point(stall,0xff9d42,0,.77,.581,.369,1.61)
for(let j=0;j<5;j++)bottle(stall,.27+j*.166,1.069,.219,[mint,cream,orange,gold,mint][j],.291)
cyl(stall,iron,-.356,1.14,.253,.222,.124,'y',22,.129)
for(let j=0;j<10;j++)add(stall,new T.Mesh(new T.SphereGeometry(.075,12,9),j%3?orange:gold),-.356+Math.cos(j*1.22)*.142*(j<6?1:.48),1.202+(j<6?0:.104),.253+Math.sin(j*1.22)*.127*(j<6?1:.5))
box(stall,iron,-.808,1.166,.034,.257,.204,.233,.034);cyl(stall,cream,-.808,1.404,.034,.123,.251,'y',8,.075);cyl(stall,black,-.808,1.539,.034,.134,.037)
box(stall,black,.125,1.123,-.026,.243,.111,.095);box(stall,black,.106,1.291,.003,.394,.286,.048,.022).rotation.x=-.25
box(stall,flat(0x498795),.106,1.29,.034,.35,.24,.02).rotation.x=-.25
// Water cooler and broad-leaf palms.
const cooler=group(-5.42,0,5.43,pi/3)
shadow(cooler,0,0,1.36,1.28);shadow(cooler,0,0,1.11,1.239);box(cooler,white,0,.578,0,.558,1.152,.514,.064)
box(cooler,iron,0,.771,.242,.387,.45,.067,.036);box(cooler,metal,0,.531,.28,.436,.05,.133,.013)
for(const s of sides)box(cooler,s===1?orange:mint,s*.081,.897,.31,.095,.093,.108,.016)
const jug=mat(0x2d99c4,.27,.22)
cyl(cooler,iron,0,1.16,0,.215,.069);cyl(cooler,jug,0,1.262,0,.231,.166,'y',32,.119);cyl(cooler,jug,0,1.533,0,.228,.389)
for(let i=0;i<3;i++)ring(cooler,jug,0,1.347+i*.173,0,.214,.025,'y')
function plant(x,z,size){
  const p=group(x,0,z);p.scale.setScalar(size);shadow(p,0,0,1.37,1.37);shadow(p,0,0,1.135,1.12)
  cyl(p,maple,0,.273,0,.365,.546,'y',32,.241);ring(p,maple,0,.51,0,.34,.039,'y');cyl(p,black,0,.526,0,.336,.017)
  for(let i=0;i<24;i++){
    const stem=group(0,.494,0,rand()*pi*2,p),h=.49+rand()*.893,w=.179+rand()*.363
    line(stem,0x40602c,[0,0,0],[w*.52,h*.774,0],.011)
    const leaf=add(stem,new T.Mesh(new T.SphereGeometry(1,8,7),mat([0x267156,0x387b55,0x185340,0x408951][i%4],.03,.47)),w*.76,h*.885,0)
    leaf.scale.set(.029,h*.377,.112);leaf.rotation.z=-w*1.43
  }
}
plant(5.442,-4.918,1.12);plant(-5.342,2.33,.762)
// Training accessories and towel rolls.
const bag=group(1.394,0,4.618,.426)
shadow(bag,0,0,1.58,.99);box(bag,leather,0,.185,0,.872,.361,.433,.129)
for(const s of sides){box(bag,iron,s*.209,.199,0,.064,.374,.444,.026);ring(bag,black,0,.34,s*.114,.201,.022,'z')}
box(bag,orange,0,.179,.222,.19,.054,.014);bottle(bag,.538,0,.02,gold,.335);shadow(bag,.538,.02,.41,.414)
for(const [x,z,m] of [[-2.215,-4.936,orange],[-2.594,-4.93,mint],[4.776,1.231,gold],[5.144,1.431,orange],[4.729,1.715,mint]]){
  shadow(scene,x,z,.664,.678);add(scene,new T.Mesh(new T.SphereGeometry(.173,20,16),rubber),x,.153,z);ring(scene,m,x,.313,z,.117,.03,'z')
}
for(let i=0;i<2;i++){const z=-2.15+i*.244;cyl(scene,cream,-5.349,.126,z,.118,.564,'x');ring(scene,white,-5.062,.126,z,.077,.011);shadow(scene,-5.349,z,.977,.648)}
bottle(scene,-4.896,0,-2.082,mint,.344);bottle(scene,1.943,0,-4.924,orange,.321)
// Roof casts a shadow without hiding the cutaway. Integrate a thin layer of warm haze through the window grid.
box(scene,mat(0x171926,0,1,{colorWrite:false,depthWrite:false}),0,4.64,0,12,.18,12)
const mist=paint(1024,512,c=>{
  c.fillStyle='#ffb45f';c.fillRect(0,0,1024,512);c.globalCompositeOperation='destination-out'
  for(let j=0;j<=12;j++)c.fillRect(j*1024/12-6,0,12,512)
  for(const y of [108,404])c.fillRect(0,y,1024,13)
})
for(let i=0;i<80;i++){
  const x=i*.092
  const haze=flat(0xffcf91,{map:mist,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:.0045*(1-i/80)})
  face(scene,haze,-5.84+x,2.595-x*.46,1.8+x*.21,8.367,3.94,pi/2)
}
const particles=[]
for(let i=0;i<280;i++){
  const x=rand()*5.92,y=rand()*2.95-x*.36+.369,z=-1.9+rand()*7.49
  if(y>.21)particles.push(x-5.85,y,z)
}
const dust=new T.BufferGeometry();dust.setAttribute('position',new T.Float32BufferAttribute(particles,3));scene.add(new T.Points(dust,new T.PointsMaterial({color:0xffdd99,size:1.8,transparent:true,opacity:.58,depthWrite:false})))
