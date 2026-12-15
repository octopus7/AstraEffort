import * as T from 'three';
import { group } from '../kit.js';

const TAU = Math.PI * 2;
const radial = (r, a, y) => [r * Math.sin(a), y, r * Math.cos(a)];
const smooth = (v, a, b) => {
  const x = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return x * x * (3 - 2 * x);
};

// Research chamber. Its four independent arch linkages and the amber
// glazing share the same moving rings, keeping every pane on its supports.
export default function create(m) {
  const root = new T.Group();
  root.name = 'Lab';
  const joint = (p, id, x, y, z) => group(p, 'Lab_' + id, x, y, z);
  const batches = new Map();
  function face(part, mat, vertices) {
    if (!batches.has(part)) batches.set(part, new Map());
    const bucket = batches.get(part);
    if (!bucket.has(mat)) bucket.set(mat, []);
    const data = bucket.get(mat);
    for (let i = 2; i < vertices.length; ++i)
      data.push(...vertices[0], ...vertices[i - 1], ...vertices[i]);
  }
  function skin(g, mat, rings, caps = true) {
    if (caps) face(g, mat, rings[0].slice().reverse());
    for (let k = 1; k < rings.length; ++k) {
      const lo = rings[k - 1], hi = rings[k];
      for (let j = 0; j < lo.length; ++j) {
        const next = (j + 1) % lo.length;
        face(g, mat, [lo[j], lo[next], hi[next], hi[j]]);
      }
    }
    if (caps) face(g, mat, rings[rings.length - 1]);
  }
  function lathe(g, mat, rows, n = 24, caps = true) {
    skin(g, mat, rows.map(([y, r]) =>
      Array.from({ length: n }, (_, j) => radial(r, TAU * (j + .5) / n, y))), caps);
  }
  function tile(g, mat, x, y, z, w, h, d, b = 0) {
    const slice = (dy, inset) => {
      const u = w / 2 - inset, v = d / 2 - inset;
      const c = b - inset * .65;
      const points = c ? [[-u+c,v],[u-c,v],[u,v-c],[u,-v+c],[u-c,-v],[-u+c,-v],[-u,-v+c],[-u,v-c]]
        : [[-u,v],[u,v],[u,-v],[-u,-v]];
      return points.map(([a,f]) => [x+a, y+dy, z+f]);
    };
    const q = h * .5;
    skin(g, mat, b ? [slice(-q,b),slice(-q+b,0),slice(q-b,0),slice(q,b)] : [slice(-q,0),slice(q,0)]);
  }
  // Narrow rods fit on either side of the envelope without double-sided
  // materials. Vec3s are only used here at model creation time.
  function rod(g, mat, first, last, r) {
    const axis = new T.Vector3().subVectors(new T.Vector3(...last), new T.Vector3(...first)).normalize();
    const u = new T.Vector3(0, 1, 0);
    if (Math.abs(axis.y) > .91) u.set(0, 0, 1);
    u.cross(axis).normalize().multiplyScalar(r);
    const v = new T.Vector3().crossVectors(axis, u);
    skin(g, mat, [first, last].map(p => [0,1,2,3].map(i =>
      new T.Vector3(...p).addScaledVector(u, Math.cos(i * TAU / 4))
        .addScaledVector(v, Math.sin(i * TAU / 4)).toArray())), false);
  }

  // Radial docking shoes and chamfered instrument bays.
  lathe(root, m.dark, [[0,1.974],[.051,2.043],[.211,2.04],[.285,1.971]]);
  const barrel = joint(root, 'InnerDrum', 0, .266);
  lathe(barrel, m.sand, [[0,2.297],[.52,2.238],[.677,2.063],[.716,2.032]],12);
  const shoes = [];
  function seat(g, mat, layers) {
    skin(g, mat, layers.map(([y, z, trim]) => {
      const x = z * Math.tan(TAU / 24) - trim;
      return [[-x+.067,y,z],[x-.067,y,z],[x-.014,y,z-.05],[.443,y,1.685],
        [-.443,y,1.685],[-x+.014,y,z-.05]];
    }));
  }
  for (let i = 1; i < 12; ++i) {
    const direction = joint(root, 'BayAxis' + i);
    direction.rotation.y = i * TAU / 12;
    const foot = joint(direction, 'BaySlide' + i);
    const wall = joint(foot, 'BayLift' + i, 0, .268);
    const long = i % 3 === 0;
    const reach = long ? 2.442 : 2.369;
    seat(foot, m.navy, [[.004,reach-.042,.036],[.047,reach,.016],
      [.219,reach-.027,.017],[.277,reach-.099,.043]]);
    seat(wall, m.ivory, [[0,2.256,.018],[.52,2.189,.02],[.66,2.089,.044],[.716,2.012,.056]]);
    const width = i % 3 === 1 ? .266 : .442;
    const window = (w, top, bottom, depth) => [[-w,bottom],[w,bottom],[w,top],[-w,top]]
      .map(([x,y]) => [x, y, 2.256 - y * .067 / .52 + depth]);
    skin(wall, m.sand, [window(width+.021,.421,.074,.002),window(width,.398,.09,.027)], false);
    face(wall, m.navy, window(width,.398,.09,.027));
    face(wall, m.glass, window(width-.049,.334,.141,.034));
    shoes.push({ foot, wall, offset: Math.min(i, 12-i) * .014 });
  }

  // A continuous band of recessed lamps between the four structural ribs.
  const belt = joint(root, 'InstrumentRing');
  lathe(belt, m.navy, [[0,1.936],[.278,1.936],[.309,1.966]]);
  for (let i = 0; i < 4; ++i) {
    const angle = (i + .5) * TAU / 4;
    for (const [mat,r,width,lo,hi] of [[m.dark,1.951,.316,.018,.281],[m.glass,1.96,.272,.067,.231]]) {
      for (let j = -2; j < 2; ++j) {
        const a = angle + j * width / 2, b = a + width / 2;
        face(belt, mat, [radial(r,a,lo),radial(r,b,lo),radial(r,b,hi),radial(r,a,hi)]);
      }
    }
  }
  lathe(belt, m.sand, [[.279,1.972],[.329,2.011],[.442,2.011],[.462,1.90],[.444,1.730],[.116,1.65]], 28, false);
  lathe(belt, m.ivory, [[.304,2.015],[.455,2.015],[.502,1.966],[.502,1.806],[.448,1.76]], 28, false);
  // White heel blocks and blue anchorage around the dome.
  for (let i = 0; i < 4; ++i) {
    const bracket = joint(belt, 'Anchor' + i);
    bracket.rotation.y = i * TAU / 4;
    tile(bracket,m.teamDark,0,.247,1.979,.537,.534,.206,.043);
    tile(bracket,m.team,0,.249,2.020,.484,.549,.219,.047);
    tile(bracket,m.ivory,0,.197,2.106,.314,.580,.236,.060);
  }
  for (const side of [-1,1]) {
    const cover = joint(belt, 'RearClamp' + (side > 0 ? 'R' : 'L'));
    cover.rotation.y = side * TAU / 3;
    tile(cover,m.team,0,.123,2.021,.51,.804,.414,.108);
  }

  // Double doors, entry shoulders and the two hinged ivory stair rails.
  const vestibule = joint(root, 'Entrance');
  tile(vestibule,m.navy,0,.134,2.106,1.799,.266,.824,.076);
  tile(vestibule,m.steel,0,.082,2.576,1.064,.158,.368,.027);
  tile(vestibule,m.sand,0,.202,2.466,.993,.102,.321,.023);
  const entrance = joint(vestibule, 'Airlock', 0, .242);
  function arch(mat, r, h, c, z0, z1, bevel) {
    const profile = (z,d) => [[-r+d,0,z],[r-d,0,z],[r-d,h-c-d*.4,z],
      [r-c-d*.4,h-d,z],[-r+c+d*.4,h-d,z],[-r+d,h-c-d*.4,z]];
    skin(entrance,mat,[profile(z0,0),profile(z1-bevel,0),profile(z1,bevel)]);
  }
  arch(m.ivory,.866,1.07,.235,1.726,2.297,.057);
  arch(m.team,.710,1.094,.242,2.066,2.471,.043);
  arch(m.teamDark,.53,.902,.18,2.459,2.505,.021);
  arch(m.navy,.483,.859,.175,2.498,2.539,.012);
  arch(m.dark,.378,.591,.016,2.536,2.557,.008);
  const doors = [], rails = [];
  for (const s of [-1,1]) {
    const side = s > 0 ? 'R' : 'L';
    const leaf = joint(entrance, 'SlideDoor' + side);
    tile(leaf,m.glass,s*.163,.274,2.566,.31,.542,.025,.009);
    doors.push({leaf,s});
    tile(entrance,m.teamDark,s*.493,.300,2.513,.28,.61,.137,.021);
    tile(entrance,m.navy,s*.414,.298,2.568,.135,.59,.074,.017);
    const rail = joint(vestibule, 'StairRail' + side, s*.438, .240, 2.404);
    tile(rail,m.ivory,0,-.008,.214,.197,.185,.547,.038);
    rails.push(rail);
    tile(entrance,m.navy,s*.772,.117,2.406,.223,.366,.198,.032);
    tile(entrance,m.glass,s*.772,.111,2.515,.129,.232,.041,.011);
  }
  tile(entrance,m.navy,0,.683,2.551,.895,.212,.138,.038);
  tile(entrance,m.amber,0,.699,2.630,.612,.141,.046,.014);
  tile(entrance,m.glass,0,.705,2.658,.544,.095,.026,.008);

  // Levitation stage and a cluster of animated, faceted energy crystals.
  const chamber = joint(root, 'Chamber');
  lathe(chamber,m.dark,[[0,1.822],[.056,1.797],[.068,1.586]],24);
  lathe(chamber,m.navy,[[.061,1.574],[.101,1.475],[.114,.991]],24);
  lathe(chamber,m.navy,[[.111,1.022],[.180,.941],[.249,.847]],16);
  lathe(chamber,m.glass,[[.181,.946],[.251,.863],[.252,.667],[.193,.63]],16,false);
  lathe(chamber,m.dark,[[.248,.645],[.337,.587]],12);
  lathe(chamber,m.oreLight,[[.329,.584],[.385,.498]],12);
  const carousel = joint(chamber, 'Coil');
  for (let i = 0; i < 8; i++) {
    const a = TAU * i / 8;
    face(carousel,m.light,[radial(.856,a-.07,.256),radial(.856,a+.07,.256),
      radial(.703,a+.07,.256),radial(.703,a-.07,.256)]);
  }
  const gem = joint(chamber, 'Prism');
  function shard(part, cx, z, width, h, lean) {
    const rim = (level, scale) => Array.from({length:6},(_,j) => {
      const [x,y,d] = radial(width * scale, j * TAU / 6, h * level);
      return [x + cx + lean * level,y,d + z];
    });
    const foot = rim(0,.66), shaft = rim(.075,1), shoulder = rim(.656,1);
    const tip = [cx + lean,h,z];
    for (let i = 0; i < 6; i++) {
      const next = (i + 1) % 6;
      face(part,m.gold,[foot[i],foot[next],shaft[next],shaft[i]]);
      face(part,[m.oreLight,m.ore,m.oreLight][i%3],[shaft[i],shaft[next],shoulder[next],shoulder[i]]);
      face(part,[m.light,m.oreLight,m.light][i%3],[shoulder[i],shoulder[next],tip]);
      if (i%2 === 0) {
        // Cut a thin luminous facet along each alternate edge.
        const streak = (ring,t) => ring[i].map((v,k) => (v+(ring[next][k]-v)*t)*(k===1?1:1.012));
        face(part,m.light,[streak(shaft,.028),streak(shaft,.101),
          streak(shoulder,.378),streak(shoulder,.039)]);
      }
      rod(part,m.light,shaft[i],shoulder[i],.006);
      rod(part,m.light,shoulder[i],tip,.007);
      rod(part,m.light,shoulder[i],shoulder[next],.006);
    }
    face(part,m.oreDark,foot.reverse());
  }
  shard(gem,0,0,.334,1.069,0);
  const satellites = joint(chamber,'Satellites',0,.239);
  shard(satellites,-.423,-.102,.109,.634,-.25);
  shard(satellites,.423,-.102,.109,.634,.25);

  // Radial divisions alternate between rows for a triangular geodesic grid.
  // Radius, elevation above the seat, and quarter-turn angles in degrees.
  const courses = [
    [1.858,0,[0,22.5,45,67.5,90]],
    [1.748,.529,[0,11.25,33.75,56.25,78.75,90]],
    [1.359,1.103,[0,22.5,45,67.5,90]],
    [.824,1.469,[0,15,45,75,90]],
    [.432,1.602,[0,30,60,90]]
  ];
  const bands = [];
  const tracks = Array.from({length:4},(_,i) => {
    const axis = joint(root,'RibAxis' + i);
    axis.rotation.y = i * TAU / 4;
    return axis;
  });
  for (let j = 0; j < courses.length - 1; ++j) {
    const skinGroup = joint(root,'Truss' + j);
    const [r0,y0,lo] = courses[j], [r1,y1,hi] = courses[j+1];
    const rise = y1-y0, dr = r1-r0, length = Math.hypot(rise, dr);
    function pane(a,b,c) {
      face(skinGroup,m.dome,[a,b,c]);
      // Amber interior baffles sit behind the glass. They face inward only,
      // so the nearer window is clear and the far wall frames the crystal.
      face(skinGroup,m.amber,[c,b,a].map(([x,y,z]) => [x*.977,y-.014,z*.977]));
    }
    for (let q = 0; q < 4; ++q) {
      const angle = q * TAU / 4;
      const from = lo.map(deg => radial(r0,angle+deg*TAU/360,0));
      const to = hi.map(deg => radial(r1,angle+deg*TAU/360,rise));
      let a = 0, b = 0;
      while (a + 1 < lo.length || b + 1 < hi.length) {
        if (a + 1 < lo.length && (b + 1 === hi.length || lo[a+1] < hi[b+1])) {
          pane(from[a],from[a+1],to[b]);
          if (j === 0) rod(skinGroup,m.oreLight,from[a],from[a+1],.011);
          a++;
        } else {
          pane(from[a],to[b+1],to[b]);
          rod(skinGroup,m.oreLight,to[b],to[b+1],.011);
          b++;
        }
        if (a < lo.length - 1 || b < hi.length - 1)
          rod(skinGroup,m.oreLight,from[a],to[b],.009);
      }
    }
    const beams = tracks.map((axis,i) => {
      const link = joint(axis, 'Rib' + i + 'Link' + j, 0, 0, r0+.033);
      const width = .511 - j * .058;
      tile(link,m.team,0,length*.5,.009,width,length+.085,.182,.027);
      if (j === 1 && i % 2 === 0)
        for (const offset of [-.079,.079]) {
          face(link,m.white,[[offset-.123,.071,.104],[offset-.022,.071,.104],
            [offset+.119,.459,.104],[offset+.018,.459,.104]]);
        }
      return link;
    });
    bands.push({skinGroup, beams, length, rise, dr, delay:j*.076});
  }
  const cap = joint(root, 'LockRing');
  lathe(cap,m.navy,[[-.133,.494],[.061,.503]],16);
  lathe(cap,m.ivory,[[-.013,.552],[.212,.537],[.266,.484],[.266,.349],[.222,.326]],16,false);
  lathe(cap,m.navy,[[.185,.355],[.229,.347]],16);
  lathe(cap,m.glass,[[.227,.265],[.26,.24]],16);
  const lens = joint(cap,'Lens');
  lathe(lens,m.oreLight,[[0,.191],[.017,.167]],16);

  for (const [g, parts] of batches) for (const [material, data] of parts) {
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.Float32BufferAttribute(data,3));
    geometry.computeVertexNormals();
    const piece = new T.Mesh(geometry,material);
    piece.name = g.name + '_' + material.name;
    g.add(piece);
  }
  batches.clear();
  function update(t, build = 1, motion = 1) {
    const cycle = (t % 6 + 6) % 6, wave = cycle * TAU / 6;
    const b = build, live = motion * smooth(b,.886,1);
    const rise = smooth(b,.169,.488);
    barrel.scale.x = barrel.scale.z = .854 + .146 * smooth(b,.07,.249);
    barrel.scale.y = .029 + .971 * rise;
    for (const {foot, wall, offset} of shoes) {
      const slide = smooth(b,offset,.164+offset);
      foot.position.z = -.369 * (1-slide);
      foot.scale.x = .811 + .189 * slide;
      wall.scale.y = .035 + .965 * smooth(b,.156+offset,.412+offset);
    }
    vestibule.position.z = -.694 * (1 - smooth(b,.082,.281));
    entrance.scale.y = .05 + .95 * smooth(b,.22,.489);
    for (const rail of rails) {
      rail.scale.z = .188 + .812 * smooth(b,.23,.363);
      rail.rotation.x = -1.39 * smooth(b,.153,.29) + 1.702 * smooth(b,.37,.533);
    }
    for (const {leaf,s} of doors) {
      const open = live * (smooth(cycle,2.041,2.57)-smooth(cycle,3.616,4.189));
      leaf.position.x = s * .271 * open;
    }
    belt.position.y = .266 + .706 * barrel.scale.y;
    belt.scale.x = belt.scale.z = .928 + .072 * smooth(b,.053,.247);
    belt.scale.y = .058 + .942 * smooth(b,.321,.541);
    const base = belt.position.y + .486 * belt.scale.y;
    let h = base;
    for (const {skinGroup,beams,length,rise,dr,delay} of bands) {
      const extend = .035 + .965 * smooth(b,.448+delay,.709+delay);
      const dh = rise * extend;
      skinGroup.position.y = h;
      skinGroup.scale.y = extend;
      for (const beam of beams) {
        beam.position.y = h;
        beam.rotation.x = Math.atan2(dr,dh);
        beam.scale.y = Math.hypot(dr,dh) / length;
      }
      h += dh;
    }
    cap.position.y = h;
    cap.scale.y = .093 + .907 * smooth(b,.729,.968);
    lens.scale.x = lens.scale.z = .78 + .16 * live * Math.sin(wave * 2);
    lens.position.y = .26;
    chamber.scale.y = .027 + .973 * smooth(b,.497,.741);
    chamber.position.y = base - .372 * chamber.scale.y;
    carousel.rotation.y = -1.72 * Math.sin(wave) * live;
    gem.rotation.y = .149 + 1.24 * Math.sin(wave) * live;
    gem.position.y = .389 + .048 * live * (1 + Math.sin(wave * 2));
    gem.scale.setScalar(.008 + .992 * smooth(b,.651,.979));
  }
  update(0);
  return {root,update};
}
