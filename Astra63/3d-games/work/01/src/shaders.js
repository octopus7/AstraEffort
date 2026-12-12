import * as T from 'three'
import {oreUniform,oreGL} from './ore.js'
import {heights as h} from './soil'
import {chips,chipsGL} from './chips.js'
import {treadMap} from './tracks.js'
import {stoneField} from './gravel.js'
import {sunGL} from './daylight'
import {earthGL,sunUniforms,cloudBounds} from './solar'
import {bodyGL,carLight,contactPose} from './contact'
import {track,axle,radius} from './ride'
import {shadowField} from './shadowfield'
import {motor} from './boost'
import {rayShadow} from './rays'
// Preserve the seeded height field in red. Green and blue are signed
// central differences per texel. They use the same mip footprint as height.
const values=new Uint8Array(h.length*4)
for(let i=0;i<h.length;i++){
  const row=i&65280
  values[4*i]=h[i]
  values[4*i+1]=128+Math.round(.498*(h[row|((i+1)&255)]-h[row|((i-1)&255)]))
  values[4*i+2]=128+Math.round(.498*(h[(i+256)&65535]-h[(i-256)&65535]))
  values[4*i+3]=255
}
export const tex=new T.DataTexture(values,256,256,T.RGBAFormat)
tex.wrapS=tex.wrapT=T.RepeatWrapping
tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter
tex.generateMipmaps=true;tex.needsUpdate=true
const noise=`
uniform sampler2D grain;
float n(vec2 p){return texture2D(grain,p/256.).r;}
float fbm(vec2 p){return n(p)*.52+n(p*2.3)*.26+n(p*5.1)*.14+n(p*11.2)*.08;}
float sat(float a){return clamp(a,0.,1.);}
float band(float v,float w,float f){return 1.-smoothstep(w-f,w+f,abs(v));}
`
export const highSky=noise+`
  const mat2 wind=mat2(.849,.528,-.528,.849);
  float column(vec3 origin,vec3 r,out vec2 cell,out float pile){
    vec2 hit=(origin.xz+r.xz*((3670.-origin.y)/r.y))*.00061;
    cell=wind*hit;
    float warp=fbm(cell*.83);
    cell=cell*vec2(.95,2.04)+vec2(6.4,1.53)+vec2(.56,1.47)*(warp-.5);
    pile=fbm(cell);
    float wisps=fbm(cell*vec2(2.7,4.2)+1.1*pile);
    float mass=smoothstep(.371,.824,pile+.36*(wisps-.5));
    float trans=exp(-1.01*mass/max(r.y,.52));
    return (1.-trans)*smoothstep(.18,.71,r.y);
  }`
// A stationary sheet projects a broad penumbra. Integrate the visible
// solar disk once, at 16 m spacing. Receivers reproject their height.
export function cloudShade(renderer){
  const target=new T.WebGLRenderTarget(64,224,{format:T.RedFormat,depthBuffer:false})
  const material=new T.ShaderMaterial({
    uniforms:{grain:{value:tex}},
    vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:highSky+`
      void main(){
        vec3 s=${sunGL},a=normalize(cross(s,vec3(0.,1.,0.))),b=cross(a,s);
        vec4 bounds=${cloudBounds};
        vec2 p=bounds.xy+16.*gl_FragCoord.xy;
        vec2 cell;
        float pile,sum=0.;
        for(int i=0;i<16;i++){
          float t=float(i)*2.399963;
          vec3 ray=normalize(s+.0375*sqrt((float(i)+.5)/16.)*(cos(t)*a+sin(t)*b));
          sum+=column(vec3(p.x,0.,p.y),ray,cell,pile);
        }
        gl_FragColor=vec4(sum/16.,0.,0.,1.);
      }`
  })
  const plane=new T.Mesh(new T.PlaneGeometry(2,2),material)
  plane.frustumCulled=false
  renderer.setRenderTarget(target)
  renderer.render(plane,new T.Camera())
  renderer.setRenderTarget(null)
  plane.geometry.dispose()
  material.dispose()
  sunUniforms.cloudDepth.value=target.texture
  return target
}
export const ringPose=new T.Vector3()
export const sky=new T.Mesh(new T.SphereGeometry(520,40,24),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,fog:false,
  uniforms:{grain:{value:tex},giant:{value:ringPose},probe:{value:false}},
  vertexShader:`
  varying vec3 ray;
  void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
  `,
  fragmentShader:highSky+`
  varying vec3 ray;
  uniform vec3 giant;
  uniform bool probe;
  void main(){
    vec3 r=normalize(ray);
    vec2 uv=vec2(atan(r.x,-r.z),asin(r.y));
    float h=uv.y;
    float haze=fbm(uv*vec2(4.,7.))-.5;
    float d=h+haze*.08;
    vec3 col=mix(vec3(1.,.69,.49),vec3(1.,.444,.493),smoothstep(-.03,.105,d));
    col=mix(col,vec3(.463,.244,.692),smoothstep(.052,.27,d));
    col=mix(col,vec3(.064,.068,.296),smoothstep(.19,.56,d));
    float sun=length(r-${sunGL});
    col+=vec3(.6,.325,.13)*exp(-4.*sun)+vec3(.21,.092,.033)*exp(-3.*abs(uv.x-.24)-6.*abs(h));
    // The GGX sun already contributes the disk to the car's direct light.
    if(!probe)col=mix(col,vec3(1.,1.,.8),1.-smoothstep(.037,.038,sun));
    vec2 st=uv*146.;
    float id=n(floor(st)+.5);
    float br=1.-smoothstep(.01,.14,length(fract(st)-.5));
    col+=step(.956,id)*br*sat(h*4.5);
    // The ring plane crosses in front of the near hemisphere.
    vec2 u=uv-giant.xy;
    u.x*=1.-.625*max(0.,giant.y-.146);
    u=mat2(.945,-.327,.327,.945)*u;
    u/=giant.z;
    float size=length(u),ring=length(u*vec2(1.,5.65));
    float plane=smoothstep(1.32,1.34,ring)*(1.-smoothstep(2.08,2.1,ring));
    plane*=.56+.22*sin(ring*50.)+.08*sin(ring*116.);
    plane+=band(ring-1.79,.026,.006)*.52+band(ring-2.21,.012,.006)*.53+band(ring-1.24,.012,.008)*.46;
    vec3 peach=vec3(1.,.835,.659);
    col+=vec3(.27,.15,.16)*exp(-abs(size-1.)*3.);
    if(u.y>0.)col=mix(col,peach,plane);
    float z=sqrt(max(0.,1.-size*size));
    float belt=u.y-.19*z+.058*(fbm(u*5.)-.4);
    vec3 bands=mix(vec3(.812,.36,.471),vec3(1.,.79,.57),smoothstep(.25,.82,fbm(vec2(u.x*1.6,belt*15.))));
    bands+=.085*sin(belt*14.)+.027*sin(belt*93.);
    float diffuse=smoothstep(-.35,.6,dot(vec3(u,z),normalize(vec3(-1.,.3,.14))));
    vec3 planet=mix(vec3(.46,.207,.537)+bands*.16,bands,diffuse);
    planet+=pow(1.-z,2.)*vec3(.61,.45,.22);
    planet=mix(planet,vec3(1.,.58,.53),sat(.24-h)*2.3);
    col=mix(col,planet,1.-smoothstep(.995,1.005,size));
    if(u.y<0.)col=mix(col,peach,plane);
    float moon=length(uv-vec2(.157,.216));
    col=mix(col,vec3(1.,.87,.69),1.-smoothstep(.019,.02,moon));
    // A high veil of fine wind-sheared dust. Its footprint moves
    // relative to the observer and is shared with the reflection probe.
    vec2 q=r.xz/max(.14,.145+r.y)+cameraPosition.xz/1780.;
    vec2 shear=vec2(q.x-.48*q.y,q.y+.22*q.x);
    shear*=vec2(2.6,4.7);
    float curl=fbm(q*3.5);
    vec2 p=shear+vec2(1.9,2.5)*curl;
    float cloud=fbm(p)*.74+.26*curl;
    vec2 toward=${sunGL}.xz;
    vec2 breeze=vec2(toward.x-.48*toward.y,toward.y+.22*toward.x);
    float lit=clamp(.54+3.2*(cloud-n(p+vec2(.22,.36)*breeze)),0.,1.);
    float cover=smoothstep(.48,.79,cloud)*smoothstep(.03,.145,h)*(1.-smoothstep(.19,.53,h));
    vec3 vapor=mix(vec3(.534,.258,.526),vec3(1.,.655,.543),lit*.77+.22*exp(-sun*2.));
    col=mix(col,vapor,.6*cover);
    // Intersect a high sheet in world space. Use the same column for the
    // chase camera and the six probe directions, including the zenith.
    if(r.y>.18){
      vec2 cell;
      float pile;
      float opacity=column(cameraPosition,r,cell,pile);
      vec2 lightStep=(wind*toward)*vec2(.17,.36);
      float rim=clamp(.56+2.7*(pile-n(cell+lightStep)),.15,1.);
      // Single scattering in a thin, forward-scattering particulate layer.
      float phase=.8064*pow(1.1936-.88*dot(r,${sunGL}),-1.5);
      vec3 radiance=vec3(.12,.095,.248)+vec3(.88,.497,.387)*rim*(.21+phase*.72);
      vec3 skyLight=sRGBTransferEOTF(vec4(col,1.)).rgb;
      vec3 outLight=mix(skyLight,radiance,opacity);
      float high=max(max(outLight.r,outLight.g),outLight.b);
      // Encode radiance above white in the otherwise unused probe alpha.
      // The screen uses a soft shoulder and keeps the sun's chromaticity.
      float scale=probe?max(1.,high):1.+max(0.,high-.66)*.79;
      col=sRGBTransferOETF(vec4(outLight/scale,1.)).rgb;
      gl_FragColor=vec4(col,probe?1.-(scale-1.)*.2:1.);
    }else gl_FragColor=vec4(col,1.);
  }`
}))
sky.renderOrder=-100
// Project the chassis and contact patches onto the terrain fragments. This
// shared transform covers both halves of a crest, including tile boundaries.
export const footprint=new T.Vector4()
export const ground=start=>new T.ShaderMaterial({
  defines:{TRACK_FILTER:1},
  uniforms:{...sunUniforms,...carLight,...oreUniform,...treadMap,...stoneField,contactPose:{value:contactPose},car:{value:footprint},ray:{value:rayShadow},motor:{value:motor},grain:{value:tex},chips:{value:chips},shadows:{value:shadowField(start).texture},tile:{value:start}},
  side:T.DoubleSide,
  vertexShader:oreGL+`
  varying vec2 coord;
  varying vec3 pos,grade;
  void main(){
    coord=uv;pos=position;grade=normal;
    oreLight=spill(position,normal);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`,
  fragmentShader:noise+earthGL+bodyGL+chipsGL+`
  varying vec3 oreLight;
  uniform vec3 contactPose;
  varying vec2 coord;
  varying vec3 pos,grade;
  uniform sampler2D shadows,imprint,stoneDepth;
  uniform vec3 stoneCenter;
  uniform vec2 printCenter;
  uniform float tile;
  uniform vec4 car,motor;
  uniform vec3 ray;
  float roundedBox(vec2 p,vec2 size){
    vec2 q=abs(p)-size;
    return length(max(q,0.))+min(max(q.x,q.y),0.);
  }
  // Each bed is stationary in road metres. Return signed colour contrast
  // and the two slopes of the exposed crown, filtered before cell wrapping.
  vec3 gravelBed(vec2 uv,float density,float size){
    vec2 ax=dFdx(uv),ay=dFdy(uv);
    float pixel=sqrt(dot(ax,ax)+dot(ay,ay));
    vec2 id=floor(uv);
    vec3 k=fract(vec3(id.xyx)*vec3(.1031,.11369,.13787));
    k+=dot(k,k.yzx+33.33);
    k=fract((k.xxy+k.yzz)*k.zyx);
    float seed=fract(dot(k,vec3(3.71,7.3,2.79)));
    float r=(.073+.135*k.z*k.z)*size;
    float fill=smoothstep(.85,1.14,seed+density)*(1.-smoothstep(.71,3.04,pixel/r));
    vec2 p=fract(uv)-.5-.39*(k.xy-.5);
    float shear=(k.x-.5)*.67,stretch=.96+.59*k.y;
    vec2 e=vec2(p.x+shear*p.y,p.y*stretch)/r;
    float q=length(e)+.17*clamp(e.x*e.y,-.64,.64)*sign(k.y-.5),blur=clamp(.39*pixel/r,.21,.54);
    float rock=(1.-smoothstep(.82-blur,.82+blur,q))*fill;
    float pit=(1.-smoothstep(.95-blur,.95+blur,q))*fill;
    vec2 slope=vec2(e.x,shear*e.x+stretch*e.y);
    return vec3(rock*(.012+.568*fract(5.3*k.z+2.1*k.x))-.21*pit,-.87*slope*rock);
  }
  void main(){
    float dist=length(pos-cameraPosition);
    // One oblique pixel can cover several centimetres. Blend the smallest
    // high-contrast grains into the silt, independently of the camera FOV.
    vec3 dx=dFdx(pos),dy=dFdy(pos);
    float resolved=1.-smoothstep(.024,.09,sqrt(dot(dx,dx)+dot(dy,dy)));
    float x=abs(coord.x),s=coord.y;
    float section=n(vec2(.0213*s+41.2,.0127*s+9.8));
    float mass=n(vec2(.37*coord.x+.052*s,.19*s-.15*coord.x));
    float patchiness=smoothstep(.22,.78,.62*mass+.38*section);
    float drift=(n(vec2(63.7,s*.066))-.5)*.62+.13*sin(.083*s);
    vec3 fine=sediment(grain,coord*36.),pack=sediment(grain,coord*4.);
    float b=n(coord*.4),sand=pack.r+.5,grainy=fine.r*(.63+.37*resolved)+.5;
    float marks=n(coord*vec2(6.,.31));
    float edge=smoothstep(5.8,6.8,x+.94*(b-.5)+.64*(sand-.5));
    vec3 floorColor=mix(vec3(.842,.41,.223),vec3(.63,.246,.216),edge);
    float streak=fbm(coord*vec2(1.2,.12));
    floorColor+=vec3(1.,.78,.75)*(.13*(b-.5)+.15*(sand-.5)+.18*(grainy-.5)+(streak-.5)*.23+(marks-.5)*.13);
    // A previous pass wanders off the main pair. Wind-blown sand fills
    // the worn tread and collects behind the shoulder.
    float wear=smoothstep(4.85,7.55,x+b*.61-.26);
    float deposited=smoothstep(.446,.756,.46*mass+.34*b+.20*section+.21*wear+.135*(streak-.5));
    float path=abs(coord.x-drift+.102*(b-.5)+.034*(sand-.5));
    float old=abs(coord.x+.53*drift+.93*(n(vec2(27.2,.034*s+1.35))-.5)+.074*(b-.5));
    float g1=path-1.06,g2=old-3.51;
    float remnant=(.21+.58*smoothstep(.18,.78,streak+.26*(marks-.5)))*(1.-.59*deposited);
    float rut=band(g1,.28,.22)+remnant*band(g2,.26,.22)+.24*band(old-5.2,.21,.2);
    float pressure=clamp(.92+.47*(streak-.5)-.36*patchiness+.27*(marks-.5)-.25*deposited,.24,1.);
    float packedLane=rut*pressure;
    float loose=clamp(.12+.81*patchiness+.29*edge-.79*packedLane,0.,1.);
    floorColor*=1.-(.115+marks*.152)*packedLane;
    floorColor+=vec3(.104,.083,.051)*(loose-.34)+.068*pressure*band(path-1.52,.12,.09);
    floorColor*=1.-.2*smoothstep(7.,13.,x);
    // Packed wheel grooves, scattered gravel and soft gravel shoulders.
    float fringe=band(x-6.15+.4*(b-.5)+.27*(sand-.5),.19,.17);
    float ridges=fbm(vec2(coord.x*11.5+.52*sin(s*.19),s*.8))-.5;
    floorColor+=vec3(1.,.81,.57)*(.144*ridges+.068*fringe)*(1.-.5*edge);
    float flecks=n(coord*vec2(10.,13.));
    floorColor-=smoothstep(.66,.92,flecks)*(.067+.065*wear)*resolved;
    floorColor+=smoothstep(.79,.974,1.-flecks)*(.047+.055*wear)*resolved;
    float across=abs(g1)<abs(g2)?g1:g2;
    float bank=abs(g1)<abs(g2)?1.:remnant;
    float groove=band(g1,.203,.051)+remnant*band(g2,.211,.057);
    float phase=s*${(36/(2*Math.PI*radius)).toFixed(5)}+abs(across)*2.85+.42*step(0.,across)+1.21*section+.6*mass;
    float tread=.5+(.5-smoothstep(.225,.39,abs(fract(phase)-.5)))*(1.-smoothstep(.2,.75,fwidth(phase)));
    float lip=band(abs(across)-.273,.041,.04)*bank;
    vec2 chipCoord=chipUV(pos.xz);
    vec4 shard=texture2D(chips,chipCoord);
    // A point 5 mm up the sun ray is blocked by a taller neighbour.
    float height=texture2D(chips,chipCoord+chipBasis*keyLight.xz*(.00096/keyLight.y)).a;
    float shelter=smoothstep(.14,.79,height-shard.a)*resolved*resolved;
    vec2 at=pos.xz-printCenter;
    float taper=1.-smoothstep(3.29,3.98,max(abs(at.x),abs(at.y)));
    vec2 print=texture2D(imprint,at*.125+.5).rg*taper*(1.-.78*shard.a);
    float compact=print.r*(1.03+.29*loose+.15*pack.r);
    float pushed=print.g*(.92+.36*loose+.32*pack.r);
    float displacement=.022*pushed-.025*compact;
    float wheelprint=groove*(.28+.72*tread)*(.58+.42*marks)*pressure*(1.-.73*shard.a);
    floorColor+=vec3(1.,.76,.6)*(.082*lip*pressure-.144*wheelprint)*(1.-smoothstep(8.,48.,dist));

    // Flakes fixed in world space, larger stones in road coordinates.
    const mat2 B=mat2(.799,.601,-.601,.799);
    // Filter each harmonic of stationary, wind-formed ridges separately.
    float blanket=deposited*(1.-.96*packedLane)*(1.-.69*smoothstep(6.3,11.,x));
    const vec2 wind=vec2(14.1,18.5);
    float eddy=n(B*pos.xz*vec2(1.16,.68)+.43*mass);
    float p=dot(pos.xz,wind)+5.8*mass+3.9*b+.7*sand+4.3*eddy;
    float span=fwidth(p);
    float ripple=blanket*resolved*smoothstep(.18,.68,.54*marks+.46*eddy)*(1.-smoothstep(.71,2.15,span));
    float crest=.21*(1.-smoothstep(.34,1.45,span));
    float dune=sin(p)+crest*sin(2.*p);
    float rise=.0046*ripple*(cos(p)+2.*crest*cos(2.*p));
    floorColor+=vec3(.066,.065,.043)*blanket+vec3(.058,.046,.032)*ripple*dune;
    float clump=smoothstep(.3,.82,.51*b+.34*mass+.15*sand);
    float exposed=(.58+.59*clump+.38*loose)*(1.-.54*packedLane)*(1.-.31*blanket)*resolved;
    vec3 small=(shard.rgb-vec3(128./255.))*vec3(.94,1.67,1.67)*exposed;
    vec3 large=gravelBed(B*coord*3.38+.32*mass,.07+.53*clump+.19*wear-.34*packedLane,.76+.34*patchiness);
    vec3 grit=sediment(grain,B*coord*vec2(21.,16.)+vec2(.81*b,.54*mass));
    large*=1.-.34*blanket;
    floorColor*=1.+small.x+large.x;
    floorColor+=vec3(1.,.87,.68)*grit.r*(.082+.125*loose+.136*blanket*resolved)*(.63+.37*resolved);
    floorColor*=1.-compact*.62;
    floorColor+=vec3(.27,.19,.088)*pushed;
    // Differentiate each physical profile in road metres. Recover the
    // surface basis once from the continuous track coordinates.
    vec2 grad=.104*pack.gb+(.63+.37*resolved)*((.175+.16*loose)*fine.gb+(.16+.18*loose)*grit.gb*B);
    float du=-.024*(grooveSlope(g1,.28,.22)+remnant*grooveSlope(g2,.26,.22));
    du+=.011*sign(across)*grooveSlope(abs(across)-.273,.041,.04)*bank;
    float rib=-sign(fract(phase)-.5)*smoothSlope(.225,.39,abs(fract(phase)-.5));
    float slope=-.009*groove*.68*(.66+.34*marks)*rib*(1.-smoothstep(.14,.51,fwidth(phase)));
    grad+=pressure*vec2(sign(coord.x-drift)*(du+2.85*sign(across)*slope),11.94*slope);
    grad+=large.yz*B;
    vec3 n0=normalize(grade);
    vec3 a=cross(dy,n0),by=cross(n0,dx);
    float det=dot(dx,a);
    vec3 bumps=(a*dot(grad,dFdx(coord))+by*dot(grad,dFdy(coord)))*sign(det)/max(abs(det),.000001);
    bumps=bumps*(1.-.47*compact)+(a*dFdx(displacement)+by*dFdy(displacement))*sign(det)/max(abs(det),.000001);
    vec2 spall=small.yz*chipBasis+rise*wind;
    vec3 normal=tilted(n0,bumps*(1.-smoothstep(12.,46.,dist))+vec3(spall.x,0.,spall.y));
    vec3 view=normalize(cameraPosition-pos);
    floorColor*=1.-.23*band(x-7.78+.59*b,1.23,.87);
    // Paint the timing lines in road coordinates so they follow every crest.
    float line=abs(mod(s+400.,800.)-400.);
    float finish=step(3190.,s);
    float halfSpan=max(.058,.65*fwidth(s));
    if(s>500.&&line<1.2+halfSpan){
      float check=mod(floor((coord.x+.11)*1.65)+floor(s*1.65),2.);
      vec3 paint=mix(vec3(.131,.088,.165),vec3(1.,.954,.835),check);
      float w=mix(.13,1.2,finish);
      float fill=clamp((w+halfSpan-line)/(2.*halfSpan),0.,min(1.,w/halfSpan))*(1.-smoothstep(6.32,6.5,x));
      floorColor=mix(floorColor,mix(vec3(1.,.98,.81),paint,finish),fill*(.61+.35*sand));
    }
    vec2 atlas=vec2(.5+coord.x/48.,(s-tile+4.)/108.);
    vec3 field=texture2D(shadows,atlas).rgb;
    float verge=1.-smoothstep(21.,24.,x);
    float contact=(1.-field.r)*verge;
    float pebble=texture2D(stoneDepth,(pos.xz-stoneCenter.xy)/24.+.5).r;
    pebble*=(1.-smoothstep(6.3,8.65,length(vec2(coord.x,s-stoneCenter.z))))*(.31+.69*resolved);
    shelter*=1.-.49*blanket;
    contact+=(.74*pebble+.21*shelter)*(1.-contact);
    vec3 lit=sunlightAt(pos+n0*.23);
    lit*=(1.-.66*pebble)*(1.-.58*shelter);
    vec2 wing=pos.xz-ray.xy;
    if(dot(wing,wing)<625.){
      float u=abs(dot(wing,vec2(.122,.992)))*ray.z;
      float v=dot(wing,vec2(-.992,.122))-.0195*u*u;
      lit*=1.-.62*smoothstep(-1.5,1.5,7.75-.425*u-abs(v));
    }
    vec2 offset=pos.xz-car.xy;
    vec2 local=mat2(car.z,-car.w,car.w,car.z)*offset;
    if(dot(offset,offset)<49.){
      lit*=bodySun(pos,1.74);
      // Keep the tyre's ambient footprint, even in the shadow of an arch.
      vec2 pad=local-sign(local)*vec2(${track},${axle});
      vec2 turn=contactPose.xy;
      if(local.y<0.)pad=mat2(turn.x,turn.y,-turn.y,turn.x)*pad;
      float gap=roundedBox(pad,vec2(.219,.112));
      float tyre=1.-smoothstep(-.053,.108,gap);
      float halo=1.-smoothstep(.015,.47,gap);
      float under=1.-smoothstep(-.24,.54,roundedBox(local,vec2(.987,1.97)));
      contact=1.-(1.-contact)*(1.-(.78-contactPose.z)*under)*(1.-.76*halo)*(1.-tyre);
    }
    float roughness=clamp(.824+.124*loose+.092*(sand-.5)-.148*packedLane-.15*exposed*shard.a+.063*blanket-.23*compact+.1*pushed,.586,.962);
    float open=(1.-.973*contact)*mix(.63,1.,sunPower(lit))*(1.-.32*compact);
    floorColor=mineral(floorColor*.946,normal,view,roughness,lit*(1.-.79*contact),open,oreLight);
    if(dot(offset,offset)<30.){
      if(local.y>1.36&&motor.y+motor.z>.0){
        float z=local.y-2.35;
        float x=abs(local.x-z*motor.w*.42)-.73;
        vec2 d=vec2(1.63*x,(z-.24*motor.y)*(1.48-.61*motor.y));
        float glow=1.-smoothstep(.0,1.,dot(d,d));
        vec3 heat=mix(vec3(1.,.4,.0),vec3(.55,1.,.05),step(1.,motor.z));
        floorColor+=glow*(.62+.38*sand)*(heat*motor.z*(.14+.29*step(1.,motor.z))+vec3(.0,.34,.67)*motor.y);
      }
    }
    gl_FragColor=vec4(hazeAt(floorColor,view,dist),1.);
  }`
})
