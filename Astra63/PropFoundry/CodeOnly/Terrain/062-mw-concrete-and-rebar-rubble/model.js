import * as T from 'three';

export const view = [.59, .53, 1];

// A sheared piece of a painted retaining wall and its collapsed return.
export function createProp() {
  const root = new T.Group();
  root.name = 'Broken retaining wall';
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const tau = 2 * Math.PI;
  let seed = 0x622abb;
  function rand() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const range = (min, max) => min + (max - min) * rand();
  const pick = list => list[Math.floor(rand() * list.length)];
  function material(name, hex, roughness = .95, metalness = 0) {
    const m = new T.MeshStandardMaterial({ color: hex, vertexColors: true, roughness, metalness });
    m.name = name;
    return m;
  }
  const render = material('Weathered warm cement', 0xaaa397);
  const chalk = material('Pale chipped rind', 0xd5c7b0);
  const stone = material('Broken concrete', 0x908578);
  const core = material('Coarse aggregate', 0x635f59);
  const gravel = material('Silicate inclusions', 0xbcb9ad);
  const dark = material('Slag and soot', 0x43403d);
  const crack = material('Fracture shadows', 0x2c2928);
  const paint = material('Aged ochre road paint', 0xc88a32, .82);
  const trim = material('Faded charcoal paint', 0x414647, .84);
  const iron = material('Oxidised reinforcing steel', 0x764331, .74, .42);
  const rust = material('Red iron oxide', 0xb75d31, .81, .28);
  const wire = material('Blackened steel ties', 0x403735, .6, .62);
  const broken = material('Snapped steel', 0xa09584, .5, .78);
  const dust = material('Cement dust', 0x96856c);

  // Bake small features into per-material surfaces. The dominant axis of
  // each triangle determines its planar UV projection.
  const buffers = new Map();
  function tri(mat, a, b, c, tint = 1) {
    const n = b.clone().sub(a).cross(c.clone().sub(a));
    if (n.lengthSq() < 1e-19) return;
    let data = buffers.get(mat);
    if (!data) {
      data = { p: [], uv: [], c: [] };
      buffers.set(mat, data);
    }
    const ax = Math.abs(n.x), ay = Math.abs(n.y), az = Math.abs(n.z);
    for (const v of [a, b, c]) {
      data.p.push(v.x, v.y, v.z);
      const [s, t] = ax >= ay && ax >= az ? [v.z, v.y] : ay >= az ? [v.x, v.z] : [v.x, v.y];
      data.uv.push(.5 + .2 * s, .5 + .2 * t);
      data.c.push(tint, tint, tint);
    }
  }
  function quad(mat, a, b, c, d, tint = 1, tint2 = tint) {
    tri(mat, a, b, c, tint);
    tri(mat, a, c, d, tint2);
  }
  function finish(name, x, z, rx = 0, ry = 0, rz = 0, lift = 0) {
    const part = new T.Group();
    part.name = name;
    for (const [mat, data] of buffers) {
      const geom = new T.BufferGeometry();
      geom.setAttribute('position', new T.Float32BufferAttribute(data.p, 3));
      geom.setAttribute('uv', new T.Float32BufferAttribute(data.uv, 2));
      geom.setAttribute('color', new T.Float32BufferAttribute(data.c, 3));
      geom.computeVertexNormals();
      const mesh = new T.Mesh(geom, mat);
      mesh.name = name + ' / ' + mat.name;
      part.add(mesh);
    }
    buffers.clear();
    part.rotation.set(rx, ry, rz, 'YXZ');
    const floor = new T.Box3().setFromObject(part, true).min.y;
    part.position.set(x, lift - floor, z);
    root.add(part);
    return part;
  }

  // Wedges embedded in fractured faces and flecks of exposed aggregate.
  function fleck(mat, p, u, v, n, size, height) {
    const base = [];
    const count = rand() < .5 ? 4 : 5;
    const angle = range(0, tau);
    for (let k = 0; k < count; k++) {
      const a = angle + (k + range(-.21, .21)) * tau / count;
      base.push(p.clone().addScaledVector(u, Math.cos(a) * range(.7, 1.18) * size)
        .addScaledVector(v, Math.sin(a) * size * .73).addScaledVector(n, -.23 * height));
    }
    const peak = p.clone().addScaledVector(n, height).addScaledVector(v, .12 * size);
    for (let k = 0; k < count; k++)
      tri(mat, base[k], base[(k + 1) % count], peak, range(.75, 1.07));
  }
  function grit(a, b, c, density, radius, flat = false) {
    const u = b.clone().sub(a);
    const normal = u.clone().cross(c.clone().sub(a));
    const area = .5 * normal.length();
    if (area < .00005) return;
    u.normalize();
    normal.normalize();
    const v = normal.clone().cross(u);
    const count = Math.floor(area * density + rand());
    for (let i = 0; i < count; i++) {
      const s = Math.sqrt(rand()), t = rand();
      const p = a.clone().multiplyScalar(1 - s).addScaledVector(b, s * (1 - t)).addScaledVector(c, s * t);
      const r = radius * range(.18, 1);
      const mat = flat ? pick([stone, stone, chalk, gravel, core]) : pick([gravel, dark, core, chalk, gravel, stone]);
      fleck(mat, p, u, v, normal, r, r * (flat ? .115 : range(.28, .75)));
    }
  }
  function face(mat, points, z, tint = 1, back = false, detail = false) {
    const outline = points.map(([x, y]) => new T.Vector2(x, y));
    const vertices = points.map(([x, y]) => V(x, y, z));
    for (const indices of T.ShapeUtils.triangulateShape(outline, [])) {
      if (back) indices.reverse();
      const [a, b, c] = indices.map(i => vertices[i]);
      tri(mat, a, b, c, tint);
      if (detail) grit(a, b, c, 95, .015, true);
    }
  }
  // An irregular section swept through skin, mortar and coarse inner layers.
  // Keep the end faces planar and break each edge independently in depth.
  function section(points, depth, tint = 1, smooth = []) {
    const mid = points.reduce((v, [x, y]) => v.add(V(x, y, 0)), V(0, 0, 0)).divideScalar(points.length);
    const r = depth * .5;
    const bands = [1, .84, .60, .08, -.43, -.72, -.89, -1].map((z, index) =>
      points.map(([x, y], j) => {
        if (index === 0 || index === 7) return V(x, y, z * r);
        const size = Math.min(.045, r * .25);
        const dir = V(x - mid.x, y - mid.y, 0).normalize();
        const offset = size * (index === 1 || index === 6 ? range(.65, 1) : range(.15, 1.75));
        const p = V(x, y, (z + range(-.062, .062)) * r).addScaledVector(dir, offset);
        const prev = (j + points.length - 1) % points.length;
        if (smooth.includes(j) || smooth.includes(prev)) {
          const adj = points[smooth.includes(j) ? (j + 1) % points.length : prev];
          if (adj[0] === x) p.x = x + Math.sign(dir.x) * size;
          if (adj[1] === y) p.y = y + Math.sign(dir.y) * size;
        }
        return p;
      }));
    face(render, points, r, tint, false, true);
    face(render, points, -r, tint * .90, true, true);
    for (let i = 0; i < bands.length - 1; i++) {
      for (let j = 0; j < points.length; j++) {
        const k = (j + 1) % points.length;
        const [a, b, c, d] = [bands[i][j], bands[i+1][j], bands[i+1][k], bands[i][k]];
        const cast = smooth.includes(j);
        let m = [chalk, stone, core, core, stone, render, chalk][i];
        if (cast && i > 0 && i < 6) m = render;
        if (!cast && (i === 2 || i === 3) && rand() < .33) m = stone;
        const shade = cast ? .91 * tint : range(.77, 1.07) * tint;
        quad(m, a, b, c, d, shade, shade * (cast ? 1 : range(.75, 1.14)));
        for (const [p, q, s] of [[a,b,c], [a,c,d]]) {
          if (cast) grit(p,q,s,75,.014,true);
          else grit(p,q,s, i === 2 || i === 3 ? 390 : 180, .024);
        }
      }
    }
  }

  function fissure(path, z, width, back = false) {
    const sign = back ? -1 : 1;
    const lip = z + sign * .0028;
    const pts = path.map(([x, y]) => V(x, y, lip));
    const edge = pts.map((p, i) => {
      const delta = pts[Math.min(i+1, pts.length-1)].clone().sub(pts[Math.max(0, i-1)]).normalize();
      const w = width * (1 - i / (pts.length - .93)) * range(.75, 1.26);
      return V(delta.y * sign * w, -delta.x * sign * w, 0);
    });
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i+1], u = edge[i], v = edge[i+1];
      quad(crack, a.clone().sub(u), a.clone().add(u), b.clone().add(v), b.clone().sub(v));
      quad(chalk, a.clone().add(u), a.clone().addScaledVector(u, 1.57), b.clone().addScaledVector(v, 1.57), b.clone().add(v));
    }
  }
  function stripe(x0, x1, y, height, z, mat, back = false) {
    const p = [[x0, y], [x1, y], [x1 - height * .22, y + height * .32],
      [x1 + height * .05, y + height * .55], [x1 - height * .1, y + height], [x0, y + height]];
    face(mat, p, z, 1, back);
    for (let i = 0; i < (x1-x0)*25; i++) {
      const x = range(x0 + .02, x1 - .02);
      const v = rand() < .5 ? y : y + height;
      const h = range(.045, .32) * height * (v === y ? 1 : -1);
      face(render, [[x-.013, v], [x+.008, v+h], [x+.014, v+.38*h], [x+.018, v]],
        z + (back ? -.00067 : .00067), 1, back);
    }
  }
  function socket(x, y, z, radius, back = false) {
    const sign = back ? -1 : 1;
    const ring = (size, e) => Array.from({length: 10}, (_, k) => {
      const a = sign*k*tau/10;
      return V(x+radius*size*Math.cos(a), y+radius*size*Math.sin(a), z+sign*e);
    });
    const outer = ring(1.28, .0006), rim = ring(1, .005), inside = ring(.68, .002);
    for (let i = 0; i < 10; i++) {
      const j = (i+1)%10;
      quad(i < 5 ? stone : chalk, outer[i], outer[j], rim[j], rim[i]);
      quad(i < 5 ? dark : stone, rim[i], rim[j], inside[j], inside[i]);
      tri(crack, inside[i], inside[j], V(x,y,z+.001*sign));
    }
  }

  // Continuous, slightly skewed rolled ribs follow each bend in the steel.
  function bar(points, radius = .022, ribbed = true) {
    const curve = new T.CatmullRomCurve3(points.map(p => V(...p)));
    const length = curve.getLength();
    const count = Math.max(4, Math.ceil(length / (ribbed ? radius * 2.12 : .013)));
    const frames = curve.computeFrenetFrames(count, false);
    const sides = ribbed ? 8 : 6;
    const rows = [];
    for (let i = 0; i <= count; i++) {
      const basis = frames.normals[i], binormal = frames.binormals[i], tangent = frames.tangents[i];
      const p = curve.getPointAt(i/count);
      const profile = ribbed && i < count ? [[0,1], [.60,1], [.73,1.19], [.86,1.19]] : [[0,1]];
      for (const [offset, scale] of profile) {
        const ring = [];
        for (let k = 0; k < sides; k++) {
          const a = tau*k/sides, r = radius*scale;
          const skew = ribbed && i !== 0 && i !== count ? .22*radius*Math.cos(a) : 0;
          ring.push(p.clone().addScaledVector(basis, r*Math.cos(a))
            .addScaledVector(binormal, r*Math.sin(a)).addScaledVector(tangent, offset*length/count + skew));
        }
        rows.push(ring);
      }
    }
    for (let i = 0; i < rows.length-1; i++) {
      const a = rows[i], b = rows[i+1];
      const mat = ribbed ? (i%4 === 2 ? rust : i%4 === 1 ? wire : iron) : wire;
      for (let k = 0; k < sides; k++) {
        const j = (k+1)%sides;
        quad(mat, a[k], a[j], b[j], b[k], range(.76, 1.09));
      }
    }
    const end = rows[rows.length-1];
    for (let k = 1; k < sides-1; k++) {
      tri(iron, rows[0][0], rows[0][k+1], rows[0][k]);
      tri(broken, end[0], end[k], end[k+1]);
    }
  }

  section([[-.79,-.01],[.58,-.01],[.77,.22],[.67,.315],[.714,.476],
    [.554,.53],[.49,.74],[.343,.775],[.371,.985],[.206,1.05],[.132,1.19],
    [-.075,1.112],[-.255,1.265],[-.393,1.235],[-.536,1.385],[-.714,1.326],[-.79,1.21]],
    .48, .98, [0,16]);
  for (const side of [1,-1]) {
    const back = side < 0;
    stripe(-.79,.488,.498,.145,.241*side,paint,back);
    stripe(-.79,.459,.662,.043,.241*side,trim,back);
    socket(-.59,1.018,.24*side,.043,back);
    socket(.098,.876,.24*side,.038,back);
    socket(-.59,.287,.24*side,.043,back);
  }
  fissure([[-.265,1.25],[-.298,1.13],[-.259,1.056],[-.328,.926],[-.295,.727],
    [-.393,.58],[-.372,.475],[-.459,.343]],.24,.018);
  fissure([[-.327,.925],[-.206,.891],[-.169,.773],[-.085,.734]],.2403,.009);
  fissure([[.35,.79],[.254,.739],[.148,.697],[.079,.57],[.098,.497],[-.065,.398]],.24,.014);
  fissure([[-.26,1.25],[-.166,1.085],[-.227,1.011],[-.163,.849],[-.225,.713],[-.143,.535]],-.24,.016,true);
  fissure([[.476,.73],[.403,.655],[.19,.589],[.201,.434],[.048,.38]],-.24,.014,true);
  bar([[-.69,1.13,-.055],[-.687,1.455,-.062],[-.625,1.596,-.1],[-.456,1.653,-.13],
    [-.361,1.59,-.115],[-.386,1.39,-.067],[-.388,1.09,-.062]], .024);
  bar([[-.098,.998,.108],[-.094,1.215,.097],[-.024,1.42,.062],[.002,1.66,.005],[.114,1.91,.034]],.025);
  bar([[.158,.935,-.096],[.212,1.201,-.087],[.411,1.366,-.046],[.674,1.437,.065],[.811,1.383,.149]],.024);
  bar([[-.284,1.465,.003],[-.031,1.416,.018],[.186,1.412,.015],[.411,1.366,-.003],[.553,1.276,-.038]],.018);
  bar([[.48,.598,.045],[.655,.692,-.025],[.875,.842,-.017],[1.057,.859,.073],[1.323,1.061,.09]],.022);
  bar([[.324,.821,-.108],[.537,.904,-.118],[.696,1.063,-.083],[.769,1.047,-.039]],.021);
  for (const [x, y, z] of [[-.024,1.422,.04],[.409,1.365,-.024]]) {
    const tie = [];
    for (let k = 0; k <= 24; k++) {
      const a = k*tau/11, d = (k-12)*.00094;
      tie.push([x+.035*Math.cos(a)+d,y+.035*Math.cos(a)-d,z+.059*Math.sin(a)]);
    }
    bar(tie,.0058,false);
  }
  finish('Upright wall and twisted reinforcement', -.39, -.238, -.126, -.21, -.055);

  section([[-.682,-.295],[-.44,-.348],[-.192,-.264],[.052,-.36],[.572,-.36],[.676,-.244],
    [.676,.276],[.532,.37],[.213,.318],[.119,.405],[-.218,.401],[-.259,.321],[-.49,.211],
    [-.478,.086],[-.645,.008]], .369, .91, [3,5]);
  stripe(-.404,.653,-.129,.132,.1855,paint);
  stripe(-.422,.653,.023,.043,.1855,trim);
  socket(.462,.19,.1845,.033);
  fissure([[-.19,-.253],[-.145,-.114],[-.194,-.059],[-.018,.061],[-.049,.19],[.081,.286]],.1845,.014);
  bar([[-.42,-.109,-.027],[-.715,-.095,-.035],[-.931,-.005,-.008],[-1.028,.065,.063]],.021);
  finish('Dropped section with safety stripe', .603, .297, -.99, .306, -.52);

  section([[-.59,-.145],[-.426,-.286],[.15,-.286],[.22,-.211],[.411,-.252],[.557,-.036],
    [.408,.126],[.266,.123],[.15,.286],[-.436,.286],[-.427,.18],[-.568,.133]], .318, .84,[1,8]);
  socket(-.293,.085,.159,.034);
  fissure([[.139,.272],[.057,.161],[.098,.107],[-.065,-.022],[-.081,-.198]],.159,.013);
  bar([[.291,-.131,.037],[.568,-.115,.028],[.786,-.192,.028],[.948,-.222,-.018]],.019);
  finish('Face-down lintel fragment', -.619, .51, -1.252, -.28, -.26);

  section([[-.414,-.239],[.228,-.239],[.411,-.058],[.379,.167],[.306,.248],
    [.16,.183],[-.081,.304],[-.333,.277],[-.443,.139]],.302,.82,[0]);
  bar([[.195,.096,.013],[.505,.087,.029],[.666,.131,.075],[.758,.22,.073]],.0175);
  finish('Spalled footing', .551, -.39, -.451, 1.81, .222);

  // Loose chunks, dust drifts and a fan of increasingly small debris.
  function shard(x, z, width, length, h, angle, palette, levels = 3) {
    const count = Math.floor(range(5,8));
    const rings = [];
    const c = Math.cos(angle), s = Math.sin(angle);
    const outline = Array.from({length: count}, (_, k) => {
      const a = (k + range(-.18,.18))*tau/count;
      const u = width * Math.cos(a)*range(.73,1.12);
      const v = length * Math.sin(a)*range(.73,1.12);
      return [u*c+v*s,-v*c+u*s];
    });
    const dx = range(-.28,.28)*width, dz = range(-.26,.26)*length;
    for (let level = 0; level < levels; level++) {
      const t = level / (levels-1);
      rings.push(outline.map(([u,v]) => {
        const r = level === levels-1 ? range(.39,.71) : level === 0 ? .88 : range(.98,1.12);
        return V(x + u*r + t*dx, t*h*range(.62,.94), z + v*r + t*dz);
      }));
    }
    const peak = V(x+dx,h,z+dz);
    const shade = range(.75,1.05);
    for (let i = 0; i < count; i++) {
      const j = (i+1)%count;
      for (let k = 0; k < levels-1; k++) {
        const a = rings[k][i], b = rings[k][j], d = rings[k+1][i], p = rings[k+1][j];
        const mat = k === 0 ? palette[0] : pick(palette);
        quad(mat,a,b,p,d,range(.72,.98)*shade,range(.83,1.09)*shade);
        if (h > .13 && k > 0) grit(a,b,p,225,.016);
      }
      tri(palette[0],rings[0][j],rings[0][i],V(x,0,z),.66);
      const last = rings[levels-1];
      tri(palette[1],last[i],last[j],peak,shade*range(.84,1.1));
    }
  }
  for (const [x,z,w,d,a] of [[-.825,.14,.78,.616,-.257],[.39,.27,.89,.709,-.36],
    [.414,-.387,.788,.622,.387],[-.702,-.49,.713,.501,.357]]) {
    shard(x,z,w,d,.074,a,[core,dust,stone]);
  }
  for (const [x,z,w,d,h,a] of [
    [-1.211,.041,.335,.29,.51,.5],[-1.222,.461,.249,.21,.24,-.52],
    [-.99,-.68,.32,.292,.373,.49],[-.51,-.667,.335,.284,.268,-.34],
    [-.01,-.61,.44,.326,.497,.71],[.876,-.278,.351,.291,.268,.93],
    [.302,.166,.481,.374,.435,-.72],[.227,.599,.313,.206,.345,-.38],
    [.806,.643,.29,.147,.19,.654],[-.063,.818,.227,.134,.162,-.7],
    [-.761,.809,.185,.093,.114,.4],[1.299,.014,.232,.158,.141,.22]
  ]) shard(x,z,w,d,h,a,[core,stone,render,stone]);
  finish('Collapsed masonry and pulverised mortar',0,0);
  for (let i = 0; i < 135; i++) {
    const a = range(0,tau);
    const size = .014 + .135 * Math.pow(rand(), 3);
    const r = range(.74,1.13) - .49*size;
    const x = r * Math.cos(a) * 1.59, z = r * Math.sin(a) * 1.085;
    const palette = pick([[core,stone],[stone,render],[stone,gravel],[dark,core],[stone,dust]]);
    shard(x,z,size,size*range(.42,.81),size*range(.34,1.11),a+rand()*3,palette, size > .067 ? 3 : 2);
  }
  finish('Chips and crushed gravel',0,0);

  const bounds = new T.Box3().setFromObject(root, true);
  const center = bounds.getCenter(new T.Vector3());
  root.children.forEach(part => {
    part.position.x -= center.x;
    part.position.z -= center.z;
  });
  root.updateMatrixWorld(true);
  return root;
}
