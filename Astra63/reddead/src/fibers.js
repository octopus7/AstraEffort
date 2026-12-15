import * as T from 'three'
import {seeded,clamp,mix} from './land.js'

// Texture coordinates, derivatives and material masks live in bind space.
// One pair of tileable, mip-filtered lookups serves the entire cast.
let patterns
function texture(data,n){
  const t=new T.DataTexture(data,n,n)
  t.wrapS=t.wrapT=T.RepeatWrapping
  t.minFilter=T.LinearMipmapLinearFilter
  t.magFilter=T.LinearFilter
  t.generateMipmaps=true
  t.anisotropy=4
  t.needsUpdate=true
  return t
}
function swatches(){
  if(patterns)return patterns
  const n=512, random=seeded(1861)
  const fibre=new Uint8Array(n*n*4), grain=new Uint8Array(n*n*4)
  const nap=new Float32Array(n*n)
  // Slightly bowed, individually tapered guard hairs, and the fine undercoat.
  for(let j=0;j<21500;j++){
    const x=random()*n,y=random()*n,length=7+random()**2*62
    const curve=random()*2-1, tilt=(random()-.5)*.128, value=(random()-.5)*1.1
    for(let i=0;i<length;i++){
      const t=i/length,v=y+i*tilt+curve*t*(1-t)*5
      const f=v-Math.floor(v), u=(x+i)&511, h=value*(1-Math.abs(2*t-1)**3)
      nap[u+(Math.floor(v)&511)*n]+=h*(1-f)
      nap[u+(Math.floor(v+1)&511)*n]+=h*f
    }
  }
  const sizes=[4,8,16,32,64,128,256]
  const grids=sizes.map(k=>Float32Array.from({length:k*k},()=>random()-.5))
  const points=Float32Array.from({length:512},()=>random()*.84+.08)
  const byte=x=>clamp(x)*255
  const {sin,cos,floor}=Math
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const k=x+n*y, j=4*k
    let low=0,high=0
    for(let l=0;l<sizes.length;l++){
      const m=sizes[l],mask=m-1,a=grids[l],u=x*m/n,v=y*m/n
      const i=floor(u),h=floor(v),right=i+1&mask, top=h+1&mask
      const fx=u-i,fy=v-h,s=fx*fx*(3-2*fx),t=fy*fy*(3-2*fy)
      const f=mix(mix(a[i+h*m],a[right+h*m],s),mix(a[i+top*m],a[right+top*m],s),t)
      low+=f*(.83*.64**l)
      high+=f*(l<3?.06:l===3?.38:.52)
    }
    // Irregular cell borders describe leather cracks and larger dapples.
    const u=x/32,v=y/32
    let a=9,b=9
    for(let h=floor(v)-1;h<=floor(v)+1;h++)for(let i=floor(u)-1;i<=floor(u)+1;i++){
      const q=2*((h&15)*16+(i&15))
      const d=(u-i-points[q])**2+(v-h-points[q+1])**2
      if(d<a){b=a;a=d}else if(d<b)b=d
    }
    const border=Math.sqrt(b)-Math.sqrt(a)
    const noise=random()-.5
    grain[j]=byte(.5+low)
    grain[j+1]=byte(.5+high*.73+noise*.083)
    grain[j+2]=byte(Math.sqrt(a))
    grain[j+3]=byte(border*2.35)
    const warp=cos(1.570796*x+.38*low), weft=cos(1.570796*y+.38*high)
    const twill=sin(.392699*(x+y)+low*.4)
    fibre[j]=byte(.5+.47*nap[k]+.1*noise)
    fibre[j+1]=byte(.5+noise*.84+high*.23)
    fibre[j+2]=byte(.47+.26*(twill>0?warp:weft)+.19*twill+.094*high+noise*.21)
    fibre[j+3]=byte(.39+.22*high+.36*noise+.21*clamp(border*7)-.38*clamp(1-border*18))
  }
  patterns={fibres:{value:texture(fibre,n)},marble:{value:texture(grain,n)}}
  return patterns
}

const vertex=/* glsl */`
  varying vec3 vRest,vAxes,vComb;
  varying vec2 vRegion;
`
const shared=/* glsl */`
  uniform sampler2D fibres, marble;
  uniform float rainOnCoat;
  uniform float stubble;
  float maskAt(float slot,float key){return 1.-step(.45,abs(slot-key));}
  float seam(float d,float halfWidth){
    float aa=max(.0001,fwidth(d)*.61);
    return (1.-smoothstep(max(0.,halfWidth-aa),halfWidth+aa,abs(d)))*min(1.,halfWidth/aa);
  }
  vec4 projectCloth(sampler2D field,vec3 p,vec3 w){
    return texture2D(field,p.zy)*w.x+texture2D(field,p.xz)*w.y+texture2D(field,p.xy)*w.z;
  }
  // Convert a relief height in metres into a view-space gradient. The
  // derivatives include the animated deformations and camera projection.
  vec3 emboss(vec3 n,vec3 p,float height){
    vec3 dx=dFdx(p), dy=dFdy(p);
    vec3 r1=cross(dy,n),r2=cross(n,dx);
    float det=dot(dx,r1);
    vec3 slope=(r1*dFdx(height)+r2*dFdy(height))*sign(det)/max(1.e-10,abs(det));
    return normalize(n-slope*inversesqrt(1.+dot(slope,slope)*3.));
  }
`
const base=/* glsl */`
  #include <color_fragment>
  vec3 p=vRest;
  vec3 planes=vAxes*vAxes;
  planes*=planes;
  planes/=max(.0001,dot(planes,vec3(1.)));
  float slot=floor(vRegion.x+.5);
  float ao=vRegion.y;
  float wetness=rainOnCoat;
  float scalePx=length(fwidth(p));
  float fine=1.-smoothstep(.003,.011,scalePx);
  vec4 m=projectCloth(marble,p*1.72,planes);
  vec4 d=projectCloth(marble,2.98*p+.36,planes);
  vec4 f=projectCloth(fibres,p*3.8,planes);
  float pores=f.a-.5;
  float speck=f.g-.5;
  float thread=f.b-.5;
  float rough=.66, metallic=0., sheen=0., strand=0., skin=0., relief=0., spec=1.;
  vec3 albedo=diffuseColor.rgb;
`

const rider=/* glsl */`
  float brass=maskAt(slot,6.);
  float kerchief=maskAt(slot,4.);
  float leather=maskAt(slot,10.);
  float felt=maskAt(slot,1.);
  float sleeve=maskAt(slot,12.);
  float cape=maskAt(slot,11.);
  float oil=maskAt(slot,2.)+maskAt(slot,5.)+sleeve+cape;
  float twill=maskAt(slot,3.);
  float woven=oil+twill+kerchief+felt;
  skin=maskAt(slot,8.);
  float eye=maskAt(slot,9.);
  float hair=maskAt(slot,7.);
  float dust=(1.-smoothstep(.19,.85,p.y+.18*m.r))*smoothstep(.38,.83,d.r);
  // Directional folds follow the body instead of the screen. Bunched cloth
  // below the shoulder and at the elbow breaks up the smooth sleeve.
  float side=abs(p.x);
  float tension=exp(-pow(abs(p.y-1.115)*7.7,2.));
  float dart=(side-.04)*14.+p.y*3.+m.r*.42;
  float pleat=sin(6.283*dart+2.6*sin(p.y*14.))*.38;
  float wrinkle=sin(p.y*126.+p.z*33.+side*24.+m.r*4.+sin(13.*side)*4.);
  float narrow=sin(p.y*202.-p.z*35.-side*51.+d.r*2.+sin(p.y*41.));
  float fold=mix(pleat,wrinkle*.59+.26*narrow,.16+.73*tension);
  fold*=.56+.52*d.r;
  fold=mix(fold,wrinkle*.25+narrow*.32+.2*pleat,cape*.85+kerchief);
  float seams=seam(side-.044-.038*abs(p.y-1.08),.0019)*maskAt(slot,2.)*smoothstep(.07,.108,p.z);
  float armSeam=seam(p.z-.021-.015*sin(p.y*9.),.0024)*sleeve;
  float shoulderRadius=length(vec2((p.x-sign(p.x)*.181)*.94,p.z));
  float capDistance=p.y-1.354-.013*sin(21.*side+11.*p.z)-.18*shoulderRadius;
  float capSeam=seam(capDistance,.0026)*sleeve;
  float whip=seam(capDistance-.0042,.00122)*sleeve*(.53+.46*sin(594.*(p.x+p.z)));
  float buttons=sin(p.y*670.)*.5+.5;
  float binding=seam(p.y-.895,.0021)*sleeve+seam(p.y-.907,.0013)*sleeve;
  float yokeDist=p.y-1.337+.069*pow(abs(p.z-.005)/.15,3.);
  float stitch=seam(yokeDist-.015,.00175)*cape*(.6+.4*sin(538.*p.x));
  float piping=seam(yokeDist-.021,.0011)*cape;
  float rimDist=length(vec2(p.x,(p.z+.018)/1.13));
  float brim=felt*(seam(rimDist-.187,.0018)+seam(rimDist-.181,.0012));
  float fade=clamp(.4+.5*m.r+.18*d.g+.14*fold,0.,1.);
  float bleached=smoothstep(.47,.88,d.r*.7+m.r*.3);
  float rain=wetness*clamp(.65+.4*vAxes.y+.48*m.r+.19*d.g,0.,1.);
  vec3 cloth=albedo*(.69+.39*fade+.19*(m.g-.5)+.39*(d.r-.5)+(.56-.36*felt)*thread+.23*speck);
  cloth*=1.+(.21+.09*sleeve)*fold-(seams+armSeam+capSeam)*.31;
  cloth=mix(cloth,vec3(.49,.301,.137),.13*oil*bleached);
  cloth*=1.-.34*rain;
  cloth+=vec3(.29,.17,.068)*(piping*.68+stitch+whip*.6+brim*.32+binding*.56+buttons*.6*(armSeam+seams));
  // Tiny cream calico diamonds printed into the red foulard.
  vec2 silk=vec2(p.x+.44*p.z,p.y-.43*p.z)/.034;
  vec2 repeatPrint=abs(fract(silk)-.5);
  float flower=seam((repeatPrint.x+repeatPrint.y-.18)*.034,.0014);
  float printInk=flower+.55*seam(length(repeatPrint)*.034,.0015);
  cloth=mix(cloth,vec3(.73,.49,.23)*(.77+.28*m.r),min(1.,kerchief*printInk*.83));
  albedo=mix(albedo,cloth,woven);
  // Burnished satchel flap. Hand stitching, abrasion along raised edges,
  // scoring on the shoulder strap and pebbled grain on darker hides.
  vec2 pouch=abs(p.xy-vec2(.081,1.085));
  float nearFlap=step(.188,p.z)*step(.942,p.y)*step(p.y,1.15)*step(pouch.x,.15);
  float edge=max(pouch.x-.133,pouch.y-.047);
  float holes=seam(edge,.0017)*(.62+.38*sin(592.*(p.x+p.y)));
  float belt=seam(abs(p.x+.168-.820*(1.416-p.y))-.019,.0018)*step(1.14,p.y)*step(.074,abs(p.z));
  vec3 hide=albedo*(.86+.34*(m.g-.5)+.34*(d.r-.5)+.44*pores+.13*speck);
  hide+=vec3(.124,.061,.027)*smoothstep(.55,.87,d.r)*(.16+.68*m.g);
  hide+=vec3(.35,.19,.083)*(nearFlap*holes+(.52+.23*sin(702.*p.y))*belt);
  albedo=mix(albedo,hide*(1.-rain*.22),leather);
  albedo=mix(albedo,vec3(.235,.132,.063),dust*.33*(1.-rain));
  // Rest-space perfusion over the cheeks, nasal tip and ears. Cheekbone
  // freckles and jaw stubble fade out well before their texels alias.
  vec2 cheeks=(vec2(side,p.y)-vec2(.039,1.568))/vec2(.026,.017);
  vec2 nose=vec2(p.x,p.y-1.557)/vec2(.014,.011);
  float face=smoothstep(.049,.087,-p.z);
  float blush=face*(.79*exp(-dot(cheeks,cheeks))+.75*exp(-dot(nose,nose)))+.37*smoothstep(.069,.082,side);
  vec4 pores2=texture2D(marble,p.xy*8.+.42);
  float freckles=(1.-smoothstep(.049,.146,pores2.b))*smoothstep(.36,.67,pores2.g)*fine*blush;
  float shadowLine=1.531+.037*smoothstep(.021,.072,side)+.008*(pores2.r-.5);
  float beard=(1.-smoothstep(shadowLine-.016,shadowLine+.006,p.y))+
      .49*exp(-pow(abs(p.y-1.538+.2*side)*132.,2.));
  vec3 flesh=albedo*vec3(.94,.963,.99)*(1.+.126*speck+.083*(pores2.g-.5)-.31*freckles);
  flesh*=1.+vec3(.081,-.147,-.129)*blush;
  flesh*=1.-stubble*vec3(.345,.249,.189)*clamp(beard,0.,1.)*smoothstep(.019,.078,-p.z)*(.77+1.08*speck);
  albedo=mix(albedo,flesh,skin);
  vec2 roots=vec2(p.y-.42*side+.21*p.z,side+.83*p.y+.35*p.z);
  float tress=texture2D(fibres,roots*vec2(1.68,4.36)).r-.5;
  albedo*=1.+hair*(.24*speck+.41*(d.g-.5)+1.05*tress);
  albedo*=1.-brass*.37*smoothstep(.4,.68,m.g);
  // Only waxed and tanned finishes collect a sharp film of water.
  rough=.88*felt+.82*twill+.8*kerchief+.777*oil+.639*leather+.343*brass+.623*skin+.208*eye+.49*hair;
  rough+=.094*(.52-d.g)+.049*speck-rain*(.162*oil+.144*leather+.065*(felt+twill+skin+hair));
  metallic=.86*brass;
  spec=1.-.62*woven-.59*skin-.41*leather+rain*.127;
  sheen=.6*felt+.35*(oil+twill)+.55*kerchief+.17*leather;
  strand=hair*.66;
  relief=woven*((.00043-.00031*felt)*thread+.00024*speck+.00096*(m.g-.5)+.00053*stitch+.00028*binding);
  relief+=(oil+.51*twill+.32*kerchief)*.00227*fold+.00072*whip-.00096*capSeam;
  relief+=leather*(.00037*pores+.00081*(d.g-.5)+.00042*nearFlap*holes);
  relief+=skin*.00012*speck+brass*.00016*pores+hair*(.000085*speck+.00042*tress);
  // Water beads on the hydrophobic finish. Wool and cotton absorb the rain.
  // The field follows the bind pose so points of water stay on the cloth.
  if(wetness>.025){
    float above=smoothstep(-.48,.76,vAxes.y);
    float exposed=(.23+.77*above)*(.56+.44*ao)*wetness;
    vec4 droplet=projectCloth(marble,vec3(p.x*5.8,p.y*4.7,p.z*5.8)+.56,planes);
    float radius=.061+.178*smoothstep(.17,.81,droplet.r);
    float cap=1.-smoothstep(.031,radius+.031,droplet.b);
    float wax=oil+.87*leather+.64*brass;
    float bead=cap*exposed*wax*fine*smoothstep(.25,.74,droplet.g);
    float film=exposed*wax*smoothstep(.27,.91,.39*m.r+.33*d.r+.27*m.g+.21*above);
    rough=mix(rough,.302-.13*bead,clamp(.86*film+bead,0.,1.));
    spec+=.62*film+.59*bead;
    albedo*=1.-.26*film-.3*bead;
    relief+=.00192*bead;
  }
`

const horse=/* glsl */`
  float hide=maskAt(slot,0.);
  float fur=maskAt(slot,1.);
  float mane=maskAt(slot,2.);
  float tail=maskAt(slot,3.);
  float brass=maskAt(slot,4.);
  float lid=maskAt(slot,5.);
  float eye=maskAt(slot,9.);
  float hoof=maskAt(slot,6.);
  float wool=maskAt(slot,7.);
  float muzzle=maskAt(slot,8.);
  float plume=mane+tail;
  // Comb the body along the ribs, fan out at the whorl on the flank and
  // turn the nap down over the croup and forelegs.
  float hip=smoothstep(.21,.78,p.z);
  float neck=1.-smoothstep(-1.26,-.68,p.z);
  float leg=1.-smoothstep(.66,1.22,p.y);
  float turn=max(max(leg,neck*.82),hip*.82);
  float ripple=.0037*(d.g-.5)+.006*(m.r-.5);
  vec2 side=vec2(p.z,p.y+.066*sin(6.4*p.z+4.*p.y)+.018*cos(12.*p.x));
  vec2 sideB=vec2(p.y,p.z+.076*sin(5.7*p.y+3.*p.z));
  vec2 rear=vec2(p.y,p.x*(1.+.23*sin(7.*p.y-3.*p.z))-.024*sin(p.y*6.3+2.*p.z));
  vec2 top=vec2(p.z,p.x+.059*sin(p.z*5.2+1.83*p.x)+.012*cos(p.y*16.));
  vec2 scaleNap=mix(vec2(2.29,3.58),vec2(.82,4.4),plume);
  // Lower frequency strokes remain resolved at the normal riding distance.
  vec2 waves=vec2(0.,ripple);
  float napS=mix(texture2D(fibres,scaleNap*(side+waves)).r,
                 texture2D(fibres,scaleNap*(sideB+waves)).r,max(turn,plume));
  float napX=texture2D(fibres,(top+waves)*scaleNap).r;
  float napY=texture2D(fibres,(rear+waves)*scaleNap).r;
  float nap=dot(planes,vec3(napS,napX,napY))-.5;
  // Hair fans out from above the eyes and lies along the bridge of the
  // nose. Use a separate, finer pattern to break up the long flank streaks.
  vec2 skull=vec2(p.y+.028*sin(p.z*15.+p.y*3.),p.z-.67*p.y+.052*sin(9.*p.y));
  float cheek=smoothstep(1.01,1.31,-p.z)*smoothstep(1.35,1.58,p.y);
  float headNap=texture2D(fibres,(skull+waves*.47)*vec2(3.56,5.2)).r;
  float frontal=texture2D(fibres,vec2(p.y*3.27,p.x*(4.76+.71*sin(p.y*19.)))).r;
  nap=mix(nap,mix(headNap,frontal,planes.z)-.5,cheek*fur*.84);
  float clumps=dot(planes,vec3(
    texture2D(fibres,(mix(side,sideB,turn)+waves)*vec2(1.05,1.55)).r,
    texture2D(fibres,(top+waves)*vec2(1.,1.6)).r,
    texture2D(fibres,(rear+waves)*vec2(.77,1.5)).r))-.5;
  // Dapple rings break into roaning flecks at the edges. Soften the
  // central blaze, darken the dock and keep the stockings clean.
  vec3 fleece=p+.024*(m.rgb-.5)+.009*(d.rgb-.5);
  vec4 bloom=projectCloth(marble,fleece*.697,planes);
  float fleck=texture2D(marble,(rear+waves)*1.39).g;
  float islands=1.-smoothstep(.08,.49,bloom.b+.29*(m.g-.5)+.16*nap+.21*(d.g-.5));
  float cloud=smoothstep(.31,.7,bloom.r*.62+.38*d.r);
  float roan=(.31+.69*cloud)*smoothstep(.68,1.14,p.y)*(1.-neck);
  float dock=exp(-abs(p.x)*15.)*smoothstep(.82,.98,p.z);
  float pad=(1.-smoothstep(.43,.62,abs(p.z)))*smoothstep(.73,1.23,p.y);
  float bloomShade=.87+(.55*islands-.16)*roan+.17*(bloom.g-.5)+.13*(fleck-.5);
  bloomShade*=1.-.34*dock-.29*pad-.13*smoothstep(1.44,1.63,p.y)*hip;
  vec3 coat=albedo*bloomShade;
  coat=mix(coat,coat*vec3(.64,.68,.76),smoothstep(.19,.71,1.-bloom.r)*roan);
  // The blaze is part of the grey coat, with individual hairs running
  // across its irregular boundary. The skin can deform without a raised seam.
  float center=.0043*sin(28.*p.y)+.0035*sin(47.*p.y+1.);
  float stripe=.011+.017*exp(-pow(abs(p.y-1.89)*17.,2.))+.01*exp(-pow(abs(p.y-1.544)*21.,2.));
  float blaze=(1.-smoothstep(stripe*.51,stripe*1.23,abs(p.x-center)+.012*nap+.011*(d.g-.5)));
  blaze*=smoothstep(1.523,1.567,p.y)*(1.-smoothstep(1.91,1.975,p.y))*smoothstep(1.307,1.345,-p.z);
  coat=mix(coat,vec3(.789,.728,.641)*(.84+.22*m.g),blaze);
  float orbit=length(vec2((p.y-1.876-.2*(p.z+1.302))/.031,(p.z+1.302)/.046));
  float socket=(1.-smoothstep(.65,1.64,orbit+.139*nap))*smoothstep(.066,.12,abs(p.x));
  coat*=1.-.69*socket;
  // A little brown-pink skin shows through the lower lip and nostril rim.
  // Velvet at the muzzle, a curved lip line and the shadow in the flared
  // nostril all live on the same surface as the face.
  float velvet=(1.-smoothstep(1.522,1.646,p.y+.024*(d.g-.51)+.006*nap))*smoothstep(1.26,1.376,-p.z);
  float noseA=.571*(abs(p.x)-.072)+.821*(p.z+1.507);
  float noseB=p.y-1.504+.244*noseA;
  float nostril=length(vec2(noseA/(.038+.007*smoothstep(-.021,.02,noseB)),
                          noseB/(.018+.006*smoothstep(-.017,.026,-noseA))));
  float outer=smoothstep(.019,.046,.821*abs(p.x)-.571*(p.z+1.48));
  float opening=(1.-smoothstep(.68,.936,nostril+.062*pores))*outer;
  float lip=seam(p.y-1.453-.16*(p.z+1.495),.0029)*smoothstep(1.422,1.514,-p.z);
  vec3 muzzleTint=mix(vec3(.044,.035,.031),vec3(.167,.129,.105),.46*m.g+.27*d.r+.2*pores);
  muzzleTint*=1.-.43*(1.-smoothstep(.85,1.17,nostril))*outer-.77*lip;
  muzzleTint+=vec3(.046,.018,.012)*seam(1.-nostril,.179)*outer;
  muzzleTint+=vec3(.042,.017,.009)*(1.-smoothstep(1.42,1.456,p.y))*d.r;
  muzzleTint=mix(muzzleTint,vec3(.008,.004,.003),opening);
  coat=mix(coat,muzzleTint,velvet);
  float wetLocks=wetness*smoothstep(.35,.75,.52*clumps+.46*m.g+.46*d.r+.2*nap);
  coat*=1.+.91*nap+.42*clumps+.21*speck-.128*wetLocks;
  float rain=wetness*clamp(.73+.24*vAxes.y+.63*(m.r-.3)+.23*clumps,.12,1.);
  coat*=1.-.27*rain;
  coat=mix(coat,vec3(.12,.064,.031),.53*(1.-smoothstep(.09,.37,p.y+.08*(d.g-.5)))*(.53+.47*wetness));
  albedo=mix(albedo,coat,fur);
  albedo*=1.+plume*(1.18*nap+.4*clumps-.25*rain);
  albedo*=1.+hide*(.71*pores+.27*(d.g-.5)+.48*(m.r-.5)-.22*rain);
  albedo+=vec3(.101,.043,.019)*smoothstep(.55,.79,m.g)*d.r*hide;
  albedo*=1.+wool*(.73*thread+.27*speck+.46*(m.g-.5)-.28*rain);
  albedo*=1.-brass*.39*smoothstep(.39,.69,d.g);
  albedo*=1.+muzzle*(.94*nap+.64*speck+.28*(d.r-.5));
  float tip=smoothstep(2.079,2.164,p.y);
  albedo*=1.-tip*(.68+.23*nap)*(fur+muzzle);
  metallic=brass*.84;
  float muscle=.5+.5*sin(19.*p.y+8.*p.z+2.7*sin(9.*p.z));
  rough=fur*(.565+.063*muscle-.18*rain+.049*velvet)+plume*(.437-.111*rain)+
    (.548-.204*rain)*hide+brass*.32+lid*.471+eye*.14+(.48-.18*rain)*hoof+
    (.85-.17*rain)*wool+.371*muzzle;
  rough-=.099*nap+.115*(m.g-.5)+.041*wetLocks*(fur+plume);
  strand=fur*(.7+.38*clumps)*(1.-velvet)+plume*1.46;
  spec=1.-(.48+.49*opening)*fur-.69*plume-.58*wool-.21*hide-.52*lid;
  sheen=.63*fur+.34*plume+.54*wool+.13*hide;
  relief=fur*(.00053*nap+(.00042+.00033*wetLocks)*clumps+.00029*(m.g-.5)+.0016*muscle);
  relief+=plume*(.00082*nap+.00068*clumps);
  relief+=wool*(.00066*thread+.00047*(d.g-.5))+muzzle*.00059*nap;
  relief+=hide*(.00107*pores+.00072*(d.g-.5))+brass*.00019*pores;
  vec2 iris=vec2((p.z+1.304)*36.,(p.y-1.876-.141*(p.z+1.304))*48.);
  float irisR=length(iris);
  float pupil=1.-smoothstep(.82,1.06,length(iris*vec2(1.33,2.64)));
  float limbus=1.-smoothstep(.75,1.,irisR);
  float theta=atan(iris.y,iris.x);
  float radial=.67+.13*sin(theta*48.+irisR*3.+m.g)+.09*cos(theta*73.-irisR*7.)+.17*speck;
  vec3 amber=vec3(.113,.044,.013)*radial*(1.-pupil)*limbus*(.84-.51*iris.y);
  albedo=mix(albedo,vec3(.006,.003,.0019)+amber,eye);
  rough=mix(rough,.143,eye);
  rough=mix(rough,.306,lid);
  spec+=.19*lid;
`
const finish=/* glsl */`
  // Directional sheen, and a narrower shifted reflection following the
  // skinned hair tangent. Both use the actual visibility of the sun.
  vec3 eyeDir=normalize(vViewPosition);
  float facing=clamp(dot(normal,eyeDir),0.,1.);
  vec3 lightDir=directLight.direction;
  float nDotL=dot(normal,lightDir);
  float towards=max(0.,dot(-eyeDir,lightDir));
  float grazing=pow(1.-facing,3.);
  vec3 fibreTint=sqrt(max(vec3(.004),albedo));
  float fuzz=sheen*(1.-.58*wetness)*grazing;
  outgoingLight+=fibreTint*fuzz*ao*(vec3(.176,.202,.26)+
      directLight.color*(.47+.76*towards)*smoothstep(-.55,.22,nDotL));
  vec3 groom=vComb-normal*dot(normal,vComb);
  vec3 tangent=groom*inversesqrt(max(1.e-5,dot(groom,groom)));
  vec3 halfVec=normalize(lightDir+eyeDir);
  float axial=dot(tangent,halfVec)+.081+.06*(m.g-.5);
  float lobe=exp(-axial*axial*mix(33.,71.,wetness));
  float soft=exp(-abs(axial-.159)*7.);
  float catchLight=(.05*lobe+.042*soft)*(.35+.65*max(0.,nDotL));
  outgoingLight+=ao*strand*catchLight*(.53+.84*fibreTint)*directLight.color*
     smoothstep(-.18,.41,nDotL)*(.62+.38*wetness);
  // Thin skin admits a warm, wrapped light contribution around the terminator.
  outgoingLight+=skin*albedo*vec3(.145,.047,.024)*directLight.color*
     smoothstep(-.58,-.02,nDotL)*(1.-smoothstep(-.01,.61,nDotL));
  // Reflection of the bright half of the sky on the convex eye.
  vec3 vista=reflect(-eyeDir,normal)*mat3(viewMatrix);
  outgoingLight+=eye*vec3(.039,.055,.066)*smoothstep(.15,.49,vista.y)*
    (.55+.38*smoothstep(.01,.83,abs(vista.x)))*(.87-.39*wetness);
  #include <opaque_fragment>
`

export function dress(material,isHorse,male=false){
  const mat=material.clone()
  mat.side=isHorse?T.FrontSide:T.DoubleSide
  mat.shadowSide=T.DoubleSide
  mat.forceSinglePass=true
  const rainOnCoat=mat.userData.rainOnCoat={value:0}
  const blink=mat.userData.blink={value:0}
  const atlas=swatches()
  mat.customProgramCacheKey=()=>isHorse?'groomed mare':'courier cloth'
  mat.onBeforeCompile=s=>{
    Object.assign(s.uniforms,atlas,{rainOnCoat,stubble:{value:Number(male)},blink})
    const comb=isHorse?`
      vRegion=vec2(floor(uv.x*16.+.0001),uv.y);
      float mane=step(1.5,vRegion.x)*step(vRegion.x,3.5);
      float hang=max(mane,max(smoothstep(.12,.78,position.z),1.-smoothstep(.62,1.33,position.y)));
      hang=max(hang,1.-smoothstep(-1.21,-.66,position.z));
      vec3 hairDir=mix(vec3(.062,-.28,1.),vec3(.07,-1.,.23),hang);
    `:`
      vRegion=vec2(floor(uv.y*16.),fract(uv.y*16.)/.875);
      float swept=smoothstep(1.565,1.608,position.y)*smoothstep(.02,.061,abs(position.x));
      vec3 hairDir=mix(vec3(.015,-1.,.12),vec3(.08*sign(position.x),-.37,1.),swept);
    `
    s.vertexShader='uniform float blink;\n'+vertex+s.vertexShader.replace('#include <skinnormal_vertex>',`
      #include <skinnormal_vertex>
      vRest=position;
      vAxes=normal;
      ${comb}
      vComb=normalMatrix*mat3(skinMatrix)*hairDir;
    `)
    if(!isHorse)s.vertexShader=s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float around=1.-smoothstep(.013,.021,abs(abs(position.x)-.031));
      float lids=1.-smoothstep(.006,.014,abs(position.y-1.596));
      float amount=blink*around*lids*smoothstep(.074,.091,-position.z);
      transformed.y=mix(position.y,1.5943,amount);
      if(vRegion.x==9.)transformed.z+=.007*amount;
    `)
    s.fragmentShader=vertex+shared+s.fragmentShader
      .replace('#include <color_fragment>',base+(isHorse?horse:rider)+`
        diffuseColor.rgb=clamp(albedo,vec3(.001),vec3(1.));
      `)
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(rough,.108,.97);')
      .replace('#include <metalnessmap_fragment>','float metalnessFactor=metallic;')
      .replace('#include <normal_fragment_maps>','normal=emboss(normal,-vViewPosition,relief*(.45+.55*fine));')
      .replace('#include <lights_physical_fragment>',`
        #include <lights_physical_fragment>
        material.specularColor*=spec;
      `)
      .replace('#include <lights_fragment_end>',`
        #include <lights_fragment_end>
        float occlusion=mix(.31,1.,ao);
        reflectedLight.indirectDiffuse*=occlusion;
        reflectedLight.indirectSpecular*=occlusion;
        reflectedLight.directDiffuse*=.71+.29*ao;
      `)
      .replace('#include <opaque_fragment>',finish)
  }
  return mat
}
