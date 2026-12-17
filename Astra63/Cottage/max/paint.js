import * as THREE from 'three'

// Pigments are evaluated directly from position and local workshop coordinates.
// All colour mixing below uses display RGB, similar to mixing the painted swatches.
const varying = `
varying vec3 vPoint,vNormalW,vPaint,vParams;
varying vec2 vGrain;
varying float vOpen;
`
const vertexShader = varying + `
attribute vec3 pigment,params;
attribute vec2 grain;
attribute float openness;
#include <common>
#include <shadowmap_pars_vertex>
void main(){
  vPoint=position;
  vNormalW=normal;
  vGrain=grain;
  vPaint=pigment;
  vParams=params;
  vOpen=openness;
  vec4 worldPosition=modelMatrix*vec4(position,1.);
  vec3 transformedNormal=normalMatrix*normal;
  gl_Position=projectionMatrix*viewMatrix*worldPosition;
  #include <shadowmap_vertex>
}
`

const fragmentShader = varying + `
#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
float hash2(vec2 p){
  vec3 p3=fract(vec3(p.xyx)*vec3(.1071,.11369,.13787));
  p3+=dot(p3,p3.yzx+19.19);
  return fract((p3.x+p3.y)*p3.z);
}
// Broken planes of colour with triangular, rather than axis-aligned, facets.
float pigmentNoise(vec2 p){
  p=mat2(.91,.413,-.413,.91)*p;
  p.x+=.53*p.y;
  vec2 cell=floor(p), f=fract(p);
  vec2 k=f.x>f.y?vec2(1,0):vec2(0,1);
  float a=hash2(cell),b=hash2(cell+k),c=hash2(cell+vec2(1));
  return (a+(b-a)*max(f.x,f.y)+(c-b)*min(f.x,f.y))*2.-1.;
}
float flake(vec2 p){
  float n=pigmentNoise(p);
  n+=.48*pigmentNoise(p.yx*2.71+3.6)+.24*pigmentNoise(p*7.13);
  return .58*n+.14*floor(n*3.+.5);
}
float cut(float x,float threshold,float softness){
  return smoothstep(threshold-softness,threshold+softness,x);
}
float falloff(vec2 d){return exp(-dot(d,d));}
vec3 oak(vec3 color, vec2 p,float wear){
  float x=p.x,y=p.y;
  float deform=2.6*pigmentNoise(p*vec2(.013,.031))+
      .74*pigmentNoise(p*vec2(.027,.08))+1.94*sin(x*.033+.09*y);
  y+=deform;
  vec2 field=vec2(x,y);
  float broad=flake(field*vec2(.011,.056)), fibre=pigmentNoise(field*vec2(.024,.306));
  float n=flake(field*vec2(.048,.16));
  float gloss=pigmentNoise(field*vec2(.041,.097));
  float line=y*.115+fibre*.095+.22*gloss;
  float seam=fract(line);
  float slit=(1.-smoothstep(.015,.10,abs(seam-.24)))*cut(gloss,.13,.25);
  float shine=(1.-smoothstep(.02,.13,abs(seam-.405)))*cut(gloss,.07,.42);
  float splinter=cut(broad+.26*gloss+.14*n,.79,.068);
  float lift=cut(wear+.39*gloss+.25*broad,.78,.19);
  float dry=cut(fibre+.34*n,.76,.21);
  color+=vec3(1.,.88,.53)*(.078*broad+.049*n+.034*fibre+.068*shine-.138*slit+.063*dry);
  color=mix(color,color*vec3(.64,.52,.41),splinter*.64);
  color+=vec3(.17,.155,.092)*lift;
  return color;
}
vec3 plaster(vec3 c,vec2 p){
  float broad=flake(p*.028), middle=flake(p*.048+8.9);
  float dry=flake(p*.114);
  float grit=.058*broad+.029*middle+.017*dry;
  c+=vec3(.84,1.,1.14)*grit;
  c+=.037*cut(middle+.36*broad,.44,.06);
  // Several naturally thin patches wear through to the ochre scratch coat.
  vec2 q=vGrain;
  float exposed=falloff((q-vec2(38,226))/vec2(39,37))+
                falloff((q-vec2(-151,615))/vec2(63,58))+
                falloff((q-vec2(254,185))/vec2(51,26))+
                falloff((q-vec2(-271,305))/vec2(39,63));
  float damage=.66*broad+.38*middle+.21*dry+1.24*exposed;
  float ragged=cut(damage,1.48,.055);
  float edge=cut(damage,1.32,.047)-ragged;
  float lip=cut(damage,1.16,.05)-cut(damage,1.32,.047);
  c=mix(c,vec3(.78,.525,.317)+grit-.07*middle,ragged*.83);
  return c-vec3(.147,.159,.151)*edge+.068*lip;
}
vec3 terracotta(vec3 c,vec2 p,float wear){
  vec2 v=p*vec2(.038,.056);
  float clay=flake(v), grain=flake(v*3.05);
  float dust=flake(v*.34);
  float streak=flake(v*vec2(.44,2.6));
  float rubbed=cut(wear+.28*clay+.24*grain,.86,.14);
  float scuff=cut(.54*clay+.52*streak+.35*grain,.78,.062);
  c+=vec3(1.,.87,.65)*(.056*clay+.034*grain+.051*dust+.028*streak+.036*scuff);
  c+=vec3(.15,.16,.088)*rubbed;
  return c;
}
vec3 granite(vec3 c,vec2 p,float wear,vec3 norm){
  float stain=flake(p*.054), clast=flake(p*.105+10.), grit=flake(p*.32);
  float ochre=cut(stain-.23*clast,.31,.26);
  float chips=cut(wear+.4*clast+.27*stain,.94,.084);
  c+=vec3(.07,.039,-.003)*ochre;
  c+=.052*stain+.039*clast+.026*grit;
  c+=vec3(.144,.127,.109)*chips;
  float moss=(1.-smoothstep(3.,39.,vPoint.y))*cut(clast*.41+stain,.49,.29);
  return mix(c,c*vec3(.95,1.,.62),moss);
}
vec3 turf(vec3 c,vec2 p){
  float ground=flake(p*.024),mid=flake(p*.057),grain=flake(p*.122),crust=flake(p*.245);
  float walk=1.-smoothstep(121.,238.,abs(p.x+101.-.16*(p.y-437.)+ground*27.));
  walk*=smoothstep(383.,555.,p.y);
  float bed=1.-smoothstep(65.,395.,length(max(abs(p)-vec2(359.,329.),0.)));
  float herb=ground*.34+mid*.29+grain*.13+bed*1.03-walk*.81;
  float leaf=cut(herb,.49,.22);
  vec3 grass=mix(vec3(.43,.42,.16),vec3(.64,.63,.20),.5+.39*mid);
  float pebbles=cut(.56*grain+.64*mid,.66,.053);
  c+=vec3(.025,.035,.046)*walk+.084*pebbles;
  return mix(c,grass,leaf*.93)+.056*ground+.05*mid+.041*grain+.033*crust;
}
void main(){
  vec3 n=normalize(vNormalW);
  vec3 face=normalize(cross(dFdx(vPoint),dFdy(vPoint)));
  vec3 base=vPaint;
  int kind=int(vParams.x+.5);
  float seed=vParams.y,wear=vParams.z;
  vec2 p=vGrain+vec2(seed*.25,seed*.75);
  vec3 N=normalize(mix(n,face,kind==0?.52:kind==4?.08:.41));
  if(kind==0)base=granite(base,p,wear,N);
  else if(kind==1)base=oak(base,p,wear);
  else if(kind==2)base=plaster(base,p);
  else if(kind==3)base=terracotta(base,p,wear);
  else if(kind==4)base=turf(base,vGrain);
  else if(kind==5)base+=.03*pigmentNoise(vGrain*vec2(11.,1.6));
  else if(kind==6){
    vec2 edge=abs(vGrain-.5)*2.;
    float depth=clamp(1.-max(edge.x,edge.y),0.,1.);
    vec3 flame=mix(vec3(1.,.585,.089),vec3(1.,.883,.381),.37+.63*smoothstep(-.13,.8,depth-.22*vGrain.y));
    gl_FragColor=vec4(flame+.036*flake(p*4.),1.);return;
  }else base+=.027*flake(vGrain*.37);
  vec3 sun=normalize(vec3(.37,.86,.49));
  float shadow=getShadowMask();
  float beam=max(0.,dot(N,sun))*shadow;
  float sky=.711+.124*N.y+.106*max(N.z,0.)+.057*max(-N.x,0.);
  float ao=clamp(vOpen,.2,1.);
  vec3 ambient=vec3(.999,.945,.947)*sky;
  vec3 direct=vec3(.437,.422,.367)*beam;
  vec3 color=base*(ambient+direct)*pow(ao,1.16);
  color+=vec3(.133,.045,.029)*(1.-ao)+vec3(.057,.021,.012)*(1.-shadow);
  if(kind==2){
    float highSide=smoothstep(203.,460.,vPoint.y)*abs(N.x);
    vec3 limeLight=vec3(1.066,1.004,.948)*(.964+.105*beam+.051*N.z-.127*highSide);
    color=base*limeLight*pow(ao,1.54)+vec3(.182,.062,.029)*(1.-ao);
  }
  if(kind==4)color=base*(.739+.27*beam)*(.11+.89*ao);
  if(kind==5)color=base*(.89+.19*beam);
  vec3 toEye=normalize(cameraPosition-vPoint*.01);
  vec3 halfAngle=normalize(toEye+sun);
  float rim=pow(1.-abs(dot(N,toEye)),3.);
  if(kind>=7){
    vec3 h=normalize(n*.64+face*.36);
    float spec=pow(max(dot(h,halfAngle),0.),26.);
    float reflectance=pow(max(dot(h,normalize(vec3(-.4,.65,.82))),0.),34.);
    float band=pow(max(dot(h,normalize(vec3(.88,-.17,.7))),0.),32.);
    color+=vec3(1.,.865,.649)*(spec*.72+reflectance*.36+band*.19+rim*.09)*ao;
  }else {
    color+=vec3(.081,.061,.048)*rim*max(0.,N.y+.26)*ao;
    float glint=pow(max(0.,dot(N,halfAngle)),18.)*max(0.,N.y)*shadow;
    color+=vec3(.12,.095,.06)*glint*(.34+wear);
  }
  // Warm spill from the window falls into the wooden reveals.
  vec3 d=(vPoint-vec3(196.,340.,357.))/vec3(94.,104.,80.);
  color+=vec3(.264,.093,.006)*exp(-dot(d,d)*1.43);
  gl_FragColor=vec4(clamp(color,0.,1.),1.);
}
`
export function paintedSurface(){
  return new THREE.ShaderMaterial({
    uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.lights]),
    lights:true,vertexShader,fragmentShader,
    shadowSide:THREE.DoubleSide
  })
}
