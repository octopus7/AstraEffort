import * as THREE from 'three';

// 들판 꽃잔디 · a low, spreading phlox. The root plane is y=0.
export const view = [0.34, 0.82, 1];

export function createProp() {
  const plant = new THREE.Group();
  plant.name = '들판 꽃잔디';
  const V = THREE.Vector3, C = THREE.Color, tau = Math.PI * 2;
  let seed = 724618;
  function rand() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const between = (a, b) => a + rand() * (b - a);
  const radial = a => new V(Math.cos(a), 0, Math.sin(a));
  const shift = (p, a, u, b, v, y) => p.clone().addScaledVector(a, u)
    .addScaledVector(b, v).add(new V(0, y, 0));
  function batch(name, roughness) {
    const pos = [], col = [], uv = [], triangles = [];
    function add(p, c, u = 0, v = 0) {
      pos.push(p.x, p.y, p.z);
      col.push(c.r, c.g, c.b);
      uv.push(u, v);
      return pos.length / 3 - 1;
    }
    function done() {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      g.setIndex(triangles);
      g.computeVertexNormals();
      const m = new THREE.MeshStandardMaterial({
        name, roughness, vertexColors: true, side: THREE.DoubleSide,
      });
      plant.add(new THREE.Mesh(g, m));
    }
    return { add, triangles, done };
  }
  const foliage = batch('Phlox | evergreen shoots and spring growth', 0.84);
  const flowers = batch('Phlox | rose petals, crimson eyes and pollen', 0.71);
  const deep = new C('#164a38'), jade = new C('#337747'), young = new C('#94c64b');
  const tips = [0x8dc64e, 0x62aa53, 0xbbd951, 0x77b954, 0x5bb366].map(v => new C(v));
  const up = new V(0, 1, 0);

  // A lance-shaped pair of planes meeting along the lighter, folded midrib.
  function leaf(base, a, run, rise, w, tone, curl) {
    const f = radial(a), s = radial(a + Math.PI / 2);
    const pt = (r, x, h) => shift(base, f, r * run, s, x * w, h * rise);
    const light = tips[Math.floor(rand() * tips.length)].clone().multiplyScalar(tone);
    const leafMid = jade.clone().lerp(light, 0.32);
    const i = foliage.add(base, deep, 0.5, 0);
    foliage.add(pt(0.41, -1, 0.62), leafMid, 0, 0.52);
    foliage.add(pt(0.43, 0, 0.72), leafMid.clone().lerp(light, 0.42), 0.5, 0.53);
    foliage.add(pt(0.41, 1, 0.62), jade.clone().lerp(light, 0.17), 1, 0.52);
    foliage.add(pt(1, curl, 1), light, 0.5, 1);
    foliage.triangles.push(i,i+2,i+1, i,i+3,i+2, i+1,i+2,i+4, i+2,i+3,i+4);
  }
  function stem(base, tip, w) {
    const i = foliage.add(base, deep, 0, 0);
    for (let k = 0; k < 3; k++) {
      const f = radial(k * tau / 3);
      foliage.add(tip.clone().addScaledVector(f, w), young, k / 3, 1);
    }
    foliage.triangles.push(i,i+1,i+2, i,i+2,i+3, i,i+3,i+1);
  }
  const colors = [
    ['#8d1239', '#df2857', '#ff8592'],
    ['#761446', '#c42281', '#fd7baf'],
    ['#9e1740', '#f56778', '#ffadad'],
    ['#861451', '#e13c87', '#ff94b6'],
    ['#ba2457', '#fc899b', '#ffd8c5'],
  ].map(list => list.map(v => new C(v)));
  function flower(p, n, r, palette) {
    const x = new V().crossVectors(n, new V(0, 0, 1)).normalize();
    const z = x.clone().cross(n);
    const first = rand() * tau;
    const [eye, middle, edge] = colors[palette];
    const cream = new C('#ffefce');
    // Five shallow cups with a nick at each petal end and a dark radial eye.
    for (let k = 0; k < 5; k++) {
      const a = first + k * tau / 5, cs = Math.cos(a), sn = Math.sin(a);
      const f = x.clone().multiplyScalar(cs).addScaledVector(z, sn);
      const b = z.clone().multiplyScalar(cs).addScaledVector(x, -sn);
      const length = r * between(0.94, 1.07), bend = between(0.14, 0.3);
      function petal(u, v, h, color) {
        const q = p.clone().addScaledVector(f, length * u)
          .addScaledVector(b, r * v).addScaledVector(n, r * h);
        return flowers.add(q, color, v * 0.86 + 0.5, u);
      }
      const i = petal(0,0,0,cream);
      petal(0.24,-0.18,0.063,middle);
      petal(0.37,0,0.035,eye);
      petal(0.24,0.18,0.063,middle);
      petal(0.63,-0.445,0.18,middle);
      petal(0.575,0,0.11,middle);
      petal(0.63,0.445,0.15,middle);
      petal(0.83,-0.505,bend+0.018,edge);
      petal(0.992,-0.205,bend,edge);
      petal(0.832,0,bend-0.069,middle.clone().lerp(edge,0.62));
      petal(0.992,0.205,bend+0.035,edge);
      petal(0.83,0.505,bend+0.064,edge);
      for (const index of [0,2,1,0,3,2,1,2,5,1,5,4,2,3,5,3,6,5,4,5,7,7,5,8,8,5,9,9,5,10,10,5,11,11,5,6])
        flowers.triangles.push(i + index);
    }
    const hub = flowers.add(p.clone().addScaledVector(n,0.158*r), new C('#ef9c29'), 0.5, 0.5);
    for (let k=0; k<5; k++) {
      const a = first + k * tau / 5;
      const cx = Math.cos(a), cz = Math.sin(a);
      flowers.add(p.clone().addScaledVector(x,0.148*r*cx).addScaledVector(z,0.148*r*cz)
        .addScaledVector(n,0.042*r), cream, 0.5+cx*0.5, 0.5+cz*0.5);
      flowers.triangles.push(hub,hub+1+(k+1)%5,hub+1+k);
    }
  }

  // Scatter crowns inside a lobed outline. Local distances preserve the small
  // openings between blossoms that reveal the narrow evergreen leaves below.
  const shoots = [];
  for (let trial = 0; trial < 2600 && shoots.length < 34; trial++) {
    const a = rand() * tau;
    const d = Math.sqrt(rand()) * (1 + 0.117*Math.sin(3*a) - 0.068*Math.cos(5*a));
    const x = 0.345*d*Math.cos(a), z = 0.256*d*Math.sin(a);
    const r = between(0.036,0.052) * (1.08-0.12*d);
    if (shoots.some(s => Math.hypot(s.x-x,s.z-z) < (r+s.r)*1.025)) continue;
    const h = 0.204 - 0.088*d*d + 0.017*Math.sin(31*x + 12*z) + between(-0.014,0.018);
    shoots.push({x,z,r,h,d,a});
  }
  function fan(p, height, reach, count, tone) {
    const offset = rand()*tau;
    for (let k=0;k<count;k++) {
      const a = k*2.4+offset+rand()*0.26;
      const t = (k+rand()) / count;
      leaf(p, a, reach*(1-0.74*t)*between(0.77,1.29),
        height*(0.35+0.66*t)*between(0.84,1.16), between(0.009,0.017), tone, between(-1.3,1.3));
    }
  }
  for (const {x,z,h,d,a,r} of shoots) {
    const root = new V(x*0.91,0,z*0.91);
    const p = new V(x,h,z);
    const n = new V(x*1.14+between(-0.34,0.34),1,z*1.6+between(-0.31,0.4)).normalize();
    const t = rand();
    const palette = t<0.1 ? 4 : t<0.37 ? 0 : x< -0.08 ? 1 : z>0.045 ? 2 : 3;
    fan(root,h*0.9,0.105,10,0.91);
    stem(root,p,0.0037);
    fan(root.clone().lerp(p,0.39),h*0.405,0.069,5,1.02);
    flower(p,n,r,palette);
    if (d>0.54) {
      const outer = root.clone().addScaledVector(radial(a+0.25),0.083);
      fan(outer,between(0.071,0.116),0.081,8,1.08);
    }
  }
  for (let k=0;k<10;k++) {
    const {x,z,h,a} = shoots[k*3];
    const foot = new V(x,0,z);
    const bud = foot.clone().addScaledVector(radial(a+1),0.069);
    bud.y = h*between(0.82,1.06);
    stem(foot,bud,0.003);
    const root = bud.clone().addScaledVector(up,-0.01);
    for(let j=0;j<4;j++) {
      const b = radial(a+j*tau/4);
      const i = flowers.add(root, colors[0][0],0.5,0);
      flowers.add(bud.clone().addScaledVector(b,0.009),colors[1][1],0,0.5);
      flowers.add(bud.clone().addScaledVector(radial(a+(j+1)*tau/4),0.009),colors[0][1],1,0.5);
      flowers.add(bud.clone().addScaledVector(up,0.018),colors[2][2],0.5,1);
      flowers.triangles.push(i,i+1,i+2, i+1,i+3,i+2);
    }
  }
  // Lower, cooler runners tie the flowering crowns together into a carpet.
  for (let i=0; i<36; i++) {
    const a = 2.39996*i, d = Math.sqrt((i+0.5)/36);
    const root = new V(0.362*d*Math.cos(a), 0, 0.28*d*Math.sin(a));
    fan(root,0.13-0.043*d,0.105,7,between(0.4,0.77));
  }
  foliage.done();
  flowers.done();
  return plant;
}
