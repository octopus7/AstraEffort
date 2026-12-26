import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.18,1.74,1];

// Four metre square road tile. Carriageway 3 m wide along X. Setts and
// inspection cover meet at y=0. Half-metre side pavements include the kerbs.
export function createProp() {
  const root = new THREE.Group(), batches=new Map(), tau=2*Math.PI;
  root.name='Dock road inspection cover';
  let seed=1899368;
  const rand=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
  function material(name,hex,roughness=.82,metalness=0) {
    const m=new THREE.MeshStandardMaterial({name,roughness,metalness,vertexColors:true});
    batches.set(m,{swatches:hex.split(' '),parts:[]});
    return m;
  }
  const bed=material('Pitch and granite dust','4b4941 494a43');
  const setts=material('Worn blue granite setts','797e7b 828479 7a807f 717876 747973 798381 87887e 79796e');
  const flags=material('Buff paving flags','b8a888 b5a48c a69a82 bea98b b2a48b');
  const kerbs=material('Chiselled granite kerbstones','979787 a6a393 989280 a4a28e');
  const channel=material('Polished gutter blocks','646863 636563 646861 5c6060',.59);
  const collar=material('Golden granite collar','b3a180 a19278 b2a084 a69579 b7a587');
  const clinker=material('Orange vitrified headers','a45536 ac5d41 a0563c 974b32 b06446',.64);
  const shadow=material('Coal tar recesses','161f21',.77);
  const cast=material('Oiled iron cover','273e41',.57,.56);
  const rim=material('Seasoned gunmetal rim','3d5958 47605d',.45,.52);
  const wear=material('Burnished cast tread','657d79 607777 627671 5b7370',.43,.57);
  const oxide=material('Oxidised seating ring','754831 864e35',.67,.31);
  const bronze=material('High brass bearing faces','bd8848 d69f54',.42,.63);
  const leaf=material('Windblown plane leaves','99612f bf8742 8a612e b47535 8f7434');
  function pack(g,m,tone=1,shade=false) {
    if (g.index)g=g.toNonIndexed();
    g.deleteAttribute('uv');
    const b=batches.get(m),colors=new Float32Array(g.attributes.position.count*3);
    const col=new THREE.Color('#'+b.swatches[Math.floor(rand()*b.swatches.length)]).multiplyScalar(tone);
    for(let i=0;i<colors.length;i+=3) {
      const f=shade?Math.min(1,Math.max(.46,1+7*g.attributes.position.getY(i/3))):1;
      colors[i]=col.r*f;colors[i+1]=col.g*f;colors[i+2]=col.b*f;
    }
    g.setAttribute('color',new THREE.BufferAttribute(colors,3)); b.parts.push(g);
  }
  // The drawing plane is (x,-z). A profile of several rings supplies
  // actual cut bevels and rolled edges, including glints on the metal ridges.
  function skin(data,m,k=1,tint=false) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(data,3));
    g.computeVertexNormals();pack(g,m,k,tint);
  }
  function slab(p,y0,y1,b,m,k=1,stone=false) {
    const edges=p.map(([x,y],i)=>{
      const [a,c]=p[(i+1)%p.length],q=Math.hypot(x-a,y-c);
      return [(y-c)/q,(a-x)/q];
    });
    const lower=[],shoulder=[],cap=[],data=[];
    for(let i=0;i<p.length;i++){
      const [x,z]=p[i],[u,v]=edges[i],[a,c]=edges[(i+p.length-1)%p.length];
      const s=b/(1+u*a+v*c);
      lower.push([x,y0,-z]);shoulder.push([x,y1-b,-z]);
      cap.push([x+s*(u+a),y1,-z-s*(v+c)]);
    }
    const q=(a,b,c,d)=>data.push(...a,...b,...c,...a,...c,...d);
    for(let i=0;i<p.length;i++) {
      const j=(i+1)%p.length;
      q(lower[i],lower[j],shoulder[j],shoulder[i]);
      q(shoulder[i],shoulder[j],cap[j],cap[i]);
      if(i&&j)data.push(...cap[0],...cap[i],...cap[j],...lower[0],...lower[j],...lower[i]);
    }
    skin(data,m,k,stone);
  }
  function tile(x,z,w,h,m,y=0,b=.009,r=.019,tone=1,base=-.129) {
    const a=x-w/2,c=x+w/2,l=z-h/2,u=z+h/2;
    const [r1,r2,r3,r4]=Array.from({length:4},()=>r*(.52+rand()*.83));
    slab([[a+r1,l],[c-r2,l],[c,l+r2],[c,u-r3],[c-r3,u],[a+r4,u],[a,u-r4],[a,l+r1]],base,y,b,m,tone,true);
  }
  function disc(r,h,y,m,n=72,x=0,z=0){
    pack(new THREE.CylinderGeometry(r,r,h,n).translate(x,y,-z),m);
  }
  function ring(a,b,bottom,top,m,bevel=.004,segments=80,x=0,z=0) {
    const section=[[a,bottom],[b,bottom],[b,top-bevel],[b-bevel,top],[a+bevel,top],[a,top-bevel]];
    const points=section.concat([section[0]]).map(v=>new THREE.Vector2(...v));
    pack(new THREE.LatheGeometry(points,segments).translate(x,0,-z),m);
  }
  const point=(r,t)=>[r*Math.cos(t),r*Math.sin(t)];
  const axis=(p,t,x=0,z=0)=>p.map(([u,v])=>[x+u*Math.cos(t)-v*Math.sin(t),z+v*Math.cos(t)+u*Math.sin(t)]);

  pack(new THREE.BoxGeometry(4,.124,4).translate(0,-.098,0),bed);
  // Staggered joints repeat across the x cut faces.
  for(const s of [-1,1]) {
    for(let i=0;i<8;i++) {
      tile(-1.75+i*.5,s*1.902,.493,.194,flags,0,.008,.013);
      tile(-1.75+i*.5,s*1.729,.493,.139,kerbs,0,.007,.01);
    }
    for(let i=0;i<6;i++)tile(-2+(i+.5)*4/6,s*1.58,4/6-.008,.153,kerbs,0,.009,.019);
    for(let i=0;i<10;i++) {
      const x=(i-4.5)*.4;
      if (i!== (s>0?1:8)) {
        tile(x,s*1.425,.392,.142,channel,-.009,.008,.012);
      } else {
        tile(x,s*1.425,.387,.14,rim,-.009,.006,.01);
        for(let j=-3;j<=3;j++){
          tile(x+j*.048,s*1.425,.025,.102,shadow,-.007,.002,.005,1,-.014);
        }
      }
    }
  }
  const pave=(left,right,z,odd)=>{
    let x=left;
    while(x<right-.001){
      const w=right-x<.437?right-x:odd&&x===left?.166:.302+rand()*.036;
      tile(x+w/2,z,w-.009,.14,setts,-rand()*.005,.007+rand()*.004,.015,.92+rand()*.13);
      x+=w;
    }
  };
  for(let i=0;i<18;i++) {
    const z=(i-8.5)*.15;
    if(i<3||i>14)pave(-2,2,z,i%2);
    else {pave(-2,-.90,z,i%2);pave(.90,2,z,(i+1)%2)}
  }
  // Square-to-round fan of 32 voussoirs, with an inner brick soldier course.
  for(let i=0;i<32;i++){
    const a=tau*i/32+.006, b=tau*(i+1)/32-.006;
    const outer=t=>point(.895/Math.max(Math.abs(Math.sin(t)),Math.abs(Math.cos(t))),t);
    slab([point(.747,a),outer(a),outer(b),point(.747,b)],-.116,-.002-rand()*.003,.009,collar,1,true);
  }
  for(let i=0;i<28;i++){
    const a=tau*(i+.5)/28+.006,b=tau*(i+1.5)/28-.006;
    slab([point(.584,a),point(.739,a),point(.739,b),point(.584,b)],-.116,-.002-rand()*.002,.009,clinker,1,true);
  }
  // Cast socket, expansion seam and lift-out lid.
  disc(.579,.066,-.057,shadow);
  ring(.556,.58,-.065,-.008,oxide);
  ring(.51,.565,-.06,-.002,rim,.006);
  ring(.549,.555,-.009,0,wear,.002);
  disc(.502,.048,-.042,cast);
  ring(.477,.503,-.031,0,wear);
  ring(.45,.473,-.024,-.005,rim);
  ring(.205,.217,-.029,-.001,wear,.003);
  ring(.181,.196,-.028,-.003,bronze,.003);
  disc(.18,.019,-.019,rim);
  // The interlocking pattern is cast in relief. Two clear intervals allow
  // the lifting key to turn without fouling the grip ribs.
  for(let i=0;i<28;i++){
    for(let row=0;row<3;row++) {
      const t=tau*(i+(row%2)*.5)/28, r=.259+.072*row;
      if(Math.abs(Math.sin(t))<.229 && row>0)continue;
      const w=r*.09, l=.046;
      const diamond=[[-l,0],[0,-w],[l,0],[0,w]];
      slab(axis(diamond,t,...point(r,t)),-.026,-.001,.006,wear);
    }
    if(i%2===0) {
      const [x,z]=point(.533,tau*i/28);
      disc(.014,.012,-.006,bronze,6,x,z);
    }
  }
  for(const s of [-1,1]){
    tile(s*.371,0,.094,.163,rim,-.003,.006,.022,1,-.022);
    tile(s*.371,0,.054,.127,shadow,-.002,.002,.019,1,-.01);
    tile(s*.371,0,.062,.021,wear,0,.003,.004,1,-.013);
  }
  // Small fouled-anchor foundry badge, die-cast rather than a decal.
  ring(.021,.039,-.013,0,bronze,.003,28,0,.105);
  tile(0,-.011,.027,.179,bronze,0,.003,.005,1,-.016);
  tile(0,.05,.156,.024,bronze,0,.003,.005,1,-.016);
  for(const side of [-1,1]){
    const p=[[-.008,-.119],[.006,-.128],[.061,-.104],[.115,-.051],[.092,-.047],[.048,-.085],[-.008,-.104]];
    if(side===-1){p.reverse();for(const q of p)q[0]*=-1}
    slab(p,-.014,-.001,.002,bronze);
    const arrow=[[.071,-.045],[.12,-.075],[.123,-.012]];
    if(side===-1){arrow.reverse();for(const q of arrow)q[0]*=-1}
    slab(arrow,-.013,0,.002,bronze);
  }
  // Fallen leaves caught against the edge of the gutter.
  for(const [x,z] of [[-1.14,1.415],[-1.03,1.438],[-1.09,1.38],[1.184,-1.42],[1.071,-1.441],[.944,-1.395],[.117,1.43],[-.235,-1.44]]) {
    const t=rand()*tau;
    const p=axis([[-.041,0],[-.015,-.019],[-.018,-.032],[.01,-.022],[.041,0],[.008,.018],[-.011,.03],[-.009,.018]],t,x,z);
    const data=[];
    for(let j=0;j<p.length;j++){
      const a=p[j],b=p[(j+1)%p.length];
      data.push(x,-.001,-z,a[0],-.008,-a[1],b[0],-.008,-b[1]);
    }
    skin(data,leaf);
  }
  for(const [m,b] of batches) {
    const mesh=new THREE.Mesh(mergeGeometries(b.parts),m);mesh.name=m.name;root.add(mesh);
  }
  return root;
}
