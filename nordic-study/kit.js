// Shared modelling kit for the Nordic daylight room (studio.js = 13×13 room, room240.js = 240 m² gym).
// One three.js unit is one game tile; game point (x,y) is three.js (x,0,y).
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {paint,rnd} from './surfaces.js'

export const palette={bone:'#e8e5d8',cream:'#fffbee',timber:'#c99868',oak2:'#ddb487',dark:'#202a2d',black:'#12191b',graph:'#384243',gray:'#6a7774',sage:'#648477',rust:'#b95230',leather:'#aa5736',mint:'#89a798'}

export function makeKit(root){
 const V=T.Vector3,pi=Math.PI,H=pi/2
 const steel=new T.MeshStandardMaterial({color:'#b9c0bc',metalness:.16,roughness:.25})
 const both=[-1,1],mats=new Map(),geos=new Map()
 function setup(p,o,x,y,z){p.add(o);o.position.set(x,y,z);return o}
 function group(x=0,y=0,z=0,p=root,rot=0){const o=setup(p,new T.Group(),x,y,z);o.rotation.y=rot;return o}
 function material(s){if(s.isMaterial)return s;if(!mats.has(s))mats.set(s,new T.MeshStandardMaterial({color:s,roughness:.58}));return mats.get(s)}
 function mesh(p,g,s,x,y,z){const m=setup(p,new T.Mesh(g,material(s)),x,y,z);m.castShadow=!m.material.transparent;m.receiveShadow=true;return m}
 function geom(k,fn){if(!geos.has(k))geos.set(k,fn());return geos.get(k)}
 function box(p,x,y,z,a,b,c,s,r=0){return mesh(p,geom(['b',a,b,c,r].join(),()=>r?new RoundedBoxGeometry(a,b,c,2,r):new T.BoxGeometry(a,b,c)),s,x,y,z)}
 function cyl(p,x,y,z,r,h,s,axis='y',b=r,N=28){let m=mesh(p,geom(['c',r,h,b,N].join(),()=>new T.CylinderGeometry(r,b,h,N)),s,x,y,z);if(axis=='z')m.rotation.x=H;if(axis=='x')m.rotation.z=-H;return m}
 function ball(p,x,y,z,a,b,c,s){let m=mesh(p,geom('ball',()=>new T.SphereGeometry(1,24,16)),s,x,y,z);m.scale.set(a,b,c);return m}
 function ring(p,x,y,z,r,w,s,axis='z'){let m=mesh(p,geom(['r',r,w].join(),()=>new T.TorusGeometry(r,w,8,36)),s,x,y,z);if(axis=='x')m.rotation.y=H;if(axis=='y')m.rotation.x=H;return m}
 function rail(p,a,b,t,s=palette.graph,round=false){const d=new V(...b).sub(new V(...a)),m=round?cyl(p,0,0,0,t/2,d.length(),s):box(p,0,0,0,t,d.length(),t,s,t*.14);m.position.set(...a).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(new V(0,1,0),d.normalize());return m}
 function plane(p,x,y,z,a,b,map,rot=0,unlit=false){const mat=unlit?new T.MeshBasicMaterial({map}):new T.MeshStandardMaterial({map});let m=mesh(p,new T.PlaneGeometry(a,b),mat,x,y,z);m.castShadow=false;m.rotation.y=rot;return m}
 const spot=paint(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#281f1b99');g.addColorStop(.48,'#281f1b4d');g.addColorStop(1,'#281f1b00');c.fillStyle=g;c.fillRect(0,0,128,128)})
 // Soft contact shadow decal; flagged flat so the 240 bake keeps it on the floor layer.
 function shadow(p,x,z,a,b,y=.003,alpha=.65){let m=plane(p,x,y,z,a,b,spot,0,true);Object.assign(m.material,{transparent:true,opacity:alpha,depthWrite:false});m.rotation.x=-H;m.userData.flat=true;return m}
 function badge(p,x,y,z,w,h,word,bg,ink,rot=0){const map=paint(768,Math.round(768*h/w),(c,w,h)=>{c.fillStyle=bg;c.fillRect(0,0,w,h);c.fillStyle=ink;c.font=`900 ${h*.78}px Arial`;c.textAlign='center';c.textBaseline='middle';c.fillText(word,w/2,h*.54,w*.93) });return plane(p,x,y,z,w,h,map,rot)}
 const {bone,cream}=palette
 // Folded leaves on a climbing curve, with a prominent central vein
 function palm(x,z,scale=1,parent=root){
  const p=group(x,0,z,parent);p.scale.setScalar(scale);shadow(p,0,0,1.5,1.5)
  cyl(p,0,.3,0,.33,.57,bone,'y',.235);ring(p,0,.578,0,.314,.023,cream,'y');cyl(p,0,.569,0,.3,.014,'#594133')
  for(let i=0;i<42;i++){let a=i*pi/21;rail(p,[.23*Math.cos(a),.044,.23*Math.sin(a)],[.327*Math.cos(a),.56,.327*Math.sin(a)],.018,cream,true)}
  cyl(p,0,.586,0,.297,.01,'#544739')
  for(let i=0;i<36;i++){
   const q=group(0,.59,0,p,i*2.4),l=.31+rnd()*.73,b=.5+rnd()*.44,s=.81+rnd()*.92
   const path=t=>[l*t**1.54,t*((1.21+1.62*b)-t*1.68*l),0]
   const vertices=[],idx=[]
   for(let j=0;j<=16;j++){
    let t=.19+j*.81/16,[u,v]=path(t),d=.115*s*Math.sin(j*pi/16)**.72
    vertices.push(u+.033,v-d*.4,-d,u,v,0,u+.02,v-d*.49,d)
    if(j>0){let a=j*3;idx.push(a-3,a-2,a,a,a-2,a+1,a-2,a-1,a+1,a+1,a-1,a+2)}
   }
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setIndex(idx);geo.computeVertexNormals()
   let mat=material(['#285944','#4e7e43','#376748','#88a255','#77934e'][i%5]);mat.side=T.DoubleSide;mesh(q,geo,mat,0,0,0)
   rail(q,[0,0,0],path(.24),.014,'#61803b',true)
  }
  return p
 }
 return {T,V,pi,H,root,steel,both,group,material,mesh,box,cyl,ball,ring,rail,plane,shadow,badge,paint,palm,...palette}
}
