import * as THREE from 'three';

// 붉은 단풍나무 | Autumn Japanese maple. The root collar is the local origin.
export const view = [.19,.266,1];
const {PI,cos,sin,min,max,abs,floor,sqrt}=Math;
const tau=2*PI;
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const color=(c,k=1)=>(c.isColor?c.clone():new THREE.Color(c)).multiplyScalar(k);
const blend=(a,b,t)=>color(a).lerp(color(b),t);
const lerp=(a,b,t)=>a+t*(b-a);
const mix=(a,b,t)=>a.clone().lerp(b,t);
const clamp=x=>min(1,max(0,x));
const radial=(a,r,y=0)=>V(r*cos(a),y,r*sin(a));
function randomSource(seed) {
  return function(){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  };
}

function batch(parent,name,settings) {
  const points=[],uv=[],rgb=[],wind=[],faces=[],seams=[];
  function add(p,c,w,u,v) {
    const a=wind.length;
    points.push(p.x,p.y,p.z);
    uv.push(u,v);
    rgb.push(c.r,c.g,c.b);
    wind.push(clamp(w));
    return a;
  }
  function grid(m,n,fn) {
    for(let j=0;j<=n;j++)for(let i=0;i<=m;i++){
      const k=add(...fn(i/m,j/n,i,j));
      if(i===m&&!settings.alphaTest)seams.push([k-m,k]);
      const a=k-m-2;
      if(i&&j) faces.push(a,a+1,k,k,k-1,a);
    }
  }
  function close(ring,p,c,w,reverse) {
    const j=add(p,c,w,.5,.5);
    const ids=ring.map((q,i)=>add(q,c,w,.5+.5*cos(tau*i/ring.length),.5+.5*sin(tau*i/ring.length)));
    for(let k=0;k<ring.length;k++){
      const a=ids[k],b=ids[(k+1)%ring.length];
      if(reverse) faces.push(j,b,a);
      else faces.push(j,a,b);
    }
  }
  function finish(){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setAttribute('windWeight',new THREE.Float32BufferAttribute(wind,1));
    g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
    g.setIndex(faces);
    g.computeVertexNormals();
    const normal=g.attributes.normal;
    for(const [a,b] of seams){
      const n=V(0,0,0).fromBufferAttribute(normal,a).add(V(0,0,0).fromBufferAttribute(normal,b)).normalize();
      normal.setXYZ(a,n.x,n.y,n.z);
      normal.setXYZ(b,n.x,n.y,n.z);
    }
    const material=new THREE.MeshStandardMaterial({name,vertexColors:true,...settings});
    const mesh=new THREE.Mesh(g,material);
    mesh.name=name;
    parent.add(mesh);
  }
  return {grid,close,finish};
}

// Draw four different terminal sprays into a single cutout map. Each palmate
// blade has seven individually toothed lobes with light along the raised veins.
function leafAtlas() {
  const S=512,N=2*S;
  const data=new Uint8Array(N*N*4);
  const rng=randomSource(183625);
  for(let k=0;k<data.length;k+=4){
    data[k]=228; data[k+1]=178; data[k+2]=160;
  }
  function tri(p,q,r,a,b,c){
    const x0=p[0],y0=p[1],dx1=q[0]-x0,dx2=r[0]-x0,dy1=q[1]-y0,dy2=r[1]-y0;
    const den=dx1*dy2-dx2*dy1;
    if(abs(den)<1e-6)return;
    const i0=max(0,floor(min(x0,q[0],r[0]))),j0=max(0,floor(min(y0,q[1],r[1])));
    const i1=min(N-1,max(x0,q[0],r[0])),j1=min(N-1,max(y0,q[1],r[1]));
    for(let y=j0;y<=j1;y++)for(let x=i0;x<=i1;x++){
      const u=((x-x0)*dy2-(y-y0)*dx2)/den,v=((y-y0)*dx1-(x-x0)*dy1)/den;
      if(u<-.00001||v<-.00001||u+v>1.00002)continue;
      const k=4*(x+y*N);
      for(let t=0;t<3;t++)data[k+t]=min(255,a[t]*(1-u-v)+b[t]*u+c[t]*v);
      data[k+3]=255;
    }
  }
  function line(p,q,w,h,a,b) {
    const dx=q[0]-p[0],dy=q[1]-p[1],f=1/sqrt(dx*dx+dy*dy+.0001);
    const off=(p,v)=>[p[0]-dy*f*v,p[1]+dx*f*v];
    tri(off(p,w),off(p,-w),off(q,h),a,a,b);
    tri(off(p,-w),off(q,-h),off(q,h),a,b,b);
  }
  function blade(p,angle,r,shade) {
    const ax=(a,f)=>[p[0]+sin(angle+a)*r*f,p[1]+cos(angle+a)*r*f];
    const base=[144*shade,94*shade,125*shade];
    const lobes=[-1.997,-1.32,-.654,0,.654,1.32,1.997];
    const lengths=[.435,.749,.903,1,.903,.749,.435];
    const valleys=[.134,.231,.287,.309,.309,.287,.231,.134];
    const branches=[];
    for(let j=0;j<7;j++){
      const a=lobes[j],d=lengths[j]*(.957+.067*rng()),tip=ax(a,d);
      branches.push(tip);
      const edgeLight=shade*(.94+.09*rng());
      for(const side of [-1,1]) {
        const h=(side<0?.95:1.06)*edgeLight;
        const lip=valleys[side<0?j:j+1];
        const border=[[.33,lip],[.248,d*.58],[.255,d*.699],[.194,d*.642],
          [.139,d*.775],[.142,d*.83],[.093,d*.772],[0,d]];
        const inner=[.42,.57,.63,.65,.74,.78,.84,1];
        for(let t=1;t<border.length;t++){
          const one=border[t-1],two=border[t];
          const paint=k=>[h*(175+90*k),h*(108+121*k),h*(103+74*k)];
          tri(p,ax(side*one[0]+a,one[1]),ax(side*two[0]+a,two[1]),base,paint(inner[t-1]),paint(inner[t]));
        }
      }
    }
    tri(p,ax(-2.327,.134),ax(2.327,.134),base,base,base);
    branches.forEach((q,i)=>line(p,[lerp(p[0],q[0],.89),lerp(p[1],q[1],.89)],
      i===3?1.69:1.11,.13,[255,201,118],[253,227,167]));
  }
  for(let s=0;s<4;s++){
    const pos=(x,y)=>[S*((s%2)+x),S*(floor(s/2)+y)];
    const leaves=[
      [.374,.19,-1.17,.176],[.633,.193,1.19,.182],
      [.729,.414,1.058,.226],[.267,.384,-1.013,.218],
      [.697,.646,.729,.226],[.285,.625,-.86,.231],
      [.494,.742,.036,.224],[.496,.369,-.17,.219],[.51,.558,.256,.202]
    ];
    const axis=t=>pos(.5+.024*sin(8*t+s)*t,t);
    for(let i=0;i<5;i++)line(axis(i*.15),axis((i+1)*.15),3.8-i*.52,3.26-i*.52,
      [105,83,94],[152,102,92]);
    for(const [x,y,a,r] of leaves){
      const p=pos(x+.039*(rng()-.5),y+.029*(rng()-.5));
      line(axis(y-.107),p,1.84,1.25,[123,73,84],[239,171,104]);
      blade(p,a+.395*(rng()-.5),S*r*(.922+.1*rng()),.88+.19*rng());
    }
  }
  const tex=new THREE.DataTexture(data,N,N);
  tex.name='Opposite pairs of serrated palmate leaves';
  tex.colorSpace=THREE.SRGBColorSpace;
  tex.generateMipmaps=true;
  tex.minFilter=THREE.LinearMipmapLinearFilter;
  tex.magFilter=THREE.LinearFilter;
  tex.needsUpdate=true;
  return tex;
}

function barkMap(){
  const size=256,data=new Uint8Array(size*size*4);
  for(let y=0;y<size;y++) for(let x=0;x<size;x++){
    const u=x*tau/size,v=y*tau/size;
    const s=u+.033*cos(v+3*u)+.027*sin(3*v+4*u)+.013*sin(6*v-u);
    const bands=sin(s*12+.55*sin(v))*.7+sin(27*s-v)*.29;
    const groove=clamp((bands-.57)*4);
    const raised=clamp((bands+.69)*9)*clamp((-bands-.29)*3);
    const tint=221+15*sin(6*s+v)+11*cos(20*s+5*v)+20*raised-61*groove+5*sin(59*s);
    const k=(x+y*size)*4;
    data[k]=min(255,tint+5);data[k+1]=min(255,tint);data[k+2]=min(255,tint-3);data[k+3]=255;
  }
  const tex=new THREE.DataTexture(data,size,size);
  tex.name='Fluted warm grey maple bark';
  tex.colorSpace=THREE.SRGBColorSpace;
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
  tex.generateMipmaps=true;
  tex.minFilter=THREE.LinearMipmapLinearFilter;
  tex.magFilter=THREE.LinearFilter;
  tex.needsUpdate=true;
  return tex;
}

// Parallel-transported polygon rings keep the ridges continuous around bends.
function limb(mesh,knots,sides,subdivisions,phase,anchor=0,flex=.3,root=false) {
  const pts=knots.map(p=>V(...p));
  const path=new THREE.CatmullRomCurve3(pts);
  const steps=(knots.length-1)*subdivisions,first=[],last=[];
  let along=V(0,0,1),length=0,prev;
  const rings=Array.from({length:steps+1},(_,i)=>{
    const f=i/steps,p=path.getPoint(f),d=path.getTangent(f);
    if(prev)length+=prev.distanceTo(p);
    prev=p;
    if(abs(d.dot(along))>.96)along=V(1,0,0);
    const b=d.clone().cross(along).normalize();
    along=b.clone().cross(d).normalize();
    const k=min(knots.length-2,floor(i/subdivisions));
    const r=lerp(knots[k][3],knots[k+1][3],i/subdivisions-k);
    return {p,b,w:along,r,length};
  });
  mesh.grid(sides,steps,(u,v,i,j)=>{
    const {p,b,w,r,length}=rings[j];
    const a=tau*u+phase+.42*v+.085*sin(v*6);
    const ridge=.61*cos(u*tau*5+.3*sin(6*v))+.4*cos(u*tau*3-.7*v);
    const collar=(!root&&knots[0][1]>.4)?1+.19*max(0,1-4*v)**2:1;
    const rad=collar*r*(1+ridge*(sides>8?.117:.035));
    const q=p.clone().addScaledVector(w,rad*cos(a)).addScaledVector(b,rad*sin(a));
    if(root)q.y=max(0,q.y);
    if(j===0&&p.y===0)q.y=0;
    if(i<sides){if(j===0)first.push(q);if(j===steps)last.push(q);}
    const hue=blend(0x5a3e3b,0x966650,.35+.26*sin(a*3+.4*v)+.14*cos(v*8+phase));
    if(!root)hue.lerp(color(0xad5438),clamp(.8-r*10)*.65);
    const val=(.9+.37*ridge+.13*cos(3*v+phase)+.11*sin(8*v+phase))*(.72+.38*clamp(q.y/.52));
    return [q,color(hue,val),lerp(anchor,flex,v),u,length*.91];
  });
  mesh.close(first,pts[0],color(0x533b38),anchor,true);
  mesh.close(last,pts.at(-1),color(0x713b2a),flex,false);
  return pts.at(-1);
}

function spray(leaves,rng,p,ang,scale,tilt,warmth,baseWind) {
  const l=(.612+rng()*.19)*scale;
  const spread=l*(.96+.21*rng());
  const dir=radial(ang,cos(tilt),sin(tilt));
  const side=radial(ang+PI*.5,1).applyAxisAngle(dir,1.06*(rng()-.5));
  const normal=side.clone().cross(dir).normalize();
  const curl=l*(.225+.246*rng()),droop=l*(.134+.24*rng());
  const skew=.18*(rng()-.5);
  const atlas=floor(rng()*4);
  const red=blend(0x891331,0xde201a,clamp(1.29*warmth+.008));
  const front=blend(red,0xff942c,clamp((warmth-.632)*2.26));
  const rear=blend(0x5f0c2d,0xb5211e,clamp(warmth));
  leaves.grid(2,3,(u,v)=>{
    const q=(u-.5)*2,arch=sin(PI*v);
    const a=p.clone().addScaledVector(dir,l*v)
      .addScaledVector(side,.5*q*spread*(.715+.284*arch)+skew*v*l)
      .addScaledVector(normal,curl*(.57*arch-.31*q*q)-droop*v*v);
    const light=.82+.135*q+.115*arch+.06*sin(ang);
    const c=color(blend(rear,front,clamp(.14+v*.96)),light);
    return [a,c,lerp(baseWind,1,v),(.004+.992*u+atlas%2)*.5,(.004+.992*v+floor(atlas/2))*.5];
  });
}

// Branches fan out into flattened crowns at different heights. Perimeter
// sprays hang lower than the crown, leaving spaces below the lower boughs.
function tuft(stems,leaves,rng,p,a,size,warmth,wind) {
  const count=size>.96?5:4;
  for(let j=0;j<count;j++){
    const alpha=a+j*2.39996+.65*(rng()-.5);
    const r=size*(j===0?.072:.246+.213*rng());
    const h=size*(j===0?.434:.094+.218*rng());
    const q=p.clone().add(radial(alpha,r,h));
    const elbow=mix(p,q,.5).add(radial(alpha+PI*.5,(rng()-.5)*.094,.044));
    const endWind=.56+.094*rng();
    limb(stems,[[...p.toArray(),.024*size],[...elbow.toArray(),.015*size],
      [...q.toArray(),.006]],5,1,alpha,wind,endWind);
    const tips=j===0?7:6;
    for(let t=0;t<tips;t++){
      const phi=alpha+t*tau/tips+.42*(rng()-.5);
      const elev=(j===0?.25:.097)+.79*(rng()-.5)-.29*cos(phi-alpha);
      const sun=warmth+.255*elev+.26*(rng()-.5)+(j===0?.158:-.038);
      spray(leaves,rng,q,phi,size*(.84+.219*rng()),elev,sun,endWind);
    }
  }
}

export function createProp(){
  const tree=new THREE.Group();
  tree.name='붉은 단풍나무';
  const rng=randomSource(523401);
  const bole=batch(tree,'Old maple bark and buttress roots',{roughness:.92,map:barkMap()});
  const stems=batch(tree,'Red-brown yearling twigs',{roughness:.84});
  const leaves=batch(tree,'Autumn maple | vermilion and wine leaves',{
    map:leafAtlas(),alphaTest:.39,side:THREE.DoubleSide,roughness:.87,
    emissive:0x651024,emissiveIntensity:.112
  });
  // A low forking trunk with a continuous, gently twisting line of growth.
  const axis=[
    [0,0,0,.346],[-.005,.123,.012,.273],[-.058,.377,-.018,.23],
    [-.206,.693,-.026,.201],[-.247,.975,.002,.193],[-.127,1.241,.03,.182],
    [.089,1.533,-.036,.163],[.283,1.871,-.064,.142],[.325,2.169,.034,.118],
    [.265,2.408,.039,.093],[.031,2.784,-.015,.069],[-.063,3.076,-.079,.048],
    [.132,3.475,-.063,.026]
  ];
  const top=limb(bole,axis,15,2,.083,0,.33);
  for(let i=0;i<7;i++){
    const a=i*tau/7+.28*(rng()-.5),d=.556+.18*rng(),h=.237+.134*rng();
    const b=a+.27*(rng()-.5);
    const root=[
      [...radial(a,.133,h).add(V(-.039,0,0)).toArray(),.117],
      [...radial(a,.248,.134).toArray(),.122],
      [...radial(b,.367,.072).toArray(),.083],
      [...radial(b+.15,d*.831,.021).toArray(),.048],
      [...radial(b+.24,d,.002).toArray(),.007]
    ];
    limb(bole,root,7,2,a,0,0,true);
  }
  limb(bole,[[.011,.192,.126,.079],[.091,.136,.253,.079],[.107,.055,.355,.059],
    [.068,.024,.481,.034],[.056,.001,.572,.006]],7,2,.43,0,0,true);
  const tips=[];
  function bough(k,scale,warmth,flex=.355){
    const sideCount=k[0][3]>.072?9:6;
    const p=limb(bole,k,sideCount,sideCount>6?3:2,rng()*3,.074*k[0][1],flex);
    tips.push([p,Math.atan2(p.z,p.x),scale,warmth,flex]);
  }
  // The long low bough bends out to the left, then turns upwards.
  bough([[-.232,.887,0,.122],[-.554,1.222,.109,.107],[-.925,1.428,.169,.085],
    [-1.286,1.502,.258,.073],[-1.67,1.671,.176,.047],[-1.977,1.965,.319,.025]],.946,.434);
  bough([[-1.24,1.493,.243,.055],[-1.471,1.559,.541,.046],[-1.634,1.703,.914,.025]],.779,.317);
  bough([[-.653,1.28,.132,.065],[-.819,1.618,.163,.05],[-.877,1.92,.431,.036],
    [-1.036,2.118,.662,.023]],.842,.482);
  bough([[-.046,1.402,.006,.092],[-.392,1.787,-.38,.082],[-.649,2.015,-.578,.066],
    [-1.095,2.16,-.749,.05],[-1.511,2.463,-.885,.03]],1.043,.553);
  bough([[-.88,2.105,-.684,.049],[-.922,2.281,-1.16,.035],[-.882,2.563,-1.573,.022]],.838,.497);
  // A higher, more upright right fork and a down-swept spray above the path.
  bough([[.062,1.51,-.038,.112],[.552,1.813,.042,.102],[.964,2.002,.227,.083],
    [1.344,2.067,.245,.069],[1.801,2.32,.168,.051],[2.146,2.359,.247,.024]],.964,.61);
  bough([[1.3,2.064,.247,.052],[1.566,2.106,.539,.04],[1.914,1.997,.709,.031],
    [2.136,2.072,.864,.016]],.685,.364);
  bough([[.832,1.944,.175,.059],[1.069,2.269,.461,.043],[1.134,2.58,.733,.024]],.886,.645);
  bough([[1.211,2.057,.241,.051],[1.394,2.245,-.16,.044],[1.648,2.446,-.493,.036],
    [1.764,2.67,-.817,.021]],.862,.537);
  bough([[.116,1.592,-.042,.079],[.358,1.861,-.53,.061],[.864,1.979,-.823,.053],
    [1.156,2.123,-1.353,.026]],.938,.454);
  bough([[.292,1.814,-.08,.074],[.181,2.083,-.507,.068],[.206,2.441,-.961,.048],
    [.18,2.676,-1.396,.027]],1,.591);
  // Reaching limbs on the near side leave windows through the crown.
  bough([[-.21,1.016,.026,.082],[-.138,1.312,.421,.063],[.18,1.537,.785,.052],
    [.434,1.633,1.163,.046],[.827,1.723,1.488,.022]],.827,.496);
  bough([[.18,1.537,.785,.042],[-.206,1.601,1.069,.033],[-.512,1.891,1.371,.018]],.643,.41);
  bough([[.307,2.089,.019,.079],[.52,2.365,.48,.066],[.376,2.551,.846,.047],
    [.398,2.839,1.396,.021]],.917,.533);
  bough([[.313,2.174,.037,.076],[.019,2.43,.206,.064],[-.377,2.544,.432,.051],
    [-.659,2.876,.77,.025]],.89,.641);
  // Broad upper canopy, with the brightest foliage at the ends of the leaders.
  bough([[.217,2.504,.042,.081],[-.298,2.723,-.199,.071],[-.685,2.743,-.192,.056],
    [-1.081,2.991,-.183,.037],[-1.398,3.045,-.12,.023]],.849,.684);
  bough([[-.49,2.736,-.16,.047],[-.689,3.048,-.434,.037],[-.691,3.336,-.573,.021]],.946,.775);
  bough([[.268,2.342,0,.084],[.623,2.659,-.181,.076],[.986,2.787,-.115,.056],
    [1.247,2.94,.069,.039],[1.627,3.065,.096,.022]],.832,.654);
  bough([[.747,2.718,-.161,.056],[.886,3.017,-.543,.043],[1.065,3.229,-.77,.024]],.968,.573);
  bough([[-.041,3.04,-.058,.051],[.231,3.221,.321,.044],[.613,3.339,.463,.024]],.818,.747);
  tips.push([top,.309,1.02,.745,.33]);
  for(const args of tips) tuft(stems,leaves,rng,...args);
  // Small side shoots break up the exposed stretches of older wood.
  for(const [stem,a,hue] of [
    [[[-1.26,1.497,.255,.033],[-1.498,1.491,.064,.022],[-1.728,1.549,-.095,.01]],3.48,.25],
    [[[1.32,2.061,.25,.029],[1.503,2.067,.001,.018],[1.745,1.938,-.092,.009]],.16,.38],
    [[[-.672,2.025,-.585,.038],[-.913,2.136,-.484,.024],[-1.242,2.198,-.263,.009]],2.9,.47],
    [[[1.247,2.94,.069,.027],[1.282,2.842,.245,.017],[1.374,2.829,.558,.009]],1.1,.52]
  ]){
    const p=limb(stems,stem,5,2,a,.29,.56);
    for(let j=-2;j<=2;j++)spray(leaves,rng,p,a+.91*j,.578,.04+.185*sin(6*a+j),hue,.56);
  }
  [bole,stems,leaves].forEach(m=>m.finish());
  return tree;
}
