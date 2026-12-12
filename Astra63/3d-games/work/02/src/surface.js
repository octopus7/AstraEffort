import * as T from 'three'
import {rng} from './geometry.js'

// Keep one opaque, shadow-receiving ground draw. The extra material response
// runs before fog and tone mapping so the warning decals always render on top.
export function floor(scene,map,width,depth,y,z,roughness,metalness=0){
  const material=new T.MeshStandardMaterial({map,roughness,metalness})
  const plane=new T.Mesh(new T.PlaneGeometry(width,depth),material)
  plane.rotation.x=-Math.PI/2;plane.position.set(0,y,z)
  plane.receiveShadow=true;scene.add(plane)
  scene.userData.floor=material
  return plane
}

const dusk=`
  float wave = grit(P*vec2(3.7,29.)+vec2(0.,clock*.62));
  float wet = smoothstep(.38,.68,grit(P*vec2(.64,1.31))*.6+grit(P*vec2(2.8,5.3))*.26+wave*.14);
  float polish = .13+.87*wet;
  float shimmer = .45+wave*.89;
  vec2 sun = normalize(vec2(-30.,-108.)-cameraPosition.xz);
  float crossSun = dot(P-cameraPosition.xz,vec2(-sun.y,sun.x));
  float dx = crossSun/(.45+eye*.082)+(wave-.5)*.58;
  float streak = 1./(1.+3.8*dx*dx);
  float path = smoothstep(3.,16.,eye);
  vec2 side = P+V*.65;
  float rail = band(abs(side.x)-10.99, .08,1.08);
  float strip = band(mod(side.y+1.5,3.)-1.5,.59,.87);
  vec3 glint=mix(vec3(.02,.42,.77),vec3(1.,.46,.05),band(mod(side.y+6.,12.)-6.,.8,1.));
  outgoingLight *= mix(vec3(.64,.77,1.01),vec3(.23,.38,.64),wet);
  outgoingLight += vec3(.16,.046,.009)*path/(1.+dx*dx*.18);
  outgoingLight += (vec3(1.,.29,.039)*streak*(.45+path*.72)
    +vec3(.81,.55,.24)*streak*streak*path+glint*rail*strip)*polish*shimmer;
  for(int i=0;i<2;i++){
    vec2 jet = (P-jets[i].xy)*vec2(2.47,.68);
    outgoingLight+=vec3(.035,.52,.94)*polish*shimmer*jets[i].z/(1.+dot(jet,jet));
  }
`

const lunar=`
  float dust = grit(P*vec2(2.3,1.8));
  float strata = grit(P*vec2(.32,1.17)+P.y*.15);
  float shadow = smoothstep(.013,.069,reflectedLight.directDiffuse.r);
  outgoingLight *= mix(vec3(.49,.58,.79),vec3(.94,1.,1.08),shadow)*(.54+strata*.49+dust*.26);
  float lamp = abs(abs(P.x)-10.);
  float interval = mod(P.y-6.+2.77,5.54)-2.77;
  outgoingLight += vec3(.035,.27,.44)*band(lamp,0.,2.34)*band(interval,.15,2.03);
  outgoingLight += vec3(.38,.48,.65)*smoothstep(.81,.98,grit(P*32.))*shadow;
`

export const canopy=`
  vec2 tree = P*vec2(.52,.71);
  float sway = sin(P.y*.93+clock*.87)*.17;
  float branches=grit(tree+vec2(.12*sway,.07*sway));
  float leaves=grit(tree*4.3+sway);
  float sunfleck=smoothstep(.51,.65,branches*.62+leaves*.26+grit(tree*12.+sway)*.12);
`
const forest=canopy+`
  float beam=band(P.x-.29*P.y-2.+sway,.05,4.)+band(P.x-.29*P.y+7.,.05,3.);
  float footprint=smoothstep(.024,.122,max(fwidth(P.x),fwidth(P.y)));
  float closeUp=1.-smoothstep(10.,27.,eye);
  float verge=smoothstep(1.25,5.8,abs(P.x));
  float tuft=grit(P*6.3+grit(P*1.42)*1.4);
  float grain=mix(texture2D(grainMap,P*31.4/128.,.26).r,.5,.48*footprint);
  float bed=grit(P*1.57+tuft*.15);
  float clump=texture2D(grainMap,(P*10.7+tuft*.59)/128.,.54).r;
  float gritEdge=((clump-.5)*.235+(grain-.5)*.136)*(1.-.46*footprint);
  float dirt=(1.-smoothstep(.32,.51,bed+.24*(tuft-.5)+gritEdge*.56))*closeUp;
  float bark=smoothstep(.002,.061,diffuseColor.r-diffuseColor.g);
  float moss=(1.-bark)*smoothstep(.42,.69,.64*tuft+.36*bed+gritEdge);
  vec3 soil=vec3(.139,.061,.027)*(.13+tuft*.66+grain*.55+clump*.83);
  outgoingLight=mix(outgoingLight,soil,dirt*.87*(1.-bark));
  outgoingLight=mix(outgoingLight,outgoingLight*vec3(1.82,.88,.57),bark);
  outgoingLight+=vec3(.086,.16,.015)*moss*(.08+grain+.78*clump)*(.26+.74*verge);
  outgoingLight*=mix(vec3(.53,.61,.75),vec3(1.54,1.32,.8),sunfleck);
  outgoingLight*=1.+closeUp*((tuft-.5)*.27+(grain-.5)*.49)*(.48+.52*verge);
  outgoingLight+=vec3(.18,.149,.024)*sunfleck*(.12+.56*beam);
  // Centre the root highlights on the grain. Broaden reflections when
  // the grooves are smaller than a pixel, especially in landscape touch.
  vec2 d=vec2(.00081,0.);
  vec2 grad=vec2(texture2D(map,vMapUv+d,.61).r-texture2D(map,vMapUv-d,.61).r,
    texture2D(map,vMapUv+d.yx,.61).r-texture2D(map,vMapUv-d.yx,.61).r);
  grad*=3.48-2.33*footprint;
  vec3 bump=normalize(vec3(-grad.x+(grain-.5)*.14,1.,grad.y));
  vec3 shine=reflect(normalize(vec3(V.x,-1.,V.y)),bump);
  float glint=pow(max(0.,dot(shine,normalize(vec3(-.42,.73,-.65)))),13.-6.*footprint);
  outgoingLight+=vec3(.32,.54,.58)*glint*(.71*bark+.19*dirt+.036)*(.52+tuft)*closeUp*(1.-.42*footprint);
`

const hive=`
  float tide=sin(P.y*.92+P.x*.24+pulse);
  float fold=grit(P*vec2(3.2,6.)+tide*.15);
  float edge=band(abs(P.x)-11.,.3,5.7);
  vec2 pupil=P+V*7.12-vec2(5.6,-34.);
  float dx=pupil.x/(1.7+eye*.23)+(fold-.5)*1.35;
  float streak=1./(1.+dx*dx)*band(pupil.y,.4,23.);
  outgoingLight*=vec3(.65,.51,.81)*(.81+fold*.31);
  outgoingLight+=vec3(.74,.022,.16)*edge*(.29+.71*fold)*signal;
  outgoingLight+=vec3(.64,.138,.05)*streak*(.09+.79*fold)*signal;
  outgoingLight+=vec3(.123,.005,.15)*signal*max(0.,tide)*smoothstep(.06,.23,diffuseColor.r);
  // A second layer of connective fibres wraps around the raised tissue.
  // Filter the smallest strands as they recede to avoid crawling highlights.
  vec2 flow=P*vec2(.82,.64);
  float path=flow.x+.44*sin(flow.y*2.46+flow.x*.72)+.56*grit(flow);
  float cord=grit(vec2(path*4.6,flow.y*1.67));
  float thread=path*11.+.59*cord;
  float softEdge=smoothstep(.033,.146,max(fwidth(P.x),fwidth(P.y)));
  float weave=mix(texture2D(grainMap,vec2(thread*1.9,P.y*4.4)/128.,.42).r,.5,.63*softEdge);
  float ridges=sin(6.283*thread)*(1.-smoothstep(.08,.42,fwidth(thread)));
  float tight=1.-smoothstep(9.,23.,eye);
  vec2 bump=vec2(texture2D(map,vMapUv+vec2(.001,0.),.36).r,
    texture2D(map,vMapUv+vec2(0.,.00078),.36).r)-diffuseColor.rr;
  bump*=1.-softEdge*.74;
  vec3 coat=normalize(vec3(-bump.x*3.8+(weave-.5)*.36,1.,bump.y*4.1+(cord-.5)*.34));
  vec3 reflected=reflect(normalize(vec3(V.x,-1.,V.y)),coat);
  float gloss=pow(max(0.,dot(reflected,normalize(vec3(.29,.6,-.86)))),18.);
  float soft=pow(max(0.,dot(reflected,normalize(vec3(-.41,.67,-.78)))),14.);
  outgoingLight*=1.+tight*(.108*ridges+.52*(cord-.5)+.41*(weave-.5));
  outgoingLight+=vec3(.16,.027,.079)*signal*tight*smoothstep(.51,.87,cord)*(.46+weave+.16*tide);
  outgoingLight+=tight*(vec3(.40,.17,.27)*gloss+vec3(.13,.089,.181)*soft)*(.058+weave*weave);
`

const hangar=`
  vec2 high=P+V*10.67;
  vec2 low=P+V*1.88;
  float scuff=grit(P*vec2(3.8,26.));
  float stripe=mod(high.y-11.+3.5,7.)-3.5+(scuff-.5)*.87;
  float rack=band(abs(high.x)-4.43,2.25,3.48);
  float ceiling=(.53*band(stripe,.13,1.34)+.14*band(stripe,.21,3.2))*rack;
  ceiling+=.46*band(abs(high.x)-1.87,.06,.72);
  float rail=band(abs(low.x)-10.53,.05,1.13)*band(mod(low.y-11.,7.)-3.5,1.95,3.);
  vec2 side=P+V*1.82;
  float alert=band(abs(side.x)-10.17,.08,.77)*band(mod(side.y-11.+3.5,7.)-3.5,.4,1.32);
  float shine=(.58+.39*scuff)*smoothstep(3.,14.,eye);
  outgoingLight*=vec3(.37,.53,.76);
  outgoingLight+=vec3(.49,.8,1.)*ceiling*smoothstep(-39.,-33.,high.y)*shine;
  outgoingLight+=vec3(.04,.56,.86)*rail*shine+vec3(1.,.33,.02)*alert*shine;
  vec2 door=P+V*4.35;
  float red=band(abs(door.x)-7.52,.09,1.23)*band(door.y+36.91,.7,12.);
  outgoingLight+=signal<0.?vec3(.03,.44,.29)*red:vec3(.54,.046,.016)*red*signal;
`

const uniforms=`
varying vec2 floorPoint;
uniform float clock,signal,pulse;
uniform vec4 zone;
uniform sampler2D grainMap;
uniform vec3 jets[2];
uniform vec3 head,tail;
uniform float power;
float grit(vec2 uv){return texture2D(grainMap,uv/128.).r;}
float band(float v,float a,float b){return 1.-smoothstep(a,b,abs(v));}
vec2 mirror(vec3 pos){
  return mix(pos.xz,cameraPosition.xz,pos.y/(cameraPosition.y+pos.y));
}
`
const muted=`
  if(zone.w>0.){
    float d=distance(P,zone.xy);
    float mask=1.-smoothstep(zone.z+.032,zone.z+.57,d);
    outgoingLight*=1.-.74*mask*zone.w;
  }
`
const bounce=`
  if(power>0.){
    vec2 m=P-head.xz;
    vec2 n=P-tail.xz;
    float flare=1./(1.+dot(m,m)*.79+head.y*head.y*.3);
    float splash=1./(1.+dot(n,n)*1.34+tail.y*tail.y*.56);
    outgoingLight+=vec3(.008,.33,.58)*power*(flare+splash);
    #ifdef POLISHED
      vec2 a=mirror(head),d=mirror(tail)-a;
      float t=clamp(dot(P-a,d)/max(.0001,dot(d,d)),0.,1.);
      vec2 q=P-a-d*t;
      float line=1./(1.+dot(q,q)*67.);
      outgoingLight+=vec3(.04,.51,.74)*line*power*(.28+.66*grit(P*vec2(4.,18.)));
    #endif
  }
`

export function floorLight(scene,index){
  // A single small tile breaks up the highlights. Mipmaps filter distant
  // flecks when the camera tilts or a mobile screen reduces the resolution.
  const r=rng(13694),data=Uint8Array.from({length:128*128},()=>r()*256)
  const noise=new T.DataTexture(data,128,128,T.RedFormat)
  noise.wrapT=noise.wrapS=T.RepeatWrapping
  noise.minFilter=T.LinearMipmapLinearFilter
  noise.magFilter=T.LinearFilter
  noise.generateMipmaps=true
  noise.needsUpdate=true
  const u={
    clock:{value:0},signal:{value:1},grainMap:{value:noise},
    jets:{value:[new T.Vector3(),new T.Vector3()]},power:{value:0},
    head:{value:new T.Vector3()},tail:{value:new T.Vector3()}
  }
  const mat=scene.userData.floor
  if(index===2||index===3)u.zone={value:new T.Vector4(0,0,0,0)}
  if(index===3)u.pulse=scene.userData.pulse
  scene.userData.lighting={index,uniforms:u}
  mat.addEventListener('dispose',()=>noise.dispose())
  mat.customProgramCacheKey=()=>'ground'+index
  mat.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,u)
    shader.vertexShader='varying vec2 floorPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n floorPoint=(modelMatrix*vec4(position,1.)).xz;')
    const type=index===0||index===4?'#define POLISHED\n':''
    if(index===2)shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',
      'diffuseColor *= texture2D(map,vMapUv,.37);')
    shader.fragmentShader=type+uniforms+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 P=floorPoint;
      vec2 V=(P-cameraPosition.xz)/cameraPosition.y;
      float eye=length(P-cameraPosition.xz);
      ${[dusk,lunar,forest,hive,hangar][index]}
      ${bounce}
      ${u.zone?muted:''}
      #include <opaque_fragment>
    `)
  }
  let last,at=-1,previous=0
  return (run,shot,camera)=>{
    const t=run.time
    u.clock.value=t
    if(u.zone){
      const area=run.strikes[0],v=u.zone.value
      if(area)v.set(area.x,area.z,area.radius,1)
      else v.w=Math.max(0,v.w-6*Math.max(0,t-previous))
      previous=t
    }
    if(shot&&shot!==last){
      at=t;last=shot
      u.head.value.copy(shot.m);u.tail.value.copy(shot.end)
      // A miss aimed below the horizon can cross the ground plane.
      if(shot.end.y<0)u.tail.value.lerp(shot.m,-shot.end.y/(shot.m.y-shot.end.y))
    }
    u.power.value=Math.max(0,1-(t-at)*5.7)
    if(index===0){
      const craft=scene.userData.craft,eye=camera.position
      for(const [i,p] of u.jets.value.entries()){
        const plume=craft.jets[1+i*2]
        if(!craft.body.visible||!plume.visible){p.z=0;continue}
        plume.getWorldPosition(p)
        p.y=Math.max(.1,p.y-.7)
        const k=p.y/(eye.y+p.y)
        p.set(p.x+(eye.x-p.x)*k,p.z+(eye.z-p.z)*k,plume.scale.y)
      }
    }
    if(index===3||index===4)u.signal.value=scene.userData.glow
  }
}
