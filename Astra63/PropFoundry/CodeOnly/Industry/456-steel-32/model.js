import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Wall exhaust fan. The back of the square mounting plate seats against
// the wall at z = -.058 m. Allow a 1.14 m bore centred .68 m above origin.
export const view = [.355, .228, 1];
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

  const iron = metal('Bottle green cast iron',0x1b5452,.38,.42,true);
  const teal = metal('Green vitreous enamel',0x337771,.36,.37,true);
  const worn = metal('Worn edges of the casting',0x6c998a,.53,.39);
  const black = metal('Blackened steel rods',0x273d40,.66,.31);
  const dark = metal('Baked black motor enamel',0x263d42,.44,.37,true);
  const brass = metal('Yellow brass fittings',0xdba757,.74,.32);
  const gold = metal('Wear polished brass',0xf1c67b,.67,.32);
  const bronze = metal('Oil stained brass',0x986430,.69,.45,true);
  const cream = metal('Ivory ceramic throat',0xe0d5b0,.25,.44,true);
  const red = metal('Vermilion pressed blades',0xc85538,.39,.37,true);
  const oxide = metal('Red lead blade backs',0x963b2d,.41,.44,true);
  const trim = metal('Worn paddle lips',0xec935c,.5,.38);
  const axis = [0,0,1], C = z => [0,.68,z];
  const radial = (a,r,z) => [Math.cos(a)*r,.68+Math.sin(a)*r,z];
  const circle = (r,z,n=80) => Array.from({length:n},(_,i)=>radial(TAU*i/n,r,z));
  const turn = (m,profile,n) => loft(m,profile.map(([r,z])=>circle(r,z,n)));

  // The annular mouth and square wall flange are one open casting. Sample
  // the rounded square on rays to keep the bore concentric with the frame.
  function square(w,z) {
    const c=.573, r=w-c;
    return Array.from({length:160},(_,i)=>{
      const a=TAU*i/160, x=Math.abs(Math.cos(a)), y=Math.abs(Math.sin(a));
      let t=w/Math.max(x,y);
      if(t*Math.min(x,y)>c) t=c*(x+y)+Math.sqrt(r*r-c*c*(x-y)**2);
      return radial(a,t,z);
    });
  }
  loft(iron,[circle(.547,-.058,160),square(.663,-.058),square(.68,-.044),
    square(.68,.044),square(.668,.058),square(.647,.058),square(.64,.041)]);
  loft(worn,[square(.68,.044),square(.668,.059),square(.665,.059)]);
  loft(teal,[square(.64,.041),square(.635,.037),circle(.604,.037,160)]);
  loft(brass,[square(.64,.042),square(.634,.042),square(.63,.038)]);
  turn(iron,[[.604,.037],[.587,.053],[.553,.148],[.551,.186],[.517,.186],
    [.517,-.199],[.545,-.198],[.547,-.058]]);
  turn(black,[[.553,-.185],[.561,-.192],[.561,-.211],[.551,-.219],[.514,-.219],
    [.509,-.209],[.509,-.181],[.516,-.174]]);
  turn(teal,[[.56,-.193],[.563,-.198],[.563,-.21],[.558,-.215]]);
  turn(cream,[[.516,-.061],[.511,-.044],[.511,.158],[.515,.183],[.526,.191]]);
  turn(bronze,[[.527,.189],[.553,.183],[.574,.181],[.574,.169],[.565,.161],[.549,.161]]);
  turn(brass,[[.571,.179],[.571,.19],[.565,.199],[.529,.199],[.523,.192],[.519,.18]]);
  turn(gold,[[.564,.199],[.56,.202],[.554,.202],[.55,.199]]);
  for (let i=0;i<4;i++) {
    const a=TAU*(i+.5)/4;
    const bolt = z=>radial(a,.79,z);
    box(iron,[.175,.1,.056],radial(a,.675,.054),.022,[0,0,a]);
    rod(iron,bolt(.032),bolt(.074),.081,20,.068);
    rod(bronze,bolt(.074),bolt(.088),.055,18);
    rod(brass,bolt(.088),bolt(.117),.041,6);
    rod(gold,bolt(.117),bolt(.121),.031,6);
    rod(black,bolt(.121),bolt(.124),.015,10);
    rod(black,bolt(-.058),bolt(-.073),.053,14);
    rod(bronze,bolt(-.073),bolt(-.095),.037,6);
    for(const b of [a-.22,a+.22]) {
      rod(bronze,radial(b,.682,.036),radial(b,.682,.045),.022,12);
      rod(brass,radial(b,.682,.045),radial(b,.682,.06),.016,6);
    }
  }

  // Pressed sheet paddles. The pitch changes along the span, the tip
  // sweeps back, and a tight return rounds off both ends of the tip.
  function blade(base) {
    const leaf = (t,u,h=0) => {
      const r = .092 + .401*t - .062*t**5*u**4;
      const a = base - .51*t + .045*Math.sin(Math.PI*t) + (.16+.259*Math.sqrt(t))*u;
      const z = .03 + (.033+.045*t)*u + .036*(1-u*u)*t - .029*t + h;
      return radial(a,r,z);
    };
    // Smooth shading across a paddle, hard edges on the folded lip.
    const n=12;
    for(const s of [1,-1]) {
      const positions=[],faces=[];
      for(let i=0;i<=n;i++) for(let j=0;j<=n;j++) {
        positions.push(...leaf(i/n,2*j/n-1,s*.005));
        if(i<n && j<n) {
          const k=i*(n+1)+j;
          faces.push(k,k+n+1,k+1,k+1,k+n+1,k+n+2);
        }
      }
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
      g.setIndex(faces);
      g.computeVertexNormals();
      add(g,s>0?red:oxide);
    }
    const outline = h => {
      const edge=[];
      for(let i=0;i<n;i++) edge.push(leaf(i/n,-1,h));
      for(let i=0;i<n;i++) edge.push(leaf(1,2*i/n-1,h));
      for(let i=0;i<n;i++) edge.push(leaf(1-i/n,1,h));
      for(let i=0;i<n;i++) edge.push(leaf(0,1-2*i/n,h));
      return edge;
    };
    strip(trim,outline(-.005),outline(.005));
    const root = u=>Array.from({length:7},(_,i)=>leaf(i*.052,u,.007));
    strip(bronze,root(-.27),root(.27),false);
    for(const t of [.146,.258]) rod(gold,leaf(t,0,.006),leaf(t,0,.018),.012,8,.009);
  }
  for(let i=0;i<6;i++) blade(TAU*i/6+.28);
  rod(black,C(-.126),C(.072),.054,24);
  rod(iron,C(-.035),C(.07),.124,40);
  rod(brass,C(.07),C(.086),.128,40,.119);
  rod(teal,C(.086),C(.118),.112,40,.095);
  rod(bronze,C(.118),C(.126),.076,32);
  rod(gold,C(.126),C(.154),.054,6);
  rod(black,C(.154),C(.159),.025,12);

  // Bowed wire safety guard. The radial stays carry the face rings
  // forward far enough to clear the pitched blades at their tips.
  const rail = r => .262-.197*(r-.15);
  for(const r of [.241,.344,.448]) ring(black,C(rail(r)),axis,r,.008,64,6);
  ring(brass,C(rail(.149)),axis,.149,.012,48,8);
  ring(bronze,C(rail(.513)),axis,.513,.01,64,6);
  for(let i=0;i<8;i++) {
    const a=TAU*(i+.5)/8;
    const v=(r,z)=>radial(a,r,z);
    rod(black,v(.149,rail(.149)-.008),v(.513,rail(.513)-.008),.009,8);
    rod(bronze,v(.478,rail(.478)),v(.54,.213),.013,8);
    rod(black,v(.544,.195),v(.544,.218),.025,12);
    rod(gold,v(.544,.218),v(.544,.232),.018,6);
    rod(gold,v(.149,.262),v(.149,.277),.013,8,.01);
  }

  // The rear motor cradle is fastened to four ribs inside the sleeve.
  for(let i=0;i<4;i++) {
    const a=TAU*(i+.5)/4;
    box(iron,[.378,.076,.066],radial(a,.327,-.165),.021,[0,0,a]);
    box(worn,[.313,.023,.018],radial(a,.324,-.198),.007,[0,0,a]);
    box(teal,[.075,.125,.089],radial(a,.477,-.165),.016,[0,0,a]);
    rod(brass,radial(a,.474,-.205),radial(a,.474,-.224),.019,6);
  }
  rod(dark,C(-.272),C(-.083),.164,36);
  for(let i=0;i<16;i++) {
    const a=i*TAU/16;
    box(teal,[.044,.019,.164],radial(a,.17,-.189),.008,[0,0,a]);
  }
  turn(iron,[[.154,-.241],[.189,-.255],[.189,-.276],[.16,-.313],[.121,-.332]],40);
  turn(brass,[[.189,-.276],[.191,-.283],[.18,-.294],[.17,-.296]],40);
  rod(teal,C(-.32),C(-.338),.147,36,.117);
  rod(bronze,C(-.338),C(-.35),.084,30,.075);
  rod(brass,C(-.35),C(-.366),.056,12,.042);
  for(let i=0;i<8;i++) {
    const a=TAU*i/8;
    rod(brass,radial(a,.13,-.3),radial(a,.13,-.331),.012,6);
  }
  return finish('Six paddle wall exhaust fan');
}
