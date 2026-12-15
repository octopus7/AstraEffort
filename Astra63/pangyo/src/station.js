import * as T from 'three'
import {canvas} from './kit.js'
import {shelters,pillars} from './streets.js'

const tau=Math.PI*2, charcoal=0x222e36, bronze=0x776450, aluminium=0x94a2a5, rubber=0x131e25

// A small tile of droplet normals and long rivulets, shared by all outward-facing glass.
let rainFilm
function wetGlass(){
 if(rainFilm)return rainFilm
 const size=512,bytes=new Uint8Array(size*size*4)
 for(let i=0;i<bytes.length;i+=4){bytes[i]=128;bytes[i+1]=128}
 let state=3107
 const random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
 for(let i=0;i<5200;i++){
  const x=random()*size,y=random()*size,radius=.52+Math.pow(random(),4)*2.45
  const len=i<95?random()*77:0
  for(let h=Math.floor(-radius*1.14);h<=len+radius;h++){
   const dx=x+(len>0?Math.sin(h*.13)*1.14:0)
   const w=h<=0?radius:radius*(.21+.79*Math.exp(-.15*h))
   for(let k=Math.floor(dx-w);k<=dx+w;k++){
    const u=(k-dx)/w,v=(len?Math.min(h,0):h)/radius
    const d=u*u+v*v
    if(d>=1.)continue
    const offset=4*((Math.floor(y+h)&511)*size+(k&511))
    bytes[offset]=128+u*115
    bytes[offset+1]=128+v*115
    bytes[offset+2]=114+140*Math.sqrt(1.-d)
    bytes[offset+3]=h<1&&v<-.24&&u<.16?225:0
   }
  }
 }
 const tex=new T.DataTexture(bytes,size,size)
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter
 tex.generateMipmaps=true;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.needsUpdate=true
 rainFilm=tex
 return tex
}

// Each group of static surfaces is rendered in one call, including the shop interiors.
// The fixed world-space normals also work for the mirrored camera below the pavement.
function surfaces(scene,shader,uniforms={},transparent=false){
 const pos=[],normal=[],coord=[],id=[],indices=[]
 const material=new T.ShaderMaterial({
  uniforms:{
   cityReflection:{value:null},rain:{value:wetGlass()},haze:{value:scene.fog.color},density:{value:scene.fog.density},...uniforms
  },transparent,depthWrite:!transparent,side:T.DoubleSide,forceSinglePass:true,
  vertexShader:`
   attribute float kind;
   varying vec3 p,n;
   varying vec2 st;
   varying float tag;
   void main(){
    p=position;n=normal;st=uv;tag=kind;
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
   }`,
  fragmentShader:common+shader
 })
 function quad(a,b,c,d,na,nb,u,v,s,t,kind=0){
  const k=id.length
  pos.push(...a,...b,...c,...d)
  normal.push(...na,...nb,...nb,...na)
  coord.push(u,v,s,v,s,t,u,t)
  id.push(kind,kind,kind,kind)
  indices.push(k,k+1,k+2,k+2,k+3,k)
 }
 function plane(x,y,z,w,h,rot,kind=0,u=0,v=0,s=1,t=1){
  const nx=Math.sin(rot),nz=Math.cos(rot),N=[nx,0,nz]
  const a=x-w*.5*nz,b=x+w*.5*nz,c=z+w*.5*nx,d=z-w*.5*nx
  quad([a,y-h*.5,c],[b,y-h*.5,d],[b,y+h*.5,d],[a,y+h*.5,c],N,N,u,v,s,t,kind)
 }
 function finish(name){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('normal',new T.Float32BufferAttribute(normal,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(coord,2))
  geo.setAttribute('kind',new T.Float32BufferAttribute(id,1))
  geo.setIndex(indices)
  const mesh=new T.Mesh(geo,material);mesh.name=name;scene.add(mesh)
 }
 return {quad,plane,finish}
}

const common=`
varying vec3 p,n;
varying vec2 st;
varying float tag;
uniform samplerCube cityReflection;
uniform sampler2D rain;
uniform vec3 haze;
uniform float density;
float sat(float x){return clamp(x,0.,1.);}
float line(float x,float radius,float aa){
 return 1.-smoothstep(radius-aa,radius+aa,abs(x));
}
float seam(float x){return abs(fract(x+.5)-.5);}
float hash(vec2 p){
 vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);
}
vec3 atmosphere(vec3 col){
 vec3 d=(cameraPosition-p)*density;
 return mix(haze,col,exp(-dot(d,d)));
}
vec3 skyline(vec3 r){
 vec3 env=textureCube(cityReflection,r).rgb;
 // The small fallback gradient keeps the tint when a reflection probe is disabled.
 return min(env,vec3(5.))+.035*vec3(.42,.67,.92)*smoothstep(-.32,.42,r.y);
}
vec3 tint(vec3 N,vec3 ray,vec2 surface,out float fresnel){
 float grain=hash(floor(surface+vec2(.00001,.003)));
 float nearPane=1.-smoothstep(1.5,10.,distance(cameraPosition,p));
 vec4 bead=texture2D(rain,surface*vec2(.79,.63))*nearPane;
 vec2 tilt=(bead.rg-.502*nearPane)*.13;
 float warp=.004*sin(surface.y*6.4+grain*6.)+.003*cos(surface.x*6.8);
 vec3 tangent=vec3(N.z,0.,-N.x);
 N=normalize(N+(warp+tilt.x)*tangent+vec3(0.,.004*(grain-.5)+tilt.y,0.));
 fresnel=pow(1.-sat(abs(dot(N,ray))),4.);
 return skyline(reflect(ray,N))*(.85+.3*grain+.49*bead.b)+vec3(.35,.41,.43)*bead.a;
}
`

// A single atlas makes all wayfinding, shop fascias, blade signs and route diagrams one batch.
const vendors=[
 ['한빛약국','#08534d','#76ffc5',1],['아침제과','#633b2d','#ffbb6e',2],['COFFEE  27','#302622','#f8c47c',2],
 ['봄날서점','#253236','#efae5b',0],['STUDIO 03','#262d39','#91cbec',3],['마음분식','#702d27','#ffd591',2],
 ['24  편의점','#074452','#85eacd',1],['오후식당','#3a3532','#efc783',2],['FRAME','#162631','#d3dbdb',3],
 ['서울안경','#1b414b','#9ad8ed',3],['한길문구','#664239','#efc17e',0],['우리은행','#144064','#83dcff',3]
]
function signs(scene){
 const atlas=canvas(2048,1536,c=>{
  const rect=(col,...args)=>{c.fillStyle=col;c.fillRect(...args)}
  const dot=(col,x,y,r)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
  function slot(i,h,y,paint){
   c.save();c.translate(i%2*1024,y+Math.floor(i/2)*h)
   c.beginPath();c.rect(0,0,1024,h);c.clip()
   paint();c.restore()
  }
  vendors.forEach(([name,bg,accent,theme],i)=>slot(i,144,0,()=>{
   rect(bg,0,0,1024,144)
   rect('#0b0f1777',0,0,1024,144)
   rect(accent,44,132,936,2)
   const g=c.createLinearGradient(0,0,0,144)
   g.addColorStop(0,'#0008');g.addColorStop(.3,'#fff1');g.addColorStop(.92,'#fff0');g.addColorStop(1,'#0009')
   rect(g,0,0,1024,144)
   c.font='bold 81px "Noto Sans KR","Malgun Gothic",sans-serif';c.textAlign='center'
   const cx=463-Math.min(665,c.measureText(name).width)*.5
   c.fillStyle='#000a';c.fillText(name,551,107,665)
   c.shadowColor=accent;c.shadowBlur=9;c.fillStyle=theme%2?'#effafa':'#ffefcf'
   c.fillText(name,551,103,665)
   c.shadowBlur=0
   if(theme===0){
    for(const side of [-1,1]){
     c.fillStyle=accent;c.beginPath();c.moveTo(cx,48);c.lineTo(cx+side*31,38)
     c.lineTo(cx+side*31,89);c.lineTo(cx,99);c.fill()
    }
    rect(bg,cx-2,42,4,60)
   }else if(i===6){
    dot(accent,cx,71,33);dot(bg,cx,71,27)
    rect(accent,cx-3,51,6,23);rect(accent,cx-3,68,19,6)
   }else if(theme===1){
    rect(accent,cx-13,40,26,63);rect(accent,cx-31,59,63,25)
   }else if(theme===2){
    dot(accent,cx,67,29);rect(bg,cx-32,67,65,38);rect(accent,cx-32,78,64,6)
    rect(accent,cx-20,91,40,4)
   }else{
    c.translate(cx,70);c.rotate(Math.PI*.25)
    rect(accent,-26,-26,52,52);rect(bg,-20,-20,40,40)
    rect(accent,-9,-9,18,18)
   }
  }))
  for(let i=0;i<4;i++)slot(i,224,864,()=>{
   rect('#0c1c27',0,0,1024,224)
   dot('#cd1d38',110,108,78);rect('#fff',69,54,82,86)
   rect('#c8213c',77,71,66,38);rect('#fff',81,139,10,11);rect('#fff',129,139,10,11)
   for(const x of [84,136])dot('#ce2238',x,124,6)
   c.font='900 110px "Noto Sans KR","Malgun Gothic",sans-serif'
   c.fillStyle='#eff6ef';c.fillText('판교역',218,128)
   c.font='bold 41px Arial';c.fillText('Pangyo Station',222,185)
   c.font='bold 35px "Malgun Gothic"'
   dot('#f23b52',611,84,15);dot('#5885f0',611,147,15)
   c.fillStyle='#d9e3e4';c.fillText('신분당선',644,96);c.fillText('경강선',644,159)
   rect('#ffc552',834,25,157,162)
   c.fillStyle='#182025';c.font='bold 122px Arial';c.textAlign='center';c.fillText(i+1,912,150)
   rect('#d4203b',0,206,1024,13);rect('#728dd8',0,219,1024,5)
  })
  slot(0,224,1312,()=>{
   rect('#12232c',0,0,1024,224)
   c.font='bold 131px "Malgun Gothic"';c.fillStyle='#ffc44c';c.fillText('↓',66,154)
   c.fillStyle='#fcf9eb';c.fillText('타는 곳',233,154,399)
   c.font='bold 72px Arial';c.fillText('Tracks',714,143)
   rect('#cd2941',0,212,1024,12)
  })
  slot(1,224,1312,()=>{
   rect('#c5d5d6',0,0,1024,224);rect('#71868c',12,111,1000,2)
   for(const row of [0,1]){
    const y=58+row*106,col=row?'#2365b9':'#b72846'
    dot(col,97,y,37)
    rect('#ffffff',79,y-25,36,41);rect(col,83,y-17,28,17)
    rect('#ffffff',84,y+16,6,6);rect('#ffffff',104,y+16,6,6)
    c.fillStyle='#17313c';c.font='bold 52px "Malgun Gothic"'
    c.fillText(row?'경강선':'신분당선',183,y+18)
    c.font='bold 37px Arial';c.fillText(row?'Gyeonggang Line':'Sinbundang Line',441,y+14)
    c.font='900 69px "Malgun Gothic"';c.fillText('↓',880,y+24)
    rect(col,0,y-53,16,102)
   }
  })
 })
 const all=surfaces(scene,`
  uniform sampler2D display;
  void main(){
   vec3 ink=texture2D(display,st).rgb;
   vec3 r=reflect(normalize(p-cameraPosition),n);
   vec3 col=ink*tag+skyline(r)*.025;
   gl_FragColor=vec4(atmosphere(col),1.);
   #include <colorspace_fragment>
  }`,{display:{value:atlas}})
 function face(slot,x,y,z,w,h,rot,light=1.34){
  const k=slot<12?slot:slot<16?slot-12:slot-16
  const rows=slot<12?144:224,u=1024*(k%2),v=(slot<12?0:slot<16?864:1312)+rows*Math.floor(k/2)
  all.plane(x,y,z,w,h,rot,light,(u+4)/2048,1-(v+rows-4)/1536,(u+1020)/2048,1-(v+4)/1536)
 }
 return {atlas,face,finish:()=>all.finish('Pangyo • wayfinding')}
}

// Back walls are seen through a box-projected room. The counters and pendant lamps
// are at different depths, so they move against the shelving at walking pace.
function shelves(){
 let seed=86327
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 return canvas(1024,2048,c=>{
  const rect=(col,...r)=>{c.fillStyle=col;c.fillRect(...r)}
  const colors=['#c6a486','#814339','#685b46','#597078','#97562c','#b19e79','#cfbd98','#dbceae','#48616b','#ddd7ca']
  // A transparent foreground sheet shares the shelving atlas. The products are
  // painted at consistent scale, with the middle 2.8 m kept free at each door.
  function goods(theme){
   c.save();c.translate(0,1536+128*theme);c.beginPath();c.rect(0,0,1024,128);c.clip()
   const ellipse=(color,x,y,rx,ry)=>{c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);c.fill()}
   const paper=['#b47743','#264d54','#a74942','#cfb994','#3e4549','#9d9275']
   const laptop=(x,y,wide)=>{
    rect('#3c3733',x-12,y-3,24,3);rect('#251e1b',x-3,y-20,6,18)
    rect('#151c22',x-wide,y-44,wide*2,34);rect('#344650',x-wide+2,y-42,wide*2-4,28)
    rect('#77b1ba',x-5,y-30,10,1)
   }
   for(const start of [62,687]){
    const end=start+275
    if(theme===0){
     for(let j=0;j<3;j++){
      const x=start+12+j*78
      for(let k=0;k<5;k++){
       const dx=x+random()*4
       rect(paper[(j+k)%6],dx,119-4*k,31,4);rect('#efdfbd',dx+2,120-4*k,29,2)
      }
      const col=paper[Math.floor(random()*6)]
      rect('#28241f',x+39,92,22,31);rect(col,x+40,92,21,30)
      rect('#f9dfb5',x+43,95,14,2);ellipse('#ebc975',x+49,108,5,5)
     }
     laptop(end-12,123,16)
    }else if(theme===1){
     if(start<100)laptop(start+36,123,25)
     for(let x=start+(start<100?78:0);x<end;x+=13){
      const col=paper[Math.floor(random()*6)],h=14+random()*14
      rect('#334d54',x,123-h,12,h)
      rect('#e7e0ca',x+1,123-h,9,h-1)
      rect(col,x,114,11,6);rect('#809b94',x+2,126-h,6,2)
     }
    }else if(theme===2&&start>100){
     // A glass pastry case opposite the coffee machine.
     rect('#21242a',start,67,210,57);rect('#655140',start+3,70,204,50)
     for(const y of [92,117]){
      rect('#231e1b',start+3,y,204,4);rect('#e7c798',start+5,y,200,1)
      for(let j=0;j<8;j++){
       const x=start+15+j*25
       ellipse('#452e1c',x,y-4,11,4);ellipse(j%3?'#cc8446':'#e1b477',x,y-7,10,6)
       ellipse('#f0ba83',x+1,y-10,6,2);rect('#ffeecc',x-5,y-5,10,5)
      }
     }
     rect('#bbeafa21',start+3,69,204,50);rect('#f7e2b8',start+1,69,208,2)
     laptop(end-28,123,21)
    }else if(theme===2){
     const machine=start+68
     rect('#262322',start+3,65,105,59);rect('#685d4d',start+8,68,96,48)
     rect('#25221e',start+11,83,90,30);rect('#bb995b',start+10,117,96,3)
     for(let j=0;j<3;j++){
      const x=start+22+j*29
      rect('#080f11',x-2,74,16,5);rect('#c4ddd5',x,75,10,2)
      rect('#d1c8b1',x,102,12,10);rect('#7e6547',x+3,83,4,6)
     }
     for(let j=0;j<6;j++){
      const x=machine+55+j*13,y=106-random()*5
      rect('#c7ac8c',x,y,10,124-y);rect('#fff0cc',x-1,y-2,12,3)
      rect('#544033',x+1,y+5,9,6)
     }
     laptop(end-26,122,22)
    }else{
     laptop(start+95,122,29)
     if(start<100)laptop(start+193,122,29)
     else for(let j=0;j<3;j++){
      rect(paper[5-j],start+155+j*17,94+j*3,16,30-j*3)
      rect('#d3dad8',start+158+j*17,99+j*3,10,2)
     }
     const x=start+(start>100?242:32)
     rect('#b4b1a2',x-9,99,18,24)
     for(let i=0;i<24;i++){
      c.save();c.translate(x,99);c.rotate((random()-.5)*1.93)
      ellipse(i%2?'#3d6357':'#24483e',0,-13-random()*7,3+random()*2,14+random()*17)
      c.restore()
     }
    }
   }
   c.restore()
  }
  for(let i=0;i<4;i++)goods(i)
  for(let theme=0;theme<4;theme++){
   c.save();c.translate(0,theme*384);c.beginPath();c.rect(0,0,1024,384);c.clip()
   const warm=theme===0||theme===2
   rect(warm?'#6e5642':'#7a8e98',0,0,1024,384)
   const grad=c.createLinearGradient(0,0,0,384)
   grad.addColorStop(0,'#0008');grad.addColorStop(.39,warm?'#ffbc6844':'#ffffff33')
   grad.addColorStop(1,'#040f19ee')
   rect(grad,0,0,1024,384)
   for(let i=0;i<8;i++){
    const x=128*i
    if(theme===3){
     // The cool offices use timber fins, framed posters and lit display cabinetry.
     rect('#3b4951',x,28,128,321)
     for(let j=0;j<14;j++)rect('#6b6861',x+1+9*j,30,6,316)
     if(i===0||i===3||i===7){
      rect('#1b2830',x+11,85,106,159);rect('#d8e0df',x+15,89,98,151)
      rect('#486878',x+22,98,84,98)
      for(let j=0;j<8;j++)rect(j%2?'#c8bfab':'#a2c0c1',x+29+j*9,187-random()*72,7,8+j*3)
      rect('#46535a',x+22,204,46,6);rect('#79969f',x+22,215,79,3)
     }else{
      rect('#1c2b32',x+1,68,126,237)
      for(let j=0;j<4;j++){
       const y=71+j*54
       rect('#7a8e8e',x+5,y,118,50);rect('#ffe9c3',x+7,y+2,114,3)
       for(let k=0;k<6;k++){
        const h=10+19*random()
        rect(colors[Math.floor(random()*colors.length)],x+11+k*18,y+50-h,13,h)
        rect('#eee9da',x+13+k*18,y+42,9,2)
       }
      }
      rect('#596465',x+5,289,118,54);rect('#222d34',x+63,289,2,55)
     }
     continue
    }
    const count=theme===2?4:6
    const top=theme===2?152:78
    rect(warm?'#2f251f':'#354b59',x+1,top-6,126,348-top)
    const spacing=(336-top)/count
    for(let j=0;j<count;j++){
     const y=top+spacing*(j+1)
     rect(theme===1?'#c2d6d9':'#776050',x+5,y-spacing,118,spacing-4)
     let xx=x+6
     const group=Math.floor(random()*5)
     while(xx<x+106){
      const width=theme===0?4+random()*9:theme===1?10+random()*7:5+random()*7
      const h=spacing*(.46+random()*.41)
      const col=colors[Math.floor(random()*colors.length)]
      if(theme===2){
       rect('#362521',xx+width*.25,y-h,width*.5,8);rect(col,xx,y-h+6,width,h-6)
       rect('#f9dcad',xx+1,y-9,width-2,5)
      }else if(theme===1){
       rect(colors[group+4],xx,y-h,width,h);rect(colors[group],xx,y-10,width,8)
       rect('#ffffff77',xx,y-h,width,2)
      }else{
       rect(col,xx,y-h,width,h);rect('#ffefc78f',xx+1,y-8,width-2,1)
       rect('#241b1866',xx+1,y-h+2,width-2,h*.44)
      }
      rect('#17242c66',xx,y-h,1,h)
      xx+=width+.8
     }
     rect('#2b2521',x,y-2,128,6)
     rect(theme===1?'#d2fdfb':'#ffde99',x+7,y+3,112,2)
     const shadow=c.createLinearGradient(0,y-spacing,0,y)
     shadow.addColorStop(0,'#0006');shadow.addColorStop(.33,'#0000');shadow.addColorStop(1,'#0006')
     rect(shadow,x+4,y-spacing,120,spacing)
    }
    if(theme===2&&i%2===0){
     rect('#171819',x+12,36,232,108);rect('#b5966d',x+23,51,77,6)
     for(let j=0;j<7;j++){
      rect('#c4b59f',x+24,64+j*10,45+random()*120,2)
      rect('#e2cfad',x+201,64+j*10,28,2)
     }
    }
   }
   for(let i=0;i<6;i++){
    const x=(i+.5)*1024/6
    const wash=c.createRadialGradient(x,15,0,x,15,175)
    wash.addColorStop(0,warm?'#fff5bfdd':'#e4ffffdd');wash.addColorStop(.35,warm?'#ffd38655':'#dbf6ff55')
    wash.addColorStop(1,'#ffffff00');rect(wash,x-175,0,350,193)
   }
   rect('#252429',0,349,1024,35);c.restore()
  }
 })
}

const storefrontShader=`
uniform sampler2D stock,fascia;
void main(){
 vec3 ray=normalize(p-cameraPosition),N=normalize(n);
 vec3 dir=vec3(dot(ray,vec3(N.z,0.,-N.x)),ray.y,max(.01,-dot(ray,N)));
 float vendor=floor((tag+.5)*.25),theme=mod(floor(tag+.5),4.);
 bool warm=theme<.5||abs(theme-2.)<.5;
 float variant=hash(vec2(vendor,8.));
 vec3 lamp=warm?vec3(1.,.66,.36):vec3(.71,.87,1.);
 lamp*=mix(vec3(1.04,.94,.85),vec3(.87,.94,1.13),variant);
 // Slab intersection with a 9.8 x 3.7 x 5.4 m room behind each window.
 vec2 border=mix(vec2(-4.9,.06),vec2(4.9,3.76),step(vec2(0.),dir.xy));
 vec2 hit=abs(border-st)/max(abs(dir.xy),vec2(.0001));
 float farWall=5.4/dir.z,d=min(farWall,min(hit.x,hit.y));
 vec3 q=vec3(st,0.)+d*dir;
 vec2 uv=vec2(.5+q.x/9.8,q.y/3.76);
 if(hit.x<farWall)uv.x=q.x<0.?q.z/5.4:1.-q.z/5.4;
 vec2 sampleUv=vec2(clamp(uv.x,.002,.998),.8125-.1875*theme+.1875*clamp(uv.y,.018,.982));
 vec3 back=texture2D(stock,sampleUv).rgb;
 float edge=abs(q.x);
 float ax=clamp(fwidth(q.x)*.56,.001,.19),az=clamp(fwidth(q.z)*.56,.001,.19);
 vec3 col=back*(.84+.17*step(hit.x,farWall));
 col*=.56+.44*smoothstep(0.,.41,min(q.z,min(4.9-edge+5.4-q.z,q.y-.06)));
 float ay=clamp(fwidth(q.y)*.56,.001,.19);
 // Reuse each sign in the illuminated niche on that shop's back wall.
 vec2 slot=vec2(mod(vendor,2.),floor(vendor*.5));
 vec2 plate=(q.xy-vec2(0.,2.23))/vec2(3.8,.53);
 vec2 uvName=vec2(.25,.953125)+vec2(.5,-.09375)*slot+vec2(.49,.087)*clamp(plate,-.49,.49);
 vec3 name=texture2D(fascia,uvName).rgb;
 if(farWall<=min(hit.x,hit.y)){
  float reveal=line(edge,2.,ax);
  float rib=line(seam(q.x*9.),.105,ax*9.);
  vec3 timber=lamp*(.131+.105*rib+.33*exp(-1.8*abs(q.y-2.24)));
  timber*=1.-.7*line(edge-1.94,.025,ax);
  timber*=.51+.49*smoothstep(.08,.7,q.y);
  col=mix(col,timber,reveal);
  col=mix(col,1.12*name,line(edge,1.9,ax)*line(q.y-2.23,.268,ay));
 }
 if(hit.y<=min(hit.x,farWall)){
  if(dir.y>0.){
   float dx=seam(q.x*.52+.5),dz=seam(q.z*.67+.21*variant);
   float light=line(dx,mix(.17,.32,variant),ax*.52)*line(dz,mix(.026,.06,variant),az*.67);
   float wash=exp(-7.*dz)*exp(-4.*dx*dx);
   col=lamp*(.064+.32*wash+2.31*light);
   col*=1.-.61*line(seam(q.x*.26),.019,ax*.26);
  }else{
   float joint=max(line(seam(q.x*1.67),.009,ax*1.67),line(seam(q.z),.008,az));
   col=lamp*(.14+.07*cos(q.x*3.2))*(1.-.4*joint);
   col*=.42+.58*smoothstep(0.,.75,min(4.9-edge,5.4-q.z));
   col+=lamp*.064*exp(-4.*abs(q.z-5.4));
   vec2 reflected=q.xz+3.7*dir.xz/max(-dir.y,.015);
   float shine=exp(-17.*seam(reflected.y*.67+.21*variant));
   shine*=1.-smoothstep(.18,.46,seam(reflected.x*.52+.5));
   col+=lamp*.27*shine*step(abs(reflected.x),4.9)*step(reflected.y,5.4);
  }
 }
 // Intersect one of the two counters from the front, top or end cap. The depth
 // interval keeps the counter from turning into a paper-thin edge at the doorway.
 vec3 pos=vec3(st,0.);
 vec2 depth=vec2(1.66,2.50+.58*variant);
 if(variant<=.47)depth=depth.yx;
 vec2 distanceX=abs(st.x+depth*dir.x/dir.z-vec2(-2.94,2.94));
 float side=distanceX.x<distanceX.y?-1.:1.;
 float counterZ=side<0.?depth.x:depth.y;
 vec3 delta=vec3(2.94*side,.56,counterZ)-pos;
 vec3 inv=vec3(dir.x<0.?-1.:1.,dir.y<0.?-1.:1.,1.)/max(abs(dir),vec3(.0001));
 vec3 span=vec3(1.53,.50,.415)*abs(inv);
 vec3 lo=delta*inv-span,hi=delta*inv+span;
 float enter=max(lo.z,max(lo.x,lo.y)),leave=min(hi.z,min(hi.x,hi.y));
 vec3 cpos=pos+dir*enter;
 float cw=clamp(fwidth(cpos.y)*.5,.001,.15);
 if(enter<=min(leave,d)&&enter>0.){
  float horizontal=step(enter,lo.y);
  float across=abs(cpos.x)+cpos.z;
  float rib=seam(across*7.5);
  float bright=mix(.033,.094,variant);
  col=lamp*(bright+.041*rib+.048*smoothstep(.1,.98,cpos.y));
  col*=1.-.75*line(cpos.y-.892,.018,cw);
  col+=lamp*.052*exp(-11.*abs(cpos.y-.188));
  col+=lamp*line(cpos.y-.965,.018,cw)*1.06;
  col+=vec3(.07)*line(cpos.y-.082,.023,cw);
  col*=.73+.27*step(enter,lo.z);
  float contact=1.-.54*exp(-8.*abs(cpos.z-counterZ));
  col=mix(col,lamp*(.26+.09*cos(cpos.x*3.))*contact,horizontal);
 }else if(q.y<.12){
  float shadow=1.-smoothstep(.30,.97,abs(q.z-counterZ));
  col*=1.-.81*shadow*smoothstep(1.19,1.52,abs(q.x));
 }
 float t=(counterZ-.04)/dir.z;
 vec2 shelf=st+t*dir.xy;
 float y=shelf.y,aa=clamp(fwidth(y)*.55,.001,.08);
 vec2 uvProducts=vec2(clamp(.5+shelf.x/9.8,.003,.997),.1875-.0625*theme+.0625*clamp(y-1.021,.024,.99));
 vec4 goods=texture2D(stock,uvProducts);
 if(t<d&&shelf.x*side>1.41){
  if(y>=1.043&&y<1.994)col=mix(col,goods.rgb,goods.a);
  if(warm){
   float stem=(fract(shelf.x*.65)-.5)/.65;
   float light=length(vec2(stem,y-2.57));
   col+=lamp*.27*exp(-6.*light);
   if(abs(stem)<.013&&y>2.7)col=vec3(.016);
   col=mix(col,vec3(.014,.023,.025),(1.-smoothstep(.136-aa,.136+aa,length(vec2(stem,y-2.63))))*smoothstep(2.6-aa,2.6+aa,y));
   col+=lamp*3.3*line(light,.071,aa);
  }
 }
 float f;
 vec3 refl=tint(N,ray,st,f);
 col*=mix(vec3(1.14,.95,.73),vec3(.79,.93,1.11),variant);
 float dark=1.-smoothstep(3.54,3.8,st.y);
 col=mix(col,refl*(.88+.54*f),.164+.56*f);
 col*=.52+.48*dark;
 // Etched safety stripe, short dash markings and a narrow bronze kick plate.
 float fw=clamp(.56*fwidth(st.y),.001,.06);
 float dash=line(seam(st.x*3.),.15,fw*3.);
 col=mix(col,vec3(.3,.43,.46),line(st.y-1.22,.04,fw)*(.46+.33*dash));
 col+=vec3(.095,.13,.14)*line(st.y-1.3,.009,fw);
 col+=lamp*.14*exp(-8.*(3.77-st.y));
 gl_FragColor=vec4(atmosphere(col),1.);
 #include <colorspace_fragment>
}
`

function* storefronts(){
 // Follow each OSM frontage, stopping before the chamfered corners so all glass
 // and handles remain on the inside of the building's collision margin.
 const rows=[
  [-136,-76,6,4,1,x=>Math.max(-27,-26.5-(x+138)/106)],
  [17,97,8,5,1,x=>-26-(x-16)/85],
  [-138.88,-79.10,6,5,-1,x=>Math.max(27.5,28-(x+139)/115)],
  [25.78,94.41,7,1,-1,()=>26.5]
 ]
 for(const [left,right,count,first,side,wall] of rows){
  const width=(right-left)/count
  for(let i=0;i<count;i++){
   const x=left+(i+.5)*width,vendor=(first+i)%vendors.length,theme=vendors[vendor][3]
   yield {i,x,width,side,wall,vendor,theme,last:i===count-1,cool:theme===1||theme===3,lightZ:wall(x)+1.59*side}
  }
 }
}

export const shopLights=Array.from(storefronts(),({x,lightZ,cool})=>[x,lightZ,cool])

function shops(scene,{block,strip},display){
 const glass=surfaces(scene,storefrontShader,{stock:{value:shelves()},fascia:{value:display.atlas}})
 for(const {x,i,width,vendor,theme,wall,side,cool,lightZ,last} of storefronts()){
  const rot=(side>0?0:Math.PI)-Math.atan((wall(x+width*.5)-wall(x-width*.5))/width)
  const z=wall(x),metal=theme===2?0x53443b:0x37444b
  const rail=(c,dx,y,d,w,h,t)=>block(c,x+dx,y,wall(x+dx)+d*side,w,h,t,rot)
  glass.plane(x,1.91,z+.105*side,width-.13,3.7,rot,vendor*4+theme,-4.94,.06,4.94,3.76)
  for(const k of [-5,-3,-1,1,3,5])if(k!==5||last)rail(metal,k*width*.1,1.92,.137,Math.abs(k)===5?.178:.078,3.82,.13)
  rail(metal,0,.073,.16,width-.01,.146,.09)
  rail(charcoal,0,2.57,.145,2.02,.135,.11)
  rail(charcoal,0,1.28,.143,.053,2.55,.081)
  for(const k of [-.118,.118]){
   rail(aluminium,k,1.16,.23,.035,.76,.046)
   for(const y of [.81,1.51])rail(aluminium,k,y,.2,.035,.029,.106)
  }
  rail(charcoal,0,3.85,.82,width-.02,.17,1.8)
  rail(0x29363d,0,4.59,1.588,width-.02,1.4,.31)
  rail(metal,0,3.88,1.75,width-.02,.19,.089)
  rail(charcoal,0,5.304,.82,width-.01,.072,1.8)
  strip(cool?0xc6ebff:0xffd197,x,3.745,lightZ,width-.68,.045,.067,rot)
  display.face(vendor,x,4.59,z+1.758*side,8.68,1.25,rot,1.47)
  if(i%3===0){
   const sx=x+width*.5-.39
   const sz=wall(sx)+.99*side
   block(metal,sx,3.16,sz,.16,.56,1.88)
   block(metal,sx,3.62,sz,.09,.38,.12)
   for(const a of [-1,1])display.face(vendor,sx+a*.093,3.16,sz,1.82,.47,a*Math.PI*.5,1.64)
  }
 }
 glass.finish('Pangyo • retail')
}

const galleryShader=`
void main(){
 vec3 ray=normalize(p-cameraPosition),N=normalize(n);
 vec3 refl=skyline(reflect(ray,N)),col;
 float u=st.x,v=st.y,ax=clamp(.55*fwidth(u),.0003,.2),ay=clamp(.55*fwidth(v),.0003,.18);
 float edge=seam(u),section=hash(vec2(floor(u*.5),1.));
 float towards=abs(dot(ray,N));
 vec3 brass=vec3(1.,.53,.19);
 if(tag<.5){
  // Coated edge beam, vertical panel joints and the continuous recessed luminaires.
  float bevel=smoothstep(.07,.52,abs(v-8.69));
  float highlight=exp(-8.*abs(v-8.38))+.7*exp(-9.*abs(v-11.92));
  col=(vec3(.022,.038,.052)+min(refl,vec3(.5))*(.13+.17*bevel))*(.80+.24*section);
  col+=brass*highlight*.095;
  col*=1.-.52*line(edge,.006,ax);
  col+=vec3(.07,.08,.08)*line(fract(u)-.014,.003,ax);
 }else if(tag<1.5){
  // Look across the glazed corridor to the opposite wall or up to its recessed ceiling.
  float fresnel;
  vec3 glass=tint(N,ray,vec2(u,v*.18),fresnel);
  float across=5.28/max(towards,.045);
  float along=dot(ray,vec3(-N.z,0.,N.x))*.397;
  float travel=min(across,max((11.78-v)/max(ray.y,.005),0.));
  float farU=u+travel*along;
  float viewDepth=travel*towards;
  float da=clamp(fwidth(farU)*.55,.001,.16),dz=clamp(fwidth(viewDepth)*.52,.001,.28);
  float bright=.54+.38*hash(vec2(floor(farU/3.),2.));
  float soft=exp(-1.65*abs(viewDepth-.62))+exp(-1.65*abs(viewDepth-4.66));
  float tubes=line(viewDepth-.62,.041,dz)+line(viewDepth-4.66,.041,dz);
  vec3 ceiling=bright*(vec3(.095,.072,.053)+brass*soft*.25+vec3(2.22,1.28,.64)*tubes);
  ceiling*=1.-.62*line(seam(farU),.035,da);
  vec3 portal=skyline(ray)*.43+vec3(.036,.079,.11);
  portal*=1.-.82*line(seam(farU),.041,da);
  vec3 back=mix(ceiling,portal,smoothstep(5.22-dz,5.28+dz,viewDepth));
  back*=mix(.36,1.,smoothstep(9.30,9.67,v));
  col=mix(back,glass,.32+.52*fresnel);
  col=mix(col,col*.47+vec3(.027,.044,.058),line(v-10.24,.035,ay));
  col*=.7+.3*smoothstep(0.,.075,edge);
  col+=brass*(.24*exp(-10.*abs(v-11.78))+.07*exp(-5.*abs(v-9.33)));
 }else if(tag<2.5){
  // Radial sheets with slots and warm indirect light on the curved soffit.
  float dist=seam((u+.5)*.5)*2.;
  float aperture=line(v,1.76,ay);
  float bulb=line(dist,.038,ax)*aperture;
  float indirect=exp(-3.2*dist)*(.24+.76*(1.-smoothstep(1.7,2.3,abs(v))));
  float sheet=seam(v*1.8);
  col=(vec3(.072,.068,.063)+min(refl,vec3(.25))*.17)*(.7+.3*section);
  col+=brass*(.26*indirect+.13*exp(-4.*abs(abs(v)-2.61)));
  col*=1.-.44*max(line(sheet,.028,ay*1.8),line(edge,.011,ax));
  col*=1.-.65*line(dist,.071,ax)*line(v,1.88,ay);
  col+=vec3(3.16,2.08,.97)*bulb;
 }else if(tag<3.5){
  col=brass*(1.77+.17*section);
  col*=1.-.78*line(edge,.011,ax);
 }else{
  // Stainless service plinth. The annular lamp is recessed, with a warm wash
  // on the metal immediately above and below its diffuser.
  vec3 r=reflect(ray,N);
  vec3 env=min(vec3(1.3),textureLod(cityReflection,r,3.2).rgb);
  float grain=hash(floor(vec2(u*211.,v*538.)));
  float rim=exp(-13.*abs(v-.947));
  float joint=line(edge,.006,ax);
  col=(vec3(.03,.046,.052)+env*.38)*(.8+.20*grain);
  col+=vec3(.12,.115,.104)*smoothstep(.69,.71,v);
  col+=brass*rim*.36;
  col*=1.-.72*max(joint,line(v-.70,.014,ay));
  col*=1.-.83*line(v-.947,.048,ay);
  col+=brass*1.97*line(v-.947,.017,ay);
  vec2 bolt=vec2(abs(edge-.057)*.84,abs(v-.466)-.211);
  col+=vec3(.14)*line(length(bolt),.013,max(ax,ay));
  col*=.33+.67*smoothstep(.12,.38,v);
 }
 gl_FragColor=vec4(atmosphere(col),1.);
 #include <colorspace_fragment>
}
`

function gallery(scene,{block,post}){
 const skin=surfaces(scene,galleryShader)
 // A swept section avoids the alternating overlaps of tangent boxes on the ellipse.
 const steps=192
 const frames=Array.from({length:steps+1},(_,i)=>{
  const a=i*tau/steps,c=Math.cos(a),s=Math.sin(a),span=Math.hypot(36*c,40*s)
  const nx=36*c/span,nz=40*s/span
  return {nx,nz,at:(d,y)=>[-32+40*c+d*nx,y,36*s+d*nz]}
 })
 function band(r,y,q,h,tag){
  const length=Math.hypot(h-y,r-q),nx=(h-y)/length,ny=(r-q)/length
  const normal=f=>[nx*f.nx,ny,nx*f.nz]
  for(let i=0;i<steps;i++){
   const a=frames[i],b=frames[i+1]
   skin.quad(a.at(r,y),b.at(r,y),b.at(q,h),a.at(q,h),normal(a),normal(b),i*.5,tag===2?r:y,(i+1)*.5,tag===2?q:h,tag)
  }
 }
 band(-2.68,8.02,2.68,8.02,2)
 band(3.05,12.38,-3.05,12.38,0)
 for(const side of [-1,1]){
  const profile=[[2.68,8.02],[2.96,8.21],[2.96,8.33],[2.96,8.416,3],[2.96,9.03],
   [2.68,9.2],[2.68,9.32],[2.68,11.78,1],[3.05,11.86],[3.05,11.963,3],[3.05,12.38]]
  for(let i=1;i<profile.length;i++){
   const [d,y]=profile[i-1],[e,h,tag=0]=profile[i]
   if(side>0)band(d,y,e,h,tag);else band(-e,h,-d,y,tag)
  }
 }
 for(let i=0;i<96;i++){
  const {nx,nz,at}=frames[2*i],yaw=Math.atan2(-nx,-nz)
  for(const side of [-1,1]){
   const [x,,z]=at(side*2.7,0)
   block(charcoal,x,10.52,z,i%4===0?.16:.072,2.77,.18,yaw)
  }
 }
 for(const [i,[x,z]] of pillars.entries()){
  const f=frames[16*i+8],yaw=Math.atan2(-f.nx,-f.nz)
  post(0x79868b,x,2.66,z,.92,5.32,.92)
  post(rubber,x,.061,z,1.135,.122,1.135)
  post(0x495360,x,.133,z,1.125,.073,1.125)
  post(charcoal,x,1.085,z,1.128,.057,1.128)
  post(0x586267,x,1.134,z,.978,.068,.978)
  post(0x3e4a50,x,4.46,z,.98,.29,.98)
  const dir=j=>[Math.cos(j*tau/24),0,Math.sin(j*tau/24)]
  const pt=(n,y)=>[x+.54*n[0],y,z+.54*n[2]]
  for(let j=0;j<24;j++){
   const a=dir(j),b=dir(j+1)
   skin.quad(pt(a,.155),pt(b,.155),pt(b,1.068),pt(a,1.068),a,b,j/6,.155,(j+1)/6,1.068,4)
  }
  for(const sign of [-1,1]){
   const ox=-sign*f.nz,oz=sign*f.nx
   block(0x869398,x+ox*.91,6.19,z+oz*.91,.51,4.24,.71,yaw,0,-sign*.47)
   block(0x3b4650,x+ox*1.78,7.875,z+oz*1.78,.9,.336,1.75,yaw)
  }
 }
 skin.finish('Pangyo • gallery')
}

const canopyShader=`
void main(){
 vec3 N=normalize(n),ray=normalize(p-cameraPosition);
 float f;
 vec3 glass=tint(N,ray,st,f);
 float h=st.y;
 float g=clamp(.5*fwidth(h),.001,.06);
 float band=line(h-1.48,.041,g);
 float dots=line(seam(st.x*5.),.14,g*5.)*line(h-1.585,.015,g);
 float edge=exp(-3.*abs(h-3.23));
 vec3 col=glass*.72+vec3(.007,.044,.066);
 col+=vec3(.47,.27,.09)*edge;
 col=mix(col,vec3(.44,.019,.025),band*.78);
 col+=vec3(.42,.46,.43)*dots;
 gl_FragColor=vec4(atmosphere(col),.36+.47*f+band*.21);
 #include <colorspace_fragment>
}
`

// Only the sub-grade portion uses a portal. Rays through the landing meet the
// stairs, tiled sidewalls or the lower corridor. Handrails, ceiling and walls are geometry.
const stairShader=`
void main(){
 vec3 r=normalize(p-cameraPosition);
 if(abs(tag)<.5){
  float ax=clamp(fwidth(st.x),.001,.13),ay=clamp(fwidth(st.y),.001,.13);
  float tile=max(line(seam(st.x*1.33),.009,ax),line(seam(st.y*2.),.014,ay*1.3));
  float glow=exp(-abs(st.y-3.07)*1.46)*exp(-st.x*st.x*.76);
  float seamLight=exp(-8.*abs(st.y-.55));
  vec3 wall=vec3(.056,.085,.099)*(.8+.28*hash(floor(st*vec2(1.33,2.))));
  wall*=1.-.56*tile;
  wall+=vec3(.76,.59,.32)*glow+vec3(.17,.023,.017)*seamLight;
  wall+=skyline(reflect(r,n))*.044;
  gl_FragColor=vec4(atmosphere(wall),1.);
 }else if(tag>3.5){
  // Enamelled wall panels pick up the light from the recessed guide strip.
  vec2 tile=st*vec2(1.33,3.);
  vec2 ds=clamp(fwidth(tile)*.6,vec2(.0001),vec2(.2));
  float joint=max(line(seam(tile.x),.008,ds.x),line(seam(tile.y),.015,ds.y));
  vec3 wall=vec3(.088,.123,.159)*(.79+.23*hash(floor(tile)));
  wall*=1.-.42*joint;
  wall+=skyline(reflect(r,n))*.055;
  wall+=vec3(.54,.253,.067)*exp(-8.*abs(st.y-.39));
  wall*=1.-.63*line(st.y-.39,.061,ds.y*.35);
  wall+=vec3(.1,.012,.01)*exp(-2.*abs(st.x-3.5));
  wall*=1.-.45*exp(-9.*abs(st.x-3.52));
  gl_FragColor=vec4(atmosphere(wall),1.);
 }else if(tag>2.5){
  // Wet granite at the top landing with metal drainage slots at the outer edge.
  vec2 uv=st*vec2(1.65,2.1);
  vec2 width=clamp(fwidth(uv)*.55,vec2(.001),vec2(.17));
  float joint=max(line(seam(uv.x),.007,width.x),line(seam(uv.y),.009,width.y));
  float grain=hash(floor(st*333.));
  float bead=texture2D(rain,st).b;
  vec3 stone=vec3(.104,.122,.135)*(.82+grain*.22+.08*hash(floor(uv)));
  stone*=1.-.48*joint;
  vec3 N=normalize(n+vec3(bead*.17,0.,(grain-.5)*.09));
  stone+=skyline(reflect(r,N))*.103;
  stone+=vec3(.19,.114,.048)*exp(-1.37*st.x*st.x);
  float grid=line(seam(st.y*19.),.2,width.y*9.);
  grid*=line(seam(st.x*7.),.424,width.x*4.);
  stone=mix(stone,vec3(.074,.087,.09)*(1.-.89*grid),line(st.y-.787,.074,width.y));
  stone*=1.-.38*exp(-80.*pow(seam(st.x/1.48)*1.48,2.));
  gl_FragColor=vec4(atmosphere(stone),1.);
 }else if(tag>1.5){
  // Shallow raised tactile dots across the threshold.
  vec2 uv=st*vec2(14.,15.);
  vec2 q=fract(uv)-.5;
  float width=clamp(length(fwidth(uv))*.34,.013,.54);
  float dotMask=1.-smoothstep(.215-width,.215+width,length(q));
  float shading=.69+.21*dotMask-.38*dotMask*dot(q,vec2(.81,1.7));
  vec3 pad=vec3(.85,.428,.034)*(shading+.08*hash(floor(uv)));
  pad*=1.-.24*line(seam(st.x*1.9),.007,.011);
  gl_FragColor=vec4(atmosphere(pad),1.);
 }else{
  vec3 dir=vec3(r.z,-r.x*tag,-r.y);
  vec2 edge=mix(vec2(-1.797,0.),vec2(1.797,6.21),step(vec2(0.),dir.xy));
  vec2 walls=abs(edge-st)/max(abs(dir.xy),vec2(.0001));
  float floorHit=.57*st.y/max(.0001,dir.z-.57*dir.y);
  // At the back of the opening, the stairs pass under a shallow lintel.
  float lintel=(3.52-st.y)/max(dir.y,.00001);
  if(dir.y>0.&&lintel*dir.z<.25)walls.y=lintel;
  float dist=min(min(walls.x,walls.y),floorHit);
  vec3 q=vec3(st,0.)+dir*dist;
  float x=abs(q.x),z=q.y,h=q.z;
  float g=clamp(fwidth(z)*.5,.002,.14);
  vec3 col;
  if(floorHit<min(walls.x,walls.y)){
   float nose=line(seam(z*3.34),.046,g*3.34);
   col=vec3(.092,.117,.129)*(.72+.23*fract(z*3.34));
   col+=nose*mix(vec3(.36,.42,.42),vec3(.92,.46,.065),step(1.26,x));
   col*=1.-.37*line(x-.02,.059,.018);
  }else{
   vec2 panel=vec2((z>6.2?x:z)*1.33,h*3.);
   vec2 aa=clamp(fwidth(panel)*.46,vec2(.002),vec2(.15));
   col=vec3(.088,.123,.159)*(.76+.23*hash(floor(panel)));
   col*=1.-.39*max(line(seam(panel.x),.01,aa.x),line(seam(panel.y),.017,aa.y));
   col+=vec3(.62,.316,.083)*exp(-16.*abs(.56*z-h-.62));
   col+=vec3(.59,.31,.11)*exp(-8.*abs(.56*z-h))*.35;
   col*=1.-.34*exp(-18.*abs(x-1.797));
  }
  col*=.95-.59*smoothstep(.07,2.41,h);
  col*=1.-.67*smoothstep(3.24,6.24,z);
  // The sloping steel rails continue through the floor cutout. Intersect the
  // view ray in the plane perpendicular to each rail's axis.
  vec2 along=vec2(dir.x,(dir.z-.569*dir.y)*.869);
  float invLength=1./max(dot(dir.xy,dir.xy),.00001);
  vec3 steel=vec3(.128,.167,.194);
  float support=0.;
  for(int i=-1;i<=1;i++){
   vec2 w=vec2(st.x-1.48*float(i),.494*(1.789-st.y));
   for(int j=0;j<5;j++){
    float depth=1.10+1.21*float(j);
    vec2 base=vec2(w.x,st.y-depth);
    float t=-dot(base,dir.xy)*invLength;
    float d=length(base+t*dir.xy);
    float aa=clamp(.53*fwidth(d),.002,.046);
    float mask=step(0.,t)*step(t,dist)*step(.569*(depth-1.789),t*dir.z);
    support=max(support,mask*line(d,.028,aa));
   }
   float t=-dot(w,along)/max(dot(along,along),.00001);
   vec2 delta=w+t*along;
   float radial=length(delta);
   float aa=clamp(.61*fwidth(radial),.001,.036);
   float alongStair=st.y+dir.y*t;
   float rail=line(radial,.033,aa);
   rail*=step(0.,t)*step(t,dist)*step(1.74,alongStair)*step(alongStair,6.21);
   col=mix(col,steel+vec3(.14,.16,.18)*line(dot(delta,vec2(.47,.87)),.011,aa),rail);
  }
  col=mix(col,steel*.68,support);
  gl_FragColor=vec4(atmosphere(col),1.);
 }
 #include <colorspace_fragment>
}
`

function entrances(scene,{block,post,strip},display){
 const glazing=surfaces(scene,canopyShader,{},true),stairs=surfaces(scene,stairShader)
 for(const [i,[x,z]] of shelters.entries()){
  // The two street-facing signs have solid backs so lettering never reads in reverse.
  block(0x192830,x,3.43,z,9.79,.33,4.82)
  block(0x687780,x,3.61,z,9.9,.083,4.94)
  block(bronze,x,3.27,z,9.83,.068,4.86)
  block(0x555d62,x,1.65,z,.78,3.30,3.98)
  block(aluminium,x,3.23,z,9.59,.065,3.93)
  for(const a of [-1,1]){
   const rz=z+2.058*a
   block(0x34424b,x,.34,rz,9.05,.68,.16)
   block(aluminium,x,.709,rz,9.08,.09,.22)
   block(rubber,x,.105,rz,9.09,.21,.18)
   block(0x2a363d,x,3.99,z+a*2.28,9.69,.87,.18)
   strip(0xffcf86,x,3.232,z+a*2.364,9.42,.047,.068)
   glazing.plane(x,1.96,rz,8.95,2.53,a>0?0:Math.PI,0,-4.475,.695,4.475,3.225)
   for(let j=-2.5;j<3;j++){
    block(0x67747a,x+j*1.776,1.68,rz,.093,3.36,.16)
    block(bronze,x+j*1.776,3.18,rz,.183,.18,.28)
    block(charcoal,x+j*1.776,.807,rz,.158,.127,.215)
    if(a>0)block(charcoal,x+j*1.776,3.183,z,.07,.12,4.2)
   }
   // Recessed stair mouth, threshold and descending handrails.
   const sx=x+4.89*a,rot=a*Math.PI*.5
   block(charcoal,sx,3.922,z,.195,1.16,4.87)
   display.face(12+i,sx+.109*a,3.928,z,4.80,1.053,rot,1.56)
   block(0x586069,x+4.27*a,.033,z,1.04,.066,3.96)
   block(0x354249,x+3.8*a,.046,z,.054,.061,3.44)
   stairs.plane(x+.395*a,1.63,z,3.69,3.26,rot,0,-1.845,0,1.845,3.26)
   block(0x775421,x+5*a,.02,z,.516,.034,3.17)
   const tactile=(u,v)=>[x+(4.745+v)*a,.044,z+u],up=[0,1,0]
   stairs.quad(tactile(-1.575,0),tactile(1.575,0),tactile(1.575,.51),tactile(-1.575,.51),up,up,0,0,3.15,.51,2)
   const lip=(u,v)=>[x+(3.8+v)*a,.074,z+u]
   stairs.quad(lip(-1.725,0),lip(1.725,0),lip(1.725,.974),lip(-1.725,.974),up,up,-1.725,0,1.725,.974,3)
   for(const t of [-1,1]){
    block(0x39484d,x+4.454*a,1.64,z+1.847*t,.55,3.28,.41)
    block(0x536068,x+4.73*a,1.64,z+1.85*t,.115,3.28,.45)
    block(rubber,x+4.792*a,1.76,z+1.88*t,.026,2.8,.122)
    strip(0xfdbc6c,x+4.813*a,1.76,z+1.88*t,.026,2.71,.068)
    block(charcoal,x+4.72*a,.165,z+1.85*t,.181,.33,.478)
    block(aluminium,x+4.722*a,.354,z+1.85*t,.177,.047,.476)
    block(0x25323b,x+4.45*a,.276,z+1.862*t,.746,.552,.493)
    block(0x49545a,x+4.22*a,.52,z+1.64*t,.82,1.04,.109)
    block(charcoal,x+4.22*a,1.04,z+1.64*t,.85,.068,.16)
    block(0x92a0a7,x+2.13*a,.716,z+1.852*t,3.55,1.432,.09)
    strip(0xda8e48,x+2.14*a,.39,z+1.794*t,3.52,.074,.04)
    block(0x435459,x+2.13*a,1.44,z+1.852*t,3.55,.049,.14)
    const pane=(u,v)=>[x+(3.92-u)*a,v,z+1.797*t],normal=[0,0,-t]
    stairs.quad(pane(.01,0),pane(3.54,0),pane(3.54,1.43),pane(.01,1.43),normal,normal,.01,0,3.54,1.43,4)
   }
   const q=(u,v)=>[x+(3.92-v)*a,.051,z+u],N=[0,1,0]
   stairs.quad(q(-1.797,0),q(1.797,0),q(1.797,3.52),q(-1.797,3.52),N,N,-1.797,0,1.797,3.52,a)
   for(const t of [-1,0,1]){
    const rz=z+1.48*t
    for(const u of [3.96,4.48]){
     post(aluminium,x+u*a,.531,rz,.063,.985,.063)
     post(0x5b6569,x+u*a,.087,rz,.139,.032,.139)
    }
    post(aluminium,x+2.82*a,.247,rz,.056,.396,.056)
    post(0x465562,x+4.533*a,1.03,rz,.069,.037,.069,0,0,Math.PI*.5)
    post(aluminium,x+4.20*a,1.03,rz,.066,.658,.066,0,0,Math.PI*.5)
    post(aluminium,x+2.95*a,.516,rz,.066,2.15,.066,0,0,-a*1.0538)
   }
   for(const u of [.95,2.38,3.89,4.68]){
    block(0x505050,x+u*a,3.197,z,.235,.087,2.89)
    strip(0xffe0ac,x+u*a,3.139,z,.152,.042,2.75)
   }
   block(charcoal,x+1.93*a,2.612,z,.13,.62,2.76)
   for(const t of [-1,1])post(charcoal,x+1.93*a,3.03,z+t,.052,.47,.052)
   display.face(16,x+2.009*a,2.612,z,2.72,.57,rot,1.36)
   block(charcoal,x+.421*a,1.31,z,.062,.77,3.25)
   display.face(17,x+.46*a,1.31,z,3.16,.70,rot,.94)
   strip(0xd23c3a,x+.41*a,.55,z,.053,.087,3.5)
  }
  for(const a of [-1,1])display.face(12+i,x,4,z+a*2.386,4.01,.826,a>0?0:Math.PI,1.47)
 }
 glazing.finish('Pangyo • canopy glazing')
 stairs.finish('Pangyo • descending stairwells')
}

export function station(scene,kit){
 const display=signs(scene)
 shops(scene,kit,display)
 entrances(scene,kit,display)
 display.finish()
 gallery(scene,kit)
}
