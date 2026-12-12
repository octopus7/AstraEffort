import * as T from 'three'
import {seed} from './line.js'

// Regions stay in their part's coordinates, even on the turning axle or sliding crosshead.
export const zone={BODY:1,JACKET:2,STACK:3,TENDER:4,FRAME:5,DRIVER:6,TRUCK:7,LINK:8,ARM:9,SLIDE:10,BOGIE:11,GONDOLA:12,BUNKER:13,CABIN:14,ROOF:15,PORCH:16,JOINT:21,SERVICE:22,FRONT:23,LANTERN:24,PILOT:25,FITTING:26,PRESS:27,BELL:28,LEADING:29,CYLINDER:30,CAB:31,CANOPY:32,CONTROLS:33,FEED:34,VALVE:35,PILOT_WHEEL:36,PLATE:37,PUMP_ROD:38,STEP:39}
export const crewLight={value:0}
export const goodsFinish={grain:17,mail:18,coal:19,tools:20}
const defines=Object.entries({...zone,...goodsFinish}).map(([name,value])=>'#define PF_'+name.toUpperCase()+' '+value+'\n').join('')
const sky={value:new T.Color()},soil={value:new T.Color()},haze={value:new T.Color()}
export function reflectPrairie(scene,hemi){
  sky.value=hemi.color;soil.value=hemi.groundColor;haze.value=scene.fog.color
}

// Single-sided, inset panes. The far sash is seen through the cab without
// compositing a second reflection on top of the instruments.
export function cabGlass(){
  return new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{lit:crewLight,skyLight:sky,hazeLight:haze},
    vertexShader:`
      varying vec3 p,n,eye;
      void main(){
        vec4 place=modelViewMatrix*vec4(position,1.);
        p=position;n=normalMatrix*normal;eye=-place.xyz;
        gl_Position=projectionMatrix*place;
      }`,
    fragmentShader:`
      varying vec3 p,n,eye;
      uniform vec3 skyLight,hazeLight;
      uniform float lit;
      void main(){
        vec3 v=normalize(eye),N=normalize(n);
        vec3 r=reflect(-v,N)*mat3(viewMatrix);
        float grazing=pow(1.-clamp(dot(v,N),0.,1.),3.);
        float y=r.y+.009*sin(24.*p.x+21.*p.z)+.015*step(3.196,p.y);
        float stripe=1.-smoothstep(.006,.069,abs(y-.035));
        float light=smoothstep(-.107,.136,y);
        vec3 glass=mix(vec3(.026,.084,.098),skyLight*vec3(.49,.72,.97),light)+.43*stripe*hazeLight;
        float ledge=smoothstep(2.69,2.93,p.y)*(1.-smoothstep(3.34,3.5,p.y));
        float lantern=1.-smoothstep(.1,.99,length(vec2((p.x+2.77)*.89,p.y-3.32)));
        vec3 amber=vec3(1.,.42,.098)*(.75+.36*ledge+.18*lantern);
        float opacity=.31+.37*grazing+.19*stripe+.13*(1.-ledge);
        gl_FragColor=vec4(mix(glass,amber,lit*(.91-.53*grazing)),min(.86,opacity+lit*(.096+.12*lantern)));
        #include <colorspace_fragment>
      }`
  })
}

// Repeatable fields for ash, downward runs, broken paint and horizontal machining marks.
// Each channel has a distinct grain size. Mips keep narrow scratches from sparkling at a distance.
export function finishMap(){
  const size=256,r=seed(19482),values=new Float32Array(size*size*4)
  for(const [channel,layers] of [
    [0,[[5,6,.35],[12,11,.25],[28,24,.2],[80,80,.2]]],
    [1,[[22,3,.4],[78,6,.4],[172,14,.2]]],
    [2,[[33,31,.34],[91,90,.3],[240,233,.36]]],
    [3,[[5,35,.26],[9,93,.4],[19,187,.34]]]
  ])for(const [w,h,gain] of layers){
    const knots=Float32Array.from({length:w*h},r)
    for(let y=0;y<size;y++){
      const t=y/size*h,j=Math.floor(t),a=j*w,b=((j+1)%h)*w,v=T.MathUtils.smoothstep(t-j,0,1)
      for(let x=0;x<size;x++){
        const u=x/size*w,k=Math.floor(u),l=(k+1)%w,f=T.MathUtils.smoothstep(u-k,0,1)
        values[4*(x+y*size)+channel]+=gain*T.MathUtils.lerp(T.MathUtils.lerp(knots[a+k],knots[a+l],f),T.MathUtils.lerp(knots[b+k],knots[b+l],f),v)
      }
    }
  }
  const tex=new T.DataTexture(Uint8Array.from(values,v=>T.MathUtils.clamp((v-.5)*356+128,0,255)),size,size)
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;tex.generateMipmaps=true
  tex.needsUpdate=true
  return tex
}

const patina=`
  vec3 p=vPart;
  int region=int(vMill.w+.5),kind=int(vMill.z+.5);
  float roughnessFactor=vMill.x,metalnessFactor=vMill.y;
  float ash=0.,oil=0.,rub=0.,oxide=0.,sand=0.,joint=0.;
  float occlusion=1.,wear=0.,scaleTrace=0.;
  vec2 plane=vec2(p.x+.37*p.z,p.y+.26*p.z);
  vec4 marks=texture2D(millMap,plane*vec2(.59,.52));
  vec4 cut=texture2D(millMap,plane*vec2(1.35,.89)+.27);
  float mottling=marks.r-.5, trails=smoothstep(.51,.93,marks.g+.31*mottling);
  float grain=cut.b-.5;
  vec3 base=diffuseColor.rgb;
  if(region==PF_CONTROLS){
    float lamp=1.-smoothstep(.074,.64,length(vec3(p.x+2.77,p.y-3.328,abs(p.z)-.691)));
    float glass=kind==0&&p.y>3.19?1.:0.;
    totalEmissiveRadiance+=vec3(1.,.43,.094)*(.033+.967*crewLight)*(.084+.4*lamp+glass*2.7);
    if(kind==0&&glass==0.)totalEmissiveRadiance+=vec3(.21,.13,.059);
  }
  if(kind==0&&region==PF_BUNKER){
    roughnessFactor=.62+.16*mottling;
    diffuseColor.rgb*=.74+.53*smoothstep(2.88,3.18,p.y)+grain*.4;
  }
  if(kind==0&&region==PF_GONDOLA){
    // Iron straps leave narrow shadows and rust trails on the timber below them.
    float strap=abs(fract(p.x/.922+.5)-.5)*.922;
    float outer=smoothstep(1.06,1.1,abs(p.z));
    float contact=1.-smoothstep(.045,.16,strap);
    float seam=abs(fract((p.y-1.323)/.253+.5)-.5);
    float top=1.-smoothstep(.03,.24,abs(2.19-p.y));
    float fibres=texture2D(millMap,vec2(p.x*.35,p.y*2.12+p.z*.05)).a;
    diffuseColor.rgb*=1.+(fibres-.5)*.38-.26*top-.23*smoothstep(.34,.5,seam)-outer*contact*(.31+.53*trails);
  }
  if(region==PF_PORCH){
    float spill=1.-smoothstep(.19,1.62,length(vec3(abs(p.x)-2.21,p.y-2.554,p.z*.97)));
    totalEmissiveRadiance+=crewLight*vec3(.127,.045,.009)*spill*(.28+.72*marks.a);
  }
  if(kind==6){
    float height=p.y>3.5?(p.y-3.98)/.55:(p.y-2.61)/.82;
    float shade=1.-.38*smoothstep(.12,.51,height);
    float lamp=.5+.5*cos(p.x*4.65+p.z*4.09+.8);
    float falloff=.66+.31*lamp+.19*pow(max(0.,1.-abs(height)),4.);
    diffuseColor.rgb*=shade*(.88+.31*height)*(1.-.92*crewLight);
    totalEmissiveRadiance+=crewLight*vec3(1.62,.661,.155)*falloff*shade;
    occlusion=1.-.74*crewLight;
  }else if(kind==7){
    float lens=length(vec2(min(abs(p.x+2.323),abs(abs(p.z)-1.059)),p.y-2.744));
    float flame=.13+1.85*crewLight;
    totalEmissiveRadiance+=flame*mix(vec3(1.,.096,.014),vec3(.38,.002,.001),smoothstep(.022,.11,lens));
    occlusion=.55;
  }else if(kind==8){
    float radius=length(vec2(p.y-3.55,p.z));
    float wick=1.-smoothstep(.041,.147,radius);
    float bowl=1.-smoothstep(.191,.313,radius);
    float powered=(.28+.31*bowl+1.1*wick)*crewLight;
    totalEmissiveRadiance+=vec3(1.68,1.02,.384)*powered+vec3(.78,.61,.38)*wick*.27;
    roughnessFactor+=.039+.127*crewLight;
    occlusion=(.92-.49*crewLight)*(.56+.44*bowl);
  }else if(kind!=0){
    if(region==PF_JACKET){
      // Wash streaks hang below the brass hoops, with burnt deposits at the hot end.
      float band=min(min(abs(p.x+1.4),abs(p.x+.57)),min(abs(p.x-.34),min(abs(p.x-1.42),abs(p.x-2.63))));
      float front=smoothstep(1.4,1.515,p.x);
      float ring=1.-smoothstep(.026,.084+.08*marks.r,band);
      float lower=1.-smoothstep(1.64,2.64,p.y);
      float upper=smoothstep(2.65,3.16,p.y+.18*mottling);
      joint=ring*.54;
      float shoe=1.-smoothstep(.44,.68,length(vec2((p.x-1.88)*1.31,p.z))+.082*mottling);
      float cap=1.-smoothstep(.016,.1,abs(p.x-2.545));
      ash=upper*(.17+.23*front+.54*mottling+.43*shoe)+front*(.14+.23*grain);
      float port=min(min(abs(p.x+1.32),abs(p.x+.06)),min(abs(p.x-1.26),abs(p.x-2.386)));
      float run=p.x<-.6?.31:(p.x<.6?.46:(p.x<1.8?.19:.58));
      float streak=(1.-smoothstep(.009,.068,port+.044*grain))*smoothstep(2.57-run,2.61,p.y+.26*mottling)*step(p.y,2.65);
      oxide=(ring*(.32+.51*lower)+.17*front)*(trails+.21*marks.r)+.5*streak;
      oil=(.085+.29*lower+.26*ring)*trails+.45*streak;
      float drain=(1.-smoothstep(.012,.082,abs(p.x-1.736+.049*mottling)))*smoothstep(1.66,1.91,p.y)*(1.-smoothstep(2.03,2.1,p.y));
      scaleTrace=.23*trails*streak+.079*ring*smoothstep(.55,.82,marks.b)*lower+.39*drain*marks.g;
      sand=lower*(.16+.22*marks.r);
      occlusion=1.-.56*lower;
      float arc=atan(p.y-2.37,abs(p.z)+.0001);
      vec4 sheet=texture2D(millMap,vec2(p.x*.46+sign(p.z)*.21,arc*.52));
      float polishLine=texture2D(millMap,vec2(p.x*.24,arc*1.81)).a;
      if(kind==1){
        float seam=1.-smoothstep(.037,.096,abs(arc-.63));
        float hot=(1.-smoothstep(.05,.38,abs(p.x-1.88)+.18*mottling))*front;
        float rivet=abs(fract((p.x-1.64)/.114+.5)-.5);
        float drips=(1.-smoothstep(.031,.24,rivet+.26*grain))*smoothstep(.22,.62,arc)*step(arc,.61);
        float head=smoothstep(.829,.843,length(vec2(p.y-2.37,p.z)))*seam;
        joint+=.19*cap+.34*seam*(1.-head);
        rub=.27*cap+.62*head;
        ash+=.27*hot*upper+.27*seam*sheet.r+.24*drips;
        oxide+=.3*drips*marks.r+.24*seam*trails;
        base*=mix(vec3(1.),vec3(1.28,.9,.73),hot*sheet.r);
        roughnessFactor+=.27*(polishLine-.5)-.08*(1.-cap);
      }
      if(kind==2){
        float shoulder=smoothstep(.46,.97,arc);
        float seat=min(abs(p.x+1.)-.34,abs(p.x+.04)-.3);
        float streaks=smoothstep(.52,.9,sheet.g+.21*grain);
        ash+=shoulder*(.32+.41*streaks)*(1.-smoothstep(.01,.27,seat));
        oil+=.28*streaks*ring+.11*streaks*lower;
        base*=vec3(1.04,1.13,1.29)*(.87+.26*sheet.r);
        roughnessFactor+=.18*(sheet.r-.5)+.12*(polishLine-.5)-.079;
        metalnessFactor+=.194;
      }
      if(kind==3){
        float rim=smoothstep(.017,.028,band);
        joint*=.19;ash*=.25;
        oxide+=.38*(1.-rim)*sheet.g;
        rub=.32+.19*marks.r+.46*rim;
        base*=mix(vec3(.91,.69,.47),vec3(1.16,1.21,1.23),rim);
        roughnessFactor+=.22*(sheet.g-.5)-.06*rim;
      }
      if(kind==4){ash*=.14;rub=.28;}
    }else if(region==PF_PLATE){
      float radius=length((p.xy-vec2(2.106,2.326))/vec2(.334,.198));
      float border=smoothstep(.84,.93,radius);
      float proud=smoothstep(.844,.857,abs(p.z));
      float recess=1.-proud;
      joint=.35*recess+.16*(1.-border);
      oxide=.48*recess*marks.r+.16*border*trails;
      ash=.22*recess*(.35+marks.g);
      if(kind==3){
        rub=.38+.55*proud;
        base*=vec3(1.22,1.27,1.37);
        roughnessFactor+=.13*(cut.a-.5);
      }
    }else if(region==PF_STACK){
      float radius=length(vec2(p.x-1.88,p.z));
      float lip=smoothstep(3.923,4.216,p.y+.112*mottling);
      float throat=(1.-smoothstep(.26,.384,radius))*step(3.72,p.y);
      float baseRing=1.-smoothstep(.008,.076,abs(p.y-3.357));
      float flange=(1.-smoothstep(3.226,3.316,p.y))*smoothstep(.297,.385,radius);
      float bright=smoothstep(.425,.437,radius)*step(4.157,p.y);
      float run=smoothstep(3.369,3.913,p.y)*trails;
      ash=.11+.66*lip+.25*mottling+.86*throat+.28*run+.18*flange;
      oxide=.26*run+.24*flange*marks.g;
      joint=.32*baseRing+.31*flange;
      rub=.37*baseRing+.46*flange+(.68+.23*marks.r)*bright;
      ash=(ash+.23*throat*marks.b)*(1.-.86*bright);
      roughnessFactor-=.093;
      if(kind==3){ash*=.16;rub=.63;}
    }else if(region==PF_FEED){
      float line=smoothstep(2.501,2.569,p.y);
      float hub=length(vec2(p.x-1.585,p.y-2.259));
      float stem=1.-smoothstep(.049,.144,hub);
      float gland=1.-smoothstep(.035,.099,abs(p.x-1.737));
      float coupling=1.-smoothstep(.027,.083,abs(p.y-2.108));
      float socket=min(min(abs(p.x+1.32),abs(p.x+.06)),min(abs(p.x-1.26),abs(p.x-2.386)));
      float clampMark=1.-smoothstep(.05,.111,socket);
      joint=.32*line*clampMark+.33*coupling;
      oil=.53*stem*(.41+.66*marks.r)+.19*clampMark*marks.g;
      oxide=.24*trails+.24*(1.-line)*marks.r+.11*clampMark;
      scaleTrace=gland*(1.-smoothstep(2.104,2.16,p.y))*(.15+.34*marks.g);
      ash=.22*line*marks.g*smoothstep(1.71,2.498,p.x);
      if(kind==2){base*=1.17;wear=.34*smoothstep(.56,.88,marks.b);oxide*=.39;}
      if(kind==3){rub=.52+.31*line-.22*clampMark;joint*=.41;}
      if(kind==4){rub=.81;oil*=.32;}
      if(kind==5){rub=.31+.24*marks.a;oxide+=.18*trails;}
    }else if(region==PF_FRONT){
      float cap=length(vec2(p.y-2.37,p.z));
      float hinge=1.-smoothstep(.024,.119,abs(p.z+.641));
      float seal=1.-smoothstep(.021,.084,abs(cap-.626));
      float plaque=1.-smoothstep(.015,.082,abs(cap-.267));
      float pin=smoothstep(2.86,3.02,p.x);
      joint=(.74*seal+.65*plaque)*(1.-pin);
      ash=(.19+.38*marks.r+.2*trails+.23*seal)*(1.-pin);
      oil=(.23*seal+.51*hinge)*(.41+.66*trails);
      oxide=.26*trails*(.38+seal+hinge);
      if(kind==3||kind==4){ash*=.15;rub=.42+.44*pin;}
      if(kind==2)base*=1.4;
      if(kind==3&&cap<.215){base*=1.56;rub=.84;}
    }else if(region==PF_LANTERN){
      float vent=smoothstep(3.88,4.14,p.y);
      float face=smoothstep(2.87,3.074,p.x);
      float lid=1.-smoothstep(.008,.083,abs(3.896-p.y));
      ash=(.18+.37*vent+.23*lid)*(.55+marks.r)*(1.-face);
      joint=lid*(1.-face)*.47;
      oxide=(.12+.24*vent+.2*lid)*trails;
      if(kind==3||kind==4){ash*=.19;rub=.37+.41*face;joint*=.21;}
    }else if(region==PF_PILOT){
      float toe=1.-smoothstep(.18,.87,p.y+.19*mottling);
      float shoe=1.-smoothstep(.031,.077,abs(p.y-.213));
      float coupling=(1.-smoothstep(.14,.38,abs(p.z)))*smoothstep(.98,1.18,p.y);
      float shoulder=smoothstep(1.473,1.529,p.y);
      float lip=smoothstep(4.185,4.312,p.x+.608*abs(p.z));
      oil=coupling*(.33+.34*marks.r+.19*trails);
      oxide=trails*(.15+.54*toe+.26*coupling);
      sand=toe*(.34+.52*marks.r)+.094*trails;
      rub=shoe*lip;
      wear=(.56*toe+.35*shoulder+.55*lip)*smoothstep(.59,.88,marks.b+grain*.39);
      if(kind==4){oil*=.55;rub=.72;}
      if(kind==1)rub+=coupling*.42+shoulder*.39;
      occlusion=1.-.34*(1.-smoothstep(3.06,3.55,p.x))*(1.-shoulder);
    }else if(region==PF_PUMP_ROD){
      float neck=1.-smoothstep(.022,.049,abs(p.y));
      float wipe=smoothstep(.031,.045,abs(p.y)+.004*grain);
      float streak=cut.g-.5;
      oil=.18+.33*neck+.17*trails;
      oxide=.26*neck*trails;
      rub=.52-.26*neck;
      if(kind==4){
        oil*=.62-.42*wipe;
        rub=.68+.3*wipe;
        roughnessFactor+=.22*streak-.045*wipe;
        base*=.97+.43*streak;
      }
    }else if(region==PF_PRESS&&p.x>.3&&p.y>2.1){
      vec2 uv=abs(p.xy-vec2(.856,2.333));
      float z=abs(p.z);
      float glyph=step(uv.x,.409)*step(uv.y,.091);
      float top=smoothstep(.87,.877,z);
      float foot=1.-smoothstep(.863,.873,z);
      float rim=length(max(uv-vec2(.455,.101),vec2(0.)));
      float recess=1.-smoothstep(.002,.008,abs(rim-.038));
      float screw=1.-smoothstep(.02,.051,length(uv-vec2(.439,0.)));
      float drip=(1.-smoothstep(.006,.025,abs(uv.x-.439+.006*mottling)))*(1.-smoothstep(2.239,2.328,p.y));
      joint=.39*foot+.29*recess;
      oil=(.23+.25*marks.r)*(drip*.58+screw*foot);
      oxide=marks.g*(.43*foot+.36*recess+.27*screw);
      ash=(.21*recess+.17*foot)*(.37+cut.g);
      if(kind==3){
        rub=.44+.48*top+.24*glyph;
        base*=mix(vec3(1.12,1.,.89),vec3(1.8,2.09,2.51),glyph*top);
        roughnessFactor+=.17*(cut.a-.5);
        metalnessFactor-=.2*glyph*top;
      }
      if(kind==2){
        joint=.12+.32*smoothstep(.086,.131,uv.y)+.23*screw;
        ash*=.27;oxide*=.2;
        base*=vec3(1.05,.71,.63);
        roughnessFactor+=.12*(marks.a-.5);
      }
    }else if(region==PF_PRESS&&p.z<0.&&p.x<.16&&p.y>1.7){
      vec3 q=p-vec3(-.794,2.279,-1.052);
      float u=abs(q.x),r=length(q.yz);
      float seat=abs(u-.29);
      float strap=1.-smoothstep(.038,.089,seat);
      float land=1.-smoothstep(.01,.06,abs(u-.404));
      float lug=strap*smoothstep(.23,.258,-q.z)*(1.-smoothstep(.065,.119,abs(q.y)));
      float lower=1.-smoothstep(-.18,.038,q.y);
      float seam=1.-smoothstep(.023,.051,abs(q.y+.11));
      float socket=smoothstep(.515,.586,u);
      float tap=(1.-smoothstep(.066,.151,u))*lower;
      float stain=smoothstep(.46,.9,cut.g+.23*mottling);
      float edge=smoothstep(.219,.239,r);
      float clampDirt=strap*(1.-.85*edge)+land*.46;
      joint=.55*clampDirt+.31*seam*step(u,.398)+.28*lug;
      oxide=(.11+.54*clampDirt+.29*lower+.16*socket)*stain;
      oil=lug*(.23+.37*marks.r)+.31*socket*trails+.46*tap*stain;
      ash=.18*clampDirt+.19*smoothstep(.099,.224,q.y)*marks.r;
      sand=.21*lower*trails;
      occlusion=1.-.33*clampDirt-.21*lower;
      if(kind==1){
        base*=vec3(1.09,1.24,1.37)*(.9+.27*cut.r);
        roughnessFactor+=.19*(cut.a-.5)-.085*(1.-lower);
        rub=.52*edge*strap+.35*land;
        wear=.18*seam*smoothstep(.221,.235,r)*step(u,.398);
      }
      if(kind==3||kind==4){
        rub=.47+.36*edge+.24*socket;
        joint*=.29;
        oxide*=.55;
      }
      if(kind==5)oxide+=.32*socket*marks.r;
      if(kind==2){base*=1.44;wear=.51*smoothstep(.078,.15,q.x)*marks.b;}
      if(p.y<1.97)scaleTrace=tap*(.08+.21*stain+.19*(1.-smoothstep(1.844,1.864,p.y)));
    }else if(region==PF_PRESS){
      float radius=length(vec2(p.x+.971,p.z-1.077));
      float pump=1.-smoothstep(.128,.301,radius);
      float rod=1.-smoothstep(.077,.191,abs(p.y-2.401));
      float skirt=1.-smoothstep(1.673,1.72,p.y);
      float endcap=min(abs(p.y-2.91),abs(p.y-2.261));
      joint=.48*pump*(1.-smoothstep(.03,.112,endcap));
      oil=pump*(.11+.61*rod+.39*trails);
      oxide=trails*(.18+.29*pump)+.076*marks.b;
      ash=(.19+.39*marks.r)*smoothstep(2.71,3.43,p.y);
      sand=skirt*(.19+.32*trails);
      occlusion=1.-.21*pump*rod;
      if(kind==3||kind==5){rub=.37+.19*skirt;oil*=.51;}
      if(kind==2){base*=1.18;oil*=.46;}
      if(kind==4){rub=.81+.13*rod;oil*=.31;}
      if(pump>0.){
        float fin=(1.-smoothstep(.153,.176,abs(p.y-2.078)))*(1.-smoothstep(.206,.218,radius));
        float edge=smoothstep(.177,.204,radius+.004*grain);
        float recess=fin*(1.-edge);
        float seal=1.-smoothstep(.008,.035,abs(abs(p.y-2.401)-.091));
        joint+=.48*recess+.18*seal*pump;
        occlusion*=1.-.55*recess;
        oil+=.38*recess*trails+.24*seal*pump;
        ash+=.32*recess;
        roughnessFactor+=.16*recess;
        if(kind==1){
          rub+=.63*fin*edge;
          wear+=fin*edge*(.18+.25*marks.b);
        }
      }
      if(p.z>1.17&&p.y>2.67){
        float feed=1.-smoothstep(.019,.081,length(p.xz-vec2(-.715,1.257)));
        oil+=feed*(.22+.65*trails)*(1.-smoothstep(2.85,2.985,p.y));
        if(kind==3)rub+=.46*feed*smoothstep(2.967,3.023,p.y);
      }
    }else if(region==PF_FITTING){
      float ring=min(abs(p.y-3.264),abs(p.y-3.582));
      float cap=smoothstep(3.61,3.765,p.y+.071*mottling);
      float hood=1.-smoothstep(.011,.081,ring);
      float whistle=smoothstep(3.836,3.965,p.y);
      float lip=1.-smoothstep(.026,.084,abs(p.y-4.026));
      float foot=1.-smoothstep(3.1,3.211,p.y);
      joint=.4*hood+.27*foot+.41*lip;
      ash=(.15+.28*cap+.32*foot)*(.38+.76*marks.r+.14*grain);
      oxide=(.15+.53*hood+.27*foot)*trails+.26*lip;
      oil=(.14+.29*trails)*(foot+.63*hood)+.23*lip;
      scaleTrace=whistle*(.13*lip+.063*trails);
      if(kind==3||kind==4){rub=.4+.22*marks.r+.19*whistle;ash*=.34;joint*=.38;}
    }else if(region==PF_BELL){
      float mouth=1.-smoothstep(.021,.122,abs(p.y+.383));
      float pivot=1.-smoothstep(.023,.126,abs(p.y));
      joint=.27*pivot;
      oil=.47*pivot*(.29+.81*marks.r);
      oxide=.21*trails+.26*pivot;
      ash=.23*marks.r*(1.-mouth);
      if(kind==3){rub=.58+.27*mouth;base*=1.12;}
      if(kind==5){occlusion=.41;ash+=.26;}
    }else if(region==PF_CYLINDER){
      float cover=abs(abs(p.x-2.18)-.388);
      float seat=1.-smoothstep(.041,.128,cover+.027*grain);
      float drain=1.-smoothstep(.01,.124,abs(abs(p.x-2.18)-.252));
      float low=1.-smoothstep(.715,1.17,p.y);
      float guide=1.-smoothstep(1.593,1.77,p.x);
      float gland=1.-smoothstep(.043,.23,length(vec2(p.x-1.684,p.y-.965)));
      joint=.5*seat+.33*gland;
      oil=(.16+.47*trails+.16*marks.r)*(.44*seat+guide+.58*drain*low)+.53*gland;
      sand=low*(.22+.36*marks.r);
      oxide=(.1+.21*seat+.32*low)*trails;
      float spigot=(1.-smoothstep(.013,.092,abs(p.y-.719)))*drain*smoothstep(1.12,1.21,abs(p.z));
      oil+=spigot*.33;
      scaleTrace=.17*low*drain*cut.r+.23*spigot*marks.g;
      float packing=1.-smoothstep(.034,.144,length(vec2(p.x-1.60,p.y-1.358)));
      float saddle=1.-smoothstep(.056,.18,length(vec2(p.x-.212,p.y-1.278)));
      oil+=(packing+.87*saddle)*(.57+.3*trails);
      ash+=.18*saddle;
      if(kind==3||kind==4){rub=.52+.33*guide;joint*=.14;oil*=.41;}
      float nozzle=length(vec2(p.x-2.11,p.y-1.086));
      float socket=1.-smoothstep(.046,.093,nozzle);
      float lap=1.-smoothstep(.016,.042,abs(p.y-.916));
      if(kind==2){
        // Gravity pulls lubricant down to the lap. Its lower edge traps dust.
        float run=1.-smoothstep(.006,.034,abs(p.x-2.11+.025*mottling));
        oil+=.71*socket+.57*run*smoothstep(.865,.972,p.y)*(1.-smoothstep(1.05,1.11,p.y));
        joint+=.43*lap+.17*socket;
        ash=.17*marks.g*smoothstep(1.057,1.23,p.y);
        sand+=.22*lap*marks.r;
        base*=vec3(.93,1.,1.14);
        metalnessFactor+=.19;
        roughnessFactor+=.16*(cut.a-.5)-.087;
      }else if(abs(p.z)>1.16&&p.y<1.5){
        float pivot=drain*(1.-smoothstep(.018,.07,abs(p.y-.758)));
        oil+=.41*socket*marks.r+.48*pivot*marks.r;
        if(kind==5){oxide+=.24*marks.g;rub=.34+.27*cut.a;}
        if(kind==3){rub+=.24*socket+.31*pivot;oxide+=.18*spigot;}
        if(kind==1)rub+=.48*pivot+.37*lap*smoothstep(1.272,1.284,abs(p.z));
      }
    }else if(region==PF_LEADING){
      float hub=length(vec2(min(abs(p.x-1.831),abs(p.x-2.777)),p.y-.427));
      float bearing=1.-smoothstep(.092,.163,hub);
      oil=(.21+.42*marks.r)*bearing;
      sand=.34*marks.g*(1.-smoothstep(.37,.635,p.y));
      oxide=.15*trails;
      if(kind==4||kind==3){rub=.68;oil*=.48;}
      occlusion=.79;
    }else if(region==PF_BODY){
      float low=1.-smoothstep(.14,1.75,p.y);
      sand=low*(.18+.48*marks.r);
      float deck=step(abs(p.y-1.65),.047)*step(.69,abs(p.z));
      if(deck>.5){
        float edge=abs(p.z)-1.086;
        wear=smoothstep(-.017,.034,edge+.03*mottling)*smoothstep(.44,.87,cut.b)*.62;
        ash=.42*marks.r;
        joint=.56*(1.-smoothstep(.75,1.01,abs(p.z)));
      }
      if(kind==2&&p.y<1.58){
        float scrape=(1.-smoothstep(.008,.05,abs(p.y-1.505)))*smoothstep(3.096,3.17,p.x);
        wear+=.53*scrape*smoothstep(.43,.8,marks.b+.19*grain);
      }
      float pump=1.-smoothstep(.18,.54,length(vec2(p.y-.96,abs(p.z)-.93)));
      oil=pump*(.26+.54*trails);
      if(p.y>3.7&&p.x< -1.36)ash=.19+.32*marks.r;
      if(kind==3)rub=.24+.39*cut.r;
      if(kind==2&&p.y<1.6)oxide=.48*trails*cut.b;
      occlusion=1.-.57*(1.-smoothstep(.97,1.68,p.y))*(1.-smoothstep(.94,1.21,abs(p.z)));
    }else if(region==PF_JOINT){
      float throat=1.-smoothstep(.08,.29,abs(p.x));
      float edge=smoothstep(.087,.177,abs(p.z));
      oil=.34+.32*throat+.21*marks.r;
      rub=.44*edge+.23*cut.a;
      if(kind==4){oil*=.48;rub=.84;}
      oxide=.33*trails*(1.-throat);
      sand=.23*marks.r;
      occlusion=.71;
    }else if(region==PF_CAB){
      float dx=abs(p.x+2.594);
      float rim=min(abs(dx-.945),abs(abs(p.y-2.14)-.375));
      float rivet=abs(fract((p.y-1.779)/.187+.5)-.5);
      float eave=smoothstep(3.37,3.74,p.y+.065*mottling);
      float sill=1.-smoothstep(.017,.186,abs(2.673-p.y));
      float boot=1.-smoothstep(1.69,1.913,p.y+.06*mottling);
      float strap=1.-smoothstep(.035,.116,abs(dx-.945)+.024*grain);
      float stain=strap*(.38+.62*trails)*(1.-smoothstep(.056,.38,rivet));
      joint=.42*sill+.41*eave+.22*strap;
      ash=.39*eave*(.45+marks.r)+.24*sill*marks.g;
      oxide=.45*stain+.31*trails*(sill+boot);
      sand=boot*(.14+.27*marks.r);
      if(kind==2){
        base*=1.02+.19*marks.r;
        wear=smoothstep(.48,.84,cut.b)*(.51*(1.-smoothstep(.009,.041,rim))+.31*strap*boot);
        roughnessFactor=.32+.12*trails;
      }else{
        float grip=smoothstep(.97,1.04,dx)*(1.-smoothstep(.24,.65,abs(p.y-2.655)));
        rub=.35+.19*marks.r+.37*grip;
        joint*=.36;
        if(kind==3&&dx<.25&&abs(p.y-2.14)<.33){
          base*=1.44;rub=.78;oxide=0.;
          totalEmissiveRadiance+=vec3(.088,.037,.009)*crewLight;
        }
      }
      totalEmissiveRadiance+=vec3(.15,.052,.008)*crewLight*smoothstep(2.61,2.84,p.y)*(1.-smoothstep(1.04,1.14,abs(p.z)));
    }else if(region==PF_CANOPY){
      float dx=abs(p.x+2.598),edge=smoothstep(1.093,1.295,abs(p.z));
      float rib=1.-smoothstep(.009,.108,abs(dx-.702)+.031*mottling);
      float vent=1.-smoothstep(.42,.72,max(abs(p.x+2.63),abs(p.z)));
      float plume=1.-smoothstep(.24,1.26,abs(p.z)+.3*mottling);
      ash=.067+.32*plume*(.3+marks.r)+.22*vent+.16*rib;
      joint=.32*rib+.3*vent;
      oxide=(.09+.49*edge+.28*rib)*trails;
      wear=edge*.38*smoothstep(.47,.87,marks.b);
      rub=.43*smoothstep(.683,.702,dx)*rib+.24*edge;
      if(kind==3||kind==4){ash*=.26;rub=.68;}
    }else if(region==PF_CONTROLS){
      float hub=1.-smoothstep(.04,.17,length(vec2(p.x+2.564,p.y-2.914)));
      oil=.36*hub+.12*trails;
      oxide=.17*trails;
      rub=kind==3||kind==4?.72:.19;
      occlusion=.64;
    }else if(region==PF_STEP){
      if(p.y>1.7){
        float palm=(1.-smoothstep(.29,.73,abs(p.y-2.63)+.075*grain))*smoothstep(1.19,1.29,abs(p.z));
        rub=.2+.76*palm;
        oxide=(1.-palm)*(.18+.51*trails);
        joint=.39*(1.-smoothstep(1.15,1.25,abs(p.z)));
        base*=1.+.34*palm;
      }else{
        float dx=abs(p.x+3.346);
        float boot=(1.-smoothstep(.084,.211,dx+.054*mottling))*smoothstep(1.1,1.27,abs(p.z));
        float tread=1.-smoothstep(.005,.037,abs(fract((p.y-.825)/.29+.5)-.5)*.29);
        float back=1.-smoothstep(1.057,1.24,abs(p.z));
        oil=back*(.21+.42*trails);
        ash=back*.36*marks.r;
        sand=.29*marks.r*(1.-boot);
        oxide=.52*trails*(1.-boot);
        rub=kind==4?.36+.56*boot:.19+.56*tread*boot;
        if(kind==1)wear=.68*boot*tread*(.59+.41*cut.a);
        occlusion=1.-.38*back;
      }
    }else if(region==PF_SERVICE){
      float inside=1.-smoothstep(.38,.526,abs(p.z));
      float spout=1.-smoothstep(.045,.204,length(vec2(p.x-1.804,p.y-1.18)));
      float low=1.-smoothstep(1.48,2.54,p.y);
      float eave=smoothstep(3.34,3.78,p.y+.091*mottling);
      ash=.4*eave*marks.r+.48*inside+.21*low*marks.r;
      oil=(low*.29+.53*spout)*(.55+.52*marks.g);
      joint=.34*eave+.29*spout;
      oxide=trails*(.093+.34*low);
      occlusion=1.-.48*inside;
      if(kind==4||kind==3){rub=.52+.29*marks.a;ash*=.39;oil*=.56;}
      if(kind==5){oxide*=.5;rub=.34;}
      if(kind==2){base*=1.+.15*marks.r;oil*=.23;}
      float warmth=inside*(1.-smoothstep(.09,1.51,abs(p.y-2.327)));
      totalEmissiveRadiance+=warmth*vec3(.16,.049,.007)*(.19+.81*crewLight)*(kind==1?.67:1.);
    }else if(region==PF_TENDER||region==PF_FRAME){
      float sill=1.-smoothstep(.29,1.31,p.y);
      sand=sill*(.15+.57*marks.r);
      oil=sill*(.18+.42*trails);
      occlusion=1.-.79*(1.-smoothstep(.84,1.15,p.y));
      if(kind==1)wear=.46*smoothstep(.59,.88,cut.b+.31*mottling)*(1.-smoothstep(.012,.043,abs(p.y-1.09)));
      if(region==PF_TENDER&&p.y>1.06){
        float seam=min(abs(p.y-1.15),abs(p.y-2.54));
        float rivet=abs(fract(p.x/.254+.5)-.5)*.254;
        joint=.32*(1.-smoothstep(.016,.112,seam));
        float stain=(1.-smoothstep(.014,.055,rivet+.021*grain))*(1.-smoothstep(.018,.65*marks.r+.04,abs(2.54-p.y)));
        ash=.44*smoothstep(2.21,2.66,p.y)+.5*stain+.26*trails;
        oxide=.49*stain*marks.g;
        sand+=.53*(1.-smoothstep(1.09,1.5,p.y+.22*mottling))*marks.r;
        if(kind==2)wear=.62*smoothstep(.97,1.072,abs(p.z))*smoothstep(1.87,2.06,abs(p.x)+.06*mottling)*smoothstep(.47,.77,cut.b);
        if(kind==1&&seam<.03){ash*=.21;rub=.25;}
      }
    }else if(region==PF_ROOF){
      float vent=length(vec2(p.x-1.584,p.z-.541));
      float plume=1.-smoothstep(.08,.88,length(vec2(.56*(p.x-1.21),p.z-.541))+.23*mottling);
      float stove=smoothstep(3.68,4.5,p.y)*(1.-smoothstep(.21,.34,vent));
      ash=.07+.49*plume+.6*stove+.17*marks.r;
      float edge=smoothstep(p.y>4.2?1.063:1.197,p.y>4.2?1.178:1.327,abs(p.z));
      wear=edge*.29*smoothstep(.41,.86,marks.b);
      oxide=trails*(.12+.48*edge);
      joint=.37*(1.-smoothstep(.12,.3,vent));
    }else if(region==PF_PORCH){
      float stepEdge=smoothstep(1.21,1.38,abs(p.z))*(1.-smoothstep(.9,1.11,p.y));
      float grip=smoothstep(1.46,2.08,p.y)*(1.-smoothstep(2.65,2.97,p.y));
      oil=.69*(1.-smoothstep(.75,1.17,p.y))*(1.-stepEdge)*(.43+marks.r);
      sand=.31*(1.-smoothstep(.82,1.62,p.y))*marks.r;
      oxide=(.14+.39*(1.-grip))*trails;
      rub=.72*stepEdge+.4*grip+.22*marks.a;
      wear=(.54*stepEdge+.16*grip)*cut.b;
      occlusion=.61+.39*smoothstep(.92,1.53,p.y);
    }else if(region==PF_CABIN){
      float foot=1.-smoothstep(1.37,1.96,p.y+.17*mottling);
      float sill=1.-smoothstep(.023,.163,abs(p.y-2.088));
      float drip=1.-smoothstep(.028,.093,abs(abs(abs(p.x)-1.39)-.344));
      float eave=p.y>3.5?smoothstep(4.14,4.397,p.y):smoothstep(2.973,3.356,p.y);
      sand=foot*(.19+.32*marks.r);
      oxide=.16*foot*trails+.33*drip*trails*(1.-smoothstep(1.82,2.116,p.y));
      joint=.41*eave+.25*drip*sill;
      if(kind==2){
        roughnessFactor=.59+.05*marks.a;
        metalnessFactor=.045;
        base*=1.03+.28*trails;
        joint+=.1*(1.-smoothstep(.02,.056,abs(fract(p.x/.214)-.5)));
      }else if(kind==3)rub=.47;
      float lamp=length(vec3(p.x+2.323,p.y-2.744,abs(p.z)-1.059));
      totalEmissiveRadiance+=vec3(.193,.014,.002)*crewLight*(1.-smoothstep(.085,.41,lamp));
    }else if(region==PF_BOGIE){
      float journal=length(vec2(abs(p.x)-.456,p.y-.426));
      float axle=1.-smoothstep(.058,.185,journal+.035*grain);
      float wiped=smoothstep(.99,1.072,abs(p.z));
      oil=.12+axle*(.39+.5*marks.g)+.36*trails*(1.-smoothstep(.19,.48,p.y));
      sand=.35*(1.-smoothstep(.3,.69,p.y))*marks.b;
      oxide=.23*trails*(1.-wiped);
      joint=.41*(1.-smoothstep(.018,.052,abs(journal-.115)));
      rub=wiped*.43+.21*marks.a;
      occlusion=.67+.27*wiped;
      if(abs(p.x)<.16&&p.y<.58){rub=.37;oil*=.62;}
      if(kind==5){oil*=.23;rub=.73;}
    }else if(region==PF_GONDOLA){
      float stake=abs(fract(p.x/.922+.5)-.5)*.922;
      float crown=smoothstep(2.149,2.273,p.y);
      float foot=1.-smoothstep(.99,1.39,p.y);
      float rustLine=1.-smoothstep(.012,.038,abs(stake-.051));
      float bolt=length(vec2(stake,abs(fract((p.y-1.323)/.253+.5)-.5)*.253));
      joint=.4*rustLine+.27*foot;
      oxide=(.14+.52*foot+.32*rustLine)*trails;
      sand=foot*.47*marks.r;
      occlusion=1.-.46*foot;
      rub=crown*(.26+.35*marks.r);
      wear=crown*(.11+.39*smoothstep(.54,.82,cut.b+.23*mottling));
      if(abs(p.z)>1.227){rub=.61;wear=.37*marks.a;}
      if(kind==4){joint=0.;rub=.23;oxide*=.24;}
      else joint+=.31*(1.-smoothstep(.022,.08,bolt));
      if(p.y>2.34){wear=.12*trails;oxide=.14*marks.r;rub=.47;}
    }else if(region==PF_BUNKER){
      float top=smoothstep(2.81,2.98,p.y);
      float inner=1.-smoothstep(.92,1.068,abs(p.z));
      ash=smoothstep(2.53,2.77,p.y)*(.23+.27*marks.r+.34*inner);
      oxide=(.18+.28*marks.b)*trails;
      wear=top*smoothstep(.52,.86,cut.b+.17*mottling)*.45*smoothstep(.94,1.12,abs(p.z));
      if(p.x>1.31||p.x< -1.98){ash*=.19;rub=.39;}
      if(kind==3){rub=.44;oxide*=.36;}
    }else if(region==PF_DRIVER||region==PF_TRUCK||region==PF_PILOT_WHEEL){
      // The narrow, polished running track is distinct from the dirty flange and wheel face.
      float radius=region==PF_DRIVER?.756:.427;
      float d=length(p.xy),rim=radius-d;
      float path=1.-smoothstep(.037,.071,abs(abs(p.z)-.625));
      float tire=1.-smoothstep(.008,.022,abs(rim));
      float lathe=texture2D(millMap,vec2(.26*p.x,2.83*d)).a;
      float pin=1.-smoothstep(.132,.28,d);
      float seat=1.-smoothstep(.014,.065,abs(rim-.079));
      occlusion=region==PF_DRIVER?.83:.54;
      oil=pin*(.49+.59*marks.r)+.41*seat*(.4+cut.r);
      sand=(.17+.34*marks.r)*(1.-pin);
      rub=kind==4?max(path*tire,.62*(1.-smoothstep(.036,.082,rim))):.12*cut.r;
      oxide=seat*max(0.,grain+.24)+.16*trails;
      if(kind==4){base*=.86+.34*lathe;roughnessFactor+=.19*(lathe-.5);}
      joint=.54*seat;
      if(region!=PF_TRUCK){
        float z=abs(p.z);
        float outer=smoothstep(.691,.711,z);
        float flange=1.-smoothstep(.533,.575,z);
        float tread=tire*(1.-smoothstep(.024,.055,abs(z-.622+.006*mottling)));
        float cheek=1.-smoothstep(.008,.032,abs(rim-.026));
        float scratch=texture2D(millMap,vec2(.38*p.y,3.75*mix(z,d,outer))).a;
        occlusion=.71+.28*smoothstep(.645,.717,z);
        if(kind==4&&rim<.09){
          // Circumferential tool marks on the face turn across the shoulder.
          // The back of the flange stays dark except at the narrow gauge face.
          float gauge=flange*(1.-smoothstep(.001,.008,abs(z-.539)));
          rub=clamp(.13+.83*tread+.65*gauge+.69*outer*cheek+.14*(scratch-.5),0.,1.);
          oil=flange*(.5+.45*marks.r)+.22*seat;
          sand=(1.-tread)*(.073+.32*flange+.26*seat)*marks.r;
          oxide=.34*seat*trails+.15*flange;
          joint=seat*.41;
          roughnessFactor+=.26*(scratch-.5)-.063*tread;
          base*=.87+.39*scratch;
        }else if(kind==2){
          float edge=smoothstep(.701,.725,z);
          float root=1.-smoothstep(.016,.054,abs(rim-.165));
          ash=.18*root*(1.-edge)*marks.r;
          base*=.92+.21*edge+.12*cut.r;
          sand*=.61;
          joint+=.28*root*(1.-edge);
          roughnessFactor+=.095*(1.-edge);
        }else if(kind==4&&z>.768&&d>.45){
          base*=.49+.16*marks.r;
          rub=.37+.11*scratch;
          oil=.16+.13*marks.r;
          sand*=.42;
        }else if(kind==1&&rim>.084&&d>.35){
          // Recesses around the balance plugs collect a small film.
          rub=.27+.27*marks.b;
          oil=.17+.47*marks.r;
          joint=.21;
        }
        if(d<.13&&z>.79){oil*=.38;rub=.49+.27*lathe;}
      }
      if(region==PF_DRIVER&&kind==2){
        // The eccentric pin throws lubricant out along the two adjacent spokes.
        vec2 spoke=vec2(p.x+sign(p.z)*p.y,p.x-sign(p.z)*p.y)*.707107;
        float boss=1.-smoothstep(.081,.165,length(spoke-vec2(.348,0.))+.031*grain);
        float streak=abs(abs(spoke.y)-.111*spoke.x+.038*mottling);
        oil+=.63*boss+.56*(1.-smoothstep(.002,.034,streak))*smoothstep(.318,.452,spoke.x)*(1.-smoothstep(.563,.666,spoke.x));
        float lip=1.-smoothstep(.003,.024,abs(d-.658+.013*grain));
        wear=lip*smoothstep(.548,.765,marks.b+.21*mottling)*.52;
        if(spoke.x<-.26&&abs(p.z)>.74){
          wear+=.23*(1.-smoothstep(.741,.765,abs(p.z)))*marks.r;
          oil+=.095*cut.a;
        }
        sand*=1.-boss*.68;
      }
    }else if(region==PF_VALVE){
      // U follows each rod from pin to pin. V is distance off its centreline.
      float d=min(abs(p.x),abs(1.-p.x));
      float seat=1.-smoothstep(.047,.161+.067*mottling,d);
      float rim=1.-smoothstep(.012,.06,abs(length(vec2(d*.68,p.y))-.053));
      float wipe=texture2D(millMap,vec2(.41*p.x,5.2*p.y+abs(p.z))).a;
      float edge=smoothstep(.014,.031,abs(p.y))*(1.-seat);
      oil=.052+(.32+.37*marks.r)*seat+.31*rim;
      oxide=.13*marks.b+.2*seat*trails;
      joint=.37*seat+.19*rim;
      sand=.12*(1.-seat)*cut.r;
      if(kind==4){
        rub=.58+.3*edge+.36*(wipe-.5);
        base*=.78+.39*wipe;
        oil*=.37;oxide*=.25;joint*=.36;
        roughnessFactor+=.15*(wipe-.53);
      }else if(kind==3){oil*=.43;rub=.57;joint*=.46;}
      else{base*=.77+.28*wipe;rub=.22*edge;}
    }else{
      float end=region==PF_LINK?min(abs(p.x),abs(abs(p.x)-1.57)):region==PF_ARM?min(abs(p.x),abs(p.x-2.068)):abs(p.x);
      float bearing=1.-smoothstep(.064,.245+.14*mottling,length(vec2(end,p.y)));
      oil=.08+.71*bearing+.18*marks.r;
      if(kind==3)oil*=.51;
      rub=kind==4?.86-.39*bearing:.14*cut.r;
      base*=.91+.23*cut.a;
      joint=.28*bearing;
      if(kind==4){
        float draw=texture2D(millMap,vec2(.23*p.x,3.7*p.y)).a;
        roughnessFactor+=.098*(draw-.5);
        base*=.88+.32*draw;
        oil*=.56;rub=.95-.22*bearing;
      }
      if(region==PF_LINK){
        float r=length(vec2(end,p.y));
        float seal=1.-smoothstep(.004,.028,abs(r-.114+.007*grain));
        float streak=(1.-smoothstep(.004,.041,end+.014*grain))*smoothstep(.069,.16,p.y);
        float shoulder=1.-smoothstep(.006,.039,abs(end-.186));
        oil=.06+.63*seal+.56*streak+.33*shoulder*marks.r;
        joint=.39*seal+.32*shoulder;
        oxide=.26*trails*bearing;
        if(kind==3){
          base*=1.24;
          rub=.7+.17*grain;oil*=.51;
        }else if(kind==4){
          float wipe=1.-smoothstep(.003,.017,abs(r-.139));
          rub=.87-.42*bearing+.44*wipe;
          oil*=.6;
        }else if(end>.21){
          rub=.13+.32*cut.a;
          oil+=.15*(1.-smoothstep(.01,.029,abs(p.y)));
        }
      }
    }
    // The surfaces of brass and copper dull in recesses. Paint survives on sheltered faces.
    if(kind==3||kind==5){
      oxide+=.42*smoothstep(.48,.87,marks.r+.24*grain)+.09;
      ash*=.55;sand*=.46;oil*=.61;
      base*=1.12+.19*grain;
    }
    float film=clamp(oil,0.,1.);
    float polish=clamp(rub,0.,1.);
    float dirt=clamp(ash*(1.+.32*grain)+.53*sand,0.,.96)*(1.-polish);
    float rust=clamp(oxide*(1.+grain),0.,.92)*(1.-.65*polish);
    base*=1.+mottling*.32+grain*.13;
    base=mix(base,kind==5?vec3(.037,.068,.054):vec3(.114,.039,.012),rust*.8);
    base=mix(base,vec3(.16,.098,.045),sand*.47*(1.-polish));
    base=mix(base,vec3(.006,.006,.007),clamp(ash,0.,1.)*.88);
    base=mix(base,vec3(.014,.009,.006),film*.8);
    base=mix(base,vec3(.45,.39,.31),scaleTrace);
    base=mix(base,vec3(.31,.30,.28),wear);
    if(kind==4)base=mix(base,vec3(.79,.82,.84),polish*.68);
    roughnessFactor=clamp(roughnessFactor+.13*mottling+.12*grain+.3*rust+.48*dirt-.21*film-.13*polish,.18,.89);
    metalnessFactor=mix(metalnessFactor,kind==4?.91:metalnessFactor,polish);
    metalnessFactor*=max(.06,1.-.84*dirt-.68*rust-.62*film);
    metalnessFactor=mix(metalnessFactor,.68,wear);
    diffuseColor.rgb=base*(1.-joint*.73);
  }
`

// Use the same live sky, ground and fog colours as the outdoor lights. A soft skyline
// is seen in smooth metal, while direct sun, train lights and shadows remain physical.
const reflection=`
  if(kind!=0){
    vec3 refl=inverseTransformDirection(reflect(-geometryViewDir,normal),viewMatrix);
    float blur=material.roughness*material.roughness;
    float elev=refl.y+.016*mottling;
    float overcast=smoothstep(-.04-blur*.56,.09+blur*.7,elev);
    vec3 field=earthLight*vec3(.78,.49,.29)*(.43+.32*(1.+elev));
    vec3 blue=skyLight*mix(vec3(.79,1.,1.19),vec3(.31,.55,.91),smoothstep(.08,.86,elev));
    vec3 landscape=mix(field,blue,overcast);
    float horizon=(1.-smoothstep(.014,.095+.46*blur,abs(elev-.131)))*(1.-blur);
    landscape+=hazeLight*(.84*horizon+.12*overcast);
    landscape*=1.-(.64-.56*blur)*(1.-smoothstep(.024,.067+.34*blur,abs(elev+.047)));
    float grazing=pow(1.-clamp(dot(geometryViewDir,normal),0.,1.),5.);
    vec3 spec=mix(material.specularColor,vec3(1.),grazing*(1.-blur));
    float exposure=.38+.62*smoothstep(.044,.73,hazeLight.r);
    float reflectionStrength=(.46+.57*metalnessFactor+.18*oil)*(1.-.83*blur)*(1.-joint*.8)*occlusion*exposure;
    if(kind==8)reflectedLight.directSpecular*=.78-.73*crewLight;
    reflectedLight.indirectDiffuse*=mix(.54,1.,occlusion);
    reflectedLight.indirectSpecular+=spec*landscape*reflectionStrength;
  }
`
// Parcel hardware sees the same sky as the wagon. The timber, canvas and
// coal keep their own diffuse response, including beneath the iron hoops.
const parcels=`
  vec3 p=vPart;
  int region=int(vMill.w+.5),kind=int(vMill.z+.5);
  float roughnessFactor=vMill.x,metalnessFactor=vMill.y;
  float joint=0.,oil=0.,occlusion=1.;
  float lot=(vMill.w-float(region))*64.;
  vec2 uv=vec2(p.x+.31*p.z,p.y+.65*p.z)+vec2(.237,.531)*lot;
  vec4 marks=texture2D(millMap,uv*vec2(1.44,1.63));
  float mottling=marks.r-.5;
  float lint=texture2D(millMap,uv*vec2(2.1,1.92)).a;
  if(region==PF_GRAIN){
    float fringe=p.y+.023*sin(13.*p.x+6.*p.z+lot)+.004*mottling+.039*cos(2.*lot);
    float bands=1.-smoothstep(.007,.018,min(abs(fringe-2.344),abs(fringe-2.396)));
    float clean=smoothstep(1.42,2.68,p.y);
    roughnessFactor=.91;
    diffuseColor.rgb*=mix(vec3(1.),vec3(.53,.24,.16),bands)*(.68+.33*clean+.18*mottling+.21*(lint-.5));
  }else if(region==PF_COAL){
    diffuseColor.rgb*=.56+.51*smoothstep(2.2,2.67,p.y)+.35*mottling;
    roughnessFactor=.51+.18*mottling+.18*marks.a;
  }else{
    float z=abs(abs(p.z)-.474),h=(p.z>0.?2.798:2.653)-p.y;
    float strap=abs(abs(p.x)-.477);
    float ledge=1.-smoothstep(.006,.071,abs(h-.16));
    float contact=1.-smoothstep(.036,.096,strap);
    float drips=smoothstep(.48,.84,marks.g)*smoothstep(.09,.32,h);
    if(kind==0){
      float fibre=texture2D(millMap,uv*vec2(.36,2.96)).a;
      diffuseColor.rgb*=1.+.33*(fibre-.5)+.23*mottling-.3*contact-.24*ledge-.32*drips*contact;
    }else{
      float rim=smoothstep(.393,.439,z)*(1.-smoothstep(.02,.12,h));
      float grip=(1.-smoothstep(.05,.12,abs(p.x)))*smoothstep(.429,.473,z);
      float polish=max(max(grip,.65*rim),kind==4?.94:0.);
      float chip=smoothstep(.48,.86,marks.b)*rim;
      float rust=(.24*marks.r+.45*drips*mix(.18,1.,contact)+.19*ledge)*(1.-polish);
      joint=.46*ledge+.24*smoothstep(.32,.84,h);
      oil=.46*ledge*contact;
      occlusion=1.-.51*smoothstep(.37,.76,h);
      vec3 stain=kind==3||kind==5?vec3(.048,.098,.085):vec3(.137,.051,.016);
      vec3 base=mix(diffuseColor.rgb*(1.+.32*mottling),stain,rust);
      float abrasion=.55*chip+(kind==2?.09:.27)*polish;
      diffuseColor.rgb=mix(base,kind==3?vec3(.9,.61,.23):vec3(.53,.48,.41),abrasion)*(1.-joint*.74);
      roughnessFactor=clamp(roughnessFactor+.35*rust+.22*(lint-.5)-.14*polish,.21,.81);
      metalnessFactor=mix(metalnessFactor*(1.-.6*rust),.86,abrasion);
    }
  }
`
export const rollingStock=new T.MeshStandardMaterial({vertexColors:true})
export const cargoFinish=new T.MeshStandardMaterial({vertexColors:true})
rollingStock.onBeforeCompile=shader=>finish(shader,patina)
cargoFinish.onBeforeCompile=shader=>finish(shader,parcels)
let texture
export function weatherUniforms(){
  return {millMap:{value:texture??=finishMap()},skyLight:sky,earthLight:soil,hazeLight:haze,crewLight}
}
function finish(shader,surface){
  Object.assign(shader.uniforms,weatherUniforms())
  // Fractional part below .18 carries the lot seed. Rounding still gives the exact surface ID.
  const parcelID=surface===parcels?'\n#ifdef USE_INSTANCING_COLOR\nvMill.w+=(instanceColor.r-.872)*.8;\n#endif\n':'if(surface.w=='+zone.VALVE+'.)vPart.xy=uv;'
  shader.vertexShader='attribute vec4 surface; varying vec4 vMill; varying vec3 vPart;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvMill=surface; vPart=position;'+parcelID)
  shader.fragmentShader=defines+'uniform sampler2D millMap; uniform float crewLight; uniform vec3 skyLight,earthLight,hazeLight; varying vec4 vMill; varying vec3 vPart;\n'+shader.fragmentShader
    .replace('#include <roughnessmap_fragment>',surface)
    .replace('#include <metalnessmap_fragment>','')
    .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n'+reflection)
}
