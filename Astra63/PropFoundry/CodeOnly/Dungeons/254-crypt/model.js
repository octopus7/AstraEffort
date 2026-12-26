import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// 녹슨 감옥 침상. A 2.04 m single bunk, head at -X, floor at y=0.
// Leave room along the +Z side for the end of the folded blanket.
export const view = [ .81, .76, 1.08 ];

const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const C=c=>new THREE.Color(c);
const {sin,cos,abs,min,max,PI,exp}=Math;
const clamp=t=>min(1,max(0,t));

export function createProp(){
  const root = new THREE.Group();
  root.name='녹슨 감옥 침상';
  const sets=[];
  let seed=12941;
  const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function surface(name,roughness,metalness=0){
    const p=[],n=[],c=[],u=[],idx=[];
    const geometry=new THREE.BufferGeometry(),mat=new THREE.MeshStandardMaterial({
      name,roughness,metalness,side:THREE.DoubleSide,vertexColors:true});
    const mesh=new THREE.Mesh(geometry,mat);
    mesh.name=name;
    root.add(mesh);
    const insert=(g,col)=>{
      const off=p.length/3;
      const A=g.attributes;
      for(let i=0;i<A.position.count;i++){
        const pt=V().fromBufferAttribute(A.position,i),nn=V().fromBufferAttribute(A.normal,i);
        const shade=(typeof col==='function')?col(pt,nn,i):C(col);
        p.push(...pt.toArray());n.push(...nn.toArray());c.push(shade.r,shade.g,shade.b);
        u.push(A.uv.getX(i),A.uv.getY(i));
      }
      if(g.index)for(const a of g.index.array)idx.push(off+a);
      else for(let i=0;i<A.position.count;i++)idx.push(off+i);
      g.dispose();
    };
    sets.push(()=>{
      for(const [key,array,d] of [['position',p,3],['normal',n,3],['color',c,3],['uv',u,2]])
        geometry.setAttribute(key,new THREE.Float32BufferAttribute(array,d));
      geometry.setIndex(idx);
    });
    return insert;
  }
  const iron=surface('Flaking red oxide and cast iron',.67,.39);
  const bolt=surface('Battered steel fasteners',.48,.65);
  const wood=surface('Old hardwood bed slats',.84);
  const cloth=surface('Stained linen ticking and cotton thread',.96);
  const wool=surface('Faded petrol wool and darned twill',.97);

  function box(add,p,w,h,d,bevel,color){
    const g = new RoundedBoxGeometry(w,h,d,1,bevel);
    add(g.translate(...p.toArray()),color);
  }
  function cylinder(add,a,b,r,color,k=9){
    const axis=b.clone().sub(a);
    const g=new THREE.CylinderGeometry(r,r,axis.length(),k,add===iron?Math.ceil(axis.length()/.055):1);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),axis.normalize()));
    add(g.translate(...a.clone().lerp(b,.5).toArray()),color);
  }
  function ball(add,p,w,h,d,col){
    add(new THREE.SphereGeometry(1,7,4).scale(w,h,d).translate(...p.toArray()),col);
  }
  function line(add,path,rad,col,k=path.length*2,closed=false,sides=6){
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path,closed),k,rad,sides,closed),col);
  }
  function grid(add,nu,nv,point,color){
    const p=[],uv=[],t=[],g=new THREE.BufferGeometry();
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
      const u=i/nu,v=j/nv;
      p.push(...point(u,v).toArray());uv.push(u,v);
      if(i&&j){const k=j*(nu+1)+i;t.push(k-nu-2,k-1,k,k-nu-2,k,k-nu-1);}
    }
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(t);g.computeVertexNormals();
    add(g,typeof color==='function'?(p,n,i)=>color(p,uv[i*2],uv[i*2+1],n):color);
  }
  function rust(p,n){
    const {x,y,z}=p;
    const v=.32*sin(x*35+y*10+z*41)+.26*cos(z*23-y*37+x*25)+.27*sin(x*18-y*71+z*13)+r()*.27;
    const col=C(0x333337).lerp(C(0x76341f),clamp(v*1.8+.38)).lerp(C(0xb35a2b),clamp(v*2-.64));
    col.lerp(C(0x71321f),clamp(.73-y*5));
    return col.multiplyScalar(.8+.18*n.y+r()*.22);
  }
  function slat(p){
    const {x,y,z}=p;
    return C(0x624331).multiplyScalar(.75+.12*sin(x*92+sin(z*3))+.1*cos(y*58+z*4)+r()*.16);
  }
  // A continuous hoop at each end. Shoulders bend into the legs, held to
  // the side rails by overlapping plates with visible peened bolts.
  for(const side of [-1,1]){
    const x=side*.99, height=side<0?.82:.594;
    const hoop=[];
    for(let i=0;i<8;i++)hoop.push(V(x,.018+(height-.111)*i/7,-.437));
    for(let i=1;i<6;i++)hoop.push(V(x,height-.093+.093*sin(PI*i/10),-.344-.093*cos(PI*i/10)));
    for(let i=1;i<8;i++)hoop.push(V(x,height,-.344+.688*i/8));
    for(let i=5;i>=0;i--)hoop.push(V(x,height-.093+.093*sin(PI*i/10),.344+.093*cos(PI*i/10)));
    for(let i=6;i>=0;i--)hoop.push(V(x,.018+(height-.111)*i/7,.437));
    line(iron,hoop,.024,rust,55,false,10);
    cylinder(iron,V(x,.37,-.435),V(x,.37,.435),.018,rust,10);
    for(const z of [-.437,.437]){
      const front=Math.sign(z);
      cylinder(iron,V(x,0,z),V(x,.041,z),.033,rust,12);
      cylinder(iron,V(x,.038,z),V(x,.052,z),.028,rust,12);
      cylinder(iron,V(x,.349,z),V(x,.392,z),.029,rust,12);
      box(iron,V(x-side*.058,.309,z),.15,.087,.068,.008,rust);
      for(const dx of [0,-side*.098]){
        const a=V(x+dx,.312,z+front*.032),b=a.clone().add(V(0,0,front*.009));
        cylinder(bolt,a,b,.016,0x97715b,8);
        cylinder(bolt,b,b.clone().add(V(0,0,front*.007)),.0105,0x58443b,6);
      }
    }
    for(let j=-2;j<=2;j++){
      const z=j*.146;
      cylinder(iron,V(x,.377,z),V(x,height-.008,z),.011,rust,8);
      for(const y of [.392,height-.028])
        cylinder(iron,V(x,y-.01,z),V(x,y+.01,z),.015,rust,8);
    }
    box(iron,V(x,.302,0),.036,.069,.87,.007,rust);
    box(iron,V(0,.307,side*.438),1.96,.065,.039,.007,rust);
    box(iron,V(0,.285,side*.407),1.96,.023,.062,.006,rust);
    // Oxide blooms follow the lower lip where water collects.
    for(const [x,w,h] of [[-.817,.104,.011],[-.69,.021,.007],[-.37,.11,.008],[-.316,.051,.013],[.16,.052,.007],[.44,.15,.009],[.75,.109,.007],[.85,.024,.004]]){
      const z=side*(.4579+r()*.0005);
      grid(iron,13,3,(u,v)=>V(x+w*(u*2-1),.301+.008*sin(7*x)+h*(v*2-1)*(.73+r()*.44)*sin(.13+u*2.82),z),
        (p,u,v)=>C(0xbe5924).lerp(C(0x6c2f1a),.14+.65*v+.13*cos(11*u)));
    }
  }
  for(let i=0;i<12;i++){
    const x=-.886+i*.161;
    box(wood,V(x,.314,0),.123,.032,.834,.005,slat);
  }

  // Perimeter of a stretched, rounded rectangle. Reuse the actual contour
  // for piping, ticking and face boundaries so seams follow the stuffing.
  function contour(u,v,w,d,radius){
    const x=(u*2-1)*w,z=(v*2-1)*d;
    const sx=max(0,abs(x)-(w-radius)),sz=max(0,abs(z)-(d-radius));
    const scale=(sx&&sz)?max(sx,sz)/Math.hypot(sx,sz):1;
    return [x-Math.sign(x)*sx*(1-scale),z-Math.sign(z)*sz*(1-scale)];
  }
  function rim(t){
    const a=4*t;
    return a<1?[a,0]:a<2?[1,a-1]:a<3?[3-a,1]:[0,4-a];
  }
  const tufts=[];
  for(let i=0;i<5;i++)for(let j=0;j<3;j++)tufts.push([-.70+.35*i,-.243+.243*j]);
  function stains(p){
    const {x,y,z}=p;
    const w=sin(19*x+sin(z*21))+cos(z*17+x*6)+sin(z*31+x*21+cos(y*42));
    return .93+.045*w+.02*sin(53*x+57*z);
  }
  function mattress(u,v){
    const [x,z]=contour(u,v,.943,.414,.098);
    let y=.484+.012*cos(PI*(u-.5))*cos(PI*(v-.5))+.004*sin(x*17+z*7)+.003*cos(z*26+x*8);
    y-=.016*(abs(x/.943)**9+abs(z/.414)**9);
    for(const [a,b] of tufts){
      const f=((x-a)**2+(z-b)**2);
      y-=.022*exp(-f/.0024);
    }
    return V(x,y,z);
  }
  function canvas(p){
    const q=stains(p);
    const col=C(0xb7a174).multiplyScalar(q);
    const faded=clamp(.25+(.96-q)*3+abs(p.z)*.45+abs(p.x)*.09);
    return col.lerp(C(0x835d40),.57*faded).multiplyScalar(1-.29*clamp((-p.x-.361)*6)-.26*clamp((p.x-.085)*8));
  }
  grid(cloth,44,22,mattress,canvas);
  for(const [x,z] of tufts){
    const pt=mattress(.5+x/1.886,.5+z/.828);
    ball(cloth,pt.clone().add(V(0,.008,0)),.013,.005,.011,0x665138);
  }
  function border(t,v){
    const [u,w]=rim(t),p=mattress(u,w),curve=.009*sin(v*PI);
    const y=.331+.002*cos(41*t);
    return V(p.x+Math.sign(p.x)*curve*(abs(p.x/.943)**6),y+v*(p.y-y),p.z+Math.sign(p.z)*curve*(abs(p.z/.414)**6));
  }
  grid(cloth,112,6,border,(p,u,v)=>canvas(p).multiplyScalar(.63+.25*v+.14*sin(v*PI)));
  for(const h of [.1,.955]){
    const path=Array.from({length:112},(_,i)=>border(i/112,h));
    line(cloth,path,.0057,0x735336,112,true,5);
  }
  grid(cloth,12,8,(u,v)=>{const p=mattress(u,v);p.y=.331;return p;},0x756142);
  // An exhausted pillow, sagging in the centre with puckered corners.
  function pillow(u,v,t=1){
    const [x,z]=contour(u,v,.225,.345,.072);
    const a=2*u-1,b=2*v-1;
    const loft=max(0,(1-a*a)*(1-b*b))**.45;
    const wrinkle=.012*sin(z*49+x*18)*a**4+.009*sin(x*63-z*21)*b**4;
    const y=.536-.021*a+wrinkle+t*loft*(t<0?.069:.107-.056*exp(-a*a*3-b*b*5));
    return V(x-.695-z*.11+.012*sin(z*14),y,z+.045*x+.012*cos(x*18));
  }
  for(const t of [-1,1])grid(cloth,20,18,(u,v)=>pillow(u,v,t),(p,u,v)=>{
    const q=stains(p);
    return C(0xc8b484).multiplyScalar((.74+.16*sin(PI*u)*sin(PI*v)+.064*t)*q);
  });
  line(cloth,Array.from({length:64},(_,i)=>pillow(...rim(i/64))),.005,0x98815c,70,true,5);

  // A folded blanket follows the edge of the mattress and hangs freely at
  // the front. The second layer ends slightly short, exposing the binding.
  function blanket(u,v,layer=1){
    const a=-.402+v*1.109;
    const bend=max(0,min(PI/2,(a-.353)/.116));
    const drop=max(0,a-.353-.116*PI/2);
    const x=.17+u*.673+.024*sin(a*4.8+.32)+.009*sin(14*a+u*3)+.018*drop*sin(22*u);
    const fold=.011*cos(u*PI*6+a*2)+.004*sin(u*31-a*2)+.002*cos(41*u+a*3);
    const loft=.01+.033*layer+fold+.005*sin(a*11+x*7);
    let y=.491+loft,z=a;
    if(a>.353){
      y=.491-.116+(.116+loft)*cos(bend)-drop-.023*drop*sin(u*9);
      z=.353+(.116+loft)*sin(bend);
    }
    return V(x,y,z);
  }
  const loom=(p,u,v)=>C(0x466c6a).multiplyScalar(.9+.075*sin(v*21+u*11)+.068*cos(u*31-v*2)+r()*.075);
  for(const t of [0,1])grid(wool,30,24,(u,v)=>blanket(u,v,t),(p,u,v)=>loom(p,u,v).multiplyScalar(t?.96:.64));
  function hem(t,s){
    const [u,v]=rim(t);
    return blanket(u,v,s);
  }
  grid(wool,100,3,hem,(p,u,v)=>C(0x344f4c).multiplyScalar(.82+.24*v));
  for(const [a,b,col] of [[.043,.067,0x9e956e],[.088,.136,0xb1a378],[.156,.166,0x938d69],[.899,.932,0x96906d]]){
    grid(wool,2,35,(u,v)=>{
      const p=blanket(a+(b-a)*u,v);
      const t=clamp((v-.674)*8.6);
      return p.add(V(0,.004*(1-t),.004*t));
    },(p,u,v)=>C(col).multiplyScalar(.85+.08*sin(v*15)));
  }
  const binding=[];
  for(let j=0;j<4;j++){
    const edge=Array.from({length:33},(_,i)=>blanket(...rim((j+i/32)/4)));
    binding.push(...edge.slice(0,-1));
  }
  line(wool,binding,.0055,0x304c4b,132,true,5);
  for(const u of [.023,.047,.076,.19,.199,.42,.437,.61,.761,.78,.84,.879,.951]){
    const p=blanket(u,.998);
    line(wool,[p,p.clone().add(V(.004,-.012,.003)),p.clone().add(V(r()*.02-.01,-.019-.018*r(),.006))],
      .0018,u<.10||u>.875?0x908764:0x406360,4,false,4);
  }

  // Hand-darned patches. Embroidered dashes straddle the actual patch edge.
  function patch(fn,add,c,thread){
    grid(add,14,8,fn,(p,u,v)=>C(c).multiplyScalar(.85+(.11*sin(PI*v)*sin(PI*u))+.045*sin(u*12)));
    for(let i=0;i<20;i++){
      const [u,v]=rim((i+.5)/20),a=fn((u-.5)*.83+.5,(v-.5)*.83+.5),b=fn((u-.5)*1.09+.5,(v-.5)*1.09+.5);
      a.y+=.0014;b.y+=.0007;
      cylinder(add,a,b,.00165,thread,5);
    }
  }
  patch((u,v)=>{
    const p=blanket(.546+.158*u+.029*v,.28+.102*v-.021*u);
    return p.add(V(0,.0045,0));
  },wool,0x765442,0xe1c394);
  patch((u,v)=>{
    const p=mattress(.339+.068*u-.009*v,.726+.135*v+.025*u);
    return p.add(V(0,.005,0));
  },cloth,0x8c744d,0xdbc098);
  for(const finish of sets)finish();
  return root;
}

