import * as THREE from 'three';

export const view = [.35, .23, 1];

// The calcareous holdfast is the origin. Each aperture in the colony is a
// complete opening joined to its neighbours on both sides of the fan.
const { PI, sin, cos, hypot, pow, exp, abs } = Math;
const tau = PI * 2;
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const C=hex=>new THREE.Color(hex);
const clamp=x=>Math.max(0,Math.min(1,x));
const lerp=(a,b,t)=>a+(b-a)*t;
const dist=(a,b)=>hypot(a.x-b.x,a.y-b.y);

// Clip each pore against nearby growing pores. The seed field is stretched
// vertically, giving the small channels a bias towards the growing edge.
function skeleton(random) {
  const seeds=[];
  for(let i=0;i<6400;i++) {
    const x=random()*1.94-.97, y=random()*1.34-.12;
    const spacing=.047+.024*clamp(1-y);
    if(seeds.every(p=>(x-p.x)**2+(y-p.y)**2>((spacing+p.spacing)*.5)**2))
      seeds.push({x,y,spacing});
  }
  const field=p=>{
    const y=p.y*1.19;
    return {x:p.x*(1+.19*(y-.65))-.036*sin(y*4.3),y:y-.24*p.x*p.x};
  };
  function inside(p) {
    const x=p.x+.018,y=p.y;
    const a=Math.atan2(x/.727,(y-.668)/.507);
    const lobe=1+.058*sin(5*a+.35)+.047*cos(8*a-.5)+.032*sin(13*a);
    const split=.219*exp(-(((a-.46)/.087)**2))+.16*exp(-(((a+1.24)/.111)**2));
    return hypot(x/.727,(y-.668)/.507)<lobe-split &&
      y>.238+.466*abs(x)+.025*sin(12*x+.51) &&
      hypot((x+.308)*.96,y-.638)>.054 && hypot(x-.35,(y-.594)*.72)>.06;
  }
  const vertices=[], ids=new Map(), cells=[];
  function id(p) {
    const key=Math.round(1e6*p.x)+','+Math.round(1e6*p.y);
    if(!ids.has(key)) {
      ids.set(key,vertices.length);
      vertices.push(field(p));
    }
    return ids.get(key);
  }
  for(const s of seeds) {
    const center=field(s);
    if(!inside(center)) continue;
    let poly=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>({x:s.x+.19*x,y:s.y+.19*y}));
    for(const other of seeds) {
      const dx=other.x-s.x,dy=other.y-s.y,d2=dx*dx+dy*dy;
      if(d2===0||d2>.17) continue;
      const side=p=>dx*(p.x-s.x)+dy*(p.y-s.y)-.5*d2;
      const clipped=[];
      let a=poly[poly.length-1], sa=side(a);
      for(const b of poly) {
        const sb=side(b);
        if(sa*sb<0) {
          const t=sa/(sa-sb);
          clipped.push({x:lerp(a.x,b.x,t),y:lerp(a.y,b.y,t)});
        }
        if(sb<=0) clipped.push(b);
        a=b;sa=sb;
      }
      poly=clipped;
    }
    const ring=[];
    for(let i=0;i<poly.length;i++){
      const a=poly[i], b=poly[(i+1)%poly.length];
      ring.push(id(a));
      if(dist(a,b)>.066) ring.push(id({x:(a.x+b.x)/2,y:(a.y+b.y)/2}));
    }
    cells.push({ring,center});
  }
  // A cut between lobes can leave a whole isolated aperture. Retain only
  // cells rooted in the main contiguous colony.
  const used=new Set(cells.reduce((a,b)=>a.center.y<b.center.y?a:b).ring);
  let prior;
  do {
    prior=used.size;
    for(const c of cells) if(c.ring.some(i=>used.has(i))) for(const i of c.ring) used.add(i);
  } while(used.size!==prior);
  return {vertices,cells:cells.filter(c=>used.has(c.ring[0])),used:[...used]};
}

export function createProp() {
  const root=new THREE.Group();
  root.name='부채산호';
  let state=525847;
  const random=()=>(state=Math.imul(state,1664525)+1013904223>>>0)/4294967296;
  const between=(a,b)=>lerp(a,b,random());
  const parts=[];
  function material(name,roughness,extra={}) {
    const part={mat:new THREE.MeshStandardMaterial({name,roughness,vertexColors:true,...extra}),
      p:[],colors:[],uv:[],ix:[],joins:[]};
    parts.push(part);
    return part;
  }
  const bone=material('Gorgonian | plum holdfast and branching axes',.62);
  const lace=material('Gorgonian | fused vermilion lace',.54);
  const bloom=material('Bioluminescent polyps | jade cups and ivory tendrils',.4,
    {emissive:0x00665a,emissiveIntensity:.37,side:THREE.DoubleSide});
  const pearl=material('Polyp buds | luminous honey tips',.36,{emissive:0xfa6424,emissiveIntensity:.18});
  function vertex(b,p,c,u,v) {
    const i=b.p.length/3;
    b.p.push(p.x,p.y,p.z);
    b.colors.push(c.r,c.g,c.b);
    b.uv.push(u,v);
    return i;
  }
  const quad=(b,a,c,d,e)=>b.ix.push(a,c,d,a,d,e);
  const water=(x,y)=>clamp(y/.29)*(.048*sin(5*x+2.1*y)+.041*cos(7*y-3*x)+.027*sin(12*x-4.1*y));
  const world=(x,y,depth=0)=>V(x,y,water(x,y)+depth);
  const tones=[0x342556,0x672456,0xae2854,0xdc454f,0xf76c42,0xffab5c].map(C);
  function tint(p,delta=0) {
    const t=clamp((p.y+.19*abs(p.x)+.045*sin(13*p.x+7*p.y)+.052*sin(9*p.y-2*p.x)+delta)/1.275)*4.999;
    const i=Math.floor(t);
    return tones[i].clone().lerp(tones[i+1],t-i);
  }
  const {vertices,cells,used}=skeleton(random);
  const radius=p=>.0066+.0041*clamp(1.2-p.y)+.0013*cos(p.x*32+p.y*8);
  const edges=new Map();
  function lacePoint(p,d,scale,delta=0) {
    return vertex(lace,world(p.x,p.y,d),tint(p,delta).multiplyScalar(scale),p.x*.6+.5,p.y*.76);
  }
  for(const i of used) {
    const p=vertices[i],r=radius(p);
    p.front=lacePoint(p,r,between(1,1.29),.047);
    p.back=lacePoint(p,-r,between(.72,.95),-.032);
  }
  for(const {ring,center} of cells) {
    const inner=[], shrink=between(.135,.336);
    for(let j=0;j<ring.length;j++) {
      const i=ring[j], k=ring[(j+1)%ring.length];
      const p=vertices[i],left=vertices[ring[(j+ring.length-1)%ring.length]],right=vertices[k];
      const key=i<k?i+','+k:k+','+i;
      if(edges.has(key)) edges.delete(key);
      else edges.set(key,[i,k]);
      const curve=.154;
      const q={
        x:lerp(p.x,center.x,shrink)+curve*(left.x+right.x-2*p.x),
        y:lerp(p.y,center.y,shrink)+curve*(left.y+right.y-2*p.y)
      };
      const r=radius(p);
      inner.push([p.front,lacePoint(q,r*.44,.77),lacePoint(q,-r*.48,.52,-.082),p.back]);
    }
    for(let j=0;j<ring.length;j++){
      const a=inner[j],b=inner[(j+1)%ring.length];
      for(let k=0;k<3;k++) quad(lace,a[k],b[k],b[k+1],a[k+1]);
    }
  }
  // Roll the outside cut back around the border to close the mesh.
  const normals=new Map(),outside=new Map();
  for(const [i,k] of edges.values()) {
    const p=vertices[i],q=vertices[k],n=V(q.y-p.y,p.x-q.x,0).normalize();
    for(const id of [i,k]) {
      if(!normals.has(id)) normals.set(id,V());
      normals.get(id).add(n);
    }
  }
  for(const [i,n] of normals) {
    n.normalize();
    const p=vertices[i],r=radius(p);
    const q={x:p.x+n.x*r,y:p.y+n.y*r};
    outside.set(i,[p.front,lacePoint(q,.43*r,1.13,.11),lacePoint(q,-.43*r,.9,.046),p.back]);
  }
  for(const [i,k] of edges.values()) {
    const a=outside.get(k),b=outside.get(i);
    for(let j=0;j<3;j++) quad(lace,a[j],b[j],b[j+1],a[j+1]);
  }
  function tube(b,path,radii,n,color,flute=false) {
    let axis=V(0,0,1);
    const start=b.p.length/3;
    for(let j=0;j<path.length;j++) {
      const t=j/(path.length-1);
      const tangent=path[Math.min(j+1,path.length-1)].clone().sub(path[Math.max(j-1,0)]).normalize();
      const side=tangent.clone().cross(axis).normalize();
      axis=side.clone().cross(tangent);
      const a0=b.p.length/3;
      for(let i=0;i<=n;i++) {
        const u=i/n,a=tau*u;
        const relief=flute?1+(.22-.14*t)*cos(7*a-.7*t)+.087*sin(4*a+1.5*t):1+.042*sin(3*a+5*t);
        const p=path[j].clone().addScaledVector(axis,cos(a)*radii[j]*relief)
          .addScaledVector(side,sin(a)*radii[j]*relief);
        if(flute) {
          p.y=Math.max(0,p.y);
          if(j===0) p.y=0;
          if(j===1) p.y=.011+.003*sin(5*a);
        }
        const c=color(p,t,u,j);
        vertex(b,p,c,u,t);
        if(j&&i<n) {
          const k=a0+i;
          quad(b,k-n-1,k-n,k+1,k);
        }
      }
      b.joins.push([a0,a0+n]);
    }
    const end=b.p.length/3-n-1;
    for(let k=1;k<n-1;k++) b.ix.push(start,start+k+1,start+k,end,end+k,end+k+1);
  }
  const trunk=V(-.037,.166,water(-.037,.166));
  const closest=(x,y)=>{
    let best=Infinity,key=0;
    for(const id of used) {
      const d=dist({x,y},vertices[id]);
      if(d<best) {best=d; key=id;}
    }
    return vertices[key];
  };
  // Buttresses fan out across the substrate, becoming longitudinal ridges
  // in a single continuous stalk before it divides into the primary rays.
  tube(bone,[V(0,0,0),V(.001,.009,.001),V(.004,.028,.006),V(.003,.054,.015),
    V(-.01,.089,.021),V(-.03,.133,.026),trunk,world(-.033,.225),world(-.048,.3)],
    [.112,.11,.084,.062,.046,.042,.043,.038,.027],40,
    (p,t,u)=>tint(p,.048).multiplyScalar((.59+t*.7)*(.87+.24*cos(7*tau*u-.7*t))),true);

  function ray(points,r0,r1,segments,n=8) {
    const end=closest(...points[points.length-1]);
    const anchors=points.slice(0,-1).map(([x,y])=>world(x,y));
    anchors.push(world(end.x,end.y));
    const curve=new THREE.CatmullRomCurve3(anchors);
    const path=[],radii=[];
    for(let j=0;j<=segments;j++) {
      const t=j/segments,p=curve.getPointAt(t);
      path.push(world(p.x,p.y,.004*sin(PI*t)));
      radii.push(lerp(r0,r1,pow(t,.74))*(1+.082*sin(t*14.3)));
    }
    tube(bone,path,radii,n,(p,t,u)=>tint(p,.033+.037*t).multiplyScalar(
      (1.03+.17*cos(tau*u)+.088*sin(3*tau*u+4*t))*(.96+.062*sin(23*t))));
  }
  ray([[-.037,.166],[-.043,.289],[-.094,.454],[-.072,.605],[.007,.748],[.021,.937],[.106,1.074]],.037,.0068,23,10);
  ray([[-.032,.147],[-.124,.232],[-.295,.284],[-.461,.37],[-.59,.538],[-.652,.663]],.034,.007,18);
  ray([[-.04,.195],[-.151,.302],[-.253,.482],[-.38,.626],[-.49,.821]],.031,.0075,18);
  ray([[-.077,.414],[-.142,.588],[-.24,.721],[-.251,.899],[-.318,1.055]],.023,.0068,17);
  ray([[-.035,.161],[.062,.216],[.219,.25],[.372,.327],[.507,.455],[.628,.526]],.033,.007,20);
  ray([[-.042,.235],[.055,.361],[.196,.433],[.317,.546],[.441,.649],[.567,.803]],.028,.0069,20);
  ray([[-.083,.456],[.043,.512],[.155,.64],[.24,.726],[.279,.873],[.369,1.011]],.023,.0067,17);
  ray([[.166,.233],[.307,.385],[.442,.504]],.015,.006,9,6);
  ray([[-.076,.65],[-.135,.875],[-.083,1.063]],.013,.006,11,6);

  // The growing rim has scattered forked branchlets. Each floret is rooted
  // directly in a branch or at one of the fused lattice junctions.
  const tips=[],origins=[];
  for(const [id,n] of normals) {
    const p=vertices[id];
    if(p.y<.36 || n.y<-.46 || p.x*n.x+(p.y-.65)*n.y<.183 ||
        origins.some(other=>dist(other,p)<.034) || random()<.17) continue;
    origins.push(p);
    const size=between(.021,.078),r=radius(p);
    const d=V(n.x+.54*p.x,n.y+.45,0).normalize();
    const bend=between(-.54,.54);
    const step=(t,drift)=>world(p.x+size*(t*d.x+drift*d.y),p.y+size*(t*d.y-drift*d.x),
      size*.095*sin(PI*t));
    const branch=[world(p.x,p.y),step(.38,.02),step(.74,.15*bend),step(1,.49*bend)];
    const colors=(p,t,u)=>tint(p,.09+.167*t).multiplyScalar(.92+.21*cos(tau*u)+t*.11);
    tube(bone,branch,[r*1.04,r*.89,r*.65,r*.39],5,colors);
    tips.push(branch[3]);
    if(size>.047&&random()<.56) {
      const fork=[branch[1],step(.6,-.194),step(.78,-.39)];
      tube(bone,fork,[r*.8,r*.52,r*.31],5,colors);
      tips.push(fork[2]);
    }
  }
  const mint=C(0x9effdb), aqua=C(0x23d6ca), sea=C(0x117887);
  function polyp(p,dir,r) {
    const forward=dir.clone().normalize();
    const side=forward.clone().cross(V(0,1,0)).normalize(), up=forward.clone().cross(side);
    const angle=random()*tau;
    const point=(u,w,h)=>p.clone().addScaledVector(forward,r*h)
      .addScaledVector(side,r*w*cos(u*tau+angle)).addScaledVector(up,r*w*sin(u*tau+angle));
    const base=bloom.p.length/3;
    for(let k=0;k<8;k++) {
      const u=(k-.5)/8;
      vertex(bloom,point(u,.31,.03),sea.clone().multiplyScalar(.71),u,0);
      vertex(bloom,point(u,.525,.59),aqua.clone().lerp(sea,.24),u,.49);
      vertex(bloom,point(k/8,between(.925,1.28),between(.91,1.35)),mint,k/8,1);
      const i=base+k*3,j=base+(k+1)%8*3;
      quad(bloom,i,j,j+1,i+1);
      bloom.ix.push(i+1,j+1,i+2);
    }
    const center=vertex(bloom,point(0,0,.775),mint,0,0);
    for(let k=0;k<8;k++) bloom.ix.push(center,base+k*3+1,base+(k+1)%8*3+1);
  }
  function bud(p,r) {
    const a=pearl.p.length/3;
    const warm=C(0xffc165),sun=C(0xffefb0);
    vertex(pearl,p.clone().add(V(0,-r,0)),C(0xda4639),.5,0);
    for(let j=0;j<5;j++) {
      const u=j/5;
      vertex(pearl,p.clone().add(V(r*sin(tau*u),0,r*cos(tau*u))),warm,u,.5);
    }
    vertex(pearl,p.clone().add(V(0,r,0)),sun,.5,1);
    for(let k=0;k<5;k++) {
      const i=a+1+k,j=a+1+(k+1)%5;
      pearl.ix.push(a,j,i,a+6,i,j);
    }
  }
  const gardens=[[-.59,.676],[-.295,.911],[-.162,.613],[.104,1.119],[.299,.789],
    [.511,.526],[.585,.852],[-.368,.452],[.189,.391],[.027,.91]];
  const flowers=[];
  for(let k=0;k<gardens.length;k++) {
    const [x,y]=gardens[k];
    const cluster=used.map(i=>vertices[i]).sort((a,b)=>dist(a,{x,y})-dist(b,{x,y}));
    let count=0;
    for(const p of cluster.slice(0,14)) {
      if(flowers.some(q=>dist(q,p)<.041)) continue;
      const sign=k===3||k===5?-1:1;
      const d=V(between(-.48,.48),between(.1,.7),sign);
      const anchor=world(p.x,p.y,radius(p)*.8*sign);
      polyp(anchor,d,count===0?.031:between(.015,.023));
      flowers.push(p);
      if(++count===3) break;
    }
  }
  for(const tip of tips) {
    if(random()<.69) bud(tip,between(.0068,.0123));
  }
  for(const b of parts) {
    const geom=new THREE.BufferGeometry();
    // Broad lobes lean with the current. The same field deforms every
    // attachment, keeping the polyps seated as the silhouette changes.
    for(let k=0;k<b.p.length;k+=3){
      const x=b.p[k],y=b.p[k+1];
      const falloff=clamp((y-.24)/.83);
      b.p[k]+=falloff*(.011*sin(9*y+6*x)+.047*sin(4*y+2.1*x));
      b.p[k+1]+=falloff*(-.064*cos(10.5*x)+.029*sin(5*x-2*y)+.024*cos(14*x+3*y));
      b.p[k+2]+=falloff*.021*sin(13*x+6*y);
    }
    for(const [key,values,size] of [['position',b.p,3],['color',b.colors,3],['uv',b.uv,2]]) {
      geom.setAttribute(key,new THREE.Float32BufferAttribute(values,size));
    }
    // A rigid gorgonian fixed to the seabed does not take terrestrial wind.
    geom.setAttribute('windWeight',new THREE.BufferAttribute(new Float32Array(b.p.length/3),1));
    geom.setIndex(b.ix);
    geom.computeVertexNormals();
    const normals=geom.getAttribute('normal');
    for(const [i,j] of b.joins) {
      const n=V().fromBufferAttribute(normals,i).add(V().fromBufferAttribute(normals,j)).normalize();
      normals.setXYZ(i,n.x,n.y,n.z);
      normals.setXYZ(j,n.x,n.y,n.z);
    }
    const mesh=new THREE.Mesh(geom,b.mat);
    mesh.name=b.mat.name;
    root.add(mesh);
  }
  return root;
}
