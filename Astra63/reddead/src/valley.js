import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {ground,road,river,seeded,smooth,clamp,mix} from './land.js'
import {showers} from './rain.js'
import {mirroredSurface} from './reflection.js'
const {sin,cos,abs,min,max}=Math
const random=seeded(1894)
// The terrain, river and splash rings use a common world-space grid. Noise R is
// height, G is grit and BA are signed derivatives of the same seamless field.
function tiled(data,n,anisotropy=2) {
 const t=new T.DataTexture(data,n,n)
 t.wrapS=t.wrapT=T.RepeatWrapping
 t.generateMipmaps=true
 t.magFilter=T.LinearFilter
 t.minFilter=T.LinearMipmapLinearFilter
 t.anisotropy=anisotropy
 t.needsUpdate=true
 return t
}
function noiseTexture(){
 const n=512,data=new Uint8Array(n*n*4),f=new Float32Array(n*n)
 for(let s=4;s<=512;s*=2){
  const a=Float32Array.from({length:s*s},()=>random()-.5)
  const amp=.95*Math.pow(4/s,.49)
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   const x=i*s/n,y=j*s/n,l=x|0,m=y|0,h=(l+1)%s,k=(m+1)%s
   const u=smooth(0,1,x-l),v=smooth(0,1,y-m)
   f[i+j*n]+=amp*mix(mix(a[l+m*s],a[h+m*s],u),mix(a[l+k*s],a[h+k*s],u),v)
  }
 }
 for(let i=0;i<f.length;i++){
  const x=i&511,y=i>>9
  data[i*4]=255*clamp(.5+f[i]*.73)
  data[i*4+1]=255*random()
  data[i*4+2]=255*clamp(.5+2.5*(f[(x+1&511)+y*n]-f[(x-1&511)+y*n]))
  data[i*4+3]=255*clamp(.5+2.5*(f[x+(y+1&511)*n]-f[x+(y-1&511)*n]))
 }
 return tiled(data,n)
}

// Compact height and albedo tile. Grains, angular river gravel and dry stems
// are individually laid down, then differentiated for relief under low sun.
function sediment(){
 const n=512,r=seeded(22867),col=new Float32Array(n*n),h=new Float32Array(n*n)
 const data=new Uint8Array(n*n*4)
 const idx=(x,y)=>(x&511)+(y&511)*512
 for(let i=0;i<h.length;i++){
   const k=r()
   h[i]=k*.14
   col[i]=.21+.52*k
 }
 for(let i=0;i<7300;i++){
   const x=r()*n,y=r()*n,a=r()*6.28,c=cos(a),s=sin(a)
   const leaf=i<160
   const radius=leaf?7+r()*13:1.4+8*r()**5
   const width=leaf?.45+r()*.78:radius*(.38+.61*r())
   const elevation=leaf?.13:.17+radius*.21,shade=leaf?.46+.5*r():.2+.71*r()
   const rough=.035+r()*.16
   for(let l=Math.floor(y-radius-1);l<=y+radius+1;l++)
   for(let j=Math.floor(x-radius-1);j<=x+radius+1;j++){
     const dx=j-x,dy=l-y,u=(dx*c-dy*s)/radius,v=(dx*s+dy*c)/width
     const d=leaf?u*u+(v+u*u*.7)**2:u*u+v*v+rough*(sin(u*7)+sin(v*3)+r()*.46)
     if(d>1.35)continue
     const p=idx(j,l)
     if(d>=1){col[p]*=.77;continue}
     const height=Math.sqrt(1-d)
     h[p]=height*elevation+.11*r()
     col[p]=shade*(.63+.37*height)+.13*(r()-.5)
   }
 }
 for(let i=0;i<h.length;i++){
   const x=i&511,y=i>>9
   data[i*4]=255*clamp(col[i])
   data[i*4+1]=255*clamp(.5+(h[idx(x-1,y)]-h[idx(x+1,y)])*.67)
   data[i*4+2]=255*clamp(.5+(h[idx(x,y-1)]-h[idx(x,y+1)])*.67)
   data[i*4+3]=255*clamp(h[i]*.55)
 }
 return tiled(data,n,6)
}

// Reuse the sun visibility already resolved by MeshStandardMaterial's PCF
// sample. Suppress part of the warm hemispheric bounce in occluded areas.
const indirect=`
 #include <lights_fragment_end>
 float sunlight=1.;
 #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
   sunlight=clamp(directLight.color.r/max(.0001,directionalLight.color.r),0.,1.);
   reflectedLight.indirectDiffuse*=mix(mix(vec3(.52,.63,.72),vec3(.84),wet),vec3(1.),sunlight);
 #endif
`

const fluids=mirroredSurface+`
 uniform sampler2D grain,sediment;
 uniform vec3 lips,impacts[4];
 uniform float wet,clock;
 // Rain dimples travel out from randomly timed impacts. A larger concentric
 // wave responds to the rider entering water or passing through pooled mud.
 vec3 ripples(vec2 p) {
   vec2 cell=p*2.1;
   vec3 salt=textureLod(grain,(floor(cell)+.5)/512.,0.).gba;
   float age=fract(.92*clock+salt.r);
   vec2 center=fract(cell)-.28-.44*salt.gb;
   float d=length(center);
   float t=d-.35*age;
   float fleck=sin(83.*t)*exp(-24.*abs(t))*(1.-age);
   vec2 drop=center/max(.01,d)*fleck*wet*(1.-smoothstep(.19,.27,d));
   vec2 pulses=vec2(0.);
   for(int k=0;k<4;k++){
     vec3 splash=impacts[k];
     if(splash.z>=1.)continue;
     vec2 off=p-splash.xy;
     float radius=length(off);
     float a=radius-splash.z*1.41;
     float pulse=sin(30.*a)*exp(-abs(a)*7.5)*(1.-splash.z);
     pulses+=off/max(.01,radius)*pulse*.278;
   }
   if(lips.z>.001){
     vec2 off=p-lips.xy;
     float r=length(off);
     pulses+=off/max(.01,r)*(.095*sin(43.*r-9.7*clock)+.031*cos(71.*r-11.8*clock))*exp(-r*2.95)*lips.z;
   }
   float spray=(1.-smoothstep(.025,.065,d))*(1.-smoothstep(.01,.115,age))*wet;
   return vec3(drop*.095+pulses,spray);
 }
`
function terrain(scene,uniforms){
 const mat=new T.MeshStandardMaterial({roughness:.94})
 mat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,uniforms)
  s.vertexShader='attribute vec2 soil; varying vec2 vSoil; varying vec3 vP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;vSoil=soil;')
  s.fragmentShader=fluids+'uniform sampler2D meadowShade; uniform vec2 meadowCenter; varying vec2 vSoil; varying vec3 vP;\n'+s.fragmentShader.replace('#include <color_fragment>',`
    vec2 p=vP.xz;
    vec4 banks=texture2D(grain,p*.029);
    vec4 earth=texture2D(grain,p*.173);
    vec4 loam=texture2D(grain,p*.654);
    vec4 grit=texture2D(sediment,p*.268);
    vec4 soil=texture2D(sediment,mat2(.62,.43,-.43,.62)*p);
    vec4 stones=texture2D(sediment,p*.117+vec2(.53,.14));
    float inland=smoothstep(5.,8.4,vSoil.y);
    float yard=(1.-smoothstep(4.9,8.,abs(p.x)))*(1.-smoothstep(36.,48.,abs(p.y-136.)));
    float mill=(1.-smoothstep(5.,14.,abs(p.x+4.)))*(1.-smoothstep(8.,17.,abs(p.y+174.)));
    float bank=1.-smoothstep(.17,.91,vP.y+earth.r*.21);
    float grainMix=loam.r*.29+earth.r*.44+banks.r*.27;
    float pathWidth=vSoil.x+.56*(loam.r-.5)+.86*(earth.r-.5)+.43*(grit.r-.5);
    float roadMask=max(max(yard*.91,mill*.75),1.-smoothstep(1.51,2.6,pathWidth));
    float d=vSoil.x-.85-.12*(earth.r-.5)-.071*(loam.r-.5)-.038*(grit.r-.5);
    float crossing=sin(p.y*.307+.3*earth.r)*.17;
    d+=yard*(crossing+.1*sin(p.y*.429-.213*p.x));
    float rut=(1.-smoothstep(.031,.15,abs(d)))*inland*(.54+.68*grainMix);
    float track=(1.-smoothstep(.02,.15,abs(abs(p.x+2.35+crossing+.19*earth.r)-.91)))*yard;
    float rim=(1.-smoothstep(.018,.078,abs(abs(d)-.145)))*inland;
    float worn=1.-smoothstep(.13,.53,abs(d+.18));
    float gravel=clamp(.15+.68*bank+.25*(1.-inland)+.36*(1.-roadMask)+.3*earth.r-.4*worn,0.,1.);
    vec3 dry=mix(vec3(.113,.061,.034),vec3(.416,.235,.108),.7*grainMix+.15);
    vec3 grass=mix(vec3(.053,.051,.018),vec3(.189,.141,.064),smoothstep(.22,.72,banks.r*.51+earth.r*.49));
    vec3 clay=mix(grass,dry,roadMask*.94+.06);
    vec2 field=(p-meadowCenter)/80.;
    float underGrass=texture2D(meadowShade,field+.5).r*(1.-smoothstep(.328,.478,length(field)));
    clay*=1.-.49*underGrass;
    clay=mix(clay,vec3(.129,.08,.046)*(.45+grainMix),bank);
    // Mineral chips and bits of straw retain individual highlights.
    float mosaic=.6*(grit.r-.48)+.44*(soil.r-.48)+.72*(stones.r-.48)*gravel;
    float pebbles=clamp(stones.a*gravel+.48*grit.a,0.,1.);
    clay=mix(clay,vec3(.235,.181,.135),pebbles);
    clay*=max(.18,.96+1.27*mosaic+.44*(loam.r-.5)-.13*worn-.32*rut+.071*rim-.18*track);
    // The drainage channels wet first. Under boardwalks and the mill roof
    // the soil stays dusty until the rivulets reach them.
    float shade=step(90.,p.y)*step(p.y,180.)*smoothstep(6.2,7.2,abs(p.x)+.38*earth.r);
    shade=max(shade,step(p.y,-178.)*step(-192.,p.y)*(1.-smoothstep(7.,10.,abs(p.x+6.))));
    float rain=wet*(1.-.87*shade);
    float absorption=clamp(rain*(1.+.43*rut+.28*track+.25*(1.-grainMix)),0.,1.);
    float mud=max(bank,absorption);
    float depression=.47*earth.r+.34*banks.r+.19*loam.r-.148*rut-.065*track+.034*rim+.086*pebbles;
    vec3 geomNormal=normalize(cross(dFdx(vP),dFdy(vP)));
    float puddle=smoothstep(depression+.252,depression+.37,.79*rain)*smoothstep(.981,.999,geomNormal.y);
    puddle*=.57+.43*roadMask;
    float cloud=texture2D(grain,p*.0025+clock*.00048).r;
    diffuseColor.rgb=clay*mix(.72,1.09,smoothstep(.19,.72,cloud))*(1.-mud*.46)*(1.-.32*puddle);
    vec3 rainDrop=vec3(0.);
    if(wet>.03 && puddle>.02) rainDrop=ripples(p);
  `).replace('#include <roughnessmap_fragment>',`
    float roughnessFactor=mix(.95-.33*mud,.18,puddle);
  `).replace('#include <normal_fragment_maps>',`
    vec2 relief=(soil.gb-.5)*.5+(grit.gb-.5)*.81+(stones.gb-.5)*gravel*.93+(earth.ba-.5)*.17;
    vec2 grad=vec2(dFdx(d),dFdy(d));
    vec2 du=dFdx(p), dv=dFdy(p);
    float det=du.x*dv.y-dv.x*du.y;
    vec2 rutSlope=vec2(dv.y*grad.x-du.y*grad.y,du.x*grad.y-dv.x*grad.x)*sign(det)/max(.000001,abs(det));
    relief-=rutSlope*sign(d)*rut*(1.-rut)*1.12;
    relief=mix(relief,.04*relief+rainDrop.xy,puddle);
    normal=normalize(normal+mat3(viewMatrix)*vec3(relief.x,0.,relief.y));
  `).replace('#include <lights_fragment_end>',indirect).replace('#include <opaque_fragment>',`
    vec3 eye=normalize(cameraPosition-vP);
    vec3 reflected=reflect(-eye,normal*mat3(viewMatrix));
    float sheen=.064+.71*pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),4.);
    vec3 overcast=mix(vec3(.31,.35,.39),vec3(.13,.16,.2),smoothstep(.03,.98,reflected.y));
    float skyline=texture2D(grain,reflected.xz*.33).r;
    float blocked=(1.-smoothstep(.0,.24,reflected.y-.2*skyline));
    // The mill and storefronts cut the skyline reflected in low puddles.
    vec2 wall=p.xy+reflected.xz*4.5/max(.03,reflected.y);
    float timber=yard*smoothstep(8.,9.,abs(wall.x));
    timber=max(timber,mill*(1.-smoothstep(8.,11.,abs(wall.x+6.)))*(1.-smoothstep(-180.,-178.,wall.y)));
    vec3 mirrored=mix(overcast,vec3(.092,.057,.046),timber);
    if(puddle>.006){
      vec2 jitter=vec2(.5,-1.)*(.012*(earth.ba-.5)+.124*rainDrop.xy+.011*relief);
      vec3 damp=planar(vP,jitter,mirrored*(1.-.69*blocked),1.46-.91*puddle+.42*grit.a);
      outgoingLight-=reflectedLight.indirectSpecular*puddle*.95;
      outgoingLight=mix(outgoingLight,damp,clamp(puddle*sheen,.0,.92));
    }
    outgoingLight+=vec3(.112,.122,.147)*rainDrop.z*puddle;
    #include <opaque_fragment>
  `)
 }
 // Adjacent patches must use exactly the same samples on their shared
 // edge. Subdivision depends on the axis alone, including at LOD changes.
 const xs=[-550,-128,-49,49,128,550],zs=[-550,-228,-18,18,210,550]
 const xStep=[6.5,1.95,.43,1.95,6.5],zStep=[6,.88,.32,.88,6]
 for(let i=0;i<5;i++)for(let j=0;j<5;j++){
   const dx=xs[i+1]-xs[i],dz=zs[j+1]-zs[j]
   const nx=Math.ceil(dx/xStep[i]),nz=Math.ceil(dz/zStep[j])
   const g=new T.PlaneGeometry(dx,dz,nx,nz)
   g.rotateX(-Math.PI/2);g.translate(xs[i]+dx/2,0,zs[j]+dz/2)
   const pos=g.attributes.position,soil=new Float32Array(pos.count*2)
   for(let k=0;k<pos.count;k++){
    const x=pos.getX(k),z=pos.getZ(k)
    pos.setY(k,ground(x,z))
    soil[2*k]=min(14,road(x,z))
    soil[2*k+1]=abs(z-river(x))
   }
   g.setAttribute('soil',new T.BufferAttribute(soil,2));g.computeVertexNormals()
   // Match finite differences exactly at region borders.
   const normals=g.attributes.normal
   for(let k=0;k<pos.count;k++){
    if(k>nx&&k<pos.count-nx-1&&k%(nx+1)!==0&&k%(nx+1)!==nx)continue
    const x=pos.getX(k),z=pos.getZ(k)
    normals.setXYZ(k,ground(x-.25,z)-ground(x+.25,z),.5,ground(x,z-.25)-ground(x,z+.25))
   }
   g.normalizeNormals()
   const m=new T.Mesh(g,mat);m.receiveShadow=true;scene.add(m)
 }
}
function creek(scene,uniforms){
 const g=new T.PlaneGeometry(920,11.3,1380,25);g.rotateX(-Math.PI/2)
 const pos=g.attributes.position,a=[]
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),z=pos.getZ(i)+river(x)
  pos.setZ(i,z);a.push(ground(x,z))
 }
 g.setAttribute('bed',new T.Float32BufferAttribute(a,1))
 const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.225,metalness:.04})
 m.onBeforeCompile=s=>{
   Object.assign(s.uniforms,uniforms)
   s.vertexShader='attribute float bed; varying float depth; varying vec3 wp; uniform float clock;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   transformed.y+=.013*sin(position.x*2.2-clock*2.+position.z)*sin(position.z*3.+clock);
   wp=transformed;depth=-bed+transformed.y;`)
   s.fragmentShader=fluids+'varying vec3 wp; varying float depth;\n'+s.fragmentShader.replace('#include <color_fragment>',`
    vec2 p=wp.xz;
    vec2 q=vec2(p.x-clock*.38,p.y-.18*sin(p.x*.158));
    // Project a stationary wind ripple over a pair of advected layers.
    vec4 a=texture2D(grain,q*vec2(.124,.172));
    vec4 b=texture2D(grain,p*vec2(.076,.096)-clock*vec2(.019,.004));
    vec4 micro=texture2D(grain,p*vec2(.43,.68)-clock*vec2(.136,.032));
    vec2 smoothWave=.061*vec2(cos(p.x*5.8-clock*4.+a.r*3.),sin(p.y*7.+p.x*1.6-clock*1.5+b.r*4.));
    vec2 slopeWater=(a.ba-.5)*.175+(b.ba-.5)*.133+(micro.ba-.5)*.047+smoothWave*.77;
    vec3 impact=ripples(p);
    slopeWater+=impact.xy;
    vec3 wave=normalize(vec3(slopeWater.x,1.,slopeWater.y));
    vec3 viewRay=normalize(cameraPosition-wp);
    vec3 ref=reflect(-viewRay,wave);
    float fres=.045+.84*pow(1.-clamp(dot(viewRay,wave),0.,1.),4.);
    // Refract a shallow gravel bed, modulating it with moving caustic bands.
    vec2 bedPoint=p-depth*(viewRay.xz*.24+slopeWater*.38);
    vec4 gravel=texture2D(sediment,bedPoint*.115);
    float caustic=pow(max(0.,1.-abs(a.r+b.r-.94)*3.),4.);
    vec3 creekBed=mix(vec3(.093,.059,.034),vec3(.32,.222,.127),gravel.r);
    creekBed*=.64+gravel.a*.6+.43*caustic*(1.-wet);
    vec3 riverCol=mix(creekBed,vec3(.009,.064,.056),smoothstep(-.08,.52,depth)*.99);
    // Pigment coils around small eddies under the bank. Two scales of
    // domain warping keep separate veins of ink visible as they disperse.
    vec2 dye=vec2(p.x-clock*.38,p.y-2.01-.092*p.x)+.164*slopeWater;
    dye+=vec2(.13*(a.r-.5),.36*(b.r-.5));
    float cell=floor(dye.x/2.6);
    float spin=mod(cell,2.)*2.-1.;
    vec2 offset=vec2(mod(dye.x,2.6)-1.3,dye.y-.22*spin);
    offset.y*=1.24+.24*sin(1.16*cell+clock*.67);
    float angle=spin*(2.71+.97*sin(1.89*cell+.44*clock))*exp(-dot(offset,offset)*3.38);
    vec2 eddy=dye+mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*offset-offset;
    vec2 curl=vec2(texture2D(grain,eddy*.156).r,texture2D(grain,eddy*.092+.31).r)-.5;
    vec2 swirl=eddy+.57*curl;
    float vein=texture2D(grain,swirl*.28+vec2(.033,.01)*clock).r;
    float width=.18+.295*vein+.14*curl.x;
    float fleck=swirl.y+.12*sin(2.5*swirl.x+vein*2.)+.19*sin(swirl.x*1.3+clock*.23);
    float plume=1.-smoothstep(.067,width,abs(fleck));
    float wisp=1.-smoothstep(.0,.183,abs(fleck+.56+.27*curl.x+.15*vein));
    float threads=1.-smoothstep(.0,.083,abs(fleck-.418-.36*curl.y));
    float pigment=1.-smoothstep(.15,.71,abs(fleck));
    float ink=clamp(plume+.62*wisp+.45*threads+.24*pigment,0.,1.)*smoothstep(-5.1,-2.,p.x)* (1.-smoothstep(3.3,7.3,p.x));
    ink*=smoothstep(-.06,.12,depth)*(.71+.28*smoothstep(.22,.5,vein));
    riverCol=mix(riverCol,mix(vec3(.081,.001,.004),vec3(.36,.007,.005),vein),ink);
    float wash=1.-smoothstep(-.12,.1,depth+.12*(b.r-.5));
    float bubbles=smoothstep(.57,.81,micro.r+.21*b.r+.1*a.g);
    float froth=wash*bubbles+.09*smoothstep(.75,.9,a.r)*bubbles+impact.z*.76;
    diffuseColor.rgb=mix(riverCol,vec3(.53,.49,.375),froth*.7);
   `).replace('#include <normal_fragment_maps>','normal=normalize(mat3(viewMatrix)*wave);')
    .replace('#include <lights_fragment_end>',indirect)
    .replace('#include <opaque_fragment>',`
    // Inexpensive environment estimate. Intersect the reflected ray with
    // the trestle's girder and deck planes and break it up in the current.
    float range=(26.58-wp.x)/(abs(ref.x)<.001?.001:ref.x);
    vec2 beam=wp.zy+range*ref.zy;
    float beamU=abs(fract(beam.x/6.25)-.5)*6.25;
    float diagonal=abs(beamU*1.49-(beam.y-3.));
    float girder=1.-smoothstep(.03,.36,min(min(beamU,diagonal),min(abs(beam.y-3.),abs(beam.y-7.64))));
    girder*=step(0.,range)*(1.-smoothstep(23.,26.,abs(beam.x)))*(1.-smoothstep(2.21,2.54,abs(beam.y-5.33)));
    vec2 deck=wp.xz+ref.xz*2.87/max(.002,ref.y);
    float underside=(1.-smoothstep(3.09,4.14,abs(deck.x-30.)))*(1.-smoothstep(23.,25.,abs(deck.y)));
    vec3 reflectedSky=mix(vec3(.82,.56,.325),vec3(.12,.244,.36),smoothstep(.01,.87,ref.y));
    reflectedSky=mix(reflectedSky,vec3(.284,.331,.37),wet);
    float reflectionNoise=texture2D(grain,ref.xz*.49+wp.xz*.009).r;
    float hills=1.-smoothstep(.018,.199,ref.y-.19*reflectionNoise);
    vec3 landscape=mix(reflectedSky,vec3(.081,.085,.054),hills);
    landscape=mix(landscape,vec3(.042,.027,.021),max(girder,underside)*.83);
    vec2 offsetWave=vec2(-.071,.164)*slopeWater;
    vec3 reflected=planar(wp,offsetWave,landscape,.42+min(1.64,length(slopeWater)*6.));
    float glints=pow(max(0.,dot(ref,normalize(vec3(.78,.346,-.49)))),1380.);
    outgoingLight-=reflectedLight.directSpecular*.94+reflectedLight.indirectSpecular*.91;
    outgoingLight=mix(outgoingLight,reflected,fres*(.81+.19*sunlight)*(1.-.81*ink));
    outgoingLight+=vec3(1.,.71,.32)*glints*sunlight*(1.-wet)*3.81;
    #include <opaque_fragment>
   `)
 }
 const w=new T.Mesh(g,m);w.receiveShadow=true;scene.add(w)
}
function trail(scene){
 const mat=new T.MeshStandardMaterial({color:0x301808,roughness:1,transparent:true,polygonOffset:true,polygonOffsetFactor:-2,depthWrite:false})
 const pieces=[]
 for(let i=0;i<55;i++){
   const z=-14-i*.89,x=-1+(z+12)*.39+.18*sin(i*.28)+(i%2===0?.29:-.29)
   const hoof=new T.TorusGeometry(.108,.032,5,14,i%4===0?3.5:4.65)
   hoof.rotateX(-Math.PI/2);hoof.rotateY(-.36);hoof.scale(.84,.48,1.25)
   const pos=hoof.attributes.position
   for(let j=0;j<pos.count;j++)pos.setY(j,pos.getY(j)+ground(x+pos.getX(j),z+pos.getZ(j))+.041)
   hoof.translate(x,0,z);pieces.push(hoof)
 }
 scene.add(new T.Mesh(mergeGeometries(pieces),mat))
 const wood=new T.MeshStandardMaterial({color:0x69503c})
 const wire=new T.MeshStandardMaterial({color:0x4f3a29})
 const fence=[]
 for(let i=0;i<9;i++){
   const x=-22-i*.75,z=-62-i*2.4,y=ground(x,z)
   fence.push(new T.BoxGeometry(.132,1.55,.14).translate(x,y+.64,z))
   if(!i) continue
   for(const dy of [.54,1.14]){
    const b=new T.Vector3(x,y+dy,z), a=new T.Vector3(x+.75,ground(x+.75,z+2.4)+dy,z+2.4)
    const geo=new T.TubeGeometry(new T.QuadraticBezierCurve3(a,a.clone().lerp(b,.5).add(new T.Vector3(0,-.21,0)),b),8,.015,4)
    scene.add(new T.Mesh(geo,wire))
   }
 }
 const m=new T.Mesh(mergeGeometries(fence),wood);m.castShadow=true;scene.add(m)
 const cg=new T.PlaneGeometry(.6,1,14,22),fabric=new T.Mesh(cg,new T.MeshStandardMaterial({side:T.DoubleSide,color:0x9e2419,roughness:.83}))
 fabric.position.set(-22,ground(-22,-62)+.75,-62.37);scene.add(fabric)
 return (t,fade)=>{
   mat.opacity=1-fade
   const p=cg.attributes.position
   for(let i=0;i<p.count;i++)p.setZ(i,sin(p.getX(i)*23+t*2)*.06+(.5-p.getY(i))*(.38+.23*sin(t*3+p.getY(i)*6)))
   p.needsUpdate=true;cg.computeVertexNormals()
 }
}
export function createValley(scene,mirror){
 const u={...mirror,clock:{value:0},wet:{value:0},grain:{value:noiseTexture()},sediment:{value:sediment()},
    impacts:{value:[]},lips:{value:new T.Vector3()}}
 terrain(scene,u);creek(scene,u)
 const animate=trail(scene)
 const rainfall=showers(scene,u)
 return (dt,s,{muzzle,impacts})=>{
   u.clock.value=s.time;u.wet.value=s.wet
   u.impacts.value=impacts
   const lips=u.lips.value
   if(muzzle&&muzzle.y<.056)lips.set(muzzle.x,muzzle.z,1.-smooth(.003,.056,muzzle.y))
   else lips.z*=Math.exp(-dt*4)
   animate(s.time,s.fade)
   rainfall(s)
 }
}
