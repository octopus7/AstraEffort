import * as THREE from 'three';

// 돌길 끝단 | 4 m square tile. The 3 m paving runs in from -Z.
// Walking surface y=0, centre of tile at the origin. Align adjacent centres at 4 m.
export const view = [0.47, 1.27, 1];

export function createProp() {
  let seed = 0x534a0123;
  const rand = () => (seed = Math.imul(1664525,seed) + 1013904223 >>> 0) / 4294967296;
  const range = (a,b) => a + (b-a)*rand();
  const pick = a => a[Math.floor(rand()*a.length)];
  const {sin,cos,PI,hypot} = Math;
  const color = hex => new THREE.Color(hex);
  const tint = (c,k) => c.clone().multiplyScalar(k);
  const result = new THREE.Group();
  result.name = '돌길 끝단';

  function batch(name, roughness, twoSided=false) {
    const pos = [], rgb = [], uv = [];
    function tri(a,b,c,ca,cb=ca,cc=ca) {
      const u = new THREE.Vector3().fromArray(b).sub(new THREE.Vector3().fromArray(a));
      const v = new THREE.Vector3().fromArray(c).sub(new THREE.Vector3().fromArray(a));
      const normal = u.cross(v).toArray().map(Math.abs);
      const axis = normal.indexOf(Math.max(...normal));
      for(const [v,col] of [[a,ca],[b,cb],[c,cc]]) {
        pos.push(...v);
        rgb.push(col.r,col.g,col.b);
        uv.push(v[(axis+1)%3]*0.25+0.5,v[(axis+2)%3]*0.25+0.5);
      }
    }
    function finish() {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
      g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
      g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
      g.computeVertexNormals();
      const mat = new THREE.MeshStandardMaterial({roughness,vertexColors:true,
        side:twoSided ? THREE.DoubleSide : THREE.FrontSide});
      mat.name = name;
      const mesh = new THREE.Mesh(g,mat);
      mesh.name = name;
      result.add(mesh);
    }
    return {tri,finish};
  }
  const soil = batch('Tamped ochre soil and creeping moss',0.99);
  const stone = batch('Worn blue shale and honey limestone setts',0.87);
  const shoots = batch('Short leaf rosettes',0.84,true);

  // A softly stained soil bed turns to gritty mortar inside the kerb.
  // Its perimeter is level, so it will meet the next tile without a crack.
  const field = (x,z) => hypot(x,Math.max(0,z-0.1));
  const n = 30, grid = [];
  for(let i=0;i<=n;i++) {
    const row = [];
    for(let j=0;j<=n;j++) {
      const edge = i===0 || j===0 || i===n || j===n;
      const x = 4*i/n-2+(edge?0:range(-0.04,0.04));
      const z = 4*j/n-2+(edge?0:range(-0.04,0.04));
      const d = field(x,z);
      const value = sin(x*6+z*2.5)+0.55*cos(z*8.5-x*3)+0.3*cos(z*19+x*12);
      const moss = THREE.MathUtils.smoothstep(value+0.28*sin(z*2),-0.72,0.66);
      const c = color(0xa77c50).lerp(color(0x839344),moss);
      c.lerp(color(0x564a39),THREE.MathUtils.smoothstep(1.57-d,0,0.16));
      const h = edge ? -0.052 : -0.054+value*0.004+range(-0.005,0.005);
      row.push([[x,h,z],tint(c,range(0.92,1.08))]);
    }
    grid.push(row);
  }
  function soilFace(a,b,c) { soil.tri(a[0],b[0],c[0],a[1],b[1],c[1]); }
  for(let i=0;i<n;i++) for(let j=0;j<n;j++) {
    const a=grid[i][j],b=grid[i][j+1],c=grid[i+1][j+1],d=grid[i+1][j];
    soilFace(a,b,c); soilFace(c,d,a);
  }
  for(let i=0;i<n;i++) {
    for(const [p,q] of [[grid[i][0],grid[i+1][0]],[grid[n][i],grid[n][i+1]],
      [grid[n-i][n],grid[n-i-1][n]],[grid[0][n-i],grid[0][n-i-1]]]) {
      const low = ([x,,z])=>[x,-0.20,z];
      const a = low(p[0]), b = low(q[0]), brown = color(0x6b4d36);
      soil.tri(a,p[0],q[0],brown,p[1],q[1]);
      soil.tri(a,q[0],b,brown,q[1],brown);
      soil.tri([0,-0.20,0],a,b,brown);
    }
  }

  // Horizontally cut masons' blocks. Work around each stone in +X,+Z order.
  // The short extra facets on an edge form real chipped-out notches in the rim.
  function pave(poly,hex,size=1,y=range(-0.005,0)) {
    if (hex===0xb3a28b) y=0;
    const base = color(hex);
    const rim = [], len = poly.length;
    const mx = poly.reduce((s,p)=>s+p[0],0)/len;
    const mz = poly.reduce((s,p)=>s+p[1],0)/len;
    const along = (p,q,d)=>{
      const dx=q[0]-p[0], dz=q[1]-p[1], f=Math.min(d/hypot(dx,dz),0.34);
      return [p[0]+f*dx,p[1]+f*dz];
    };
    for(let i=0;i<len;i++) {
      const a=poly[(i+len-1)%len],b=poly[i],c=poly[(i+1)%len];
      const r = size*range(0.026,0.069);
      rim.push(along(b,a,r*range(0.6,1.25)),along(b,c,r));
      if(hypot(b[0]-c[0],b[1]-c[1])>0.32 && rand()<0.47) {
        const f = range(0.38,0.63);
        const p = [b[0]+f*(c[0]-b[0]),b[1]+f*(c[1]-b[1])];
        rim.push([p[0],p[1],range(0.004,0.018)]);
      }
    }
    const depths = rim.map(([x,z,chip=0])=>{
      const dx=mx-x,dz=mz-z,l=hypot(dx,dz);
      const inset = (amount,h)=>[x+amount*dx/l,h,z+amount*dz/l];
      const width = range(0.016,0.038)*size;
      const fade = range(0.9,1.1)+0.13*dz;
      return {
        p:[inset(0,-0.098),inset(chip,y-size*range(0.018,0.035)-chip),
          inset(chip+width,y-range(0.001,0.007)*size)],
        c:[tint(base,0.51),tint(base,0.79*fade),tint(base,fade*1.13)]
      };
    });
    for(let i=0;i<rim.length;i++) {
      const a=depths[i], b=depths[(i+1)%rim.length];
      for(let j=0;j<2;j++) {
        stone.tri(a.p[j],a.p[j+1],b.p[j+1],a.c[j],a.c[j+1],b.c[j+1]);
        stone.tri(a.p[j],b.p[j+1],b.p[j],a.c[j],b.c[j+1],b.c[j]);
      }
      stone.tri(a.p[2], [mx,y,mz], b.p[2],a.c[2],tint(base,0.94),b.c[2]);
      stone.tri(a.p[0], b.p[0], [mx,-0.098,mz],a.c[0]);
    }
  }
  const blue = [0x828a91,0x868785,0x939797,0x767f86,0x959893,0x999489,0x7b8384];
  const buff = [0xc6b18c,0xb7a387,0xc6b597,0xb9ad98,0xb39e7f];
  const rect = (x1,x2,z1,z2,hex) => {
    const p = (x,z,dx,dz)=>[x+dx*range(0.001,0.012),z+dz*range(0.001,0.012)];
    pave([p(x1,z1,1,1),p(x2,z1,-1,1),p(x2,z2,-1,-1),p(x1,z2,1,-1)],hex);
  };
  for(const side of [-1,1]) {
    const x = side*1.35;
    let z=-2;
    for(let i=1;i<=4;i++) {
      const end = i===4 ? 0.1 : -2+i*0.525+range(-0.086,0.086);
      rect(x-0.15,x+0.15,z,end,pick(buff));
      z=end;
    }
  }
  let z=-2;
  for(let i=0;i<6;i++) {
    const end = i===5 ? 0.1 : -2+(i+1)*0.35+range(-0.026,0.026);
    let x=-1.20;
    const count = i%2 ? 5 : 4;
    for(let j=1;j<=count;j++) {
      const next=j===count ? 1.2 : -1.2+(j-(i%2)*0.47)*0.6+range(-0.062,0.062);
      rect(x,next,z,end,pick(blue));
      x=next;
    }
    z=end;
  }
  // Three concentric courses meet at a single large half-round stone.
  const polar = (r,a)=>[r*cos(a),0.1+r*sin(a)];
  for(const [r1,r2,count] of [[1.20,1.50,11],[0.816,1.20,8],[0.414,0.816,5]]) {
    let theta=0;
    for(let i=1;i<=count;i++) {
      const end = i===count ? PI : PI*(i+range(-0.07,0.07))/count;
      const p=theta+0.009/r2,q=end-0.009/r2;
      pave([polar(r1+0.009,p),polar(r2-0.006,p),polar(r2-0.006,q),polar(r1+0.009,q)],
        r2===1.5 ? (i===6 ? 0xd7bb8e : pick(buff)) : pick(blue));
      theta=end;
    }
  }
  pave(Array.from({length:7},(_,i)=>polar(0.394,0.025+(PI-0.05)*i/6)),0xb3a28b);

  // Grit and small split rocks collect against the shoulder of the road.
  for(let k=0;k<21;k++) {
    const t = range(0,PI);
    const [x,z] = k<12 ? [(k%2?1:-1)*range(1.58,1.83),range(-1.78,0.1)] : polar(range(1.6,1.72),t);
    for(let i=0;i<4;i++) {
      const dx=x+range(-0.11,0.11),dz=z+range(-0.12,0.12);
      const r = i===0 ? range(0.048,0.094) : range(0.015,0.038);
      if(field(dx,dz)<1.51+r || Math.max(Math.abs(dx),Math.abs(dz))>1.98-r) continue;
      const a0=rand()*PI;
      pave(Array.from({length:5},(_,j)=>{
        const a=a0+j*PI*0.4;
        return [dx+r*cos(a)*range(0.7,1),dz+r*sin(a)*range(0.55,0.8)];
      }),pick([...buff,0x8e775d,0x9e8161]),r*3.1,-0.043+0.31*r);
    }
  }
  function rosette(x,z,r) {
    for(let j=0;j<7;j++) {
      const a = j*2.4+range(-0.3,0.3), len=r*range(0.5,1.0);
      const leaf = (u,v,h)=>[x+len*(u*cos(a)-v*sin(a)),h,z+len*(u*sin(a)+v*cos(a))];
      const p=leaf(0,0,-0.065),t=leaf(1,0,range(-0.021,-0.001)),m=leaf(0.5,0,-0.028);
      const l=leaf(0.59,-0.195,-0.036),b=leaf(0.64,0.195,-0.033);
      const g=color(0x48622f),v=color(pick([0x91a940,0x819a38,0x759847])), tip=color(0xc5c763);
      shoots.tri(p,m,l,g,v,v); shoots.tri(l,m,t,v,v,tip);
      shoots.tri(p,b,m,g,tint(v,0.75),v); shoots.tri(m,b,t,v,tint(v,0.75),tip);
    }
  }
  for(const [x,z] of [[1.57,-1.3],[-1.62,-1.7],[1.57,-0.43],[-1.58,0.03],
    [-1.37,0.89],[-0.19,1.67],[1.22,1.2],[-1.63,-0.77],[1.6,-0.52]]) {
    rosette(x,z,0.13);
    rosette(x+0.085,z+0.08,0.071);
  }
  soil.finish(); stone.finish(); shoots.finish();
  return result;
}
