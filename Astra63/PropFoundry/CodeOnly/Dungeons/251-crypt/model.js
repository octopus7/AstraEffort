import * as THREE from 'three';

// 빈 돌관. Adult length, with the head at -X. The lip has a cut seat for a lid.
export const view = [0.62,1.12,1.0];

export function createProp() {
  const group = new THREE.Group();
  group.name = '빈 돌관';
  const C = hex => new THREE.Color(hex);
  const {PI,sin,cos,hypot,min,max,abs} = Math;
  const cut = (x,a,b) => THREE.MathUtils.smoothstep(x,a,b);
  // Low-contrast mineral blooms. A single small, tileable linear colour wash.
  function limestoneWash() {
    const N=128, data=new Uint8Array(N*N*4);
    let seed=1403;
    const rand=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
    function layer(k) {
      const v=Array.from({length:k*k},()=>rand()-0.5);
      const f=(x,y)=>v[(x%k)+k*(y%k)];
      return (x,y)=>{
        const u=k*x/N,w=k*y/N,a=Math.floor(u),b=Math.floor(w);
        const i=cut(u-a,0,1),j=cut(w-b,0,1);
        return (f(a,b)*(1-i)+f(a+1,b)*i)*(1-j)+(f(a,b+1)*(1-i)+f(a+1,b+1)*i)*j;
      };
    }
    const l1=layer(6),l2=layer(12),l3=layer(31),l4=layer(58);
    for(let y=0;y<N;y++) for(let x=0;x<N;x++) {
      const t=l1(x,y)*0.52+l2(x,y)*0.34+l3(x,y)*0.29+l4(x,y)*0.13;
      const stain=cut(t,0.06,0.19);
      const a=190-56*t-29*stain+12*(rand()-0.5);
      const i=(x+N*y)*4;
      data[i]=a;data[i+1]=a+1;data[i+2]=a+6-15*stain;data[i+3]=255;
    }
    const map=new THREE.DataTexture(data,N,N);
    map.wrapT=map.wrapS=THREE.RepeatWrapping;
    map.generateMipmaps=true;map.magFilter=THREE.LinearFilter;
    map.minFilter=THREE.LinearMipmapLinearFilter;
    map.needsUpdate=true;
    return map;
  }
  const stone = new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.87,map:limestoneWash()});
  const bronze = new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.49,metalness:0.62});
  stone.name = 'Honed sepulchral limestone';
  bronze.name = 'Worn bronze with traces of verdigris';
  function surface(material) {
    const p=[], n=[], co=[], uv=[];
    function add(g,shade,frame) {
      if(frame) g.applyMatrix4(frame);
      if(!g.attributes.normal) g.computeVertexNormals();
      const attrs=g.attributes, pt=new THREE.Vector3(), norm=new THREE.Vector3();
      const end=g.index ? g.index.count : attrs.position.count;
      for(let i=0;i<end;i++) {
        const j=g.index?g.index.getX(i):i;
        pt.fromBufferAttribute(attrs.position,j);
        norm.fromBufferAttribute(attrs.normal,j);
        const c=shade?shade(pt,norm):new THREE.Color().fromBufferAttribute(attrs.color,j);
        p.push(pt.x,pt.y,pt.z); n.push(norm.x,norm.y,norm.z); co.push(c.r,c.g,c.b);
        if(attrs.uv) uv.push(attrs.uv.getX(j),attrs.uv.getY(j));
        else uv.push(pt.x+pt.z*0.35,pt.y+pt.z*0.46);
      }
      g.dispose();
    }
    function finish() {
      const geo=new THREE.BufferGeometry();
      for(const [name,a,k] of [['position',p,3],['normal',n,3],['color',co,3],['uv',uv,2]])
        geo.setAttribute(name,new THREE.Float32BufferAttribute(a,k));
      const mesh=new THREE.Mesh(geo,material);
      mesh.name=material.name;
      group.add(mesh);
    }
    return {add,finish};
  }
  const block=surface(stone), metal=surface(bronze);

  // Each cross section is offset along the mitres, preserving the shoulder
  // angle and a constant wall thickness all the way around the taper.
  const outline=[[-1.16,-0.322],[-0.62,-0.532],[1.16,-0.319],
                 [1.16,0.319],[-0.62,0.532],[-1.16,0.322]];
  const side=outline.map(([x,z],i)=>{
    const [x1,z1]=outline[(i+1)%6];
    const l=hypot(x1-x,z1-z);
    return {x,z,l,dx:(x1-x)/l,dz:(z1-z)/l};
  });
  const corners=side.map((p,i)=>{
    const a=side[(i+5)%6], b=side[i], f=1/(1+a.dx*b.dx+a.dz*b.dz);
    return [-(a.dz+b.dz)*f,(a.dx+b.dx)*f];
  });
  const point=(i,d)=>[side[i].x+corners[i][0]*d,side[i].z+corners[i][1]*d];
  const outlineSamples=[];
  for(let i=0;i<6;i++) {
    const e=side[i], prev=side[(i+5)%6];
    const radius=(i===1||i===4)?0.067:0.044;
    for(let j=0;j<4;j++) {
      const t=j/4;
      outlineSamples.push({i,s:0,panel:0,at:d=>{
        const [x,z]=point(i,d), r=radius*(1-d*1.9);
        return [x+r*(-prev.dx*(1-t)**2+e.dx*t*t),z+r*(-prev.dz*(1-t)**2+e.dz*t*t)];
      }});
    }
    const r1=(i===0||i===3)?0.067:0.044;
    const stops=[radius,0.086,0.108,0.128];
    const interior=Math.ceil((e.l-0.256)/0.042);
    for(let j=1;j<interior;j++) stops.push(0.128+(e.l-0.256)*j/interior);
    stops.push(e.l-0.128,e.l-0.108,e.l-0.086);
    // Corner rounding on each side meets the straight run at its tangent.
    for(const s of stops) {
      const panel=cut(min(s,e.l-s),0.086,0.128);
      outlineSamples.push({i,s,panel,at:d=>{
        const [x,z]=point(i,d), [x2,z2]=point((i+1)%6,d);
        const t=(s-radius)/(e.l-r1-radius), f=1-d*1.9;
        return [
          (x+radius*f*e.dx)*(1-t)+(x2-r1*f*e.dx)*t,
          (z+radius*f*e.dz)*(1-t)+(z2-r1*f*e.dz)*t
        ];
      }});
    }
  }
  const count=outlineSamples.length;
  // (edge, distance, half width, depth) of local chips along the upper moulding.
  const nicks=[[4,0.19,0.081,0.033],[4,1.05,0.076,0.025],[4,1.54,0.063,0.019],
    [2,0.41,0.07,0.017],[5,0.31,0.057,0.019],[1,0.59,0.08,0.023],[1,1.48,0.048,0.018],
    [3,0.24,0.066,0.019],[0,0.4,0.068,0.019]];
  function ring(y,inset,hex,relief=0,wear=0,contract=1) {
    return outlineSamples.map(({i,s,panel,at})=>{
      let nick=0;
      for(const [j,d,w,h] of nicks) if(i===j) nick+=h*max(0,1-abs(s-d)/w);
      const [x,z]=at(inset+panel*relief+wear*nick*0.8);
      const f=sin(7*x+4*z)+0.63*cos(21*x-9*z+2*y)+0.32*sin(35*z+32*y+9*x);
      const mottling=0.036*f+0.026*cos(17*y-4*x+13*z)+0.012*sin(66*y+92*z-58*x);
      const green=cut(0.68*cos(12*x+6*z)+0.43*sin(21*z-6*x+9*y)+0.35*cos(30*x-6*z),0.39,1.3);
      const c=C(hex).lerp(C(0x71784f),green*0.42);
      c.multiplyScalar(0.91+mottling-wear*nick*13.1-0.14*panel*relief/0.018);
      return {x:x*contract,y:y-0.68*nick*wear+(y>0?0.0016*f:0),z:z*contract,c};
    });
  }
  // Bands share normals along a curve, with a clean arris at each ledge.
  function band(...rows) {
    const pos=[],rgb=[],idx=[],uv=[];
    for(let k=0;k<rows.length;k++) {
      const row=rows[k];
      for(let i=0;i<count;i++) {
        const {x,y,z,c}=row[i];
        pos.push(x,y,z);rgb.push(c.r,c.g,c.b);
        uv.push(x+z*0.35,y+z*0.46);
        if(k>0) {
          const j=(k-1)*count+i, a=(k-1)*count+(i+1)%count;
          idx.push(j,j+count,a+count,j,a+count,a);
        }
      }
    }
    const g=new THREE.BufferGeometry();
    for(const [name,a,k] of [['position',pos,3],['color',rgb,3],['uv',uv,2]])
      g.setAttribute(name,new THREE.Float32BufferAttribute(a,k));
    g.setIndex(idx);
    block.add(g);
  }
  function close(row,y,hex,up) {
    const g=new THREE.BufferGeometry();
    const pos=[0,y,0],rgb=C(hex).toArray(),idx=[];
    for(let i=0;i<count;i++) {
      const v=row[i],a=i+1,b=(i+1)%count+1;
      pos.push(v.x,v.y,v.z);rgb.push(v.c.r,v.c.g,v.c.b);
      if(up) idx.push(a,0,b); else idx.push(a,b,0);
    }
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
    g.setIndex(idx);
    block.add(g);
  }
  let prev=ring(0,0.028,0x6d6960);
  close(prev,0,0x736e63,false);
  const course=(...profile)=>{
    const rows=profile.map(p=>ring(...p));
    band(prev,...rows);
    prev=rows[rows.length-1];
  };
  // Splayed foot, dark recessed fillet and a continuous recessed field.
  course([0.024,-0.015,0x9d9787],[0.036,-0.021,0xa8a08e]);
  course([0.099,-0.021,0xa9a18e]);
  course([0.110,-0.017,0xbdb6a4],[0.144,0.023,0xb1ab98]);
  course([0.151,0.035,0x655f54],[0.168,0.035,0x716e64]);
  course([0.185,0.018,0x918b7e],[0.2,0.016,0xada692]);
  course([0.233,0.016,0xa9a28f],[0.253,0.016,0xbeb6a2,0.010],
    [0.269,0.016,0x98988c,0.019],[0.32,0.016,0x91958d,0.019],
    [0.39,0.016,0x9c9e92,0.019],[0.47,0.016,0xa8a89a,0.019],
    [0.524,0.016,0x95978b,0.019],[0.541,0.016,0x929385,0.009],
    [0.557,0.016,0xb5ae9b],[0.579,0.016,0x959283]);
  course([0.59,0.031,0x736c5f],[0.603,0.031,0x6e695d]);
  course([0.618,0.012,0x928d7d],[0.645,-0.017,0xb1aa99,0,0.12]);
  course([0.66,-0.025,0xafa896,0,0.25],[0.704,-0.025,0xbeb7a4,0,0.83],
    [0.72,-0.019,0xc7bea9,0,1],[0.738,0.004,0xd4cbb5,0,1]);
  course([0.738,0.054,0xbdb69f,0,0.14],[0.738,0.079,0xc7bea7]);
  course([0.729,0.09,0xb1aa97],[0.7,0.09,0x8a877a]);
  course([0.698,0.12,0xb5ad98],[0.689,0.131,0xa39e91]);
  // The rebate flows into a shadowed, integral stone floor. No insert or lid.
  course([0.655,0.132,0x85847d],[0.545,0.135,0x7c7d7a],
    [0.395,0.138,0x717575],[0.246,0.141,0x5e6362],[0.183,0.146,0x4d504e],
    [0.16,0.161,0x575955],[0.149,0.179,0x6d6a60]);
  course([0.149,0.179,0x77746c,0,0,0.87],[0.149,0.179,0x7c7d75,0,0,0.64],
    [0.149,0.179,0x807f75,0,0,0.38]);
  close(prev,0.149,0x7a7973,true);

  // Forged drop rings. A horizontal knuckle passes through each vertical ring.
  function pull(e,t) {
    const frame=new THREE.Matrix4().makeRotationY(Math.atan2(e.dz,-e.dx));
    frame.setPosition(e.x+e.dx*t-e.dz*0.035,0.421,e.z+e.dz*t+e.dx*0.035);
    function fit(g,color) {
      metal.add(g,(p,n)=>{
        const f=sin(p.x*37+p.y*51+p.z*22)+0.45*cos(91*p.x+19*p.y);
        return C(color).lerp(C(0x49776b),cut(f,0.58,1.36)*0.81)
          .multiplyScalar(0.95+n.y*0.23+0.08*sin(28*p.z+69*p.y));
      },frame);
    }
    function disk(r1,r2,z1,z2,hex,n=12) {
      const g=new THREE.CylinderGeometry(r2,r1,z2-z1,n);
      g.rotateX(PI/2).rotateZ(PI/n).translate(0,0,(z1+z2)/2);
      fit(g,hex);
    }
    disk(0.099,0.099,-0.007,0.009,0x53412e,8);
    disk(0.099,0.087,0.009,0.019,0xb48a48,8);
    disk(0.073,0.069,0.018,0.023,0x4c4236);
    disk(0.046,0.032,0.022,0.043,0x907044);
    for(const sx of [-1,1]) {
      const rivet=new THREE.SphereGeometry(0.011,8,6);
      rivet.scale(1,1,0.67).translate(sx*0.059,0,0.023);
      fit(rivet,0xc1995a);
    }
    fit(new THREE.TorusGeometry(0.032,0.014,8,18).rotateY(PI/2).translate(0,0,0.06),0x907041);
    const ring=new THREE.TorusGeometry(0.093,0.015,8,28);
    ring.translate(0,-0.093,0).rotateX(0.118).translate(0,0,0.06);
    fit(ring,0x9d7743);
  }
  for(const k of [1,3]) for(const t of [0.34,side[k].l-0.34]) pull(side[k],t);
  block.finish();metal.finish();
  return group;
}
