import * as THREE from 'three';

// 흙길 갈림길. 4 m square, finished grade Y = 0. A cart lane enters at +Z
// and branches to both X edges. Each open edge has a centred 3 m dirt path.
// Rotate in quarter turns for the other junctions. The north edge is turf.
export const view=[.32,1.738,1];

export function createProp() {
  const root=new THREE.Group();
  root.name='흙길 갈림길';
  let seed=49673022;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const range=(a,b)=>a+(b-a)*rnd();
  const pick=list=>list[Math.floor(rnd()*list.length)];
  const {sin,cos,PI,max,min,exp,abs,hypot,floor}=Math,tau=2*PI;
  const vec=(x,y,z)=>new THREE.Vector3(x,y,z),Y=vec(0,1,0);
  const add=(a,b,t=1)=>a.clone().addScaledVector(b,t);
  const sub=(a,b)=>a.clone().sub(b);
  const lerp=(a,b,t)=>a.clone().lerp(b,t);
  const tone=(c,f=1)=>new THREE.Color(c).multiplyScalar(f);
  const blend=(a,b,t)=>tone(a).lerp(tone(b),t);
  const smooth=(a,b,x)=>{const t=min(1,max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
  const all=[];
  function batch(name,roughness) {
    const m={name,roughness,p:[],uv:[],colors:[],n:[]};all.push(m);return m;
  }
  const ground=batch('Ochre cartway • packed clay and grass shoulders',.95);
  const edge=batch('Cut subsoil • layers of loam',1);
  const gravel=batch('Pebbles and weathered stone chips',.86);
  const grass=batch('Meadow fescue and broadleaf weeds',.83);
  const bloom=batch('Buttercups and white clover',.74);
  function vertex(p,c,n){return {p,c:tone(c),n};}
  function tri(m,a,b,c,n,smooth=0){
    const face=sub(b.p,a.p).cross(sub(c.p,a.p));
    if(face.lengthSq()<1e-17) return;
    if(face.dot(n)<0){face.negate();[b,c]=[c,b];}
    face.normalize();
    for(const k of [a,b,c]){
      const q=k.n?lerp(face,k.n,smooth).normalize():face;
      m.p.push(k.p.x,k.p.y,k.p.z);
      m.uv.push(.5+.25*k.p.x+.14*k.p.y,.5+.25*k.p.z+.34*k.p.y);
      m.colors.push(k.c.r,k.c.g,k.c.b);
      m.n.push(q.x,q.y,q.z);
    }
  }
  function quad(m,a,b,c,d,n,s=0) {tri(m,a,b,c,n,s);tri(m,a,c,d,n,s);}
  // Signed width to the nearer of the two road margins.
  function width(x,z) {
    const l=abs(x),run=max(l,z);
    const fade=smooth(0,.31,2-max(l,abs(z)));
    const lower=.946+.554*(run-1)**2-min(l,z);
    const upper=z+1.5-1.03*(1-smooth(-.23,1.8,l))**1.4;
    const jitter=.048*sin(15*x-8*z)+.039*cos(11*z+6*x)+.022*sin(27*z+21*x);
    return min(lower,upper)+fade*jitter;
  }
  // Quarter circles are tangent to the three straight connectors. Their two
  // wheel lines merge naturally into a single pair on the incoming road.
  const turn=1.485;
  function route(x,z,w) {
    const d=abs(2-max(abs(x),abs(z)));
    const wander=smooth(.02,.42,d)*(.025*sin(5*x+z*3.5)+.014*sin(13*z-5*x));
    let rut=9,dust=9;
    for(const sign of [-1,1]){
      const q=turn-hypot(max(0,turn-x*sign),max(0,turn-z));
      rut=min(rut,abs(abs(q+wander)-.545));
      dust=min(dust,abs(q));
    }
    const reveal=smooth(.005,.27,d)*smooth(.023,.204,w);
    const wear=.76+.11*cos(x*10+sin(z*16))+.13*sin(z*8.2+cos(7*x));
    const furrow=exp(-((rut/.064)**2))*reveal*wear;
    const shoulder=exp(-(((rut-.09)/.038)**2))*reveal;
    const sweep=exp(-((rut/.153)**2));
    return {furrow,shoulder,sweep,dust};
  }
  function height(x,z) {
    const w=width(x,z);
    const fade=smooth(0,.17,2-max(abs(x),abs(z)));
    const {furrow,shoulder}=route(x,z,w);
    const lumps=.0032*(sin(11*x+cos(z*5))+cos(z*9-x*4)+.42*sin(x*23+z*25));
    return fade*(lumps-.004+.006*smooth(.12,-.19,w)-.018*furrow+.0031*shoulder);
  }
  function terrain(x,z) {
    const w=width(x,z), {furrow,shoulder,sweep,dust}=route(x,z,w);
    const fade=smooth(0,.28,2-max(abs(x),abs(z)));
    const s=.5+.25*(sin(x*8.3-2.24*z)+sin(x*4.5+z*10));
    const variation=.97+fade*(.039*sin(18*x+cos(5*z))+.043*cos(13*z+sin(x*11))+.03*sin(x*47-z*17));
    const clay=blend(0x98552e,0xbe8b54,.43+.31*s);
    const sand=blend(clay,0xcf9c64,.37*exp(-2*dust*dust)+.21*sweep);
    const ruts=blend(sand,0x733d20,furrow*.67);
    const road=blend(ruts,0xca8e58,.31*shoulder);
    const loam=blend(0x724b2c,road,smooth(-.085,.235,w));
    const green=blend(0x446629,0x94ac40,.15+.71*s);
    const sod=blend(0x6f8034,green,smooth(.014,.32,-w));
    let c=blend(sod,loam,smooth(-.094,.01,w));
    const seam=blend(0x789332,0xb17b48,smooth(-.052,.052,w));
    c=blend(seam,c,fade);
    const e=.009;
    const n=vec(height(x-e,z)-height(x+e,z),e*2,height(x,z-e)-height(x,z+e)).normalize();
    return vertex(vec(x,height(x,z),z),tone(c,variation),n);
  }
  const N=80;
  const grid=Array.from({length:N+1},(_,j)=>Array.from({length:N+1},(_,i)=>terrain(-2+4*i/N,-2+4*j/N)));
  for(let i=0;i<N;i++) for(let j=0;j<N;j++){
    const a=grid[j][i],b=grid[j][i+1],c=grid[j+1][i+1],d=grid[j+1][i];
    if((i+j)%2) quad(ground,a,b,c,d,Y,.86);
    else quad(ground,b,c,d,a,Y,.86);
  }
  const sides=[grid[0],grid[N],grid.map(row=>row[0]),grid.map(row=>row[N])];
  const normals=[vec(0,0,-1),vec(0,0,1),vec(-1,0,0),vec(1,0,0)];
  for(let k=0;k<4;k++){
    let prev;
    for(let i=0;i<=N;i++){
      const a=sides[k][i],p=a.p;
      const surface=blend(0x704630,a.c,.58);
      const b=vertex(add(p,Y,-.028-.008*cos(21*p.x+15*p.z)),surface);
      const c=vertex(add(p,Y,-.053-.01*sin(5*p.x+4*p.z)),0x986039);
      const d=vertex(add(p,Y,-.14),0x63361f);
      const row=[a,b,c,d];
      if(prev) for(let t=0;t<3;t++)quad(edge,prev[t],row[t],row[t+1],prev[t+1],normals[k]);
      prev=row;
    }
  }
  quad(edge,...[[-2,-2],[2,-2],[2,2],[-2,2]].map(([x,z])=>vertex(vec(x,-.14,z),0x613b28)),vec(0,-1,0));
  // Barycentric sampling of the finished mesh seats small details even in ruts.
  function at(x,z){
    const a=(x+2)*N/4,b=(z+2)*N/4;
    const i=min(N-1,max(0,floor(a))),j=min(N-1,max(0,floor(b)));
    const u=a-i,v=b-j;
    const A=grid[j][i].p.y,B=grid[j][i+1].p.y,C=grid[j+1][i+1].p.y,D=grid[j+1][i].p.y;
    const y=(i+j)%2 ?
      (u>v? A+(B-A)*u+(C-B)*v : A+(D-A)*v+(C-D)*u):
      (u+v<1? A+(B-A)*u+(D-A)*v : C+(B-C)*(1-v)+(D-C)*(1-u));
    return vec(x,y,z);
  }
  const rockColors=[0xa58763,0xcdb387,0x998269,0x958777,0xc69262,0xbf905e];
  function pebble(x,z,r,stone=true){
    if(max(abs(x),abs(z))>1.994-r*1.25)return;
    const p=at(x,z),n=stone?6:5;
    const angle=rnd()*tau,ry=r*range(.34,.76),rz=r*range(.55,.94);
    const color=stone?pick(rockColors):pick([0xb27242,0xe1ae72,0xc78e54,0xdfb780]);
    const low=[],lip=[],top=[];
    for(let i=0;i<n;i++) {
      const a=angle+tau*(i+range(-.14,.14))/n;
      const dir=vec(sin(a)*r,0,cos(a)*rz).multiplyScalar(range(.83,1.07));
      low.push(vertex(add(add(p,dir),Y,-ry*.15-.002),tone(color,.56)));
      lip.push(vertex(add(add(p,dir),Y,ry*.49),tone(color,.86)));
      top.push(vertex(add(add(p,dir,.74),Y,ry*range(.72,.95)),tone(color,1.14)));
    }
    const peak=vertex(add(p,Y,ry),tone(color,1.18));
    for(let i=0;i<n;i++){
      const k=(i+1)%n,dir=sub(low[i].p,p);
      if(stone) {
        quad(gravel,low[i],low[k],lip[k],lip[i],dir);
        quad(gravel,lip[i],lip[k],top[k],top[i],add(dir,Y,r*.43));
      }
      const a=stone?top:low;
      tri(gravel,a[i],a[k],peak,Y);
    }
  }
  for(let i=0;i<155;i++){
    const x=range(-1.91,1.91),z=range(-1.91,1.91),w=width(x,z);
    if(w<-.22 || (w>.32&&rnd()<.73))continue;
    const size=w<.15?range(.038,.076):range(.014,.039);
    pebble(x,z,size);
    for(let j=0;j<3;j++) pebble(x+range(-.14,.14),z+range(-.13,.13),size*range(.15,.49),false);
  }
  for(const [x,z,r] of [[.17,-.612,.114],[-.075,-.641,.077],[-1.485,1.274,.092],[1.286,1.209,.105],[-1.67,-1.613,.101],[1.576,-1.549,.085]]) {
    pebble(x,z,r);pebble(x+r*.9,z+r*.64,r*.54);
  }
  function tuft(x,z,sz,broad=false) {
    const point=at(x,z),shade=pick([0x729732,0x729a2d,0x5b8c37,0x8ea737,0x83ab3a]);
    const count=broad?6:5;
    for(let k=0;k<count;k++){
      const a=tau*(k+rnd()*.53)/count;
      const f=vec(sin(a),0,cos(a)),w=vec(cos(a),0,-sin(a));
      const base=add(add(point,f,sz*.137),Y,-.009);
      const d=sz*(broad?.157:.091);
      const h=sz*range(.58,1.24)*(broad?.6:1);
      const middle=add(add(base,Y,h*.65),f,sz*.29);
      const tip=add(add(base,Y,h),f,sz*(broad?.88:.595));
      const n=add(Y,f,-.81).normalize();
      const rootColor=tone(shade,.44),tipColor=blend(shade,0xd7dc63,range(.23,.8));
      const A=vertex(add(base,w,d*.58),rootColor),B=vertex(add(base,w,-d*.58),rootColor);
      const C=vertex(add(middle,w,-d),tone(shade,1.02)),D=vertex(add(middle,w,d),shade);
      const E=vertex(tip,tipColor);
      for(const s of [1,-1]){
        const normal=n.clone().multiplyScalar(s);
        quad(grass,A,B,C,D,normal);
        tri(grass,C,D,E,normal);
      }
    }
  }
  for(let i=0;i<590;i++){
    const x=range(-1.861,1.861),z=range(-1.861,1.861),w=width(x,z);
    if(w>.052) continue;
    if(w<-.29&&rnd()>.64)continue;
    tuft(x,z,range(.059,.112),i%3===1);
  }
  function flower(x,z,r,gold) {
    const base=at(x,z);
    const mid=add(base,Y,r*2.05);
    const side=vec(r*.085,0,0);
    const green=0x498230;
    const top=vertex(add(mid,Y,r*.34),0xfaa322);
    for(const j of [-1,1]) quad(grass,vertex(sub(base,side),green),vertex(add(base,side),green),vertex(add(mid,side),green),vertex(sub(mid,side),green),vec(0,0,j));
    const petal=gold?0xffd447:0xffefbc;
    const radial=(a,d,y)=>vec(sin(a)*d*r,y*r,cos(a)*d*r);
    for(let i=0;i<5;i++) {
      const a=i*tau/5;
      const q=vertex(add(mid,radial(a+.42,.79,.2)),petal);
      const b=vertex(add(mid,radial(a-.42,.79,.23)),petal);
      const end=vertex(add(mid,radial(a,1,.27)),petal);
      const center=vertex(mid,0xf5bc35);
      const u=vertex(add(mid,radial(a,.411,.157)),0xfacc29);
      const v=vertex(add(mid,radial(a+tau/5,.411,.157)),0xffbe17);
      quad(bloom,center,b,end,q,Y);
      tri(bloom,top,u,v,Y);
    }
  }
  for(const [x,z] of [[-.417,-1.217],[.25,-.859],[1.484,1.49],[-1.45,1.57],[1.311,-1.68],[-1.37,-1.71]]){
    for(let i=0;i<4;i++) {
      const bx=x+range(-.121,.121),bz=z+range(-.115,.115);
      tuft(bx,bz,.077,true);
      flower(bx,bz,range(.038,.052),i===0);
    }
  }
  for(const m of all){
    const g=new THREE.BufferGeometry();
    for(const [a,v,d] of [['position',m.p,3],['normal',m.n,3],['color',m.colors,3],['uv',m.uv,2]]) g.setAttribute(a,new THREE.Float32BufferAttribute(v,d));
    const mesh=new THREE.Mesh(g,new THREE.MeshStandardMaterial({name:m.name,vertexColors:true,roughness:m.roughness}));
    mesh.name=m.name;root.add(mesh);
  }
  return root;
}
