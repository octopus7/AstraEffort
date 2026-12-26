import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Outdoor louvred intake. Rear flange on z = -.64 m. The 1.04 x .84 m
// rectangular trunk is centred .50 m above the seating plane.
export const view = [.77, .365, 1];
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

  const green = metal('Sea green stove enamel', 0x236361, .38, .38, true);
  const casting = metal('Deep malachite cast rim', 0x174949, .45, .35, true);
  const edge = metal('Worn green edges', 0x5b9586, .46, .39);
  const red = metal('Oxide red storm hood', 0xb54b32, .42, .4, true);
  const rolled = metal('Terra cotta rolled hems', 0xe37b4a, .47);
  const bright = metal('Old yellow brass', 0xdca55e, .73, .32);
  const bronze = metal('Patinated gunmetal bronze', 0x926237, .7, .48);
  const zinc = metal('Silver sage galvanised vanes', 0x96b1a9, .6, .4, true);
  const light = metal('Burnished folding lines', 0xd2cead, .59, .37);
  const iron = metal('Blackened iron stays', 0x263d40, .62);
  const inner = metal('Weathered throat lining', 0x364c50, .35, .62, true);
  const felt = metal('Graphite joint packing', 0x242c2e, .13, .78);

  // The shallow arched head dies into the rectangular throat behind.
  // Each row winds anticlockwise from the right spring of the arch.
  function outline(z, t, d, cap = false) {
    const w = .52 + .194 * t + d, h = .92 + .093 * t + d, low = .08 - d;
    const r = .041 + .027 * t + d * .4, a = w - r, row = [];
    function arc(x,y,b) {
      for (let j = 0; j <= 4; ++j) {
        const ang = b + j * Math.PI / 8;
        row.push([x + r * Math.cos(ang), y + r * Math.sin(ang), z]);
      }
    }
    arc(a, h-r, 0);
    for (let k = 1; k < 16; ++k) {
      const u = 1 - k / 8;
      row.push([a * u, h + .282 * t * (1 - u*u), z]);
    }
    arc(-a, h-r, Math.PI / 2);
    if (!cap) {
      arc(-a, low+r, Math.PI);
      arc(a, low+r, Math.PI * 1.5);
    }
    return row;
  }
  function profile(m, t, pairs, cap = false) {
    loft(m, pairs.map(([z,d]) => outline(z,t,d,cap)), !cap);
  }
  const start = -.448, stop = .323;
  profile(green,0,[[-.614,0],[start,0]]);
  profile(inner,0,[[start,-.013],[-.64,-.013]]);
  for (const [m,d] of [[green,0],[inner,-.013]]) {
    loft(m,[0,.25,.5,.75,1].map(t => outline(start+(stop-start)*t,t,d)));
  }
  for (const [z,t] of [[start,0],[stop,1]]) {
    profile(casting,t,[[z-.024,0],[z-.018,.019],[z+.015,.019],[z+.025,0]]);
    profile(edge,t,[[z-.017,.02],[z-.009,.02]]);
  }
  profile(felt,0,[[-.639,-.013],[-.639,.067],[-.628,.067]]);
  profile(casting,0,[[-.63,-.013],[-.63,.073],[-.623,.08],[-.584,.08],[-.578,.073],[-.578,0]]);
  profile(edge,0,[[-.585,.08],[-.577,.073]]);
  profile(bronze,0,[[-.64,.005],[-.64,.014],[-.638,.016]]);
  for (const s of [-1,1]) {
    for (const y of [.091,.363,.637,.909]) rod(bronze,[s*.557,y,-.64],[s*.557,y,-.634],.024,8,.025);
  }
  profile(bronze,0,[[-.57,0],[-.566,.019],[-.547,.019],[-.54,0]]);
  function stud(x,y,z,sign,s=.016) {
    const p = d => [x,y,z+sign*d];
    rod(bronze,p(-.002),p(.005),s*1.34);
    rod(bright,p(.005),p(.019),s,6);
    rod(light,p(.019),p(.021),s*.76,6);
  }
  for (const s of [-1,1]) {
    for (const y of [.091,.363,.637,.909]) stud(.557*s,y,-.578,1);
    for (const x of [-.364,0,.364]) stud(x,.50+.455*s,-.578,1);
    // A double row of hot rivets along the diagonal sheet lap.
    for (const upper of [true,false]) {
      const p = t=>[s*(.52+.194*t),upper ? .825+.083*t : .161,start+(stop-start)*t];
      rod(casting,p(.01),p(.99),.015,8);
      for (const t of [.10,.32,.54,.76,.91]) {
        const [x,y,z] = p(t);
        rod(edge,[x+s*.009,y,z],[x+s*.022,y,z-.003],.012,8,.009);
      }
    }
  }
  // A mesh bird guard occupies the neck, with no solid plate blocking the vent.
  for (let i = -8; i <= 8; ++i)
    rod(iron,[i*.057,.089,-.485],[i*.057,.911,-.485],.0045,5);
  for (let i = -6; i <= 6; ++i)
    rod(iron,[-.51,.5+i*.058,-.478],[.51,.5+i*.058,-.478],.0045,5);

  // Cast mouth and gasket with a recessed louvre cassette.
  profile(inner,1,[[.453,-.019],[stop,-.013]]);
  profile(green,1,[[stop,0],[.381,.006],[.39,.046],[.399,.052],[.46,.052],[.46,-.019]]);
  profile(casting,1,[[.374,0],[.383,.071],[.393,.079],[.461,.079],[.477,.065],
    [.477,-.01],[.47,-.021],[.443,-.021]]);
  profile(edge,1,[[.464,.078],[.477,.066],[.478,.06]]);
  profile(bright,1,[[.478,.006],[.482,.003],[.482,-.007],[.475,-.014]]);
  profile(bronze,1,[[.382,.071],[.392,.08],[.398,.08]]);
  for (let i = 0; i < 9; ++i) {
    const y = .137+i*.127;
    const width = [ .699, .699, .699, .699, .699, .699, .699, .635, .42 ][i];
    const rear = [ .681, .681, .681, .681, .681, .681, .623, .441, .14 ][i];
    // Cut the upper leaves back to the curve of the rain canopy.
    const leaf = (w,h,z) => [[-w,h-.009,z],[w,h-.009,z],[w,h+.009,z],[-w,h+.009,z]];
    strip(zinc,leaf(rear,y+.078,.267),leaf(width,y-.007,.434));
    rod(light,[-width,y-.007,.434],[width,y-.007,.434],.012,10);
    rod(iron,[-rear,y+.078,.267],[rear,y+.078,.267],.01,8);
  }
  box(casting,[.064,1.246,.06],[0,.674,.457],.013);
  box(green,[.033,1.232,.018],[0,.676,.49],.007);
  for (const y of [.101,.552,1.01,1.24]) stud(0,y,.498,1,.013);
  for (const s of [-1,1]) {
    for (let i=0; i<6; ++i) stud(s*.75,.101+i*.167,.477,1,.015);
    for (const x of [.189,.376,.579]) stud(s*x,.044,.477,1,.014);
    for (const x of [.164,.363,.544]) stud(s*x,1.045+.282*(1-(x/.66)**2),.477,1,.013);
  }
  // Projecting sheet-metal rain guard and return hems.
  profile(red,1,[[.33,.014],[.376,.091],[.407,.102],[.578,.102],[.596,.09],[.596,.074],[.46,.071]],true);
  profile(rolled,1,[[.568,.103],[.578,.11],[.597,.108],[.607,.098],[.607,.08],[.595,.072]],true);
  profile(bright,1,[[.548,.103],[.556,.103]],true);
  for (const s of [-1,1]) {
    box(red,[.043,.068,.187],[s*.795,.969,.502],.01);
    stud(s*.793,.967,.595,1,.013);
    rod(bronze,[s*.782,.783,.445],[s*.796,.95,.567],.018,8);
    rod(bright,[s*.782,.778,.446],[s*.795,.95,.567],.009,8);
  }
  // Mechanical shut-off on the right cheek. Shaft, stuffing box, dog and
  // six-spoke hand wheel are independent of the front weather vanes.
  const hubY=.515, hubZ=-.06;
  const h = (x, angle=0, r=0) => [x,hubY+Math.cos(angle)*r,hubZ+Math.sin(angle)*r];
  rod(iron,h(-.664),h(.82),.027,12);
  for (const s of [-1,1]) {
    rod(casting,h(.541*s),h(.661*s),.135,30,.113);
    rod(bronze,h(.661*s),h(.684*s),.102,30);
    rod(bright,h(.683*s),h(.705*s),.066,24,.052);
    for(let i=0;i<6;++i) rod(bright,h(s*.68,i*TAU/6,.085),h(s*.693,i*TAU/6,.085),.011,6);
  }
  rod(iron,h(-.72),h(-.705),.038,6);
  rod(bronze,h(.712),h(.787),.04,16);
  ring(red,h(.812),[1,0,0],.209,.022,48,10);
  ring(rolled,h(.829),[1,0,0],.209,.006,48,6);
  for (let i=0;i<6;++i) {
    const a=i*TAU/6+.13;
    rod(red,h(.8,a,.044),h(.812,a,.204),.016,10,.011);
  }
  rod(red,h(.774),h(.83),.061,24,.055);
  rod(bright,h(.831),h(.842),.044,20);
  rod(iron,h(.842),h(.859),.027,6);
  return finish('Arched outside-air intake with hand damper');
}
