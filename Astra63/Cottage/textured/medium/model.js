import * as THREE from 'three';
export function createCottage({renderer,scene,camera,target,atlas}){
let seed=572;
const rand=()=> (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296,
 R=(a=0,b=1)=>a+(b-a)*rand(), pick=a=>a[Math.floor(rand()*a.length)],
 V=(...a)=>new THREE.Vector3(...a), C=c=>new THREE.Color(c),
 {cos,sin,PI,abs,pow,sqrt,min,max}=Math, clamp=(x,a=0,b=1)=>max(a,min(x,b));
// All four painted materials share a single sRGB upload.
const sheet=new THREE.Texture(atlas);
sheet.colorSpace=THREE.SRGBColorSpace;
sheet.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
sheet.needsUpdate=true;
// Normalize the painted palette in linear space before applying the original
// part colours, edge highlights, and hemispherical occlusion.
const panels={
 wood:[0,1,'vec3(.472,.128,.025)',.64],
 wall:[1,1,'vec3(.661,.474,.291)',1.12],
 tile:[0,0,'vec3(.499,.069,.017)',.94],
 rock:[1,0,'vec3(.307,.184,.130)',.65]
};
function brush(mat,kind){
 mat.customProgramCacheKey=()=>kind;
 if(panels[kind]){
  const [,,base,strength]=panels[kind];
  mat.map=sheet;
  mat.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
    vec3 pigment=texture2D(map,vMapUv).rgb;
    vec3 ratio=pigment/${base};
    float value=dot(ratio,vec3(.47,.45,.08));
    diffuseColor.rgb*=mix(vec3(1.),mix(vec3(value),ratio,.56),${strength});
   `);
  };
  return;
 }
 mat.onBeforeCompile=shader=>{
 shader.vertexShader='varying vec2 grainCoord;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n grainCoord=uv;');
 shader.fragmentShader=`
 varying vec2 grainCoord;
 float hash2(vec2 p){
  vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));
  q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);
 }
 float noise2(vec2 p){
  vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash2(i),hash2(i+vec2(1,0)),f.x),mix(hash2(i+vec2(0,1)),hash2(i+1.),f.x),f.y);
 }
 float paint(vec2 p){
  float a=noise2(p)*.48+noise2(p*2.21)*.27+noise2(p*4.9)*.15+noise2(p*11.)*.1;
  return mix(a,floor(a*11.)/11.,.44);
 }
 `+shader.fragmentShader.replace('#include <color_fragment>',`
 #include <color_fragment>
 {
 vec2 p=grainCoord;
 float a=paint(p*9.);
 float b=noise2(p*115.);
 float moss=paint(p*1.8)+.35*(a-.5)+.12*(b-.5);
 float path=smoothstep(.5,1.3,abs(p.x+.86)+.36*a);
 diffuseColor.rgb=mix(vec3(.58,.31,.139),vec3(.22,.214,.046),smoothstep(.38,.52,moss)*path)*(.36+.94*a+.37*b)*vColor.rgb;
 }
 `);
 }
}
const mats={};
for(let k of ['wood','rock','tile','wall','dirt','plain','leaf']){
 mats[k]=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,flatShading:k=='rock'||k=='dirt'||k=='leaf'}); if(k!='plain'&&k!='leaf')brush(mats[k],k)
}
const batches={};
function patch(k,n,m,fn,col,uv,flip=false){
 const b=batches[k]??={p:[],c:[],uv:[],i:[]},base=b.p.length/3;
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
  let u=i/n,v=j/m,p=fn(u,v),c=typeof col=='function'?col(u,v,p):C(col);
  b.p.push(...p.toArray());b.c.push(...c.toArray());b.uv.push(...uv(u,v,p));
  if(i&&j){
   let d=base+j*(n+1)+i,a=d-n-2,h=a+1,l=d-1;
   if(flip)[l,h]=[h,l];
   if(rand()<.5)b.i.push(a,h,d,a,d,l);else b.i.push(a,h,l,h,d,l)
  }
 }
}
const timber=()=>pick([0xc27a40,0xcb8446,0xb46b38,0xc47c40]), rock=()=>pick([0xb29584,0xb29988,0x9a8079,0xb29680,0xa78d7f,0x927975]), red=()=>pick([0xd65b36,0xd96439,0xcb5231,0xe16a40,0xc95130,0xda6139]);
// A rounded billet warped by a local coordinate frame. Y follows the grain.
function block(k,col,w,h,d,r,frame,rough=0){
 const dim=[w,h,d],half=dim.map(a=>a*.5),freq=R(0,80),sx=rand(),sy=rand();
 let counts=dim.map(a=>Math.max(4,Math.ceil(a/(k=='rock'?.115:k=='wall'?.128:.105))+2));
 const coord=(u,q)=>{let a=half[q],s=counts[q],e=min(a*.84,r*1.5);
  return u<1/s? -a+u*s*e:u>1-1/s?a-(1-u)*s*e:(2*u-1)*(a-e)*s/(s-2)};
 for(let f=0;f<3;f++)for(let sign of [-1,1]){
  let a=(f+1)%3,b=(f+2)%3;
  function local(u,v){let l=[];l[f]=sign*half[f];l[a]=coord(u,a);l[b]=coord(v,b);return l}
  patch(k,counts[a],counts[b],(u,v)=>{
   let l=local(u,v),c=l.map((x,i)=>clamp(x,r-half[i],half[i]-r)),off=V(...l).sub(V(...c)).normalize();
   let [x,y,z]=l,noise=sin(23*x+12*y+freq)*cos(19*z-24*y)+.56*sin(37*z+43*x+38*y+freq);
   let p=V(...c).addScaledVector(off,r+rough*noise);
   return frame(p.x,p.y,p.z)
  },(u,v,p)=>{
   let l=local(u,v),edge=min(half[a]-abs(l[a]),half[b]-abs(l[b]));
   let val=(k=='tile' ? .39+.64*clamp((half[0]-abs(l[0]))*10)+.29*clamp((l[1]-half[1]+.07)*19):1)*(edge<r*.73?1.16:1)*(k=='rock'?R(.84,1.18):R(.97,1.03));
   if(k=='tile' && f==1 && sign>0)val*=.64; if(k=='wood' && f==0)val*=.85; if(k=='leaf')val*=.5+v;
   if(k==='wood'||k==='tile')val*=1+clamp(1-edge/r)*(.16+.19*sin(53*l[a]+44*l[b]+freq));
   return C(col).multiplyScalar(val)
  },(u,v,p)=>{
    if(!panels[k])return [0,0];
    const [ox,oy]=panels[k],l=local(u,v);
    let x=l[f==0?2:0],y=l[f==1?2:1],wide=dim[f==0?2:0],tall=dim[f==1?2:1];
    // True face projections, including on the tapered gable.
    if(k=='wall'){
     x=f==0?p.z:p.x; y=f==1?p.z:p.y-(h>2.5?2.314:5.48);
     wide=5.63;tall=f==1?5.1:3.7;
    }
    if(k=='wood'){[x,y]=[y,x];[wide,tall]=[tall,wide]}
    const range=k=='wood'?3.22:k=='rock'?1.64:k=='tile'?1.85:5.69;
    const uSpan=max(range,wide),vSpan=max(k=='wood'?1.975:range,tall);
    const s=(sx+f*.268+sign*.127+1)%1,t=(sy+f*.382+sign*.34+1)%1;
    const U=.5+(s-.5)*(1-wide/uSpan)+(sx<.5?-x:x)/uSpan;
    const V=.5+(t-.5)*(1-tall/vSpan)+(sy<.5&&k!='wall'?-y:y)/vSpan;
    return [(ox+.038+.924*clamp(U))*.5,(oy+.038+.924*clamp(V))*.5]
  },sign<0)
 }
}
const box=(k,col,x,y,z,w,h,d,r,rough=0)=>block(k,col,w,h,d,r,(i,j,l)=>V(x+i,y+j,z+l),rough);
const post=(x,y,z,w,h,d)=>block('wood',timber(),w,h,d,.04,(a,b,c)=>V(x+a+.015*sin(b*4+x),y+b,z+c+.015*cos(5*b+z)),.006);
const cross=(x,y,z,w,h,d,col=timber())=>block('wood',col,h,w,d,.036,(a,b,c)=>V(x+b,y-a+.015*cos(b*3),z+c),.005);
const sag=z=>.022*z*z;
const roof=(x,z)=>6.46-1.37*x+.148*x*x+.204*pow(x/3.46,9)+sag(z)+(.185*z+.018)*clamp(1-x/2.85);
box('wall',0xffe7b9,0,2.314,0,5.54,2.928,4.94,.08,.009);
block('wall',0xffe7b9,5.52,2.25,4.93,.04,(x,y,z)=>V(x,3.708+(y/2.25+.5)*(roof(abs(x),z)-3.818),z),.005);
for(let s of [-1,1]){
 for(let t of [-1,1]){
  let x=s*2.6,z=t*2.34;
  post(x,2.43,z,.475,3.22,.49);post(x,3.37,z,.59,.85,.59);
  block('wood',timber(),.2,1.05,.22,.035,(a,b,c)=>V(x+s*(a*.82-b*.57-.32),3.53+b*.82+a*.57,t*2.48+s*c),.004)
 }
 cross(0,3.93,s*2.49,5.31,.46,.3);
 post(0,5.128+s*.202,s*2.46,.53,2.484+s*.404,.29);
 block('wood',timber(),.32,5.13,.36,.04,(x,y,z)=>V(s*2.68+x,3.646-z,y),.006)
}
function foundation(x0,x1,y,z,side=false){
 let cnt=Math.round((x1-x0)/.85),prev=x0;
 for(let i=1;i<=cnt;i++){
  let next=i==cnt?x1:x0+(x1-x0)*i/cnt+R(-.16,.16),w=next-prev-.009,dep=R(.49,.6);
  let h=R(.47,.56),roll=R(-.08,.08);
  block('rock',rock(),w,h,dep,min(.139,w*.28),(x,b,c)=>{
    let a=(prev+next)*.5+x+b*roll;
    return side?V(z-c,y+b-roll*x,a):V(a,y+b-roll*x,z+c)
  },.024);prev=next
 }
}
for(let y of [.219,.688]){
 foundation(-2.94,-1.98,y,2.4);foundation(.39,2.94,y,2.4);
 foundation(-2.94,2.94,y,-2.4);
 for(let s of [-1,1])foundation(-2.15,2.15,y,2.64*s,true)
}


for(let s of [-1,1]){
 // decking and shingles
 block('wood',0x6d341c,.18,3.43,5.78,.03,(a,b,c)=>{
   let x=b+1.716;return V(s*x,roof(x,c*s)-.063-a,c*s)
 },.004);
 for(let row=0;row<4;row++){
  let start=row*.855-.025,end=(row+1)*.855+.062;
  let n=6+(row%2);
  for(let i=0;i<n;i++){
   let span=5.79/n,z0=-2.895+span*(i+.5),ext=R(-.03,.035),color=red();
   block('tile',color,span-.014,end-start,.153,.046,(a,b,c)=>{
    let x=start+b+(end-start)/2+ext,z=z0-s*a;
    return V(s*x,roof(x,z)+.076+c+.153*b+.058*(1-4*a*a/span**2),z)
   },.005)
  }
 }
 for(let t of [-1,1]){
  const path=u=>{let x=3.48*u;return V(s*x,roof(x,t*3)+.375*pow(u,16)+.038,3*t)};
  block('wood',timber(),.414,4.8,.45,.055,(a,b,c)=>{
   let u=b/4.8+.5,dir=path(u+.001).sub(path(u-.001)).normalize();
   return path(u).add(V(dir.y*a,-dir.x*a,c))
  },.008)
 }
}
function ridge(z,len,rad){
 block('tile',red(),rad*2.62,len,.164,.04,(a,b,c)=>{
  let t=a/rad,r=rad+c;return V(r*sin(t),roof(0,z+b)-.16+r*cos(t),z+b)
 },.005)
}
for(let i=0;i<6;i++)ridge(-2.575+i*1.03,1.03,.442);
for(let i=0;i<7;i++)ridge(-3.09+i*1.03,.215,.5);
for(let s of [-1,1])post(0,roof(0,s*3)-.255,3.034*s,.381,.887,.41);
// chimney
for(let j=-2;j<5;j++){
 let y=5.105+j*.515;
 for(let a of [-1,1])for(let b of [-1,1]){
  let q=j==4?.317:.263; if(j==4)continue;
  box('rock',rock(),2.014+a*q,y,-1.49+b*q,q*2-.005,j==4?.392:.523,q*2-.006,.102,.017)
 }
}
for(let s of [-1,1]){
 for(let i of [-1,1])box('rock',rock(),2.014+i*.327,7.152,-1.49+s*.486,.65,.382,.353,.088,.014);
 box('rock',rock(),2.014+s*.485,7.152,-1.49,.343,.382,.652,.082,.014)
}
box('plain',0x2a1814,2.014,6.926,-1.49,.717,.046,.719,.01);

// door
const door=-.86, spring=2.61;
box('wood',0x50271a,door,1.435,2.51,1.812,2.38,.16,.026);
for(let i=0;i<8;i++){
 let x=(i-3.5)*.221;
 block('wood',pick([0xa55a30,0xa6552e,0xad6234,0x9d4e28]),.218,2.74,.178,.02,(a,b,c)=>{
  let peak=spring+sqrt(max(.001,.889**2-(x+a)**2));
  return V(door+x+a,.28+(b/2.74+.5)*(peak-.28),2.568+c)
 },.003)
}
for(let s of [-1,1]){
 let x=door+s*1.048;
 post(x,1.34,2.567,.345,2.68,.36);cross(x,2.596,2.59,.411,.269,.408);
 block('wood',timber(),.327,1.66,.312,.04,(a,b,c)=>{
  let t=(b/1.66+.5)*PI/2;
  return V(door+s*(1.047+a)*cos(t),spring+(1.047+a)*sin(t),2.581+s*c)
 },.005)
}
block('wood',0xd58a46,.43,.43,.39,.042,(x,y,z)=>V(door+x*(1+.49*y),3.67+y,2.59+z),.006);
box('rock',0xb99d88,door,.162,2.962,2.074,.39,.976,.108,.018);
function solid(geo,col,x,y,z,rx=0,ry=0,rz=0,shine=0){
 let mat=new THREE.MeshStandardMaterial({color:col,metalness:shine,roughness:.29});
 let obj=new THREE.Mesh(geo,mat);obj.position.set(x,y,z);obj.rotation.set(rx,ry,rz);obj.castShadow=obj.receiveShadow=true;scene.add(obj);return obj
}
const disk=(x,y,z,r,h,col,rot=PI/2)=>solid(new THREE.CylinderGeometry(r,r,h,16),col,x,y,z,rot,0,0,.35);
const iron=0x54423a,gold=0xffb22d;
for(let y of [.97,2.49]){
 let x=door-.759;
 box('plain',iron,x+.371,y,2.69,.826,.15,.079,.021);
 disk(x,y,2.721,.083,.357,iron,0);
 for(let s of [-1,1])disk(x,y+s*.155,2.726,.093,.066,0x68544b,0);
 solid(new THREE.BoxGeometry(.162,.162,.075),iron,x+.774,y,2.7,0,0,PI/4);
 for(let q of [.19,.48,.763])disk(x+q,y,2.739,.039,.033,0x947969)
}
const hx=door+.605;
disk(hx,1.894,2.695,.155,.066,0xa66321);
disk(hx,1.894,2.771,.075,.156,gold);
solid(new THREE.TorusGeometry(.195,.039,10,30),gold,hx,1.706,2.82,0,0,0,.45);
// window
const wx=1.293,wy=2.446;
box('wood',0x753514,wx,wy,2.488,1.24,1.27,.12,.026);
for(let s of [-1,1])post(wx+s*.556,wy,2.579,.216,1.122,.252);
cross(wx,wy+.622,2.582,1.426,.245,.304);
cross(wx,wy-.65,2.645,1.546,.286,.495);
post(wx,wy,2.538,.093,1.02,.124);
cross(wx,wy,2.54,.953,.098,.125);
for(let x of [-1,1])for(let y of [-1,1]){
 let shape=new THREE.PlaneGeometry(.402,.449,10,10),cc=[];
 for(let j=0;j<=10;j++)for(let i=0;i<=10;i++){
  let f=1-((i-5)**2+(j-5)**2)/58;
  cc.push(...C(0xff9122).lerp(C(0xffec75),f*f).toArray())
 }
 shape.setAttribute('color',new THREE.Float32BufferAttribute(cc,3));
 let pane=new THREE.Mesh(shape,new THREE.MeshBasicMaterial({vertexColors:true}));pane.position.set(wx+x*.238,wy+y*.26,2.563);scene.add(pane)
}
let glow=new THREE.PointLight(0xff8017,.38,1.6);glow.position.set(wx,wy,2.849);scene.add(glow);
// earth
function rim(t){return 1+.018*sin(t*17)+.014*sin(t*31+1)+.009*cos(73*t)+.032*cos(t*5)}
function ground(x,z){return -.031+.019*sin(3*x+z)*cos(z*3)+.011*cos(12*x-5*z)}
patch('dirt',286,50,(u,v)=>{
 let t=PI*2*u,r=rim(t)*v,x=4.19*r*Math.sign(cos(t))*pow(abs(cos(t)),.785),z=4.16*r*Math.sign(sin(t))*pow(abs(sin(t)),.785);
 return V(x,ground(x,z)+R(-.012,.012),z)
},(u,v,p)=>C(0xffffff).multiplyScalar(R(.79,1.1)*(.59+.41*clamp(max(abs(p.x)-2.66,abs(p.z)-2.54)*2))),(_,__,p)=>[p.x,p.z]);
function tuft(x,z,h,num){
 for(let i=0;i<num;i++){
  let t=R(0,PI*2),bend=R(.19,.85),height=h*R(.49,1.25)*(1.2-bend*.69),w=R(.082,.18)*h,clr=C(pick([0x999824,0xabaa29,0x767720,0xbcbc31]));
  patch('leaf',2,6,(u,v)=>{
   let a=h*bend*(.24+.76*v**1.56)+(u==.5?.025:0),b=w*(2*u-1)*pow(1-v,.56);
   return V(x+cos(t)*a+sin(t)*b,ground(x,z)-.023+height*(v+.15*sin(PI*v)),z+sin(t)*a-cos(t)*b)
  },(u,v)=>clr.clone().multiplyScalar((.22+v*1.08)*(u==0?.74:1)),()=>[0,0])
 }
}
for(let [x,z,h] of [[-3,2.92,.58],[-2.41,2.97,.23],[.71,2.94,.32],[2.55,3.02,.489],[3.157,1.76,.466],[3.1,-2.38,.596],[-3.17,-.37,.41],[-2,-2.93,.53],[1.4,-2.94,.41]])tuft(x,z,h,17);
for(let i=0;i<105;i++){
 let t=R(0,PI*2),r=R(.77,.954),x=4.13*r*cos(t),z=4.16*r*sin(t);
 if(x> -1.96&&x<.239&&z>0)continue;
 if(rand()<.73)tuft(x,z,R(.065,.195),8);
 else {let w=R(.079,.279);box('rock',rock(),x,-.019,z,w,w*.477,w*.823,w*.174,.007)}
}
// Integrate hemispherical visibility into vertex colour, including the undersides of the eaves.
const parts=[];
for(let k in batches){
 let b=batches[k],geo=new THREE.BufferGeometry();
 geo.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));geo.setIndex(b.i);geo.computeVertexNormals();
 let ob=new THREE.Mesh(geo,mats[k]); ob.castShadow=k!='dirt';ob.receiveShadow=true;scene.add(ob);
 parts.push({b,geo,shade:new Float32Array(b.p.length/3),screen:new Float32Array(b.p.length)})
}
const n=448,depth=new Float32Array(n*n);
for(let pass=0;pass<32;pass++){
 let t=pass*2.39996,dy=(pass+.5)/32,dr=sqrt(1-dy*dy),dx=cos(t)*dr,dz=sin(t)*dr;
 depth.fill(-100);
 for(let {b,screen:p} of parts){
  for(let a=0;a<p.length;a+=3){
   let x=b.p[a],y=b.p[a+1]-3.15,z=b.p[a+2];
   p[a]=224+38*(x*sin(t)-z*cos(t));p[a+1]=224+38*(dr*y-dy*(x*cos(t)+z*sin(t)));p[a+2]=x*dx+y*dy+z*dz
  }
  for(let i=0;i<b.i.length;i+=3){
   let a=3*b.i[i],q=3*b.i[i+1],l=3*b.i[i+2],x=p[a],y=p[a+1],z=p[a+2],u=p[q]-x,v=p[q+1]-y,h=p[l]-x,k=p[l+1]-y,det=u*k-v*h;
   if(abs(det)<.001)continue;
   let x0=max(0,Math.ceil(x+min(0,u,h))),x1=min(n-1,x+max(0,u,h)),y0=max(0,Math.ceil(y+min(0,v,k))),y1=min(n-1,y+max(0,v,k));
   for(let j=y0;j<=y1;j++)for(let g=x0;g<=x1;g++){
    let r=((g-x)*k-(j-y)*h)/det,s=((j-y)*u-(g-x)*v)/det;
    if(r>=0&&s>=0&&r+s<=1)depth[j*n+g]=max(depth[j*n+g],z+r*(p[q+2]-z)+s*(p[l+2]-z))
   }
  }
 }
 for(let {shade,screen:p} of parts)for(let i=0;i<p.length;i+=3){
  if(depth[n*Math.round(p[i+1])+Math.round(p[i])]>p[i+2]+.047)shade[i/3]++
 }
}
for(let {geo,shade} of parts){
 let c=geo.attributes.color.array;
 for(let i=0;i<shade.length;i++){
  let a=clamp((shade[i]-11)/17);
  c[i*3]*=1-.81*a;c[i*3+1]*=1-.886*a;c[i*3+2]*=1-.89*a
 }
}
scene.background=C(0xded1c9);
scene.add(new THREE.HemisphereLight(0xfff3ea,0xffd5bb,2.27));
const sun=new THREE.DirectionalLight(0xfff2e3,1.965);
sun.position.set(4,9,7);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-6,right:6,top:8,bottom:-6,near:.1,far:29});
sun.shadow.bias=-.00025;sun.shadow.normalBias=.022;scene.add(sun);
target.set(0,3.41,0);camera.position.set(10,7.36,20);
return {size:9.81}
}







