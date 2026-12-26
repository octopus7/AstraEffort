import * as THREE from 'three';

// The glow-wright's lantern. Dimensions in the workshop are millimetres.
export const view = [0.19, 0.18, 1];

const { PI, sin, cos, sqrt, abs, pow } = Math;
const tau = 2 * PI;
const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const X = v(1), Y = v(0, 1), Z = v(0, 0, 1);
const rgb = color => new THREE.Color(color);
const mix = (a, b, t) => a.clone().lerp(b, t);
const fade = (a, t) => a.clone().multiplyScalar(t);
const radial = a => v(sin(a), 0, cos(a));
const polar = (a, y, r) => radial(a).multiplyScalar(r).addScaledVector(Y, y);
const curve = points => {
  const path = new THREE.CatmullRomCurve3(points);
  return t => path.getPointAt(t);
};
const axes = (up, face = Z) => {
  const y = up.clone().normalize();
  const x = y.clone().cross(face).normalize();
  return [x, y, x.clone().cross(y).normalize()];
};
const thru = (c, basis, x, y, z) => c.clone().addScaledVector(basis[0], x)
  .addScaledVector(basis[1], y).addScaledVector(basis[2], z);
const glassR = y => 137 * sqrt(1 - ((y + 10) / 152) ** 2);

export function createProp() {
  const group = new THREE.Group();
  group.name = 'Firefly lantern • A pocket of midsummer';
  const batches = [];
  function finish(name, metalness, roughness, settings = {}, order = 0) {
    const material = new THREE.MeshStandardMaterial({
      name, metalness, roughness, vertexColors: true, ...settings
    });
    const batch = {material, order, points: [], colors: [], uv: [], index: [], seams: []};
    batches.push(batch);
    return batch;
  }
  const gold = finish('Sun-worn brass • gilt edges', .65, .31);
  const metal = finish('Oil-rubbed bronze • castings', .52, .41);
  const enamel = finish('Kingfisher enamel • folded leaf plates', .28, .31, {side: THREE.DoubleSide});
  const hide = finish('Braided chestnut leather', .06, .66);
  const gem = finish('Cut chrysoprase • green dew', .24, .2, {
    flatShading: true, emissive: 0x00684e, emissiveIntensity: .44
  });
  const inside = finish('Petrol-tinted glass • inner bowl', .04, .55, {
    side: THREE.BackSide, transparent: true, depthWrite: false, emissive: 0x051222
  }, 1);
  const glass = finish('Blown glass • sea-green rim', .11, .18, {
    transparent: true, depthWrite: false
  }, 5);
  const glint = finish('Glass • drawn glints', .15, .21, {
    transparent: true, side: THREE.DoubleSide, depthWrite: false, emissive: 0x46998d
  }, 6);
  const light = finish('Fireflies • molten honey', .06, .33, {
    emissive: 0xff9d0f, emissiveIntensity: 1.32
  });
  const sparks = finish('Fireflies • stardust', .05, .4, {
    emissive: 0xffdb54, emissiveIntensity: 1.75
  });
  const wing = finish('Fireflies • opal wings', .15, .31, {
    emissive: 0xffbd47, emissiveIntensity: .56, side: THREE.DoubleSide,
    transparent: true, depthWrite: false
  }, 2);
  const glow = finish('Fireflies • amber radiance', 0, 1, {
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    emissive: 0xff6e05, emissiveIntensity: 1.36
  }, 3);

  const honey = rgb(0xe6a14a), edge = rgb(0xffdf86), ochre = rgb(0xbc6a2c);
  const bark = rgb(0x60322a), dark = rgb(0x30232a), copper = rgb(0xa96136);
  const ocean = rgb(0x092a39), teal = rgb(0x05605e), leaf = rgb(0x0a9991);
  const lime = rgb(0x7ddbac), sea = rgb(0x3fffc3), white = rgb(0xfff9c5);

  // Patch grids are packed per finish. Preserve the UV cut while joining its normals.
  function patch(b, cols, rows, sample, wrap = false, reverse = false) {
    const start = b.points.length / 3;
    for (let j = 0; j <= rows; ++j) {
      for (let i = 0; i <= cols; ++i) {
        const u = i / cols, t = j / rows;
        const [p, c, alpha = 1] = sample(u, t, i, j);
        b.points.push(p.x * .001, p.y * .001, p.z * .001);
        b.colors.push(c.r, c.g, c.b);
        if (b.material.transparent) b.colors.push(alpha);
        b.uv.push(u, t);
        if (i === cols || j === rows) continue;
        const a = start + j * (cols + 1) + i, k = a + cols + 1;
        if (reverse) b.index.push(a, k, a + 1, a + 1, k, k + 1);
        else b.index.push(a, a + 1, k, a + 1, k + 1, k);
      }
      if (wrap) b.seams.push([start + j * (cols + 1), start + j * (cols + 1) + cols]);
    }
  }
  function lathe(b, profile, segments = 64) {
    patch(b, segments, profile.length - 1, (u, t, i, j) => {
      const [r, y, tint, flute = 0] = profile[j], a = tau * u;
      return [polar(a, y, r + flute * cos(8*a)),
        fade(tint, .96 + .055 * cos(5*a + t) + .04 * sin(13*a - 4*t))];
    }, true);
  }
  function ball(b, center, radii, c, frame = [X, Y, Z], sides = 12, rings = 8, opacity = 1) {
    patch(b, sides, rings, (u, t) => {
      const a = tau * u, l = (t - .5) * (PI - .0001);
      const p = thru(center, frame, radii[0]*cos(l)*sin(a), radii[1]*sin(l), radii[2]*cos(l)*cos(a));
      return [p, typeof c === 'function' ? c(u, t) : fade(c, .81 + .29*t), opacity];
    }, true);
  }
  function sweep(b, path, width, c, steps = 20, sides = 8, face = Z, squash = 1) {
    const samples = Array.from({length: steps + 1}, (_, j) => path(j / steps));
    let old;
    const frames = samples.map((p, j) => {
      const d = samples[Math.min(steps, j+1)].clone().sub(samples[Math.max(0, j-1)]).normalize();
      const reference = typeof face === 'function' ? face(p, j/steps) : face;
      const s = d.clone().cross(reference);
      if (s.lengthSq() < .00001) s.crossVectors(d, old || X);
      s.normalize();
      if (old && s.dot(old) < 0) s.negate();
      old = s;
      return [s, d.clone().cross(s).normalize()];
    });
    patch(b, sides, steps, (u, t, i, j) => {
      const r = typeof width === 'function' ? width(t) : width;
      const [s, n] = frames[j], a = tau * u;
      return [samples[j].clone().addScaledVector(s, r*cos(a)).addScaledVector(n, squash*r*sin(a)),
        typeof c === 'function' ? c(t, u) : fade(c, .93 - .12*sin(a))];
    }, true);
  }
  function collar(path, a, b, r, face = Z) {
    sweep(gold, t => path(a + (b-a)*t),
      t => r * (.62 + .38*pow(sin(PI*t), .25)),
      t => mix(ochre, edge, sin(PI*t)), 6, 12, face);
  }

  // Silvered back and clear front of a continuous hand-blown vessel.
  for (const b of [inside, glass]) {
    patch(b, 72, 22, (u, t) => {
      const a = tau*u, y = -100 + t*200;
      const p = polar(a, y, glassR(y));
      const lip = pow(abs(2*t-1), 2.8);
      const warm = pow(sin(PI*t), 2);
      return b === inside
        ? [p, mix(rgb(0x096568), rgb(0x132636), warm), .79 - .05*warm]
        : [p, mix(rgb(0x488f8c), rgb(0x27c3bd), lip), .059 + .29*lip];
    }, true);
  }

  // Hammered foot, rolled bezel and inner reflector.
  lathe(metal, [
    [.02,-155,dark],[24,-155,bark],[40,-150,copper],[55,-143,bark],
    [72,-137,teal],[94,-127,ocean],[111,-114,teal],[116,-110,bark],
    [118,-106,ochre],[119,-98,bark],[116,-94,copper],[109,-93,honey],
    [106,-97,dark],[100,-103,bark],[66,-116,copper],[.02,-117,ochre]
  ]);
  lathe(gold, [
    [114,-111,ochre],[120,-109,honey],[122,-107,edge],[122,-104,honey],
    [120,-103,bark],[120,-99,ochre],[123,-97,honey],[123,-94,edge],
    [121,-92,honey],[108,-92,ochre],[106,-96,bark]
  ]);
  lathe(gold, [
    [102,-103,bark],[101,-100,ochre],[99,-100,edge],[98,-103,honey],
    [93,-104,bark],[90,-104,honey],[89,-105,edge],[88,-108,copper]
  ]);
  lathe(gold, [
    [18,-162,bark],[27,-161,ochre],[30,-158,edge],[30,-155,honey],
    [27,-153,bark],[40,-150,honey],[42,-148,edge],[39,-146,ochre]
  ], 48);
  // Vented roof with a flared skirt, a ridged rain cap and an acorn knop.
  lathe(metal, [
    [.02,104,ochre],[74,104,copper],[96,92,bark],[111,90,ochre],
    [117,93,bark],[118,104,copper],[115,108,ocean],[94,116,teal],
    [77,130,ocean],[57,140,teal],[32,147,ocean],[31,153,bark],
    [25,156,dark],[25,170,dark],[22,175,copper],[.02,175,bark]
  ]);
  lathe(gold, [
    [96,96,bark],[101,90,ochre],[117,89,honey],[120,91,edge],[120,94,honey],
    [118,96,ochre],[118,100,bark],[121,101,honey],[123,104,edge],[121,106,honey],[112,109,ochre]
  ]);
  lathe(gold, [
    [28,146,ochre],[41,147,honey],[43,150,edge],[41,153,honey],
    [35,154,copper],[34,156,edge],[29,158,honey],[24,157,bark]
  ], 48);
  for (let i = 0; i < 12; i++) {
    const a = (i+.5)*tau/12;
    sweep(metal, t => polar(a, 155+17*t, 28), 3.2, copper, 2, 6, radial(a));
  }
  lathe(gold, [
    [24,169,bark],[34,167,ochre],[38,169,honey],[37,172,edge],
    [31,174,honey],[29,175,ochre]
  ], 48);
  lathe(enamel, [
    [34,173,ocean],[31,177,teal,1.4],[20,181,leaf,1.6],[12,186,teal,1.2],[.02,187,ocean]
  ], 48);
  lathe(gold, [[8,184,bark],[13,185,edge],[12,188,honey],[7,190,ochre],[.02,190,honey]], 32);
  ball(gem, v(0,193,0), [7.5,9,7.5], sea, undefined, 8, 5);

  // Each cloisonné sepal is folded along its midrib and rolled at its perimeter.
  function sepal(a, top, long, shade) {
    const profile = top
      ? [[30,151],[53,147],[77,135],[96,122],[116,113],[126,106],
        [126,97],[long ? 119 : 122,long ? 72 : 85]]
      : [[28,-151],[54,-146],[77,-138],[101,-126],[118,-112],[125,-99],
        [129,-82],[long ? 136 : 130,long ? -54 : -76]];
    const path = curve(profile.map(([r,h]) => v(r,h)));
    const sgn = top ? 1 : -1;
    function point(x, t, lift = 0) {
      const q = path(t);
      const wave = pow(Math.max(0,sin(PI*t)), .69);
      const width = (.35 + (long ? .029 : 0)) * wave + .003;
      const ridge = 1 - abs(x);
      const thick = wave * (2 + 5*ridge**2 + 1.5*x*x) + lift;
      const bend = 1.41 * Math.min(1, t*1.28);
      return polar(a + x*width, q.y + sgn*thick*cos(bend), q.x + thick*sin(bend));
    }
    patch(enamel, 10, 14, (u,t) => {
      const x = u*2-1, l = sin(PI*t);
      const color = mix(ocean, shade, .14 + .77*pow(l,.6));
      color.lerp(lime, pow(t, 4)*.56);
      return [point(x,t), fade(color, .67 + .36*(1-abs(x)) + .23*sin(PI*x) + .15*cos(8*x+2*t))];
    }, false, top);
    for (const d of [-1,1]) {
      sweep(gold, t => point(d,t), t => 1.15+.55*sin(PI*t),
        t => mix(ochre, edge, .36+.58*t), 16, 6, radial(a));
    }
    sweep(gold, t => point(0,t,.3), t => 2.25-1.92*t, honey, 16, 6, radial(a));
    for (const d of [-1,1]) {
      sweep(enamel, t => point(d*.71*t, .28+.37*t, .6), t => 1.15-1.02*t,
        lime, 7, 5, radial(a));
    }
  }
  for (let i = 0; i < 8; ++i) {
    const a = i*tau/8, long = i%2 === 0;
    sepal(a, true, long, long ? leaf : teal);
    sepal(a, false, long, long ? leaf : teal);
  }

  // Pear-cut stones seated in raised oval bezels.
  function dew(p, basis, w, h, depth) {
    for (const [b, rings] of [
      [metal,[[1,-.55,bark],[1.14,-.19,copper],[1.11,.1,bark],[1,.16,ochre]]],
      [gold,[[1.1,.04,ochre],[1.07,.26,honey],[.94,.39,edge],[.77,.31,ochre],[.75,.18,bark]]],
      [gem,[[.82,.2,ocean],[.79,.45,teal],[.53,.85,sea],[.0001,1,lime]]]
    ]) {
      patch(b, 12, rings.length-1, (u,t,i,j) => {
        const [s,z,c] = rings[j], a = tau*u, shape = 1 - .29*cos(a);
        const tint = b === gem ? 1-.39*cos(a)+.25*sin(3*a) : 1-.23*cos(a)+.18*sin(3*a);
        return [thru(p,basis,s*w*sin(a)*shape, s*h*cos(a), depth*z),fade(c,tint)];
      }, true, true);
    }
    ball(gem,thru(p,basis,-.25*w,.35*h,.895*depth),[w*.089,h*.136,.58],rgb(0xcbffec),basis,8,5);
  }
  for (const a of [0,PI]) {
    dew(polar(a,-97,132), axes(v(0,1,0), radial(a)), 17,25,13);
    dew(polar(a,105,131), axes(v(0,-1,0), radial(a)), 12,17,10);
  }
  lathe(gem, [
    [.01,-188,sea],[12,-177,leaf,1],[16,-169,teal,.9],[14,-160,ocean],[8,-157,teal]
  ], 12);
  lathe(gold, [[7,-164,ochre],[19,-164,honey],[20,-162,edge],[20,-160,honey],[16,-158,ochre]], 32);

  // Four bowed rails form two side windows. The curled shoots are cast into them.
  function shoot(points, width, bright = false) {
    const path = curve(points);
    const outward = p => v(p.x,0,p.z).normalize();
    const at = (t,x,lift=0) => {
      const p = path(t);
      const d = path(Math.min(1,t+.002)).sub(path(Math.max(0,t-.002))).normalize();
      const across = d.clone().cross(outward(p)).normalize();
      const n = across.clone().cross(d);
      const wave = pow(sin(PI*t),.73);
      return p.addScaledVector(across, x*(width*wave+.07))
        .addScaledVector(n, lift + wave*width*(.30-.23*abs(x)+.1*x*x));
    };
    patch(enamel, 6, 10, (u,t) => {
      const x = 2*u-1;
      const c = mix(teal,bright ? lime : leaf, pow(t,.69));
      return [at(t,x), fade(c, .85+.22*sin(4*x)-.16*abs(x))];
    });
    for (const d of [-1,1]) sweep(gold, t => at(t,d), 1.03, honey, 10, 5, outward);
    sweep(gold, t => at(t,0,.23), t => 1.35-1.19*t, edge, 9, 5, outward);
  }
  for (const base of [0,PI]) {
    for (const s of [-1,1]) {
      const pt = (a,y,r) => polar(base+s*a,y,r);
      const outside = p => v(p.x,0,p.z).normalize();
      const vine = curve([
        pt(.79,-108,119),pt(.87,-82,134),pt(1.02,-46,146),pt(1.11,-7,151),
        pt(1.07,38,144),pt(.93,73,131),pt(.78,103,123)
      ]);
      const taper = t => Math.min(1,.1+sin(PI*t)*9);
      sweep(metal, vine, t => (6.7+2.3*cos(tau*t))*taper(t), t => mix(copper,ochre,sin(PI*t)), 32, 10, outside);
      sweep(gold, t => {
        const p = vine(t);
        return p.addScaledVector(outside(p), (6 + 2*cos(tau*t))*taper(t));
      }, t => (2.7-.9*sin(PI*t))*taper(t), edge, 32, 6, outside);
      for (const u of [.054,.938]) {
        collar(vine,u-.025,u+.025,11.45,outside);
      }
      const lower = curve([pt(.86,-83,136),pt(.9,-61,142),pt(.79,-39,145),
        pt(.61,-32,145),pt(.5,-42,142),pt(.53,-55,138),pt(.62,-55,138),pt(.62,-48,140)]);
      const upper = curve([pt(.92,73,131),pt(.89,58,136),pt(.74,44,139),pt(.60,48,134),
        pt(.57,59,129),pt(.64,66,128),pt(.69,59,130)]);
      for (const branch of [lower,upper]) {
        sweep(gold, branch, t => 4.5-3*t, t => mix(ochre,edge,.37+.5*t), 23, 8, outside);
        ball(gold, branch(1),[3.3,3.3,3.3],honey,undefined,8,5);
      }
      shoot([pt(.8,-40,145),pt(.79,-19,150),pt(.72,-3,148),pt(.57,10,144)], 11, true);
      shoot([pt(.9,58,136),pt(.9,38,146),pt(.84,20,148)], 9.6);
      shoot([pt(.87,-81,137),pt(.65,-74,137),pt(.46,-78,134),pt(.32,-71,131)], 9.5);
      const sideArc = curve([pt(1.03,-42,146),pt(1.24,-21,152),
        pt(PI/2,-3,153),pt(1.25,18,149),pt(1.056,44,142)]);
      sweep(gold, sideArc, t => 3.4-.95*sin(PI*t), honey, 20, 7, outside);
    }
  }
  for (const a of [PI/2,-PI/2]) {
    dew(polar(a,-3,153),axes(Y,radial(a)),12,22,10);
  }

  // Pivoting handle and the stitched, spiral-bound palm grip.
  const bail = curve([v(-104,117),v(-116,154),v(-104,196),v(-78,232),v(-45,258),
    v(0,268),v(45,258),v(78,232),v(104,196),v(116,154),v(104,117)]);
  sweep(metal,bail,8,bark,54,10);
  for (const d of [-1,1]) {
    sweep(gold,t => bail(t).addScaledVector(Z,d*6.3),3.35,honey,54,7);
    const a = d*PI/2;
    const axle = v(d*106,119,0);
    ball(metal,axle,[18,18,14],copper,undefined,20,10);
    for (const z of [-1,1]) {
      ball(gold,axle.clone().addScaledVector(Z,11*z),[14,14,5],honey,undefined,16,7);
      ball(metal,axle.clone().addScaledVector(Z,14*z),[10,10,4],bark,undefined,16,7);
      ball(gem,axle.clone().addScaledVector(Z,16*z),[7,7,5],sea,undefined,10,6);
      const scroll = curve([v(d*114,141,z*4),v(d*105,163,z*4),
        v(d*86,169,z*4),v(d*78,158,z*4),v(d*85,151,z*4),v(d*90,156,z*4)]);
      sweep(gold,scroll,t => 3.6-2.1*t,honey,16,7);
      ball(gold,scroll(1),[2.9,2.9,2.9],edge,undefined,8,5);
    }
    shoot([polar(a,139,112),polar(a,156,125),polar(a,175,131),polar(a,193,127)],10,true);
  }
  sweep(hide,t => bail(.357+.286*t),t => 11.9+.7*sin(PI*t),
    (t,u) => mix(bark,rgb(0xb96033),.46+.25*cos(2*tau*u+.4*t)+.1*sin(29*t-7*u)),36,12);
  sweep(hide,t => {
    const a = .36+.28*t, p = bail(a);
    const dir = bail(a+.001).sub(bail(a-.001)).normalize();
    return p.addScaledVector(Z,11.7*cos(11*tau*t))
      .addScaledVector(dir.cross(Z),11.7*sin(11*tau*t));
  },2.0,copper,170,6);
  for (const a of [.35,.65]) {
    collar(bail,a-.019,a+.019,15);
    const k = a < .5 ? a-.028 : a+.028;
    collar(bail,k-.007,k+.007,11);
  }

  // A moving little constellation, caught mid-flight.
  function fly(center, scale, roll, yaw, pitch) {
    const rotation = new THREE.Euler(pitch,yaw,roll,'YXZ');
    const basis = [X,Y,Z].map(d => d.clone().applyEuler(rotation));
    const at = (x,y,z) => thru(center,basis,x*scale,y*scale,z*scale);
    const bead = (b, x,y,z, w,h,d, color, sides=12, rings=7) =>
      ball(b,at(x,y,z),[w*scale,h*scale,d*scale],color,basis,sides,rings);
    bead(light,0,-6,0,12.8,16,12.8, (u,t) => mix(edge,ochre,pow(t,1.6)), 20,12);
    bead(sparks,-4,-11,10,4,5.5,2,white);
    bead(gold,0,3,0,11.7,6.5,11.7,honey,16);
    bead(metal,0,8,0,9.6,9,9.6,bark,14);
    bead(metal,0,17,0,7.4,6.5,7.4,dark,14);
    for (const s of [-1,1]) {
      bead(light,4.2*s,17,5.7,1.7,2.5,1.7,honey,8,5);
      const feeler = curve([at(2*s,19,2),at(5*s,26,2),at(10*s,29,1)]);
      sweep(metal,feeler,.8*scale,bark,6,5);
      bead(gold,10*s,29,1,1.7,1.7,1.7,edge,8,5);
      for (let rear=0;rear<=1;rear++) {
        function wingPoint(x,t) {
          const w = (rear ? 6.5:10)*pow(sin(PI*t),.61)*(.6+.62*t);
          const span = rear ? 31 : 38;
          const height = rear ? 2 : 26;
          return at(s*(5+span*t-.52*x*w), 9+height*t+x*w+5*sin(PI*t),
            -4-(rear ? 15:7)*t-3*abs(x)*sin(PI*t));
        }
        patch(wing,6,9,(u,t) => [wingPoint(2*u-1,t),mix(honey,white,t),.62+.33*t]);
        for (const d of [-1,1]) sweep(light,t => wingPoint(d,t),.77*scale,edge,10,5);
        sweep(gold,t => wingPoint(0,t),t => (.88-.69*t)*scale,honey,7,5);
      }
    }
    for (let i=0;i<24;i++) {
      const t = i/23, r = (13+58*pow(t,1.45))*scale;
      const spin = basis.map(d => d.clone().applyAxisAngle(Y,i*.71));
      ball(glow,at(0,-6,0),[r,r*1.04,r],rgb(0x210700),spin,14,7,.006+.101*(1-t)**1.7);
    }
  }
  fly(v(-32,5,26),1,-.48,.33,.16);
  fly(v(27,-38,9),.72,.68,-.28,.2);
  fly(v(24,32,-46),.55,.22,.83,-.25);
  fly(v(-74,-50,-41),.43,-.85,2.86,.36);

  function star(p,r) {
    for (const [axis,scale] of [[Y,1.38],[X,.9]]) {
      const basis = axes(axis,Z);
      patch(sparks,6,4,(u,t) => {
        const radius = [.005,.12,.32,.12,.005][Math.round(t*4)]*r;
        return [thru(p,basis,radius*sin(tau*u),r*scale*(2*t-1),radius*cos(tau*u)),white];
      },true);
    }
  }
  for (const [x,y,z,r] of [[-70,46,27,5.8],[68,65,50,4],[-3,-12,54,6.4],
    [-20,-59,17,4.3],[49,2,-9,5],[-21,26,-68,6.4],[57,-59,-27,3.9]]) {
    star(v(x,y,z),r);
  }
  for (let i=0;i<32;i++) {
    const a = i*2.39996;
    const p = polar(a,66*sin(3.7*a)+6,54+32*cos(1.72*a));
    const r = .74+.86*(.5+.5*sin(7*a));
    ball(light,p,[r,r,r],edge,undefined,6,4);
  }

  // Streaks follow the bowl, including the reverse side.
  for (const back of [0,PI]) {
    for (const [a,y,span,w] of [[-.66,5,47,.024],[-.55,28,13,.012],[.81,-34,29,.012],
      [1.35,20,42,.016],[-1.38,-35,65,.012]]) {
      patch(glint,2,10,(u,t) => {
        const h = y+span*t;
        return [polar(back+a+.046*t+(2*u-1)*w*pow(sin(PI*t),.64), h, glassR(h)+.48),
          rgb(0xc2fef1),.52*pow(sin(PI*t),.47)];
      });
    }
  }
  for (const b of batches) {
    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute(b.points,3));
    geom.setAttribute('color', new THREE.Float32BufferAttribute(b.colors,b.material.transparent ? 4 : 3));
    geom.setAttribute('uv', new THREE.Float32BufferAttribute(b.uv,2));
    geom.setIndex(b.index);
    geom.computeVertexNormals();
    const normals = geom.attributes.normal;
    for (const [a,k] of b.seams) {
      const n = v().fromBufferAttribute(normals,a).add(v().fromBufferAttribute(normals,k)).normalize();
      normals.setXYZ(a,n.x,n.y,n.z);
      normals.setXYZ(k,n.x,n.y,n.z);
    }
    const mesh = new THREE.Mesh(geom,b.material);
    mesh.name = b.material.name;
    mesh.renderOrder = b.order;
    group.add(mesh);
  }
  return group;
}
