import * as T from 'three'
import {rnd} from './surfaces.js'
// Same look as finish.js (orthographic horizon obscurance, soft shoulder, bloom, grain), for any sub-view.
// alpha: keep coverage so a single machine can be cut out; colour comes back premultiplied from WebGL.
const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
 uniforms:{depth:{value:null},beauty:{value:null},width:{value:1},aspect:{value:1},range:{value:1}},
 vertexShader:`varying vec2 tex;void main(){tex=uv; gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`varying vec2 tex;
 uniform sampler2D depth,beauty;
 uniform float width,range,aspect;
 float horizon(float r,float h){return h*inversesqrt(r*r+h*h)*(1.-smoothstep(.18,1.8,abs(h)));}
 void main(){
  vec4 b=texture2D(beauty,tex);
  float a=clamp(b.a,0.,1.);
  vec3 c=a>0.? b.rgb/a : vec3(0.);
  float z=texture2D(depth,tex).x, ao=0.;
  float phase=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  for(int i=0;i<17;i++){
   float f=(float(i)+phase)/17., r=.019+.452*f*f;
   float an=float(i)*2.4+phase*3.14159;
   vec2 d=vec2(cos(an),sin(an)*aspect)*r/width;
   float h1=(z-texture2D(depth,tex+d).x)*range;
   float h2=(z-texture2D(depth,tex-d).x)*range;
   ao+=max(0.,horizon(r,h1)+horizon(r,h2)-.074);
  }
  c*=exp(-1.16*ao/17.);
  c=c*1.067;
  c=c*.981+.001;
  c=min(c,vec3(.74))+.29*(1.-exp(-max(c-.74,vec3(0.))/.32));
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
  gl_FragColor=vec4(gl_FragColor.rgb*a,a);
 }`
}))
const post=new T.Scene();post.add(quad)
const flat=new T.Camera()
let target=null,ids=null
function sized(rt,w,h,opts){
 if(rt&&rt.width===w&&rt.height===h)return rt
 rt?.dispose();return new T.WebGLRenderTarget(w,h,opts)
}
/** Render camera's current frustum at rw×rh and develop it to an ow×oh 2D canvas. */
export function develop(renderer,scene,camera,{rw,rh,ow,oh,alpha=false,grain=5,bloom=true,glow=null}){
 target=sized(target,rw,rh,{type:T.HalfFloatType,depthTexture:new T.DepthTexture(rw,rh)})
 renderer.setSize(rw,rh,false)
 const bg=scene.background
 if(alpha){scene.background=null;renderer.setClearColor(0x000000,0)}
 renderer.setRenderTarget(target);renderer.clear();renderer.render(scene,camera);renderer.setRenderTarget(null)
 scene.background=bg
 const u=quad.material.uniforms
 u.depth.value=target.depthTexture;u.beauty.value=target.texture
 u.width.value=camera.right-camera.left;u.aspect.value=(camera.right-camera.left)/(camera.top-camera.bottom);u.range.value=camera.far-camera.near
 renderer.setClearColor(0x000000,0);renderer.clear();renderer.render(post,flat)
 const canvas=document.createElement('canvas');canvas.width=ow;canvas.height=oh
 const ctx=canvas.getContext('2d',{willReadFrequently:true})
 ctx.imageSmoothingQuality='high';ctx.drawImage(renderer.domElement,0,0,ow,oh)
 if(bloom){
  const b=document.createElement('canvas');b.width=ow>>1;b.height=oh>>1;const bc=b.getContext('2d')
  bc.filter='brightness(57%) contrast(600%)';bc.drawImage(canvas,0,0,b.width,b.height)
  ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=.118;ctx.filter=`blur(${17*ow/1600}px)`;ctx.drawImage(b,0,0,ow,oh);ctx.restore()
 }
 if(glow)glow(ctx)
 if(grain){
  const img=ctx.getImageData(0,0,ow,oh),d=img.data
  for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;let n=(rnd()+rnd()-1)*grain*d[i+3]/255;d[i]+=n;d[i+1]+=n;d[i+2]+=n}
  ctx.putImageData(img,0,0)
 }
 return canvas
}
/** Piece ids rendered with an override material, at the same frustum and size; rows top-down. */
export function idPass(renderer,scene,camera,material,rw,rh){
 ids=sized(ids,rw,rh,{type:T.UnsignedByteType,minFilter:T.NearestFilter,magFilter:T.NearestFilter})
 const bg=scene.background;scene.background=null;scene.overrideMaterial=material
 renderer.setClearColor(0x000000,0);renderer.setRenderTarget(ids);renderer.clear();renderer.render(scene,camera);renderer.setRenderTarget(null)
 scene.overrideMaterial=null;scene.background=bg
 const raw=new Uint8Array(rw*rh*4);renderer.readRenderTargetPixels(ids,0,0,rw,rh,raw)
 const out=new Uint8Array(rw*rh)
 for(let y=0;y<rh;y++){const src=(rh-1-y)*rw;for(let x=0;x<rw;x++)out[y*rw+x]=raw[(src+x)*4]}
 return out
}
