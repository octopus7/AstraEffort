import * as THREE from 'three';

export const view = [.92,1.38,1];
const V = (x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const {sin,cos,PI}=Math, tau=2*PI;
const up=V(0,1,0);
const color=hex=>new THREE.Color(hex);
const tint=(c,k)=>c.clone().multiplyScalar(k);
const mix=(a,b,t)=>a.clone().lerp(b,t);
const polar=(a,r=1,h=0)=>V(cos(a)*r,h,sin(a)*r);
function radial(dir) {
  const u=V().crossVectors(dir,Math.abs(dir.y)>.96?V(0,0,1):up).normalize();
  const v=V().crossVectors(dir,u);
  return a=>u.clone().multiplyScalar(cos(a)).addScaledVector(v,sin(a));
}

// Every fragment is built at full size in millimetres and emitted in metres.
// Index seams get separate vertices for cylindrical and branching pieces.
class Batch {
  constructor(name,roughness,metalness=0,map=null) {
    this.material=new THREE.MeshStandardMaterial({name,roughness,metalness,map,side:THREE.DoubleSide,vertexColors:true});
    this.p=[]; this.c=[]; this.uv=[]; this.f=[];
  }
  pt(p,c,u,v) {
    this.p.push(p.x*.001,p.y*.001,p.z*.001);
    this.c.push(c.r,c.g,c.b); this.uv.push(u,v);
    return this.p.length/3-1;
  }
  join(row,next) {
    for(let i=0;i<row.length-1;i++) {
      this.f.push(row[i],row[i+1],next[i],row[i+1],next[i+1],next[i]);
    }
  }
  disc(center,ring,c,reverse) {
    const a=this.pt(center,c,.5,.5), n=ring.length;
    const pts=ring.map((p,i)=>this.pt(p,c,.5+.5*cos(i*tau/n),.5+.5*sin(i*tau/n)));
    for(let i=0;i<n;i++) {
      const j=(i+1)%n;
      this.f.push(a,reverse?pts[j]:pts[i],reverse?pts[i]:pts[j]);
    }
  }
  revolve(origin,axis,profile,n,warp=null,close=true) {
    const dir=axis.clone().normalize(), ring=radial(dir);
    let prev;
    for(let i=0;i<profile.length;i++) {
      const [y,r,c]=profile[i], p=origin.clone().addScaledVector(dir,y), row=[], positions=[];
      for(let j=0;j<=n;j++) {
        const a=tau*j/n, [dr,dh,k]=warp?warp(a,y,r,i):[0,0,1];
        const q=p.clone().addScaledVector(ring(a),r+dr).addScaledVector(dir,dh);
        if(j<n) positions.push(q);
        row.push(this.pt(q,tint(c,k),j/n,i/(profile.length-1)));
      }
      if(prev) this.join(prev,row);
      if(close && (i===0 || i===profile.length-1)) this.disc(p,positions,c,i===0);
      prev=row;
    }
  }
  tube(points,radii,c,n=6,endcaps=true) {
    let prev;
    for(let i=0;i<points.length;i++) {
      const a=points[Math.max(i-1,0)], b=points[Math.min(points.length-1,i+1)];
      const ring=radial(b.clone().sub(a).normalize()), row=[], positions=[];
      for(let j=0;j<=n;j++) {
        const p=points[i].clone().addScaledVector(ring(tau*j/n),radii[i]);
        if(j<n) positions.push(p);
        row.push(this.pt(p,tint(c,.81+.23*i/(points.length-1)+.08*sin(tau*j/n)),j/n,i/(points.length-1)));
      }
      if(prev) this.join(prev,row);
      if(endcaps&&(i===0||i===points.length-1)) this.disc(points[i],positions,tint(c,1.25),i===0);
      prev=row;
    }
  }
  finish(root) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(this.uv,2));
    g.setIndex(this.f); g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,this.material);
    mesh.name=this.material.name; root.add(mesh);
  }
}

function newspaper() {
  if(typeof document==='undefined') return null;
  const canvas=document.createElement('canvas'); canvas.width=512; canvas.height=640;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#f2e5c7'; ctx.fillRect(0,0,512,640);
  ctx.fillStyle='#493c2e';
  ctx.font='bold 45px Georgia, serif'; ctx.textAlign='center';
  ctx.fillText('PORT GAZETTE',256,63);
  ctx.fillRect(28,80,456,6); ctx.fillRect(28,89,456,2);
  ctx.fillRect(28,107,456,3);
  ctx.font='bold 21px Georgia, serif';
  ctx.fillText('THE NEW EASTERN DOCK',256,141);
  for(let i=0;i<3;i++) for(let y=162;y<622;y+=9) {
    if(i<2&&y<334) continue;
    const k=sin(y*61+i*127);
    ctx.fillStyle=k<0?'#71614b':'#66584b';
    ctx.fillRect(28+154*i,y,k>.96?101:139,4.5);
    ctx.fillStyle='#f2e5c7';
    for(let j=0;j<8;j++) ctx.fillRect(28+154*i+j*17+sin(y*j)*8,y,3,5);
  }
  // A little engraved coastal steamer above the columns.
  ctx.fillStyle='#5a5047';
  ctx.beginPath(); ctx.moveTo(45,248);ctx.lineTo(299,248);ctx.lineTo(266,291);ctx.lineTo(70,291);ctx.fill();
  ctx.fillRect(95,219,141,28);ctx.fillRect(120,204,99,17);
  ctx.fillRect(139,165,22,45); ctx.fillRect(178,165,22,45);
  ctx.fillRect(84,163,4,96);ctx.fillRect(248,163,4,96);
  for(let i=0;i<11;i++)ctx.fillRect(28+(i*13)%26,292+i*3,258+cos(i*2)*25,1.5);
  ctx.fillStyle='#e7d8b5';
  for(let i=0;i<11;i++)ctx.fillRect(76+17*i,260,7,6);
  for(let i=0;i<7;i++)ctx.fillRect(103+18*i,225,11,12);
  ctx.fillStyle='rgba(104,64,20,.15)';
  for(const [x,y,w,h] of [[2,378,81,134],[31,421,94,117],[392,631,144,75],[489,61,65,83],[431,592,111,113]]) {
    ctx.beginPath();ctx.ellipse(x,y,w,h,.28,0,tau);ctx.fill();
  }
  const t=new THREE.CanvasTexture(canvas);t.name='Water stained illustrated port gazette';
  t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=4;
  return t;
}

export function createProp() {
  const root=new THREE.Group();
  root.name='Flood mark | stranded street and harbour debris';
  let seed=70222;
  const rand=(lo=0,hi=1)=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0; return lo+(hi-lo)*seed/4294967296;};
  const pick=items=>items[Math.floor(rand(0,items.length))];
  const wrack=new Batch('Soaked reeds and willow leaves',.7);
  const wood=new Batch('Waterlogged driftwood and broken staves',.81);
  const pebble=new Batch('Rounded river shingle',.53);
  const metal=new Batch('Corrugated tin with red oxide bloom',.48,.34);
  const paint=new Batch('Scuffed dockside green paint',.48);
  const glass=new Batch('Dark emerald bottle glass',.15,.18);
  const paper=new Batch('Washed out newsprint',.89,0,newspaper());
  const rope=new Batch('Tarred and frayed three strand hemp',.84);
  const line=x=>67*sin((x-65)*.006)-.022*x;
  const strata=[0x594330,0x6a512e,0x866338,0x635633,0x845330,0x4b4e2b];

  // Tangled bands of flattened rushes catch the heavier drift.
  for(let i=0;i<384;i++) {
    const x=rand(-976,976), density=1-.54*(x/985)**4;
    const z=line(x)+rand(-142,142)*density;
    const y=rand(0,15)*(i%3===0?0:1), len=rand(53,253)*density;
    const ang=.14*cos(x/177)+rand(-.56,.56), bend=rand(-29,29);
    const rise=rand(2,13), width=rand(4.2,16);
    const c=tint(color(pick(strata)),rand(.73,1.31));
    let prev;
    for(let j=0;j<4;j++) {
      const t=j/3;
      const base=V(x,y+rise*sin(PI*t),z).add(polar(ang,len*(t-.5)))
        .add(polar(ang+PI*.5,bend*sin(PI*t)));
      const row=[-1,0,1].map(side=>wrack.pt(base.clone().add(polar(ang+PI/2,width*side*(.19+.81*sin(PI*t)),side===0?3:0)),tint(c,.67+.5*t+(side===0?.16:0)),t,.5+.5*side));
      if(prev) wrack.join(prev,row);prev=row;
    }
  }
  for(let i=0;i<85;i++) {
    const x=rand(-1015,1015), z=line(x)+rand(-193,193);
    const r=rand(7,32), c=color(pick([0x635049,0x5c6058,0x77746a,0x9d8062,0xac9572,0x4f524d]));
    const h=r*rand(.44,.9), oval=rand(.14,.33);
    pebble.revolve(V(x,0,z),up,[[0,r*.56,tint(c,.58)],[h*.38,r,c],[h*.87,r*.81,tint(c,1.16)],[h,r*.36,c]],7,(a)=>[r*oval*cos(2*a),0,.92+.09*sin(3*a)]);
  }
  // Bark-stripped forked sticks, bleached along the upper side.
  for(let i=0;i<24;i++) {
    const x=rand(-881,839), z=line(x)+rand(-142,142), dir=rand(-.71,.7);
    const r=rand(3.2,12.4), len=rand(116,356), y=r+rand(4,17);
    const o=V(x,y,z), p=o.clone().add(polar(dir,-len*.53,8)),q=o.clone().add(polar(dir+.14,len*.37,7));
    const c=color(pick([0x554332,0x765736,0x987247,0x62452e]));
    wood.tube([p,o,q,q.clone().add(polar(dir-.21,len*.16,5))],[r,1.12*r,.77*r,.41*r],c,6);
    if(i%3===0) wood.tube([o,o.clone().add(polar(dir+.68,len*.31,21)),o.clone().add(polar(dir+.51,len*.52,27))],[r*.71,r*.54,r*.29],c,5);
  }

  // The sea-green bottle lies on a bed of reeds with its stopper still in the neck.
  const bottleOrigin=V(-755,61,88), bottleAxis=V(.96,-.047,-.24).normalize();
  const emerald=color(0x146348), deep=color(0x0b4235), edge=color(0x37936a);
  glass.revolve(bottleOrigin,bottleAxis,[
    [4,17,deep],[0,34,deep],[1,40,emerald],[4,44,emerald],[9,45,edge],[15,45,emerald],
    [20,44,deep],[135,44,emerald],[142,45,edge],[147,45,emerald],[153,44,emerald],
    [171,41,emerald],[187,31,emerald],[199,21,emerald],[205,17,emerald],
    [244,15.4,deep],[246,18,edge],[251,19,emerald],[256,19,deep],[258,16,edge],[258,11,deep]
  ],22);
  wood.revolve(bottleOrigin,bottleAxis,[[254,10,color(0x83542c)],[269,11,color(0xbe8550)],[271,9,color(0xcd945c)]],12);

  // One splintered board with fragments of its painted face and two corroded fasteners.
  const board=(x,z,h)=>V(-29+x*.959+z*.283,h+43+.029*x,-55-.283*x+.959*z);
  const outline=[[-350,-62],[239,-62],[217,-44],[294,-36],[267,-30],[323,-22],[243,-8],[301,1],[225,14],
    [277,25],[226,32],[246,57],[-341,57],[-345,38],[-287,34],[-344,25]];
  const raw=color(0xab7442), teal=color(0x2c6e6b), iron=color(0x70402a);
  function flatWood(batch,polygon,height,c) {
    const tris=THREE.ShapeUtils.triangulateShape(polygon.map(([x,z])=>new THREE.Vector2(x,z)),[]);
    const row=polygon.map(([x,z])=>batch.pt(board(x,z,height),tint(c,rand(.87,1.11)),(x+350)/700,(z+62)/125));
    for(const [a,b,d] of tris) batch.f.push(row[a],row[d],row[b]);
  }
  const bevel=outline.map(([x,z])=>[x*.991,z*.962]);
  flatWood(wood,bevel,-19,tint(raw,.6));flatWood(wood,bevel,15,raw);
  for(let i=0;i<outline.length;i++) {
    const [x,z]=outline[i], [a,b]=outline[(i+1)%outline.length];
    const [u,v]=bevel[i], [s,t]=bevel[(i+1)%outline.length];
    const row=[wood.pt(board(x,z,-16),tint(raw,.49),0,.08),wood.pt(board(a,b,-16),tint(raw,.54),1,.08)];
    const top=[wood.pt(board(x,z,12),raw,0,.92),wood.pt(board(a,b,12),tint(raw,.89),1,.92)];
    const lower=[wood.pt(board(u,v,-19),tint(raw,.45),0,0),wood.pt(board(s,t,-19),tint(raw,.51),1,0)];
    const upper=[wood.pt(board(u,v,15),tint(raw,1.36),0,1),wood.pt(board(s,t,15),tint(raw,1.21),1,1)];
    wood.join(lower,row); wood.join(row,top); wood.join(top,upper);
  }
  flatWood(paint,[[-345,-59],[197,-59],[99,-53],[240,-44],[154,-28],[211,-18],[181,13],[223,20],
    [158,28],[232,53],[-331,53],[-301,40],[-266,34],[-339,19],[-326,-7],[-342,-6]],15.6,teal);
  for(let i=0;i<33;i++) {
    const x=rand(-301,137),z=rand(-51,46);
    flatWood(paint,[[x,z],[x+rand(25,102),z+rand(-1,2)],[x+16,z+rand(2,6)]],16+i*.011,
      i%4===0?tint(raw,.92):tint(teal,rand(.56,1.39)));
  }
  for(const x of [-301,131]) for(const z of [-31,26]) {
    const base=board(x,z,16);
    metal.revolve(base,up,[[0,9,iron],[3,8,color(0xb96131)],[5,5,color(0x7d5139)]],9);
  }

  // A battered opened food tin. The rim returns down the inside to the rusted bottom.
  const can=V(387,77,-24), axis=V(.06,-.084,1).normalize();
  const silver=color(0xb4ac91), rust=color(0x994429), ochre=color(0xd18840);
  const oxide=color(0xab4931), cream=color(0xe7c996);
  const profile=[[0,45,rust],[1,56,rust],[4,59,silver],[9,58,rust],[11,55,ochre],[18,54,oxide],
    [22,55,cream],[27,55,cream],[28,55,oxide],[33,54,oxide]];
  for(let i=0;i<4;i++) {
    const h=37+14*i;
    profile.push([h,54,oxide],[h+3,56,tint(oxide,1.16)],[h+7,56,oxide],[h+11,54,tint(oxide,.82)]);
  }
  profile.push([96,54,oxide],[99,54,cream],[106,54,cream],[108,54,oxide],[116,54,rust],[126,54,ochre],
    [130,57,silver],[134,58,silver],[137,55,rust],[136,52,iron],[130,51,rust],
    [90,51,color(0x73503b)],[41,51,color(0x554439)],[6,51,color(0x41372f)]);
  metal.revolve(can,axis,profile,20,(a,y)=>{
    const dent=Math.exp(-Math.pow((y-79)/36,2))*Math.pow(Math.max(0,cos(a-2.13)),7);
    return [-17*dent+1.6*sin(a*4),y>127?3.5*sin(a*3):0,.84+.12*sin(3*a+.08*y)+.09*cos(a*6)];
  });

  // Rough-laid hemp has untwisted ends. Follow the rise and fall over the plank.
  const cord=new THREE.CatmullRomCurve3([
    V(-426,20,138),V(-315,26,174),V(-222,53,125),V(-150,68,40),
    V(-60,72,-102),V(18,29,-177),V(128,37,-192),V(199,82,-140),
    V(179,76,-66),V(93,34,41),V(-19,28,100),V(-81,36,66),
    V(-65,68,-6),V(41,83,-81),V(156,88,-98),V(251,43,-58),
    V(282,30,20),V(235,21,124),V(298,15,180),V(454,19,225)
  ]);
  const ropePath=cord.getSpacedPoints(197);
  for(const p of ropePath) {
    const u=.959*(p.x+29)-.283*(p.z+55), v=.283*(p.x+29)+.959*(p.z+55);
    if(Math.abs(v)<74 && u>-358 && u<291) p.y=Math.max(p.y,73+.029*u);
  }
  for(let strand=0;strand<3;strand++) {
    const points=ropePath.map((p,i)=>{
      const a=ropePath[Math.max(0,i-1)], b=ropePath[Math.min(i+1,ropePath.length-1)];
      const frame=radial(b.clone().sub(a).normalize());
      const angle=strand*tau/3+i*.77;
      const spread=6.8+Math.max(0,5-i,i-192)*1.56;
      return p.clone().addScaledVector(frame(angle),spread);
    });
    rope.tube(points,points.map(()=>6.1),color([0xb68149,0xd1a566,0x95643a][strand]),5);
    for(const end of [0,197]) {
      const p=points[end],sgn=end===0?-1:1;
      for(let j=0;j<3;j++) {
        const tip=p.clone().add(V(sgn*rand(17,52),rand(-3,9),rand(-21,23)));
        rope.tube([p,mix(p,tip,.55).addScaledVector(up,j+3),tip],[2.5,1.8,.64],color(0xb38a51),4);
      }
    }
  }

  // Newsprint caught in the wrack, buckled at the wet fold and torn along its edge.
  let prev;
  for(let j=0;j<=17;j++) {
    const v=j/17,row=[];
    for(let i=0;i<=15;i++) {
      const u=i/15;
      const tear=i===0?rand(0,17):i===15?rand(-21,0):0;
      const dx=(u-.5)*243+tear;
      const dz=(v-.5)*268+(j===17?rand(-13,0):j===0?rand(0,8):0);
      const h=25+18*sin(PI*u)+13*cos(7*u+4*v)+9*sin(3*v+u)+Math.pow(v,7)*(23+21*sin(6*u))
        +24*Math.pow(1-u,7)+8*Math.abs(2*u-1);
      const p=V(699+.92*dx-.39*dz,h,-27+.39*dx+.92*dz);
      row.push(paper.pt(p,tint(color(0xe6d6b6),rand(.87,1)*(j===17||i===0?.55:.9)),u,1-v));
    }
    if(prev) paper.join(row,prev);
    prev=row;
  }
  // Curled leaves and ridged shells break the long parallel fibres at the waterline.
  for(let i=0;i<49;i++) {
    const x=rand(-972,979), z=line(x)+(rand()>.45?1:-1)*rand(69,207);
    const base=V(x,rand(6,19)*(Math.abs(z-line(x))>123?0:1),z);
    const a=rand(-1,1)+(rand()<.5?PI:0), len=rand(52,104), w=len*rand(.21,.32);
    const c=color(pick([0xaa5221,0x706929,0xcb7e28,0x976231,0x8b3625]));
    const h=rand(6,17);
    let row;
    for(const [t,f] of [[0,.035],[.23,.81],[.51,1],[.75,.73],[1,.022]]) {
      const mid=base.clone().add(polar(a,len*t,h*sin(PI*t)+9*t**4));
      const next=[-1,0,1].map(side=>wrack.pt(mid.clone().add(polar(a+PI/2,side*w*f,(side===0?0:5)*f)),
        tint(c,side===0?.77:1+.17*side),t,.5*side+.5));
      if(row) wrack.join(row,next);
      row=next;
    }
  }
  for(const [x,z] of [[-860,153],[-816,186],[-493,-150],[-130,198],[47,167],[99,168],[529,165],[901,-88],[365,-193]]) {
    const p=V(x,0,z), a=rand(0,tau), c=color(0xcfb893);
    let row;
    for(const t of [.04,.38,.79,1]) {
      const next=[];
      for(let i=0;i<=14;i++) {
        const theta=(i/14-.5)*1.82;
        const r=(38+2*cos(i*PI))*t;
        const h=(13+2*cos(i*PI))*sin(PI*t)*(1-.83*theta**2);
        const q=p.clone().add(polar(a+theta,r,h));
        next.push(pebble.pt(q,tint(c,i%2?.74:1.13),t,i/14));
      }
      if(row) pebble.join(row,next);
      row=next;
    }
  }
  for(let i=0;i<18;i++) {
    const x=rand(-939,931), z=line(x)+rand(-153,153);
    const a=rand(-.6,.6), c=color(pick([0x586333,0x343e22,0x42614a]));
    let row;
    for(let j=0;j<=9;j++) {
      const s=j/9, r=sin(PI*s);
      const p=V(x,0,z).add(polar(a,(s-.5)*205,34*r))
        .add(polar(a+PI/2,sin(10*s)*21));
      const next=[-1,0,1].map(side=>wrack.pt(p.clone().add(polar(a+PI/2,side*(5+r*rand(6,19)),(1+cos(15*s))*4*side*side)),tint(c,side===0?1.19:1),s,.5+.5*side));
      if(row)wrack.join(row,next);
      row=next;
    }
  }
  for(const b of [wrack,pebble,wood,metal,paint,glass,paper,rope]) b.finish(root);
  return root;
}
