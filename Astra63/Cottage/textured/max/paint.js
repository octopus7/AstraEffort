import * as THREE from 'three'

// This scene mixes display-space pigments. The viewer-provided painted sheet
// is read as raw RGB, without an extra transfer-function conversion.
const varying = `
varying vec3 vPoint,vNormalW,vPaint,vParams,vChart;
varying vec2 vGrain;
varying float vOpen;
`
const vertexShader = varying + `
attribute vec3 pigment,params,chart;
attribute vec2 grain;
attribute float openness;
#include <common>
#include <shadowmap_pars_vertex>
void main(){
  vPoint=position;
  vNormalW=normal;
  vGrain=grain;
  vPaint=pigment;
  vChart=chart;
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
uniform sampler2D swatches;
vec2 safeFootprint(vec2 g){
  return g*min(1.,.0075/max(.0000001,length(g)));
}
vec3 swatch(vec2 cell, vec2 q){
  // Atlas is uploaded with image origin at top left. Inset 3.5% on all
  // sides, then limit the two derivatives for mip selection on grazing rays.
  vec2 coord=.5*(cell+.035+.93*q);
  return textureGrad(swatches,coord,safeFootprint(dFdx(coord)),safeFootprint(dFdy(coord))).rgb;
}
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
  vec3 paint=swatch(vec2(0.,0.),vChart.xy);
  vec3 fibre=paint-vec3(.696,.386,.146);
  float cutMarks=flake(p*vec2(.031,.106));
  float flecks=pigmentNoise(p*vec2(.078,.29));
  float planed=cut(wear+.25*cutMarks+.19*flecks+.46*fibre.g,.65,.13);
  // Narrow checks split along the grain and pick up a glint on one lip.
  vec2 gouge=vec2(p.x*.036,p.y*.167);
  float split=pigmentNoise(gouge)+.29*cutMarks;
  float cavity=cut(split,.845,.045),rim=cut(split,.711,.055)-cavity;
  color+=fibre*vec3(.616,.656,.568)+vec3(1.,.86,.61)*(.046*cutMarks+.026*flecks);
  color+=vec3(.147,.129,.081)*planed+vec3(.088,.079,.063)*rim;
  color-=vec3(.129,.098,.057)*(cavity+.6*cut(-fibre.g+.17*cutMarks,.309,.087));
  return color*vec3(.948,.987,.984)+vec3(0.,.005,.006);
}
vec3 plaster(vec3 c,vec2 p){
  vec3 lime=swatch(vec2(1.,0.),vChart.xy);
  float broad=flake(p*.028), middle=flake(p*.048+8.9);
  float dry=flake(p*.114);
  float grit=.036*broad+.022*middle+.014*dry;
  c+=(lime-vec3(.954,.836,.683))*vec3(1.16,1.18,1.11)+grit;
  c+=.029*cut(.52*broad+.58*middle,.38,.06);
  float lifting=cut(lime.r-lime.b,.395,.025);
  c-=lifting*vec3(.062,.080,.079);
  // Several naturally thin patches wear through to the ochre scratch coat.
  vec2 q=vGrain;
  float exposed=falloff((q-vec2(38,226))/vec2(39,37))+
                falloff((q-vec2(-151,615))/vec2(63,58))+
                falloff((q-vec2(254,185))/vec2(51,26))+
                falloff((q-vec2(-271,305))/vec2(39,63));
  float damage=.56*broad+.29*middle+.19*dry+1.27*exposed+.137*lifting;
  float ragged=cut(damage,1.48,.055);
  float edge=cut(damage,1.32,.047)-ragged;
  float lip=cut(damage,1.16,.05)-cut(damage,1.32,.047);
  c=mix(c,vec3(.78,.525,.317)+grit-.07*middle,ragged*.83);
  return c-vec3(.147,.159,.151)*edge+.068*lip;
}
vec3 terracotta(vec3 c,vec2 p,float wear){
  vec3 slip=swatch(vec2(0.,1.),vChart.xy);
  vec3 strokes=slip-vec3(.761,.302,.145);
  float clay=flake(p*vec2(.027,.058)),grain=pigmentNoise(p*.143);
  float rubbed=cut(wear+.22*clay+.27*grain+.8*strokes.g,.708,.146);
  c+=strokes*vec3(1.07,1.09,1.054)+vec3(1.,.83,.68)*(.042*clay+.024*grain);
  c+=vec3(.137,.142,.093)*rubbed;
  return c*vec3(.945,.94,.984)+vec3(0.,0.,.009);
}
vec3 granite(vec3 c,vec2 p,float wear,vec3 norm){
  // Blend three planar projections only on the irregular masonry. UVs are
  // fitted in the local bounding box of each block, including the wide tread.
  vec3 w=pow(abs(norm),vec3(5.2));
  w/=max(dot(w,vec3(1.)),.001);
  vec2 stone=vec2(1.,1.);
  vec3 veins=swatch(stone,vChart.zy)*w.x+swatch(stone,vChart.xz)*w.y+
              swatch(stone,vChart.xy)*w.z-vec3(.558,.464,.418);
  float stain=flake(p*.054), clast=flake(p*.105+10.);
  float chips=cut(wear+.29*clast+.17*stain+veins.r,.835,.094);
  c+=veins*vec3(.878,.87,.845);
  c+=.031*stain+.021*clast;
  c*=vec3(.92,.961,.976);
  c+=vec3(.163,.149,.125)*chips;
  float moss=(1.-smoothstep(5.,45.,vPoint.y))*cut(clast*.41+stain,.395,.235);
  return mix(c,c*vec3(.865,1.,.62),moss);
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
  vec3 N=normalize(mix(n,face,kind==0?.72:kind==4?.08:.41));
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
  vec3 color=base*(ambient+direct)*pow(ao,1.24);
  color+=vec3(.133,.045,.029)*(1.-ao)+vec3(.057,.021,.012)*(1.-shadow);
  if(kind==0)color*=.929+.071*smoothstep(0.,.82,N.y);
  if(kind==2){
    float highSide=smoothstep(203.,460.,vPoint.y)*abs(N.x);
    vec3 limeLight=vec3(1.10,1.016,.937)*(.964+.105*beam+.051*N.z-.148*highSide);
    color=base*limeLight*pow(ao,1.46)+vec3(.182,.062,.029)*(1.-ao);
  }
  if(kind==3)color*=.89+.11*smoothstep(-.36,.56,N.y);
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
export function paintedSurface(atlas){
  const sheet=new THREE.Texture(atlas)
  sheet.flipY=false
  sheet.colorSpace=THREE.NoColorSpace
  sheet.anisotropy=4
  sheet.minFilter=THREE.LinearMipmapLinearFilter
  sheet.magFilter=THREE.LinearFilter
  sheet.needsUpdate=true
  const uniforms=THREE.UniformsUtils.merge([THREE.UniformsLib.lights])
  uniforms.swatches={value:sheet}
  const material=new THREE.ShaderMaterial({
    uniforms,
    lights:true,vertexShader,fragmentShader,
    shadowSide:THREE.DoubleSide
  })
  material.addEventListener('dispose',()=>sheet.dispose())
  return material
}
