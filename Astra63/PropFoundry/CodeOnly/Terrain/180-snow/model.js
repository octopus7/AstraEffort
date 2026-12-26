import * as THREE from 'three';

// 가느다란 고드름. Origin at the height of the last drop. Snap the flat
// upper face at Y = .78 m to the underside of a branch or eave.
export const view = [.31,.085,1];

export function createProp() {
  const root=new THREE.Group();
  root.name='가느다란 고드름';
  const {sin,cos,PI,exp,pow,abs}=Math, tau=2*PI;
  const C=hex=>new THREE.Color(hex);
  const lerp=(a,b,t)=>a+(b-a)*t;
  const clamp=t=>Math.max(0,Math.min(1,t));
  const glow=x=>exp(-x*x);
  const wave=(a,center,width)=>glow(2*sin((a-center)*.5)/width);
  const pools=[];
  function layer(name,roughness,metalness,emissive) {
    const mat=new THREE.MeshStandardMaterial({name,roughness,metalness,emissive,vertexColors:true});
    const pool={mat,xyz:[],uv:[],col:[],idx:[]};
    pools.push(pool);
    return pool;
  }
  const ice=layer('Veined glacial ice',.235,.13,0x052036);
  const frost=layer('White rime and opaque air pockets',.58,.014,0x06141a);
  const gleam=layer('Polished melt runnels',.16,.12,0x16323e);
  function grid(b,nu,nv,sample,flip=false) {
    const base=b.xyz.length/3;
    for(let j=0;j<=nv;j++) for(let i=0;i<=nu;i++) {
      const u=i/nu, v=j/nv;
      const [x,y,z,c]=sample(u,v);
      b.xyz.push(x,y,z);
      b.uv.push(u,v);
      b.col.push(c.r,c.g,c.b);
      if(i===nu||j===nv) continue;
      const l=base+j*(nu+1)+i,r=l+1,t=r+nu+1,k=t-1;
      if(flip) b.idx.push(l,k,r,r,k,t);
      else b.idx.push(l,r,k,k,r,t);
    }
  }
  // A sinuous axis with a small kick where the stream changed course.
  const axis=t=>[
    .011*sin(4.6*t-.35)+.009*(1-t)*(1-t)+.004*sin(11*t+.9),
    .007*sin(7*t+.45)-.006*t
  ];
  const stations=[
    [.000,.0002],[.002,.0042],[.006,.00575],[.010,.0056],[.015,.0044],
    [.022,.0047],[.075,.007],[.153,.0104],[.232,.0139],[.312,.0177],
    [.379,.0216],[.437,.0225],[.493,.0249],[.537,.0273],[.617,.0298],
    [.691,.035],[.733,.0379],[.798,.0416],[.842,.0445],[.881,.0495],
    [.91,.058],[.944,.0665],[.965,.073],[.98,.071],[1,.068]
  ];
  const rings=[
    [.20,.009,.0007],[.341,.013,.0013],[.407,.009,.0015],[.515,.011,.0013],
    [.559,.009,.0022],[.625,.013,.0018],[.71,.013,.0019],[.767,.011,.0028],
    [.827,.012,.0032],[.857,.008,.0025],[.893,.014,.0031]
  ];
  const levels=stations.map(p=>p[0]);
  for(const [t,w] of rings) levels.push(t-w,t-.22*w,t+.46*w,t+1.05*w);
  levels.sort((a,b)=>a-b);
  function radius(t) {
    let i=1;
    while(i<stations.length-1 && t>stations[i][0]) i++;
    const [a,r]=stations[i-1],[b,s]=stations[i];
    let f=lerp(r,s,clamp((t-a)/(b-a)));
    for(const [c,w,h] of rings) f+=h*glow((t-c)/w);
    return f;
  }
  function wall(a,t,d=0) {
    const [x,z]=axis(t), k=Math.min(1,t*16);
    const theta=a+.085*sin(6*t+1.5)+.077*sin(12*t+a);
    const ripple=.07*cos(3*a+4*t)+.039*sin(7*a+6*t)+.026*sin(a*5-t*11);
    const ridge=.063*wave(a,.44+.11*cos(t*8),.31)+.052*wave(a,-1.43,.34);
    const r=radius(t)*(1+k*(ripple+ridge))+d;
    const bend=(.004*sin(2*a+17*t)+.0023*cos(4*a-7*t))*k*clamp((1-t)*20);
    return [x+sin(theta)*r,.78*t+bend-.003*clamp((t-.98)/.02),z+cos(theta)*r*.924];
  }
  const midnight=C(0x204673), blue=C(0x3593cc), sky=C(0x84e7f8);
  const crystal=C(0xe3ffff), milk=C(0xe8f5ff);
  function tint(a,t) {
    const light=.41+.23*cos(3*a+8*t)+.13*sin(21*t-a*5)+.22*cos(7*a+sin(7*t));
    const shadow=.24*wave(a,-.02,.26)+.21*wave(a,1.05,.16)+.16*glow((t-.923)/.035);
    const band=.32*wave(a,1.35,.33)+.24*wave(a,-1,.32)+.2*wave(a,-2.8,.4);
    const f=clamp(light-shadow+band);
    const c=f<.5 ? midnight.clone().lerp(blue,2*f) : blue.clone().lerp(sky,2*f-1);
    let iceLine=0;
    for(const [b,w] of rings) {
      iceLine+=(.08+.068*sin(3*a+28*b))*glow((t-b+.16*w)/(.6*w));
      iceLine-=.064*glow((t-b-1.2*w)/w);
    }
    const pale=wave(a,-.63+.138*sin(8*t),.235)*(.39+.15*cos(27*t))
      +.15*wave(a,.67,.17)+.31*glow((t-.014)/.05)+.28*glow((t-.85)/.11);
    c.lerp(crystal,clamp(pale+iceLine));
    return c.lerp(milk,.93*clamp((t-.926)/.061));
  }
  grid(ice,18,levels.length-1,(u,v)=>{
    const a=(u-.5)*tau,t=levels[Math.round(v*(levels.length-1))];
    return [...wall(a,t),tint(a,t)];
  });
  for(const t of [0,1]) grid(ice,18,1,(u,v)=>{
    const a=(u-.5)*tau,[x,y,z]=wall(a,t),[cx,cz]=axis(t);
    return [lerp(x,cx,v),y,lerp(z,cz,v),t?milk:blue];
  },!t);
  // Raised narrow bands, some milky and some densely blue, trace the
  // direction of the flowing film. They diminish towards both ends.
  function vein(start,end,angle,w,color,phase) {
    grid(gleam,3,Math.max(6,Math.ceil((end-start)*58)),(u,v)=>{
      const t=lerp(start,end,v), q=2*u-1;
      const k=pow(Math.max(0,sin(v*PI)),.62);
      const a=angle+.05*sin(phase+t*14)+.05*cos(phase+t*6)+q*w*(.08+k);
      const d=radius(t)*(.011+.018*k*(1-q*q));
      const c=tint(a,t).lerp(C(color),(.47+.49*k)*(1-.23*q*q));
      return [...wall(a,t,d),c];
    });
  }
  [
    [.045,.211,-.82,.085,0xf7ffff,2],[.236,.392,-.78,.09,0xcbfeff,2],
    [.395,.648,-.72,.062,0xf2ffff,2],[.664,.867,-.73,.109,0xcffbff,2],
    [.554,.698,-.49,.03,0xe5feff,4],[.726,.919,.67,.091,0xf8ffff,1],
    [.253,.598,.68,.046,0x94e9ff,1],[.29,.487,.06,.09,0x2b669d,4],
    [.529,.842,.086,.035,0x4ea4ce,4],[.564,.636,.25,.068,0xb3f4ff,5],
    [.321,.707,1.46,.065,0xa9faff,1],[.028,.244,1.37,.071,0xf4ffff,0],
    [.364,.917,2.21,.086,0xcbffff,3],[.093,.347,2.25,.08,0xe8ffff,3],
    [.687,.805,2.48,.035,0xe8ffff,3],[.18,.743,-2.12,.05,0x9bdbff,2],
    [.586,.924,-2.84,.097,0xe2ffff,3],[.527,.879,-1.42,.069,0xe1ffff,1]
  ].forEach(p=>vein(...p));
  // Frozen ripples interrupted along their circumference.
  rings.forEach(([t,w],i)=>{
    if(i<1) return;
    const start=-1.16+.27*sin(i*8),len=1.3+.44*cos(i*5);
    grid(gleam,10,2,(u,v)=>{
      const a=start+len*u;
      const f=Math.max(0,sin(u*PI));
      const k=t+w*(.12+.23*cos(3*a+i)+.32*(v-.5)*f);
      return [...wall(a,k,.00036),tint(a,k).lerp(crystal,.43*f)];
    });
  });
  // The lip is built up in soft lobes at the contact patch.
  const rim=[[0,.88],[.17,.996],[.35,1.042],[.68,1.045],[.88,1.02],[1,.963]];
  function snow(a,v) {
    const [cx,cz]=axis(1);
    const [k,scale]=rim[Math.round(v*(rim.length-1))];
    const lower=.75-.015*(1+sin(4*a+.7))-.006*cos(7*a)-.019*wave(a,.95,.31);
    const y=lerp(lower,.78,k);
    const r=(.078+.007*cos(5*a-1.4)+.009*sin(3*a)+.003*cos(9*a+1))*scale;
    const tint=C(0x75a7c9).lerp(milk,clamp(k*1.14+.09*cos(4*a)));
    return [cx+r*sin(a),y,cz+r*cos(a)*.87,tint];
  }
  grid(frost,40,5,(u,v)=>snow(u*tau,v));
  for(const k of [0,1]) grid(frost,40,1,(u,v)=>{
    const [x,y,z,c]=snow(u*tau,k),[cx,cz]=axis(1);
    return [lerp(x,cx,v),lerp(y,k?.78:.745,v),lerp(z,cz,v),c];
  },!k);
  // Two short runoffs are part of the same lip.
  for(const [a,len,w] of [[-.87,.129,.014],[1.52,.086,.012],[-2.56,.066,.011]]) {
    const [x,,z]=wall(a,.954);
    const p=[[.000,.002],[.04,.4],[.17,.51],[.49,.61],[.77,.81],[.89,1.16],[.951,1.35],[1,1.08]];
    grid(ice,10,p.length-1,(u,v)=>{
      const [k,r]=p[Math.round(v*(p.length-1))],b=u*tau;
      const o=w*(1-k)*.46-.027*pow(k,6);
      const c=blue.clone().lerp(crystal,clamp(.41+.24*sin(b*3)+.47*k));
      return [x+r*w*sin(b)+o*sin(a),.751-len*(1-k),z+r*w*cos(b)+o*cos(a),c];
    });
  }
  for(const [t,a,s] of [[.7,.21,.0028],[.679,.25,.0014],[.805,-.22,.002],[.384,.19,.0017],[.84,2,.0028]]) {
    const [x,y,z]=wall(a,t);
    grid(frost,7,4,(u,v)=>[x+s*sin(u*tau)*sin(v*PI),y-s*1.4*cos(v*PI),z+s*cos(u*tau)*sin(v*PI),crystal]);
  }
  for(const {mat,xyz,uv,col,idx} of pools) {
    const geom=new THREE.BufferGeometry();
    geom.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
    geom.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geom.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
    geom.setIndex(idx);
    geom.computeVertexNormals();
    const mesh=new THREE.Mesh(geom,mat);
    mesh.name=mat.name;
    root.add(mesh);
  }
  return root;
}
