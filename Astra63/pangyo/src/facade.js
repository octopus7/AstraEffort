import * as T from 'three'
import {canvas} from './kit.js'
import {shadowGLSL} from './lighting.js'

// A single 1k atlas for all interiors. The upper half is a wall with a depth cue,
// the lower half is a separate, transparent plane for desks and lobby furniture.
// Intensity is kept neutral so each suite has its own colour temperature.
function officeAtlas(){
 let seed=917
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const texture=canvas(1024,1024,c=>{
  const rect=(b,x,y,w,h)=>{
   c.fillStyle=typeof b==='string'?b:'rgb('+[b,b,b].join(',')+')'
   c.fillRect(x,y,w,h)
  }
  const light=(x,y,w,h,b)=>{
   const grad=c.createRadialGradient(0,0,0,0,0,1)
   grad.addColorStop(0,'rgba(255,247,213,'+b+')');grad.addColorStop(1,'rgba(255,237,195,0)')
   c.save();c.translate(x,y);c.scale(w,h);c.fillStyle=grad;c.fillRect(-1,-1,2,2);c.restore()
  }
  const plant=(x,y,scale)=>{
   c.save();c.translate(x,y);c.scale(scale,scale)
   for(let k=0;k<36;k++){
    const a=(random()-.5)*2.5,l=42+83*random(),z=3+random()*8
    c.save();c.translate(0,-61-random()*24);c.rotate(a)
    c.fillStyle=k%3===0?'#14262a':'#253637'
    c.beginPath();c.moveTo(0,32);c.quadraticCurveTo(-z,-l*.42,-1,-l)
    c.quadraticCurveTo(z*1.8,-l*.72,0,32);c.fill();c.restore()
   }
   rect(54,-19,-62,38,62);rect(96,-22,-68,44,8)
   c.restore()
  }
  for(let i=0;i<4;i++){
   c.save();c.translate(i%2*512,Math.floor(i/2)*256)
   c.beginPath();c.rect(0,0,512,256);c.clip()
   const lobby=i===3
   rect(lobby?'#b6a087':126,0,0,512,256)
   for(let x=0;x<512;x+=64){
    const wood=i===2||lobby
    if(wood)for(let j=0;j<64;j+=5)rect(88+random()*40,x+j,0,3,239)
    rect(79,x,0,1.5,242)
   }
   for(let x=56;x<510;x+=134)light(x,4,99,209,.62)
   if(!lobby){
    const off=i===1?324:48
    rect(28,off,29,113,208)
    rect('#7a858c',off+5,34,103,184);rect(37,off+15,104,58,114)
    rect(84,off+11,53,96,4);rect(212,off+7,39,91,5)
    rect(42,off+57,34,3,185);rect(188,off+64,125,2,38)
    const shelf=i===1?40:315
    rect(41,shelf,44,153,188)
    for(let y=77;y<=211;y+=32){
     for(let x=shelf+4;x<shelf+143;){
      const w=4+random()*13,h=10+18*random()
      rect(63+random()*112,x,y-h,w,h);rect(189,x,y-7,w,1.2);x+=w+1+random()*4
     }
     rect(97,shelf,y,153,3)
    }
    rect(25,214,77,69,89);rect('#b5c1c1',218,81,61,81)
    rect(i===0?'#618f9e':'#74695b',222,98,53,36)
   }else{
    rect(49,152,47,204,42)
    c.font='600 22px Arial';c.textAlign='center';c.fillStyle='#fff6d5'
    c.fillText('L O B B Y     •     1 F',254,76)
    for(const x of [17,381]){
     rect(48,x,24,114,213);rect(129,x+6,30,101,205);rect(40,x+55,30,2,205)
     rect('#efd496',x+91,99,7,45);rect(225,x+40,21,34,5)
    }
   }
   rect(21,0,236,512,20);rect(156,0,238,512,3);rect(75,0,0,512,12)
   c.restore()
   c.save();c.translate(i%2*512,512+Math.floor(i/2)*256)
   c.beginPath();c.rect(0,0,512,256);c.clip()
   if(lobby){
    rect('#534d47',126,167,280,89);rect('#9a9183',197,153,154,38)
    rect('#e3c799',125,168,281,3);rect('#bea689',126,234,280,4)
    rect(28,218,127,56,33)
    plant(66,261,.96);plant(444,262,.8)
   }else{
    const left=42+random()*49
    rect(45,left,173,320,10);rect(192,left,171,320,2)
    for(const x of [left+13,left+294])rect(46,x,181,6,75)
    for(let x=left+25;x<left+261;x+=116){
     const h=32+random()*13
     rect(19,x+32,140,7,33);rect(24,x,159-h,67,h)
     if(random()>.45){
      rect('#5688aa',x+2,161-h,63,h-4);rect('#91c7dc',x+4,164-h,32,6)
      for(let y=174-h;y<154;y+=4)rect('#9db4be',x+6,y,19+33*random(),1.2)
     }
     const chair=x+26+random()*57
     rect(27,chair-5,190,8,66);rect(30,chair-32,196,64,12)
     rect(19,chair-26,141,52,55);rect(40,chair-24,145,48,43)
    }
    if(i!==0)plant(442,260,.68+i*.08)
    if(i===0)for(let x=388;x<510;x+=36){
     rect(78,x,56,34,200);rect(137,x,56,34,43);rect(29,x+21,120,4,29)
    }
   }
   c.restore()
  }
 })
 texture.colorSpace=T.NoColorSpace
 return texture
}

// A single distant streetscape supplies blurred, view-dependent reflections
// outside the station probe. The edge buildings wrap horizontally.
function cityStrip(){
 let seed=221
 const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const texture=canvas(2048,512,(c,w,h)=>{
  const rect=(colour,x,y,w,h)=>{c.fillStyle=colour;c.fillRect(x,y,w,h)}
  const glow=(x,y,r,col)=>{
   const g=c.createRadialGradient(x,y,0,x,y,r)
   g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00')
   rect(g,x-r,y-r,r*2,r*2)
  }
  const warm=['#ffd79f','#bedaed','#def7ff','#ffa65e']
  function tower(x,w,y,level,fog){
   rect('#172737',x,y,w,h-y);rect('#1c3648',x,y,w,level*.54)
   rect('#728698',x,y,w,1.8)
   if(y>26&&rnd()>.46)rect('#243f51',x+w*.24,y-17,w*.37,17)
   const sx=level*.47
   for(let b=y+level*.53;b<h;b+=level){
    const on=rnd()>.33,colour=warm[Math.floor(rnd()*4)]
    for(let a=x+2;a<x+w-sx+1;a+=sx){
     const lit=on&&rnd()>.39
     rect(lit?'#644e3e':'#254155',a,b,sx-1.4,level*.78)
     if(lit){
      c.globalAlpha=.22+rnd()*.59
      rect(colour,a,b,sx-1,level*.71)
      c.globalAlpha=1
      rect(colour,a+1,b+1.5,sx*.74,level*.12)
      if(rnd()>.35)rect('#273b4bd6',a+1,b+level*.44,sx*.36,level*.32)
     }else{
      rect('#33526a',a,b,sx-1,level*.14)
     }
    }
    rect('#0f1d28',x,b+level*.8,w,1.7)
    rect('#8a9fa288',x,b+level*.74,w,1)
   }
   rect('#14283b55',x,y,w*.2,h-y)
   rect(fog,x,y,w,h-y)
  }
  for(let x=0;x<w;){
   const span=110+rnd()*140
   tower(x,span,120+156*rnd(),17,'#44668195');x+=span+17
  }
  for(let x=0;x<w;){
   const span=165+rnd()*196
   tower(x,span,60+124*rnd(),29,'#2336453c');x+=span+20+81*rnd()
  }
  rect('#122331',0,467,w,45)
  for(let x=0;x<w;x+=81){
   const col=warm[Math.floor(rnd()*4)]
   c.globalAlpha=Math.sin(x*.043)>.27?.12:.68
   rect(col,x,456,79,6);rect('#3b4c55',x,467,75,44)
   for(let a=x;a<x+74;a+=13){
    rect(col,a+1,469,10,28)
    rect('#13222bea',a,479+11*rnd(),12,35)
   }
  }
  c.globalAlpha=1
  for(let x=30;x<w;x+=37+rnd()*79){
   const y=438-rnd()*14
   rect('#0e1a1e',x,y,3,92)
   for(let j=0;j<20;j++){
    c.fillStyle=rnd()>.7?'#162b28d0':'#0c1d26ee'
    c.beginPath();c.arc(x+42*rnd()-21,y+46*rnd()-28,3+12*rnd(),0,7);c.fill()
   }
  }
  for(let x=41;x<w;x+=178){
   rect('#152d37',x,422,2,93);rect('#ffdd9c',x-5,422,15,4)
   glow(x,426,39,'#ffac53ee');glow(x,424,13,'#fffbd3ff')
   if(x%5!==0&&Math.cos(x*.11)>.05){
    glow(x+22,502,19,'#ff3d09cc');rect('#ffcbc1',x+18,501,8,2)
   }
  }
 })
 texture.wrapS=T.RepeatWrapping
 return texture
}

// A tiled normal field combines vertical run-off and isolated droplets. No
// global RNG consumption, so toggling materials cannot change prop placement.
function wetGlass(){
 let seed=2081
 const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const size=256,index=(x,y)=>(y&255)*size+(x&255)
 const values=new Float32Array(size*size)
 for(let i=0;i<3500;i++){
  const x=rnd()*size,y=rnd()*size
  const w=.4+rnd()**3*1.45,h=i<84?30+70*rnd():w*(1.+rnd()*.6)
  for(let v=Math.floor(y-h);v<y+h;v++)for(let u=Math.floor(x-w);u<x+w;u++){
   const f=1.-((u-x)/w)**2-((v-y)/h)**2
   if(f>0)values[index(u,v)]+=f*(h>20?.27:.87)
  }
 }
 const pixels=new Uint8ClampedArray(size*size*4)
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const i=index(x,y)*4
  pixels[i]=127+90*(values[index(x-1,y)]-values[index(x+1,y)])
  pixels[i+1]=127+90*(values[index(x,y-1)]-values[index(x,y+1)])
  pixels[i+2]=values[index(x,y)]*180
  pixels[i+3]=255
 }
 const texture=new T.DataTexture(new Uint8Array(pixels.buffer),size,size,T.RGBAFormat)
 texture.wrapS=texture.wrapT=T.RepeatWrapping
 texture.generateMipmaps=true;texture.minFilter=T.LinearMipmapLinearFilter;texture.magFilter=T.LinearFilter
 texture.needsUpdate=true
 return texture
}

// Distances in the shader are metres. RGB values are linear, with headroom for
// ceiling lights. A reflected city probe is optional and stays null on capture.
export function facadeMaterial(fog,lights){
 return new T.ShaderMaterial({
  shadowSide:T.DoubleSide,
  uniforms:{
   cityReflection:{value:null},offices:{value:officeAtlas()},
   distant:{value:cityStrip()},droplets:{value:wetGlass()},
   haze:{value:fog.color},density:{value:fog.density},
   casterDepth:{value:null},lightVP:{value:new T.Matrix4()},shadowStep:{value:0},
   keyDir:{value:new T.Vector3(-1,.32,.126).normalize()},
   flash:{value:new T.Vector4(0,0,0,0)},beacon:{value:new T.Vector4(0,0,0,0)},...lights
  },
  vertexShader:`
   attribute vec4 wall;
   attribute vec3 front;
   varying vec3 p;
   varying vec2 metres;
   flat varying vec3 n;
   flat varying vec4 params;
   flat varying float entrance;
   void main(){
    p=position;metres=wall.xy;n=normal;
    params=vec4(wall.zw,front.xy);entrance=front.z;
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
   }`,
  fragmentShader:shadowGLSL+`
   varying vec3 p;
   varying vec2 metres;
   flat varying vec3 n;
   flat varying vec4 params;
   flat varying float entrance;
   uniform samplerCube cityReflection;
   uniform sampler2D offices,distant,droplets;
   uniform vec3 haze;
   uniform vec4 flash,beacon;
   uniform float density;
   float hash(vec2 x){
    vec3 q=fract(vec3(x.xyx)*vec3(.1031,.1030,.0973));
    q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
   }
   // Analytic pixel coverage for projected frames thinner than one pixel.
   float line(float d,float radius,float pixel){
    return clamp((radius-d)/pixel+.5,0.,1.)-clamp((-radius-d)/pixel+.5,0.,1.);
   }
   float ramp(float d,float pixel){return clamp(d/pixel+.5,0.,1.);}
   float repeatDist(float x){return abs(fract(x+.5)-.5);}
   vec4 atlas(vec2 uv,float index,float front,float lod){
    vec2 offset=vec2(mod(index,2.),3.-floor(index*.5)-front*2.);
    vec2 margin=vec2(.006,.012);
    return textureLod(offices,(offset+mix(margin,1.-margin,uv))*vec2(.5,.25),lod);
   }

   // The glass is lit by the same sun as its metal trim. Skip shadow reads
   // in economy mode and during the first (unbound) cubemap render.
   float sunlight(float d){
    float facing=max(0.,dot(n,keyDir));
    if(facing<.02 || d>72. || shadowStep<=0. || shadowStep>.0008 || textureSize(casterDepth,0).x<2)
     return facing;
    vec3 q=(lightVP*vec4(p+n*.061,1.)).xyz;
    float coverage=shadowCoverage(q)*(1.-smoothstep(42.,72.,d));
    if(coverage<=0.)return facing;
    vec2 a=shadowStep*vec2(.72,.37),b=vec2(-a.y,a.x);
    vec4 depths=vec4(sunDepth(q.xy+a),sunDepth(q.xy-a),sunDepth(q.xy+b),sunDepth(q.xy-b));
    vec4 occult=vec4(1.)-smoothstep(vec4(q.z-.00041),vec4(q.z-.00013),depths);
    return facing*(1.-.78*coverage*dot(occult,vec4(.25)));
   }

   // Closest approach of the reflected ray to an emitter. Its apparent
   // radius increases with roughness as the ray travels across the square.
   float glint(vec3 r,vec3 source){
    vec3 delta=source-p;
    float z=dot(delta,r);
    if(z<=0. || dot(delta,n)<=0.)return 0.;
    vec3 sep=delta-r*z;
    float d2=dot(delta,delta);
    float core=exp2(-dot(sep,sep)/(.018+.00051*d2));
    return (.33*core+.057/(1.+d2))/(1.+.017*d2);
   }

   // Trace the transmitted ray through a virtual suite, then a shallower
   // furniture layer. This keeps perspective continuous across adjacent panes.
   vec3 office(vec3 ray,vec2 uv,vec3 size,float seed,float lobby,vec3 tint,float lod,vec2 footprint){
    vec3 dir=ray/size;
    dir.xy=mix(dir.xy,vec2(1.e-6),lessThan(abs(dir.xy),vec2(1.e-6)));
    vec3 hit=(step(vec3(0.),dir)-vec3(uv,0.))/dir;
    float travel=min(min(hit.x,hit.y),hit.z);
    vec3 q=vec3(uv,0.)+travel*dir;
    float corner=clamp(min(min(q.x,1.-q.x),1.-q.z)*9.,0.,1.);
    vec3 room;
    if(hit.y==travel){
     if(dir.y>0.){
      vec2 fixture=seed<.33?vec2(2.,3.):vec2(3.,4.);
      vec2 grid=q.xz*fixture;
      vec2 centre=abs(fract(grid)-.5);
      float falloff=1.-smoothstep(.07,.55,length(centre*vec2(.81,1.35)));
      float pixel=footprint.x*(footprint.y+travel);
      vec2 projected=pixel*fixture/size.xz*sqrt(1.+ray.xz*ray.xz/max(ray.y*ray.y,.00001));
      projected=max(projected,vec2(.001));
      vec2 intensity=vec2(line(centre.x,.30,projected.x),line(centre.y,.044,projected.y));
      intensity=mix(intensity,vec2(.60,.088),smoothstep(.51,1.,projected));
      float fluorescent=intensity.x*intensity.y;
      float seam=line(min(.5-centre.x,.5-centre.y),.009,max(projected.x,projected.y));
      room=tint*((.116+.14*falloff)*(1.-.28*seam)*(.48+.52*corner)+2.62*fluorescent);
     }else{
      room=tint*(.083+.074*corner);
     }
    }else{
     vec2 wall=hit.z==travel?q.xy:vec2(q.z,q.y);
     float back=hit.z==travel?lobby:0.;
     vec3 image=atlas(wall,mix(floor(seed*3.),3.,back),0.,lod).rgb;
     room=tint*image*(.28+.20*q.y);
     room*=hit.z==travel?1.:.61;
    }
    float desk=.22/dir.z;
    if(desk<travel){
     vec2 decor=uv+desk*dir.xy;
     decor.y*=max(1.,size.y/(3.2+lobby*.71));
     vec4 image=atlas(min(decor,vec2(1.)),mix(floor(fract(seed*14.)*3.),3.,lobby),1.,lod);
     room=mix(room,image.rgb*tint*.28,image.a*(1.-step(1.,decor.y)));
    }
    return room;
   }
   // The city cubemap is reprojected to the opposite side of the plaza.
   // Outside the capture volume a distant row of towers provides a stable LOD.
   vec3 environment(vec3 r,vec3 axis,float dotNV,float seed,float d){
    vec3 sampleP=p+r*min(49./max(.1,dotNV),132.);
    float tx=dot(sampleP,axis)+seed*229.;
    float sunset=max(dot(r,normalize(vec3(-1.,.1,.13))),0.);
    vec3 blue=mix(vec3(.30,.44,.56),vec3(.049,.11,.22),smoothstep(.0,.95,r.y));
    blue+=vec3(1.63,.57,.20)*pow(sunset,13.);
    vec2 pos=vec2(tx*.0039,abs(sampleP.y)*.015625);
    vec4 row=textureLod(distant,pos,clamp(log2(1.+d*.029/dotNV),.68,5.));
    vec3 result=mix(blue,row.rgb*(sampleP.y<0.?.34:.94),row.a);
    float plaza=1.-smoothstep(95.,146.,length((p.xz+vec2(32.,0.))*vec2(.78,1.92)));
    if(plaza>.01){
     vec3 sampleDir=sampleP-vec3(-32.,11.,0.);
     vec3 view=textureLod(cityReflection,sampleDir,1.35).rgb;
     float valid=smoothstep(0.,.025,dot(view,vec3(1.)));
     result=mix(result,view,.68*valid*plaza);
    }
    return result;
   }

   void main(){
    float seed=params.x,height=params.y,span=params.w;
    int kind=int(params.z+.5);
    bool apt=kind==11;
    bool vertical=kind==1;
    bool curtain=kind==5||kind==6||kind==7||kind==9||kind>=12;
    bool bands=kind==4||kind==3||kind==8;
    vec3 V=p-cameraPosition;
    float d=length(V);
    vec3 ray=V/d;
    float nv=max(.002,-dot(ray,n));
    float angle=max(length(dFdx(ray)),length(dFdy(ray)));
    vec3 tangent=vec3(n.z,0.,-n.x);
    float lobby=1.-step(5.52,p.y);
    // The entry bay is centred on the canopy, independent of pane grouping.
    float local=metres.x-entrance;
    float vestibule=lobby*step(abs(local),4.);
    float width=apt?3.1:vertical?1.30:kind==6?1.54:kind==7?2.:kind==9?1.4:1.79;
    float pitch=span/max(1.,floor(span/mix(width,2.15,lobby)+.5));
    pitch=mix(pitch,8./3.,vestibule);
    float floors=max(1.,floor((height-6.83)/(apt?3.04:3.92)+.5));
    float pitchY=max(.25,(height-6.83)/floors);
    vec2 uv=vec2(mix(metres.x,local+4.,vestibule)/pitch,mix((p.y-5.52)/pitchY+1.,p.y/5.52,lobby));
    vec2 f=fract(uv),cell=floor(uv);
    vec2 aa=max(fwidth(metres)/vec2(pitch,mix(pitchY,5.52,lobby)),vec2(.0002));
    vec2 side=min(f,1.-f);
    float bay=mix(apt?1.:kind==6?6.:4.,5.-2.*vestibule,lobby);
    float row=hash(vec2(cell.y,seed*190.));
    float roll=hash(vec2(floor(cell.x/bay)+seed*514.,cell.y));
    float pane=hash(cell+seed*531.);
    float occupied=max(vestibule,step((kind==14?.775:curtain?.602:.5)-.23*lobby,.62*roll+.38*row));
    float warm=step(.37,hash(vec2(row,seed+floor(cell.x/(bay*3.)))));
    vec3 tint=mix(vec3(.57,.81,1.),vec3(1.,.60,.278),warm);
    tint=mix(tint,vec3(1.,.705,.413),vestibule);
    vec3 metal=mix(vec3(.042,.070,.087),vec3(.18,.213,.229),seed);
    if(kind==5||kind==6||kind==8)metal=vec3(.15,.183,.195);
    if(kind==3||kind==4)metal=vec3(.118,.11,.106);
    float slab=apt?.19:bands?.14:.088;
    slab=mix(slab,.034,lobby);
    float y=clamp((f.y-slab)/(.929-slab),0.,1.);
    float lod=clamp(log2(max(1.,max(aa.x*.5,aa.y)*190.)),0.,3.);
    // The skyline keeps a filtered ceiling strip as the room parallax fades.
    float stripY=line(abs(f.y-.68),.043,aa.y);
    float stripX=line(abs(f.x-.5),.302,aa.x);
    float proxy=.116+.11*roll+.65*stripX*stripY+.054*f.y;
    vec3 inside=tint*occupied*proxy*(.77+.39*pane);
    if(occupied>0.&&d<154.){
     vec3 size=vec3(bay*pitch,mix(pitchY,5.52,lobby)*(.929-slab),mix(5.7,8.8,lobby));
     vec3 refracted=vec3(dot(ray,tangent),ray.y,nv);
     float reception=max(vestibule,lobby*step(.86,roll));
     vec3 parallax=office(refracted,vec2(fract(uv.x/bay),y),size,roll,reception,tint,lod,vec2(angle,d));
     inside=mix(parallax,inside,smoothstep(82.,154.,d));
    }
    float blindY=.18+.63*hash(vec2(roll,floor(cell.x/2.)));
    float blind=ramp(f.y-blindY,aa.y)*step(.48,hash(vec2(roll,row)))*(1.-lobby);
    float slats=cos(f.y*165.)*(1.-smoothstep(.009,.026,aa.y));
    inside=mix(inside,tint*(.105+.069*pane+.038*slats)*occupied,blind);
    inside*=mix(.78+.38*roll,1.36,vestibule);
    vec3 r=reflect(ray,n);
    vec3 rain=texture2D(droplets,metres*.485+seed).rgb;
    vec2 warp=(f-.5)*(.016-.014*abs(2.*f-1.));
    warp+=(rain.xy-vec2(.498))*.055*(1.-smoothstep(12.,55.,d));
    r=normalize(r+tangent*(warp.x+.016*(pane-.5))+vec3(0.,warp.y+.009*(roll-.5),0.));
    vec3 reflection=environment(r,tangent,nv,seed,d);
    float fresnel=.255+.582*pow(1.-nv,3.23);
    float solar=sunlight(d);
    float rim=pow(max(0.,dot(r,keyDir)),10.);
    vec3 sunRim=vec3(1.,.60,.27)*rim*smoothstep(-5.,31.,p.y);
    metal*=vec3(.71,.80,.93)+vec3(.76,.46,.19)*solar;
    metal+=sunRim*.116;
    vec3 glass=mix(vec3(.006,.015,.024),vec3(.011,.027,.037),seed);
    if(kind==8||kind==3)glass+=vec3(.019,.009,.002);
    glass+=reflection*fresnel*vec3(.75,.92,1.)*(.81+.28*pane);
    glass+=inside*(1.-fresnel);
    if(curtain&&lobby<.5){
     vec3 tint=kind==7||kind==6?vec3(.33,.87,.86):vec3(.35,.69,1.);
     if(kind==13)tint=vec3(.22,.39,.54);
     glass=glass*vec3(.76,.86,.86)+tint*(.025+.031*pane+.22*reflection);
    }
    if(vestibule>.5){
     float frost=line(abs(p.y-1.29),.071,aa.y*5.52);
     float dots=line(repeatDist(local*2.),.108,aa.x*5.33);
     glass=mix(glass,vec3(.32,.42,.46),frost*(.29+.4*dots));
    }
    glass+=sunRim*.041+vec3(.029,.015,.006)*solar;
    if(flash.w>0.&&d<13.)
     glass+=vec3(.12,.84,1.39)*flash.w*glint(r,flash.xyz)*(1.-smoothstep(8.,13.,d));
    if(beacon.w>0.&&d<54.)
     glass+=vec3(.13,.008,.003)*beacon.w*glint(r,beacon.xyz)*(1.-smoothstep(36.,54.,d));
    glass+=vec3(.041,.069,.091)*(rain.b*.26+max(0.,rain.y-.50));
    glass*=1.-.28*line(side.x,.057,aa.x)-.28*line(side.y,.121,aa.y);
    glass*=1.-.21*line(abs(f.y-.899),.055,aa.y);
    vec3 panel=metal*(.43+.22*pane+.22*nv);
    if(apt)panel=vec3(.26,.274,.277);
    float aperture=ramp(f.y-slab,aa.y)*ramp(.929-f.y,aa.y);
    aperture*=ramp(side.x-(apt?.137:.0),aa.x);
    vec3 col=mix(panel,glass,aperture);
    float frame=line(side.x,.021,aa.x);
    float seal=line(side.y,.015,aa.y);
    col=mix(col,vec3(.012,.022,.031),max(frame,seal));
    col+=(metal*.78+sunRim*.48)*line(abs(side.x-.022),.008,aa.x);
    col+=metal*line(abs(f.y-slab),.009,aa.y)*.64;
    if(kind==6&&lobby<.5)col+=metal*line(abs(f.y-.3),.009,aa.y);
    if(vertical)col=mix(col,metal*(.51+.75*nv),line(side.x,.051,aa.x));
    if(bands)col=mix(col,metal*(.56+.5*nv),line(side.y,.056,aa.y));
    float roof=height-p.y;
    if(roof<1.35)col=metal*(.49+.18*line(repeatDist(metres.x/1.6),.02,aa.x));
    if(kind==10&&lobby<.5&&roof>1.25){
     float joint=line(side.x,.008,aa.x)+line(side.y,.016,aa.y);
     col=mix(vec3(.252,.284,.283),vec3(.046,.061,.083),clamp(joint,0.,1.));
     col*=.87+.13*pane;
    }
    if(kind==14&&p.y>7.1){
     vec3 reflected=glass*vec3(.79,1.01,1.14)+reflection*vec3(.19,.254,.35);
     float joint=max(frame,line(repeatDist(f.y*2.),.021,2.*aa.y));
     col=mix(reflected,vec3(.034,.058,.082),joint*.89);
    }
    if(kind!=11&&!curtain){
     vec3 led=kind==1?vec3(.46,1.04,1.65):kind==8?vec3(2.26,.47,.058):vec3(1.85,.89,.265);
     float px=aa.y*mix(pitchY,5.52,lobby);
     float roofBand=abs(roof-1.31);
     float accent=vertical||bands?1.:.33;
     col+=led*accent*(line(roofBand,.062,px)+.077*exp2(-9.*roofBand));
     if(kind==4){
      float join=repeatDist((p.y-5.34)/pitchY*.2)*pitchY*5.;
      col+=led*line(join,.04,px)*.56;
     }
     float entry=abs(p.y-5.18);
     float val=(kind>=1&&kind<=4&&abs(p.z)<29.)?.24:.74;
     col+=vec3(1.68,.78,.27)*(.14*exp2(-3.1*entry)+line(entry,.053,px)*val);
    }
    col*=.60+.40*smoothstep(0.,.82,p.y);
    float extinction=exp(-density*d*density*d);
    gl_FragColor=vec4(mix(haze,col,extinction),1.);
    #include <colorspace_fragment>
   }`
 })
}
