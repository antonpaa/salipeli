import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
export { T }
export const scene = new T.Scene(), V = (x,y,z)=>new T.Vector3(x,y,z), pi=Math.PI, sides=[-1,1]
let seed = 1054
export const rand=()=> (seed=seed*16807%2147483647)/2147483647
export function paint(w,h,f) {
  const canvas=document.createElement('canvas'); canvas.width=w; canvas.height=h
  f(canvas.getContext('2d'),w,h)
  const map=new T.CanvasTexture(canvas); map.colorSpace=T.SRGBColorSpace; map.anisotropy=8
  return map
}
export const flat=(color,opts={})=>new T.MeshBasicMaterial({color,...opts})
export const mat=(color,metalness=0,roughness=.6,opts={})=>new T.MeshStandardMaterial({color,metalness,roughness,...opts})
export const metal=mat(0xb4c3cb,.88,.26), iron=mat(0x404652,.68,.34), black=mat(0x191c24,.24,.5), rubber=mat(0x171b22,.08,.76), orange=mat(0xee5114,.35,.34), white=mat(0xe9e4d9), leather=mat(0x232731,.09,.38), ink=flat(0x0c0e15)
const geometries=new Map(), colors=new Map()
export function group(x=0,y=0,z=0,angle=0,p=scene){
  const g=new T.Group(); g.position.set(x,y,z);g.rotation.y=angle;p.add(g);return g
}
export function add(p,mesh,x,y,z,cast=true){
  mesh.position.set(x,y,z);mesh.castShadow=cast; mesh.receiveShadow=true;p.add(mesh);return mesh
}
function mesh(p,key,make,m,x,y,z){
  if(!geometries.has(key)) geometries.set(key,make())
  if(!m.isMaterial){ if(!colors.has(m))colors.set(m,mat(m));m=colors.get(m) }
  return add(p,new T.Mesh(geometries.get(key),m),x,y,z,!m.isMeshBasicMaterial)
}
export function box(p,m,x,y,z,w,h,d,r=0){
  return mesh(p,`b${w},${h},${d},${r}`,()=>r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),m,x,y,z)
}
export function cyl(p,m,x,y,z,r,h,axis='y',n=24,r2=r){
  const a=mesh(p,`c${r},${h},${n},${r2}`,()=>new T.CylinderGeometry(r,r2,h,n),m,x,y,z)
  if(axis==='x')a.rotation.z=-pi/2
  if(axis==='z')a.rotation.x=pi/2
  return a
}
export function ring(p,m,x,y,z,r,t,axis='x'){
  const a=mesh(p,`t${r},${t}`,()=>new T.TorusGeometry(r,t,8,36),m,x,y,z)
  if(axis==='x')a.rotation.y=pi/2
  if(axis==='y')a.rotation.x=pi/2
  return a
}
export function line(p,m,a,b,w,d=0){
  const A=V(...a),B=V(...b),C=A.clone().lerp(B,.5),l=A.distanceTo(B)
  const obj=d?box(p,m,...C,w,l,d):cyl(p,m,...C,w,l,'y',12)
  obj.quaternion.setFromUnitVectors(V(0,1,0),B.sub(A).normalize());return obj
}
export function face(p,m,x,y,z,w,h,ang=0){
  const a=mesh(p,`f${w},${h}`,()=>new T.PlaneGeometry(w,h),m,x,y,z);a.rotation.y=ang;a.castShadow=false;return a
}
const soft=flat(0xffffff,{map:paint(128,128,c=>{
  const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#01030adc');g.addColorStop(.5,'#05071280');g.addColorStop(1,'#06071800');c.fillStyle=g;c.fillRect(0,0,128,128)
}),transparent:true,depthWrite:false})
export function shadow(p,x,z,w,d,y=.014){face(p,soft,x,y,z,w,d).rotation.x=-pi/2}
export function point(p,color,x,y,z,intensity,distance){add(p,new T.PointLight(color,intensity,distance,1.6),x,y,z,false)}
// Procedural strip-light studio environment for the curved chrome surfaces.
const env=paint(512,256,c=>{
  c.fillStyle='#252833';c.fillRect(0,0,512,256);c.fillStyle='#949fb2';c.fillRect(0,0,512,112)
  for(const x of [0,90,330,360,470]){c.fillStyle=x===90?'#ffddab':'#fff';c.fillRect(x,52,x===90?124:18,96)}
  c.fillStyle='#0c1123';c.fillRect(0,114,512,8)
});env.mapping=T.EquirectangularReflectionMapping;scene.environment=env;scene.environmentIntensity=1.2
scene.background=new T.Color(0x191a2b)
const sun=new T.DirectionalLight(0xffad50,11.7);sun.position.set(-10,4.6,-2.1);sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-8,right:8,top:7,bottom:-7,near:.1,far:28});sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-.00008;sun.shadow.normalBias=.012;sun.shadow.radius=3
const edge=new T.DirectionalLight(0xa8d6ff,1.1);edge.position.set(1,3,6)
scene.add(sun,edge,new T.HemisphereLight(0xc6ddff,0x9a7a76,.72))
const width=18.93, camera=new T.OrthographicCamera(-width/2,width/2,width*9/32,-width*9/32,.1,70)
camera.position.set(20,17.09,20);camera.lookAt(0,.76,0);camera.updateMatrixWorld()
export function project(x,y,z){const v=V(x,y,z).project(camera);return [(1+v.x)*800,(1-v.y)*450]}
export function render(){
  const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
  const scale=location.search==='?draft'?1:2
  renderer.setSize(1600*scale,900*scale);renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.04
  renderer.render(scene,camera)
  const c=document.querySelector('canvas').getContext('2d');c.imageSmoothingQuality='high';c.drawImage(renderer.domElement,0,0,1600,900)
  const bloom=document.createElement('canvas');bloom.width=1600;bloom.height=900
  const ctx=bloom.getContext('2d');ctx.filter='brightness(.95) contrast(400%) brightness(.75)';ctx.drawImage(c.canvas,0,0)
  c.globalCompositeOperation='screen'
  for(const [r,a] of [[6,.16],[36,.19]]){c.filter=`blur(${r}px)`;c.globalAlpha=a;c.drawImage(bloom,0,0)}
  c.globalAlpha=1;c.filter='none'
  const halo=(x,y,r,color)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'#ff854000');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)}
  halo(300,135,395,'#ff6b1d89');halo(300,135,125,'#ffa332a5');halo(300,135,68,'#ffce5fd0')
  for(let i=0;i<28;i++){
    halo(...project(-5.95,1.16,-2.8-i*.101),32,'#ff432b22')
    halo(...project(-5.37+i*.155,2.53,-5.84),29,'#08ceff21')
    halo(...project(-.32+i*.163,.45,-5.6),30,'#00a6ff23')
    halo(...project(-.32+i*.163,2.51,-5.6),30,'#00a6ff22')
    halo(...project(.05+i*.13,3.08,-5.43),54,'#ff580f12')
  }
  halo(1284,368,112,'#ff89372f')
  c.globalCompositeOperation='source-over'
  const data=c.getImageData(0,0,1600,900),d=data.data
  for(let i=0;i<d.length;i+=4){const x=i/4%1600,y=(i/6400)|0,noise=(rand()+rand()-1)*6,vig=1-.21*((x-800)**2/800**2+(y-450)**2/450**2)**1.5
    for(let j=0;j<3;j++)d[i+j]=((d[i+j]-70)*1.035+70)*vig+noise+2*j
  }
  c.putImageData(data,0,0);window.done=true
}
