import * as T from 'three'
import {rnd} from './surfaces.js'
// Orthographic horizon obscurance. Pair opposing depth samples to reject flat planes.
export function finish(renderer,root,camera,W,Y,view,out){
 const canvas=document.querySelector('canvas')
 canvas.width=out;canvas.height=out*9/16
 const target=new T.WebGLRenderTarget(W,Y,{type:T.HalfFloatType,depthTexture:new T.DepthTexture(W,Y)})
 renderer.setRenderTarget(target);renderer.render(root,camera);renderer.setRenderTarget(null)
 const scene=new T.Scene(),quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms:{depth:{value:target.depthTexture},beauty:{value:target.texture},width:{value:view},range:{value:camera.far-camera.near}},
  vertexShader:`varying vec2 tex;void main(){tex=uv; gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`varying vec2 tex;
  uniform sampler2D depth,beauty;
  uniform float width,range;
  float horizon(float r,float h){return h*inversesqrt(r*r+h*h)*(1.-smoothstep(.18,1.8,abs(h)));}
  void main(){
   vec3 c=texture2D(beauty,tex).rgb;
   float z=texture2D(depth,tex).x, ao=0.;
   float phase=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
   for(int i=0;i<17;i++){
    float f=(float(i)+phase)/17., r=.019+.452*f*f;
    float a=float(i)*2.4+phase*3.14159;
    vec2 d=vec2(cos(a),sin(a)*1.7778)*r/width;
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
  }`
 }));scene.add(quad);renderer.render(scene,new T.Camera())
 const ctx=canvas.getContext('2d',{willReadFrequently:true})
 ctx.scale(out/1600,out/1600)
 ctx.imageSmoothingQuality='high';ctx.drawImage(renderer.domElement,0,0,1600,900)
 const bloom=document.createElement('canvas');bloom.width=800;bloom.height=450;const b=bloom.getContext('2d')
 b.filter='brightness(57%) contrast(600%)';b.drawImage(canvas,0,0,800,450)
 ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=.118;ctx.filter='blur(17px)';ctx.drawImage(bloom,0,0,1600,900);ctx.restore()
 let glow=ctx.createRadialGradient(370,214,10,370,214,481);glow.addColorStop(0,'#fff9c940');glow.addColorStop(1,'#ffefc000');ctx.fillStyle=glow;ctx.fillRect(0,0,1600,900)
 const img=ctx.getImageData(0,0,canvas.width,canvas.height),d=img.data
 for(let i=0;i<d.length;i+=4){let n=(rnd()+rnd()-1)*5;d[i]+=n;d[i+1]+=n;d[i+2]+=n}
 ctx.putImageData(img,0,0);window.done=true
}
