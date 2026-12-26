import * as THREE from 'three';

// 이끼 낀 너럭바위. The base of the exposed slab rests at y = 0.
export const view = [0.48,0.55,1];

export function createProp() {
  const root = new THREE.Group();
  root.name = '이끼 낀 너럭바위';
  const V = (x,y,z)=>new THREE.Vector3(x,y,z);
  const C = (hex,k=1)=>new THREE.Color(hex).multiplyScalar(k);
  const {sin,cos,abs,min,max,PI} = Math, tau = 2*PI;
  const smooth = (a,b,t)=>THREE.MathUtils.smoothstep(t,a,b);
  let rng=727;
  const random=()=>((rng=(Math.imul(rng,1664525)+1013904223)>>>0)/4294967296);
  function batch(name,roughness) {
    const position=[],normal=[],color=[],uv=[];
    function tri(a,b,c,facet) {
      const face = b.p.clone().sub(a.p).cross(c.p.clone().sub(a.p));
      if(face.lengthSq()<1e-16) return;
      face.normalize();
      for(const x of [a,b,c]) {
        let n = x.n.clone().lerp(face,facet).normalize();
        position.push(x.p.x,x.p.y,x.p.z);
        normal.push(n.x,n.y,n.z);
        color.push(x.c.r,x.c.g,x.c.b);
        uv.push(x.p.x*0.27+0.5,0.31*x.p.z+0.22*x.p.y+0.375);
      }
    }
    function finish() {
      const g=new THREE.BufferGeometry();
      for(const [key,data,size] of [['position',position,3],['normal',normal,3],['color',color,3],['uv',uv,2]]) {
        g.setAttribute(key,new THREE.Float32BufferAttribute(data,size));
      }
      const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness});
      m.name=name;
      const mesh=new THREE.Mesh(g,m);
      mesh.name=name;
      root.add(mesh);
    }
    return {tri,finish};
  }
  const slab=batch('Weathered blue grey granodiorite',0.87);
  const moss=batch('Spring moss with shaded edges',0.96);

  // The contour follows three planes of cleavage in the stone. Each station
  // gives a small independent bevel so that some edges stay almost sharp.
  const contour = [
    [0.24,1.032],[0.78,0.984],[1.21,0.802],[1.47,0.45],
    [1.562,0.093],[1.498,-0.397],[1.144,-0.81],[0.568,-1.01],
    [0.04,-1.06],[-0.631,-0.963],[-1.07,-0.841],[-1.436,-0.535],
    [-1.58,-0.117],[-1.531,0.359],[-1.282,0.746],[-0.874,0.918],[-0.42,0.94]
  ];
  const N=contour.length*6;
  const bound=(i)=>((i%N)+N)%N;
  const corner=i=>contour[(i+contour.length)%contour.length];
  function point(u) {
    const i=Math.floor(u/6), s=(u-i*6)/6;
    const a=corner(i-1),b=corner(i),c=corner(i+1),d=corner(i+2);
    const k=0.14;
    function blend(t,w,x,y,z) {
      if(t<k) return x+0.25/k*((k-t)**2*(w-x)+(k+t)**2*(y-x));
      if(t>1-k) return y+0.25/k*((k+t-1)**2*(z-y)+(k+1-t)**2*(x-y));
      return x+(y-x)*t;
    }
    return [blend(s,a[0],b[0],c[0],d[0]),blend(s,a[1],b[1],c[1],d[1])];
  }
  // radius, height, local bedding colour. Short shelves pick up light on
  // their upper edges and turn cooler as they recede into the weathering.
  const profile = [
    [0.001,0,0x49424a],[0.67,0,0x574e50],[0.82,0.006,0x656169],
    [0.913,0.067,0x777077],[0.947,0.104,0x77757d],[0.966,0.194,0x8e8983],
    [0.97,0.225,0x827f82],[0.963,0.246,0x6b686e],[0.987,0.274,0x8c8780],
    [0.993,0.312,0x94908b],[1.006,0.435,0x908d8b],[1.007,0.542,0x969293],
    [1.006,0.607,0x969699],[0.995,0.685,0x9d9f9b],[0.978,0.733,0x989898],
    [0.948,0.775,0xaaa9a1],[0.903,0.819,0xb1afa7],[0.864,0.841,0xb9b7aa],
    [0.81,0.852,0xb6b4a8],[0.752,0.856,0xb5b0a8],[0.691,0.854,0xb5b0a8],
    [0.63,0.858,0xb5b0a8],[0.568,0.858,0xb5b0a8],[0.508,0.858,0xb5b0a8],
    [0.445,0.853,0xb5b0a8],[0.383,0.857,0xb5b0a8],[0.316,0.86,0xb5b0a8],
    [0.253,0.859,0xb5b0a8],[0.19,0.858,0xb5b0a8],[0.125,0.858,0xb5b0a8],
    [0.063,0.858,0xb5b0a8],[0.001,0.858,0xb5b0a8]
  ];
  const rows=[];
  const cracks=[
    [4,0.092,0.4,1.2,7,25],[22,0.06,0.71,-1.3,1,18],[45,0.095,0.2,0.93,6,22],
    [74,0.059,0.36,-1.27,0,17],[92,0.082,0.25,-1.72,5,20]
  ];
  const mossField=(x,y,z)=>{
    const oval=(cx,cy,cz,w,h,l)=>1-((x-cx)/w)**2-((y-cy)/h)**2-((z-cz)/l)**2;
    const shape=max(
      oval(-0.97,0.88,-0.05,0.804,0.47,0.872),
      oval(-0.64,0.82,0.63,0.567,0.333,0.54),
      oval(-0.98,0.61,0.86,0.251,0.24,0.37),
      oval(-0.1,0.88,-0.58,0.9,0.36,0.51),
      oval(0.52,0.85,-0.71,0.54,0.33,0.3),
      oval(1.18,0.89,0.13,0.526,0.367,0.52),
      oval(1.17,0.69,0.54,0.28,0.219,0.235),
      oval(0.95,0.34,0.933,0.374,0.153,0.234),
      oval(-1.375,0.14,0.35,0.24,0.16,0.55),
      oval(-0.06,0.84,0.69,0.18,0.16,0.20),
      oval(0.26,0.82,-0.19,0.192,0.15,0.192)
    );
    return shape-0.13+0.235*sin(18*x+4.3*z+1.65*sin(9*z+4*y))
      +0.139*cos(26*z-11*x+5*y)+0.147*cos(39*x+25*z-32*y)+0.077*sin(51*z+61*x);
  };
  for(let j=0;j<profile.length;j++) {
    const row=[];
    for(let i=0;i<N;i++) {
      const [r,y,c]=profile[j];
      let u=i, cavity=0, cleft=0, tilt=0;
      for(const [index,depth,phase,drift,start,end] of cracks) {
        const d=bound(i-index+N/2)-N/2;
        const t=smooth(start,start+3,j)*(1-smooth(end-3,end,j));
        const offset=drift*(0.115*(j-12)+0.24*sin(j*0.81+phase)+0.11*cos(j*1.54+phase));
        u+=offset*t*(1-smooth(1,6,abs(d)));
        if(abs(d)<=2) u-=d*t*(abs(d)===1?0.56:0.21);
        if(d===0) { cavity=depth*t; cleft=t; }
        if(abs(d)<6) tilt+=depth*t*(1-abs(d)/6)*(d<0?0.32:-0.42);
      }
      const [hx,hz]=point(u);
      const a=tau*u/N;
      const flank=sin(0.8*PI*y/0.86);
      const edge=smooth(0,0.58,r);
      const cap=smooth(11,18,j);
      const shelves=(1-smooth(10,15,j))*smooth(2,7,j);
      const fissure=(1-smooth(0.08,0.19,abs(y-0.25)));
      const radial=r + edge*(
        0.025*sin(5*a+y*4.3)+0.012*cos(9*a-y*6.8)+0.007*sin(17*a+2*y)
        +0.034*flank*(0.38+0.52*sin(4*a-4*y)+0.35*cos(3*a+y))
        -0.04*smooth(0.55,1,sin(a*5-2.8))*smooth(0.5,1,sin(j*0.79+1.3))
        -0.012*fissure*(0.55+0.45*sin(a*4))+0.005*sin(33*a+2.61*j));
      const x=(radial-cavity*(1-cap))*hx-0.09*flank*edge;
      const z=(radial-cavity*(1-cap))*hz+0.022*sin(2.7*a+1.3)*edge*shelves;
      const height=y+smooth(0.0,0.74,y)*(
        -0.055*x-0.026*z+0.031*cos(4*x-2*z)+0.021*sin(6*z+2*x)
        +0.012*cos(7*x+7*z)+0.006*cos(15*x-8*z))
        +shelves*(0.056*sin(2*a+0.61)+0.039*sin(a*4-0.57)-0.018*sin(a*8+y))
        +edge*smooth(1,6,j)*(1-cap)*(0.022*sin(a*7+1.36)+0.011*cos(a*15-y))
        +tilt-cavity*cap;
      const pos=V(x,max(0,height),z);
      const field=mossField(pos.x,pos.y,pos.z)-cleft*0.65;
      const l=0.94+0.085*cos(4*x-1.5*y+2*z)+0.068*sin(9*z+3*x-2*y)
        +0.049*cos(12*x-5*y-5*z)+0.035*sin(16*a+3.21*j)*edge+0.026*sin(27*x+16*z+25*y);
      const sediment=0.5+0.5*cos(6*x-4*z+4*y+0.6*sin(12*y+3*x));
      const col=C(c,l).lerp(C(0x89745a),0.21*sediment)
        .lerp(C(0x4d6172),0.31-0.22*sediment)
        .multiplyScalar(0.53+0.18*y+0.068*sin(6*x-9*z+4*y)+0.043*sin(31*x+39*z+61*y))
        .lerp(C(0x242535),0.91*cleft).lerp(C(0x364034),0.78*smooth(-0.4,0.16,field));
      if(j===7)col.lerp(C(0x686767),0.62*smooth(-1,0.4,sin(6*a)));
      row.push({p:pos,n:V(0,0,0),c:col,d:field});
    }
    rows.push(row);
  }
  const faces=[];
  function push(a,b,c) {
    const f=b.p.clone().sub(a.p).cross(c.p.clone().sub(a.p));
    a.n.add(f); b.n.add(f); c.n.add(f);
    faces.push([a,b,c]);
  }
  for(let j=1;j<rows.length;j++) for(let i=0;i<N;i++) {
    const a=rows[j-1][i],b=rows[j-1][bound(i+1)],c=rows[j][i],d=rows[j][bound(i+1)];
    if((i+j)%2) {push(a,b,c);push(b,d,c);}
    else {push(a,b,d);push(a,d,c);}
  }
  for(let i=0;i<N;i++) {
    push(rows[0][bound(i+1)],rows[0][i],{p:V(0,0,0),n:V(0,-1,0),d:-1,c:C(0x49424a)});
    const top=rows[rows.length-1];
    push(top[i],top[bound(i+1)],{p:V(0,0.889,0),n:V(0,1,0),d:mossField(0,0.889,0),c:C(0xb5b0a8)});
  }
  for(const row of rows) for(const a of row) a.n.normalize();

  // Clip the cushions to a continuous water-retention field. A separate
  // rounded lip turns down into the rock along each island of moss.
  function slice(poly,limit,positive=true) {
    const out=[];
    for(let i=0;i<poly.length;i++) {
      const a=poly[i],b=poly[(i+1)%poly.length];
      const x=(a.d>=limit)===positive, y=(b.d>=limit)===positive;
      if(x) out.push(a);
      if(x!==y) {
        const t=(limit-a.d)/(b.d-a.d);
        out.push({p:a.p.clone().lerp(b.p,t),n:a.n.clone().lerp(b.n,t).normalize(),d:limit});
      }
    }
    return out;
  }
  function cushion(a) {
    const {x,y,z}=a.p;
    const depth=0.055+0.014*cos(x*9.1+z*4.6)+0.01*sin(z*22.3-x*10)+0.009*cos(x*32+z*23);
    const h=(depth+0.023*smooth(0,1,a.d))*(0.33+0.67*smooth(0,0.32,a.d));
    const p=a.p.clone().addScaledVector(a.n,h);
    const shade=0.26+0.29*cos(x*6.2-y*4+z*1.4)+0.17*sin(10*x+14*z)+0.22*a.n.y;
    const c=C(0x205440).lerp(C(0x8fa239),max(0,shade)).multiplyScalar(
      0.81+0.17*sin(x*21+z*17)+0.094*sin(38*z-13*y+41*x)+0.07*cos(57*z-37*x+22*y));
    c.lerp(C(0x142d24),0.86*(1-smooth(0,0.31,a.d)));
    return {p,n:a.n,c};
  }
  function segment(poly) {
    const hull=poly.map(cushion);
    for(let j=2;j<hull.length;j++) moss.tri(hull[0],hull[j-1],hull[j],0.24);
    for(let j=0;j<hull.length;j++) {
      const k=(j+1)%hull.length;
      if(poly[j].d!==0||poly[k].d!==0) continue;
      const a=hull[j],b=hull[k];
      const lower=(x)=>({p:x.p.clone().addScaledVector(x.n,-0.012),n:x.n,c:C(0x293e27)});
      const c=lower(poly[j]),d=lower(poly[k]);
      moss.tri(c,d,a,0.87); moss.tri(a,d,b,0.87);
    }
  }
  for(const face of faces) {
    slab.tri(...face,0.22);
    const wet=slice(face,0);
    if(!wet.length)continue;
    segment(slice(wet,0.12,false));
    const mid=slice(wet,0.12);
    segment(slice(mid,0.32,false));
    segment(slice(mid,0.32));
  }
  // Clustered clumps of young moss follow the damp edges of the older pads.
  for(const row of rows) for(const a of row) {
    if(a.d>0.11||a.d< -0.46||a.p.y<0.1||random()>0.12||a.n.y< -0.15)continue;
    const drift=V(0.7,0,-0.5).cross(a.n).normalize();
    const tangent=drift.clone().cross(a.n).normalize();
    const r=0.028+random()*0.04,phase=random()*tau;
    const tint=C(0x5d883c).lerp(C(0xaab455),random()*0.72);
    const origin=a.p.clone().addScaledVector(a.n,-0.008);
    const ring=[];
    for(let i=0;i<7;i++) {
      const angle=phase+i*tau/7;
      const v=drift.clone().multiplyScalar(sin(angle)).addScaledVector(tangent,cos(angle)*0.88);
      const k=r*(0.79+random()*0.4);
      ring.push([
        {p:origin.clone().addScaledVector(v,k).addScaledVector(a.n,-r*0.22),n:v,c:C(0x233624)},
        {p:origin.clone().addScaledVector(v,k*0.86).addScaledVector(a.n,r*0.35),
          n:a.n.clone().add(v).normalize(),c:C(0x4c6f2e)}
      ]);
    }
    const head={p:origin.clone().addScaledVector(a.n,r*0.64),n:a.n,c:tint};
    for(let i=0;i<7;i++) {
      const [a,b]=ring[i],[c,d]=ring[(i+1)%7];
      moss.tri(a,c,b,0.16); moss.tri(b,c,d,0.16); moss.tri(b,d,head,0.16);
    }
  }
  // Fine star-shaped moss heads break up the silhouette at the wettest seams.
  for(const row of rows) for(const a of row) {
    if(a.d<0.21||random()>0.079||a.n.y<0.11)continue;
    const top=cushion(a);
    const pivot=top.p.clone().addScaledVector(top.n,-0.012);
    const right=top.n.clone().cross(V(0,0,1)).normalize();
    const fore=right.clone().cross(top.n).normalize();
    const size=0.034+random()*0.051;
    const phase=random()*tau;
    const bud=C(0x91b447).lerp(C(0xd3d569),random()*0.57);
    for(let i=0;i<5;i++) {
      const angle=phase+i*tau/5;
      const offset=right.clone().multiplyScalar(cos(angle)).addScaledVector(fore,sin(angle));
      const l=size*(0.73+random()*0.6),w=0.25*l;
      const across=offset.clone().cross(top.n).normalize();
      const stem=pivot.clone().addScaledVector(offset,0.13*l);
      const mid=stem.clone().addScaledVector(top.n,l*0.43).addScaledVector(offset,l*0.45);
      const tip=stem.clone().addScaledVector(top.n,l*0.72).addScaledVector(offset,l*0.82);
      const normal=top.n.clone().addScaledVector(offset,-0.68).normalize();
      const base={p:stem,n:normal,c:C(0x395823)},end={p:tip,n:normal,c:bud};
      const e1={p:mid.clone().addScaledVector(across,w),n:normal,c:top.c};
      const e2={p:mid.clone().addScaledVector(across,-w),n:normal,c:top.c};
      moss.tri(base,e1,end,0.22);moss.tri(base,end,e2,0.22);
    }
  }
  slab.finish(); moss.finish();
  return root;
}
