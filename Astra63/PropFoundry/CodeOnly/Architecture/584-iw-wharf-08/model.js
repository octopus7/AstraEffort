import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Portable dock bridge for hand barrows, 1.80 m overall width,
// 1.52 m along Z. Put the origin at yard grade midway across the gap.
// The landing faces sit on the warehouse and wagon decks at y=1.20 m.
// The two retaining angles hang between the decks. Street side faces +Z.
export const view = [.84, .84, 1];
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
    {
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
    }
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

  const iron = metal('Rolled blue steel',0x576d74,.55,.49,true);
  const bearing = metal('Worn bearing steel',0x869696,.61,.4,true);
  const land = metal('Wheel polished tread',0xa4b0a8,.63,.37,true);
  const edge = metal('Blackened ferrous edges',0x33484d,.6,.47,true);
  const teal = metal('Bottle green base angles',0x255754,.43,.39,true);
  const red = metal('Red lead curb paint',0xae4830,.35,.43,true);
  const rust = metal('Oxidised red angle iron',0x743e30,.49,.51,true);
  const ivory = metal('Worn ochre safety paint',0xe9b964,.35,.47,true);
  const bronze = metal('Brown bronze washers',0x895735,.61,.47);
  const brass = metal('Polished copper alloy rivets',0xd99b50,.65,.33);
  const deck=1.2, h=deck+.048;

  // A section drawn in Z,Y and extruded across the bridge width.
  function cast(m, outline, x, width, bevel=.004, grip=false) {
    const s=new THREE.Shape(outline.map(([z,y])=>new THREE.Vector2(z,y)));
    if(grip) {
      const hole = new THREE.Path();
      hole.moveTo(-.131,h+.072);
      hole.lineTo(.131,h+.072);
      hole.absarc(.131,h+.122,.05,-Math.PI/2,Math.PI/2,false);
      hole.lineTo(-.131,h+.172);
      hole.absarc(-.131,h+.122,.05,Math.PI/2,1.5*Math.PI,false);
      s.holes.push(hole);
    }
    const g = new THREE.ExtrudeGeometry(s,{depth:width-2*bevel,steps:1,
      bevelEnabled:true,bevelSegments:2,bevelSize:bevel,bevelThickness:bevel,curveSegments:6});
    add(g.rotateY(-Math.PI/2).translate(x+width*.5-bevel,0,0),m);
  }
  cast(iron,[[-.755,deck+.005],[.755,deck+.005],[.755,deck+.009],
    [.604,h-.01],[.52,h-.005],[-.52,h-.005],[-.604,h-.01],[-.755,deck+.009]],0,1.8,.005);

  // Tapered scuff plates and countersunk rivets at the wheel transitions.
  for(const s of [-1,1]) {
    const run=.211, rise=.033, slope=Math.atan2(rise,run);
    const lip = (m,z,w,r) => box(m,[1.788,.009,w],
      [0,h-(m===bearing ? .002 : .0005)-(z-.55)*rise/run,s*z],r,[s*slope,0,0]);
    lip(bearing,.654,.21,.004);
    lip(land,.753,.015,.003);
    for(const z of [.662,.701]) lip(edge,z,.009,.002);
    for(let i=-6;i<=6;++i) {
      const x=i*.138;
      rod(edge,[x,h-.011,s*.589],[x,h+.0005,s*.589],.018,10,.016);
      rod(brass,[x,h,s*.589],[x,h+.004,s*.589],.012,8,.01);
    }
    box(edge,[1.79,.011,.021],[0,h-.001,s*.53],.004);
  }

  // Hot-rolled alternating lozenges have bevelled shoulders and broad flats.
  // Slightly brighter crowns record the paths followed by barrow wheels.
  function lozenge(x,z,a,m) {
    const base=[[-.052,-.003],[-.03,-.012],[.03,-.012],[.052,-.003],
      [.052,.003],[.03,.012],[-.03,.012],[-.052,.003]];
    const loop=(scale,y)=>base.map(([u,v])=>[
      x+scale*(Math.cos(a)*u-Math.sin(a)*v),y,z+scale*(Math.cos(a)*v+Math.sin(a)*u)]);
    const rim=loop(.76,h+.009);
    strip(bearing,loop(1,h-.001),rim);
    strip(m,rim.slice(0,4),rim.slice(4).reverse(),false);
  }
  for(let row=-5;row<=5;row++) for(let col=-7;col<=7;col++) {
    const a=(row+col)%2===0 ? .69 : -.69;
    const x=col*.099,z=row*.092;
    lozenge(x,z,a,[3,4,5].includes(Math.abs(col))?land:bearing);
  }

  // Humped side curbs, cut through for a pair of hands. Riveted reinforcing
  // cheeks transfer the lifting load into the long lower angle.
  const side=[[-.534,h+.007],[-.534,h+.027],[-.494,h+.066],
    [-.292,h+.105],[-.209,h+.189],[-.158,h+.213],
    [.158,h+.213],[.209,h+.189],[.292,h+.105],[.494,h+.066],
    [.534,h+.027],[.534,h+.007]];
  for(const s of [-1,1]) {
    const x=s*.842;
    box(teal,[.11,.03,1.092],[x,h+.012,0],.008);
    box(edge,[.072,.053,1.066],[x,h+.033,0],.009);
    cast(red,side,x,.046,.005,true);
    box(ivory,[.053,.025,.315],[x,h+.205,0],.008);
    for(const d of [-1,1]) {
      const corner=[[-.47,.042],[-.295,.042],[-.256,.092],[-.304,.095],[-.468,.063]];
      cast(rust,corner.map(([z,y])=>[d*z,h+y]),x+s*.026,.014,.003);
      const bead=(z,y)=>[x,h+y,d*z];
      rod(ivory,bead(.288,.112),bead(.492,.073),.012,10);
      rod(ivory,bead(.155,.212),bead(.212,.188),.012,10);
      rod(ivory,bead(.212,.188),bead(.288,.112),.012,10);
      for(const [z,y] of [[.424,.057],[.312,.072],[.219,.112]]) {
        for(const face of [-1,1]) {
          rod(bronze,[x+face*.019,h+y,d*z],[x+face*.036,h+y,d*z],.015,10);
          rod(brass,[x+face*.036,h+y,d*z],[x+face*.044,h+y,d*z],.014,8,.009);
        }
      }
      for(const z of [.155,.375,.491]) {
        rod(bronze,[s*.8,h+.024,d*z],[s*.8,h+.032,d*z],.013,10);
        rod(brass,[s*.8,h+.032,d*z],[s*.8,h+.044,d*z],.01,6);
      }
      // Registration stops fit inside the wagon gap, below the tread.
      const foot=[[-.052,deck-.004],[-.052,deck-.037],[.014,deck-.124],
        [.034,deck-.124],[.034,deck-.004]];
      cast(teal,foot.map(([z,y])=>[d*(.118+z),y]),s*.591,.151,.005);
      box(rust,[.276,.018,.117],[s*.591,deck-.009,d*.114],.004);
      for(const x of [.484,.698]) {
        rod(bronze,[s*x,deck-.016,d*.114],[s*x,deck-.03,d*.114],.021,9);
        rod(brass,[s*x,deck-.03,d*.114],[s*x,deck-.044,d*.114],.014,6);
      }
    }
  }
  // Underside transverse stiffeners in the clear span between landings.
  for(const z of [-.04,.04]) {
    box(edge,[1.679,.064,.019],[0,deck-.028,z],.005);
    box(teal,[1.693,.019,.046],[0,deck-.059,z],.004);
  }
  return finish('Removable warehouse to wagon bridge plate');
}
