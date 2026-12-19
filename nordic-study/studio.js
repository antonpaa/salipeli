import * as T from 'three'
import {makeKit} from './kit.js'
import {paint,oak,vista,rnd,poster} from './surfaces.js'
const root=new T.Scene(),V=T.Vector3,pi=Math.PI,H=pi/2,draft=location.search.includes('draft')
const params=new URLSearchParams(location.search)
const out=params.has('bake')?1920:1600
const W=draft?out:out*2,Y=W*9/16, view=18.12
const renderer=new T.WebGLRenderer({preserveDrawingBuffer:true})
renderer.setSize(W,Y);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
const camera=new T.OrthographicCamera(-view/2,view/2,view*9/32,-view*9/32,.1,70)
camera.position.set(26,15.55,26);camera.lookAt(6,.58,6)
root.background=new T.Color('#eae5d9')
function light(x,y,z,col,power,shadow=false){
 const l=new T.DirectionalLight(col,power);l.position.set(x+6,y,z+6);l.target.position.set(6,0,6);root.add(l,l.target)
 if(shadow){l.castShadow=true;Object.assign(l.shadow.camera,{left:-10,right:10,bottom:-9,top:9,near:1,far:45});l.shadow.mapSize.setScalar(draft?2048:4096);l.shadow.bias=-.00022;l.shadow.normalBias=.009;l.shadow.radius=draft?2:4}
}
root.add(new T.HemisphereLight(0xd2e3ff,0xffdebd,1.88));light(-16,7.7,4.5,'#ffebc4',4.14,true);light(8,10,-3,'#fffffa',.72);light(-10,4,0,'#ecffff',.5)
const bone='#e8e5d8',cream='#fffbee',timber='#c99868',oak2='#ddb487',dark='#202a2d',black='#12191b',graph='#384243',gray='#6a7774',sage='#648477',rust='#b95230',leather='#aa5736',mint='#89a798'
const k=makeKit(root),{both,group,material,mesh,box,cyl,ball,ring,rail,plane,shadow,badge,steel,palm}=k
// Cutaway platform, flooring and shoreline glazing
box(root,6,-.52,6,12.48,.85,12.48,'#afaaa0',.06)
box(root,6,-.18,6,12.5,.14,12.5,dark,.02)
box(root,6,-.094,6,12.52,.18,12.52,oak2,.028)
const floor=plane(root,6,0,6,12.45,12.45,paint(3072,3072,oak));floor.rotation.x=-H
box(root,6,-1.05,6,50,.17,50,'#b4bfbc').castShadow=false
for(let j=0;j<96;j++)for(const s of both)box(root,s===1?12.262:-.14+j*.129,-.571,s===1?-.14+j*.129:12.262,s===1?.04:.089,.6,s===1?.089:.04,timber,.007)
const left=group(0,0,12,root,H),right=group()
const sceneView=paint(2400,1000,vista)
function slats(p,start,end,y=2.1,h=4.2){
 box(p,(start+end)/2,y,-.143,end-start,h,.21,'#855c43')
 for(let a=start+.045;a<end;a+=.107)box(p,a,y,-.004,.081,h,.092,[oak2,'#dbad7c','#e1b88b','#cc9d71'][Math.floor(rnd()*4)],.006)
}
slats(left,8.15,12);slats(right,0,3.5);slats(right,9.55,12.25)
box(right,5.02,2.2,-.122,3.06,4.4,.23,bone)
for(let i=0;i<3;i++){
 const x=4+i*1.01
 box(right,x,2.01,.034,.85,1.23,.072,graph,.015);plane(right,x,2.01,.073,.793,1.18,paint(400,600,(c,w,h)=>poster(c,w,h,i)))
}
function glazing(p,start,len,height,n,bottom,door=false){
 const x=start+len/2
 plane(p,x,bottom+height/2,-.176,len,height,sceneView,0,true)
 for(let i=0;i<=n;i++){
  let m=start+i*len/n
  box(p,m,bottom+height*.5,-.054,.066,height,.221,dark,.006)
  box(p,m,bottom+height*.5,.064,.045,height,.022,oak2,.003)
 }
 for(let j of [bottom,height*.755+bottom,height+bottom])box(p,x,j,-.04,len,.067,.22,graph,.005)
 if(door){
  for(let a of both){let X=x+a*.112;box(p,X,1.15,.166,.04,.81,.046,steel,.009);for(let y of [.8,1.5])box(p,X,y,.095,.042,.04,.15,steel)}
  box(p,x,.02,.04,len,.04,.36,gray)
  slats(p,start,start+len,3.56,1.34)
  box(p,x,3.02,.09,len+.28,.146,.43,oak2,.016)
 }else{
  box(p,x,bottom*.5,-.091,len,bottom,.24,bone);box(p,x,bottom,.021,len+.14,.089,.44,oak2,.012)
  box(p,x,height+bottom+.28,-.08,len,.57,.32,graph)
 }
}
glazing(left,-.19,8.34,3.42,5,.32);glazing(right,6.54,3.04,2.94,2,.01,true)
for(const p of [left,right]){
 box(p,11.98,2.14,.012,.17,4.28,.185,timber,.009)
 box(p,6,3.82,.025,12.46,.19,.29,oak2,.006)
 box(p,6,3.705,.14,12.41,.031,.048,new T.MeshBasicMaterial({color:'#fffad1'}))
 shadow(p,6,.072,19,.68,.006,.49)
}
box(right,3.28,.072,.021,6.5,.14,.1,oak2)
box(left,10.08,.072,.041,3.85,.14,.094,oak2)
const logo=paint(1120,500,(c,w,h)=>{
 c.fillStyle='#f7f2e3';c.fillRect(0,0,w,h);c.fillStyle='#203f38';c.beginPath();c.moveTo(65,315);c.lineTo(206,110);c.lineTo(349,315);c.closePath();c.fill();c.fillStyle='#fbf7ed';c.beginPath();c.moveTo(127,315);c.lineTo(204,202);c.lineTo(288,315);c.fill();c.fillStyle='#bc5e39';c.beginPath();c.arc(283,130,40,0,pi*2);c.fill();c.fillStyle='#203f38';c.font='900 266px Arial';c.fillText('SISU',383,315,660);c.font='600 57px Arial';c.fillText('V O I M A S A L I',389,402)
});box(left,9.62,1.74,.094,2.28,1.08,.092,graph,.012);plane(left,9.62,1.74,.142,2.225,1.03,logo)
cyl(left,11.38,1.7,.12,.363,.14,dark,'z');cyl(left,11.38,1.7,.194,.33,.02,cream,'z')
for(let i=0;i<12;i++){let a=i*pi/6;box(left,11.38+Math.cos(a)*.289,1.7+Math.sin(a)*.289,.207,.051,.014,.01,dark).rotation.z=a}
for(const [x,y] of [[-.15,.09],[.21,.12],[.05,-.24]])rail(left,[11.38,1.7,.22],[11.38+x,1.7+y,.22],y<0?.014:.029,y<0?rust:dark)
palm(11.72,.48,1.07);palm(.47,4.23,.74);palm(.411,10.69,.75);palm(.337,.5,.679)
for (let i=0;i<60;i++){let a=i*pi/30;cyl(left,11.38+Math.cos(a)*.298,1.7+Math.sin(a)*.298,.207,.004,.01,dark,'z',.004,6)}
import {buildTraining} from './training.js'
buildTraining({group,shadow,box,cyl,ball,ring,rail,badge,root,steel,dark,graph,black,both,oak2,timber,bone,cream,mint,sage,rust,gray,leather,pi,H})
import {amenities} from './amenities.js'
amenities({group,shadow,box,cyl,ball,ring,rail,badge,root,steel,dark,graph,black,both,oak2,timber,bone,cream,mint,sage,rust,gray,leather,pi,H,paint,plane,palm})
// Keep remote shadows identical when a bar moves into the game animation layer.
root.traverse(node=>{
 if(node.name!=='barbell')return
 node.visible=!params.has('empty')
 node.traverse(child=>{child.castShadow=false})
})
import {finish} from './finish.js'
finish(renderer,root,camera,W,Y,view,out)
