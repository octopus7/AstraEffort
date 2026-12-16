import * as T from 'three'
import {temporal} from './temporal.js'
import {shadowGLSL} from './lighting.js'

// One full-screen triangle avoids a quad seam through the fog and bloom filters.
const vertex=`
varying vec2 uvScreen;
void main(){
 uvScreen=position.xy*.5+.5;
 gl_Position=vec4(position.xy,0.,1.);
}
`
const depthGLSL=`
varying vec2 uvScreen;
uniform sampler2D zBuffer;
uniform vec2 invSize;
uniform vec2 clip;
float distanceZ(vec2 st){
 float z=textureLod(zBuffer,st,0.).x;
 return clip.x*clip.y/max(clip.x,clip.y+z*(clip.x-clip.y));
}
float encodeZ(float d){return log2(1.+d)/11.;}
float luma(vec3 v){return dot(v,vec3(.2126,.7152,.0722));}
float noise(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
`

// Half-resolution visibility buffer. R ambient visibility, G light through mist,
// B height fog, A log depth for the joint bilateral reconstruction.
const visibility=depthGLSL+shadowGLSL+`
uniform vec2 proj;
uniform mat4 eyeToWorld;
uniform bool ultra;
uniform float busX,busZ;
float fixtureHaze(vec3 eye,vec3 dir,float end){
 // Distance from the eye ray to the shafts between consecutive lamp posts.
 float total=0.;
 float middle=clamp(floor((eye.x+153.)/22.),0.,11.);
 for(int i=-2;i<=2;i++){
  float x=-142.+22.*(middle+float(i));
  if(x< -142.||x>111.||abs(x+32.)<9.)continue;
  for(int side=0;side<2;side++){
   vec3 v=eye-vec3(x,4.9,side==0?-6.93:6.93);
   vec3 scaled=dir*vec3(1.,.52,1.);
   v.y*=.52;
   float t=-dot(v,scaled)/dot(scaled,scaled);
   if(t<0.||t>min(end+3.,43.))continue;
   vec3 closest=v+t*scaled;
   float height=eye.y+t*dir.y;
   float r=.59+.211*max(0.,6.78-height);
   float beam=exp2(-dot(closest,closest)/(r*r));
   beam*=smoothstep(.6,6.,height)*(1.-smoothstep(6.8,7.05,height));
   total+=beam*smoothstep(-2.,1.,end-t)*(1.-smoothstep(27.,43.,t));
  }
 }
 return total;
}
float headlights(vec3 eye,vec3 dir,float end){
 float total=0.;
 for(int i=0;i<2;i++){
  vec3 at=vec3(busX+5.91,.96,busZ+(i==0?-.876:.876));
  vec3 v=eye-at;
  vec3 scaled=dir*vec3(.152,1.33,1.);
  v=(v-vec3(2.8,-.19,0.))*vec3(.152,1.33,1.);
  float t=clamp(-dot(v,scaled)/dot(scaled,scaled),0.,end);
  vec3 local=eye+t*dir-at;
  float radius=.34+max(0.,local.x)*.127;
  float cone=exp2(-dot(v+t*scaled,v+t*scaled)/(radius*radius));
  total+=cone*smoothstep(-.24,.38,local.x)*exp2(-.19*abs(local.x));
 }
 return total;
}
vec3 ray(vec2 st){return vec3((st*2.-1.)*proj,-1.);}
vec3 positionAt(vec2 st){return ray(st)*distanceZ(st);}
vec3 derivative(vec2 st,vec3 center,vec2 off){
 vec3 a=positionAt(st+off)-center,b=center-positionAt(st-off);
 return abs(a.z)<abs(b.z)?a:b;
}
float ambient(vec2 st,vec3 p,float seed){
 float depth=-p.z;
 if(depth>115.)return 1.;
 vec3 dx=derivative(st,p,vec2(invSize.x,0.));
 vec3 dy=derivative(st,p,vec2(0.,invSize.y));
 vec3 n=normalize(cross(dx,dy)+vec3(0.,0.,1.e-10));
 float radius=min(.94+depth*.012,depth*.20);
 float spread=clamp(radius/(2.*depth*proj.y*invSize.y),4.,96.);
 float angle=seed*6.283185;
 vec2 axis=vec2(cos(angle),sin(angle));
 mat2 turn=mat2(-.737369,.67549,-.67549,-.737369);
 float weight=0.;
 int samples=ultra?24:14;
 for(int i=0;i<24;i++){
  if(i>=samples)break;
  float r=(float(i)+.48)/float(samples);
  vec2 offset=floor(axis*(1.5+spread*r*r)+.5)*invSize;
  vec3 v=positionAt(st+offset)-p;
  float d2=max(dot(v,v),1.e-7);
  float horizon=dot(n,v)*inversesqrt(d2);
  weight+=max(0.,horizon-.095)*max(0.,1.-d2/(radius*radius));
  axis=turn*axis;
 }
 return 1.-min(.7,weight*2.28/float(samples))*(1.-smoothstep(62.,115.,depth));
}
void main(){
 vec2 st=(floor(uvScreen/invSize)+.5)*invSize;
 vec3 p=positionAt(st);
 vec3 origin=eyeToWorld[3].xyz;
 vec3 dir=mat3(eyeToWorld)*normalize(p);
 float seed=noise(gl_FragCoord.xy);
 float ao=ambient(st,p,seed);
 float travel=min(142.,length(p));
 float reach=travel/142.;
 float phase=pow(max(dot(dir,normalize(vec3(-1.,.093,.13))),0.),16.);
 // Integrate along the viewing ray in orthographic light coordinates.
 vec3 start=(lightVP*vec4(origin,1.)).xyz;
 vec3 delta=mat3(lightVP)*dir*travel;
 int slices=ultra?34:19;
 float scattering=0.,fog=0.;
 for(int i=0;i<34;i++){
  if(i>=slices)break;
  float f=(float(i)+seed)/float(slices);
  vec3 q=start+delta*f;
  float y=origin.y+dir.y*f*travel;
  float density=exp2(-.112*abs(y-1.));
  float visibility=mix(.44,step(q.z-.00012,sunDepth(q.xy)),shadowCoverage(q));
  scattering+=visibility*(.4+.6*density)*(1.-.5*f*reach);
  fog+=density;
 }
 scattering*=reach/float(slices)*(.026+.53*phase);
 fog*=reach/float(slices);
 if(origin.x> -190.&&origin.x<160.&&abs(origin.z)<62.){
  scattering+=.044*fixtureHaze(origin,dir,travel);
 }
 if(abs(origin.z-busZ)<52.&&abs(origin.x-busX)<78.){
  scattering+=.108*headlights(origin,dir,travel);
 }
 gl_FragColor=vec4(ao,scattering,fog,encodeZ(-p.z));
}
`

// Soft-knee, energy-weighted highlight extraction. The first pass attenuates
// sub-pixel spikes before building a wide, smoothly filtered bloom pyramid.
const downsample=`
varying vec2 uvScreen;
uniform sampler2D source;
uniform vec2 texel;
uniform bool extract;
vec3 gather(vec2 uv){
 vec3 c=texture2D(source,uv).rgb;
 if(!extract)return c;
 float l=max(max(c.r,c.g),c.b);
 float knee=clamp(l-.42,0.,.78);
 float w=max(l-.81,knee*knee/.78*.5)/max(l,.0001);
 return c*(w+.018)/(1.+l*.105);
}
void main(){
 vec2 d=texel;
 vec3 v=gather(uvScreen)*.36;
 v+=.16*(gather(uvScreen+d)+gather(uvScreen-d)+gather(uvScreen+vec2(d.x,-d.y))+gather(uvScreen+vec2(-d.x,d.y)));
 gl_FragColor=vec4(v,1.);
}
`
const upsample=`
varying vec2 uvScreen;
uniform sampler2D source,detail;
uniform vec2 texel;
void main(){
 vec2 a=vec2(texel.x,0.),b=vec2(0.,texel.y);
 vec3 wide=texture2D(source,uvScreen).rgb*.25;
 wide+=.125*(texture2D(source,uvScreen+a).rgb+texture2D(source,uvScreen-a).rgb+
           texture2D(source,uvScreen+b).rgb+texture2D(source,uvScreen-b).rgb);
 wide+=.0625*(texture2D(source,uvScreen+a+b).rgb+texture2D(source,uvScreen-a-b).rgb+
             texture2D(source,uvScreen+a-b).rgb+texture2D(source,uvScreen-a+b).rgb);
 gl_FragColor=vec4(mix(texture2D(detail,uvScreen).rgb,wide,.71),1.);
}
`
const develop=depthGLSL+`
uniform sampler2D source,bloom,ambientPass;
uniform float exposure,rainTime,wetLens;
uniform bool economy;
uniform vec2 halfSize;
uniform vec3 haze;
// Defocused beads on the outer rim of the visor. Keep the centre free for
// aiming. The normal shifts both the transmitted scene and the local bloom.
vec4 bead(vec2 pos,float time){
 vec3 cell=fract(floor(pos).xyx*vec3(.1131,.1277,.1009));
 cell+=dot(cell,cell.zyx+17.87);
 vec3 rnd=fract((cell.xxy+cell.yzz)*cell.zyx);
 float age=fract(time*(.115+.128*rnd.z)+rnd.x);
 float life=smoothstep(.0,.073,age)*(1.-smoothstep(.64,1.,age));
 vec2 offset=(rnd.xy-.5)*vec2(.58,.46);
 offset.y+=.13-age*.095-.165*smoothstep(.55,.91,age);
 vec2 p=fract(pos)-.5-offset;
 float width=.034+.118*rnd.z*rnd.z;
 p/=width;
 p.y*=.9-.14*age;
 p.x*=1.+.11*p.y;
 float r=length(p);
 float drop=(1.-smoothstep(.44,1.21,r))*life*smoothstep(.18,.83,rnd.y);
 return vec4(p,drop,r);
}
vec3 wetted(vec3 color,vec2 uv){
 vec2 ndc=abs(uv-.5)*2.;
 float rim=smoothstep(.5,.9,max(ndc.x,ndc.y));
 if(rim*wetLens<.001)return color;
 vec2 aspect=vec2(invSize.y/invSize.x,1.);
 vec2 q=(uv-.5)*aspect;
 vec4 drop=bead(q*8.4+vec2(.98,.22),rainTime);
 vec4 small=bead(q*17.3+vec2(3.47,2.79),rainTime*1.24);
 if(small.z>drop.z)drop=small;
 if(drop.z<.01)return color;
 vec2 target=uv-drop.xy*vec2(.026,.043)/aspect;
 vec2 blur=vec2(.0028,.0019)/aspect;
 vec3 scene=textureLod(source,target+blur,0.).rgb+textureLod(source,target-blur,0.).rgb;
 scene+=textureLod(source,target+blur*vec2(-1.,1.),0.).rgb+textureLod(source,target+blur*vec2(1.,-1.),0.).rgb;
 vec3 glint=textureLod(bloom,uv+vec2(0.,.03),0.).rgb;
 vec3 transmitted=scene*.217+glint*.51+vec3(.021,.029,.035);
 float caustic=1.-smoothstep(.13,.63,length(drop.xy-vec2(.04,-.46)));
 transmitted+=caustic*(vec3(.075,.088,.104)+.34*glint);
 return mix(color,transmitted,rim*wetLens*drop.z*.74);
}
vec3 bilateral(float d){
 vec2 v=uvScreen*halfSize-.5;
 vec2 anchor=floor(v),f=fract(v);
 vec3 sum=vec3(0.);float total=0.;
 for(int j=0;j<4;j++){
  vec2 t=vec2(float(j%2),float(j/2));
  vec4 s=texture2D(ambientPass,(anchor+t+.5)/halfSize);
  vec2 b=mix(1.-f,f,t);
  float w=b.x*b.y*exp2(-abs(d-s.a)*205.);
  sum+=w*s.rgb;
  total+=w;
 }
 return (sum+vec3(.004,0.,0.))/(total+.004);
}
vec3 filmic(vec3 c){
 c=max(c-.0015,vec3(0.));
 // Compress strong coloured highlights towards white at the shoulder.
 float m=max(c.r,max(c.g,c.b));
 c=mix(c,vec3(m),.36*smoothstep(1.15,5.8,m));
 vec3 color=(c*(2.42*c+.041))/(c*(2.33*c+.62)+.165);
 return clamp(color,0.,1.);
}
vec3 antialias(vec2 uv){
 vec3 c=texture2D(source,uv).rgb;
 vec3 a=texture2D(source,uv+vec2(-1.,-1.)*invSize).rgb;
 vec3 b=texture2D(source,uv+vec2(1.,-1.)*invSize).rgb;
 vec3 d=texture2D(source,uv+vec2(-1.,1.)*invSize).rgb;
 vec3 e=texture2D(source,uv+vec2(1.,1.)*invSize).rgb;
 vec4 ln=sqrt(max(vec4(luma(a),luma(b),luma(d),luma(e)),0.));
 float l=sqrt(max(0.,luma(c)));
 float lo=min(l,min(min(ln.x,ln.y),min(ln.z,ln.w)));
 float hi=max(l,max(max(ln.x,ln.y),max(ln.z,ln.w)));
 if(hi-lo<max(.039,hi*.103))return c;
 vec2 g=vec2(ln.z+ln.w-ln.x-ln.y,ln.x+ln.z-ln.y-ln.w);
 float reduce=.013+dot(ln,vec4(.027));
 vec2 stepUV=clamp(g/(min(abs(g.x),abs(g.y))+reduce),-5.,5.)*invSize;
 vec3 s=.5*(texture2D(source,uv+stepUV/6.).rgb+texture2D(source,uv-stepUV/6.).rgb);
 vec3 b2=s*.5+.25*(texture2D(source,uv+stepUV*.5).rgb+texture2D(source,uv-stepUV*.5).rgb);
 float avg=sqrt(max(0.,luma(b2)));
 return mix(c,(avg<lo||avg>hi)?s:b2,.72);
}
void main(){
 vec2 st=uvScreen;
 vec3 v=antialias(st);
 float z=distanceZ(st);
 if(!economy){
  vec3 vis=bilateral(encodeZ(z));
  v*=mix(vis.r,1.,smoothstep(.18,.93,luma(v)));
  v=mix(v,haze,vis.b*.164);
  v+=vis.g*vec3(1.,.45,.18);
 }
 // The horizontal diffusion follows highlights only. UI is drawn afterwards.
 vec3 glow=texture2D(bloom,st).rgb;
 if(!economy){
  vec2 offset=vec2(.007,0.);
  vec3 flare=texture2D(bloom,st+offset).rgb+texture2D(bloom,st-offset).rgb;
  flare+=.5*(texture2D(bloom,st+offset*2.5).rgb+texture2D(bloom,st-offset*2.5).rgb);
  glow+=flare*vec3(.071,.076,.08);
 }
 v+=glow*.265;
 if(!economy)v=wetted(v,st);
 vec2 radial=(st-.5)*vec2(1.28,1.);
 v*=exposure*(1.-.31*dot(radial,radial));
 float l=luma(v);
 v=mix(v,v*vec3(.89,1.01,1.07),1.-smoothstep(.028,.36,l));
 v=filmic(v);
 v=mix(vec3(luma(v)),v,1.048);
 gl_FragColor=vec4(max(v,0.),1.);
 #include <colorspace_fragment>
 gl_FragColor.rgb+=(noise(gl_FragCoord.xy)-.5)*.0052;
}
`

export function film(renderer,camera,lights,hdr){
 const geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3))
 const vertexCamera=new T.Camera()
 const screen=new T.Mesh(geom)
 screen.frustumCulled=false
 const zBuffer=new T.DepthTexture(1,1,T.UnsignedIntType)
 const params={type:hdr?T.HalfFloatType:T.UnsignedByteType,depthBuffer:false}
 const world=new T.WebGLRenderTarget(1,1,{...params,depthBuffer:true,depthTexture:zBuffer})
 const atmosphere=new T.WebGLRenderTarget(1,1,{...params,minFilter:T.NearestFilter,magFilter:T.NearestFilter})
 const smaller=Array.from({length:6},()=>new T.WebGLRenderTarget(1,1,params))
 const wider=Array.from({length:5},()=>new T.WebGLRenderTarget(1,1,params))
 const value=x=>({value:x})
 const shared={zBuffer:value(zBuffer),invSize:value(new T.Vector2()),clip:value(new T.Vector2(camera.near,camera.far))}
 const pass=(fragmentShader,uniforms)=>new T.ShaderMaterial({
  vertexShader:vertex,fragmentShader,uniforms,depthWrite:false,depthTest:false,blending:T.NoBlending
 })
 const aa=temporal(camera,world,shared,pass)
 const air=pass(visibility,{...shared,...lights.uniforms,
  eyeToWorld:value(camera.matrixWorld),proj:value(new T.Vector2()),ultra:value(false)
 })
 const down=pass(downsample,{source:value(null),texel:value(new T.Vector2()),extract:value(false)})
 const up=pass(upsample,{source:value(null),detail:value(null),texel:value(new T.Vector2())})
 const finish=pass(develop,{...shared,source:value(world.texture),ambientPass:value(atmosphere.texture),
  rainTime:value(0),wetLens:value(0),
  bloom:value(null),halfSize:value(new T.Vector2()),exposure:value(1),economy:value(false),haze:value(null)
 })
 function draw(material,target){
  renderer.setRenderTarget(target)
  screen.material=material
  renderer.render(screen,vertexCamera)
 }
 let economy=false,count=5
 function resize(w,h,mode){
  economy=mode==='low'
  count=economy?4:mode==='ultra'?6:5
  world.setSize(w,h)
  aa.resize(w,h,!economy&&hdr)
  shared.invSize.value.set(1/w,1/h)
  air.uniforms.ultra.value=mode==='ultra'
  air.uniforms.proj.value.set(camera.projectionMatrixInverse.elements[0],camera.projectionMatrixInverse.elements[5])
  atmosphere.setSize(Math.ceil(w*.5),Math.ceil(h*.5))
  finish.uniforms.halfSize.value.set(atmosphere.width,atmosphere.height)
  finish.uniforms.economy.value=economy
  for(let i=0;i<smaller.length;i++){
   const scale=2**(1+i)
   const x=i<count?Math.max(1,Math.ceil(w/scale)):1
   const y=i<count?Math.max(1,Math.ceil(h/scale)):1
   smaller[i].setSize(x,y);wider[i]?.setSize(x,y)
  }
 }
 function render(scene,brightness,time=0,rain=0){
  air.uniforms.proj.value.set(camera.projectionMatrixInverse.elements[0],camera.projectionMatrixInverse.elements[5])
  let prev=aa.render(renderer,scene,draw)
  finish.uniforms.source.value=prev.texture
  if(!economy)draw(air,atmosphere)
  for(let i=0;i<count;i++){
   down.uniforms.source.value=prev.texture
   down.uniforms.extract.value=i===0
   down.uniforms.texel.value.set(.96/prev.width,.96/prev.height)
   draw(down,smaller[i])
   prev=smaller[i]
  }
  for(let i=count-2;i>=0;i--){
   up.uniforms.source.value=prev.texture
   up.uniforms.detail.value=smaller[i].texture
   up.uniforms.texel.value.set(1.32/prev.width,.93/prev.height)
   draw(up,wider[i])
   prev=wider[i]
  }
  finish.uniforms.bloom.value=prev.texture
  finish.uniforms.haze.value=scene.fog.color
  finish.uniforms.rainTime.value=time
  finish.uniforms.wetLens.value=rain*.01
  finish.uniforms.exposure.value=.88*(brightness/100)**1.5
  draw(finish,null)
 }
 function lose(){
  aa.lose()
  for(const target of [world,atmosphere,...smaller,...wider])target.dispose()
 }
 return {resize,render,invalidate:aa.invalidate,lose}
}
