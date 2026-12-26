import * as THREE from 'three';

// 움푹 팬 타일. Repeat on a 4 x 4 m grid. Top of paving at y = 0,
// underside at -0.72 m. Crater and loose aggregate remain inside the module.
export const view = [0.39, 1.14, 1];

export function createProp() {
  const root = new THREE.Group();
  root.name='움푹 팬 타일';
  let state=22473;
  const random=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296);
  const choose=a=>a[Math.floor(random()*a.length)];
  const vec=(x,y,z)=>new THREE.Vector3(x,y,z);
  const mix=(a,b,f)=>a.clone().lerp(b,f);
  const color=(hex,f=1)=>new THREE.Color(hex).multiplyScalar(f);
  const meshes=[0,1,2].map(()=>({p:[],uv:[],rgb:[]}));
  function tri(a,b,c,x,y=x,z=x,m=0){
    const buf=meshes[m];
    const n=b.clone().sub(a).cross(c.clone().sub(a));
    if(n.lengthSq()<1e-15)return;
    const axis=Math.abs(n.y)>=Math.max(Math.abs(n.x),Math.abs(n.z))?1:Math.abs(n.x)>Math.abs(n.z)?0:2;
    for(const [pt,t] of [[a,x],[b,y],[c,z]]){
      buf.p.push(...pt.toArray());
      buf.rgb.push(t.r,t.g,t.b);
      buf.uv.push(axis===0 ? pt.z : pt.x,axis===1 ? pt.z : pt.y);
    }
  }
  function slab(from,to,s,t,m=0){
    from.forEach((a,i)=>{
      const j=(i+1)%from.length;
      tri(a,to[i],from[j],s[i],t[i],s[j],m);
      tri(to[i],to[j],from[j],t[i],t[j],s[j],m);
    });
  }
  const limestone=['#8b908c','#8b897d','#999c94','#a29885','#919488','#928a80','#969388'];
  const strata=['#65594f','#685a50','#726457','#756c66'];
  const fracture=['#888580','#807769','#7c786c','#948a78','#999489','#777672'];
  const worn=['#66763e','#50663c','#8b9446','#7d9242','#536a40'];
  const centre=vec(-.094,-.505,.038);
  const midpoint=pts=>pts.reduce((c,v)=>c.add(v),vec(0,0,0)).multiplyScalar(1/pts.length);
  // Irregular chamfers follow each slab's own slope. Extra corner facets
  // break the tooling on the otherwise rectangular paving stones.
  function stone(points,tone,depth,bevel,gap,wear=0,m=0) {
    const n=points.length;
    const mid=midpoint(points);
    let signed=0;
    for(let i=0;i<n;i++){
      const q=points[(i+1)%n];
      signed+=points[i].x*q.z-points[i].z*q.x;
    }
    if(signed<0)points.reverse();
    const partial=[];
    for(let i=0;i<n;i++){
      const a=points[(i+n-1)%n],b=points[i],c=points[(i+1)%n];
      const cut=bevel*(.41+random()*(bevel>.03?3.62:1.77));
      partial.push(mix(b,a,Math.min(.27,cut/b.distanceTo(a))));
      partial.push(mix(b,c,Math.min(.28,cut*(.6+random())/b.distanceTo(c))));
      if(bevel>=.02 && b.distanceTo(c)>.46) {
        const pos=.36+random()*.29;
        const edge=mix(b,c,pos);
        edge.lerp(mid,random()*.029);
        partial.push(edge);
      }
    }
    const edge=[],top=[],bottom=[],tc=[],ec=[],bc=[];
    const high=Math.max(...partial.map(p=>p.y));
    const offset=wear*random();
    for(let i=0;i<partial.length;i++){
      const p=partial[i];
      const dir=mid.clone().sub(p);dir.y=0;dir.normalize();
      const lap=bevel*(.54+.76*random());
      const rim=p.clone().addScaledVector(dir,gap);
      rim.y-=offset+bevel*(.67+.6*random());
      const surface=p.clone().addScaledVector(dir,gap+lap);
      surface.y-=offset+bevel*random()*.14;
      if(!wear && i===1)surface.y=high;
      if(!wear && bevel>.03 && i===4)surface.y-=.021;
      const base=rim.clone().addScaledVector(dir,bevel*.15);
      base.y-=depth;
      edge.push(rim);top.push(surface);bottom.push(base);
      const fade=Math.max(.39,1+surface.y*.89);
      tc.push(color(tone,fade*(1.005+random()*.137)));
      ec.push(color(tone,fade*(.72+random()*.16)));
      bc.push(color(tone,fade*.36));
    }
    const center=mid.clone();center.y-=offset;
    slab(bottom,edge,bc,ec,m);
    slab(edge,top,ec,tc,m);
    const floor=midpoint(bottom);
    for(let i=0;i<top.length;i++){
      const j=(i+1)%top.length;
      tri(center,top[j],top[i],color(tone,1+center.y*.86),tc[j],tc[i],m);
      tri(floor,bottom[i],bottom[j],bc[i],bc[i],bc[j],m);
    }
    return {center,top};
  }
  // Single solid bed with its upper skin depressed below the fallen slabs.
  const N=28,bed=[];
  for(let j=0;j<=N;j++){
    const row=[];
    for(let i=0;i<=N;i++){
      const x=-2+4*i/N,z=-2+4*j/N;
      const r=Math.hypot(x-centre.x,z-centre.z);
      const h=-.626+.49*THREE.MathUtils.smoothstep(r,.465,1.159);
      row.push(vec(x,h-random()*.019,z));
    }
    bed.push(row);
  }
  const edge=[];
  for(let j=0;j<N;j++){
    for(let i=0;i<N;i++){
      const a=bed[j][i],b=bed[j][i+1],c=bed[j+1][i+1],d=bed[j+1][i];
      const t=color(choose(strata),.45);
      tri(a,c,b,t,t,t,1);tri(a,d,c,t,t,t,1);
    }
    edge.push(bed[0][j]);
  }
  for(let i=0;i<N;i++)edge.push(bed[i][N]);
  for(let i=N;i>0;i--)edge.push(bed[N][i]);
  for(let i=N;i>0;i--)edge.push(bed[i][0]);
  const base=edge.map(p=>vec(p.x,-.72,p.z));
  const core=base.map(p=>color(choose(strata),.52));
  const foot=base.map(p=>color('#51453f',.81));
  const layer=(y,d)=>edge.map((p,i)=>vec(p.x*d,y+.012*Math.cos(1.82*i)+.018*Math.sin(i*.32),p.z*d));
  const lower=layer(-.517,.999),line=layer(-.474,.992),upper=layer(-.432,.999);
  const dark=base.map(()=>color('#4a403c',.72));
  const seam=base.map((_,i)=>color('#847064',.69+.059*Math.sin(i*1.37)));
  slab(base,lower,foot,seam,1);
  slab(lower,line,seam,dark,1);
  slab(line,upper,dark,core,1);
  slab(upper,edge,core,seam,1);
  for(let i=0;i<base.length;i++)tri(vec(0,-.72,0),base[i],base[(i+1)%base.length],foot[i],foot[i],foot[i],1);
  // A few hairline fractures trail out across the intact border.
  function hairline(a,b,c){
    a.lerp(b,.113);
    const v=b.clone().sub(a);const perp=vec(v.z,0,-v.x).normalize();
    const seg=[0,.23,.39,.48,.76,1].map((t,i)=>{
      const p=mix(a,b,t).addScaledVector(perp,i&&i<5?(random()-.5)*.091:0);
      p.y=-.00002;
      return p;
    });
    for(let i=0;i<5;i++){
      const x=seg[i].clone().addScaledVector(perp,.022-i*.0043);
      const y=seg[i+1].clone().addScaledVector(perp,.022-(i+1)*.0043);
      tri(seg[i],seg[i+1],x,c);
      tri(seg[i+1],y,x,c);
    }
    const start=seg[2],q=start.clone().addScaledVector(perp,.114+.043*Math.sin(a.z*2.4)).addScaledVector(v,.044);
    const end=q.clone().addScaledVector(v,.141).addScaledVector(perp,.046);
    const i=start.clone().addScaledVector(v,.031),j=q.clone().addScaledVector(v,.02);
    tri(start,i,q,c);tri(i,j,q,c);
    tri(q,j,end,c);
  }
  const P=(x,z,y=0)=>vec(x,y,z);
  for(let iz=-2;iz<2;iz++)for(let ix=-2;ix<2;ix++){
    if((ix===-1||ix===0)&&(iz===-1||iz===0))continue;
    const a=P(ix,iz),b=P(ix+1,iz),c=P(ix+1,iz+1),d=P(ix,iz+1);
    const tone=choose(limestone);
    if((ix===1&&iz===-1)||(iz===1&&ix===0)||(iz===-2&&ix===-1)||(ix===-2&&iz===0)) {
      const f=mix(a,b,random()*.39+.29),g=mix(c,d,random()*.44+.29),k=mix(f,g,.43+random()*.16);
      k.x+=random()*.22-.11;
      stone([a,f,k,g,d],tone,.24,.022,.007);
      stone([f,b,c,g,k],tone,.24,.023,.007,.021);
    } else {
      stone([a,b,c,d],tone,.234,.033,.009);
      if(ix*iz>0||iz===0||ix===-1)hairline(mix(a,b,.47+.23*Math.sin(1.218*(ix+iz))),mix(b,d,.51),color(tone,.37));
    }
  }
  // A torn annulus of broken slab noses, tilted inwards about the impact.
  const corners=[P(-1,-1),P(1,-1),P(1,1),P(-1,1),P(-1,-1)];
  const frame=[],lip=[],slope=[],heart=[];
  for(let side=0;side<4;side++){
    for(const t of [0,.13+random()*.21,.5,.61+random()*.25]){
      const p=mix(corners[side],corners[side+1],t);
      frame.push(p);
      const direction=p.clone().sub(centre);direction.y=0;
      const r=Math.min(direction.length()-.112,.858+random()*.166);
      direction.normalize();
      const point=(radius,y)=>{
        const a=centre.clone().addScaledVector(direction,radius);
        a.y=y;
        return a;
      };
      lip.push(point(r,-.001-random()*.055));
      slope.push(point(.49+random()*.146,-.285-random()*.114));
      heart.push(point(.19+random()*.10,-.459-random()*.053));
    }
  }
  for(let i=0;i<16;i++){
    const j=(i+1)%16;
    const shift=(p,d)=>p.clone().add(vec(0,-d,0));
    const fall=.024+random()*.138;
    stone([frame[i],frame[j],lip[j],lip[i]],choose(limestone),.218,.024,.008,.013);
    const x=shift(lip[i],fall),y=shift(lip[j],fall*.76),u=slope[j],v=slope[i];
    if(i%4===0||i===7||i===13){
      stone([x,y,u],choose(fracture),.216,.016,.009,.013);
      stone([x,u,v],choose(fracture),.198,.015,.008,.039);
    }else stone([x,y,u,v],choose(fracture),.231,.022,.009,.027);
    stone([v,u,heart[j],heart[i]],choose(fracture),.128,.016,.007,.022);
    if(i%2===0)stone([heart[i],heart[i+1],heart[(i+2)%16],centre],choose(strata),.114,.012,.006,.011,1);
  }
  // Broken aggregate and soft patches of growth at wet joints.
  function pebble(x,y,z,size,tone,m,ratio=.61){
    const shape=[];
    const n=5+Math.floor(random()*3);
    const angle=random()*Math.PI;
    for(let i=0;i<n;i++){
      const a=i*Math.PI*2/n;
      const u=Math.cos(a)*size*(.8+random()*.21),v=Math.sin(a)*size*ratio;
      shape.push(vec(x+u*Math.cos(angle)+v*Math.sin(angle),y-random()*.14*size,z+v*Math.cos(angle)-u*Math.sin(angle)));
    }
    stone(shape,tone,size*.65,size*.23,0,.0003,m);
  }
  for(let i=0;i<43;i++){
    const a=random()*Math.PI*2,r=.38*Math.sqrt(random());
    const x=centre.x+Math.sin(a)*r,z=centre.z+Math.cos(a)*r;
    const size=.026+Math.pow(random(),2)*.106;
    pebble(x,-.494+.19*r+.54*size,z,size,choose(fracture),1);
  }
  for(const [x,z,dx,dz] of [[-1,1,.75,0],[1,-1,0,.56],[-1,-1,0,-.58],[1,.62,0,.74],[.28,1,-.67,0],[0,-1,0,-.27],[-1.44,0,.49,0],[-1,.04,0,.5]]){
    for(let k=0;k<14;k++){
      const t=random(),size=(.045+.062*random())*(1-.52*t);
      pebble(x+dx*t+(random()-.5)*.035,-.004-random()*.013,z+dz*t+(random()-.5)*.047,size,choose(worn),2,.79);
    }
  }
  // Flat lobes of lichen take root around the wettest joints.
  function lichen(x,z,r,tint){
    const c=P(x,z,-.00012);
    const loop=[];
    for(let i=0;i<11;i++){
      const a=Math.PI*2*i/11;
      loop.push(P(x+r*(.59+random()*.46)*Math.cos(a),z+r*(.47+random()*.59)*Math.sin(a),-.00021));
    }
    for(let i=0;i<11;i++)tri(c,loop[(i+1)%11],loop[i],color(tint,.81),color(tint),color(tint),2);
  }
  for(const [x,z] of [[-1.029,-1.046],[-1.038,.122],[-1.072,.944],[1.017,1.029],[1.022,-.876],[.134,.999],[-.441,1.014]]){
    for(let i=0;i<11;i++){
      const a=i*.79;
      lichen(x+.018*i*Math.cos(a),z+.016*i*Math.sin(a),.114-i*.008,choose(worn));
    }
  }
  for (const [i,name] of ['Chipped limestone paving','Damp scree and subgrade','Moss in worn joints'].entries()){
    const g=new THREE.BufferGeometry();
    const {p,rgb,uv}=meshes[i];
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,new THREE.MeshStandardMaterial({name,vertexColors:true,roughness:.94}));
    mesh.name=name;root.add(mesh);
  }
  return root;
}
