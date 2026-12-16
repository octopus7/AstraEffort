import * as T from 'three'

// The sky moves past a fixed setting sun. All light values are linear HDR.
function cloudVolume(){
 const size=64,data=new Uint8Array(size**3*4)
 let seed=649
 for(let i=0;i<data.length;i+=4){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  data[i]=seed>>>24
 }
 // A single trilinear fetch reads three permutations of the same lattice.
 for(let z=0;z<size;z++)for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const offset=(z*size*size+y*size+x)*4
  data[offset+1]=data[(y*size*size+x*size+z)*4]
  data[offset+2]=data[(x*size*size+z*size+y)*4]
 }
 const tex=new T.Data3DTexture(data,size,size,size)
 tex.wrapS=tex.wrapT=tex.wrapR=T.RepeatWrapping
 tex.minFilter=tex.magFilter=T.LinearFilter;tex.needsUpdate=true
 return tex
}

const common=`
 const vec3 west=normalize(vec3(-1.,.095,.13));
 const float tau=6.28318530718;
`

// Integrate a cloud deck once into an equirectangular texture. Its channels
// store sqrt(direct sunlight), ambient fill, transmittance and thin cirrus.
const bakeShader=common+`
 varying vec2 v;
 uniform highp sampler3D noiseMap;
 vec3 volume(vec3 p){return textureLod(noiseMap,p/64.,0.).rgb;}
 float field(vec3 p){return volume(p).r;}
 // Off-axis octaves keep the texture lattice out of the cloud silhouettes.
 const mat3 spin=mat3(.00,.80,.60,-.80,.36,-.48,-.60,-.48,.64);
 float density(vec3 p,float cover,bool detail){
  float height=(p.y-1.)/.54;
  float shape=smoothstep(0.,.27,height)*(1.-smoothstep(.55,1.,height));
  vec3 q=p*vec3(1.3,1.85,1.3)+vec3(5.54,13.09,18.69);
  vec3 warp=volume(q*1.68)-.5;
  q+=warp*.48+.086*volume(5.*q);
  float n=.412*field(q);
  q=spin*q*2.18;
  n+=.204*field(q);
  q=spin*q*2.14;
  n+=.14*field(q);
  if(detail){
   q=spin*q*2.19;
   n+=.088*field(q);
   q=spin*q*2.13;
   n+=.088*field(q)+.039*field(spin*q*2.2)+.029*field(q*4.48);
  } else n+=.122;
  return clamp((n-.509+cover-.175*(1.-shape))*13.5,0.,1.)*shape;
 }
 void main(){
  vec2 a=(v-vec2(.5,0.))*vec2(tau,tau*.25);
  vec3 ray=vec3(-cos(a.x)*cos(a.y),sin(a.y),sin(a.x)*cos(a.y));
  // Bound path length near the horizon and open the cloud deck in the west.
  float y=ray.y+.037*(1.-ray.y);
  vec3 dir=vec3(ray.x,y,ray.z)/y;
  float sun=max(0.,dot(ray,west));
  float cover=.061-.109*pow(sun,12.)*(1.-smoothstep(.21,.48,ray.y));
  const float stepSize=.54/float(STEPS);
  float t=1.,lit=0.,ambient=0.;
  vec3 r=fract(gl_FragCoord.xyx*vec3(.1031,.11369,.13787));r+=dot(r,r.yzx+19.19);
  float jitter=fract((r.x+r.y)*r.z);
  // Beer-Lambert absorption with a few lower-frequency self-shadow probes.
  for(int i=0;i<STEPS;i++){
   vec3 p=dir*(1.+stepSize*(float(i)+jitter));
   float d=density(p,cover,true);
   if(d<.002)continue;
   float shadow;
   #ifdef ECONOMY
    shadow=.99*density(p+west*.19,cover,false)+.61*density(p+west*.69,cover,false);
   #else
    shadow=.4*density(p+west*.105,cover,false)
          +.65*density(p+west*.315,cover,false)
          +.81*density(p+west*.77,cover,false);
   #endif
   float w=t*(1.-exp(-d*20.*stepSize/y));
   lit+=w*exp(-shadow*3.8)*(1.-.51*exp(-3.3*d));
   ambient+=w*(.153+1.15*(p.y-1.)+.25*(1.-d));
   t-=w;
   if(t<.005)break;
  }
  vec3 high=dir*vec3(3.9,1.34,8.44);
  high+=.83*vec3(field(high*.67),0.,field(.67*high.zxy));
  float veil=.52*field(high)+.24*field(spin*high*2.3)+.16*field(high*4.8)+.08*field(spin*high*10.);
  gl_FragColor=vec4(sqrt(lit),ambient,t,smoothstep(.33,.7,veil));
 }
`

function bakeHemisphere(renderer,low){
 const volume=cloudVolume()
 const width=Math.min(renderer.capabilities.maxTextureSize,low?896:2304)
 const target=new T.WebGLRenderTarget(width,low?280:640,{depthBuffer:false,wrapS:T.RepeatWrapping})
 const material=new T.ShaderMaterial({
  defines:{STEPS:low?12:24,ECONOMY:low},
  uniforms:{noiseMap:{value:volume}},
  vertexShader:`varying vec2 v;
   void main(){v=uv;gl_Position=vec4(position,1.);}`,
  fragmentShader:bakeShader
 })
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),material)
 quad.frustumCulled=false
 const save=renderer.getRenderTarget(),face=renderer.getActiveCubeFace(),level=renderer.getActiveMipmapLevel()
 const shadows=renderer.shadowMap.enabled
 try {
  renderer.shadowMap.enabled=false
  renderer.setRenderTarget(target)
  renderer.render(quad,new T.Camera())
 } finally {
  renderer.setRenderTarget(save,face,level)
  renderer.shadowMap.enabled=shadows
  volume.dispose();material.dispose();quad.geometry.dispose()
 }
 return target
}
const atmosphere=common+`
 varying vec3 sight;
 uniform sampler2D skyMap;
 uniform vec2 wind;
 uniform float daylight,overcast;
 vec2 panorama(vec2 p,float y){
  return vec2(.5+atan(p.y,p.x==0.?1.e-7:-p.x)/tau,4.*atan(y,max(length(p),1.e-7))/tau);
 }
 void main(){
  vec3 d=normalize(sight);
  float y=max(0.,d.y);
  vec2 drift=wind*(.03+y);
  vec2 uv=panorama(d.xz+drift,y);
  // Filter the stratified samples and advect the high veil more slowly.
  vec2 sp=.47/vec2(textureSize(skyMap,0));
  vec3 cloud=.25*(
    texture2D(skyMap,uv+sp).rgb+texture2D(skyMap,uv-sp).rgb+
    texture2D(skyMap,uv+sp*vec2(1.,-1.)).rgb+texture2D(skyMap,uv+sp*vec2(-1.,1.)).rgb);
  float veil=texture2D(skyMap,panorama(d.xz+.37*drift,y)).a;
  float light=cloud.x*cloud.x;
  float ambient=cloud.y;
  float transmit=cloud.z;
  float sun=clamp(dot(west,d),0.,1.);
  float warm=pow(sun,11.)*(1.-.62*smoothstep(.24,.54,y));
  float halo=pow(sun,78.);
  float aureole=pow(sun,480.);
  float near=exp(-y*7.);
  vec3 sky=mix(vec3(.013,.039,.076),vec3(.325,.449,.605),exp(-y*5.3));
  sky+=vec3(1.18,.318,.095)*warm*exp(-2.64*y);
  sky+=vec3(1.19,.41,.071)*halo+vec3(2.2,1.04,.29)*aureole;
  sky*=1.-veil*.32;
  sky+=mix(vec3(.055,.082,.118),vec3(.2,.124,.083),warm)*veil;
  vec3 shade=mix(vec3(.034,.077,.129),vec3(.276,.355,.463),near);
  shade+=vec3(.34,.117,.064)*near*warm;
  vec3 silver=vec3(.11,.161,.235)*(.46+.49*near);
  silver+=vec3(1.16,.46,.107)*(.019+.91*warm+1.54*halo+3.4*aureole);
  vec3 col=transmit*sky+shade*ambient+silver*light;
  vec3 horizon=vec3(.36,.449,.548)+vec3(.84,.23,.064)*warm;
  col=mix(col,horizon,exp(-y*15.));
  // Reuse the baked cloud structure for both the thin fair-weather veil
  // and the deeper layer at dusk. No new volume bake on a slider change.
  vec3 blue=mix(vec3(.103,.357,.94),vec3(.81,1.13,1.42),exp(-y*3.45));
  blue+=vec3(1.18,1.10,.88)*(halo+3.*aureole);
  vec3 cloudDay=vec3(.64,.78,.9)*ambient+vec3(1.55,1.62,1.68)*light;
  vec3 sunset=sky+vec3(1.1,.285,.092)*pow(sun,5.)*exp(-3.1*y);
  float spread=smoothstep(.04,.9,overcast);
  vec3 bright=mix(sunset,blue,daylight);
  vec3 layer=mix(col,blue*transmit+cloudDay,daylight);
  col=mix(bright,layer,.1+.9*sqrt(spread));
  col=mix(col,mix(vec3(.21,.30,.4),vec3(.74,.84,.91),daylight)*(.44+.53*near+ambient*.36),
   smoothstep(.64,1.,overcast)*.64);
  col=mix(col,mix(horizon,vec3(.85,1.13,1.38),daylight),exp(-y*15.));
  col=mix(vec3(.041,.064,.075),col,smoothstep(-.36,0.,d.y));
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
 }
`

export function createSky(scene,renderer,{daylight,overcast}){
 let map,coarse=false
 const wind=new T.Vector2()
 const material=new T.ShaderMaterial({
  depthWrite:false,side:T.BackSide,
  uniforms:{daylight,overcast,skyMap:{value:null},wind:{value:wind}},
  vertexShader:`varying vec3 sight;
   void main(){
    // Center on each active view, including the mirror and all six probe faces.
    sight=position;
    vec4 clip=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
    gl_Position=clip.xyww;
   }`,
  fragmentShader:atmosphere
 })
 const mesh=new T.Mesh(new T.SphereGeometry(1550,24,12),material)
 mesh.name='Blue hour'
 mesh.frustumCulled=false
 mesh.userData.unlit=true
 // Depth-test against the opaque city before shading the visible sky.
 mesh.renderOrder=1000
 scene.add(mesh)
 function reset(){
  map?.dispose()
  map=null
  material.uniforms.skyMap.value=null
 }
 function lost(){
  // Release old handles while their WebGL context is still current.
  reset()
  mesh.geometry.dispose()
 }
 renderer.domElement.addEventListener('webglcontextlost',lost)
 material.addEventListener('dispose',()=>{
  renderer.domElement.removeEventListener('webglcontextlost',lost)
  reset()
 })
 return {mesh,update(cam,time,low=false){
  if(!map||(coarse&&!low)){
   if(renderer.getContext().isContextLost())return
   reset()
   map=bakeHemisphere(renderer,low)
   coarse=low
   material.uniforms.skyMap.value=map.texture
  }
  mesh.position.copy(cam.position)
  wind.set(.2*(1-Math.cos(time*.011))+.095*Math.sin(time*.017)+cam.position.x*.00014,
           .27*Math.sin(time*.011)+cam.position.z*.00014)
 }}
}
