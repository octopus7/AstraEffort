import * as T from 'three'
import {canvas} from './kit.js'
import {cityGround} from './floodplain.js'
import {shopLights} from './station.js'
import {lamps,shadowGLSL} from './lighting.js'
import {trees,shelters,parked,skylight} from './streets.js'
import {pillars,cores,downlights} from './valley.js'

// Stationary area emitters are integrated in a small street-space atlas.
// The RGB channels hold irradiance, alpha stores contact visibility.
function lightAtlas(){
 const atlas=canvas(2048,1024,c=>{
  c.fillStyle='#000';c.fillRect(0,0,2048,1024)
  c.scale(2048/384,1024/192);c.translate(192,96)
  c.globalCompositeOperation='lighter'
  function pool(x,z,w,d,colour,energy){
   c.save()
   c.translate(x,z);c.scale(w,d)
   const gradient=c.createRadialGradient(0,0,0,0,0,1)
   for(const [r,a] of [[0,1],[.2,.82],[.56,.31],[1,0]])
    gradient.addColorStop(r,'rgba('+colour+','+energy*a+')')
   c.fillStyle=gradient;c.fillRect(-1,-1,2,2);c.restore()
  }
  const warm='255,148,66',white='225,219,195',cool='92,182,216'
  for(const [x,,z] of lamps){
   pool(x,z,9.3,8.4,warm,.59)
   pool(x,z,3.7,3.6,white,.22)
  }
  for(const [x,z] of shelters)for(const a of [-1,1]){
   pool(x+4.9*a,z,4.9,3.5,'255,192,112',.67)
   pool(x+5.2*a,z,2.2,2.4,white,.42)
  }
  for(const {x,z} of downlights)pool(x,z,6.6,6.6,'255,193,118',.21)
  for(const [x,z,isCool] of shopLights){
   pool(x,z,7.6,6.3,isCool?cool:'255,183,103',.47)
   pool(x,z,5.9,3.7,white,.3)
  }
  for(const x of [-93,16,82])for(const z of [-11.2,11.2])pool(x,z,2,2,cool,.42)
  const {x:cx,z:cz,w,d}=skylight
  for(const k of [-1,1])for(let i=-4;i<=4;i++){
   pool(cx+w*k*.5,cz+i*2.2,3.55,3.1,'109,146,255',.41)
   pool(cx+i*2.4,cz+d*k*.5,3.15,3.5,'156,137,255',.4)
  }
  c.globalCompositeOperation='destination-out'
  function contact(x,z,w,d,a){pool(x,z,w,d,'0,0,0',a)}
  for(const [x,z] of pillars)contact(x,z,2.9,2.85,.81)
  for(const [x,z] of cores)contact(x,z,6,6,.98)
  for(const [x,z] of trees){
   contact(x,z,3.2,2.9,.42);contact(x,z,1.85,1.78,.78)
  }
  for(const [x,z] of shelters)contact(x,z,7.48,4.05,.93)
  for(const [x,,z] of lamps)contact(x,z*8.45/6.93,.63,.68,.74)
  for(const x of [-112,-101,-62,-15,12,77,86,101]){
   for(const z of [-21,21])contact(x,z,2.85,1.19,.68)
  }
  contact(3,-17,2.1,1.4,.84)
 })
 atlas.colorSpace=T.NoColorSpace
 return atlas
}

// A lower-density city-wide atlas connects each road light to the pavement
// without an extra shadow pass or a renderable mesh per fixture.
export function districtLighting({lamps,entries,trees}){
 const atlas=canvas(1536,1536,c=>{
  c.fillStyle='#000';c.fillRect(0,0,1536,1536);c.translate(1056,1280)
  c.globalCompositeOperation='lighter'
  function spot(x,z,r,color){
   const gradient=c.createRadialGradient(x,z,0,x,z,r)
   for(const [offset,a] of [[0,1],[.27,.74],[.65,.23],[1,0]]){
    gradient.addColorStop(offset,'rgba('+color+','+a+')')
   }
   c.fillStyle=gradient;c.fillRect(x-r,z-r,2*r,2*r)
  }
  for(const [x,z] of lamps){
   spot(x,z,10.5,'146,106,67')
   spot(x,z,4.6,'73,72,61')
  }
  for(const [x,z] of entries){
   spot(x,z,11.5,'68,52,38')
   spot(x,z,5.5,'115,95,69')
  }
  c.globalCompositeOperation='destination-out'
  for(const [,,x,z] of lamps)spot(x,z,1.59,'0,0,0')
  for(const [x,z] of trees)spot(x,z,2.76,'0,0,0')
  for(const [x,z] of parked)for(let i=-1;i<=1;i++)spot(x+i*1.47,z,2.2,'0,0,0')
 })
 atlas.colorSpace=T.NoColorSpace
 return atlas
}

// A tile of aggregate with rounded stone edges and rough seams. R is diffuse
// variation, GB are slopes, A is the rock's response to a grazing highlight.
function aggregate(){
 const size=512,cells=104
 const data=new Uint8Array(size*size*4),h=new Float32Array(size*size)
 let seed=61903
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const stones=new Float32Array(cells*cells*3)
 for(let i=0;i<stones.length;i++)stones[i]=random()
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=x*cells/size,v=y*cells/size,i=y*size+x
  let first=5,second=6,albedo=0
  for(let cy=Math.floor(v)-1;cy<=Math.floor(v)+1;cy++){
   for(let cx=Math.floor(u)-1;cx<=Math.floor(u)+1;cx++){
    const j=((cy+cells)%cells*cells+(cx+cells)%cells)*3
    const distance=(cx+stones[j]-u)**2+(cy+stones[j+1]-v)**2
    if(distance<first){second=first;first=distance;albedo=stones[j+2]}
    else if(distance<second)second=distance
   }
  }
  const body=Math.min(1,(second-first)*7)
  const a=.29*body+.43*albedo+random()*.25
  h[i]=body*.43+albedo*.25+.24*random()
  data[i*4]=Math.round(a*255)
  data[i*4+3]=Math.round(255*body*albedo)
 }
 const wrap=i=>(i+size)%size
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const i=y*size+x
  data[i*4+1]=128+128*(h[y*size+wrap(x-1)]-h[y*size+wrap(x+1)])
  data[i*4+2]=128+128*(h[wrap(y-1)*size+x]-h[wrap(y+1)*size+x])
 }
 const tex=new T.DataTexture(data,size,size)
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter
 tex.anisotropy=4;tex.needsUpdate=true
 return tex
}

const vertex=`
attribute float zone;
varying float terrain;
varying vec3 p;
varying vec4 ndc;
void main(){
 terrain=zone;
 p=(modelMatrix*vec4(position,1.)).xyz;
 ndc=projectionMatrix*viewMatrix*vec4(p,1.);
 gl_Position=ndc;
}
`
const fragment=shadowGLSL+`
varying float terrain;
uniform sampler2D streamMirror;
uniform vec4 aperture;
varying vec3 p;
varying vec4 ndc;
uniform sampler2D plan,detail,streetLights,districtLights,noiseMap,refl,grit;
uniform float time,busX,busZ,density;
uniform bool economy,ultra;
uniform float daylight,overcast,wetness,precip;
uniform vec3 haze;
float sat(float f){return clamp(f,0.,1.);}
float sq(float v){return v*v;}
float noise(vec2 uv){return texture2D(noiseMap,uv/256.).r;}
float fbm(vec2 q){return .54*noise(q)+.28*noise(q*2.05)+.12*noise(q*4.2)+.06*noise(q*8.4);}
vec3 hash(vec2 v){
 vec3 u=fract(v.xyx*vec3(.1031,.11369,.13787));
 u+=dot(u,u.yzx+19.19);
 return fract((u.xxy+u.yxx)*u.zyx);
}
vec2 ripple(vec2 surface,float clock){
 vec3 phase=hash(floor(surface));
 vec2 offset=fract(surface)-.5-(phase.xy-.5)*.41;
 float t=fract(phase.z+clock*(.81+.53*phase.x));
 float dist=length(offset);
 float phaseR=dist-(.135+.11*phase.y)*sqrt(t);
 float slope=sin(phaseR*128.)*exp2(-1210.*sq(phaseR))*(1.-t)*smoothstep(0.,.051,t);
 return slope*offset/max(.01,dist);
}
float visibility(vec3 q,float seed){
 float coverage=shadowCoverage(q);
 if(coverage<.01)return .48;
 vec2 axis=vec2(cos(seed),sin(seed));
 float lit=0.;
 const mat2 rotate=mat2(-.73737,.67549,-.67549,-.73737);
 float blocker=sunDepth(q.xy);
 float penumbra=1.6+min(5.,max(0.,q.z-blocker)*108.);
 int count=economy?4:(ultra?16:9);
 for(int i=0;i<16;i++){
  if(i>=count)break;
  vec2 delta=axis*shadowStep*penumbra*sqrt((float(i)+.55)/float(count));
  lit+=step(q.z-.00036,sunDepth(q.xy+delta));
  axis=rotate*axis;
 }
 return mix(.48,lit/float(count),coverage);
}
vec3 direct(vec2 w){
 // Two low beams, a rear light pair, boarding light and the active information screen.
 vec2 b=w-vec2(busX,busZ);
 float ahead=max(b.x-5.8,0.);
 float width=.55+ahead*.19;
 float cone=exp2(-sq((abs(b.y)-.88)/width)*1.8);
 cone*=smoothstep(.05,1.8,ahead)*exp2(-.17*ahead);
 float red=exp2(-1.55*sq(abs(b.y)-.86)-.5*sq(b.x+6.2));
 float door=exp2(-.39*sq(b.y-1.59)-.075*sq(b.x-1.8));
 vec2 screen=w-vec2(3.,-16.45);
 vec3 board=vec3(.062,.61,.38)*exp2(-dot(screen,screen)*.58);
 vec3 sum=vec3(3.25,2.44,1.54)*cone+vec3(.56,.029,.012)*red+vec3(.48,.30,.16)*door+board;
 return sum;
}
void main(){
 vec2 w=p.xz;
 if(all(lessThan(abs(w-aperture.xy),aperture.zw)))discard;
 vec3 view=cameraPosition-p;
 float d=length(view);
 vec3 v=view/d;
 vec2 localUv=vec2(.5+w.x/384.,.5-w.y/192.);
 float region=1.-smoothstep(.865,.98,max(abs(w.x/192.),abs(w.y/96.)));
 vec2 cityUV=vec2((w.x+1056.)/1536.,1.-(w.y+1280.)/1536.);
 vec3 s=texture2D(plan,cityUV).rgb;
 vec4 paving=texture2D(detail,localUv);
 vec3 base=mix(s,paving.rgb,region);
 vec4 area=mix(texture2D(districtLights,cityUV),texture2D(streetLights,localUv),region);
 float water=1.-smoothstep(.0028,.005,s.r);
 float green=smoothstep(.014,.032,s.g-s.r)*(1.-smoothstep(-.001,.009,s.b-s.g))*(1.-region);
 float asphalt=1.-smoothstep(.03,.084,s.r);
 asphalt=mix(asphalt,1.-smoothstep(.55,.93,paving.a),region);
 bool river=terrain>4.5;
 if(terrain>.5){
  water=river?1.:0.;
  green=float(terrain<1.5);
  asphalt=float(abs(terrain-2.)<.5);
  float grass=fbm(w*1.1)+.19*noise(w*27.);
  base=terrain<1.5?mix(vec3(.018,.052,.019),vec3(.154,.254,.063),grass*grass)
      :terrain<2.5?vec3(.086,.098,.106)
      :terrain<3.5?vec3(.39,.377,.31)
      :terrain<4.5?vec3(.091,.098,.087):vec3(.01,.053,.055);
 }
 float paved=1.-asphalt;
 float wet=fbm(w*vec2(.65,1.1))+.115*(noise(w*11.)-.5);
 float grain=noise(w*92.);
 float fine=noise(w*36.);
 vec2 tiles=w*vec2(1.25,2.);
 vec2 edge=abs(fract(tiles+.5)-.5);
 vec2 seam=1.-smoothstep(vec2(.0),max(fwidth(tiles)*1.15,vec2(.009,.015)),edge);
 float mortar=max(seam.x,seam.y)*(1.-smoothstep(5.,31.,d))*paved*(1.-green)*(1.-water);
 float stone=hash(floor(tiles)).x;
 vec4 gravel=texture2D(grit,w*.674);
 float micro=gravel.r-.546;
 float macro=fbm(w*3.82);
 float puddle=max(water,wetness*smoothstep(.465,.669,wet+.057*asphalt+micro*.07))*(1.-mortar*.77);
 // Raise the texture of the tactile pavers independently of the asphalt.
 float amber=smoothstep(.11,.22,base.r-base.b)*paved*region;
 float lane=step(abs(abs(w.y)-12.25),.25);
 float tactileUV=mix(w.x,w.y,lane)*16.;
 float ribs=cos(tactileUV*6.28318)*max(0.,1.-fwidth(tactileUV));
 vec2 pip=fract(w*16.)-.5;
 float dots=smoothstep(.17,.32,length(pip))*max(0.,1.-16.*length(fwidth(w)));
 float relief=amber*mix(.45-dots,ribs,lane);
 puddle*=(1.-.67*amber)*(1.-.95*green);
 float tarmac=1.-paved;
 float textureVal=.73+.36*grain+.18*fine+mix(.15,.28,tarmac)*(fbm(w*6.)-.5);
 base*=textureVal*(1.-mortar*.55)*(1.+(stone-.5)*.14*paved);
 base*=1.+(.72+.76*asphalt)*micro*(1.-.64*puddle)+.24*relief+.18*(macro-.51);
 vec2 noiseN=vec2(grain-.5,noise(w.yx*67.+.21)-.5);
 vec2 bump=noiseN*.6+(vec2(fine,noise(w*vec2(5.,23.)))-.5);
 bump+=vec2(noise(w*3.),noise(w.yx*3.+.47))*.18-.09;
 float near=1.-smoothstep(9.,31.,d);
 vec2 impacts=vec2(0.);
 if(!economy&&precip>0.&&d<31.){
  impacts=precip*(ripple(w*1.63,time*.972)+.62*ripple(w.yx*2.12+1.37,time*1.16).yx)*near;
 }
 bump+=vec2(relief,-relief)*.38+(gravel.gb-.5)*(.5+.92*asphalt);
 bump*=mix(.87,.067,puddle)*(.76+tarmac*.42);
 bump+=impacts*(.38+puddle*.52);
 // The mirror has a 12% guard band so refraction cannot stretch an edge pixel.
 vec2 uv=.5+vec2(.5,-.5)*ndc.xy/ndc.w*.88;
 float grazing=1.-sat(v.y);
 vec2 distortion=bump*vec2(.013,.039)*(.44+.56*grazing);
 if(water>.5){
  // Advect the capillary waves at two scales, with the slow current going east.
  vec2 f=w*vec2(1.3,3.7)-vec2(time*.63,0.);
  vec2 waves=vec2(noise(f+time*.42),noise(f.yx-time*.32))-.5;
  waves+=.52*(vec2(noise(f*4.2+time),noise(f.yx*3.8-time*.9))-.5);
  distortion+=waves*vec2(.018,.058);
 }
 vec2 sampleUv=clamp(uv+distortion,.001,.999);
 float lod=mix(1.82+tarmac*.57,.28,puddle)+.35*near;
 vec3 reflection=river?textureLod(streamMirror,sampleUv,.52).rgb:textureLod(refl,sampleUv,lod).rgb;
 if(!economy&&!river){
  vec2 tap=vec2(.0008,.0041)*lod;
  vec3 spread=(textureLod(refl,sampleUv+tap,lod).rgb+textureLod(refl,sampleUv-tap,lod).rgb)*.5;
  reflection=mix(reflection,spread,.44);
 }
 float shadow=visibility((lightVP*vec4(p,1.)).xyz,grain*6.28);
 float ao=area.a;
 vec2 b=w-vec2(busX,busZ);
 ao*=1.-.89*(1.-smoothstep(.73,1.8,abs(b.y)))*(1.-smoothstep(5.,6.2,abs(b.x)));
 vec3 illumination=vec3(.30,.425,.57)+vec3(.49,.27,.123)*shadow;
 illumination=mix(illumination,vec3(.71,.86,1.08)+vec3(.91,.81,.61)*shadow,daylight);
 illumination*=1.-.17*overcast;
 illumination+=area.rgb*(1.76-.74*daylight);
 illumination+=direct(w);
 vec3 surface=base*illumination*(.92-.44*puddle)*ao;
 float fresnel=.041+.959*pow(grazing,5.);
 float spec=mix(.068+.35*fresnel,.30+.66*fresnel,puddle);
 spec*=(.145+.855*wetness)*(1.-smoothstep(62.,185.,d));
 spec*=(1.-.52*mortar)*(1.-.88*green);
 spec*=.94+micro*.44+gravel.a*.16-.3*amber;
 spec=mix(min(.96,spec),.29+.56*pow(grazing,2.),water);
 if(water>.5){
  surface=vec3(.013,.065,.061)*(.61+.49*shadow);
  reflection*=vec3(.63,.82,.85);
 }
 if(green>.5)surface*=.77+fbm(w*17.)*.69;
 surface=mix(surface,reflection*(.68+.32*ao),spec);
 // Rough asphalt catches narrow bright streaks, even beyond the mirror pools.
 vec3 hot=max(vec3(0.),reflection-.39);
 surface+=wetness*hot*(.085+.13*grazing+.08*puddle)*ao*(1.-green);
 surface+=vec3(.016,.023,.034)*length(impacts)*puddle;
 surface+=max(0.,gravel.a-.71)*(.065+.35*area.rgb)*near*(1.-puddle);
 surface=mix(surface,haze,1.-exp(-density*density*d*d));
 gl_FragColor=vec4(max(surface,0.),1.);
 #include <colorspace_fragment>
}
`

export function streetSurface(plan,detail,mirror,streamMirror,time,noiseMap,lights,haze){
 const uniforms={...lights.uniforms,plan:{value:plan},detail:{value:detail},
  districtLights:{value:null},streetLights:{value:lightAtlas()},grit:{value:aggregate()},refl:{value:mirror.texture},time,noiseMap,haze:{value:haze},
  streamMirror:{value:streamMirror.texture},
  aperture:{value:new T.Vector4(skylight.x,skylight.z,skylight.w*.5-2.65,skylight.d*.5-2.65)},
  economy:{value:false},ultra:{value:false}}
 const material=new T.ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader:fragment})
 const mesh=new T.Mesh(cityGround(),material)
 mesh.userData.unlit=true
 return mesh
}
