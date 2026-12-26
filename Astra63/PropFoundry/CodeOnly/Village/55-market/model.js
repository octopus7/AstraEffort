import * as THREE from 'three';

// The Gilded Pip — a small travelling orchard shop.
export const view = [0.425, 0.324, 1];

const PI = Math.PI, TAU = 2 * PI;
const { sin, cos, abs, sqrt, max, min } = Math;
const v = (x, y, z) => new THREE.Vector3(x, y, z);
const col = x => new THREE.Color(x);
const dim = (c, f) => col(c).multiplyScalar(f);
const mix = (c, d, t) => col(c).lerp(col(d), t);
const lerp = (x, y, a) => x + a * (y - x);

export function createProp() {
  const root = new THREE.Group();
  root.name = 'The Gilded Pip | orchard stall';
  let seed = 5547;
  const rnd = () => ((seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296);
  const rand = (lo, hi) => lerp(lo, hi, rnd());
  const pick = a => a[Math.floor(rnd() * a.length)];

  // One long grain tile, sampled in local timber space along each cut of wood.
  function grain() {
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 192;
    const ctx = canvas.getContext('2d');
    let s = 53;
    const r = () => (s = Math.imul(s, 16807) >>> 0) / 4294967296;
    ctx.fillStyle = '#f9f3ed';
    ctx.fillRect(0, 0, 1024, 192);
    for (let i = 0; i < 83; ++i) {
      const x = r() * 1400 - 430, y = r() * 205 - 6;
      const length = 72 + 740 * r(), w = 0.6 + 6 * r();
      const dy = r() * 30 - 15;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.bezierCurveTo(x + length * .3, y + dy, x + length * .58, y - dy, x + length, y + 4);
      ctx.bezierCurveTo(x + length * .72, y - dy + w, x + length * .36, y + dy + w, x, y);
      ctx.fillStyle = i % 3 ? 'rgba(117,61,37,.23)' : 'rgba(255,255,243,.8)';
      ctx.fill();
    }
    for (const [x, y] of [[191, 68], [727, 145]]) {
      ctx.save();
      ctx.translate(x, y);
      for (let i = 0; i < 4; ++i) {
        ctx.beginPath();
        ctx.ellipse(i * 3, -i, 15 + 16 * i, 3 + i * 3.3, -.018, 0, TAU);
        ctx.strokeStyle = 'rgba(106,46,14,.28)';
        ctx.lineWidth = i === 0 ? 4 : 1.7;
        ctx.stroke();
      }
      ctx.restore();
    }
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    map.anisotropy = 4;
    map.name = 'Painted heartwood streaks';
    return map;
  }

  // Accumulate by finish. Independent patches keep their own grain and hard edges.
  const batches = [];
  function finish(name, roughness, metalness = 0, options = {}) {
    const material = new THREE.MeshStandardMaterial({
      name, roughness, metalness, vertexColors: true, side: THREE.DoubleSide, ...options
    });
    const b = {material, p: [], c: [], uv: [], ids: [], seams: []};
    batches.push(b);
    return b;
  }
  const timber = finish('Oiled cherrywood and hand-planed alder', .65, .02, {map: grain()});
  const enamel = finish('Peacock milk paint and enamel inlay', .47, .08);
  const brass = finish('Burnished orchard brass', .34, .54);
  const iron = finish('Blued iron and verdigris', .49, .4);
  const cloth = finish('Scalloped strawberry and clotted cream canvas', .81);
  const thread = finish('Honey silk piping and rope', .7);
  const fruit = finish('Fruit skin | russet blush, citrus and pear', .4);
  const bloom = finish('Black grape bloom', .47);
  const leaf = finish('Folded young leaves', .61);
  const gem = finish('Polished sea glass cabochons', .22, .25);
  const oak = 0xa55a31, cherry = 0x7c4028, deep = 0x522a27, pine = 0xd58542;
  const jade = 0x268981, peacock = 0x14565e, ink = 0x153743;
  const gilt = 0xffb54f, glint = 0xffdb84, copper = 0xb76428;
  const red = 0xc91d37, cream = 0xe7ca91;

  let world = new THREE.Matrix4();
  function at(x, y, z, angles, draw, scale = [1, 1, 1]) {
    const q = angles.isQuaternion ? angles : new THREE.Quaternion().setFromEuler(new THREE.Euler(...angles));
    const prev = world;
    world = world.clone().multiply(new THREE.Matrix4().compose(v(x, y, z), q, v(...scale)));
    draw();
    world = prev;
  }
  function add(b, p, color, u, w) {
    const c = color.isColor ? color : col(color);
    const i = b.p.length / 3;
    p = p.clone().applyMatrix4(world);
    b.p.push(p.x, p.y, p.z);
    b.c.push(c.r, c.g, c.b);
    b.uv.push(u, w);
    return i;
  }
  function quad(b, a, d, e, f, flip = false) {
    if (flip) b.ids.push(a, e, d, a, f, e);
    else b.ids.push(a, d, e, a, e, f);
  }
  function patch(b, nu, nv, sample, flip = false, seam = false) {
    const base = b.p.length / 3;
    for (let j = 0; j <= nv; ++j) {
      for (let i = 0; i <= nu; ++i) {
        const u = i / nu, t = j / nv;
        const [p, c, s = u, w = t] = sample(u, t, i, j);
        const k = add(b, p, c, s, w);
        if (i && j) quad(b, k - nu - 2, k - nu - 1, k, k - 1, flip);
      }
      if (seam) b.seams.push([base + j * (nu + 1), base + j * (nu + 1) + nu]);
    }
  }
  function cap(b, pts, c, flip = false) {
    const center = pts.reduce((sum, p) => sum.add(p), v(0, 0, 0)).divideScalar(pts.length);
    const id = add(b, center, c, .5, .5);
    const n = pts.length;
    for (let i = 0; i < n; ++i) {
      const a = TAU * i / n;
      add(b, pts[i], c, .5 + .5 * sin(a), .5 + .5 * cos(a));
    }
    for (let i = 0; i < n; ++i) {
      const l = id + 1 + i, h = id + 1 + (i + 1) % n;
      if (flip) b.ids.push(id, h, l);
      else b.ids.push(id, l, h);
    }
  }
  function lathe(b, rings, color, n = 16, distort = null, caps = true) {
    const ring = (a, j) => {
      const [y, r] = rings[j];
      return distort ? distort(a, y, r, j) : v(sin(a) * r, y, cos(a) * r);
    };
    const tone = (a, j) => dim(typeof color === 'function' ? color(a, j) : color, rings[j][2] ?? 1);
    patch(b, n, rings.length - 1, (u, t, i, j) => [ring(u * TAU, j), tone(u * TAU, j)], false, true);
    if (caps) for (const j of [0, rings.length - 1]) {
      cap(b, Array.from({length: n}, (_, i) => ring(TAU * i / n, j)), tone(0, j), !j);
    }
  }
  function bead(b, x, y, z, rx, ry, rz, color, n = 10, steps = 6) {
    at(x, y, z, [], () => {
      const rows = [];
      for (let i = 0; i <= steps; i++) {
        const a = lerp(-1.44, 1.44, i / steps);
        rows.push([sin(a), cos(a), .92 + .15 * sin(a)]);
      }
      lathe(b, rows, color, n);
    }, [rx, ry, rz]);
  }
  function pipe(b, points, rad, color, n = 7, loop = false, ends = true) {
    const pts = points.map(p => p.isVector3 ? p : v(...p));
    const len = pts.length, frames = [];
    let normal;
    for (let i = 0; i < len; i++) {
      const dir = pts[loop ? (i + 1) % len : min(len - 1, i + 1)].clone()
        .sub(pts[loop ? (i + len - 1) % len : max(i - 1, 0)]).normalize();
      normal ??= abs(dir.z) < .9 ? v(0, 0, 1) : v(0, 1, 0);
      const side = dir.clone().cross(normal).normalize();
      normal = side.clone().cross(dir).normalize();
      frames.push([normal, side]);
    }
    const vertex = (a, j) => {
      j %= len;
      const r = typeof rad === 'number' ? rad : rad(j / (len - 1));
      return pts[j].clone().addScaledVector(frames[j][0], r * cos(a)).addScaledVector(frames[j][1], r * sin(a));
    };
    patch(b, n, len - (loop ? 0 : 1), (u, t, i, j) => [vertex(TAU * u, j), color], false, true);
    if (!loop && ends) for (const j of [0, len - 1]) {
      cap(b, Array.from({length: n}, (_, i) => vertex(TAU * i / n, j)), color, !j);
    }
  }
  const path = (n, fn) => Array.from({length: n + 1}, (_, i) => fn(i / n));
  function curve(b, pts, radius, color, segs = 14, sides = 7) {
    const p = new THREE.CatmullRomCurve3(pts.map(a => v(...a))).getPoints(segs);
    pipe(b, p, radius, color, sides);
  }
  function ring(b, x, y, z, a, h, r, c, n = 20, sides = 6) {
    pipe(b, Array.from({length: n}, (_, i) => [x + a * cos(TAU * i / n), y + h * sin(TAU * i / n), z]), r, c, sides, true);
  }

  // Soft chamfers catching pale cuts of sapwood along all twelve edges.
  function block(x, y, z, l, h, d, c, edge = .011, b = timber) {
    let angles = [];
    if (h > l && h >= d) { [l, h] = [h, l]; angles = [0, 0, PI / 2]; }
    else if (d > l && d > h) { [l, d] = [d, l]; angles = [0, -PI / 2, 0]; }
    at(x, y, z, angles, () => {
      const X = l / 2, Y = h / 2, Z = d / 2, a = min(edge, min(Y, Z) * .63, X * .38);
      const make = (t, m) => {
        const H = Y - m, D = Z - m, k = a - m * .72;
        return [[H-k,D],[-H+k,D],[-H,D-k],[-H,-D+k],[-H+k,-D],[H-k,-D],[H,-D+k],[H,D-k]].map(([p,q]) => v(t, p, q));
      };
      const rings = [make(-X, a * .89), make(-X + a, 0), make(X - a, 0), make(X, a * .89)];
      const u0 = rand(0, .16), w0 = rand(.02, .24);
      const f = rand(.94, 1.05);
      for (let side = 0; side < 8; ++side) {
        const t = (side + 1) % 8;
        for (let j = 0; j < 3; ++j) {
          const bevel = j !== 1 || side % 2;
          const tone = f * (bevel ? 1.18 : 1) * (side === 2 ? .8 : 1);
          patch(b, 1, 1, (u, w, ii, jj) => {
            const p = rings[j + jj][ii ? t : side];
            const color = dim(c, tone * (1 + p.y / Y * .058 + p.x / X * .046));
            return [p, color, u0 + (p.x / l + .5) * .82, w0 + u * .71];
          });
        }
      }
      cap(b, rings[0], dim(c, .85), true);
      cap(b, rings[3], dim(c, .94));
    });
  }
  function diagonal(a, d, thickness, depth, color, b = timber) {
    const delta = v(...d).sub(v(...a));
    const mid = v(...a).addScaledVector(delta, .5);
    at(mid.x, mid.y, mid.z, [0, 0, Math.atan2(delta.y, delta.x)], () =>
      block(0, 0, 0, delta.length(), thickness, depth, color, thickness * .14, b));
  }
  function turned(x, y, z, profile, color, b = brass, n = 16) {
    at(x, y, z, [], () => lathe(b, profile, color, n));
  }
  function rivet(x, y, z, r = .017, color = gilt) {
    at(x, y, z, [PI / 2, 0, 0], () => lathe(brass, [[0, r, .67], [r * .31, r], [r * .65, r * .66, 1.27]], color, 8));
  }
  function lozenge(x, y, z, w, h, thickness, c, b = brass) {
    at(x, y, z, [PI / 2, 0, 0], () =>
      lathe(b, [[0, 1, .78], [thickness * .47, 1], [thickness, .7, 1.15]], c, 4), [w, 1, h]);
  }

  // Folded leaves have an ivory-green midrib and a curled point.
  function sprig(x, y, z, angles, length, width, c, arch = .18, vein = true, metal = false) {
    at(x, y, z, angles, () => {
      const pos = (t, f) => {
        const w = width * (.025 + sin(PI * t) ** .79) * (1.1 - .3 * t);
        const h = arch * sin(PI * t * .79) - .18 * t * t;
        return v(length * t, h * length - abs(f) * w * .37, f * w + sin(t * 4) * width * .12);
      };
      patch(metal ? brass : leaf, 5, 2, (t, u) =>
        [pos(t, u * 2 - 1), dim(c, (.64 + .34 * t + .25 * sin(PI * t)) * (u === .5 ? 1.21 : .93))], true);
      if (vein) pipe(metal ? brass : leaf, path(4, t => pos(.82 * t, 0)), t => width * (.066 - .045 * t), mix(c, 0xffeba4, .34), 4, false, false);
    });
  }

  function appleSeal() {
    // Hammered copper oval with a repoussé apple in the center.
    at(0, .438, .489, [PI / 2, 0, 0], () => {
      lathe(brass, [[0,.213,.61],[.024,.223,.8],[.04,.212],[.045,.194,1.19],[.034,.184,.71]], gilt, 28);
      lathe(enamel, [[.034,.184],[.039,.18]], ink, 28);
    }, [1.23, 1, 1]);
    ring(brass, 0, .438, .531, .219, .178, .004, gilt, 28);
    at(0, .408, .537, [], () => {
      lathe(brass, [[-.100,.029,.75],[-.093,.072,.8],[-.058,.099,.94],
        [.022,.122,1.06],[.069,.112,1.19],[.096,.085,1.12],[.101,.049,1.13],[.078,.011,.7]],
        gilt, 22, (a,y,r,j) => v(r * sin(a), y + .011 * cos(a * 2) * (j < 2 ? .55 : -1), r * cos(a) * .34));
      curve(brass, [[0,.080,0],[.007,.119,0],[.031,.145,0]], t => .013 - .005 * t, glint, 5);
      sprig(.006,.112,.008, [PI/2, .22, 0], .095,.033, glint,.2,false,true);
      sprig(0,.11,.008, [PI/2,-.31,PI], .088,.032, 0xc8e567,.14,false,true);
    });
    for (const s of [-1,1]) {
      lozenge(s*.179,.438,.532,.014,.023,.009,glint);
      // A pair of swept, carved wheat sprays.
      const line = x => .411 + .105 * sin(x * 1.45) ** 2;
      pipe(brass, path(12, t => [s*(.27+.54*t),line(t),.483]), t => .012-.008*t,gilt,6);
      for (let i=0; i<4; i++) {
        const t = .12+i*.215;
        for (const side of [-1,1]) {
          const a = side * (.63-i*.045) + .23;
          sprig(s*(.27+.54*t),line(t),.486,[PI/2,s*a,s<0?PI:0],.127-i*.007,.023,
            side>0 ? glint : gilt,.115,false,true);
        }
      }
      lozenge(.954*s,.445,.481,.047,.075,.018,copper);
      lozenge(.954*s,.445,.499,.032,.052,.012,glint);
    }
  }

  // Recessed painted cabinet, stout end frames, and a service side with two doors.
  block(0,.183,0,2.43,.104,.917,cherry,.017);
  for (let i=-3; i<=3; ++i) block(0,.143,i*.121,2.32,.042,.119,oak,.007);
  for (const s of [-1,1]) {
    at(0,0,0,[0,s===1?0:PI,0],() => {
      block(0,.455,.425,2.34,.524,.073,ink,.007,enamel);
      const count = s === 1 ? 13 : 12;
      const step = 2.316 / count;
      for (let i=0; i<count; i++) {
        const x = (i-(count-1)*.5)*step;
        const c = mix(peacock, jade, rand(.63,1));
        block(x,.441,.459,step-.004,.453,.039,c,.009);
      }
      block(0,.202,.477,2.43,.103,.092,oak,.015);
      block(0,.692,.478,2.43,.12,.09,cherry,.016);
      for (const y of [.256,.634]) block(0,y,.493,2.36,.028,.051,pine,.006);
      if (s===1) appleSeal();
      else {
        for (const side of [-1,1]) {
          block(side*.043,.441,.495,.075,.391,.048,oak);
          ring(brass,side*.127,.432,.505,.038,.046,.008,gilt,14);
          rivet(side*.127,.477,.477,.035,gilt);
          for (const y of [.309,.578]) {
            block(side*1.056,y,.494,.206,.048,.027,ink,.008,iron);
            lozenge(side*.955,y,.49,.042,.042,.022,ink,iron);
            rivet(side*.963,y,.51,.011);
            rivet(side*1.077,y,.508,.01);
          }
        }
      }
      for (const x of [-1.027,1.027]) for (const y of [.205,.697]) rivet(x,y,.524);
    });
    at(1.205*s,0,0,[0,s*PI/2,0],() => {
      block(0,.448,-.034,.838,.48,.086,ink,.008,enamel);
      for (let i=-2;i<=2;i++) block(i*.148,.447,.006,.145,.448,.046,dim(jade,rand(.81,1.09)),.009);
      for (const y of [.207,.694]) block(0,y,.042,.829,.108,.094,oak,.014);
      for (const z of [-1,1]) {
        diagonal([.36*z,.268,.047],[0,.434,.047],.073,.036,oak);
        diagonal([.36*z,.629,.047],[.155*z,.521,.047],.073,.036,pine);
      }
      block(0,.514,.07,.34,.086,.055,ink,.014,iron);
      for (const q of [-1,1]) rivet(.119*q,.514,.096,.026,gilt);
      curve(brass,[[-.116,.52,.105],[-.125,.451,.132],[-.084,.406,.136],[.084,.406,.136],[.125,.451,.132],[.116,.52,.105]],.016,gilt,15);
    });
    for (const z of [-.432,.432]) {
      const x = s*1.213;
      block(x,.436,z,.156,.798,.162,oak,.021);
      block(x,.107,z,.184,.161,.184,cherry,.018);
      block(x,.049,z,.19,.098,.19,ink,.016,iron);
      block(x,.104,z,.196,.03,.196,copper,.007,brass);
      block(x,.205,z,.171,.052,.181,gilt,.009,brass);
      block(x,.686,z,.174,.092,.18,ink,.014,iron);
      block(x,.739,z,.188,.028,.189,copper,.006,brass);
      at(x,.449,z,[0,z>0?0:PI,0],() => {
        lozenge(0,0,.081,.043,.122,.013,cherry,timber);
        lozenge(0,0,.095,.026,.077,.012,gilt);
        rivet(0,.236,.09,.023);
        rivet(0,-.398,.096,.018);
      });
    }
  }
  block(0,.754,.04,2.643,.081,1.146,deep,.019);
  for(let i=0;i<6;i++) block(0,.8,-.45+i*.198,2.70,.077,.196,mix(oak,pine,rand(.3,.87)),.011);
  for(const s of [-1,1]) {
    block(0,.777,s*.581+.043,2.68,.046,.038,pine,.008);
    block(s*1.338,.796,.045,.049,.093,1.207,oak,.013);
    for (const z of [-.486,.563]) block(s*1.304,.79,z,.119,.098,.068,copper,.01,brass);
  }

  // The three cultivars each have their own silhouette, blush and stem.
  function harvest(type, x, y, z, radius, showLeaf, rotation) {
    const citrus = type===0, russet = type===1;
    const skin = citrus ? pick([0xfa7913,0xff9614,0xff8313,0xffab24]) :
      russet ? pick([0xd60e24,0xf62833,0xe21128,0xb71336,0xe72313]) :
        pick([0x87c11a,0x60b025,0xa2ce22,0x73b822,0x8ec02f]);
    const warm = citrus ? 0xffd332 : russet ? 0xff7432 : 0xdada36;
    const shadow = citrus ? 0xb94809 : russet ? 0x8c0f36 : 0x408338;
    const rings = citrus ? [[-.91,.19],[-.81,.55],[-.42,.89],[0,1],[.43,.9],[.78,.59],[.91,.28],[.88,.088]] :
      russet ? [[-.814,.135],[-.848,.39],[-.68,.695],[-.25,.89],[.22,1],[.565,.926],[.816,.698],[.865,.402],[.659,.114]] :
      [[-.903,.23],[-.85,.542],[-.58,.87],[-.14,.986],[.231,.913],[.65,.654],[1.11,.448],[1.35,.293],[1.41,.1]];
    const top = citrus?.91:russet?.665:1.395;
    at(x,y,z,rotation,() => {
      lathe(fruit,rings,(a,j) => {
        const t = j/(rings.length-1);
        const highlight = (.5 + .5*cos(a-.45))*(.6+.4*sin(a*3+.7));
        const c = mix(shadow,skin,min(1,t*2.4+.06));
        const glow = max(0,(t-.38)*.68 + highlight*(.21+.09*sin(a*5)));
        return mix(c,warm,glow*(j===rings.length-1?.4:1));
      },russet?15:12,(a,h,r) => {
        const k = r*(1+(citrus?.011:russet?.037:.022)*cos(a*5+.2*h));
        return v(k*sin(a)+(citrus||russet?0:.102*h*h),h+(!russet?0:.035*cos(a*5)*h*h),k*cos(a));
      });
      const dx = citrus || russet ? 0 : .193;
      if (citrus) {
        turned(0,.866,0,[[0,.193],[.084,.14],[.132,.058]],0x507d29,leaf,6);
      } else {
        pipe(timber, [[dx,top-.062,0],[dx+.043,top+.227,0],[dx+.145,top+.482,.057]], t=>.072-.028*t,0x704522,6);
      }
      if (showLeaf) {
        const angle = rand(-PI,PI);
        sprig(dx+.03,top+(citrus?.05:.278),0,[rand(-.45,.45),angle,rand(-.21,.3)],citrus?1:1.21,.396,
          pick([0x4ba932,0x78c736,0x299354,0x4eb545]),rand(.12,.34),true);
        if(rnd()>.56) sprig(dx+.017,top+(citrus?.044:.203),0,[0,angle+2.35,.04],.697,.25,0x398831,.18,false);
      }
    },[radius,radius,radius]);
  }
  function crate(type) {
    const center = (type-1)*.746;
    const body = pick([0xc7783a,0xd38a4e,0xdb9051]);
    for (const s of [-1,1]) {
      block(center+s*.26,.892,.183,.071,.107,.211,cherry);
      block(center+s*.26,.945,-.038,.081,.21,.151,oak);
    }
    at(center,.982,.27,[.339,0,0],() => {
      block(0,0,0,.717,.033,.739,0x874620,.007);
      for (const s of [-1,1]) {
        const z = .35*s;
        block(0,.043,z,.721,.074,.032,body,.007);
        block(0,.132,z,.721,.082,.035,pine,.008);
        block(0,.174,z,.724,.018,.041,0xf7b66b,.004);
        block(.344*s,.044,0,.033,.076,.669,body,.008);
        block(.344*s,.131,0,.035,.081,.671,pine,.008);
        block(.344*s,.174,0,.043,.018,.672,0xf7b76d,.004);
        for(const side of [-1,1]) {
          block(side*.304,.085,s*.302,.052,.205,.054,0xb56632,.01);
          block(side*.307,.078,s*.372,.076,.194,.029,oak,.007);
          if(s>0) for(const y of [.036,.132]) rivet(side*.307,y,.386,.013,ink);
        }
      }
      // The lower layer sits in the tray, the upper layer nestles into the gaps.
      const cols = type===0 ? 4 : 3, rows = type===0 ? 4 : 3;
      const r = type===0 ? .077 : type===1 ? .098 : .09;
      const gap = type===0 ? .156 : .201;
      for(let level=0; level<2; ++level) {
        for(let i=0; i<cols-level; ++i) for(let j=0; j<rows-level; ++j) {
          const size = r * rand(.95,1.048);
          const x = (i-(cols-1-level)*.5)*gap+rand(-.009,.009);
          const z = (j-(rows-1-level)*.5)*gap+rand(-.009,.009);
          const y = .019 + size*.969 + level * r*(type===2?1.75:1.379) + rand(-.004,.009);
          const tilt = type===2 ? .46 : .25;
          harvest(type,x,y,z,size,level ? rnd()>.12 : rnd()>.71,
            [rand(-tilt*1.22,tilt),rand(-PI,PI),rand(-tilt,tilt)]);
        }
      }
    });
  }
  for(let i=0;i<3;i++) crate(i);

  // The upper shelf acts as a level seat for the scales behind the sloping boxes.
  block(0,.936,-.444,2.33,.204,.09,cherry,.013);
  for(const s of [-1,1]) {
    block(1.05*s,.933,-.267,.083,.196,.318,oak,.014);
    block(s*.529,.932,-.492,.934,.132,.043,oak,.012);
    at(s*.529,.932,-.512,[0,PI,0],() => {
      block(0,0,.004,.207,.052,.023,ink,.008,iron);
      for(const dir of [-1,1]) rivet(.078*dir,0,.017,.014,gilt);
      curve(brass,[[-.062,0,.01],[-.055,-.008,.042],[.055,-.008,.042],[.062,0,.01]],.009,gilt,10,6);
    });
  }
  block(0,1.05,-.28,2.35,.074,.423,pine,.014);
  block(0,1.013,-.087,2.36,.054,.05,cherry,.01);

  function balance() {
    turned(0,0,0,[[0,.137,.56],[.021,.148],[.039,.138,1.14],[.048,.101],[.059,.101,.7]],gilt);
    turned(0,0,0,[[.044,.106],[.084,.091],[.11,.052],[.141,.042],[.158,.045],
      [.193,.037],[.464,.026],[.497,.043],[.548,.041],[.578,.061],[.651,.052]],peacock,enamel);
    for(const y of [.094,.136,.195,.47,.526,.576]) {
      const r = y===.094?.072:y===.576?.068:.049;
      turned(0,y,0,[[-.014,r*.9,.74],[0,r],[.013,r*.93,1.19]],gilt,brass,12);
    }
    turned(0,.535,0,[[0,.047],[.076,.038],[.135,.031],[.207,.016]],gilt,brass,12);
    at(0,.682,.048,[0,0,-.048],() => {
      for (const s of [-1,1]) {
        const beam = [[.016,.007],[.096,.031],[.195,.017],[.323,-.007],[.405,.008],[.446,.034]];
        curve(brass,beam.map(([x,y])=>[x*s,y,0]),t=>.037-.024*t,gilt,16,9);
        curve(enamel,beam.slice(0,5).map(([x,y],i)=>[x*s,y,.035-i*.0055]),.006,peacock,14,5);
        ring(brass,s*.427,-.005,0,.031,.031,.009,glint,14);
        bead(brass,.448*s,.039,0,.022,.022,.022,gilt,8,4);
        ring(brass,s*.115,-.015,0,.038,.037,.0075,copper,14);
      }
      lozenge(0,.095,.013,.03,.077,.018,gilt);
      lozenge(0,.095,.032,.015,.044,.012,0x41ebcc,gem);
      at(0,0,-.026,[PI/2,0,0],() => {
        lathe(brass,[[0,.071,.75],[.069,.079],[.085,.065,1.16],[.089,.05,.76]],gilt,18);
        lathe(enamel,[[.089,.05],[.095,.047]],ink,16);
      });
      bead(gem,0,0,.069,.039,.039,.027,0x48e3c8);
    });
    for (const s of [-1,1]) {
      at(s*.427,.334-s*.02,.048,[],() => {
        // Spun pans with a rolled lip, suspension ferrules and three fine cables.
        lathe(brass,[[0,.054,.46],[.008,.09,.72],[.034,.143],[.066,.174],[.075,.176,1.24],
          [.081,.169,1.27],[.057,.148,.85],[.031,.105,.65],[.022,.06,.61]],gilt,24);
        turned(0,0,0,[[.049,.157],[.056,.167],[.064,.172]],peacock,enamel,24);
        turned(0,0,0,[[-.012,.045],[0,.062],[.014,.06]],copper,brass,12);
        for(let i=0;i<3;i++) {
          const a=i*TAU/3+.45;
          const anchor = v(.166*sin(a),.075,.166*cos(a));
          const top = v(0,.312,0);
          const onCable = t => anchor.clone().lerp(top,t);
          pipe(brass,[anchor,top],.0069,glint,6);
          for(const t of [.02,.22,.78]) {
            const p = onCable(t);
            bead(brass,p.x,p.y,p.z,.011,.012,.011,gilt,6,3);
          }
        }
        ring(iron,0,.321,0,.016,.027,.006,copper,10,5);
        if(s<0) {
          harvest(1,-.059,.096,.002,.069,true,[.17,.14,.46]);
          harvest(1,.064,.099,-.035,.059,false,[-.12,.36,-.26]);
        } else {
          for(const [x,r] of [[.034,.059],[-.065,.034]]) {
            at(x,.038,-.008,[],() => {
              lathe(iron,[[0,r],[.012,r*1.06],[r*1.18,r*.85],[r*1.33,r*.55]],ink,10);
              turned(0,r*1.1,0,[[0,r*.95],[.014,r*.90],[.021,r*.53],[.04,r*.41],[.046,r*.65],[.06,r*.61]],gilt,brass,10);
            });
          }
        }
      });
    }
  }
  at(.112,1.087,-.234,[],balance);

  // Two heavy grape bunches hang from the left-hand end of the eave.
  function bunch(x,y,z,k,blue) {
    at(x,y,z,[0,blue?1.13:.34,blue?.14:-.17],() => {
      const rows = [[0,6,.096],[-.078,7,.109],[-.154,5,.078],[-.229,4,.056],[-.30,2,.037],[-.363,1,0]];
      for(let j=0;j<rows.length;j++) {
        const [height,n,r]=rows[j];
        for(let i=0;i<n;i++) {
          const a = TAU*(i+j*.51)/n;
          const skin = blue ? mix(0x383ea2,0x7866d2,rnd()) : mix(0x6c31ac,0xb451c8,rnd());
          const s=rand(.047,.057);
          bead(bloom,r*sin(a),height+rand(-.012,.012),r*cos(a),s,s*1.104,s,dim(skin,.83+.22*(1-j/5)),9,5);
        }
      }
      curve(timber,[[0,-.135,0],[0,.035,0],[-.046,.121,0],[.006,.21,0]],t=>.022-t*.009,0x789139,8);
      for (let i=0;i<6;i++) sprig(0,.07,0,[i*.077,TAU*i/6,-rand(.3,.66)],rand(.158,.234),rand(.051,.085),
        pick([0x97cd32,0x51a33d,0x3ca146,0x6bb531]),.26,true);
    },[k,k,k]);
  }
  at(.105,0,0,[],() => {
    bunch(-.959,1.992,.026,.776,true);
    bunch(-.744,1.928,.157,1.01,false);
    curve(thread,[[-.982,2.095,.044],[-.93,2.151,.045],[-.825,2.244,.147],[-.779,2.185,.154],[-.755,2.045,.16]],.012,0xd6ac55,13);
    curve(brass,[[-.82,2.261,.151],[-.84,2.207,.15],[-.808,2.189,.15],[-.779,2.232,.15],[-.779,2.566,.15]],.011,copper,13);
    curve(leaf,[[-.772,2.056,.162],[-.657,2.096,.154],[-.553,2.078,.151],[-.517,2.002,.144],
      [-.563,1.971,.143],[-.597,2.005,.143],[-.575,2.031,.143]],t=>.009-.005*t,0x9bbe34,20);
    sprig(-.798,2.106,.131,[.42,.23,.44],.19,.061,0x9aba32,.28);
  });

  // Four pegged posts, two arched end rails and the valance rods.
  const lift = .183;
  at(0,lift,0,[],roof);
  function roof() {
  for(const s of [-1,1]) {
    const x=1.213*s;
    for(const f of [-1,1]) {
      const z=.432*f, top=f>0?2.416:2.684;
      block(x,(top+.822-lift)*.5,z,.113,top-.822+lift,.116,oak,.016);
      block(x,.956-lift,z,.143,.23,.145,cherry,.017);
      for(const y of [.856-lift,1.075-lift,top-.248,top-.119]) {
        block(x,y,z,.153,.045,.157,y===top-.248?ink:gilt,.008,y===top-.248?iron:brass);
      }
      block(x,top-.054,z,.174,.111,.172,cherry,.011);
      block(x,top-.127,z,.177,.039,.175,pine,.009);
      block(x,top-.434,z,.136,.104,.137,peacock,.009,enamel);
      for(const sign of [-1,1]) block(x,top-.434+sign*.047,z,.147,.019,.148,gilt,.0045,brass);
      for (const dir of [f*PI/2-PI/2,s*PI/2]) {
        at(x,0,z,[0,dir,0],() => {
          lozenge(0,.971-lift,.075,.044,.067,.012,gilt);
          lozenge(0,.971-lift,.087,.026,.046,.009,jade,gem);
          lozenge(0,top-.434,.069,.026,.033,.008,gilt);
          for(const y of [top-.056,top-.248]) rivet(0,y,.086,.017);
        });
      }
      diagonal([x,top-.352,z],[s*.922,top-.029,z],.071,.085,cherry);
    }
    at(x,0,0,[0,s*PI/2,0],() => {
      diagonal([.433*s,2.296,.001],[.181*s,2.543,.001],.072,.078,oak);
      diagonal([-.428*s,2.044,.002],[-.177*s,2.364,.002],.072,.078,oak);
      diagonal([-.43*s,2.324,0],[.43*s,2.616,0],.078,.114,cherry);
      curve(brass,[[-.43*s,2.22,.053],[-.327*s,2.313,.054],[-.165*s,2.372,.054],
        [.158*s,2.46,.054],[.318*s,2.55,.054],[.43*s,2.622,.054]],.014,gilt,16);
    });
    for(const [z,y] of [[.432,2.364],[-.432,2.626]]) {
      if(s===1) block(0,y,z,2.88,.111,.125,oak,.018);
      block(1.377*s,y,z,.053,.134,.146,copper,.007,brass);
    }
  }
  block(0,2.392,.154,2.42,.09,.079,cherry,.01);
  for (const [y,z] of [[2.391,.745],[2.842,-.688]]) {
    pipe(timber,[[-1.512,y,z],[1.512,y,z]],.043,cherry,12);
    for(const s of [-1,1]) {
      at(1.443*s,y,z,[0,0,-s*PI/2],() => {
        lathe(brass,[[0,.049],[.036,.062],[.054,.058],[.075,.036],[.092,.043],[.111,.043]],gilt,12);
        bead(enamel,0,.13,0,.054,.066,.054,jade,10,5);
        turned(0,.161,0,[[0,.053],[.028,.04],[.058,.01]],gilt,brass,10);
      });
    }
  }

  // The fabric is cut as seven gores, each billowing independently between
  // its sewn seams. At the eaves it rolls around the rods into rounded tabs.
  const width = 2.928, span = width / 7;
  function canopy(i,u,t) {
    const edge = (i+u)*2/7-1;
    const x = edge*width/2*(1-.019*sin(PI*t));
    const sag = .164*sin(PI*t);
    const swell = .042*sin(PI*u)*(.09+.91*sin(PI*t));
    const y = 2.924-.472*t-sag+swell+.036*edge*edge;
    return v(x,y,lerp(-.688,.745,t));
  }
  const colorAt = (i,u,t) => {
    const k = .48 + .48*sin(PI*u)**.52 + .08*sin(PI*t*2.32+.31*i) + .045*cos(4*PI*u+.49);
    return dim(i%2 ? cream : red,k);
  };
  const tab = (i,u,t,side) => {
    const p = canopy(i,u,side>0?1:0);
    const f = sqrt(max(0,4*u*(1-u)));
    const len = (.065+.158*f)*(side>0?1:.81);
    const y = p.y-.067-t*len;
    return v(p.x+.007*sin(PI*2*u)*t,y,p.z+side*(.067+.016*sin(PI*u)*t+.012*sin(PI*t)-.013*t*t));
  };
  function petal(i,side,x,y,w,h,tilt) {
    patch(thread,2,5,(u,t) => {
      const d=(u*2-1)*w*(.027+sin(PI*t)**.86);
      const p=tab(i,x+d+tilt*t,y-h*t,side);
      p.z+=side*.003;
      return [p,u===.5 ? glint : 0xffcb65];
    },side<0);
  }
  for(let i=0;i<7;i++) {
    const panels=i%2 ? [[0,1,12]] : [[0,.064,1],[.064,.083,1],[.083,.917,10],[.917,.936,1],[.936,1,1]];
    panels.forEach(([lo,hi,n],k) => {
      patch(cloth,n,16,(t,d) => {
        const u=lerp(lo,hi,t);
        return [canopy(i,u,d),k%2?0xff915d:colorAt(i,u,d)];
      },true);
    });
    for(const s of [-1,1]) {
      const end = s>0?1:0;
      patch(cloth,16,4,(u,t) => {
        const p = canopy(i,u,end);
        p.y -= .067*(1-cos(t*PI/2));
        p.z += s*.067*sin(t*PI/2);
        return [p,dim(colorAt(i,u,end),1-.09*t)];
      },s>0);
      patch(cloth,16,6,(u,t) => [tab(i,u,t,s),dim(colorAt(i,u,end),.84+.18*t+.041*sin(PI*u*5))],s>0);
      // Heavy binding on the cut edge and a finer row of satin stitches.
      pipe(thread,path(18,u=>tab(i,u,1,s)),.0096,0xf8b549,6,false,false);
      patch(thread,20,1,(u,t)=>{
        const p=tab(i,u,.864+.045*t,s);
        p.z+=s*.0019;
        return [p,i%2?0xe59645:0xffcf70];
      },s>0);
      if(!(i%2)) {
        petal(i,s,.5,.616,.034,.354,0);
        for(const sign of [-1,1]) petal(i,s,.5+.037*sign,.604,.028,.221,.098*sign);
      }
    }
    if(i!==0) pipe(thread,path(16,t=>canopy(i,0,t)),.0045,0xf8c986,5,false,false);
  }
  for (const s of [-1,1]) {
    const skirt=(t,u) => {
      const p=canopy(s<0?0:6,s<0?0:1,t);
      p.y -= u*(.122+.119*sin(PI*t)**.79+.05*sin(PI*t*3)**2);
      p.x+=s*.026*u*sin(PI*t);
      p.z+=u*.02*(t-.5);
      return p;
    };
    patch(cloth,30,4,(t,u)=>[skirt(t,u),mix(0xc4293e,0x9d223c,.62*u+.15*sin(t*TAU*3))],s<0);
    pipe(thread,path(30,t=>skirt(t,1)),.01,gilt,6,false,false);
    pipe(thread,path(18,t=>skirt(t,0)),.009,glint,6,false,false);
    for(const side of [-1,1]) {
      const end=side>0?1:0;
      const c=skirt(end,0);
      const arc=path(8,t=>v(c.x,c.y-.067*(1-cos(t*PI/2)),c.z+side*.067*sin(t*PI/2)));
      const pts = [...arc,tab(s<0?0:6,s<0?0:1,1,side),skirt(end,1)];
      cap(cloth,pts,0xb42538,s!==side);
      pipe(thread,arc,.008,gilt,5,false,false);
    }
    patch(thread,30,1,(t,u)=>{
      const p=skirt(t,.804+u*.065);
      p.x+=s*.002;
      return [p,0xf69249];
    },s<0);
    // Knotted teal tassels mark the four corners of the cloth.
    for (const [y,z] of [[2.391,.745],[2.842,-.688]]) {
      at(s*1.547,y,z,[],() => {
        ring(brass,0,-.071,0,.023,.038,.0065,gilt,12,5);
        bead(thread,0,-.122,0,.032,.032,.032,0x1ca09b,9,4);
        lathe(thread,[[-.263,.054,.66],[-.237,.052],[-.17,.036],[-.147,.024]],0x28b6a0,16,
          (a,h,r)=>v(sin(a)*r*(1+.12*cos(8*a)),h+.003*sin(3*a),cos(a)*r*(1+.12*cos(8*a))));
        turned(0,-.159,0,[[-.022,.041],[-.011,.04],[.012,.028],[.018,.025]],gilt,brass,12);
      });
    }
  }

  }

  function finalize() {
    for (const b of batches) {
      if (!b.ids.length) continue;
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(b.c, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(b.uv, 2));
      g.setIndex(b.ids);
      g.computeVertexNormals();
      const normals = g.getAttribute('normal');
      for (const [a, d] of b.seams) {
        const norm = v(0, 0, 0).fromBufferAttribute(normals, a).add(v(0, 0, 0).fromBufferAttribute(normals, d)).normalize();
        normals.setXYZ(a, norm.x, norm.y, norm.z);
        normals.setXYZ(d, norm.x, norm.y, norm.z);
      }
      const mesh = new THREE.Mesh(g, b.material);
      mesh.name = b.material.name;
      root.add(mesh);
    }
    return root;
  }
  return finalize();
}
