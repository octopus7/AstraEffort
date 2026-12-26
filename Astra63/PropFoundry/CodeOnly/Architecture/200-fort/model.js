import * as THREE from 'three';

// 성벽 부서진 끝단 · 4 x 4 x 1 m. Floor pivot at [0,0,0].
// The clean -X cut mates at x=-2, the collapsed end points along +X.
// Eight 0.5 m courses, walkway at y=4. No parapet attached.
export const view = [0.73, 0.37, 1];

export function createProp() {
  const wall = new THREE.Group();
  wall.name = '성벽 부서진 끝단';
  const V = THREE.Vector3, C = THREE.Color;
  const pos = [], col = [], uv = [];
  let seed = 938735;
  const rnd = () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const range = (a,b) => a+(b-a)*rnd();
  const pick = a => a[Math.floor(rnd()*a.length)];
  const palette = ['#928e82','#aaa594','#a29a8c','#afa48d','#968e80','#a49e8e','#9c9a90'];
  const baseShadow = new C('#49483d'), joint = new C('#514c46');
  const lichen = new C('#74734c'), calcite = new C('#e7d0a8');
  const shade = (t,f) => t.clone().multiplyScalar(f);
  function tri(a,b,c,ac,bc=ac,cc=ac) {
    const n = b.clone().sub(a).cross(c.clone().sub(a));
    if (n.lengthSq() < 1e-16) return;
    const i = Math.abs(n.y)>Math.abs(n.z) && Math.abs(n.y)>Math.abs(n.x) ? 1 :
      Math.abs(n.x)>Math.abs(n.z) ? 0 : 2;
    for (const p of [a,b,c]) {
      pos.push(p.x,p.y,p.z);
      uv.push(i===0 ? p.z : p.x,i===1 ? p.z : p.y);
    }
    for (const tint of [ac,bc,cc]) col.push(tint.r,tint.g,tint.b);
  }
  function link(loop, next, v, w, brokenStart = -1, brokenEnd = -1) {
    for (let i=0;i<loop.length;i++) {
      const j = (i+1)%loop.length;
      const A=loop[i], B=next[i], D=loop[j], E=next[j];
      const chipped = i>=brokenStart && i<brokenEnd;
      const f = chipped ? range(0.76,1.1) : range(0.96,1.02);
      const g = chipped ? range(0.79,1.16) : f;
      tri(A,B,E,shade(v[i],f),shade(w[i],f),shade(w[j],f));
      tri(A,E,D,shade(v[i],g),shade(w[j],g),shade(v[j],g));
    }
  }
  // Narrow, recessed joint beds keep the joints opaque from grazing views.
  function bed(left,right,y0,y1) {
    const loop = z => [new V(left,y0,z),new V(right,y0,z),new V(right,y1,z),new V(left,y1,z)];
    const a=loop(0.405),b=loop(-0.405), t=a.map(()=>joint);
    link(a,b,t,t);
    tri(a[0],a[1],a[2],joint);
    tri(a[0],a[2],a[3],joint);
    tri(b[2],b[1],b[0],joint);
    tri(b[3],b[2],b[0],joint);
  }
  // Fine shell inclusions, bedding marks and the light lip of a chipped scar.
  function streak(x,y,z,sx,sy,tilt,color) {
    const u = (a,b) => new V(x+a*sx,y+a*tilt+b*sy,z);
    const pts = [u(-1,0),u(-0.42,-0.75),u(0.7,-0.51),u(1,0.25),u(0.11,1),u(-0.64,0.69)];
    for(let i=1;i<pts.length-1;i++) tri(pts[0],pts[i],pts[i+1],color);
  }
  function splitLine(path,z,light,width) {
    let left = null, right = null;
    const shadow = shade(joint,0.77);
    for (let k=0;k<path.length;k++) {
      const [x,y] = path[k];
      const w = width*(1-k/(path.length-1));
      const a = new V(x,y,z), b = new V(x+w,y-0.7*w,z);
      if (left) {
        const edge = a.clone().add(new V(-0.005,0.007,0));
        const prev = left.clone().add(new V(-0.005,0.007,0));
        tri(prev,left,a,light);
        tri(prev,a,edge,light);
        tri(left,right,b,shadow);
        tri(left,b,a,shadow);
      }
      left=a; right=b;
    }
  }

  function block(row,L,R,cut) {
    const W=R-L;
    const low = row*0.5+(row===0 ? 0 : range(0.004,0.009));
    const H = (row+1)*0.5-low-(row===7 ? 0 : range(0.004,0.009));
    const stone = new C(pick(palette));
    if (!row) stone.lerp(lichen,0.17);
    const corner = () => range(0.025,0.076);
    const end = cut ? [0.235,0.36,0.35,0.17,0.135,0.28,0.47,0.166][row] : 0;
    const profile = [[corner(),0]];
    function nick(x,down) {
      const d = range(0.012,0.059), a = range(0.038,0.094);
      const k = down ? 1 : -1;
      const y = down ? H : 0;
      profile.push([x+a*k,y],[x+0.23*a*k,y-d*k],[x-0.42*a*k,y-d*k*0.71],[x-a*k,y]);
    }
    if (rnd()<0.5 && W>0.63) nick(W*range(0.28,0.71),false);
    profile.push([W-corner(),0]);
    const start = profile.length-1;
    if (cut) {
      const fractures = [
        [0.08,0.41,0.35,0.56,1.11,0.93], [0.31,0.38,0.65,0.62,0.74,0.72],
        [0.04,0.01,0.27,0.55,0.59,0.96], [0.09,0.56,0.46,0.35,0.91,0.92],
        [0.03,0.16,0.17,1.02,1.13,0.92], [0.26,0.54,0.63,0.79,0.7,0.92],
        [0.085,0.3,0.24,0.44,0.73,0.82], [0.7,0.36,0.63,0.94,1.49,1.2],
      ];
      fractures[row].forEach((d,i) => profile.push([W-d*end,0.044+0.072*i+0.021*Math.sin(7.3*i+row*4.48)]));
      profile.push([W-end,H-0.036],[W-end-0.093,H]);
    } else {
      profile.push([W,corner()],[W,H-corner()],[W-corner(),H]);
    }
    const stop = profile.length-1;
    if ((rnd()<0.63 || row===7) && W-end>0.6) nick((W-end)*range(0.34,0.68),true);
    profile.push([corner(),H],[0,H-corner()],[0,corner()]);
    const front = row===0 && L===-2 ? 0.499 : range(0.471,0.497);
    const back = row===1 && L===-2 ? -0.499 : -range(0.471,0.497);
    const bevel = range(0.022,0.041);
    const salt = rnd()*5;
    const make = (z,inset,scale,band) => {
      const points=[], tones=[];
      for (let i=0;i<profile.length;i++) {
        const [px,py] = profile[i];
        const exposed = cut && i>start && i<stop;
        const fracture = (exposed ? 1 : 0.53) * (cut && i>=start && i<=stop ? 1 : 0);
        let x = L+inset+(W-2*inset)*px/W;
        let y = low+inset+(H-2*inset)*py/H;
        // The shattered return has its own irregular break plane through the wall.
        x -= fracture * (0.071-0.067*Math.sin(z*9+salt+py*6)+range(-0.02,0.023));
        if (row===0 && i===start+1 && band===3) x=R;
        const irregular = band>0 && band<6;
        x = Math.min(R,Math.max(L, x + (irregular && L!==-2 ? range(-0.007,0.007) : 0)));
        if (irregular && py>0.01 && py<H-0.01) y+=range(-0.009,0.009);
        if (exposed && i>start+1 && i<stop-1) y+=Math.sin(row+z*15+i*0.6)*0.04;
        const dz = irregular ? (band===1 || band===5 ? 0.009 : 0.05) : 0;
        points.push(new V(x,y,z+range(-dz,dz)));
        const c = stone.clone().lerp(baseShadow,0.21*(1-py/H));
        if (row<2) c.lerp(lichen,(1-py/H)*(row===0 ? 0.52 : 0.19));
        if (fracture) c.lerp(calcite,0.09*fracture);
        tones.push(shade(c,scale*range(0.934,1.064)));
      }
      return {points,tones};
    };
    const rings = [make(front,bevel,1,0),make(front-bevel-0.008,0,0.91,1),
      make(0.229,0,0.91,2), make(0,0,0.86,3), make(-0.229,0,0.91,4),
      make(back+bevel+0.008,0,0.93,5),make(back,bevel,1,6)];
    for(let k=1;k<rings.length;k++) {
      const a = rings[k-1], b=rings[k];
      link(a.points,b.points,a.tones,b.tones,cut ? start : -1,cut ? stop : -1);
    }
    for (const side of [1,-1]) {
      const {points,tones}=side===1 ? rings[0] : rings[6];
      const z = (side===1 ? front : back) + side*0.0006;
      const tris = THREE.ShapeUtils.triangulateShape(points.map(p => new THREE.Vector2(p.x,p.y)),[]);
      for (const ids of tris) {
        const [i,j,k] = side===1 ? ids : ids.slice().reverse();
        tri(points[i],points[j],points[k],tones[i],tones[j],tones[k]);
      }
      const span = W-end-(cut ? 0.14 : 0);
      if (span>0.32) {
        for(let k=0;k<6;k++) {
          const x = L + range(0.14,span-0.14);
          const rise = range(0.11,H-0.106);
          const stain = stone.clone().lerp(baseShadow,0.21*(1-rise/H));
          if (row<2) stain.lerp(lichen,(1-rise/H)*(row===0 ? 0.52 : 0.19));
          const w = range(0.013,0.088);
          streak(x,low+rise,z + 0.00008*k*side,w,range(0.003,0.015),0.1*w,shade(stain,range(0.77,1.19)));
        }
      }
      if (cut && W>0.61 && row!==3 && row!==7 && row!==5) {
        const a = points[start+4], x=a.x, y=a.y;
        const f = Math.max(0.24,x-L-0.068);
        const s = (row%2 ? 1 : -1)*(0.71+0.19*Math.sin(row*3.8));
        const fork = [x-f*(0.32+0.06*Math.cos(row*4)),y+0.047*s];
        const light = shade(stone,1.19);
        splitLine([[x-0.002,y],[x-f*0.14,y+0.071*s],fork,
          [x-f*0.49,y+0.109*s],[x-f*(0.64+0.18*Math.sin(row*2.3)),y+0.15*s]],z+side*0.0008,light,0.021);
        splitLine([fork,[x-f*0.405,y-0.025*s],[x-f*0.545,y-0.084*s]],
          z+side*0.0012,light,0.008);
      }
    }
  }
  const courses = [
    [-1.04,-0.01,1.065,2],
    [-1.47,-0.53,0.516,1.48],
    [-1.02,0.048,0.903],
    [-1.48,-0.472,0.42],
    [-1.055,0.172],
    [-1.51,-0.54,0.285],
    [-0.978,0.01],
    [-1.495,-0.641],
  ];
  for (let r=0;r<8;r++) {
    const cuts=courses[r];
    bed(-1.958,cuts.at(-1)-[0.47,0.58,0.56,0.37,0.33,0.51,0.69,0.39][r],
      r*0.5+(r===0 ? 0.016 : -0.018),(r+1)*0.5-0.012);
    cuts.forEach((end,k) => {
      const last = k===cuts.length-1;
      block(r,k===0 ? -2 : cuts[k-1]+0.005,end-(last ? 0 : 0.005),last);
    });
  }

  // Broken chips sit only on the exposed shelves of the surviving wall.
  function spall(x,y,z,rx,ry,rz) {
    const loop=[],cap=[],colors=[],top=[];
    const tone = new C(pick(palette)).lerp(calcite,0.11);
    const N = 6, phase = rnd();
    for(let k=0;k<N;k++) {
      const a = k*Math.PI*2/N+phase, d=range(0.76,1.05);
      const dx=Math.cos(a)*rx*d, dz=-Math.sin(a)*rz*d;
      loop.push(new V(x+dx,y-0.014,z+dz));
      cap.push(new V(x+dx*0.62-0.1*rx,y+ry*range(0.37,0.87),z+dz*0.66));
      colors.push(shade(tone,0.57)); top.push(shade(tone,range(0.92,1.1)));
    }
    link(cap,loop,top,colors,0,N);
    for (let k=0;k<N;k++) {
      const j=(k+1)%N;
      tri(new V(x-0.27*rx,y+ry,z+0.2*rz),cap[k],cap[j],tone,top[k],top[j]);
      tri(new V(x,y-0.014,z),loop[j],loop[k],colors[k]);
    }
  }
  for(const p of [
    [1.538,0.492,0.167,0.156,0.167,0.171],[1.575,0.492,-0.133,0.099,0.089,0.101],
    [1.668,0.492,0.367,0.048,0.043,0.049],[1.49,0.492,-0.342,0.123,0.058,0.084],
    [0.917,0.994,-0.127,0.146,0.136,0.16],[0.978,0.994,0.158,0.074,0.057,0.104],
    [0.897,0.994,0.286,0.05,0.049,0.056],[0.46,1.494,0.059,0.082,0.061,0.125],
    [-0.575,3.495,0.219,0.092,0.112,0.099],[-0.586,3.495,0.003,0.048,0.024,0.06],
  ]) spall(...p);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.computeVertexNormals();
  const m = new THREE.MeshStandardMaterial({
    name: 'Warm castle limestone | fractured ashlar and joint beds',
    vertexColors:true, roughness:0.92, side:THREE.DoubleSide,
  });
  wall.add(new THREE.Mesh(g,m));
  return wall;
}
