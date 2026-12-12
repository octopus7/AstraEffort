import * as T from 'three'
import {courseFurniture} from './wayfinding'
import {shadeBase} from './shadowfield'
import {clusterLight,oreGL,oreUniform} from './ore.js'
import {addGlint} from './glints'
import {formations} from './formations'
import {tex} from './shaders'
import {chips} from './chips.js'
import {earthGL,sunUniforms,filters} from './solar'

const landscape=new T.ShaderMaterial({
  vertexColors:true,side:T.DoubleSide,
  uniforms:{grain:{value:tex},chips:{value:chips},...sunUniforms,...oreUniform},
  vertexShader:oreGL+`
    attribute vec3 slope;
    varying vec3 tone,world,face,local;
    void main(){
      world=position;tone=color;face=slope;local=position-cameraPosition;
      oreLight=dot(slope,slope)<1.1?spill(position,slope):vec3(0.);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
  fragmentShader:earthGL+`
    varying vec3 oreLight;
    uniform sampler2D grain,chips;
    varying vec3 tone,world,face,local;
    float noiseAt(vec2 p){return texture2D(grain,p/256.).r-.5;}
    float trace(float x,float w,float blur){
      float r=max(w,blur);
      return (1.-smoothstep(r-blur,r+blur,abs(x)))*w/r;
    }
    void main(){
      float d=length(world-cameraPosition);
      vec3 view=normalize(cameraPosition-world);
      vec3 color=tone;
      // Crystals keep their physical cleavages. Smooth stone receives
      // sediment carried in world space across the different outcrops.
      if(dot(face,face)>1.14){
        // The prism's bevels have their own planar normals. Sample the
        // opposite face in refracted coordinates to suggest internal cuts.
        vec3 n=normalize(cross(dFdx(local),dFdy(local)));
        vec3 V=normalize(-local);
        vec3 R=reflect(-V,n),I=refract(-V,n,.667);
        float t=2.*face.z-1.,u=face.y;
        float edge=min(1.,4.*(1.-t))-abs(u);
        float near=1.-smoothstep(46.,145.,d);
        float footprint=fwidth(t)+.16*fwidth(u);
        float clear=1.-smoothstep(.025,.175,footprint);
        float glint=trace(edge,.039,max(.013,.46*fwidth(u)))*(.43+.57*near);
        float fresnel=.04+.96*pow(1.-clamp(dot(n,V),0.,1.),5.);
        float light=visibilityAt(world+n*.18)*cloudSun(world);
        // Follow the refracted ray into the growth bands. Approximate
        // thickness by distance to a facet edge and taper at the tip.
        float path=(.22+.84*max(0.,edge))*(1.-smoothstep(.68,1.,t))+.12;
        vec2 zone=vec2(world.x+.54*world.z,world.y+.31*world.x);
        float grain=noiseAt(zone*3.);
        float plane=t+.19*u+.28*I.x-.13*I.z;
        float seam=fract(plane*2.3+.12+.028*grain)-.5;
        float streaks=noiseAt(vec2(23.*u,5.*t));
        float flaw=trace(seam,.027,max(.015,1.12*footprint))*clear;
        float veil=smoothstep(-.065,.046,seam)*(1.-smoothstep(.15,.51,seam))*clear;
        float inner=fract(2.19*u+I.x*1.7+I.z-.29*t)-.5;
        float stripe=trace(inner,.103,max(.039,1.16*fwidth(u)))*clear;
        float depth=smoothstep(.08,.74,t);
        vec3 hue=tone/max(.32,max(tone.b,max(tone.r,tone.g)));
        vec3 filterRGB=exp(-(1.-hue)*.94*path);
        vec3 glow=tone*(.38+.49*depth+.106*near*(grain+streaks)+.187*veil);
        glow+=hue*(.036+.11*depth+.135*flaw+.143*stripe+.045*light);
        glow=sRGBTransferEOTF(vec4(glow,1.)).rgb*filterRGB;
        // Glossy GGX surface and warm reflected horizon above a luminous core.
        vec3 polished=mineral(vec3(.035,.047,.097),n,V,.205,vec3(light),.73,vec3(0.));
        vec3 horizon=mix(vec3(.59,.213,.38),vec3(.37,.49,.98),smoothstep(-.16,.44,R.y));
        horizon+=vec3(.76,.47,.34)*(1.-smoothstep(.006,.112,abs(R.y-.067)));
        vec3 reflected=sRGBTransferEOTF(vec4(horizon,1.)).rgb;
        vec3 energy=mix(glow,reflected,fresnel)+sRGBTransferEOTF(vec4(polished,1.)).rgb;
        energy+=glint*(.158+.344*depth)*mix(hue,vec3(1.),.53);
        vec3 high=max(energy-.68,vec3(0.));
        color=sRGBTransferOETF(vec4(min(energy,vec3(.68))+high/(1.+3.125*high),1.)).rgb;
        color*=.53+.47*smoothstep(.06,.33,t);
      }else if(dot(face,face)>.01){
        vec3 n=normalize(face);
        vec2 p=vec2(world.x-.67*world.z,world.y+.11*world.z);
        float bend=noiseAt(world.xz*.156)+.34*noiseAt(p*.46);
        float fracture=noiseAt(p*vec2(.46,.13)+bend*.4);
        vec3 pores=sediment(grain,vec2(world.z+.29*world.x,world.y-.21*world.x)*2.6);
        vec3 sand=sediment(grain,p*9.8);
        float h=world.y+.038*world.x-.086*world.z+.21*sin(world.x*.24-world.z*.11)+.48*bend+.057*pores.r+.021*sand.r;
        float bed=h*.38+.16*sin(.52*h)+.081*fracture;
        float lip=fract(bed+.5)-.5;
        float close=1.-smoothstep(50.,160.,d);
        float streak=noiseAt(vec2(.132*p.x,h*2.7));
        vec3 grainy=sediment(grain,vec2(.62*p.x,h*10.4));
        // Estimate the footprint on the unwrapped bed before locating the
        // seams. A repeating boundary must not look like a thick crevice.
        float span=fwidth(world.y+.038*world.x-.086*world.z)+.042*fwidth(p.x);
        float width=max(.018,.205*span);
        float seam=trace(lip,.028,width);
        float ledge=trace(lip-.073,.041,width);
        float parting=trace(fract(bed*3.07+.32)-.5,.032,3.*width);
        // Long joints carry runoff across the dipping beds. A softer,
        // wider weathered margin surrounds the narrow vertical opening.
        vec3 joint=sediment(grain,p*vec2(.27,.068)+vec2(.036*bend,0.));
        float fault=joint.r+.12*fracture+.031*pores.r+.017*grainy.r+.017*streak;
        float jointWidth=.008+.53*fwidth(fault);
        float wet=smoothstep(-.12,.21,fracture+.21*streak+.105*pores.r+.07*grainy.r);
        float crack=trace(fault,.012,jointWidth)*wet;
        float stain=trace(fault,.069,max(.077,jointWidth))*wet;
        // Cross-bedded sandstone. Fine oblique laminae peter out at the
        // boundary of each resistant bed. Filter on the unwrapped slope.
        float lens=noiseAt(vec2(p.x*.23,h*.59)+bend*.59);
        float hard=smoothstep(-.18,.24,.76*lens+.54*streak+.35*fracture);
        // A sedimentary unit has its own grain thickness, direction and
        // mineral content. Blend out both slopes and tint at its contacts.
        vec3 unit=textureLod(grain,(vec2(3.5,49.5)+floor(bed)*vec2(7.,13.))/256.,0.).rgb;
        float pitch=2.32+2.36*unit.r,dip=1.52*(unit.g-.45);
        float phase=h*.83+.264*p.x+1.7*lens;
        float line=h*pitch+dip*p.x+1.51*lens+.73*fracture+.19*pores.x+.85*sin(phase);
        float w=max(.072,.51*fwidth(line));
        float layer=fract(line)-.5;
        float interior=smoothstep(.028,.134,abs(lip))*(1.-smoothstep(.13,.31,width));
        float visible=interior*(1.-smoothstep(.21,.66,w));
        vec3 flutes=sediment(grain,vec2(p.x*1.74+.93*bend+.42*pores.r,h*.38));
        float wash=smoothstep(.058,.426,flutes.r+.16*grainy.r)*(.93-.73*hard);
        float chip=smoothstep(.13,.414,-pores.r+.37*streak+.26*flutes.r)*(1.-.82*hard);
        visible*=smoothstep(-.275,.195,.63*grainy.r+.37*pores.r+.52*lens+.19*hard);
        float thickness=.077+.136*hard+.057*grainy.r;
        float lamina=visible*trace(layer,thickness,w)*(1.-.83*wash)*clamp(.79+.68*grainy.r+.31*streak,.28,1.);
        float bite=clamp((.4+seam+parting)*wash+.29*crack+.44*chip,0.,1.);
        // Dished pockets follow the weak bedding. Blend slopes in world
        // space to avoid stretching a single planar map around the arch.
        vec3 blend=n*n;
        blend*=blend;blend/=dot(blend,vec3(1.));
        vec3 uvw=vec3(world.x+.41*bend,1.53*h,world.z+.53*fracture)*.041;
        vec4 zero=vec4(vec3(128./255.),0.);
        vec4 side=texture2D(chips,uvw.zy)-zero;
        vec4 top=texture2D(chips,uvw.xz)-zero;
        vec4 front=texture2D(chips,uvw.xy)-zero;
        vec4 pit=side*blend.x+top*blend.y+front*blend.z;
        float weak=(1.-.87*hard)*min(1.,.41+.76*bite+.42*chip+.58*seam+.31*parting);
        float hollow=weak*pit.a;
        // Exposed sandstone along a split and pale fines caught by
        // upward-facing ledges. Keep the recessed centre in shade.
        float rim=trace(abs(fault)-.034,.009,jointWidth)*wet*hard;
        float grit=smoothstep(.09,.74,n.y)*smoothstep(-.3,.24,flutes.r+.4*streak-.35*wash);
        float powder=(.53*rim+.69*grit+.33*ledge*hard)*(1.-hollow)*(1.-crack);
        float dust=.21*bend+.19*fracture+.22*streak+.161*grainy.r+.204*pores.r+.14*sand.r;
        float terraces=(.129*ledge-.32*seam-.12*parting)*(.69+.87*streak)*(1.-hollow)-.26*crack;
        dust+=weak*.51*pit.r-.31*hollow-.116*stain-.124*wash;
        vec3 dx=vec3(1.,0.,-.67),dy=vec3(0.,1.,.11);
        vec3 grad=.104*(pores.g*vec3(.29,0.,1.)+pores.b*vec3(-.21,1.,0.));
        grad+=.145*(sand.g*dx+sand.b*dy)+.133*(.06*grainy.g*dx+grainy.b*dy);
        float ledgeSlope=.012*grooveSlope(lip-.073,.041,width)-.014*grooveSlope(lip,.028,width);
        grad+=ledgeSlope*vec3(.038,1.,-.086)*(1.-smoothstep(.022,.073,width));
        grad+=.0077*visible*grooveSlope(layer,thickness,w)*(dip*dx+pitch*vec3(.038,1.,-.086))
          -.46*wash*flutes.g*dx-.035*wet*grooveSlope(fault,.012,jointWidth)*(.27*joint.g*dx+.068*joint.b*dy);
        grad-=weak*1.73*vec3(front.g*blend.z+top.g*blend.y,
          1.53*(side.b*blend.x+front.b*blend.z),side.g*blend.x+top.b*blend.y);
        vec3 detail=tilted(n,grad*close);
        vec3 lit=sunlightAt(world+n*.28);
        float open=(.836+.164*n.y)*mix(.69,1.,sunPower(lit))*clamp(1.-.26*seam-.34*crack,.43,1.);
        lit*=smoothstep(-.085,.21,dot(n,keyLight));
        color*=1.+close*(dust+terraces*.65)+.062*sin(h*2.2+2.*bend);
        color+=close*(vec3(.178,.128,.064)*powder+vec3(.127,.084,.045)*lamina*(.56+hard)*(1.-hollow)
          +vec3(.16,.119,.065)*interior*(.53*unit.r+.47*unit.b-.5)*(.62+.38*hard)
          +vec3(.102,.049,.016)*(hard-.5)-vec3(.142,.074,.04)*bite);
        color=mineral(color,detail,view,.904-.091*hard+.062*pores.r+.046*hollow,lit,open*(1.-(.28*bite+.31*hollow)*close),oreLight);
      }
      gl_FragColor=vec4(hazeAt(color,view,d),1.);
    }`
})

export function dress(parent,start){
  courseFurniture(parent,start)
  const decor=formations(start,shadeBase,(type,s,clear,data)=>{
    if(type==='cluster'){
      addGlint(data)
      clusterLight(data)
    }
  })
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(decor.positions,3))
  geo.setAttribute('color',new T.BufferAttribute(decor.colors,3,true))
  geo.setAttribute('slope',new T.BufferAttribute(decor.normals,3,true))
  geo.setIndex(new T.BufferAttribute(decor.indices,1))
  geo.opaqueCount=decor.opaqueCount
  parent.bed=geo
  if(decor.shards.length)parent.add(filters(decor.shards))
  const rocks=new T.Mesh(geo,landscape)
  rocks.layers.enable(1)
  parent.add(rocks)
}
