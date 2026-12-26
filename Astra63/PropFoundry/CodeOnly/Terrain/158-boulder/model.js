import * as THREE from 'three';

// 절벽 직선 — straight cliff. Repeat at 4 m along X, with cuts at x = ±2.
// A level rear edge meets terrain at z = -1, y = 3.4. Toe rests on y = 0.
export const view = [0.41, 0.39, 1];

export function createProp() {
  const out = new THREE.Group();
  out.name = '절벽 직선';
  const { PI, sin, cos, min, max, pow } = Math;
  const tau = 2*PI;
  const V = (x,y,z) => new THREE.Vector3(x,y,z);
  const C = c => c.isColor ? c : new THREE.Color(c);
  const fade = (a,b,t) => C(a).clone().lerp(C(b),max(0,min(1,t)));
  const mix = (a,b,t) => a+(b-a)*t;
  const tint = (c,t) => C(c).clone().multiplyScalar(t);
  let seed = 304095;
  const rand = () => ((seed = Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const range = (a,b) => mix(a,b,rand());
  const surf = (name, roughness, side = THREE.FrontSide) => ({
    name, roughness, side, pos: [], nor: [], paint: [], uv: []
  });
  const rock = surf('Storm blue schist, sun bleached edges',0.89);
  const roots = surf('Ochre peat and dense moss',0.95);
  const blades = surf('New growth on cliff rim',0.78,THREE.DoubleSide);
  const up = V(0,1,0);
  function tri(mat,a,b,c,ca,cb,cc,blend=0,guide=up) {
    const normal = b.clone().sub(a).cross(c.clone().sub(a));
    if (normal.lengthSq() < 1e-16) return;
    normal.normalize().lerp(guide,blend).normalize();
    for (const [v,col] of [[a,ca],[b,cb],[c,cc]]) {
      mat.pos.push(v.x,v.y,v.z);
      mat.nor.push(normal.x,normal.y,normal.z);
      mat.paint.push(...C(col).toArray());
      mat.uv.push(v.x*0.25 + 0.5, (v.y-0.1*v.z)*0.25);
    }
  }
  function quad(mat,a,b,c,d,ca,cb,cc,cd,blend=0,guide=up) {
    tri(mat,a,b,c,ca,cb,cc,blend,guide);
    tri(mat,a,c,d,ca,cc,cd,blend,guide);
  }
  function grid(mat,rows,blend,guide) {
    for (let j=1;j<rows.length;j++) {
      for (let i=1;i<rows[j].length;i++) {
        const a = rows[j-1][i-1], b = rows[j-1][i], c = rows[j][i], d = rows[j][i-1];
        quad(mat,a[0],b[0],c[0],d[0],a[1],b[1],c[1],d[1],blend,guide);
      }
    }
  }

  // Three beds have different fracture intervals and weathering. The
  // fracture paths are shared by adjacent plates, including the stepped
  // profiles inside the recesses. The two end cuts sample the same column.
  const front = V(0,0,1);
  function bed(n,x) {
    const k = x*PI/2;
    return [
      0,
      0.914+0.20*sin(k+0.7)+0.084*sin(3*k+0.9)+0.046*cos(4*k),
      2.095-0.252*cos(k-0.9)+0.119*sin(2*k-0.16)+0.072*cos(4*k),
      3.21+0.048*sin(k+0.37)+0.035*cos(3*k)+0.024*sin(5*k-2.1)
    ][n];
  }
  function shelf(n,x) {
    const k = x*PI/2;
    return [0.97,0.815,0.558,0.41][n]+0.063*cos(k*3+n)+0.08*sin(k*2+0.8*n)
      +0.087*cos(k-0.47);
  }
  const beds = [
    [[-2,-2,-2],[-1.43,-1.52,-1.27],[-0.49,-0.446,-0.581],[0.32,0.51,0.62],
      [1.31,1.52,1.415],[2,2,2]],
    [[-2,-2,-2],[-1.275,-1.065,-1.132],[-0.612,-0.504,-0.121],
      [0.786,0.642,0.865],[1.268,1.189,1.391],[2,2,2]],
    [[-2,-2,-2],[-1.155,-1.08,-1.282],[0.012,-0.147,-0.032],
      [0.515,0.62,0.501],[1.352,1.399,1.627],[2,2,2]]
  ];
  const palette = [
    [0x737a85,0x878c95,0x736d70,0x727d8d,0x898a8b],
    [0x9d9b93,0x8a898f,0xa6a4a0,0x858791,0x919193],
    [0xa7a5a1,0xb6aea0,0x969ca4,0xb0a799,0x999ca3]
  ];
  const seams = [];
  for (let layer=0;layer<3;layer++) {
    const defs = beds[layer];
    for (let i=0;i<defs.length-1;i++) {
      const start = defs[i], end = defs[i+1];
      const profile = (path,t) => t<0.46
        ? mix(path[0],path[1],t/0.46)
        : mix(path[1],path[2],(t-0.46)/0.54);
      const thrust = range(0.025,0.154);
      const tilt = range(-0.176,0.096);
      const face = palette[layer][i];
      const spine = range(0.30,0.65);
      const rows = [];
      const vertical = [0,0.037,0.106,0.317,0.46,0.743,0.91,0.967,1];
      const cross = [0,0.034,0.102,0.24,spine,0.81,0.909,0.973,1];
      for (let j=0;j<vertical.length;j++) {
        const t = vertical[j];
        const l = profile(start,t), r = profile(end,t);
        const row = [];
        for (let a=0;a<cross.length;a++) {
          const isEdge = (a === 0 || a === 8);
          const cut = (a === 0 && i === 0) || (a === 8 && i === defs.length-2);
          const crack = isEdge && !cut;
          const tx = cross[a];
          const x = mix(l,r,tx + (isEdge ? 0 : (a===4 ? 0.081 : 0.015)*sin(a*3.4+j*0.67)));
          const q = t + (isEdge || j===0 || j===8 ? 0 : range(-0.12,0.12)*min(t,1-t));
          const lower = bed(layer,x)+(layer===0 ? 0 : 0.011);
          const upper = bed(layer+1,x)-0.008;
          const y = mix(lower,upper,q);
          const draft = mix(shelf(layer,x),shelf(layer+1,x),q);
          const toe = (layer===0);
          const lip = [toe?0:-0.412,toe?0:-0.085,0.005,0.044,0.063,0.051,0.012,-0.093,-0.425][j];
          const recess = crack ? -0.266 : cut ? 0 : [0,-0.09,-0.014,0.007,0.041,0.015,-0.012,-0.076,0][a];
          const worn = isEdge ? 0 : thrust + tilt*(tx-0.5) + range(-0.018,0.019);
          const z = draft + recess + lip + worn;
          let color = tint(face,0.805+0.29*q+0.075*sin(15*x+2*y)+0.056*cos(5*y-2.3*x));
          if (isEdge) color = C(cut?palette[layer][0]:0x3d4050);
          if (a===1 || a===7) color = tint(color,0.69);
          if (j===7 || j===6) color = fade(color,0xd5b898, j===7 ? 0.27 : 0.14);
          if (j===8 || (j===0 && !toe)) color = tint(color,0.48);
          if (layer===2 && j>=6) color = fade(color,0x645745,0.3+(j-6)*0.18);
          if (toe && j<3) color = fade(color,0x4c494d,0.29*(3-j));
          const vein = sin(x*7+y*4)+0.67*cos(3*x+7*y);
          const oxide = layer===2 ? max(0,q-0.49) : max(0,q-0.79);
          color = fade(color,0x565f39,oxide*max(0,vein)*0.69);
          color = tint(color,0.77+0.05*cos(9*x+2*y));
          row.push([V(x,y,z),color]);
        }
        rows.push(row);
      }
      grid(rock,rows,0.36,front);
      if (i===0) seams.push(rows.map(r => r[0]));
      if (layer===0) {
        const base = rows[0].map(([p]) => [V(p.x,0,0.18),0x433e43]);
        grid(rock,[base,rows[0]],0,up);
      }
      // Split-off wedges set into broad, exposed faces.
      if (layer>0 && i!==3) {
        const idx = i%2 ? 3 : 5;
        const points = [6,5,4,3].map((j,k) => {
          const [p,c] = rows[j][idx];
          const pt = p.clone().add(V(0,0,0.002));
          const w = [0.009,0.025,0.016,0.0001][k];
          return [[pt,tint(c,0.38)],[pt.clone().add(V(w,0,0.014)),tint(c,0.85)]];
        });
        grid(rock,points.reverse(),0.62,front);
      }
    }
  }

  // A recessed spine closes the plate joints against the terrain cut.
  const under = 0x514f54;
  const dark = 0x373840, back = 0x797773;
  const surface = [
    [[V(-2,0,-1),dark],[V(2,0,-1),dark]],
    [[V(-2,0,0.18),under],[V(2,0,0.18),under]],
    [[V(-2,3.265,0.18),under],[V(2,3.265,0.18),under]],
    [[V(-2,3.265,-1),back],[V(2,3.265,-1),back]],
    [[V(-2,0,-1),dark],[V(2,0,-1),dark]]
  ];
  grid(rock,surface,0,up);

  // Small angular buttresses fractured at the foot, kept inside module cuts.
  function talus(x,z,rx,rz,h,lean,color,n=8) {
    const base = range(-0.4,0.4);
    const a = Array.from({length:n},(_,j)=>base+tau*(j+range(-0.21,0.21))/n);
    const variation = a.map(()=>range(0.86,1.1));
    const slopes = a.map(t=>1-0.21*cos(t)+0.07*sin(t));
    const rows = [];
    for (const [t,w,shading] of [[0,1,0.48],[0.26,1.02,0.72],[0.82,0.78,0.95],
      [0.954,0.686,1.12],[1,0.525,1.2],[1.02,0.0001,1.1]]) {
      const r = a.map((angle,j) => {
        const k = variation[j]*w;
        return [V(x+sin(angle)*rx*k+lean*t,
          h*t*(1+w*(slopes[j]-1)),z+cos(angle)*rz*k-0.162*t),
          tint(color,shading*(1+0.066*cos(angle*3)))];
      });
      rows.push([...r,r[0]]);
    }
    grid(rock,rows,0.17,up);
    for (let i=0;i<n;i++) {
      tri(rock,rows[0][i][0],V(x,0,z),rows[0][i+1][0],dark,dark,dark);
    }
  }
  talus(-1.48,0.904,0.384,0.431,0.873,0.12,0x8c8b86);
  talus(-1.071,1.093,0.287,0.342,0.39,-0.032,0x88817b);
  talus(-0.735,1.03,0.173,0.283,0.203,-0.046,0x858183,7);
  talus(0.329,1.061,0.236,0.271,0.295,-0.081,0x7c8380,7);
  talus(0.802,0.988,0.422,0.366,0.799,0.116,0x9a9188);
  talus(1.301,0.993,0.31,0.288,0.466,-0.037,0x888889);

  // Peat hangs over the upper lip in a continuous periodic scallop.
  function rim(x) {
    const k = PI*x/2;
    const z = shelf(3,x)+0.191+0.028*sin(k*11);
    const h = bed(3,x)+0.177+0.015*cos(k*14);
    return [h,z,0.216+0.11*pow(0.5+0.5*cos(k*5+1),2)+0.059*sin(k*13)];
  }
  const cap = [
    [0,0.16,0x443a35],[0.12,0.86,0x604739],[0.28,0.983,0x68522f],
    [0.36,1.009,0x5b652f],[0.50,1.032,0x779038],
    [0.771,1.018,0x90a644],[0.95,0.958,0x99ab4a],
    [1,0.84,0x799942],[1,0.71,0x688e3a],[1,0.61,0x71923c],
    [1,0.43,0x719642],[1,0.26,0x708c3e],[1,0.14,0x648332],[1,0,0x68923a]
  ].map(([f,t,col],j) => Array.from({length:65},(_,i)=>{
    const x = i/16-2;
    const [h,z,thick] = rim(x);
    const y = j===0 ? h-0.3 : mix(3.4,h,t)-(1-f)*thick;
    const depth = j===0 ? 0.03 : j===1 ? z-0.223 : mix(-1,z,t);
    const k = x*PI/2;
    const c = tint(col,0.87+0.08*sin(k*3+6.7*t)+0.063*cos(k*7+t*14)+0.035*cos(k*14-12*t));
    return [V(x,y,depth),c];
  }));
  grid(roots,cap,0.25,up);
  for (let i=1;i<65;i++) {
    const [a,ca] = cap.at(-1)[i-1], [b,cb] = cap.at(-1)[i];
    quad(roots,a,b,V(b.x,3.265,-1),V(a.x,3.265,-1),ca,cb,0x684f35,0x684f35);
  }
  for (const s of [-1,1]) {
    const x=s*2;
    const rimEdge = cap.slice(2).map(r=>r[s===1?64:0]);
    const side = seams.flat().map(([p,c])=>[V(x,p.y,p.z),c]);
    const face = side.filter(([p])=>p.y<rimEdge[0][0].y-0.01);
    const rear = [V(x,3.265,-1),back];
    const lower = [...face,rimEdge[0],rear,[V(x,2.1,-1),0x898680],
      [V(x,0.9,-1),0x736e6b],[V(x,0,-1),dark]];
    for (const points of [lower,[...rimEdge,rear]]) {
      const plan = points.map(([v]) => new THREE.Vector2(v.y,v.z));
      for (const [i,j,k] of THREE.ShapeUtils.triangulateShape(plan,[])) {
        const [a,ca]=points[i], [b,cb]=points[j], [c,cc]=points[k];
        if (s===1) tri(rock,a,b,c,ca,cb,cc);
        else tri(rock,a,c,b,ca,cc,cb);
      }
    }
  }
  function tuft(x,z,h,w,count) {
    const c = fade(0xbbd458,0xe1dc67,rand()*0.76);
    for (let n=0;n<count;n++) {
      const k = range(0,tau);
      const d = V(sin(k),0,cos(k)), side = V(d.z,0,-d.x);
      const r = w*range(0.5,1.15);
      const origin = V(x,h-0.033,z).addScaledVector(d,r*0.24);
      const tip = origin.clone().addScaledVector(d,range(0.42,0.83)*r)
        .addScaledVector(up,r*range(0.76,1.41));
      const middle = origin.clone().lerp(tip,0.57).addScaledVector(up,0.12*r);
      const a = origin.clone().addScaledVector(side,-r*0.085);
      const b = origin.clone().addScaledVector(side,r*0.085);
      const p = middle.clone().addScaledVector(side,r*0.139);
      const q = middle.clone().addScaledVector(side,-r*0.139);
      quad(blades,a,b,p,q,0x4b6f28,0x68822b,0xa4b738,0x9fb237,0.33,up);
      tri(blades,q,p,tip,0x9fb237,0xa4b738,c,0.37,up);
    }
  }
  for (const [x,z0,w] of [[-1.78,0.13,0.088],[-1.58,0.178,0.15],[-1.389,0.19,0.102],
    [-1.096,0.39,0.087],[-0.613,0.177,0.123],[-0.445,0.24,0.081],
    [0.43,0.37,0.102],[0.735,0.166,0.142],[0.899,0.199,0.182],[1.061,0.19,0.11],
    [1.45,0.157,0.096],[1.6,0.312,0.13]]) {
    const [h,z] = rim(x);
    tuft(x,z-z0,h,w,8);
  }
  for (let j=0;j<18;j++) {
    const x = range(-1.82,1.82), t=range(0.1,0.76);
    const [h,z] = rim(x);
    tuft(x,mix(-1,z,t),mix(3.4,h,t),range(0.079,0.147),6);
  }

  for (const mat of [rock,roots,blades]) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(mat.pos,3));
    geo.setAttribute('normal',new THREE.Float32BufferAttribute(mat.nor,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(mat.paint,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(mat.uv,2));
    const msh = new THREE.Mesh(geo,new THREE.MeshStandardMaterial({
      name:mat.name,roughness:mat.roughness,vertexColors:true,side:mat.side
    }));
    msh.name = mat.name;
    out.add(msh);
  }
  return out;
}
