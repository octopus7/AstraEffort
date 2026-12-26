import * as THREE from 'three';

// Cinderheart, the libation cup. Dimensions throughout the workshop are cm.
export const view = [0.23, 0.375, 1];

const pi = Math.PI, tau = 2 * pi;
const { sin, cos, abs, pow, sqrt } = Math;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const radial = (a, r, h) => V(r * sin(a), h, r * cos(a));
const asPoint = p => p.isVector3 ? p : V(...p);
const paint = c => c.isColor ? c.clone() : new THREE.Color(c);
const mix = (x, y, t) => x + t * (y - x);
const sat = x => Math.min(1, Math.max(0, x));
const blend = (a, b, t) => paint(a).lerp(paint(b), sat(t));
const ramp = (cs, t) => {
  const f = (cs.length - 1) * sat(t), i = Math.min(Math.floor(f), cs.length - 2);
  return blend(cs[i], cs[i + 1], f - i);
};

const bronze = 0x76321b, recess = 0x431725, brass = 0xcd7627, gold = 0xf8b647;
const pale = 0xffdf87, glint = 0xffedb1, ink = 0x102335, lapis = 0x114467;
const blaze = [0x510d21, 0x8d071b, 0xc80c16, 0xed2506, 0xff6408, 0xffce53];
const scarlet = [0x400721, 0x73071d, 0xb2081d, 0xe3190b, 0xff6110];
const azure = [0x081729, 0x0c3248, 0x11647a, 0x1b8792, 0x37a9a1];
const gilt = [0x8f3d19, 0xcb7022, 0xf7ae36, 0xffd360, 0xffe891];

export function createProp() {
  const cup = new THREE.Group();
  cup.name = 'Cinderheart • phoenix chalice';
  cup.scale.setScalar(0.01);
  const batches = [];
  function finish(name, metalness, roughness, options = {}) {
    const material = new THREE.MeshStandardMaterial({
      name, vertexColors: true, metalness, roughness, ...options
    });
    const b = {material, p: [], uv: [], c: [], ix: [], seams: []};
    batches.push(b);
    return b;
  }
  const metal = finish('Burnished temple gold', .78, .29);
  const relief = finish('Flame cloisonné on chased gold', .53, .30);
  const blue = finish('Midnight peacock enamel', .32, .24);
  const gem = finish('Faceted blue tourmaline', .28, .14,
    {flatShading: true, emissive: 0x006767, emissiveIntensity: .18});
  const ruby = finish('Faceted garnet', .29, .15,
    {flatShading: true, emissive: 0x940812, emissiveIntensity: .33});
  const fire = finish('Scarlet solar elixir', .14, .34,
    {emissive: 0xc20006, emissiveIntensity: .7});
  const sparks = finish('Elixir, molten reflections', .24, .19,
    {emissive: 0xff4009, emissiveIntensity: .85});

  // Each grid is its own UV island. Collect by finish rather than one draw per blade.
  function skin(b, n, m, sample, reverse = false, seam = false) {
    const start = b.p.length / 3;
    for (let j = 0; j <= m; ++j) {
      for (let i = 0; i <= n; ++i) {
        const u = i/n, v = j/m;
        const [p, color] = sample(u, v, i, j);
        const c = color.isColor ? color : paint(color);
        b.p.push(p.x, p.y, p.z);
        b.c.push(c.r, c.g, c.b);
        b.uv.push(u, v);
        if (i && j) {
          const d = start + j * (n+1) + i, a = d - n - 2;
          if (reverse) b.ix.push(a, d-1, a+1, d-1, d, a+1);
          else b.ix.push(a, a+1, d-1, d-1, a+1, d);
        }
      }
      if (seam) b.seams.push([start + j*(n+1), start + j*(n+1) + n]);
    }
  }
  function turn(b, rows, n = 64, flute = 0) {
    skin(b, n, rows.length-1, (u, v, i, j) => {
      const [r, y, color, w = 0] = rows[j], a = tau*u;
      const patina = .967 + .031*cos(3*a + .32*y) + .02*sin(11*a - y);
      return [radial(a, r + w*cos(flute*a), y), paint(color).multiplyScalar(patina)];
    }, false, true);
  }
  function wireRing(r, y, w, h = w, n = 64, mat = metal) {
    const rows = [];
    for (let k=0; k<=8; ++k) {
      const a = (k/8 - .25) * tau;
      rows.push([r+w*cos(a), y+h*sin(a), ramp([bronze, gold, pale], .5+.49*sin(a+.62))]);
    }
    turn(mat, rows, n);
  }
  function pearl(pos, rx, ry, rz, col, b = metal, n = 10, m = 6) {
    skin(b, n, m, (u, v) => {
      const a = u*tau, f = (v-.5)*(pi-.004);
      return [V(rx*cos(f)*sin(a), ry*sin(f), rz*cos(f)*cos(a)).add(pos),
        paint(col).multiplyScalar(.66 + .36*v + .07*cos(a))];
    }, false, true);
  }
  function line(points, radius, color = gold, mat = metal, steps = 12, sides = 6) {
    const path = new THREE.CatmullRomCurve3(points.map(asPoint));
    const {normals, binormals} = path.computeFrenetFrames(steps, false);
    skin(mat, sides, steps, (u, v, i, j) => {
      const p = path.getPointAt(v), a = u*tau;
      const r = typeof radius === 'function' ? radius(v) : radius;
      return [p.addScaledVector(normals[j], r*cos(a)).addScaledVector(binormals[j], r*sin(a)),
        typeof color === 'function' ? color(v) : color];
    }, false, true);
  }

  // Feather cross section from turned-under edge to bevel, recessed enamel,
  // quill and back out. A gently bent centreline keeps the vane asymmetric.
  const vane = [
    [-1,0,0],[-.974,.37,1],[-.90,.6,2],[-.838,.60,3],[-.82,.49,4],
    [-.73,.54,5],[-.43,.78,6],[-.115,.89,5],[-.078,.88,4],[-.062,1.03,2],
    [0,1.16,3],[.062,1.01,1],[.081,.88,4],[.17,.88,7],[.53,.69,5],
    [.79,.5,7],[.82,.49,4],[.84,.61,2],[.91,.59,3],[.976,.34,1],[1,0,0]
  ];
  const backVane = [[-1,0,0],[-.92,.48,1],[-.83,.53,2],[-.8,.5,4],
    [-.45,.68,5],[-.09,.82,7],[0,.96,2],[.085,.82,4],[.48,.67,5],
    [.8,.5,4],[.83,.54,2],[.92,.48,1],[1,0,0]];
  const reverseVane = [[-1,0,0],[-.89,.57,2],[-.79,.51,4],[-.32,.79,5],
    [0,.96,2],[.27,.78,7],[.79,.51,4],[.89,.57,2],[1,0,0]];
  function feather(points, width, colors, options = {}) {
    const {steps = 13, depth = .40*width, axis = V(0,0,1), skew = 0,
      flare = .80, trim = .025, bend = 0, short = false} = options;
    const path = new THREE.CubicBezierCurve3(...points.map(asPoint));
    const rows = Array.from({length:steps+1}, (_,j) => {
      const t = j/steps, pos = path.getPoint(t), dir = path.getTangent(t);
      const facing = typeof axis === 'function' ? axis(t, pos) : axis;
      const across = dir.clone().cross(facing).normalize();
      const normal = across.clone().cross(dir).normalize();
      const shape = pow(sin(pi*pow(mix(trim, .99965, t), flare)), .80);
      const luster = .89 + .11*cos(7*t + skew);
      const field = ramp(colors, t);
      const washes = [paint(bronze), blend(bronze, gold, .27 + .7*t),
        blend(brass, pale, .27 + .66*t), blend(gold, glint, .32 + .65*t),
        blend(recess, brass, t*t*.60), field, field.clone().multiplyScalar(1.21),
        field.clone().multiplyScalar(.61)];
      return {pos, across, normal, shape, washes, luster};
    });
    function plate(profile, side) {
      skin(relief, profile.length-1, steps, (u, t, i, j) => {
        const [q, d, k] = profile[i];
        const {pos, across, normal, shape, washes, luster} = rows[j];
        const w = q + skew*(1-q*q)*sin(pi*t);
        const p = pos.clone().addScaledVector(across, width * w * shape);
        p.addScaledVector(normal, depth * shape * (d*side + bend*q));
        const c = washes[k].clone().multiplyScalar(luster * (side > 0 ? 1 : .82));
        return [p, c];
      }, side < 0);
    }
    plate(short ? backVane : vane, 1);
    plate(reverseVane, -.73);
  }

  // Cut stones with a recessed well, bevelled bezel and two tiers of facets.
  function jewel(center, facing, w, h, depth, cool = false, cut = 10) {
    const z = facing.clone().normalize(), x = V(0,1,0).cross(z).normalize();
    const y = z.clone().cross(x);
    function slice(mat, rows) {
      skin(mat, cut, rows.length-1, (u,v,i,j) => {
        const [r,d,c,twist = 0] = rows[j];
        const a = u*tau + twist;
        const p = center.clone().addScaledVector(x, w*r*sin(a)*(.62+.38*abs(sin(a))))
          .addScaledVector(y,h*r*cos(a)).addScaledVector(z,d*depth);
        return [p, paint(c).multiplyScalar(1+.18*sin(3*a+1.3*j))];
      }, true, true);
    }
    slice(metal, [[.95,-.77,bronze],[1,-.36,bronze],[1.035,.03,brass],[.98,.19,pale],
      [.82,.27,gold],[.77,.13,bronze],[.72,.10,recess]]);
    const palette = cool ?
      [0x042750,0x064169,0x008a91,0x15e1cf,0x47fff1,0xc7ffff] :
      [0x530823,0x881324,0xc80717,0xff1f1d,0xff5527,0xff9565];
    const b = cool ? gem : ruby;
    function facet(p,q,r,k) {
      const a = b.p.length/3, tint = paint(palette[k]);
      for (const [pt,scale] of [[p,.87],[q,1.3],[r,.93]]) {
        b.p.push(pt.x,pt.y,pt.z);
        b.c.push(tint.r*scale,tint.g*scale,tint.b*scale);
      }
      b.uv.push(0,0,1,0,0,1);
      b.ix.push(a,a+1,a+2);
    }
    function stonePoint(i, scale, z0) {
      const a = i*tau/cut;
      return center.clone().addScaledVector(x,w*scale*sin(a)*(.62+.38*abs(sin(a))))
        .addScaledVector(y,h*scale*cos(a)).addScaledVector(z,z0*depth);
    }
    const crown = stonePoint(0,0,1.08).addScaledVector(y,.09*h);
    for (let i=0; i<cut; ++i) {
      const a = stonePoint(i,.795,.16), b = stonePoint(i+1,.795,.16);
      const c = stonePoint(i+.5,.456,.82), d = stonePoint(i+1.5,.456,.82);
      facet(a,c,b,[1,0,1,2,4,3,2,1,0,1,2,0][i]);
      facet(c,d,b,[3,2,3,5,4,4,3,2,1,3,5,3][i]);
      facet(c,crown,d,[1,2,3,4,3,2,1,1,0,2,3,1][i]);
    }
    if (cut === 12) {
      for (const i of [2,4,8,10]) {
        const end = stonePoint(i,.68,.46);
        line([stonePoint(i,1.0,-.12),stonePoint(i,.98,.22),stonePoint(i,.84,.45),end],
          t=>.096+.048*t,t=>blend(brass,pale,t),metal,6,6);
        pearl(end,.15,.15,.15,pale,metal,7,4);
      }
    }
  }

  // Scalloped foot. Roll the bottom edge back around a recessed maker's rosette.
  turn(metal, [
    [.001,.27,brass],[1.05,.27,bronze],[1.3,.21,gold],[1.43,.21,brass],
    [1.6,.29,bronze],[4.95,.29,bronze,.15],[5.15,.15,gold,.19],
    [5.4,.035,brass,.22],[6.35,.035,bronze,.24],[6.76,.16,brass,.27],
    [6.87,.31,pale,.28],[6.88,.41,gold,.28],[6.8,.49,brass,.27],
    [6.44,.57,bronze,.26],[6.39,.78,brass,.25],[6.31,.94,pale,.25],
    [6.13,1.02,gold,.24],[5.94,1.09,bronze,.22],[4.25,1.82,bronze,.14],
    [3.3,2.45,brass,.08],[2.46,3.35,gold,.025],[2.18,3.92,pale]
  ], 80, 10);
  turn(blue, [
    [6.49,.51,ink,.26],[6.52,.60,lapis,.26],[6.48,.735,0x206179,.26],
    [6.42,.78,ink,.25],[6.31,.79,ink,.24]
  ], 80, 10);
  for (let i=0; i<10; ++i) {
    const a = i*tau/10;
    feather([radial(a,2.19,3.76), radial(a,3.01,2.62),
      radial(a,4.42,1.66), radial(a,6.21,1.052)], 1.23, azure,
      {axis:radial(a,.67,.87),depth:.37,steps:8,skew:.1,flare:1.24,short:true});
    line([radial(a,.90,.246),radial(a+.13,2.4,.25),radial(a+.05,3.66,.25),
      radial(a,5.20,.18)], t => .015+.058*sin(pi*t), brass, metal, 6, 4);
  }
  turn(metal, [
    [2.39,3.34,bronze],[2.56,3.55,brass],[2.59,3.73,pale],[2.55,3.85,gold],
    [2.24,4.01,brass],[1.86,4.09,bronze],[1.62,4.32,gold],[1.62,4.49,pale],
    [1.48,4.54,bronze],[1.28,5.5,brass],[1.16,6.78,pale],[1.40,8.49,brass],
    [1.67,9.18,gold],[1.74,9.31,pale],[1.78,9.43,bronze],[1.94,9.64,gold],
    [1.88,9.85,bronze],[1.74,10.07,brass],[2.09,10.31,pale],[2.33,10.49,gold],
    [2.42,10.58,bronze],[2.52,10.83,gold],[2.57,11.33,brass],[2.86,11.75,pale],
    [3.51,12.16,gold],[3.7,12.28,bronze],[3.74,12.53,gold]
  ], 48);
  turn(blue, [[1.52,4.47,ink],[1.50,4.75,lapis],[1.34,5.56,0x185069],
    [1.26,6.72,0x1e7580],[1.44,8.41,lapis],[1.69,9.12,ink],[1.72,9.25,ink]],48);
  turn(relief, [[2.27,10.46,recess],[2.59,10.54,0x842126],[2.68,10.81,0xde3320],
    [2.65,11.11,0x991221],[2.54,11.34,recess]],48);
  wireRing(2.65,11.27,.13,.12,48);
  wireRing(2.57,10.47,.11,.10,48);
  wireRing(1.74,9.19,.112,.092,40);
  wireRing(1.66,4.57,.10,.084,40);
  for (let i=0; i<6; ++i) {
    const a = i*tau/6;
    line([radial(a-.33,1.52,4.60),radial(a-.18,1.30,5.9),radial(a+.05,1.28,7.15),
      radial(a+.23,1.46,8.4),radial(a+.34,1.71,9.22)],
      t => .095+.18*pow(abs(2*t-1),2.7), t => ramp([brass,pale,gold],t),metal,12,7);
    const b = a-.12;
    jewel(radial(b,2.55,10.91),radial(b,1,0),.40,.54,.32,true,8);
  }

  // Spun vessel, lined in warm gold. The heavy lip is hollowed inside.
  turn(metal, [
    [.001,11.70,bronze],[2.54,11.7,brass],[3.68,12.26,bronze],
    [5.10,13.08,bronze],[6.55,14.10,brass],[7.9,15.5,gold],[8.8,16.8,brass],
    [9.35,18,brass],[9.65,19.15,bronze],[9.7,20,brass],[9.79,20.6,gold],
    [9.95,21.20,brass],[10.04,21.46,gold],[10.13,21.58,pale],
    [10.15,21.69,brass],[10.11,21.78,bronze],[10.12,21.88,brass],
    [10.38,22.02,gold],[10.49,22.17,pale],[10.50,22.40,gold],
    [10.40,22.58,pale],[10.23,22.66,glint],[9.93,22.66,gold],
    [9.74,22.61,pale],[9.61,22.48,brass],[9.53,22.28,0xff7920],
    [9.40,21.8,0xc73914],[9.10,20.50,bronze],[8.7,18.3,bronze],
    [7.6,16.10,brass],[5.5,14.20,gold],[3.0,12.8,brass],[.001,12.5,gold]
  ], 64);
  turn(blue, [
    [3.61,12.33,ink],[5.15,13.02,ink],[6.62,14.07,lapis],[7.96,15.48,0x18556b],
    [8.89,16.76,0x18677a],[9.43,17.99,0x154c68],[9.74,19.12,ink],
    [9.81,19.51,bronze],[9.84,19.78,ink],[9.91,20.4,lapis],[10.09,21.21,ink],
    [10.06,21.44,ink]
  ],64);
  wireRing(9.64,18.88,.20,.135);
  wireRing(9.86,19.48,.23,.18);
  wireRing(10.085,21.39,.20,.14);
  wireRing(3.74,12.35,.23,.155,48);
  for (let i=0; i<16; ++i) {
    const a = (i+.5)*tau/16;
    const facing = radial(a,1,-.54);
    feather([radial(a-.11,3.75,12.36),radial(a-.10,6.66,13.76),
      radial(a-.04,8.97,15.97),radial(a,9.76,18.92)],1.29,
      i%2 ? [bronze,brass,gold,pale] : azure,
      {axis:facing,steps:8,depth:.37,short:true,skew:.11,flare:.96});
  }

  // Garnets threaded through a double chevron border below the lip.
  for (let i=0; i<16; ++i) {
    const a = i*tau/16;
    jewel(radial(a,9.965,20.45),radial(a,1,-.16),.67,.86,.50,false,8);
    for (const s of [-1,1]) {
      const off = a+s*pi/16;
      line([radial(a+s*.047,9.957,20.38),radial(off-s*.070,10.035,20.78),
        radial(off,10.11,21.29)],t=>.075+.026*t,gold,metal,4,5);
      line([radial(a+s*.042,9.94,20.43),radial(off-s*.068,9.92,20.05),
        radial(off,9.89,19.63)],t=>.084-.025*t,pale,metal,4,5);
    }
    pearl(radial(a+pi/16,10,20.45),.16,.19,.16,gold,metal,6,4);
  }

  // The elixir rises against the wall. Several nested orange eddies run
  // under the surface, with a thin incandescent line at the contact edge.
  skin(fire, 96, 34, (u, v) => {
    const a = u*tau, r = 9.56*(.0002+.9998*v);
    const eddy = a*3 - 14*v + .56*sin(2*a + 8*v);
    const whorl = pow(.5+.5*cos(eddy),12) * sin(pi*v);
    const y = 22.09 + .185*pow(v,32) + .054*sin(eddy)*sin(pi*v) + .04*whorl;
    const c = ramp([0xff1e0a,0xe5000a,0xb3000d,0x7d000d,0xf41102],v);
    c.lerp(paint(0xff6b09),whorl*.58 + .60*pow(v,18));
    return [radial(a,r,y),c];
  }, true, true);
  for (const [x,z,r] of [[4.6,-3.2,.36],[5.42,-2.85,.16],[4.93,-2.38,.085],
    [2.4,4,.24],[2.78,3.26,.12],[-5.5,-1.25,.21],[-5.33,-2.05,.14],
    [-2.55,-5.77,.13],[7.13,1.4,.16]]) {
    pearl(V(x,22.11,z),r,r*.87,r,0xff8126,sparks,9,5);
  }
  for (const [a0,r0,len] of [[.36,7.9,1.04],[2.04,8.67,1.72],[4.2,8.39,.74],
    [.6,3.6,.72],[2.1,5.3,.46],[5.5,5.8,.62]]) {
    const pts = Array.from({length:8},(_,i)=>radial(a0+len*i/7,r0+.5*i/7,22.165+.016*sin(i)));
    line(pts,t=>.003+.047*sin(pi*t),0xffaf30,sparks,10,4);
  }

  // Flight feathers sweep away from the chest and then up, like the tongues
  // of a flame. Each line describes the actual bent metal shaft of one feather.
  const primaries = [
    [1.64, [7.01,16.7,5.1], [15.36,21.32,5.49],[9.88,26.61,1.67], [13.61,32.51,-.38]],
    [1.64, [7.68,16.3,4.7], [15.84,19.2,4.17], [12.89,24.98,1.03], [16.94,29.67,-1.15]],
    [1.59, [7.63,15.7,4.15],[15.70,17.05,3.93],[15.17,22.83,.49], [18.95,25.85,-1.87]],
    [1.54, [7.54,15.3,3.8], [15.31,15.03,3.39],[15.69,20.05,.46], [19.31,21.97,-2.25]],
    [1.42, [7.40,15.0,3.5], [13.88,13.4,2.83], [15.24,17.64,.16], [18.95,18.26,-2.33]],
    [1.25, [6.42,14.9,3.2], [12.94,11.6,2.25], [13.95,15.47,.06], [17.48,14.68,-1.75]],
    [1.05, [5.52,14.1,3.3], [9.97,10.95,1.52],[12.42,13.25,.06], [14.76,12.01,-1.28]]
  ];
  const coverts = [
    [1.28, [3.11,15.0,7.83], [6.96,16.43,8.36], [9.48,19.46,6.53], [10.99,23.76,4.54]],
    [1.27, [3.06,14.81,7.49],[7.12,15.84,7.55], [10.62,18.85,5.50],[13.16,21.18,4.22]],
    [1.23, [2.95,14.41,7.13],[6.78,15.04,7.07], [11.59,17.30,5.04],[14.02,18.70,3.54]],
    [1.17, [2.87,14.13,6.72],[6.44,14.15,6.41], [10.29,15.60,5.34],[13.66,16.09,3.26]],
    [1.10, [2.51,13.98,6.21],[6.73,13.30,5.81], [10.28,13.94,4.22],[12.42,13.60,2.75]],
    [1.05, [2.26,14.21,5.66],[5.45,12.2,5.08], [7.88,12.86,4.39],[10.31,11.62,2.45]]
  ];
  for (const s of [-1,1]) {
    const wing = points => points.map(([x,y,z])=>V(s*x,y,z));
    primaries.forEach(([w,...points],i) => {
      feather(wing(points), w, i < 4 ? blaze : scarlet,
        {skew:-s*.13,bend:-s*.32,flare:1.08,steps:16,depth:.51});
    });
    coverts.forEach(([w,...points],i) => {
      const raised = wing(points).map((p,j)=>p.addScaledVector(V(0,0,1),.13*j));
      feather(raised, w, i===0 || i===5 ? gilt : blaze,
        {skew:-s*.17, bend:-s*.31,flare:1.06,depth:.46});
    });

    // Scrolls of colder enamel form the shoulders against the hot remiges.
    feather(wing([[1.13,15.04,9.12],[4.05,15.33,9.73],[7.93,18.74,8.53],[8.86,21.33,6.56]]),
      1.34,azure,{skew:-s*.22,bend:-s*.24,depth:.56});
    feather(wing([[.85,14.13,8.0],[3.62,14.28,9.20],[7.32,16.21,8.14],[9.8,17.97,6.97]]),
      1.06,gilt,{skew:-s*.15,depth:.45});
    feather(wing([[.84,13.85,7.0],[3.03,13.32,7.47],[6.52,14.26,7.27],[9.57,14.84,6.0]]),
      .96,scarlet,{skew:-s*.11,depth:.4,steps:11});
    feather(wing([[.76,13.43,6.4],[3.06,12.11,6.28],[5.66,12.97,6.03],[7.76,11.31,4.3]]),
      .72,gilt,{skew:-s*.2,depth:.35,steps:11});
    line(wing([[1.65,15.72,9.73],[4.17,17.65,10.11],[6.78,19.47,8.34],
      [7.46,20.02,7.62],[7.76,20.15,7.36],[7.90,19.93,7.26]]),
      t=> .052+.163*pow(1-t,.7), t=>ramp([brass,gold,pale,gold],t),metal,13,7);
  }

  // The back bears a smaller fanned tail centered on a second cabochon.
  for (const s of [-1,1]) {
    const rear = pts=>pts.map(([x,y,z])=>V(s*x,y,-z));
    const opts = {axis:V(0,0,-1), steps:11, depth:.51, skew:s*.16};
    feather(rear([[.48,13.11,5.63],[3.43,14.86,7.41],[6.31,16.59,7.44],
      [7.21,19.16,6.85]]),1.31,blaze,opts);
    feather(rear([[.57,13.18,5.75],[2.19,15.50,8.66],[4.72,17.18,8.97],
      [4.17,19.28,9.10]]),1.36,gilt,opts);
    feather(rear([[.39,13.08,5.56],[1.49,15.03,8.47],[3.04,17.74,9.51],
      [1.82,19.28,9.78]]),1.14,scarlet,opts);
  }
  jewel(V(0,15.96,-9.10),V(0,-.51,-1),1.66,3.01,1.05,true,12);

  // Ovoid sections loft from the breast through the S of the neck.
  function body(rows, local = (x,y,z)=>V(x,y,z), reverse = false, n = 40) {
    skin(metal,n,rows.length-1,(u,v,i,j)=>{
      const [y,x,z,w,d,c] = rows[j], a = u*tau;
      const tone = .90+.065*cos(4*a+.3*y)+.028*sin(9*a-.23*y);
      return [local(x+w*sin(a),y,z+d*cos(a)),paint(c).multiplyScalar(tone)];
    },reverse,true);
  }
  body([
    [12.21,0,3.5,.7,.6,bronze],[12.94,0,4.95,2.22,1.74,brass],
    [14.15,0,6.38,3.12,2.12,gold],[15.42,0,7.33,3.51,2.37,brass],
    [16.85,.05,8.46,3.31,2.36,gold],[18.20,.13,9.31,2.94,2.15,pale],
    [19.47,.31,9.99,2.33,1.88,gold],[20.69,.68,10.48,1.99,1.74,brass],
    [21.86,.89,11.19,1.70,1.64,gold],[23.14,.92,11.52,1.51,1.51,pale],
    [24.37,.61,11.61,1.49,1.49,gold],[25.21,.16,11.64,1.57,1.49,brass],
    [26.05,-.12,11.62,1.29,1.22,gold]
  ]);
  for (const s of [-1,1]) {
    const b = points=>points.map(([x,y,z])=>V(s*x,y,z));
    feather(b([[.48,18.75,11.66],[2.36,19.14,11.13],[3.54,19.21,10.36],
      [5.48,20.37,9.02]]),.90,gilt,{depth:.36,steps:10,skew:s*.12});
    feather(b([[.49,17.34,11.27],[2.7,17.6,10.84],[3.8,18.89,10.11],
      [4.67,18.93,9.77]]),.83,scarlet,{depth:.30,steps:10,skew:s*.17});
    feather(b([[.51,17.77,11.08],[2.19,17.07,10.98],[3.79,16.66,9.80],
      [4.58,15.99,9.07]]),.76,gilt,{depth:.28,steps:10,skew:s*.17});
    feather(b([[.73,17.52,11.09],[1.69,16.18,10.52],[3.09,15.57,9.29],
      [3.84,14.22,8.14]]),.87,scarlet,{depth:.29,steps:10,skew:s*.2});
    feather(b([[.32,17.22,10.92],[.67,15.35,9.83],[2.30,14.70,9.07],
      [2.82,12.99,6.83]]),.83,gilt,{depth:.4,steps:10,skew:s*.19});
  }
  feather([[.05,18.7,11.72],[0,16.90,11.20],[0,14.19,9.74],[0,12.33,5.01]],
    1.08,scarlet,{depth:.56});
  jewel(V(.10,17.92,11.44), V(0,-.45,1),1.78,2.82,1.16,true,12);

  // The head is turned in profile. Local +x is forward along the bill.
  const af = .317, cf = Math.cos(af), sf = Math.sin(af);
  const head = (x,y,z)=>V(-.20-cf*x*1.09+sf*z,26.17+y*1.05,11.76+sf*x*1.09+cf*z);
  body([
    [-1.68,-.09,0,.84,.79,brass],[-1.43,.11,0,1.39,1.02,bronze],
    [-1.10,.09,0,1.77,1.27,gold],[-.67,.01,0,2.03,1.51,pale],
    [-.21,-.04,0,2.14,1.65,brass],[.38,-.10,0,2.03,1.63,gold],
    [.89,-.16,0,1.85,1.51,brass],[1.31,-.26,0,1.54,1.19,gold],
    [1.61,-.36,0,1.07,.88,pale],[1.76,-.45,0,.47,.43,gold],
    [1.82,-.46,0,.01,.01,brass]
  ],head,true,32);
  function bill(rows) {
    skin(metal,20,rows.length-1,(u,v,i,j)=>{
      const [x,hi,lo,w,tint] = rows[j], a = tau*u;
      const c = blend(tint,bronze,.65*pow(.5-.5*cos(a),2));
      return [head(x,mix(lo,hi,.5+.5*cos(a)),w*sin(a)),c];
    },true,true);
  }
  bill([[1.07,.81,-.47,1.30,brass],[1.64,.64,-.38,1.17,pale],
    [2.08,.52,-.33,.97,gold],[2.59,.41,-.42,.72,pale],[3.08,.18,-.57,.55,gold],
    [3.45,-.20,-.80,.41,gold],[3.63,-.67,-1.02,.30,brass],
    [3.67,-1.19,-1.28,.11,gold],[3.58,-1.51,-1.53,.01,brass]]);
  bill([[1.12,-.26,-1.37,.94,brass],[1.83,-.39,-1.16,.87,gold],
    [2.34,-.46,-.94,.65,brass],[2.82,-.57,-.79,.38,brass],[3.17,-.67,-.70,.04,bronze]]);
  for (const s of [-1,1]) {
    const cheek = pts=>pts.map(([x,y,z])=>head(x,y,z*s));
    const axis = V(sf*s,0,cf*s);
    const opts = {axis,depth:.31,steps:11,skew:s*.15};
    // Swept cheek barbs, layered from the neck towards the crown.
    feather(cheek([[.33,-1.11,1.06],[-1.12,-1.63,1.61],[-1.42,-3.21,1.36],
      [-2.61,-5.17,.85]]),.80,gilt,opts);
    feather(cheek([[.68,-.93,1.32],[-1.56,-1.18,1.78],[-1.98,-2.87,1.40],
      [-3.87,-3.57,.48]]),.85,scarlet,opts);
    feather(cheek([[.95,-.67,1.37],[-.61,-.71,1.94],[-2.66,-2.03,1.33],
      [-4.28,-1.45,.43]]),.72,gilt,opts);
    feather(cheek([[1.23,-.29,1.31],[-.48,-.67,2.02],[-2.41,-.56,1.68],
      [-3.97,.66,.46]]),.70,scarlet,opts);
    line(cheek([[1.38,-.39,1.15],[1.92,-.35,1.02],[2.49,-.43,.71],
      [2.91,-.54,.45],[3.27,-.68,.34]]),t=>.093*(1-.71*t),recess,blue,9,6);
    line(cheek([[1.65,.29,1.14],[1.91,.17,1.11],[2.21,.10,.91]]),
      t=>.028+.071*sin(pi*t),bronze,metal,6,5);
    function eye(tint,layer,ox,oy,w,h,offset) {
      skin(layer,20,5,(u,v)=>{
        const a = tau*u, r = .001+.999*v;
        const dx = w*cos(a)*r, x = ox+dx;
        const y = oy-.31*dx + h*r*sin(a);
        const z = 1.71-.174*(x+.08)**2-.19*y*y+offset+.10*(1-r*r);
        return [head(x,y,s*z),ramp(tint,v)];
      },s<0,true);
    }
    eye([ink,ink,0x220e19],blue,.58,.16,1.11,.48,.034);
    eye([0xc8ffff,0x15e5e2,0x049099],gem,.71,.145,.48,.345,.13);
    eye([0x0c2233,0x0d2134],blue,.79,.119,.115,.225,.171);
    pearl(head(.59,.26,1.92*s),.074,.068,.065,glint,gem,7,4);
    feather(cheek([[1.81,.18,.93],[.74,.56,1.89],[-.73,1.21,1.81],
      [-2.93,1.46,.58]]),.40,gilt,{...opts,depth:.32,flare:.74});
    line(cheek([[1.56,-.13,1.27],[.89,-.36,1.61],[.06,-.24,1.78],
      [-.86,.18,1.69],[-1.64,.72,1.29]]),
      t=>.046+.091*sin(pi*t),pale,metal,12,6);
    feather(cheek([[.35,1.29,.66],[-1.68,2.52,1.54],[-2.88,1.41,1.49],
      [-4.99,2.39,.53]]),.80,scarlet,{...opts,depth:.38,steps:13});
    feather(cheek([[.83,1.17,.60],[-1.57,3.82,1.13],[-3.95,1.86,.75],
      [-5.43,4.02,.43]]),.86,blaze,{...opts,depth:.44,steps:14});
  }
  feather([head(1.33,1.10,0),head(.32,3.94,0),head(-2.81,2.63,0),head(-3.66,5.64,0)],
    .91,blaze,{axis:V(sf,0,cf),steps:15,depth:.58,skew:-.22});
  for (const s of [-1,1]) {
    const pts = [[-.03,24.98,13.13],[.59,23.95,13.26],[1.06,22.21,12.76],
      [.23,19.94,12.06]];
    feather(pts.map(([x,y,z],i)=>V(x+s*[.39,1.19,1.21,.22][i],y,z)),
      .47,gilt,{steps:10,depth:.23,skew:s*.11,short:true});
  }
  feather([[.21,24.76,13.15],[1.16,23.35,13.43],[.82,21.76,13.02],[.16,19.75,12.06]],
    .93,azure,{flare:1.13,depth:.26,steps:11});

  for (const batch of batches) {
    const {p, c, uv, ix, material, seams} = batch;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geo.setIndex(ix);
    geo.computeVertexNormals();
    const normals = geo.getAttribute('normal');
    for (const [a,b] of seams) {
      const n = new THREE.Vector3().fromBufferAttribute(normals,a);
      n.add(new THREE.Vector3().fromBufferAttribute(normals,b)).normalize();
      normals.setXYZ(a,n.x,n.y,n.z);
      normals.setXYZ(b,n.x,n.y,n.z);
    }
    const mesh = new THREE.Mesh(geo,material);
    mesh.name = material.name;
    cup.add(mesh);
  }
  return cup;
}

