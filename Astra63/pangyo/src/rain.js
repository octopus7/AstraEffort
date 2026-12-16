import * as T from 'three'
import {canvas} from './kit.js'
import {outline,halfDeck} from './valley.js'

// Each particle is a rain streak and a very short splash on the pavement.
// Positions wrap in world space, so turning the camera does not move the rain.
export function rainfall(scene,time,lights){
 const roof=canvas(512,512,c=>{
  c.scale(4,4);c.translate(96,64)
  const path=outline()
  c.beginPath()
  for(let i=0;i<path.length;i+=2)c.lineTo(path[i],path[i+1])
  c.lineWidth=halfDeck*2;c.closePath();c.stroke()
 })
 const count=11000,random=new Float32Array(count*4)
 let seed=13881
 for(let i=0;i<random.length;i++){
  seed=(Math.imul(1664525,seed)+1013904223)>>>0;random[i]=seed/4294967296
 }
 const geo=new T.InstancedBufferGeometry()
 geo.setAttribute('particle',new T.InstancedBufferAttribute(random,4))
 geo.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,1,0,0,1,1,0,-1,1,0],3))
 geo.setIndex([0,1,2,0,2,3])
 const mat=new T.ShaderMaterial({
  depthWrite:false,transparent:true,blending:T.AdditiveBlending,side:T.DoubleSide,
  uniforms:{time,roof:{value:roof},pixel:{value:new T.Vector2()},busX:lights.uniforms.busX,busZ:lights.uniforms.busZ,precip:lights.uniforms.precip},
  vertexShader:`
   attribute vec4 particle;
   uniform float time,busX,busZ;
   uniform float precip;
   uniform vec2 pixel;
   uniform sampler2D roof;
   varying vec2 rainUV;
   varying vec3 radiance;
   void main(){
    float speed=8.8+particle.w*4.7;
    float cycle=particle.y-time*speed/16.;
    vec2 drift=vec2(-1.25,.53);
    vec2 pos=particle.xz*46.+drift*time;
    pos=cameraPosition.xz+mod(pos-cameraPosition.xz+23.,46.)-23.;
    float y=fract(cycle)*16.;
    // Extend rainfall below the street on the recessed river walk.
    float creek=step(abs(pos.y+427.),75.)*step(-245.,pos.x)*step(pos.x,256.);
    y-=creek*4.75;
    float d=distance(cameraPosition.xz,pos);
    float visibility=smoothstep(.42,2.8,d)*(1.-smoothstep(14.,23.,d));
    if(y<14.1)visibility*=1.-textureLod(roof,(vec2(pos.x,-pos.y)+vec2(96.,64.))/128.,0.).a;
    float splash=step(y,.21)*(1.-creek);
    vec3 p=vec3(pos.x,y,pos.y);
    vec3 offset=vec3(-drift.x,speed,-drift.y)*(.012+.01*particle.w);
    offset=mix(offset,vec3(.018,.072*particle.w,.013),splash);
    vec2 lamp=vec2(mod(p.x+153.,22.)-11.,abs(p.z)-6.93);
    float warm=exp2(-.14*dot(lamp,lamp)-.22*abs(6.7-p.y))*step(-142.,p.x)*step(p.x,115.);
    float beam=exp2(-.12*distance(p,vec3(busX+10.,1.12,busZ)))*step(busX+5.8,p.x);
    vec3 tint=vec3(.22,.33,.42)+vec3(1.,.64,.26)*(warm*2.5+beam*1.25);
    tint*=.77+precip*.76;
    float shine=.064+.12*particle.w*particle.w;
    radiance=tint*visibility*shine*(1.+splash*.36);
    vec4 a=projectionMatrix*viewMatrix*vec4(p,1.);
    vec4 b=projectionMatrix*viewMatrix*vec4(p+offset,1.);
    vec2 line=b.xy/max(.001,b.w)-a.xy/max(.001,a.w);
    vec2 normal=normalize(vec2(line.y,-line.x)+vec2(1.e-8));
    gl_Position=mix(a,b,position.y);
    gl_Position.xy+=normal*pixel*position.x*gl_Position.w*(1.18+particle.w+.43*splash);
    rainUV=position.xy;
   }
  `,
  fragmentShader:`
   varying vec2 rainUV;
   varying vec3 radiance;
   void main(){
    float a=(1.-abs(rainUV.x))*sin(3.14159*rainUV.y);
    gl_FragColor=vec4(radiance,a);
    #include <colorspace_fragment>
   }
  `
 })
 mat.forceSinglePass=true
 const rain=new T.Mesh(geo,mat)
 rain.userData.unlit=true;rain.frustumCulled=false;rain.renderOrder=30
 scene.add(rain)
 let capacity=count
 function update(){
  geo.instanceCount=Math.round(capacity*lights.uniforms.precip.value)
  rain.visible=geo.instanceCount>0
 }
 return {mesh:rain,update,resize(w,h,mode){
  capacity=mode==='low'?4700:count
  update()
  mat.uniforms.pixel.value.set(1/w,1/h)
 }}
}
