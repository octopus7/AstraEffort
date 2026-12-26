import * as THREE from 'three';

// Cold courtyard cooking hearth. The stoking opening faces +Z.
export const view = [.37,.683,1];

const {PI,sin,cos,abs,pow,sqrt,min,max,floor}=Math;
const TAU=2*PI;
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const color=c=>c.isColor?c:new THREE.Color(c);
const shade=(c,k)=>color(c).clone().multiplyScalar(k);
const blend=(a,b,t)=>color(a).clone().lerp(color(b),t);
const mix=(a,b,t)=>a+(b-a)*t;
const sat=x=>min(1,max(0,x));
const ease=x=>x*x*(3-2*x);
const polar=(a,y,r)=>V(r*sin(a),y,r*cos(a));

function randomSource(seed) {
  return ()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
}

function firedSurface() {
  const w=384, data=new Uint8Array(w*w*4);
  const rand=randomSource(946);
  const size=256;
  const cells=Array.from({length:size*size},rand);
  const n=(x,y,f)=>{
    const a=floor(x*f),b=floor(y*f),u=ease(x*f-a),v=ease(y*f-b);
    const x0=a&255, x1=((a+1)%f)&255, y0=(b&255)*size, y1=(((b+1)%f)&255)*size;
    return mix(mix(cells[x0+y0],cells[x1+y0],u),mix(cells[x0+y1],cells[x1+y1],u),v);
  };
  for(let j=0;j<w;j++) for(let i=0;i<w;i++) {
    const x=i/w,y=j/w,p=(i+j*w)*4;
    const coarse=n(x,y,6), grain=n(x,y,89), pits=n(x,y,144),wash=n(x,y,17);
    const v=min(248,180+32*coarse+19*wash+19*grain+11*rand()-(pits>.79&&grain<.4?31:0));
    data[p]=v+5*wash;
    data[p+1]=v;
    data[p+2]=v-6*wash;
    data[p+3]=255;
  }
  const map=new THREE.DataTexture(data,w,w,THREE.RGBAFormat);
  map.name='Pitted clay • wood ash and lime inclusions';
  map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.magFilter=THREE.LinearFilter;
  map.minFilter=THREE.LinearMipmapLinearFilter;
  map.generateMipmaps=true;
  map.colorSpace=THREE.SRGBColorSpace;
  map.needsUpdate=true;
  return map;
}

export function createProp() {
  const root=new THREE.Group();
  root.name='재가 남은 화덕';
  const rand=randomSource(55814);
  const batches=[];
  const batch=(name,roughness)=>{
    const b={name,roughness,pos:[],uv:[],col:[],round:[]};
    batches.push(b);
    return b;
  };
  const firebrick=batch('Hand pressed firebrick • iron oxide and soot',.85);
  const cap=batch('Smoked sandstone • cooking ledge and keystone',.86);
  const mortar=batch('Refractory clay and old lime pointing',.95);
  const ash=batch('Cold ash • pale burnt wood and cinders',1);
  const char=batch('Cracked charcoal • brown heartwood and ashen bark',.92);
  function tri(b,p,q,r,a,c=a,d=a) {
    for(const [v,tint] of [[p,a],[q,c],[r,d]]) {
      const c=color(tint);
      b.pos.push(v.x,v.y,v.z);
      b.uv.push(1.48*v.x+.68*v.y+.29*v.z,1.39*v.z-.96*v.y+.13*v.x);
      b.col.push(c.r,c.g,c.b);
    }
  }
  function quad(b,a,c,d,e,ca,cc=ca,cd=ca,ce=ca) {
    tri(b,a,c,d,ca,cc,cd);tri(b,a,d,e,ca,cd,ce);
  }
  function curvedFace(b,p,q,r,c,d,e,side) {
    const k=b.pos.length/3,mid=Math.atan2(r.x,r.z);
    tri(b,p,q,r,c,d,e);
    for(let i=0;i<3;i++) {
      const point=[p,q,r][i];
      const theta=Math.atan2(point.x,point.z);
      const turn=Math.atan2(sin(theta-mid),cos(theta-mid));
      const normal=mid+.81*turn;
      b.round.push([k+i,side*sin(normal),0,side*cos(normal)]);
      b.uv[2*(k+i)]=.76*(mid+turn);
      b.uv[2*(k+i)+1]=point.y*1.42;
    }
  }
  function slab(a0,a1,r0,r1,y0,y1,base,n=56) {
    const pt=(i,y,r)=>polar(mix(a0,a1,i/n),y,r);
    for(let j=0;j<n;j++) {
      const k=j+1,op=pt(j,y0,r1), oq=pt(k,y0,r1),ot=pt(k,y1,r1),os=pt(j,y1,r1);
      const ip=pt(j,y0,r0),iq=pt(k,y0,r0),it=pt(k,y1,r0),is=pt(j,y1,r0);
      quad(mortar,op,oq,ot,os,base);
      if (r0>0) {
        quad(mortar,iq,ip,is,it,0x373134);
        quad(mortar,os,ot,it,is,base);
        quad(mortar,oq,op,ip,iq,base);
      } else {
        tri(mortar,os,ot,is,base);
        tri(mortar,oq,op,ip,base);
      }
    }
    if(a1-a0<TAU-.001) {
      for(const k of [0,n]) {
        const arr=[pt(k,y0,r0),pt(k,y0,r1),pt(k,y1,r1),pt(k,y1,r0)];
        if(!k)arr.reverse();
        quad(mortar,...arr,base);
      }
    }
  }
  slab(0,TAU,0,.544,0,.043,0x67574c);
  slab(.421,TAU-.421,.379,.546,.02,.144,0x674e43);
  slab(.601,TAU-.601,.375,.546,.125,.321,0x665147);
  slab(0,TAU,.375,.552,.316,.393,0x5a4940);

  // The outlines live on a cylinder. The front opening uses wedge-shaped
  // voussoirs so the soot-stained intrados is visible from ground level.
  function masonry(b,outline,ri,ro,base,bevel,overFire=false) {
    const center=outline.reduce((s,p)=>[s[0]+p[0]/4,s[1]+p[1]/4],[0,0]);
    const pts=[];
    for(let i=0;i<4;i++) {
      const a=outline[i],prev=outline[(i+3)%4],next=outline[(i+1)%4];
      const toward=(q,d)=>{
        const t=min(.31,d/Math.hypot((a[0]-q[0])*.51,a[1]-q[1]));
        return [mix(a[0],q[0],t),mix(a[1],q[1],t)];
      };
      const cut=bevel*(.69+.91*rand());
      const p=toward(prev,cut),q=toward(next,cut);
      pts.push(p,[mix((p[0]+q[0])*.5,a[0],.58),mix((p[1]+q[1])*.5,a[1],.58)],q);
      if(abs(a[0]-next[0])>.25) for(const t of [.28,.56,.81]) {
        pts.push([mix(a[0],next[0],t),mix(a[1],next[1],t)]);
      }
    }
    const spanA=max(...outline.map(p=>p[0]))-min(...outline.map(p=>p[0]));
    const spanY=max(...outline.map(p=>p[1]))-min(...outline.map(p=>p[1]));
    const attr=pts.map(()=>[rand(),rand(),rand()]);
    const layers=[[ri,1.07,.32],[ri+.38*bevel,.28,.46],[ri+1.44*bevel,.06,.69],
      [mix(ri,ro,.36),.01,.92],[ro-1.23*bevel,.04,1.1],[ro-.36*bevel,.29,1.16],[ro,1.06,.99]];
    const res=layers.map(([r,s,lum],j)=>pts.map(([a,y],k)=>{
      const [chip,variation,patina]=attr[k];
      const cut=bevel*(s+.082+.15*chip+.51*s*(chip>.93?1:0));
      const da=min(.39,cut*2/(spanA*.50));
      const dy=min(.39,cut*2/spanY);
      const rad=r+bevel*(variation-.5)*.24;
      const pos=polar(mix(a,center[0],da),mix(y,center[1],dy),rad);
      const inFire=sat((.463-rad)*10+(.48-patina)*.18);
      const throat=overFire?sat((.267-pos.y)*4+.32):0;
      const low=sat((.1-pos.y)*8);
      const c=shade(base,lum*(.907+.16*variation+.053*chip));
      c.lerp(color(0x332e31),min(.93,inFire*.86+throat*.55));
      c.lerp(color(0x59483c),low*.55);
      return {pos,c};
    }));
    for(let i=0;i<pts.length;i++) {
      const k=(i+1)%pts.length;
      for(let j=1;j<res.length;j++){
        const a=res[j-1][i],c=res[j-1][k],d=res[j][k],e=res[j][i];
        quad(b,a.pos,c.pos,d.pos,e.pos,a.c,c.c,d.c,e.c);
      }
      const u=res.at(-1)[i],v=res.at(-1)[k],p=res[0][i],q=res[0][k];
      const outer=polar(center[0],center[1],ro+.001);
      curvedFace(b,u.pos,v.pos,outer,u.c,v.c,shade(base,overFire?.84:.99),1);
      curvedFace(b,q.pos,p.pos,polar(center[0],center[1],ri),q.c,p.c,0x332d31,-1);
    }
  }
  const fired=[0xac5337,0x8c402e,0xb7643d,0x9a503a,0x974a34,0xb35d40,0x8e493b];
  const rock=[0xaca08c,0xa59681,0xa39078,0xb6a88d,0xa39380];
  for(let course=0;course<2;course++) {
    const start=course===0?.415:.591;
    const n=course===0?13:11;
    const divisions=Array.from({length:n+1},(_,k)=>mix(start,TAU-start,k/n)+
      (k>0&&k<n?.036*(rand()-.5):0));
    for(let j=0;j<n;j++) {
      const left=divisions[j]+.0055,right=divisions[j+1]-.0055;
      const y0=course===0?.014:.147,y1=course===0?.141:.313;
      masonry(firebrick,[[left,y0],[right,y0],[right,y1],[left,y1]],
        .36+.009*rand(),.562+.011*rand(),fired[(j*3+course)%fired.length],.012);
    }
  }
  const extrados=[[-.59,.145],[-.59,.311],[-.366,.312],[-.121,.313],[.121,.313],
    [.366,.312],[.59,.311],[.59,.145]];
  const inner=i=>{
    const a=PI*(i/7-.5);
    return [.409*sin(a),.144+.098*cos(a)];
  };
  for(let i=0;i<7;i++) {
    const shape=[inner(i),inner(i+1),extrados[i+1],extrados[i]];
    if(i===3) masonry(cap,shape,.351,.586,0xc7a77b,.009,true);
    else masonry(firebrick,shape,.356,.574,fired[(i+2)%7],.0088,true);
  }
  const courses=12;
  for(let i=0;i<courses;i++) {
    const a=(i-.5)*TAU/courses+.006,b=(i+.5)*TAU/courses-.006;
    const y=.419+.01*(rand()-.5);
    masonry(cap,[[a,.318],[b,.318],[b,y],[a,y]],.349+.012*rand(),.588+.009*rand(),
      rock[(i*2)%5],.014);
  }

  function level(x,z) {
    const dist=Math.hypot(x,z);
    const throat=ease(sat((z-.094)/.294))*ease(sat((.247-abs(x))/.111));
    const ripple=.013*sin(34*x+7*z)+.009*cos(31*z-13*x)+.006*sin(53*z+41*x);
    const bed=max(.046,.264-.133*dist+.016*cos(17*x-11*z)+ripple-.142*throat);
    return mix(bed,.044,ease(sat((z-.423)/.105)));
  }
  // The hearth is cold. The loose ash slopes out through the rake opening.
  const rows=17, seg=61;
  const powder=[];
  for(let j=0;j<=rows;j++){
    const ring=[];
    for(let i=0;i<seg;i++) {
      const a=TAU*i/seg;
      const toe=ease(sat((.414-min(a,TAU-a))/.141));
      const r=(.386+.148*toe)*(j===0?0:j===rows?1:(j+.43*(rand()-.5))/rows);
      const x=r*sin(a),z=r*cos(a);
      const h=level(x,z);
      const c=blend(0x625e60,0xbcb7ab,sat(.46+10*(h-.223)+.55*(rand()-.5)));
      c.lerp(color(0x3c3538),.48*ease(sat((r-.26)/.098))*(1-toe));
      c.lerp(color(0xb0a898),.65*toe*sat((r-.35)/.21));
      ring.push({p:V(x,h,z),c});
    }
    powder.push(ring);
  }
  for(let i=0;i<seg;i++) {
    const k=(i+1)%seg;
    for(let j=1;j<=rows;j++) {
      const a=powder[j][i],b=powder[j][k],c=powder[j-1][k],d=powder[j-1][i];
      if(j===1)tri(ash,a.p,b.p,c.p,a.c,b.c,c.c);
      else quad(ash,a.p,b.p,c.p,d.p,a.c,b.c,c.c,d.c);
    }
    const a=powder[rows][i],b=powder[rows][k];
    quad(ash,V(a.p.x,.04,a.p.z),V(b.p.x,.04,b.p.z),b.p,a.p,0x3c393b,0x39363a,b.c,a.c);
  }
  // Thick bark scales split along the grain. Irregular ends show the last
  // brown heartwood inside the darker char and the trace of a growth ring.
  function emberStick(start,end,r,segments) {
    const axis=end.clone().sub(start).normalize();
    const u=axis.clone().cross(V(0,1,0)).normalize();
    const v=axis.clone().cross(u);
    const n=13;
    const ends=Array.from({length:n},()=>[rand()*.156-.072,rand()*.156+.911,.81+.26*rand()]);
    const scatter=Array.from({length:n},()=>Array.from({length:segments+1},
      ()=>[rand()-.5,rand()-.5,rand()-.5]));
    function point(i,t,k=1) {
      const [a,b,scale]=ends[(i+n)%n];
      const [skew,burr,erosion]=scatter[(i+n)%n][Math.round(t*segments)];
      const tilt=mix(a,b,t)+(t>0&&t<1?.73*skew/segments:0);
      const q=(i+.57*burr)*TAU/n+.21*t;
      const size=r*scale*k*(1-.12*t+.084*sin(7*t+2*q)+.215*erosion);
      return start.clone().lerp(end,tilt).addScaledVector(u,cos(q)*size).addScaledVector(v,sin(q)*size);
    }
    for(let i=0;i<n;i++) {
      const k=i+1;
      for(let j=0;j<segments;j++) {
        const s=j/segments,t=(j+1)/segments;
        quad(char,point(i,s,.94),point(k,s,.94),point(k,t,.94),point(i,t,.94),0x211c21);
        const stoneColor=blend(0x211e24,0x554b48,rand()*.63);
        const h=rand();
        if(h<.065) continue;
        const edge=shade(stoneColor,.47);
        const c=h>.76?blend(stoneColor,0x938a81,.46):stoneColor;
        const raised=[point(i,s,1.05),point(k,s,1.05),point(k,t,1.05),point(i,t,1.05)];
        const middle=raised.reduce((a,p)=>a.add(p),V(0,0,0)).multiplyScalar(.25);
        const cover=raised.map(p=>p.clone().lerp(middle,rand()*.17+.054));
        const lower=[point(i,s,.923),point(k,s,.923),point(k,t,.923),point(i,t,.923)];
        for(let l=0;l<4;l++){
          const next=(l+1)%4;
          quad(char,lower[l],lower[next],cover[next],cover[l],edge,edge,c,shade(c,.88));
        }
        quad(char,...cover,c,shade(c,1.19),shade(c,.84),h>.87?0x9d9384:c);
      }
      for(const t of [0,1]){
        const a=t?i:k,b=t?k:i;
        const p=t?end:start;
        const rings=[[.95,0x282326],[.76,0x4a3431],[.63,0x83553a],[.46,0x55392b],[.39,0x966442]];
        for(let j=1;j<rings.length;j++){
          const [r0,c0]=rings[j-1],[r1,c1]=rings[j];
          quad(char,point(a,t,r0),point(b,t,r0),point(b,t,r1),point(a,t,r1),
            c0,c0,c1,c1);
        }
        tri(char,point(a,t,.39),point(b,t,.39),p,0x634435,0x98664a,0x382a2b);
      }
    }
  }
  emberStick(V(-.233,.262,-.121),V(.134,.239,.15),.062,7);
  emberStick(V(.242,.246,-.112),V(-.148,.357,.037),.056,7);
  emberStick(V(-.257,.25,.097),V(-.174,.237,.219),.042,4);
  emberStick(V(-.068,.085,.35),V(.067,.067,.425),.023,4);

  function chunk(x,z,w,coal) {
    const h=level(x,z)-.005;
    const yaw=TAU*rand(),k=.48+.42*rand();
    const n=5+floor(3*rand());
    const dark=coal?0x28232a:0x76716e;
    const light=coal?blend(0x342e31,0x716665,rand()):blend(0xaaa398,0xdad4c8,rand());
    const top=V(x+.17*w,h+w*(.55+.46*rand()),z+.04*w);
    const ring=[],base=[];
    for(let i=0;i<n;i++){
      const a=TAU*i/n;
      const dx=cos(a)*(.67+.54*rand()),dz=sin(a)*k*(.79+.29*rand());
      const u=(dx*cos(yaw)-dz*sin(yaw))*w, v=(dx*sin(yaw)+dz*cos(yaw))*w;
      const taper=.61+.31*rand();
      base.push(V(x+u,max(.038,min(level(x+u,z+v)-.005,h-w*.64)),z+v));
      ring.push(V(x+u*taper,h+w*(.21+rand()*.43),z+v*taper));
    }
    for(let j=0;j<n;j++) {
      const k=(j+1)%n;
      quad(coal?char:ash,base[k],base[j],ring[j],ring[k],dark,dark,light,shade(light,.73));
      tri(coal?char:ash,ring[k],ring[j],top,light,shade(light,.91),shade(light,1.17));
    }
  }
  for(let i=0;i<116;i++) {
    const angle=TAU*rand(),r=.329*sqrt(rand());
    const x=sin(angle)*r,z=cos(angle)*r;
    const coal=i<59;
    const width=coal?.012+.039*pow(rand(),1.9):.008+.017*rand();
    chunk(x,z,width,coal);
  }
  for(let i=0;i<17;i++) chunk((rand()-.5)*.226,.376+.123*rand(),.008+.015*rand(),i%3!==0);

  const texture=firedSurface();
  for(const b of batches) {
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(b.pos,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(b.col,3));
    geo.computeVertexNormals();
    for(const [index,x,y,z] of b.round) geo.attributes.normal.setXYZ(index,x,y,z);
    const mat=new THREE.MeshStandardMaterial({name:b.name,roughness:b.roughness,
      metalness:0,vertexColors:true,map:texture});
    const mesh=new THREE.Mesh(geo,mat);
    mesh.name=b.name;
    root.add(mesh);
  }
  return root;
}
