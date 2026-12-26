import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Rectangular air trunk. Overall length 4 m on X, flush ends at x = +/-2.
// The 1.04 x .84 m sheet shell is centred at (y=.50, z=0).
export const view = [1.06, .61, 1];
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
  function box(m, dims, p, r = 0, tilt = [0, 0, 0]) {
    const g = r ? new RoundedBoxGeometry(...dims, 1, r) : new THREE.BoxGeometry(...dims);
    add(g.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(...tilt))).translate(...p), m);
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
  const zinc = metal('Hand folded galvanised steel', 0x86a3a8, .62, .4, true);
  const spangle = metal('Mottled zinc plating', 0x9aafb1, .59, .41, true);
  const inside = metal('Dull internal lining', 0x42565d, .49, .59, true);
  const bright = metal('Polished yellow brass', 0xd6a558, .73, .32);
  const brass = metal('Brown bronze patina', 0x956238, .69, .42);
  const red = metal('Red lead joint primer', 0xba5235, .4, .47, true);
  const packing = metal('Graphited fibre washers', 0x273333, .25, .64);
  const fold = metal('Tin rubbed corners', 0xb1c0b6, .63, .39);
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

  const enamel = metal('Green enamel service cover',0x337268,.39,.37,true);
  const warm = metal('Fired orange latch paint',0xdb6938,.35,.4,true);
  const origin = x=>[x,0,0];
  for (const s of [-1,1]) {
    socket(origin(2*s),-s);
    collar(origin(.657*s));
  }
  const cuts = [-1.943,-.657,.657,1.943];
  strip(inside,contour(origin(cuts[0]),-.013),contour(origin(cuts[3]),-.013));
  // Raise four folded facets from a flat margin to a shallow crown.
  // These diagonal breaks suppress oil-canning in large metal panels.
  function crossBreak(m, x1, x2, q, span, flat) {
    function frame(pad, h) {
      return [q(x1+pad,-span+pad,h), q(x2-pad,-span+pad,h),
        q(x2-pad,span-pad,h), q(x1+pad,span-pad,h)];
    }
    const rim = frame(0,0), lip=frame(.053,0), face=frame(.066,.006);
    strip(m,rim,lip);
    strip(fold,lip,face);
    if (flat) {
      strip(m,[face[0],face[1]],[face[3],face[2]],false);
      return;
    }
    const peak = q((x1+x2)*.5,0,.049), triangles = [];
    for(let k=0; k<4; ++k) triangles.push(...face[k],...face[(k+1)%4],...peak);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(triangles,3));
    g.computeVertexNormals();
    add(g,m);
  }
  for (let i=0; i<3; ++i) {
    const x1=cuts[i], x2=cuts[i+1], a=contour(origin(x1),0), b=contour(origin(x2),0);
    const m = i===1 ? spangle : zinc;
    for(let k=0;k<20;k+=5) strip(m,a.slice(k,k+5),b.slice(k,k+5),false);
    for(const s of [-1,1]) {
      crossBreak(m,x1,x2,(x,t,h)=>[x,.5+t,s*(.52+h)],.379,s===1&&i===1);
      crossBreak(m,x1,x2,(x,t,h)=>[x,.5+s*(.42+h),t],.479,false);
      // Returned side seams at the upper and lower folds.
      for(const y of [.148,.852]) {
        box(fold,[x2-x1,.027,.011],[(x1+x2)/2,y,s*.523],.004);
        for(let j=0; j<7; ++j) {
          const x = x1 + .185 + (x2-x1-.37) * j / 6;
          rod(recess,[x,y,s*.527],[x,y,s*.537],.012,8,.009);
        }
      }
    }
  }
  // Rolled straps next to the foundry sockets seal the longitudinal lap.
  for (const s of [-1,1]) {
    const f = origin(1.845*s);
    band(iron,f,[[-.025,-.005],[-.019,.016],[.017,.016],[.024,0]]);
    band(edge,f,[[-.017,.017],[-.011,.017]]);
  }

  // Service door. The gasket and the folded lid stand off the main panel.
  box(packing,[.881,.547,.03],[0,.50,.536],.015);
  box(iron,[.874,.54,.055],[0,.50,.566],.027);
  box(brass,[.809,.478,.016],[0,.50,.593],.008);
  box(red,[.793,.46,.031],[0,.50,.609],.015);
  box(enamel,[.704,.379,.031],[0,.50,.627],.015);
  for(const sy of [-1,1]) {
    for(const sx of [-1,1]) {
      rod(bright,[sx*.373,.5+sy*.206,.623],[sx*.373,.5+sy*.206,.636],.014,6);
      rod(recess,[sx*.405,.5+sy*.235,.59],[sx*.405,.5+sy*.235,.602],.015,8,.009);
    }
    // Strap hinges on the left and eccentric dogs on the right.
    const y=.5+sy*.116;
    box(iron,[.247,.052,.025],[-.342,y,.649],.012);
    box(iron,[.054,.087,.076],[-.45,y,.575],.013);
    rod(brass,[-.419,y-.058,.653],[-.419,y+.058,.653],.027);
    rod(bright,[-.419,y-.035,.653],[-.419,y+.035,.653],.03);
    for(const x of [-.325,-.252]) rod(bright,[x,y,.66],[x,y,.675],.012,8,.01);
    box(iron,[.128,.052,.036],[.398,y,.638],.009);
    box(iron,[.046,.059,.092],[.452,y,.58],.012);
    rod(brass,[.433,y,.648],[.433,y,.691],.044,16,.032);
    box(warm,[.219,.037,.028],[.383,y+sy*.012,.684],.012,[0,0,-sy*.24]);
    rod(bright,[.433,y,.695],[.433,y,.709],.024,6);
  }
  for (const x of [-.131,.131]) {
    rod(brass,[x,.5,.64],[x,.5,.656],.041);
    rod(bright,[x,.5,.656],[x,.5,.716],.018);
    ring(brass,[x,.5,.659],[0,0,1],.026,.005,16,6);
  }
  box(bright,[.296,.038,.041],[0,.5,.716],.018);
  box(recess,[.19,.044,.045],[0,.5,.716],.018);
  return finish('Cross-broken straight ventilation trunk');
}
