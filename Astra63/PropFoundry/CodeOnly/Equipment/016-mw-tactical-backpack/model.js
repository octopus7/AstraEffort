import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.74, .405, 1];

export function setState(root, active) {
  root.getObjectByName('Storm flap hinge').rotation.x = active ? -1.37 : 0;
}

export function createProp() {
  // Design dimensions in millimetres. Bake into metres when joining the sewing details.
  const root = new T.Group();
  root.name = 'Ridgeline field rucksack';
  const pi = Math.PI;
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const fabric = (name, color, roughness = .91, metalness = 0) =>
    new T.MeshStandardMaterial({name, color, roughness, metalness});
  const olive = fabric('Loden canvas', 0x64704f);
  const sage = fabric('Faded sage', 0x818b63);
  const pine = fabric('Reinforced canvas', 0x414e3d);
  const seam = fabric('Forest binding', 0x303d32);
  const shadow = fabric('Pocket lining', 0x1e2926);
  const moss = fabric('Olive tape', 0x535e45);
  const wheat = fabric('Coyote webbing', 0xa18a5d);
  const selvage = fabric('Selvage thread', 0xc3ad79);
  const blanket = fabric('Sand wool', 0xc2a678);
  const felt = fabric('Wool fold', 0x886a49);
  const ivory = fabric('Pale embroidery', 0xf1e3bc);
  const black = fabric('Neoprene', 0x23292a);
  const resin = fabric('Charcoal buckles', 0x343c3c, .58);
  const steel = fabric('Weathered steel', 0x566366, .47, .42);
  const aluminum = fabric('Nickel hardware', 0xabbaaf, .34, .69);
  const enamel = fabric('Deep teal enamel', 0x34606a, .44, .23);
  const amber = fabric('Amber thread', 0xf5a33c);
  const ember = fabric('Vermilion', 0xd34c24, .56, .1);
  function section(name, parent = root) {
    const group = new T.Group();
    group.name = name;
    parent.add(group);
    return group;
  }
  function mesh(group, material, geom, x = 0, y = 0, z = 0) {
    const part = new T.Mesh(geom, material);
    part.position.set(x, y, z);
    group.add(part);
    return part;
  }
  function pad(g, m, x, y, z, w, h, d, r = 0) {
    r = Math.min(r, .48 * Math.min(w,h,d));
    return mesh(g, m, r > 2 ? new RoundedBoxGeometry(w, h, d, 1, r) :
      new T.BoxGeometry(w, h, d), x, y, z);
  }
  function cylinder(g, m, x, y, z, top, bottom, h, n = 12) {
    return mesh(g, m, new T.CylinderGeometry(top, bottom, h, n), x, y, z);
  }
  function cord(g, m, points, radius, closed = false, steps = closed ? 1 : 2, sides = 5) {
    const curve = new T.CatmullRomCurve3(points.map(p => p.isVector3 ? p : V(...p)), closed);
    // Stitch at the contour vertices so the binding follows even the tight corners.
    if (closed || steps === 1) {
      curve.getPointAt = curve.getPoint;
      curve.getTangentAt = curve.getTangent;
    }
    return mesh(g, m, new T.TubeGeometry(curve, points.length * steps, radius, sides, closed));
  }
  // Loft the actual contours of the textile. Share normals across the UV seam.
  function loft(g, mat, rings, ends = true) {
    const count = rings[0].length, pos = [], uv = [], indices = [];
    rings.forEach((ring, i) => {
      for (let j = 0; j <= count; j++) {
        pos.push(...ring[j % count].toArray());
        uv.push(j / count, i / (rings.length - 1));
        const a = i * (count + 1) + j;
        if (i && j) indices.push(a - count - 2, a - 1, a - count - 1, a - count - 1, a - 1, a);
      }
    });
    if (ends) for (const first of ends === 'last' ? [false] : [true, false]) {
      const ring = first ? rings[0] : rings.at(-1), c = pos.length / 3;
      pos.push(...ring.reduce((s, p) => s.add(p), V(0, 0, 0)).divideScalar(count).toArray());
      uv.push(.5, .5);
      ring.forEach((p, j) => {
        const a = c + 1 + j, b = c + 1 + (j + 1) % count, t = 2 * pi * j / count;
        pos.push(...p.toArray());
        uv.push(.5 + .5 * Math.cos(t), .5 + .5 * Math.sin(t));
        indices.push(...(first ? [c, a, b] : [c, b, a]));
      });
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    const norms = geo.attributes.normal;
    rings.forEach((ring, i) => {
      const a = (count + 1) * i, b = a + count;
      const v = V().fromBufferAttribute(norms, a).add(V().fromBufferAttribute(norms, b)).normalize();
      for (const k of [a, b]) norms.setXYZ(k, v.x, v.y, v.z);
    });
    return mesh(g, mat, geo);
  }
  function contour(x, y, z, w, d, r, fullness = 2, wrinkle = 0) {
    const points = [];
    for (let i = 0; i < 4; i++) {
      const cx = (w / 2 - r) * (i === 0 || i === 3 ? 1 : -1);
      const cz = (d / 2 - r) * (i < 2 ? 1 : -1);
      for (let j = 0; j <= 3; j++) {
        const a = (i + j / 3) * pi / 2;
        points.push(V(x + cx + r * Math.cos(a), y, z + cz + r * Math.sin(a)));
      }
      for (let k = 1; k < 4; k++) {
        const a = k / 4, puff = fullness * Math.sin(pi * a);
        const p = points.at(-k).clone();
        if (i % 2) { p.z -= 2 * cz * a; p.x += Math.sign(cx) * puff; }
        else { p.x -= 2 * cx * a; p.z += Math.sign(cz) * puff; }
        p.y += wrinkle * Math.sin(k * 2.4 + i + y * .03);
        points.push(p);
      }
    }
    return points;
  }
  const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1);
  // The shoulder pads and webbing follow bent paths with tapered cross sections.
  function strap(g, mat, path, axis, width, depth, trim = null) {
    const centers = path.map(p => V(...p)), edges = [[], []];
    const rings = centers.map((p, i) => {
      const along = centers[Math.min(i + 1, path.length - 1)].clone()
        .sub(centers[Math.max(0, i - 1)]).normalize();
      const n = axis.clone().cross(along).normalize();
      const w = along.clone().cross(n).normalize();
      const hw = (path[i][3] ?? width) / 2, hd = (path[i][4] ?? depth) / 2;
      const r = Math.min(hd * .55, hw * .22);
      const point = (a, b) => p.clone().addScaledVector(w, a).addScaledVector(n, b);
      edges[0].push(point(-hw + 2.6, hd));
      edges[1].push(point(hw - 2.6, hd));
      return [[hw,hd-r],[hw-r,hd],[-hw+r,hd],[-hw,hd-r],[-hw,-hd+r],
        [-hw+r,-hd],[hw-r,-hd],[hw,-hd+r]].map(([a,b]) => point(a,b));
    });
    loft(g, mat, rings);
    if (trim) for (const edge of edges) cord(g, trim, edge, .75, false, 1, 4);
  }

  const sack = section('Gusseted pack and reinforced foot');
  const body = [
    [0,277,182,47], [6,305,205,49], [23,338,234,54], [48,346,240,53],
    [64,338,234,52], [96,347,237,54], [169,351,242,54], [216,341,232,49],
    [231,337,227,49], [271,347,236,52], [319,350,237,55], [352,339,226,50],
    [375,343,233,53], [433,346,240,55], [471,329,227,53], [492,317,216,50]
  ].map(([y,w,d,r], i) => contour(0,y,0,w,d,r, i === 0 ? 0 : 4, i < 3 ? 0 : 4));
  loft(sack, pine, body.slice(0,5));
  loft(sack, olive, body.slice(4), false);
  cord(sack, seam, body[4], 3, true);
  for (const side of [-1,1]) {
    cord(sack, moss, body.slice(3).map(row => row[side === 1 ? 2 : 8]), 3);
    cord(sack, pine, body.slice(3).map(row => row[side === 1 ? 22 : 16]), 3);
    pad(sack, seam, side*95, 8, 0, 45, 15, 175, 6);
  }
  const inside = section('Drawcord throat and packed field kit');
  const lip = contour(0,496,0,302,203,48,4,2);
  loft(inside, pine, [body.at(-1), lip, contour(0,490,0,292,193,47)], false);
  cord(inside, wheat, lip, 3.4, true);
  loft(inside, shadow, [contour(0,490,0,292,193,47), contour(0,457,0,292,191,43),
    contour(0,399,0,289,188,43)], 'last');
  pad(inside, felt, -37,444,0,194,74,164,28);
  pad(inside, blanket, -39,467,0,183,39,150,18);
  for (const z of [-35,35]) pad(inside, pine, -39,471,z,187,34,23,7);
  pad(inside, steel, 91,457,0,75,51,144,17);
  pad(inside, resin, 91,481,0,62,8,126,3);
  pad(inside, amber, 91,485,29,43,3,17,1);
  for (const side of [-1,1]) {
    cord(inside, wheat, [[side*15,496,105],[side*10,486,116],[side*5,469,124],
      [side*9,437,125],[side*18,444,124],[side*4,469,124]],2.5);
  }
  pad(inside, resin, 0,468,125,27,14,10,4);

  const hinge = section('Storm flap hinge');
  const lid = section('Padded storm flap', hinge);
  function hood(y, w, d, r, drop) {
    return contour(0, y, 5, w,d,r, 3,1.5).map(p => {
      const nose = Math.max(0, (p.z - 4) / (d * .5 + 4));
      p.y -= drop * nose * nose * (.78 + .22 * (1 - (2 * p.x / w)**2));
      return p;
    });
  }
  const shell = [
    hood(508,289,192,43,0), hood(498,328,231,49,8),
    hood(483,348,249,50,91), hood(481,360,265,48,94),
    hood(490,365,268,48,91), hood(507,366,269,50,57),
    hood(519,352,251,50,24), hood(532,330,217,46,5), hood(538,291,178,44,0)
  ];
  loft(lid, sage, shell);
  cord(lid, seam, shell[3], 4.5, true);
  cord(lid, moss, shell[4], 2.1, true);
  pad(lid, pine, 0,507,2,243,11,144,5);
  pad(lid, olive, 0,502,4,223,7,130,3);
  pad(lid, seam, 0,497,-31,212,4,8,1);
  pad(lid, ember, 79,494,-29,29,5,12,2).rotation.y = .24;
  // The rear grab loop folds away with the hood.
  strap(lid, pine, [[-78,500,-113],[-75,513,-139],[-62,526,-155],[-39,529,-160],
    [39,529,-160],[62,526,-155],[75,513,-139],[78,500,-113]],Y,22,8);
  pad(lid, black, 0,529,-160,90,25,15,6);

  const badge = section('Embroidered summit patch', hinge);
  pad(badge, seam, 0,445,140,110,57,10,5);
  pad(badge, moss, 0,445,145,103,51,4,2);
  pad(badge, pine, 0,445,147,97,45,2,1);
  const peak = new T.Shape();
  peak.moveTo(-39,-13); peak.lineTo(-11,17); peak.lineTo(3,3); peak.lineTo(14,12);
  peak.lineTo(39,-13); peak.lineTo(27,-13); peak.lineTo(14,0); peak.lineTo(9,-5);
  peak.lineTo(16,-13); peak.lineTo(4,-13); peak.lineTo(-11,3); peak.lineTo(-26,-13);
  peak.closePath();
  mesh(badge, ivory, new T.ExtrudeGeometry(peak,{depth:1.5,bevelEnabled:false}),0,444,147.6);
  cylinder(badge, amber, 31,456,148,5.5,5.5,2).rotation.x = pi/2;

  const roll = section('Rolled wool bedroll', hinge);
  const ry = 607, rz = -3;
  function rollRing(x, radius) {
    return Array.from({length:28}, (_, i) => {
      const a = i/14*pi, radiusAtFold = radius + Math.sin(3*a+x*.012)*1.12 + Math.cos(7*a+x*.008)*.83;
      return V(x,ry-radiusAtFold*Math.cos(a),rz+1.04*radiusAtFold*Math.sin(a));
    });
  }
  const folds = [[-222,63],[-219,69],[-211,73],[-186,75],[-154,72],[-134,71],
    [-123,68],[-95,68],[-81,72],[-36,74],[5,73],[46,75],[82,71],[95,68],
    [123,68],[138,72],[174,74],[199,73],[214,72],[219,69],[222,64]];
  loft(roll, blanket, folds.map(([x,r]) => rollRing(x,r)));
  for (const side of [-1,1]) {
    cord(roll, felt, rollRing(216*side,71),2.4,true);
    cord(roll, selvage, rollRing(208*side,72.8),1.6,true);
    const spiral = [];
    for (let i = 0; i <= 63; i++) {
      const t = i/63, a = t*pi*7 + .2, r = 62 - t*57;
      spiral.push([222.3*side,ry-r*Math.cos(a),rz+r*1.04*Math.sin(a)]);
    }
    cord(roll, felt, spiral,3.4,false,1,6);
    cylinder(roll, felt, 222.7*side,ry,rz,7.2,7.2,2.8).rotation.z=pi/2;
  }
  cord(roll, felt, folds.slice(1,-1).map(([x,r]) => [x,ry-r*.46,rz+r*.929]),2.2);

  const lash = section('Bedroll lashings and quick releases', hinge);
  const web = section('Front compression straps');
  for (const sign of [-1, 1]) {
    const x = sign*109;
    const path = [[x,348,157],[x,387,151],[x,430,146],[x,464,144],
      [x,498,136],[x,516,126],[x,529,115],[x,537,96],[x,540,65],[x,547,37]];
    for (let i = 0; i <= 16; i++) {
      const a = -pi*.27 + i*pi*1.49/16;
      path.push([x,ry + Math.sin(a)*70.7,rz + Math.cos(a)*73]);
    }
    path.push([x,540,-71],[x,534,-98],[x,520,-119],[x,496,-133],[x,488,-128]);
    strap(lash, wheat, path, X,33,5,selvage);
    pad(lash, pine, x,416,149,44,15,10,3).rotation.x = -.11;
    pad(lash, resin, x,363,156,46,18,13,5);
    pad(lash, wheat, x,368,162,32,11,4,1);
    pad(lash, black, x,348,157,42,16,13,4);
    pad(lash, steel, x,348,164,17,20,5,2);
    pad(web, black, x,329,157,46,33,18,6);
    pad(web, resin, x,335,165,33,19,7,3);
    pad(web, steel, x,331,169,13,4,2);
    for (const a of [-1,1]) pad(web, steel, x+a*20,334,162,6,13,7,2);
    pad(web, wheat, x,315,163,31,10,5,2);
    strap(web, wheat, [[x,219,185],[x,225,193],[x,235,182],[x,242,161],
      [x,259,149],[x,284,149],[x,318,157]],X,30,5,selvage);
    pad(web,pine,x,220,191,38,14,14,3).rotation.set(-.63,.24*sign,0);
    pad(web, moss, x,275,151,37,13,8,2);
  }

  const sleeve = section('Shove pocket and shock cord');
  const pocket = [[213,248,30],[229,271,40],[299,265,40],
    [348,269,38],[374,276,46],[381,270,40]].map(([y,w,d])=>contour(0,y,123,w,d,14,2,2));
  loft(sleeve, moss, pocket);
  cord(sleeve, pine, pocket[4],3.6,true);
  pad(sleeve, olive,0,303,146,163,126,9,4);
  for (const side of [-1,1]) {
    for (const h of [267,311,354]) {
      pad(sleeve, pine,side*70,h,151,25,13,8,2);
      pad(sleeve, black,side*64,h,155,8,13,5,2);
    }
    cord(sleeve, black, [[side*64,267,155],[side*57,264,158],[0,287,side>0?157:164],
      [-side*62,307,158],[-side*62,314,158],[0,334,side>0?157:164],
      [side*58,355,158],[side*62,351,157],[side*8,345,160]],3.1);
  }
  pad(sleeve, resin,0,344,161,29,15,11,3);
  pad(sleeve, amber,0,344,167,13,6,3);

  const pouch = section('Front utility pouch with ladder webbing');
  const boxRows = [[41,234,65,28],[51,271,94,34],[71,291,106,36],[124,294,110,33],
    [169,289,106,35],[195,285,103,37],[208,279,97,36],[224,257,85,32],
    [235,212,60,24]].map(([y,w,d,r])=>contour(0,y,151,w,d,r,4,2));
  loft(pouch, pine, boxRows.slice(0,3));
  loft(pouch, olive, boxRows.slice(2), 'last');
  cord(pouch, moss, boxRows[2],3,true);
  cord(pouch, seam, boxRows[5],6,true);
  cord(pouch, steel, boxRows[5].map(p=>V(p.x*1.024,p.y,151+(p.z-151)*1.093)),1.9,true);
  cord(pouch, moss, boxRows[6],3.5,true);
  for (const h of [96,135,173]) {
    const row = [[136,h,194],[126,h,202]];
    for (let j = 0; j < 6; j++) {
      const x = 117-39*j;
      const f = a => 211 - a*a*.00046 - Math.abs(h-130)*.065;
      row.push([x,h,f(x)], [x-19,h,f(x-19)+4]);
      pad(pouch, pine, x, h, f(x)+1, 4,22,6);
    }
    row.push([-117,h,202],[-126,h,201],[-136,h,194]);
    strap(pouch, moss,row,Y,22,5);
  }
  for (const x of [68,91]) {
    pad(pouch, steel, x,196,206-x*.04,17,13,13,3);
    const j = x === 68 ? 4 : 11;
    cord(pouch, black, [[x-3,195,207],[x-2,181,218],[x+j,151,222],
      [x+j+4,151,222],[x+4,193,209]],2.3);
    pad(pouch, x===68 ? ember : resin,x+j,153,223,11,18,8,2).rotation.z=.15;
  }
  // Offset-gate clip hooked through one separate tab.
  const clip = section('Orange accessory clip');
  pad(clip, pine, -4,36,-5,15,26,18,2);
  cord(clip, ember, [[15,10,0],[17,24,0],[11,33,0],[-3,34,0],[-15,27,0],
    [-15,16,0],[-8,-25,0],[0,-33,0],[12,-31,0],[15,-22,0]],4.4,false,2,7);
  cord(clip, aluminum, [[15,-22,0],[14,-3,0],[15,11,0]],3.5,false,2,7);
  pad(clip, steel,14,0,0,9,13,9,2);
  clip.position.set(-78,127,220);
  clip.rotation.z=-.31;

  // Side sleeves compress against a flask and a field radio.
  const sides = section('External gear sleeves and cinches');
  for (const s of [-1,1]) {
    const x = s*207, height = s===1 ? 0 : 29;
    const shell = [[67,73,104],[76,99,135],[103,115,152],[154,111,156],
      [198,106,148],[233,111,152],[310+height,113,146],[315+height,104,136]]
      .map(([y,w,d])=>contour(x,y,4,w,d,34,2.5,2));
    loft(sides, s===1 ? sage : olive, shell);
    cord(sides, pine,shell.at(-2),4,true);
    cord(sides, moss,shell[2],2.9,true);
    for (const h of [134,265+height]) {
      const line = [[155,h,-87],[189,h,-83],[233,h,-75],[253,h,-65],[264,h,-45],
        [266,h,-20],[267,h,11],[265,h,49],[255,h,70],[234,h,81],[189,h,87],[155,h,91]];
      // From back to front, the facing edge of the right sleeve points outwards.
      if (s<0) line.reverse();
      strap(sides, pine,line.map(([a,y,z])=>[s*a,y,z]),Y,28,6);
      pad(sides, black,270*s,h,28,11,38,43,5);
      pad(sides, moss,276*s,h,29,5,24,29,2);
      pad(sides, steel,279*s,h,26,4,31,7,1);
    }
    if (s>0) {
      strap(sides, moss, [[148,337,-91],[189,347,-61],[220,351,-47],
        [238,351,-41],[258,351,-21],[264,351,5],[258,351,31],
        [238,351,51],[218,351,57],[188,347,73],[152,337,103]],Y,20,5);
      pad(sides, resin,266,351,6,10,27,22,3);
      pad(sides, amber,271,351,6,2,15,5);
    }
  }
  const flask = section('Enamel water flask');
  cylinder(flask,enamel,212,339,5,48,49,106,18);
  cylinder(flask,steel,212,389,5,48,49,8,18);
  cylinder(flask,enamel,212,398,5,33,48,14,18);
  cylinder(flask,aluminum,212,406,5,30,32,6,18);
  cylinder(flask,ember,212,412,5,33,33,8,18);
  cylinder(flask,black,212,428,5,34,35,25,18);
  cylinder(flask,resin,212,440,5,29,32,5,18);
  for (let i=0;i<12;i++) {
    const a = i*pi/6;
    pad(flask,resin,212+34*Math.sin(a),428,5+34*Math.cos(a),8,18,4).rotation.y=a;
  }
  cord(flask, ember, [[212,412,-24],[212,420,-49],[212,405,-57],
    [212,383,-36],[212,379,-30]],4,false,3);
  const radio = section('Field receiver and flexible whip');
  pad(radio, resin,-214,363,3,92,129,109,11);
  pad(radio, black,-214,420,3,95,20,111,8);
  pad(radio, steel,-260,384,4,7,52,82,3);
  for (let i=0;i<6;i++) pad(radio,black,-264,368+i*6,4,3,3,63);
  pad(radio, ember,-213,392,58,44,12,6,2);
  for (const z of [9,40]) {
    cylinder(radio, steel,-228,431,z,13,14,8);
    cylinder(radio, black,-228,441,z,10,12,15);
    pad(radio, ivory,-225,449,z,8,2,2);
  }
  cylinder(radio,black,-234,435,-32,12,16,26);
  cylinder(radio,steel,-234,449,-32,10,11,9);
  cord(radio, black, [[-234,452,-32],[-236,483,-32],[-245,534,-35],
    [-251,584,-42]],5.8,false,3,8);
  cylinder(radio, resin,-251,584,-42,6,7,15,8).rotation.z=.12;

  const back = section('Ventilated back panel');
  pad(back,pine,0,258,-115,275,411,40,18);
  for (const s of [-1,1]) {
    for (const [h,w] of [[130,105],[234,95],[337,106]]) {
      pad(back,black,s*66,h,-137,w,92,33,16).rotation.z=.12*s;
      pad(back,seam,s*66,h,-151,w-12,74,12,5).rotation.z=.12*s;
    }
  }
  const harness = section('Contoured shoulder harness');
  for (const s of [-1,1]) {
    const line = [[47,452,-116,70,24],[48,463,-147,72,26],[54,459,-179,72,25],
      [62,441,-201,72,24],[69,406,-213,70,24],[77,361,-222,65,22],
      [82,303,-228,60,22],[82,253,-230,55,21],[76,206,-221,53,21],
      [78,182,-213,46,18],[83,162,-201,33,13]];
    const curve = line.map(([x,y,z,w,h])=>[x*s,y,z,w,h]);
    strap(harness, black,curve,X,63,22);
    const facing = curve.map(([x,y,z,w],i) => [x,y+(i<3 ? 9 : 0), z-(i<2 ? 1 : 9),w-6]);
    strap(harness,olive,facing,X,60,11);
    const midline = curve.slice(3).map(([x,y,z],i)=>[x,y,z-(i<3 ? 17 : 15)]);
    strap(harness,wheat,midline,X,26,5);
    for (const [y,z] of [[393,-230],[331,-240],[271,-243],[212,-237]]) {
      pad(harness, pine, s*(y>380?72:80),y,z,48,18,10,3);
    }
    pad(harness,resin,s*81,184,-228,46,29,15,4).rotation.x=.36;
    pad(harness,moss,s*81,184,-235,30,13,5).rotation.x=.36;
    strap(harness, moss,[[s*80,181,-222],[s*91,153,-207],[s*107,121,-186],
      [s*127,95,-161],[s*147,82,-133],[s*157,77,-94],[s*153,77,-60]],X,29,6);
  }
  strap(harness,moss,[[-81,292,-236],[-58,292,-244],[-26,291,-245],
    [9,290,-248],[54,291,-244],[81,292,-236]],Y,21,5);
  pad(harness, black,8,290,-248,42,31,11,4);
  pad(harness, resin,11,290,-254,14,25,6,2);
  pad(harness, ember,3,290,-257,5,16,3,1);

  // Retain named parts for inspection, combining repeated detail by material in each.
  for (const g of [...root.children, ...hinge.children]) {
    if (g === hinge) continue;
    const bins = new Map();
    for (const part of g.children) {
      part.updateMatrix();
      const geo = part.geometry.index ? part.geometry.toNonIndexed() : part.geometry;
      geo.applyMatrix4(part.matrix);
      geo.scale(.001,.001,.001);
      if (!bins.has(part.material)) bins.set(part.material, []);
      bins.get(part.material).push(geo);
    }
    g.clear();
    for (const [material,geometries] of bins) {
      const merged = mesh(g, material, mergeGeometries(geometries));
      merged.name = g.name + ' / ' + material.name;
    }
    g.position.multiplyScalar(.001);
  }
  hinge.position.set(0,.487,-.117);
  for (const child of hinge.children) child.position.sub(hinge.position);
  const bounds = new T.Box3().setFromObject(root,true);
  const offset = bounds.getCenter(V());
  offset.y=bounds.min.y;
  for (const child of root.children) child.position.sub(offset);
  root.updateMatrixWorld(true);
  return root;
}
