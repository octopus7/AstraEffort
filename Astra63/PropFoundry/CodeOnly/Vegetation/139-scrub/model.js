import * as THREE from 'three';

// 넓은잎 양치류. Place the crown at ground level. The long outer fronds
// arch away from the centre, the short new ones grow almost vertically.
export const view = [0.44, 0.53, 1];

export function createProp() {
  const fern = new THREE.Group();
  fern.name = '넓은잎 양치류';
  const {sin, cos, pow, min, max, PI} = Math;
  const V = (x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
  const C = n=>new THREE.Color(n);
  const Y = V(0,1,0);
  let seed=139039;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const arr=(n,f)=>Array.from({length:n},(_,i)=>f(i));

  function layer(name, roughness, double=false) {
    const pos=[], rgb=[], uv=[], indices=[];
    return {
      add(p,c,u=0,v=0) {
        pos.push(p.x,p.y,p.z);
        rgb.push(c.r,c.g,c.b);
        uv.push(u,v);
        return pos.length/3-1;
      },
      tri(a,b,c) {indices.push(a,b,c);},
      quad(a,b,c,d) {indices.push(a,b,c,a,c,d);},
      finish() {
        const g=new THREE.BufferGeometry();
        g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
        g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
        g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
        g.setIndex(indices);
        g.computeVertexNormals();
        const mat=new THREE.MeshStandardMaterial({name,vertexColors:true,roughness,
          side:double?THREE.DoubleSide:THREE.FrontSide});
        const mesh=new THREE.Mesh(g,mat);
        mesh.name=name;
        fern.add(mesh);
      }
    };
  }
  const leaf=layer('Fern | Broad folded leaflets',0.69,true);
  const veins=layer('Fern | Lime secondary veins',0.72,true);
  const stem=layer('Fern | Spring green stems and croziers',0.54);
  const sheath=layer('Fern | Cinnamon crown scales',0.8);

  function stalk(buf, pts, radii, colors, n=6, across=V(1,0,0)) {
    let prev, u=across.clone();
    for(let i=0;i<pts.length;i++){
      const t=pts[min(i+1,pts.length-1)].clone().sub(pts[max(0,i-1)]).normalize();
      u.addScaledVector(t,-u.dot(t)).normalize();
      const v=t.clone().cross(u);
      const row=arr(n,j=>{
        const angle=2*PI*j/n;
        const p=pts[i].clone().addScaledVector(u,radii[i]*cos(angle)).addScaledVector(v,radii[i]*sin(angle));
        const col=colors[i].clone().multiplyScalar(0.87+0.21*sin(angle));
        return buf.add(p,col,j/n,i/(pts.length-1));
      });
      if(prev) for(let j=0;j<n;j++) {
        const k=(j+1)%n;
        buf.quad(prev[j],prev[k],row[k],row[j]);
      }
      if(i===0||i===pts.length-1) {
        const center=buf.add(pts[i],colors[i],0.5,0.5);
        for(let j=0;j<n;j++) {
          const k=(j+1)%n;
          if(i===0) buf.tri(center,row[k],row[j]);
          else buf.tri(center,row[j],row[k]);
        }
      }
      prev=row;
    }
  }

  function frond(a,reach,height,drop,width,count,level) {
    const D=V(sin(a),0,cos(a)), S=V(cos(a),0,-sin(a));
    const bend=(rnd()-0.5)*0.105;
    const roll=(rnd()-0.5)*0.74;
    const hook=0.023*(rnd()-0.5);
    const center=t=>D.clone().multiplyScalar(0.012+reach*(0.17*t+0.83*t*t*(1.38-0.38*t)))
      .addScaledVector(Y,0.009+height*sin(t*(PI/2+drop))-0.012*pow(t,7))
      .addScaledVector(S,bend*sin(PI*t)+hook*t*t);
    function frame(t) {
      const p=center(t);
      const T=center(t+0.001).sub(center(t-0.001)).normalize();
      const B=S.clone().addScaledVector(T,-S.dot(T)).normalize()
        .applyAxisAngle(T,roll*(0.3+t)+0.135*sin(6*t+a));
      const N=T.clone().cross(B);
      return {p,B,N};
    }
    const hue=rnd();
    const shoottip=C(level===0?0x8bc643:level===1?0xb2d942:0xcee75c).lerp(C(0x56bb71),0.33*hue);
    const heart=C(level===0?0x126947:level===1?0x248934:0x5c9d30).lerp(C(0x08715e),hue*0.58);
    const tone=t=>heart.clone().lerp(shoottip,pow(max(0,t),2.45));
    const midrib=t=>C(0x666033).lerp(C(0xd2de57),min(1,t*1.5));
    const N=19;
    stalk(stem,arr(N,i=>center(i/(N-1))),arr(N,i=>0.0067-0.0058*i/(N-1)),
        arr(N,i=>midrib(i/(N-1))),6,S);
    const begin=level===0?0.14:0.2;
    const step=(0.855-begin)/(count-1);

    for(let i=0;i<count;i++) for(const side of [-1,1]) {
      // The paired pinnae lean towards the tip and alternate slightly.
      // Curl each half across the secondary vein, with a softer outer edge.
      const t0=begin+step*(i+(side===1?0.1:-0.09));
      const k=i/(count-1);
      const W=width*(0.61+0.45*sin(PI*(0.15+k*0.99)))*(0.93+0.13*rnd());
      const L=step*(0.96+0.12*rnd());
      const spread=step*(0.67+0.54*k+0.3*rnd());
      const curl=W*(0.13+0.19*rnd());
      const variation=0.92+rnd()*0.18;
      const green=tone(t0).multiplyScalar(variation);
      const rows=[], ribs=[];
      const pitch=0.11+0.21*k-0.15*sin(a+i);
      const profile=[[0,0.28],[0.19,0.48],[0.47,0.455],[0.71,0.315],[0.90,0.135]];
      for(const [u,half] of profile) {
        const t=t0+spread*(u*0.65+u*u*0.35);
        const {p,B,N}=frame(t);
        const h=W*(0.105*sin(u*PI)+pitch*u)-curl*u*u*u;
        const spine=p.addScaledVector(B,side*W*u).addScaledVector(N,h);
        const row=[];
        for(const v of [-1,0,1]) {
          const edge=frame(t+v*L*half);
          const x=u>0 ? W*(u-v*0.048*sin(PI*u)):0;
          let pt=v===0?spine:edge.p.addScaledVector(edge.B,x*side)
            .addScaledVector(edge.N,h-W*half*(v===1?0.134:0.21));
          const c=green.clone().lerp(shoottip,0.4*u*u).multiplyScalar(
            (0.59+0.49*pow(u,0.73))*(v===1?1.07:v===0?1.12:0.8));
          row.push(leaf.add(pt,c,u,(v+1)/2));
        }
        if(rows.length) {
          const last=rows[rows.length-1];
          for(let j=0;j<2;j++) leaf.quad(last[j],row[j],row[j+1],last[j+1]);
        }
        rows.push(row);
        if(u<0.8) {
          const T=B.clone().cross(N);
          const w=(1-u)*0.00155;
          const c=green.clone().lerp(midrib(t),0.38*(1-u)).multiplyScalar(0.85+0.25*u);
          const vein=[-1,1].map(v=>veins.add(spine.clone().addScaledVector(T,v*w)
            .addScaledVector(N,0.00055),c,u,(v+1)*0.5));
          const last=ribs[ribs.length-1];
          if(last) veins.quad(last[0],vein[0],vein[1],last[1]);
          ribs.push(vein);
        }
      }
      const end=frame(t0+spread);
      const pt=end.p.addScaledVector(end.B,side*W).addScaledVector(end.N,pitch*W-curl);
      const tip=leaf.add(pt,green.clone().lerp(shoottip,0.63),1,0.5);
      const last=rows[rows.length-1];
      leaf.tri(last[0],tip,last[1]);
      leaf.tri(last[1],tip,last[2]);
    }
    const cap=[[0.86,0.05],[0.895,0.31],[0.931,0.28],[0.968,0.15],[0.994,0.035]];
    let prev;
    for(const [t,w] of cap) {
      const {p,B,N}=frame(t);
      const row=[-1,0,1].map(v=>leaf.add(p.clone().addScaledVector(B,width*w*v)
        .addScaledVector(N,v===0?0:-0.004),tone(t).multiplyScalar(1.06+0.12*v),t,(v+1)*0.5));
      if(prev) for(let k=0;k<2;k++) leaf.quad(prev[k],prev[k+1],row[k+1],row[k]);
      prev=row;
    }
    const base=arr(5,i=>center(i*0.036));
    stalk(sheath,base,[0.010,0.013,0.011,0.008,0.003],
      [0x593620,0x884622,0xa26a2e,0x8b7032,0x9c8836].map(C),5,S);
  }
  for(let i=0;i<6;i++) frond(0.16+i*PI/3+rnd()*0.15,
    0.435+0.103*rnd(),0.21+0.077*rnd(),0.89+0.27*rnd(),0.103+0.012*rnd(),8,0);
  for(let i=0;i<5;i++) frond(0.75+i*2*PI/5+rnd()*0.14,
    0.31+0.113*rnd(),0.34+0.088*rnd(),0.45+0.32*rnd(),0.092+0.016*rnd(),8,1);
  frond(3.77,0.24,0.535,0.38,0.085,7,2);
  frond(2.02,0.19,0.504,0.31,0.076,7,2);

  // Young fern leaves open in a diminishing spiral. Orient the coil in
  // the plane of growth and let the two stems emerge at different heights.
  function crozier(x,z,H,r,a) {
    const right=V(cos(a),0,-sin(a)), normal=V(sin(a),0,cos(a));
    const pts=[],rs=[],colors=[];
    for(let i=0;i<8;i++) {
      const t=i/8;
      pts.push(V(x*(2*t-t*t),0.007+t*H,z*t));
      rs.push(0.007+0.002*t*t);
      colors.push(C(0x6c7a28).lerp(C(0xb6d948),t));
    }
    const base=V(x,0.007+H,z);
    for(let j=0;j<=34;j++) {
      const t=j/34, angle=t*PI*2.89;
      const radius=r*(1-0.83*t);
      pts.push(base.clone().addScaledVector(right,r-cos(angle)*radius)
        .addScaledVector(Y,sin(angle)*radius).addScaledVector(normal,0.008*t));
      rs.push(0.0085+0.0035*sin(t*PI)-0.004*t*t);
      colors.push(C(0xb3d94b).lerp(C(0xffcf58),t));
    }
    stalk(stem,pts,rs,colors,7,normal);
  }
  crozier(-0.137,0.036,0.632,0.047,0.48);
  crozier(0.111,0.053,0.509,0.039,0.2+PI);
  [leaf,veins,stem,sheath].forEach(b=>b.finish());
  const floor=new THREE.Box3().setFromObject(fern).min.y;
  fern.children.forEach(o=>o.geometry.translate(0,-floor,0));
  return fern;
}
