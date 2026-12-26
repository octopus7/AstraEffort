import * as THREE from 'three';

// 성벽 성문 아치 • castle wall module 4 m × 4 m × 1 m. Ends x=±2, walk y=4.
// Mate the two 1.5 m gate leaves at z=0. Spring y=2, R=1.5 to crown y=3.5.
// The dressed stone allows 6 mm radial clearance at the jambs.
export const view = [.52,.315,1];
const pt = (x,y) => new THREE.Vector2(x,y);
const color = v => new THREE.Color(v);
const xyz = (v,z) => new THREE.Vector3(v.x,v.y,z);
const sub = (p,q) => p.clone().sub(q);
const arc = (r,a) => pt(r*Math.cos(a),2+r*Math.sin(a));
const rect = (x,y,u,v) => [pt(x,y),pt(u,y),pt(u,v),pt(x,v)];
const pi = Math.PI;

// A single small tile, with mineral veining and washed out flecks. The slow
// layers are periodic so the dressed blocks can be repeated up a long wall.
function limestone() {
  const n=256,data=new Uint8Array(n*n*4);
  let s=1372;
  const rnd=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);
  const values=Float32Array.from({length:16384},()=>rnd()-.5);
  const fade=t=>t*t*(3-2*t);
  function noise(x,y,w,h){
    const u=Math.floor(x*w),v=Math.floor(y*h),a=fade(x*w-u),b=fade(y*h-v);
    const i=(u+w)%w,j=(v+h)%h,k=(i+1)%w,l=(j+1)%h;
    return (values[i+j*w]*(1-a)+values[k+j*w]*a)*(1-b)+
           (values[i+l*w]*(1-a)+values[k+l*w]*a)*b;
  }
  for(let i=0;i<n*n;i++) {
    const x=i%n/n,y=Math.floor(i/n)/n;
    const warp=noise(x,y,9,9)*.029;
    const bloom=noise(x+warp,y+warp,14,24);
    const bands=noise(x,y+warp,10,64);
    const chalk=noise(x,y,64,104);
    const lum=232+bloom*38+bands*22+chalk*9+noise(x,y,32,32)*16;
    const stain=chalk>.34&&bands<.12?14:0;
    const base=Math.min(255,lum-stain);
    data[4*i]=Math.floor(base);
    data[4*i+1]=Math.floor(Math.min(255,base+1.5));
    data[4*i+2]=Math.floor(base-Math.max(0,bloom)*9);
    data[4*i+3]=255;
  }
  const t=new THREE.DataTexture(data,n,n);
  t.name='Sand and mineral bedding';
  t.magFilter=THREE.LinearFilter;
  t.minFilter=THREE.LinearMipmapLinearFilter;
  t.wrapS=t.wrapT=THREE.RepeatWrapping;
  t.generateMipmaps=true;
  t.needsUpdate=true;
  return t;
}

export function createProp() {
  const gate=new THREE.Group();
  gate.name='성벽 성문 아치';
  let seed=194915;
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const range=(a,b)=>a+rnd()*(b-a);
  const p=[],rgb=[],uv=[];
  function tri(a,b,c,x,y=x,z=x,reverse=false){
    if(reverse) { [b,c]=[c,b]; [y,z]=[z,y]; }
    const n=b.clone().sub(a).cross(c.clone().sub(a));
    if(n.lengthSq()<1e-16) return;
    const wall=Math.abs(n.z)>Math.max(Math.abs(n.x),Math.abs(n.y));
    for(const v of [a,b,c]) {
      p.push(v.x,v.y,v.z);
      if(wall) uv.push((v.x+2)/4,v.y/4);
      else uv.push(v.z+.5,Math.abs(n.y)>Math.abs(n.x)?(v.x+2)/4:v.y/4);
    }
    for(const v of [x,y,z]) rgb.push(v.r,v.g,v.b);
  }
  function join(a,b,ca,cb,back=false) {
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length;
      tri(a[i],a[j],b[i],ca[i],ca[j],cb[i],back);
      tri(b[i],a[j],b[j],cb[i],ca[j],cb[j],back);
    }
  }
  function winding(poly) {
    return THREE.ShapeUtils.isClockWise(poly)?poly.reverse():poly;
  }
  function fill(a,col,back){
    const coords=a.map(v=>pt(v.x,v.y));
    for(const [i,j,k] of THREE.ShapeUtils.triangulateShape(coords,[]))
      tri(a[i],a[j],a[k],col[i],col[j],col[k],back);
  }
  // Unevenly split corners and a three-plane edge roll distinguish the
  // freshly exposed cuts from the softer weathered faces.
  function bevelShape(poly,r) {
    winding(poly);
    const verts=[];
    poly.forEach((b,i)=>{
      const a=poly[(i+poly.length-1)%poly.length],c=poly[(i+1)%poly.length];
      const u=sub(a,b), v=sub(c,b);
      const len=Math.min(u.length(),v.length());
      u.normalize(); v.normalize();
      if(u.dot(v)<-.925 || u.cross(v)>0) {verts.push(b);return;}
      const amount=Math.min(.235*len,range(.48,1.38)*r);
      verts.push(b.clone().addScaledVector(u,amount),b.clone().addScaledVector(v,range(.69,1.27)*amount));
    });
    return verts;
  }
  function offset(vs) {
    return vs.map((b,i)=>{
      const u=sub(b,vs[(i+vs.length-1)%vs.length]).normalize();
      const v=sub(vs[(i+1)%vs.length],b).normalize();
      return pt(-u.y-v.y,u.x+v.x).divideScalar(Math.max(.6,1+u.dot(v)));
    });
  }
  function mark(pos,d,wide,len,depth,c,back){
    const a=pos.clone().addScaledVector(d,-len*.45),b=pos.clone().addScaledVector(d,len*.55);
    const normal=pt(-d.y,d.x);
    const top=pos.clone().addScaledVector(normal,wide),low=pos.clone().addScaledVector(normal,-.6*wide);
    const z=depth+(back?-.0006:.0006);
    tri(xyz(a,z),xyz(low,z),xyz(b,z),c,c.clone().multiplyScalar(.89),c,back);
    tri(xyz(a,z),xyz(b,z),xyz(top,z),c,c,c.clone().multiplyScalar(1.2),back);
  }
  function stone(poly,hex,depth,r=.027,detail=0) {
    if(detail) depth=Math.min(depth,.4994);
    const vs=bevelShape(poly,r*1.37), normal=offset(vs), tint=color(hex);
    const shade=vs.map(v=>{
      const c=tint.clone().multiplyScalar(range(.86,1.09));
      if(v.y<.55) c.lerp(color('#636341'),.82*(1-v.y/.55));
      if(v.y>3.9) c.lerp(color('#b5ab8f'),.17);
      return c;
    });
    const skin=shade.map(c=>c.clone().multiplyScalar(.68));
    const low=vs.map(v=>xyz(v,-depth+r)), high=vs.map(v=>xyz(v,depth-r));
    join(low,high,skin,skin);
    for(const sign of [1,-1]){
      let prev=sign===1?high:low, old=skin;
      const back=sign<0;
      const sizes=vs.map((v,i)=>{
        const d=Math.min(v.distanceTo(vs[(i+1)%vs.length]),v.distanceTo(vs[(i+vs.length-1)%vs.length]));
        return Math.min(r*range(.69,1.25),d*1.20);
      });
      for(const [k,h,m] of [[.16,.5,.92],[.65,.92,1.13],[1,1,1]]){
        const ring=vs.map((v,i)=>xyz(v.clone().addScaledVector(normal[i],k*sizes[i]),sign*(depth-r*(1-h))));
        const tints=shade.map(c=>c.clone().multiplyScalar(m));
        join(prev,ring,old,tints,back);
        prev=ring; old=tints;
      }
      fill(prev,old,back);
      if(!detail) continue;
      // Occasional chisel skips, including a few pinched lobes along an edge.
      const edges=[];
      for(let i=0;i<vs.length;i++){
        const a=vs[i],b=vs[(i+1)%vs.length];
        if(a.distanceTo(b)>.19) edges.push([a,b]);
      }
      if(edges.length && rnd()<.86){
        const [a,b]=edges[Math.floor(rnd()*edges.length)];
        const d=sub(b,a).normalize(), n=pt(-d.y,d.x);
        const origin=a.clone().lerp(b,range(.31,.66)).addScaledVector(n,r*1.61);
        const along=d.clone().addScaledVector(n,range(-.19,.19)).normalize();
        const count=1+Math.floor(rnd()*3);
        for(let j=0;j<count;j++){
          const pos=origin.clone().addScaledVector(n,j*.014).addScaledVector(d,range(-.014,.014));
          mark(pos,along,range(.003,.009),range(.026,.065),sign*depth,tint.clone().multiplyScalar(range(.55,.81)),back);
        }
      }
    }
  }
  // A solid mortar backing guarantees dark recessed joints in the bore and
  // across both faces. No geometry crosses the threshold.
  const core=[pt(-1.993,.008),pt(-1.52,.008)];
  for(let i=0;i<=42;i++) core.push(arc(1.52,pi-i*pi/42));
  core.push(pt(1.52,.008),pt(1.993,.008),pt(1.993,3.98),pt(-1.993,3.98));
  const light=core.map(()=>color('#655e52')),dark=core.map(()=>color('#504a43'));
  const front=core.map(v=>xyz(v,.403)),rear=core.map(v=>xyz(v,-.403));
  fill(front,light,false); fill(rear,light,true); join(rear,front,dark,dark);

  for(const side of [1,-1]){
    const flip=vs=>vs.map(v=>pt(v.x*side,v.y));
    // The footing and impost project past the wall face, still within z=±.5.
    const courses=[
      [0,.356,'#999581',.5,.031],[.366,.495,'#b6ac94',.49,.017],
      [.507,.993,'#938d7d',.459,.034],[1.006,1.492,'#aaa594',.464,.028],
      [1.505,1.76,'#9f9a89',.461,.023],[1.769,1.858,'#948971',.484,.014],
      [1.864,1.993,'#bbb199',.5,.016]
    ];
    for(const [a,b,c,d,r] of courses) {
      const col=color(c).multiplyScalar(range(.94,1.04));
      stone(flip(rect(1.506,a,2,b)),col,d,r,b-a>.20);
      if(a>.5 && b<1.768)
        stone(flip(rect(1.559,a+.002,1.65,b-.002)),'#b6ac94',.485,.013);
    }
    // Each spandrel is coursed to match the adjacent wall. Lower edges of
    // the stones trace the outside of the arch rather than overlapping it.
    for(let i=0;i<3;i++){
      const y=2.006+i*.5, yt=y+.486;
      const vs=[pt(2,y),pt(2,yt)];
      for(let j=0;j<=6;j++){
        const h=yt-(yt-y)*j/6;
        vs.push(pt(Math.sqrt(1.879**2-(h-2)**2),h));
      }
      stone(flip(vs),['#928e82','#aaa594','#999386'][i],.459+range(-.005,.006),i?.024:.016,i);
    }
    const right=1.219+side*.051;
    stone(flip(rect(right+.013,3.506,2,4)),side>0?'#a8a58f':'#a39e8f',.463,.033,1);
    const top=[pt(right,3.506),pt(right,4),pt(.253,4)];
    for(let i=0;i<=10;i++){
      const angle=1.446+(.930-1.446)*i/10;
      top.push(arc(1.879,angle));
    }
    stone(flip(top),side>0?'#928e82':'#aaa594',.455,.023,1);
  }
  function fissure(depth,points,width){
    for(let i=1;i<points.length;i++){
      const a=pt(...points[i-1]),b=pt(...points[i]);
      const d=sub(b,a).normalize(), n=pt(-d.y,d.x);
      const u=width*(1-(i-1)/points.length), v=width*(1-i/points.length);
      const z=depth+.0007;
      const c=color('#605441'),light=color('#c8bca0');
      const x=a.clone().addScaledVector(n,u),y=b.clone().addScaledVector(n,v);
      tri(xyz(a,z),xyz(b,z),xyz(x,z),c,c,c);
      tri(xyz(b,z),xyz(y,z),xyz(x,z),c,c,c);
      tri(xyz(x,z),xyz(y,z),xyz(a.clone().addScaledVector(n,u*1.64),z),light);
    }
  }
  fissure(.464,[[-1.96,1.36],[-1.87,1.34],[-1.83,1.275],[-1.79,1.266],[-1.762,1.19]],.014);
  fissure(.464,[[-1.83,1.275],[-1.85,1.23],[-1.84,1.20]],.007);
  fissure(.463,[[1.51,3.54],[1.56,3.64],[1.54,3.68],[1.61,3.73]],.012);
  fissure(.459,[[1.833,.55],[1.80,.61],[1.746,.645],[1.722,.71]],.01);
  const wedge=(start,end,r0,r1)=>{
    const vs=[];
    for(let j=0;j<=3;j++) vs.push(arc(r1,start+(end-start)*j/3));
    for(let j=3;j>=0;j--) vs.push(arc(r0,start+(end-start)*j/3));
    return vs;
  };
  const blocks=['#b5ab97','#a49e8e','#b2ac98','#ada385','#a19b8a','#b0aa9b',
    '#c9b695','#aaa48f','#b6ac97','#aaa390','#a39b8a','#b0a891','#aaa594'];
  for(let i=0;i<13;i++){
    const start=pi*i/13+.0036,end=pi*(i+1)/13-.0036;
    if(i===6) {
      const crown=[pt(.241,4),pt(-.241,4)];
      for(let j=3;j>=0;j--) crown.push(arc(1.506,start+(end-start)*j/3));
      stone(crown,blocks[i],.5,.035,1);
    } else {
      stone(wedge(start,end,1.506,1.864),blocks[i],range(.466,.479),.026,1);
      stone(wedge(start+.001,end-.001,1.559,1.65),
        color(blocks[i]).multiplyScalar(1.12),.495,.012);
    }
  }
  const geo=new THREE.BufferGeometry();
  for(const [name,arr,n] of [['position',p,3],['uv',uv,2],['color',rgb,3]])
    geo.setAttribute(name,new THREE.Float32BufferAttribute(arr,n));
  geo.computeVertexNormals();
  const mat=new THREE.MeshStandardMaterial({name:'Warm dressed limestone and recessed lime mortar',roughness:.92,vertexColors:true,map:limestone()});
  gate.add(new THREE.Mesh(geo,mat));
  return gate;
}
