import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Quarter turn in plan. The two flush cuts at (-2,0) and (0,-2) face
// -X and -Z. Radius 1.48 m, straight stubs .52 m. Centre height .50 m.
// Takes the same 1.04 x .84 m trunk as the straight and weather intake.
export const view = [-.64, .92, 1];
export function createProp() {
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const TAU = Math.PI * 2;
  const parts = new Map();

  // A small tile of brushed, pitted metal. It also keeps the big sheets from
  // looking uniformly clean under the studio's specular highlights.
  function patina() {
    if (typeof document === 'undefined') return null;
    let seed = 1861;
    const next = () => (seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 512;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, 512, 512);
    for (let n = 0; n < 3000; ++n) {
      const x = next() * 512, y = next() * 512, r = 3 + next() ** 4 * 29;
      ctx.fillStyle = n % 3 === 0 ? 'rgba(96,66,43,.024)' : 'rgba(31,57,71,.016)';
      ctx.beginPath();
      for (let k = 0; k < 6; ++k) {
        const a = TAU * k / 6, d = r * (.5 + next() * .5);
        ctx.lineTo(x + d * Math.cos(a), y + .8 * d * Math.sin(a));
      }
      ctx.fill();
    }
    for (let n = 0; n < 14000; ++n) {
      ctx.fillStyle = n % 2 === 0 ? 'rgba(128,74,33,.19)' : 'rgba(245,251,254,.36)';
      ctx.fillRect(next() * 512, next() * 512, .5 + next() ** 4 * 2, .6 + next() ** 12 * 8);
    }
    const t = new THREE.CanvasTexture(canvas);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }
  const wear = patina();
  function metal(name, color, metalness = .55, roughness = .42, aged = false) {
    const m = new THREE.MeshStandardMaterial({ name, color, metalness, roughness,
      map: aged ? wear : null, side: THREE.DoubleSide });
    parts.set(m, []);
    return m;
  }
  function add(g, m) {
    // Batch independent fittings by finish and project the same fine grain
    // in metres over all the pressed panels.
    if (g.index) g = g.toNonIndexed();
    const a = g.getAttribute('position');
    if (m.map) {
      const uv = [], u = V(), v = V(), w = V();
      for (let i = 0; i < a.count; i += 3) {
        u.fromBufferAttribute(a, i);
        v.fromBufferAttribute(a, i + 1).sub(u);
        w.fromBufferAttribute(a, i + 2).sub(u);
        const n = v.cross(w), x = Math.abs(n.x), y = Math.abs(n.y), z = Math.abs(n.z);
        for (let j = i; j < i + 3; ++j) {
          u.fromBufferAttribute(a, j);
          uv.push((x > y && x > z ? u.z : u.x) * 1.3, (y > x && y > z ? u.z : u.y) * 1.3);
        }
      }
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    } else g.deleteAttribute('uv');
    parts.get(m).push(g);
  }
  function finish(name) {
    const obj = new THREE.Group();
    obj.name = name;
    for (const [m, pieces] of parts) {
      if (!pieces.length) continue;
      const mesh = new THREE.Mesh(mergeGeometries(pieces), m);
      mesh.name = m.name;
      obj.add(mesh);
    }
    return obj;
  }
  function rod(m, a, b, r, count = 12, top = r) {
    const axis = V(...b).sub(V(...a)), c = V(...a).lerp(V(...b), .5);
    const g = new THREE.CylinderGeometry(top, r, axis.length(), count);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), axis.normalize()));
    add(g.translate(...c.toArray()), m);
  }
  function ring(m, center, axis, r, section, segments = 40, sides = 8) {
    const g = new THREE.TorusGeometry(r, section, sides, segments);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), V(...axis).normalize()));
    add(g.translate(...center), m);
  }
  function strip(m, a, b, closed = true) {
    const count = a.length, positions = [], faces = [];
    for (const row of [a, b]) for (const p of row) positions.push(...p);
    for (let i = 0; i < (closed ? count : count - 1); ++i) {
      const j = (i + 1) % count;
      faces.push(i, j, i + count, j, j + count, i + count);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    g.setIndex(faces);
    g.computeVertexNormals();
    add(g, m);
  }
  function loft(m, sections, closed = true) {
    for (let i = 1; i < sections.length; ++i) strip(m, sections[i - 1], sections[i], closed);
  }
  const iron = metal('Bottle green angle iron', 0x1e5552, .45, .36, true);
  const edge = metal('Verdigris flange edges', 0x539083, .55, .38);
  const zinc = metal('Hand folded galvanised steel', 0x779295, .47, .54, true);
  const spangle = metal('Mottled zinc plating', 0x8ea3a4, .46, .55, true);
  const inside = metal('Dull internal lining', 0x42565d, .49, .59, true);
  const bright = metal('Polished yellow brass', 0xd6a558, .73, .32);
  const brass = metal('Brown bronze patina', 0x956238, .69, .42);
  const red = metal('Red lead joint primer', 0xba5235, .4, .47, true);
  const packing = metal('Graphited fibre washers', 0x273333, .25, .64);
  const fold = metal('Tin rubbed corners', 0xaabbad, .56, .46);
  const recess = metal('Iron nut sockets', 0x3f5151, .63, .45);

  // Each frame contains the X,Z centre and clockwise yaw of its cut face.
  function p([x,z,a], u,v,d = 0) {
    return [x + u*Math.sin(a) + d*Math.cos(a), .5+v, z+u*Math.cos(a)-d*Math.sin(a)];
  }
  function contour(f, offset, d = 0) {
    const w = .52 + offset, h = .42 + offset, r = .041 + offset*.4;
    const row = [];
    for(let i=0; i<4; ++i) {
      for(let j=0; j<=4; ++j) {
        const a = (i+j/4)*Math.PI*.5;
        const u = (i === 0 || i === 3 ? w-r : r-w) + r*Math.cos(a);
        const v = (i < 2 ? h-r : r-h) + r*Math.sin(a);
        row.push(p(f,u,v,d));
      }
    }
    return row;
  }
  function band(m, f, points, sign = 1) {
    loft(m, points.map(([d,o]) => contour(f,o,d*sign)));
  }
  function socket(f,sign) {
    // Flat packing lands at the cut plane. Hardware faces the body so
    // independent sections can butt without proud bolt heads.
    band(inside,f,[[0,-.013],[.061,-.013]],sign);
    band(packing,f,[[.001,-.013],[.001,.065],[.012,.065]],sign);
    band(iron,f,[[.011,-.012],[.011,.074],[.017,.08],[.055,.08],[.062,.073],[.062,-.012]],sign);
    band(edge,f,[[.055,.08],[.063,.074],[.063,.064]],sign);
    band(brass,f,[[.062,.018],[.066,.023],[.078,.023],[.087,0]],sign);
    band(red,f,[[.084,.003],[.111,.003],[.115,-.001]],sign);
    band(fold,f,[[.113,0],[.119,.006],[.135,.006],[.141,0]],sign);
    function bolt(u,v) {
      const c = d => p(f,u,v,d*sign);
      rod(brass,c(.059),c(.067),.023,10);
      rod(bright,c(.067),c(.084),.018,6);
      rod(recess,c(.084),c(.088),.009,8);
      rod(brass,c(.002),c(.0005),.023,10,.021);
      rod(recess,c(.001),c(0),.013,8);
    }
    for(const sign of [-1,1]) {
      for(const v of [-.409,-.136,.136,.409]) bolt(.557*sign,v);
      for(const u of [-.364,0,.364]) bolt(u,.455*sign);
    }
  }
  function collar(f) {
    band(iron,f,[[-.054,-.005],[-.051,.012],[-.032,.018],[-.03,.036],
      [-.023,.041],[.023,.041],[.03,.036],[.032,.018],[.051,.012],[.054,-.005]]);
    band(edge,f,[[-.033,.017],[-.032,.035],[-.024,.042]]);
    band(edge,f,[[.024,.042],[.032,.035],[.033,.017]]);
    band(bright,f,[[-.006,.042],[.006,.042]]);
    for(const s of [-1,1]) {
      for (const v of [-.314,0,.314]) {
        rod(brass,p(f,s*.559,v),p(f,s*.568,v),.019,10,.016);
        rod(bright,p(f,s*.568,v),p(f,s*.573,v),.016,8,.011);
      }
      for (const u of [-.42,0,.42]) {
        rod(brass,p(f,u,s*.459),p(f,u,s*.468),.019,10,.016);
        rod(bright,p(f,u,s*.468),p(f,u,s*.473),.016,8,.011);
      }
    }
  }

  const vane = metal('Honeyed tin turning vanes',0xb39664,.57,.46,true);
  const patinated = metal('Oxidised folded laps',0x647f82,.57,.43,true);
  const rib = metal('Nickel green stiffening rail',0x497673,.57,.42,true);
  for (const m of [zinc,spangle,inside]) m.shadowSide = THREE.BackSide;
  const rad = 1.48;
  function elbow(t) {
    const a = Math.PI*t/2;
    return [rad*(Math.sin(a)-1),rad*(Math.cos(a)-1),a];
  }
  const inlet = d => [-2+d,0,0], outlet = d => [0,-2+d,Math.PI/2];
  const A = inlet(0), B = outlet(0);
  socket(A,1);
  socket(B,-1);
  function segment(frames,m) {
    loft(m,frames.map(f=>contour(f,0).reverse()));
    loft(inside,frames.map(f=>contour(f,-.013)));
  }
  const arc = Array.from({length:25},(_,i)=>elbow(i/24));
  segment([inlet(.059),arc[0]],spangle);
  segment([arc[24],outlet(.059)],spangle);
  for(let i=0; i<3; ++i) segment(arc.slice(i*8,i*8+9),i===1?spangle:zinc);

  // Two vertical splitter plates carry the air around the inner radius.
  // Their doubled seams wrap the exposed edges at both open ends.
  const path = [inlet(.115),...arc,outlet(.115)];
  for(const s of [-1,1]) {
    const u=s*.175;
    for(const side of [-1,1])
      loft(vane,path.map(f=>[p(f,u+side*.006,-.408),p(f,u+side*.006,.408)]),false);
    for(const f of [path[0],path[path.length-1]]) {
      rod(bright,p(f,u,-.40),p(f,u,.40),.017,10);
      for(const v of [-.376,.376]) rod(brass,p(f,u,v-.03),p(f,u,v+.03),.026,8);
    }
  }

  // Radial angle-iron battens clamp each rolled skin. A narrow primer
  // fillet survives on either side of the two body joints.
  for(let i=0; i<=3; ++i) {
    const f=elbow(i/3);
    collar(f);
    if (i===1||i===2) {
      for(const s of [-1,1]) {
        band(red,f,[[.043,.01],[.062,.01],[.074,.003],[.078,-.004]],s);
      }
    }
  }
  const rail = [inlet(.119),...arc,outlet(.119)];
  for(const s of [-1,1]) {
    for(const k of [-1,1]) {
      // Narrow double-folded seams running lengthwise around the curves.
      loft(fold,rail.map(f=>[
        p(f,s*.518,k*.366),p(f,s*.529,k*.36),
        p(f,s*.529,k*.328),p(f,s*.518,k*.321)
      ]),false);
      loft(patinated,rail.map(f=>[
        p(f,s*.473,k*.419),p(f,s*.469,k*.43),
        p(f,s*.412,k*.43),p(f,s*.408,k*.419)
      ]),false);
      for(const f of [inlet(.225),inlet(.395),outlet(.225),outlet(.395),
          ...arc.filter((_,i)=>i%2!==0)]) {
        rod(recess,p(f,s*.528,k*.344),p(f,s*.54,k*.344),.011,7,.008);
        rod(fold,p(f,s*.441,k*.429),p(f,s*.441,k*.443),.014,8,.01);
      }
    }
  }

  // Flush reinforcing ribs bead the top and bottom sheet along its bend.
  for(const s of [-1,1]) for(const k of [-1,1]) {
    const ribAt = f => [[-.042,.419],[-.031,.431],[-.022,.436],[.022,.436],
      [.031,.431],[.042,.419]].map(([u,v])=>p(f,k*.175+u,s*v));
    loft(fold,rail.map(ribAt),false);
    for(const t of [.12,.215,.45,.55,.785,.88]) {
      const f=elbow(t);
      rod(brass,p(f,k*.175,s*.435),p(f,k*.175,s*.449),.016,8,.011);
    }
  }
  // Through-bolted lifting eyes on the straight lands above each throat.
  for(const f of [inlet(.304),outlet(.304)]) {
    const axis = [Math.cos(f[2]),0,-Math.sin(f[2])];
    const y=(v)=>p(f,0,v);
    rod(iron,y(.414),y(.441),.115,24,.105);
    rod(edge,y(.441),y(.449),.103,24,.095);
    rod(brass,y(.449),y(.458),.067,18);
    rod(iron,y(.457),y(.495),.051,6,.039);
    ring(rib,y(.552),axis,.071,.019,26,8);
    for(const s of [-1,1]) rod(bright,p(f,s*.082,.449),p(f,s*.082,.461),.013,6);
  }
  return finish('Vaned quarter bend for a rectangular air trunk');
}
