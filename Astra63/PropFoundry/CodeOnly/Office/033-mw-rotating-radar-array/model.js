import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.58, .34, 1];

export function setState(root, active) {
  root.getObjectByName('Azimuth carriage').rotation.y = active ? Math.PI / 2 : 0;
}

export function createProp() {
  const vec = (x, y, z) => new T.Vector3(x, y, z);
  const up = vec(0, 1, 0), front = vec(0, 0, 1), side = vec(1, 0, 0);
  const pi = Math.PI;
  const mix = (a, b, t) => a.clone().lerp(b, t);
  const group = (name, parent) => {
    const node = new T.Group();
    node.name = name;
    parent?.add(node);
    return node;
  };
  const root = group('Horizon rotating radar');
  const fixed = group('Fixed drive housing', root);
  const rot = group('Azimuth carriage', root);
  const material = (name, color, metalness = .26, roughness = .56, emit = 0) =>
    new T.MeshStandardMaterial({ name, color, metalness, roughness, emissive: color, emissiveIntensity: emit });
  const black = material('Rubber', 0x1e292e, .06, .8);
  const inset = material('Recesses', 0x121b1e, .2, .76);
  const steel = material('Blued steel', 0x35444a, .50, .46);
  const zinc = material('Galvanized edges', 0xa7b1ae, .68, .36);
  const alloy = material('Antenna mesh', 0x7f908c, .49, .49);
  const forest = material('Pine enamel', 0x3f5044);
  const olive = material('Ranger enamel', 0x697a52);
  const sage = material('Sun-worn green', 0x91a16d);
  const bone = material('Identification bands', 0xeee1bb, .17, .5);
  const orange = material('Oxide lacquer', 0xca4823, .21, .48);
  const amber = material('Safety ochre', 0xf0a137);
  const red = material('Signal red', 0xe82e17, .08, .22, .38);
  const light = material('Status glass', 0x5fdaca, .12, .19, .44);

  // Keep each mechanism separate while batching the small repetitive parts.
  const batches = new Map();
  function add(parent, m, geom, center, q) {
    if (q) geom.applyQuaternion(q);
    if (center) geom.translate(center.x, center.y, center.z);
    if (!batches.has(parent)) batches.set(parent, new Map());
    const mats = batches.get(parent);
    if (!mats.has(m)) mats.set(m, []);
    mats.get(m).push(geom.index ? geom.toNonIndexed() : geom);
  }
  function box(p, m, c, w, h, d, bevel = 0, yaw = 0) {
    const g = bevel ? new RoundedBoxGeometry(w, h, d, 1, bevel) : new T.BoxGeometry(w, h, d);
    add(p, m, g.rotateY(yaw), c);
  }
  function drum(p, m, c, r, length, axis = up, sides = 16, top = r) {
    const g = new T.CylinderGeometry(top, r, length, sides).rotateY(pi / sides);
    add(p, m, g, c, new T.Quaternion().setFromUnitVectors(up, axis));
  }
  function hose(p, m, path, r, segments = 18) {
    const curve = new T.CatmullRomCurve3(path);
    add(p, m, new T.TubeGeometry(curve, segments, r, 7, false));
  }

  // Sweep a rectangular or chamfered section along a curved beam. Preserve
  // hard corners on the rails and use separate perimeter and end-cap UVs.
  function rail(p, m, path, w, d = w, k = 0, ref = front) {
    const a = w / 2, b = d / 2;
    const section = k ? [
      [-a + k, -b], [a - k, -b], [a, -b + k], [a, b - k],
      [a - k, b], [-a + k, b], [-a, b - k], [-a, -b + k]
    ] : [[-a, -b], [a, -b], [a, b], [-a, b]];
    const n = section.length;
    const pos = [], uv = [];
    function point(v, u, t) {
      pos.push(v.x, v.y, v.z);
      uv.push(u, t);
    }
    const rings = path.map((v, i) => {
      const tangent = path[Math.min(path.length-1, i+1)].clone().sub(path[Math.max(0, i-1)]).normalize();
      const ux = ref.clone().cross(tangent).normalize();
      const uy = tangent.clone().cross(ux);
      return section.map(([x, y]) => v.clone().addScaledVector(ux, x).addScaledVector(uy, y));
    });
    const last = rings.length-1;
    for (let i = 0; i < last; i++) {
      for (let j = 0; j < n; j++) {
        const q = (j+1) % n;
        const u = i/last, v = (i+1)/last, s = j/n, t = (j+1)/n;
        point(rings[i][j],u,s); point(rings[i][q],u,t); point(rings[i+1][q],v,t);
        point(rings[i][j],u,s); point(rings[i+1][q],v,t); point(rings[i+1][j],v,s);
      }
    }
    for (let j = 1; j < n-1; j++) {
      for (const [i, order] of [[0,[0,j+1,j]], [last,[0,j,j+1]]]) {
        for (const f of order) point(rings[i][f], .5+section[f][0]/w, .5+section[f][1]/d);
      }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv,2));
    geo.computeVertexNormals();
    add(p,m,geo);
  }

  const foot = group('Jack shoes and anchors', fixed);
  const drive = group('Ventilated motor cabinet', fixed);
  const crown = group('Slew ring', rot);
  const mast = group('Elevation yoke', rot);
  const dish = group('Clipped parabolic reflector', rot);
  const rim = group('Armoured perimeter', dish);
  const mesh = group('Reflector lattice', dish);
  const truss = group('Rear trusses', dish);
  const feed = group('Feed boom', rot);
  const horn = group('Receiver and shroud', rot);

  const polar = (angle, r, h, t = 0) => vec(Math.sin(angle)*r + Math.cos(angle)*t, h,
                                           Math.cos(angle)*r - Math.sin(angle)*t);
  const ring = (node, m, r, y0, y1, cap = r, sides = 16) =>
    drum(node, m, vec(0,(y0+y1)/2,0), r, y1-y0, up, sides, cap);
  ring(foot, black, 1.15, .03, .139, 1.15, 8);
  ring(foot, forest, 1.23, .139, .298, 1.23, 8);
  ring(foot, olive, 1.23, .298, .38, 1.128, 8);
  ring(drive, steel, 1.085, .38, .46, 1.085, 8);
  ring(drive, olive, 1.11, .46, 1.311, 1.11, 8);
  ring(drive, forest, 1.133, 1.311, 1.408, 1.133, 8);
  ring(drive, olive, 1.133, 1.408, 1.552, .928, 8);
  ring(drive, black, .83, 1.55, 1.638, .83, 24);
  ring(drive, zinc, .817, 1.638, 1.702, .817, 24);
  ring(drive, black, .83, 1.702, 1.754, .83, 24);
  ring(crown, steel, .875, 1.754, 1.912, .875, 32);
  ring(crown, forest, .922, 1.912, 1.994, .922, 16);
  ring(crown, olive, .922, 1.994, 2.081, .816, 16);
  ring(crown, steel, .707, 2.081, 2.164, .67, 12);
  for (let i=0; i<16; i++) {
    const a = i*pi/8;
    const b = polar(a-.084, .875, 1.776);
    const c = polar(a+.012, .875, 1.89);
    rail(crown, amber, [b,c], .102, .024, 0, polar(a,1,0));
    drum(crown,zinc,polar(a,.754,2.091),.035,.031,up,6);
  }
  for (let i=0; i<8; i++) {
    const a = i*pi/4;
    const at = (r,h,t) => polar(a,r,h,t);
    const face = (m,r,h,t,w,y,d,bevel) => box(drive,m,at(r,h,t),w,y,d,bevel,a);
    if (i%2) {
      const c = at(1.392,.105);
      drum(foot,black,at(1.392,.046),.288,.092,up,8);
      drum(foot,steel,c,.318,.115,up,8,.305);
      box(foot,olive,at(1.231,.241),.458,.187,.811,.039,a);
      rail(foot,forest,[at(.931,.614),at(1.417,.304)],.213,.27,.032,up);
      box(foot,bone,at(1.578,.238),.47,.102,.142,.011,a);
      drum(foot,steel,at(1.504,.357),.108,.063,up,8);
      drum(foot,zinc,at(1.504,.413),.076,.075,up,6);
    }
    face(forest,1.033,.889,0,.762,.735,.051,.023);
    if (i%2 === 0) {
      face(olive,1.066,.887,0,.682,.645,.071,.024);
      face(steel,1.107,.891,.202,.107,.273,.052);
      face(zinc,1.153,.881,.201,.052,.167,.055);
      if (i%4 === 0) {
        face(forest,1.103,.981,-.077,.346,.204,.035);
        face(black,1.123,.976,-.077,.285,.139,.024);
        for (let t=0;t<3;t++) face([light,amber,alloy][t],1.143,.976,-.162+t*.084,.043,.065,.028);
      } else {
        // Sealed twin cable inlets, with the service loop carried on the door.
        const direction = at(1,0);
        for (const y of [.782,1.067]) {
          drum(drive,steel,at(1.128,y,-.082),.113,.087,direction,8);
          drum(drive,alloy,at(1.18,y,-.082),.082,.056,direction,8);
          drum(drive,amber,at(1.217,y,-.082),.067,.053,direction,8);
        }
        hose(drive,black,[at(1.218,1.067,-.082),at(1.37,1.038,-.082),
          at(1.402,.865,-.082),at(1.339,.761,-.082),at(1.22,.782,-.082)],.044,12);
      }
      for (const y of [.717,1.069]) {
        face(steel,1.111,y,-.321,.09,.135,.084);
        face(alloy,1.149,y,-.321,.052,.099,.025);
      }
      for (let j=0;j<3;j++) face(bone,1.103,.703,-.176+j*.066,.035,.076,.01);
    } else {
      face(inset,1.069,.935,0,.612,.478,.041);
      for (let j=0;j<5;j++) face(steel,1.119,.744+.091*j,0,.586,.045,.095);
      for (const s of [-1,1]) face(orange,1.062,.601,.231*s,.117,.057,.025);
    }
    for (const s of [-1,1]) drum(drive,zinc,at(1.064,1.242,s*.352),.026,.021,at(1,0),6);
  }

  // Grid coordinates deliberately span the whole dish. Both axes curve
  // continuously, with clipped outer corners and a slightly raised lower lip.
  const P = (i, j, z = 0) => vec(i*.5, 4.21 + j*.24, -.58 + 1.54*(i/8)**2 + .44*(j/6)**2 - .26*(j/6) + z);
  const span = (a,b,n,fn) => Array.from({length:n+1}, (_,i) => fn(a+(b-a)*i/n));
  const H = (lo,hi,j,z) => span(lo,hi,Math.ceil(hi-lo), i=>P(i,j,z));
  const V = (i,lo,hi,z) => span(lo,hi,Math.ceil(Math.abs(hi-lo)/2), j=>P(i,j,z));
  for (let j=-5; j<=5; j++) {
    const L = Math.abs(j)===5 ? 7.5 : 8;
    const heavy = j % 4 === 0;
    rail(mesh, heavy ? forest : alloy, H(-L,L,j, heavy ? .006 : -.031),
      heavy ? .077 : .032, heavy ? .103 : .042);
    if (heavy) rail(mesh, sage, H(-L,L,j,.062),.036,.026);
  }
  for (let i=-15; i<=15; i++) {
    const x = i/2, h = i%4===0, L = Math.abs(i)===15 ? 5 : 6;
    rail(mesh,h ? olive : zinc,V(x,-L,L,h ? .025:.009),h ? .09 : .028,h ? .114 : .036);
  }
  for (const s of [-1,1]) {
    rail(rim,olive,H(-7,7,s*6,0),.194,.241,.039);
    rail(rim,sage,H(-7,7,s*6,.117),.067,.046);
    rail(rim,olive,V(s*8,-4,4,0),.209,.254,.037);
    rail(rim,forest,V(s*8,-4,4,.116),.091,.063);
    for (const t of [-1,1]) {
      const diag = span(0,1,2,f=>P(s*(7+f),t*(6-2*f),0));
      rail(rim,orange,diag,.228,.298,.044);
      rail(rim,bone, [mix(diag[0],diag[1],.64),mix(diag[1],diag[2],.36)],.231,.313,.032);
      rail(rim,steel,H(s<0 ? -7.08:6.64,s<0 ? -6.64:7.08,t*6,0),.231,.268,.026);
      rail(rim,steel,V(s*8,t*3.27,t*4.09,0),.237,.287,.025);
      rail(rim,bone,V(s*8,t*2.71,t*3.26,0),.222,.263,.034);
    }
    for (let i=-6; i<=6; i+=2) {
      const center = P(i,s*6,.008);
      const normal = vec(-.09625*i,0,1).normalize();
      box(rim,forest,center,.195,.233,.274,.019,Math.atan2(normal.x,normal.z));
      drum(rim,zinc,center.clone().addScaledVector(normal,.15),.043,.04,normal,6);
    }
    // Each rear beam has a deep triangular web tapering towards the tips.
    const back = i => P(i, s*3, -.64 + .063*Math.abs(i));
    rail(truss,forest,span(-8,8,16,back),.111,.119,.018);
    for (let i=-8; i<8; i++) {
      const j = i%2 === 0 ? 0 : 6*s;
      const a = P(i,j,-.066), b = P(i+1,6*s-j,-.066);
      if (Math.abs(i) < 7 && Math.abs(i+1) < 7) {
        rail(truss,alloy,[a,back(i+.5),b],.053,.047);
      }
    }
    for (let i=-8;i<=8;i+=2) {
      rail(truss,steel,[P(i,0,-.051), back(i), P(i,Math.abs(i)===8?4*s:6*s,-.04)],.086,.078);
    }
  }

  box(mast,forest,vec(0,2.283,-.093),1.147,.414,1.092,.083);
  box(mast,olive,vec(0,2.487,-.183),1.221,.181,1.068,.056);
  box(mast,steel,vec(0,3.727,-.978),.636,2.912,.588,.088);
  box(mast,olive,vec(0,4.058,-1.087),.715,1.85,.431,.061);
  box(mast,forest,vec(0,4.079,-1.302),.582,1.237,.133,.031);
  for (let i=0;i<7;i++) box(mast,steel,vec(0,3.702+i*.124,-1.383),.433,.047,.085);
  for (const s of [-1,1]) {
    const pivot = vec(.497*s,3.373,-.887);
    const n = vec(s,0,0);
    rail(mast,olive,[vec(.435*s,2.385,.098),pivot],.407,.281,.05,side);
    rail(mast,forest,[vec(.435*s,2.381,-.469),pivot],.293,.288,.041,side);
    drum(mast,forest,pivot,.365,.351,n,12);
    drum(mast,steel,pivot.clone().addScaledVector(n,.206),.278,.107,n,16);
    drum(mast,zinc,pivot.clone().addScaledVector(n,.272),.201,.058,n,12);
    drum(mast,olive,pivot.clone().addScaledVector(n,.314),.153,.067,n,8);
    rail(mast,forest,[pivot,P(4*s,3,-.389)],.166,.148,.024);
    hose(mast,black,[vec(.41*s,2.273,-.598),vec(.59*s,2.404,-1.027),
      vec(.46*s,2.886,-1.431),vec(.165*s,3.311,-1.197)],.062);
    box(mast,amber,vec(.192*s,3.337,-1.24),.166,.138,.161,.019);
    const rootPoint=P(s*3,-6,.007), end=vec(s*.261,3.923,2.091);
    rail(feed,olive,[rootPoint,end],.148,.162,.028,up);
    rail(feed,steel,[P(s*5,0,.012),end],.089,.088,0,up);
    for (const [a,b] of [[rootPoint,end],[P(s*5,0,.012),end]]) {
      rail(feed,forest,[mix(a,b,-.012),mix(a,b,.129)],.198,.197,.026,up);
      rail(feed,bone,[mix(a,b,.129),mix(a,b,.18)],.178,.174,.012,up);
      rail(feed,amber,[mix(a,b,.836),mix(a,b,.893)],.177,.175,.018,up);
      rail(feed,steel,[mix(a,b,.893),mix(a,b,1.02)],.197,.193,.024,up);
    }
    rail(feed,forest,[P(s*3,-6,-.05),vec(.215*s,2.509,.087)],.177,.164,.023);
  }
  const arm = [vec(0,2.33,.298),vec(0,2.84,1.395),vec(0,3.841,2.072)];
  rail(feed,forest,arm,.219,.27,.044,side);
  for (const s of [-1,1]) {
    const elbow = arm[1].clone().addScaledVector(side,.142*s);
    drum(feed,steel,elbow,.174,.109,vec(s,0,0),10);
    drum(feed,zinc,elbow.clone().addScaledVector(side,.076*s),.087,.061,vec(s,0,0),6);
  }
  hose(feed,black,[vec(.276,2.32,.399),vec(.252,2.401,1.075),vec(.258,2.678,1.523),
    vec(.264,3.236,1.936),vec(.236,3.652,2.254),vec(.195,3.94,2.235)],.045);
  const lens = (m,z,r,len,cap=r,n=12) => drum(horn,m,vec(0,4.102,z),r,len,front,n,cap);
  lens(steel,1.712,.336,.383,.224);
  lens(alloy,1.493,.365,.088);
  lens(inset,1.443,.299,.032);
  lens(light,1.419,.172,.032);
  lens(amber,1.862,.247,.122);
  box(horn,forest,vec(0,4.091,2.121),.727,.611,.468,.074);
  box(horn,olive,vec(0,4.125,2.291),.766,.621,.205,.051);
  lens(black,2.398,.259,.096);
  lens(zinc,2.461,.215,.072,.194);
  lens(forest,2.512,.153,.069);
  lens(orange,2.55,.107,.049,.099,8);
  for (const s of [-1,1]) {
    for (const t of [-1,1]) drum(horn,zinc,vec(.283*s,4.125+.217*t,2.4),.033,.041,front,6);
  }
  box(horn,bone,vec(0,4.414,2.152),.419,.067,.317,.019);
  const lamp = group('Obstruction beacon',rot);
  for (const [m,r,y,h] of [[forest,.18,5.802,.112],[black,.15,5.894,.086],
    [red,.123,6.015,.166],[steel,.142,6.106,.038],[orange,.094,6.138,.032]]) {
    drum(lamp,m,vec(0,y,-.4),r,h,up,12);
  }
  for (const a of [0,pi*.5,pi,pi*1.5]) {
    drum(lamp,steel,polar(a,.128,6.012).add(vec(0,0,-.4)),.012,.179,up,6);
  }

  for (const [parent, materials] of batches) {
    for (const [mat, pieces] of materials) {
      const model = new T.Mesh(mergeGeometries(pieces,false),mat);
      model.name = parent.name + ' · ' + mat.name;
      parent.add(model);
    }
  }
  return root;
}
