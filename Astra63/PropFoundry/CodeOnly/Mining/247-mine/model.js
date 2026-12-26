import * as THREE from 'three';

// 광산 승강판 · deck y = .315 m, open edge faces +Z. Place on
// a 2.85 × 2.35 m landing or suspend from the top eye on the Y axis.
export const view = [.79,.42,1];

const v = (x=0,y=0,z=0) => new THREE.Vector3(x,y,z);
const X=v(1), Y=v(0,1), Z=v(0,0,1);
const TAU = Math.PI*2;
const shade = (hex, amount=1) => new THREE.Color(hex).multiplyScalar(amount);
function axes(up,normal=Z) {
  const y=up.clone().normalize();
  const x=v().crossVectors(y,Math.abs(y.dot(normal))>.997?Y:normal).normalize();
  return [x,y,x.clone().cross(y)];
}
function workshop(name) {
  const layers=[];
  function layer(name,roughness,metalness=0,map=null,extras={}) {
    const material=new THREE.MeshStandardMaterial({name,roughness,metalness,map,vertexColors:true,...extras});
    const g={p:[],uv:[],c:[],idx:[],material};
    layers.push(g);
    return g;
  }
  function put(g,p,c,u=0,t=0){
    g.p.push(...p); g.c.push(c.r,c.g,c.b);g.uv.push(u,t);
    return g.p.length/3-1;
  }
  function face(g,points,outward,c,uv,tones){
    const s=g.p.length/3;
    points.forEach((p,i)=>put(g,p,tones?shade(c,tones[i]):c,...(uv?.[i]||[[0,0],[1,0],[1,1],[0,1]][i])));
    const normal=points[1].clone().sub(points[0]).cross(points[2].clone().sub(points[0]));
    const positive=normal.dot(outward)>0;
    for(let j=2;j<points.length;j++) {
      if(positive)g.idx.push(s,s+j-1,s+j); else g.idx.push(s,s+j,s+j-1);
    }
  }
  // A plane on each arris, with tiny cut corners to catch the light.
  function block(g,p,size,r,col,frame=[X,Y,Z]) {
    const half=size.map(n=>n*.5);
    const cut=Math.min(r,.94*Math.min(...half));
    const point=(sign,i)=> {
      const a=p.clone();
      frame.forEach((d,k)=>a.addScaledVector(d,sign[k]*(half[k]-(k===i?0:cut))));
      return a;
    };
    const normal=sign=>frame.reduce((a,d,k)=>a.addScaledVector(d,sign[k]),v());
    const grain=size.indexOf(Math.max(...size)), off=p.x*.81+p.y*1.37+p.z*.76;
    for(let i=0;i<3;i++){
      const j=(i+1)%3,k=(i+2)%3;
      for(const side of [-1,1]){
        const signs=[[1,1],[-1,1],[-1,-1],[1,-1]].map(([a,b])=>{
          const s=[];s[i]=side;s[j]=a;s[k]=b;return s;
        });
        const points=signs.map(s=>point(s,i));
        const uv=signs.map(s=> {
          const u=k===grain?k:j,w=k===grain?j:k;
          return [off+s[u]*half[u]*.48,off+s[w]*half[w]*1.7];
        });
        const tones=points.map(pt=>1+(pt.y-p.y)*.16);
        face(g,points,frame[i].clone().multiplyScalar(side),shade(col,i===grain?.79:1),uv,tones);
      }
      if(!cut) continue;
      for(const a of [-1,1])for(const b of [-1,1]){
        const s=[];s[j]=a;s[k]=b;s[i]=1;
        const t=s.slice();t[i]=-1;
        const n=normal(s).add(normal(t));
        face(g,[point(s,j),point(t,j),point(t,k),point(s,k)],n,shade(col,1.11+.115*n.y));
      }
    }
    if(cut)for(const i of [-1,1])for(const j of [-1,1])for(const k of [-1,1]){
      const s=[i,j,k];
      face(g,s.map((_,a)=>point(s,a)),normal(s),shade(col,1.17));
    }
  }
  function beam(g,a,b,w,d,r,col,normal=Z){
    block(g,a.clone().lerp(b,.5),[w,a.distanceTo(b),d],r,col,axes(b.clone().sub(a),normal));
  }
  function bridge(g,a,b,n,reverse=false) {
    for(let j=0;j<n;j++){
      const k=(j+1)%n;
      if(reverse)g.idx.push(a+j,a+k,b+j,a+k,b+k,b+j);
      else g.idx.push(a+j,b+j,a+k,a+k,b+j,b+k);
    }
  }
  function turn(g,p,up,profile,n=12,cap=true,angle=0) {
    const [x,y,z]=axes(up);
    let prev;
    profile.forEach(([h,r,col,amount=1],i)=>{
      const center=p.clone().addScaledVector(y,h), s=g.p.length/3;
      for(let j=0;j<n;j++){
        const a=TAU*j/n+angle;
        const pt=center.clone().addScaledVector(x,Math.cos(a)*r).addScaledVector(z,Math.sin(a)*r);
        put(g,pt,shade(col,amount),j/n,h);
      }
      if(i)bridge(g,prev,s,n);
      if(cap&&(i===0||i===profile.length-1)){
        const m=put(g,center,shade(col,amount),.5,.5);
        for(let j=0;j<n;j++){
          const k=(j+1)%n;
          if(i===0)g.idx.push(m,s+j,s+k);else g.idx.push(m,s+k,s+j);
        }
      }
      prev=s;
    });
  }
  function finish() {
    const root=new THREE.Group();root.name=name;
    for(const b of layers){
      if(!b.idx.length)continue;
      const g=new THREE.BufferGeometry();
      for(const [key,values,k] of [['position',b.p,3],['color',b.c,3],['uv',b.uv,2]])
        g.setAttribute(key,new THREE.Float32BufferAttribute(values,k));
      g.setIndex(b.idx);g.computeVertexNormals();
      const mesh=new THREE.Mesh(g,b.material);
      mesh.name=b.material.name;
      root.add(mesh);
    }
    return root;
  }
  return {layer,put,face,block,beam,bridge,turn,finish};
}

// Compact, periodic grain shared by the plank faces.
function oakGrain(){
  const w=256,h=128,bytes=new Uint8Array(w*h*4);
  for(let i=0;i<w;i++) for(let j=0;j<h;j++){
    const u=TAU*i/w, t=TAU*j/h;
    const x=t+.08*Math.sin(u+t*2)+.04*Math.sin(2*u-t*3);
    const d=x*13+.57*Math.cos(3*x+u)+.73*Math.sin(5*x);
    const band=.64+.36*Math.sin(3*u+x*6);
    const val=231+10*Math.sin(x*5-u)+6*Math.cos(x*24)+band*(Math.cos(d)>.88?-34:Math.cos(d)>.55?13:-3);
    const k=4*(j*w+i);
    bytes[k]=Math.min(255,val+6);bytes[k+1]=Math.min(255,val);bytes[k+2]=Math.min(255,val-10);bytes[k+3]=255;
  }
  const map=new THREE.DataTexture(bytes,w,h);
  map.colorSpace=THREE.SRGBColorSpace;
  map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.minFilter=THREE.LinearMipmapLinearFilter;map.magFilter=THREE.LinearFilter;
  map.generateMipmaps=true;
  map.needsUpdate=true;
  return map;
}

export function createProp(){
  const {layer,put,face,block,beam,bridge,turn,finish}=workshop('광산 승강판');
  const wood=layer('Adzed oak · pitch and abrasion',.76,0,oakGrain());
  const steel=layer('Forged blue iron · worn arrises',.46,.64);
  const paint=layer('Oxide ground and ochre safety paint',.69,.16);
  const bright=layer('Oiled hoist chain and fasteners',.36,.79);
  const ink=0x313b45,iron=0x4b6070,trim=0x617789,edge=0x98acb5;
  const ochre=0xe7a631, amber=0xb06d26;
  const S=[-1,1];
  function fastener(p,normal,size=.034){
    turn(bright,p,normal,[
      [-.007,size,ink],[.004,size,trim],[size*.38,size*.84,edge],[size*.55,size*.62,edge]
    ],8,true,.39);
  }
  // Closed oval forged links with alternating planes. A short straight
  // section controls pitch, keeping adjacent curved ends interlocked.
  function link(center,up,normal,r,straight,tube,col,n=6,m=6) {
    const [x,y,z]=axes(up,normal);
    const s=bright.p.length/3;
    let count=0;
    for(let h=0;h<2;h++)for(let j=0;j<=n;j++) {
      if(!straight&&j===n)continue;
      const a=(h+j/n)*Math.PI;
      const radial=x.clone().multiplyScalar(Math.cos(a)).addScaledVector(y,Math.sin(a));
      const mid=center.clone().addScaledVector(y,h?-straight:straight).addScaledVector(radial,r);
      for(let k=0;k<m;k++) {
        const b=k*TAU/m;
        const pt=mid.clone().addScaledVector(z,tube*Math.sin(b)).addScaledVector(radial,tube*Math.cos(b));
        put(bright,pt,shade(col,.94+.14*Math.cos(b)),a/TAU,k/m);
      }
      if(count)bridge(bright,s+(count-1)*m,s+count*m,m);
      count++;
    }
    bridge(bright,s+(count-1)*m,s,m);
  }
  // Reinforced underside and the edge irons around a replaceable floor.
  for(const x of [-1.12,0,1.12]){
    block(wood,v(x,.101,0),[.185,.171,2.11],.021,0x81522f);
    block(steel,v(x,.025,0),[.193,.05,2.126],.012,iron);
  }
  for(const s of S){
    block(steel,v(0,.177,1.047*s),[2.72,.247,.135],.023,iron);
    block(steel,v(1.29*s,.176,0),[.145,.244,1.992],.018,iron);
    block(steel,v(0,.278,1.058*s),[2.704,.059,.144],.014,trim);
    block(steel,v(0,.079,1.054*s),[2.688,.044,.145],.01,trim);
    block(steel,v(1.305*s,.275,0),[.117,.062,2.183],.013,trim);
    block(steel,v(1.323*s,.16,0),[.097,.104,1.74],.008,ink);
    for(let j=-2;j<=2;j++)fastener(v(1.371*s,.16,j*.32),v(s));
  }
  const palette=[0xb67544,0xc78a51,0xb88049,0xd39859,0xbc7943];
  for(let j=0;j<9;j++){
    const z=(j-4)*.217;
    block(wood,v(0,.249,z),[2.483,.132,.211],.011,palette[(j*3)%5]);
    for(const s of S)fastener(v(1.101*s,.313,z),Y,.018);
    // Light and dark, broken wheel scuffs where loads cross the boards.
    for(const s of S)for(let n=0;n<3;n++){
      const x=s*(.43+n*.029+.047*Math.sin(1.7*j+s*5+n*3));
      const d=.045+.018*Math.sin(j*7+n);
      face(paint,[v(x,.3154,z-d),v(x+.006,.3154,z-.018),v(x-.005,.3154,z+d),v(x-.009,.3154,z+.021)],
        Y,shade(n===0?0x744126:0xe0a767));
    }
  }
  for(const s of S){
    block(steel,v(0,.172,s*1.116),[2.18,.146,.024],.008,ink);
    for(let j=-5;j<=5;j++) {
      const x=j*.184;
      const pts=[[x-.088,.11],[x+.013,.11],[x+.091,.233],[x-.009,.233]];
      face(paint,pts.map(([xx,y])=>v(xx,y,s*1.129)),v(0,0,s),shade(ochre),null,[.74,.88,1,.94]);
      if(j%3!==0) {
        const y=.154+.027*Math.sin(j*2);
        face(paint,[[x-.083,y-.01],[x+.009,y],[x-.033,y+.003]].map(([xx,h])=>v(xx,h,s*1.13)),v(0,0,s),shade(ink));
      }
    }
    for(const i of S)fastener(v(i*1.039,.17,1.13*s),v(0,0,s),.023);
  }
  // Three guard rails. The front edge is clear for rolling freight on.
  for(const side of S){
    for(const [y,h,col] of [[.568,.142,0x9c5f34],[1.047,.166,0xcb8344]]){
      block(wood,v(1.249*side,y,0),[.132,h,1.94],.015,col);
      for(const j of S)block(steel,v(1.249*side,y,.788*j),[.146,h+.014,.073],.009,iron);
    }
    beam(steel,v(side*1.321,.468,-.813*side),v(side*1.321,1.088,.813*side),.085,.04,.009,trim,X);
    for(const j of S)fastener(v(1.343*side,j===side?1.061:.513,.751*j),v(side),.024);
  }
  for(const [y,h,col] of [[.568,.142,0x995a32],[1.047,.166,0xc97b43]]){
    block(wood,v(0,y,-.949),[2.51,h,.135],.014,col);
    for(const i of S)block(steel,v(1.08*i,y,-.949),[.075,h+.014,.151],.009,iron);
  }
  block(steel,v(0,.721,-.95),[.114,.845,.163],.013,iron);
  for(const i of S){
    beam(steel,v(.03,.524,-1.033),v(i*1.172,1.06,-1.033),.076,.035,.009,trim);
    fastener(v(i*1.08,1.016,-1.051),v(0,0,-1));
  }
  for(const y of [.555,1.055])fastener(v(0,y,-.868),Z);
  fastener(v(.03,.524,-1.052),v(0,0,-1));
  for(const i of S)for(const j of S){
    const x=i*1.247,z=j*.953;
    block(steel,v(x,.655,z),[.173,1.05,.178],.018,iron);
    for(const t of S)block(steel,v(x+t*.054,.698,z+j*.088),[.018,.307,.017],.005,trim);
    block(steel,v(x,.248,z),[.298,.32,.269],.022,ink);
    block(steel,v(x,.326,z),[.313,.106,.28],.013,trim);
    block(steel,v(x,.478,z),[.209,.143,.21],.015,trim);
    block(steel,v(x,.992,z),[.205,.257,.214],.014,ink);
    block(paint,v(x,.997,z),[.211,.078,.217],.008,ochre);
    block(steel,v(x,1.137,z),[.245,.073,.24],.012,trim);
    block(steel,v(x,.172,j*1.118),[.292,.281,.07],.012,iron);
    for(const s of S){
      fastener(v(x+.079*s,.175,j*1.153),v(0,0,j));
      fastener(v(i*1.397,.222,z+.064*s),v(i));
    }
    for(const y of [.474,1.069]){
      fastener(v(x,y,j*1.06),v(0,0,j));
      fastener(v(1.351*i,y,z),v(i));
    }
    const bottom=v(x,1.225,z),top=v(.164*i,2.464,.123*j);
    const dir=top.clone().sub(bottom).normalize();
    const normal=dir.clone().cross(Y).normalize(),cross=dir.clone().cross(normal);
    for(const p of [bottom,top])link(p,dir,normal,.075,0,.025,edge,10,8);
    const count=11, step=(bottom.distanceTo(top)-.098)/(count*2);
    for(let n=0;n<count;n++){
      const mid=bottom.clone().addScaledVector(dir,.049+step*(2*n+1));
      link(mid,dir,n%2?normal:cross,.052,step-.052+.017,.0165,n%2?0x8b9ba2:edge);
    }
  }
  // A four-way load collector and a clear upper shackle.
  block(steel,v(0,2.588,0),[.523,.142,.41],.036,iron);
  block(paint,v(0,2.61,0),[.531,.049,.413],.011,ochre);
  for(const i of S)for(const j of S)
    fastener(v(.176*i,2.57,.208*j),v(0,0,j),.032);
  turn(steel,v(0,2.646),Y,[[0,.151,ink],[.031,.148,trim],[.066,.102,iron],[.115,.102,ink],[.132,.086,trim]],12);
  link(v(0,2.911),Y,Z,.138,.079,.039,edge,12,9);
  turn(paint,v(0,2.721),Y,[[-.017,.109,amber],[.012,.109,ochre],[.022,.102,amber]],12);
  return finish();
}
