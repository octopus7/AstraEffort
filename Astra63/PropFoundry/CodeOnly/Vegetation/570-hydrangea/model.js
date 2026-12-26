import * as THREE from 'three';

// 수국 덤불 · Hydrangea macrophylla. The woody crown sits at (0, 0, 0).
export const view = [.3,.475,1];

export function createProp() {
  const shrub=new THREE.Group();
  shrub.name='수국 덤불';
  const {PI,sin,cos,pow,abs}=Math, tau=PI*2;
  const V=(...xyz)=>new THREE.Vector3(...xyz),C=n=>new THREE.Color(n);
  const up=V(0,1,0);
  const polar=a=>V(cos(a),0,sin(a));
  const clamp=f=>Math.max(0,Math.min(1,f));
  const mix=(a,b,f)=>a.clone().lerp(b,f);
  const at=(p,t,l)=>p.clone().addScaledVector(t,l);
  let seed=568019;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const jitter=s=>s*(random()-.5)*2;
  const batches=[];
  function finish(name,roughness) {
    const mat=new THREE.MeshStandardMaterial({name,vertexColors:true,roughness,side:THREE.DoubleSide});
    const b={mat,xyz:[],rgb:[],uv:[],wind:[],idx:[]};
    batches.push(b);
    return b;
  }
  const branches=finish('Hazel canes and green petioles',.84);
  const foliage=finish('Serrate waxy hydrangea leaves',.625);
  const sepals=finish('Powder blue and lavender mopheads',.79);
  const centers=finish('Cream and lime fertile flowers',.72);
  function point(b,p,c,w,u,v) {
    const i=b.wind.length;
    b.xyz.push(p.x,p.y,p.z);
    b.rgb.push(c.r,c.g,c.b);
    b.wind.push(clamp(w));
    b.uv.push(u,v);
    return i;
  }
  function quad(b,a,c,d,e) {
    b.idx.push(a,c,d,a,d,e);
  }
  function spoke(axis) {
    const i=V(0,0,1).cross(axis);
    if(i.lengthSq()<.001) i.copy(up).cross(axis);
    i.normalize();
    const j=axis.clone().cross(i);
    return angle=>i.clone().multiplyScalar(cos(angle)).addScaledVector(j,sin(angle));
  }
  function branch(points,radii,colors,weights,n) {
    let last=null;
    for(let i=0;i<points.length;i++) {
      const axis=points[Math.min(i+1,points.length-1)].clone().sub(points[Math.max(i-1,0)]).normalize();
      const radial=spoke(axis);
      const ring=branches.wind.length;
      for(let k=0;k<=n;k++) {
        const d=radial(k*tau/n),p=at(points[i],d,radii[i]);
        if(weights[i]===0) p.y=0;
        const color=colors[i].clone().multiplyScalar(.94+.16*d.y+.09*cos(k*tau/n));
        point(branches,p,color,weights[i],k/n,i/(points.length-1));
        if(k&&last!==null) quad(branches,last+k-1,last+k,ring+k,ring+k-1);
      }
      last=ring;
    }
  }
  // Serrations share the same tissue as the leaf blade. The side veins run
  // along its folded surface instead of being straight rods across the curve.
  function leaf(base,direction,L,tilt,age,w,detail) {
    const heading=polar(direction), lateral=up.clone().cross(heading);
    const lift=jitter(.092)+tilt;
    const root=base.clone().addScaledVector(heading,.121*L).addScaledVector(up,.069*L);
    branch([base,root],[L*.013,L*.009],[C(0x496331),C(0x93a953)],[w,w+.063],4);
    const arch=.165+jitter(.052),twist=jitter(.244),drift=jitter(.079);
    const width=L*(.422+jitter(.038));
    const tipWind=.72+.28*random();
    const color=mix(C(0x065845),C(0x53982f),age+.15*jitter(1));
    const yellow=mix(C(0x2a9170),C(0xaae650),age);
    const shade=C(0x093833);
    const vein=mix(C(0x558561),C(0xbbd675),.2+.65*age);
    const n=detail?12:10, m=detail?4:2;
    const rings=[];
    function surface(t,s) {
      const reach=.976*t;
      const span=pow(Math.max(.0005,sin(PI*pow(t,.86))),.749)*(1-.26*t);
      const y=L*(lift*t+arch*sin(PI*t)-.373*t*t+.081*abs(s)*span+.026*sin(6*t)*s*s+twist*t*s*span);
      return root.clone().addScaledVector(heading,L*reach)
        .addScaledVector(lateral,width*span*s+L*drift*t*t).addScaledVector(up,y);
    }
    const weight=t=>w+.063+(tipWind-w-.063)*pow(t,1.36);
    for(let j=0;j<=n;j++) {
      const t=j/n,row=[];
      for(let k=0;k<=m;k++) {
        let s=2*k/m-1;
        const tooth=j>0&&j<n&&k*(m-k)===0;
        const t0=tooth?t+(j%2?.017:-.014)+jitter(.004):t;
        if(tooth) s*=j%2?1.032:.859;
        const p=surface(t0,s);
        const c=mix(shade,color,clamp(t*.61+.64*sin(t*PI)));
        c.lerp(yellow,clamp(.09*abs(s)+.4*t*t+.125*sin(PI*t)));
        c.multiplyScalar((.53+.39*age)*(.82+.13*s+.114*sin(t*PI)+.134*abs(s)));
        const i=point(foliage,p,c,weight(t),k/m,t);
        row.push(p);
        if(k*j) quad(foliage,i-m-2,i-m-1,i,i-1);
      }
      rings.push(row);
    }
    const mid=m/2;
    let prev;
    for(let j=0;j<=n;j++) {
      const t=j/n;
      const p=at(rings[j][mid],up,.00114);
      const c=vein.clone().multiplyScalar(.62+.42*t);
      const i=foliage.wind.length;
      for(const side of [-1,1]) point(foliage,at(p,lateral,side*L*(.014-.0137*t)),c,weight(t),(side+1)/2,t);
      if(prev!==undefined) quad(foliage,prev,prev+1,i+1,i);
      prev=i;
    }
    if(detail) for(let j=2;j<=8;j+=2) for(const side of [-1,1]) {
      const p=at(rings[j][mid],up,.00167);
      const q=at(rings[j+1][mid+side],up,.00212);
      const r=at(mix(rings[j+2][mid+side],rings[j+2][mid+2*side],.84),up,.00174);
      const i=foliage.wind.length;
      const c=vein.clone().lerp(color,.38);
      for(const s of [-1,1]) point(foliage,at(p,heading,L*s*.0074),c,weight(j/n),(s+1)/2,0);
      for(const s of [-1,1]) point(foliage,at(q,heading,L*s*.0052),c,weight((j+1)/n),(s+1)/2,.6);
      point(foliage,r,color,weight((j+2)/n),.5,1);
      quad(foliage,i,i+1,i+3,i+2);
      foliage.idx.push(i+2,i+3,i+4);
    }
  }
  // Each of the sterile flowers has four independently twisted, cupped
  // sepals surrounding a small fertile eye. Colours drift across the head.
  const palettes=[
    [0x152784,0x3054c9,0x729efa,0xcad9ff],
    [0x3c1d86,0x6833ad,0xaf7aec,0xebb4fe],
    [0x0e4077,0x2876c8,0x6fbef7,0xc3ecfe],
    [0x302875,0x626ad1,0xa79df7,0xe2d9ff],
    [0x497b75,0x8fc0ae,0xc9e7b1,0xfff9d6]
  ].map(row=>row.map(C));
  const outline=[[.009,-.082],[.32,-.332],[.716,-.457],[.939,-.277],
    [1,.028],[.892,.304],[.578,.425],[.151,.202]];
  function floret(p,normal,R,palette,w) {
    const around=spoke(normal), spin=random()*PI;
    const brightness=(.69+.21*normal.y+.11*normal.z)*(.91+jitter(.12));
    const tint=clamp(.16+jitter(.165));
    for(let k=0;k<4;k++) {
      const a=spin+k*PI/2+jitter(.092),out=around(a),side=around(a+PI/2);
      const len=R*(1+jitter(.094)),roll=jitter(.242);
      const base=at(at(p,out,.51*len),normal,-.012*len);
      const color=mix(palette[1],palette[2],.29+tint).multiplyScalar(brightness);
      const i=point(sepals,base,color,w+.02,.5,.52);
      for(let j=0;j<outline.length;j++) {
        const [x,z]=outline[j];
        const h=.125*x+.25*abs(z)+.13*x*x+roll*z+.02*sin(4*k+j);
        const q=p.clone().addScaledVector(out,x*len).addScaledVector(side,z*len).addScaledVector(normal,len*h);
        const c=mix(palette[0],palette[2],.076+.87*x);
        c.lerp(palette[3],.214*pow(x,3)+tint*.32);
        c.multiplyScalar(brightness*(.88+.19*x+.2*z));
        point(sepals,q,c,w+.041*x,z+.5,x);
        sepals.idx.push(i,i+1+j,i+1+(j+1)%outline.length);
      }
    }
    const eyeColor=mix(C(0xf6df96),C(0xb5e7cb),random());
    const i=point(centers,at(p,normal,.188*R),C(0xfff6c6),w+.03,.5,.5);
    const stem=point(centers,at(p,normal,-.702*R),palette[0],w-.043,.5,.5);
    for(let j=0;j<5;j++) {
      const a=j*tau/5;
      const pt=at(at(p,normal,.077*R),around(a),.143*R);
      point(centers,pt,eyeColor.clone().multiplyScalar(.8+.22*sin(a)),w,.5+.5*sin(a),.5+.5*cos(a));
      const k=i+2+j,l=i+2+(j+1)%5;
      centers.idx.push(i,k,l,stem,l,k);
    }
  }
  function head(center,axis,r,choice,w) {
    const around=spoke(axis),colors=palettes[choice];
    const young=r<.099;
    const rows=young?[1,5,9,9]:[1,6,10,11,9];
    // The mass of the small fertile florets occupies the shaded interior
    // beneath the showy sepals. The spoke ends pass through this loose cone.
    const count=10;
    for(let j=0;j<=4;j++) for(let k=0;k<=count;k++) {
      const a=k*tau/count,theta=j*.662+.004;
      const p=center.clone().addScaledVector(around(a),r*.855*sin(theta)).addScaledVector(axis,.713*r*cos(theta));
      const c=mix(colors[0],colors[1],.22+.14*cos(a*4+j*4)).multiplyScalar(.56+.2*cos(theta));
      const i=point(sepals,p,c,w+.04,k/count,j/4);
      if(j*k) quad(sepals,i-count-2,i-count-1,i,i-1);
    }
    let phase=random()*tau;
    for(let j=0;j<rows.length;j++) {
      phase+=PI/rows[j]+.2;
      const theta=j*(young?.679:.526);
      for(let k=0;k<rows[j];k++) {
        const a=phase+tau*(k+jitter(.068))/rows[j];
        const tilt=theta+jitter(.051);
        const s=around(a);
        const normal=s.clone().multiplyScalar(sin(tilt)).addScaledVector(axis,cos(tilt));
        const size=r*(.99+jitter(.058));
        const p=center.clone().addScaledVector(s,size*sin(tilt)).addScaledVector(axis,.87*size*cos(tilt));
        const ww=w+.1+jitter(.024);
        floret(p,normal,size*(young?.461:.374),colors,ww);
      }
    }
  }
  function cane(x,y,z,r,hue,lean,swing) {
    const center=V(x,y,z), bearing=Math.atan2(z,x);
    const radial=polar(bearing), side=polar(bearing+PI/2);
    const axis=up.clone().addScaledVector(radial,lean).addScaledVector(side,swing).normalize();
    const foot=radial.clone().multiplyScalar(.023).addScaledVector(side,jitter(.011));
    const neck=at(center,axis,-.52*r);
    const points=[],colors=[],weights=[],radii=[];
    const endWeight=.46+.192*y;
    const nodes=[0,.12,.321,.516,.69,.833,1];
    for(const t of nodes) {
      const p=mix(foot,neck,t);
      p.addScaledVector(radial,.047*sin(t*PI)).addScaledVector(side,swing*.22*sin(tau*t));
      points.push(p);
      weights.push(endWeight*t**1.57);
      radii.push((.015-.0099*t)*(.82+y*.22));
      colors.push(mix(C(0x694431),C(0x768e36),clamp((t-.12)*1.68)));
    }
    branch(points,radii,colors,weights,6);
    for(let j=2;j<=5;j++) {
      const angle=bearing+.31+(j%2)*PI/2+jitter(.319);
      const f=nodes[j];
      const detail=(j===5||z>.01&&j>2);
      for(const s of [0,PI]) {
        const size=(.291-.032*f+jitter(.027))*(.77+.267*y);
        leaf(points[j],angle+s+jitter(.149),size,.103+f*.074+jitter(.152),
          .14+f*.58+jitter(.08),weights[j],detail);
      }
    }
    head(center,axis,r,hue,endWeight);
  }
  // Young lime heads have not yet developed their mature blue colour.
  cane(-.108,.952,.009,.139,0,.185,.133);
  cane(.221,.822,-.203,.126,1,.43,.18);
  cane(-.339,.677,.171,.125,2,.53,-.22);
  cane(.128,.702,.285,.132,3,.445,.095);
  cane(.451,.557,.028,.091,4,.63,.31);
  cane(-.157,.471,.374,.084,1,.57,.16);
  cane(-.289,.645,-.232,.097,0,.56,-.19);
  for(const [x,h,z] of [[.222,.431,.341],[-.321,.391,-.058],[.11,.694,-.045],[.156,.486,-.359]]) {
    const bearing=Math.atan2(z,x);
    const base=polar(bearing).multiplyScalar(.028);
    const tip=V(x,h,z);
    const midway=mix(base,tip,.68).addScaledVector(polar(bearing),.034);
    branch([base,midway,tip],[.01,.007,.004],[C(0x593c2b),C(0x647b35),C(0x779643)],[0,.27,.48],5);
    for(const s of [0,PI]) {
      leaf(midway,bearing+s+jitter(.29),.238,.031,.35,.27,false);
      leaf(tip,bearing+s+PI/2+jitter(.29),.249,.246,.69,.48,z>0);
    }
  }
  for(const b of batches) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(b.xyz,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    g.setAttribute('color',new THREE.Float32BufferAttribute(b.rgb,3));
    g.setAttribute('windWeight',new THREE.Float32BufferAttribute(b.wind,1));
    g.setIndex(b.idx);
    g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,b.mat);
    mesh.name=b.mat.name;
    shrub.add(mesh);
  }
  return shrub;
}
