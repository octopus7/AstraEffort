import {Vector4} from 'three'
import {canopy} from './surface.js'
import {biteTime,inBite,volleyTime} from './combat.js'
import {chargeTime} from './wisp.js'

// Reuse the floor's clock, light probes, and drifting canopy. In view space
// X and Y would follow the camera instead of the lights in the environment.
const field=[
  `
    vec3 L=normalize(vec3(-30.,12.65,-108.)-X);
    float glint=pow(max(0.,dot(R,L)),14.);
    float top=clamp(dot(N,L)+.25,0.,1.);
    light=vec3(1.,.41,.116)*(glint*.97+rim*(.22+top*1.77));
    light+=vec3(.19,.057,.018)*max(0.,-N.y)*.73;
  `,`
    vec3 L=normalize(vec3(-.89,.45,-.31));
    light=vec3(.62,.84,1.)*(rim*max(.11,dot(N,L)+.55)+.8*pow(max(0.,dot(R,L)),29.));
    light+=vec3(.026,.074,.19)*max(0.,R.x);
  `,`
    vec2 P=X.xz+vec2(.48,.07)*X.y;
    ${canopy}
    outgoingLight*=mix(vec3(.62,.72,.85),vec3(1.34,1.25,1.),sunfleck);
    light=mix(vec3(.05,.4,.19),vec3(1.,.87,.31),sunfleck)*(rim+.147*max(0.,N.y));
  `,`
    vec3 L=normalize(vec3(5.6,7.12,-34.)-X);
    light=vec3(.91,.026,.28)*signal*(rim*(.58+abs(N.x))+.178*max(0.,-N.y));
    light+=vec3(1.,.33,.079)*signal*pow(max(0.,dot(R,L)),15.);
  `,`
    float rail=pow(abs(R.x),6.);
    float ceiling=pow(max(0.,R.y),6.);
    light=vec3(.094,.64,.97)*(rim*(.44+abs(N.x))+.2*rail)+vec3(.36,.56,.61)*ceiling;
    light+=(signal<0.?vec3(.04,.88,.52):vec3(.97,.196,.058)*signal)*max(0.,-N.y)*.15;
  `
]
const declarations=`
  uniform float clock,signal,power;
  uniform vec3 head,tail;
  uniform sampler2D grainMap;
  uniform vec4 cue,body;
  float grit(vec2 uv){return texture2D(grainMap,uv/128.).r;}
`
const finish=`
  vec3 X=cameraPosition-vViewPosition*mat3(viewMatrix);
  vec3 N=normal*mat3(viewMatrix);
  vec3 V=normalize(cameraPosition-X),R=reflect(-V,N);
  float edge=clamp(1.-dot(N,V),0.,1.);
  float rim=edge*edge;
  float enamel=smoothstep(.016,.21,max(diffuseColor.r,diffuseColor.b));
  vec3 light;
  outgoingLight*=.83+.18*N.y;
`
const cobalt=`
  outgoingLight+=light*(.36+.62*enamel)+vec3(.024,.195,.52)*rim*edge;
  vec3 delta=head-X;
  float flash=power*max(0.,dot(N,normalize(delta)))/(1.+dot(delta,delta)*.83);
  outgoingLight+=vec3(.02,.55,.83)*(flash+cue.w*(.28+rim));
`
const chitin=`
  outgoingLight+=light*(.13+.43*enamel)+vec3(.097,.047,.28)*rim;
  // A single crest-to-jaw sweep, timed to the actual committed attack.
  // Leave teeth and bright eye lenses intact for recognition in a pack.
  if(cue.x!=0.){
    vec3 rel=(X-body.xyz)*body.w;
    float band=1.-smoothstep(.025,.215,abs(rel.z*.32-rel.y*.47+.37-(cue.y*1.65-.47)));
    float shell=(.045+.955*enamel)*(1.-smoothstep(.28,.61,diffuseColor.g));
    vec3 tint=cue.x<0.?vec3(.008,.67,.75):cue.z>0.?vec3(1.,.041,.16):vec3(1.,.18+.149*cue.y,.012);
    float mask=abs(cue.x)*shell;
    outgoingLight*=1.-.78*mask;
    outgoingLight+=tint*mask*(.14+.28*max(0.,N.y)+.26*cue.y+rim*1.19+.72*band);
    outgoingLight+=vec3(1.,.66,.21)*max(0.,cue.x)*band*shell*.38;
  }
  if(cue.w>0.){
    vec3 d=(tail-X)*body.w;
    float hit=1.-smoothstep(.065,.63,length(d-V*dot(V,d)));
    outgoingLight+=vec3(.32,.71,1.)*(.015+hit*.61)*cue.w*(1.-.62*abs(cue.x));
  }else if(cue.w<0.)outgoingLight-=vec3(.02,.62,.98)*cue.w*rim;
`

export function coating(scene,root,pilot=false){
  const [solid,glow]=scene.userData.palette
  const material=solid.clone(),cue=new Vector4(0,0,0,0),body=new Vector4()
  root.userData.palette=[material,glow]
  material.roughness=pilot?.49:.56
  material.metalness=pilot?.27:.16
  const {index=0,uniforms}=scene.userData.lighting||{}
  material.customProgramCacheKey=()=>index+(pilot?'armor':'chitin')
  material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,uniforms,{cue:{value:cue},body:{value:body}})
    shader.fragmentShader=declarations+shader.fragmentShader.replace('#include <opaque_fragment>',
      finish+field[index]+(pilot?cobalt:chitin)+'\n#include <opaque_fragment>')
  }
  return {body,cue}
}

// Update every channel on reused actors, including the first frame back
// from the pool. The HUD and the material share the very same priority foe.
export function illuminate(skin,e,player,first,shot){
  const duration=e.air?chargeTime:e.boss?volleyTime:biteTime
  let strength=0
  if(e.warn>0){
    if(!e.bite)strength=.59
    else if(!inBite(player,e.bite))strength=-.72
    else strength=first===e?1:.36
  }
  skin.body.set(e.x,e.y,e.z,1/e.size)
  skin.cue.set(strength,e.warn>0?1-e.warn/duration:0,e.air||e.kind==='x'?1:0,
    shot?.foe===e?Math.min(1,e.hit/.061):-Math.max(0,e.stun))
}
