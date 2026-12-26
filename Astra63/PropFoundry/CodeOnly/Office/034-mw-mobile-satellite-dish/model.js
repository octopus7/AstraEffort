import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.91, .414, 1];
const tau = Math.PI * 2;
const elevation = 'Dish elevation trunnion';

export function setState(root, active) {
  root.getObjectByName(elevation).rotation.x = -(active ? 72 : 38) * tau / 360;
}

export function createProp() {
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const up = V(0, 1, 0);
  const { sin, cos } = Math;
  const rot = (x, y, z) => new T.Quaternion().setFromEuler(new T.Euler(x, y, z, 'ZYX'));
  const finish = (name, color, roughness = .64, metalness = .16) =>
    new T.MeshStandardMaterial({ name, color, roughness, metalness });
  const olive = finish('Field olive', 0x697650);
  const moss = finish('Deep olive coating', 0x434f3b);
  const rim = finish('Sage edge protection', 0x919975);
  const steel = finish('Gunmetal', 0x334047, .46, .5);
  const shadow = finish('Recesses', 0x172127, .68, .24);
  const rubber = finish('Charcoal elastomer', 0x22272a, .88, 0);
  const tread = finish('Tyre shoulders', 0x35393b, .9, 0);
  const silver = finish('Machined alloy', 0xb1bbb8, .34, .65);
  const brass = finish('Anodised bronze', 0xbe955e, .41, .48);
  const orange = finish('Safety orange', 0xe77a2c, .5);
  const red = finish('Brake reflectors', 0xb53a26, .38);
  const glass = finish('Receiver window', 0x366b78, .26, .54);
  const led = finish('Link lamps', 0x5ccec3, .3, .3);
  const dishes = [0xcfcebe, 0xc1c6bb, 0xd9d6c5].map((c, i) =>
    finish('Ceramic reflector ' + (i + 1), c, .57, .2));

  const root = new T.Group();
  root.name = 'M034 Mobile Satellite Dish';
  const batches = new Map();
  function group(parent, name, x = 0, y = 0, z = 0) {
    const g = new T.Group();
    g.name = name;
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  }
  // Keep a separate batch per mechanism and finish, including the tilting assembly.
  function add(g, mat, geo, p, q) {
    if (q) geo.applyQuaternion(q);
    if (p) geo.translate(...p);
    if (!batches.has(g)) batches.set(g, new Map());
    const parts = batches.get(g);
    if (!parts.has(mat)) parts.set(mat, []);
    parts.get(mat).push(geo.index ? geo.toNonIndexed() : geo);
  }
  function box(g, mat, p, w, h, d, bevel = 0, q) {
    const geo = bevel ? new RoundedBoxGeometry(w, h, d, 1, bevel) : new T.BoxGeometry(w, h, d);
    add(g, mat, geo, p, q);
  }
  function prism(g, mat, p, loop, depth, q) {
    const shape = new T.Shape(loop.map(xy => new T.Vector2(...xy)));
    const geo = new T.ExtrudeGeometry(shape, {depth, bevelEnabled: false});
    add(g, mat, geo.translate(0, 0, -depth / 2), p, q);
  }
  function span(g, mat, a, b, w, d = 0, sides = 8) {
    const axis = V(...b).sub(V(...a));
    const h = axis.length();
    const geo = d ? new T.BoxGeometry(w, h, d) : new T.CylinderGeometry(w, w, h, sides);
    axis.normalize();
    const q = d && axis.y===0
      ? new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(V(-axis.z,0,axis.x),axis,up))
      : new T.Quaternion().setFromUnitVectors(up, axis);
    add(g, mat, geo, a.map((x,i) => (x + b[i]) / 2), q);
  }
  function cyl(g, mat, p, r, h, axis = 'y', sides = 12, top = r) {
    const q = axis === 'z' ? rot(tau / 4, 0, 0) : axis === 'x' ? rot(0, 0, -tau / 4) : null;
    add(g, mat, new T.CylinderGeometry(top, r, h, sides), p, q);
  }
  function hose(g, mat, points, r, steps = 14) {
    const path = new T.CatmullRomCurve3(points.map(p => V(...p)));
    add(g, mat, new T.TubeGeometry(path, steps, r, 6, false));
  }
  // Revolve a section in radius/depth coordinates around local Z. Flat facets
  // keep the seams and the subtle changes in panel curvature readable.
  function revolve(g, mat, profile, start = 0, sweep = tau, count = 48) {
    const pos = [], uv = [], indices = [];
    for (let i = 0; i <= count; ++i) {
      const angle = start + sweep * i / count;
      profile.forEach(([r, z], j) => {
        pos.push(r * cos(angle), r * sin(angle), z);
        uv.push(i / count, j / (profile.length - 1));
        if (i && j) {
          const a = i * profile.length + j, b = a - profile.length;
          indices.push(b-1, b, a, b-1, a, a-1);
        }
      });
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    geo.setIndex(indices);
    const facets = geo.toNonIndexed();
    facets.computeVertexNormals();
    add(g, mat, facets);
  }

  const rig = group(root, 'Deployable trailer');
  const chassis = group(rig, 'Reinforced chassis');
  const tongue = group(rig, 'Drawbar and lunette');
  const body = group(rig, 'Power cabinets');
  const mount = group(rig, 'Azimuth mount and yoke', -.21, 0, -.2);
  const tilt = group(mount, elevation, 0, 2.22, 0);
  const bowl = group(tilt, 'Segmented reflector');
  const ribs = group(tilt, 'Back frame');
  const horn = group(tilt, 'Feed horn and spider');

  // Chassis, tow triangle and protected service deck.
  for (const z of [-.6, .6]) {
    box(chassis, moss, [0,.55,z], 2.93,.215,.154,.018);
    box(chassis, steel, [0,.46,z], 2.96,.045,.205);
  }
  for (const x of [-1.29,-.26,1.27]) box(chassis, steel, [x,.545,0], .21,.15,1.45,.012);
  cyl(chassis, steel, [-.28,.412,0], .093,1.96,'z');
  box(chassis, moss, [0,.71,0], 2.98,.158,1.59,.042);
  box(chassis, olive, [0,.794,0], 3.025,.071,1.62,.017);
  box(chassis, rim, [0,.828,0], 2.95,.021,1.54);
  for (const s of [-1,1]) {
    span(tongue, moss, [1.18,.535,.62*s], [2.34,.535,0], .12,.145);
    span(tongue, olive, [1.39,.612,.51*s], [2.35,.612,0], .105,.026);
    for (const x of [-1.32,-1.04,.56,.93,1.32]) {
      cyl(chassis,silver,[x,.716,.799*s],.029,.026,'z',6);
    }
    for (const x of [-1.39,1.39]) {
      box(chassis,steel,[x,.722,.815*s],.142,.078,.04,.012);
      box(chassis,x < 0 ? red : orange,[x,.722,.841*s],.101,.046,.022);
      box(chassis,steel,[1.495*Math.sign(x),.717,.505*s],.056,.109,.345,.015);
      box(chassis,x < 0 ? red : dishes[1],[1.531*Math.sign(x),.717,.557*s],.025,.078,.166);
      box(chassis,orange,[1.531*Math.sign(x),.717,.406*s],.025,.078,.108);
    }
  }
  box(tongue, steel, [2.284,.525,0], .405,.195,.245,.03);
  box(tongue, olive, [2.238,.625,0], .286,.052,.284,.01);
  cyl(tongue, silver, [2.487,.525,0], .076,.191,'x');
  add(tongue, steel, new T.TorusGeometry(.113,.04,8,16),[2.663,.525,0],rot(tau/4,0,0));
  for (const z of [-.081,.081]) for (const x of [2.157,2.311])
    cyl(tongue,brass,[x,.661,z],.03,.023,'y',6);
  hose(tongue, rubber, [[1.45,.609,.34],[1.95,.385,.21],[2.27,.4,.15],[2.39,.56,.1]],.021);
  box(tongue, steel, [1.718,.538,0], .14,.103,.68);
  box(tongue, moss, [1.707,.755,0], .36,.341,.577,.038);
  box(tongue, olive, [1.707,.924,0], .414,.069,.626,.018);
  box(tongue, rim, [1.715,.962,0], .347,.02,.567);
  for (const s of [-1,1]) {
    box(tongue,steel,[1.903,.864,.17*s],.048,.145,.063);
    box(tongue,brass,[1.93,.883,.17*s],.021,.089,.045);
  }

  for (const s of [-1,1]) {
    const wheel = group(rig, s > 0 ? 'Port wheel and fender' : 'Starboard wheel and fender', -.28,.414,s*.976);
    revolve(wheel, rubber, [[.201,.149],[.282,.154],[.353,.125],[.391,.082],
      [.391,-.082],[.353,-.125],[.282,-.154],[.201,-.149],[.201,.149]],0,tau,24);
    cyl(wheel, steel,[0,0,0],.216,.298,'z',24);
    cyl(wheel, rim,[0,0,.15*s],.206,.037,'z',20);
    cyl(wheel, moss,[0,0,.173*s],.173,.033,'z',16);
    cyl(wheel, steel,[0,0,.195*s],.092,.054,'z',12);
    cyl(wheel, olive,[0,0,.226*s],.067,.034,'z',8);
    for (let j=0; j<24; j++) {
      const a = tau*j/24;
      for (const side of [-1,1])
        box(wheel,tread,[.391*cos(a),.391*sin(a),.069*side],.046,.081,.134,0,rot(.225*side,0,a));
      if (j%3 === 0) {
        cyl(wheel,silver,[.119*cos(a),.119*sin(a),.196*s],.018,.026,'z',6);
        cyl(wheel,rubber,[.261*cos(a),.261*sin(a),.155*s],.022,.01,'z',6);
      }
    }
    const arch = [[-.64,.054],[-.47,.393],[-.36,.482],[.36,.482],[.47,.393],[.64,.054],
      [.574,.054],[.41,.364],[.34,.423],[-.34,.423],[-.41,.364],[-.574,.054]];
    prism(wheel, olive,[0,0,0],arch,.431);
    prism(wheel, rim,[0,0,.218*s],arch,.023);
    for (const z of [-.102,.102])
      box(wheel,moss,[0,.489,z],.594,.021,.04);
    box(wheel,steel,[0,.446,.229*s],.231,.055,.019);
    box(wheel,orange,[0,.446,.242*s],.172,.034,.014);
    box(wheel,rubber,[-.61,-.078,0],.044,.324,.319);
    for (const x of [-.513,.513]) {
      box(wheel,moss,[x,.229,.201*s],.089,.118,.041,0,rot(0,0,.467*Math.sign(x)));
      cyl(wheel,silver,[x,.229,.231*s],.023,.024,'z',6);
    }
  }

  // Splayed stabilisers with sliding rails, jacks and separate ground pads.
  for (const u of [-1,1]) for (const s of [-1,1]) {
    const jack = group(rig, (u>0?'Forward':'Rear') + (s>0?' port jack':' starboard jack'));
    const x = 1.66*u, z = 1.231*s;
    const rail = t => [(1.03+.63*t)*u,.543,(.472+.759*t)*s];
    span(jack,steel,rail(0),rail(1),.133,.144);
    span(jack,olive,rail(0),rail(.62),.192,.183);
    span(jack,moss,rail(.54),rail(.62),.209,.205);
    span(jack,orange,rail(.76),rail(.813),.148,.155);
    cyl(jack, rubber, [x,.024,z],.191,.048,'y',10);
    cyl(jack, moss, [x,.075,z],.183,.064,'y',10,.093);
    cyl(jack, silver, [x,.215,z],.052,.261);
    cyl(jack, steel, [x,.335,z],.092,.11);
    cyl(jack, olive, [x,.545,z],.106,.353,'y',8);
    cyl(jack, orange, [x,.703,z],.11,.048,'y',8);
    cyl(jack, steel, [x,.749,z],.119,.068,'y',8);
    cyl(jack, brass, [x,.802,z],.053,.056,'y',6);
    cyl(jack, silver, [x-u*.068,.824,z],.019,.216,'x',8);
    cyl(jack, rubber, [x-u*.17,.786,z],.028,.111,'y',8);
  }

  // Two ventilated lockers flank the moving base.
  for (const u of [-1,1]) {
    const cx = u < 0 ? -1.118 : 1.016;
    const width = u < 0 ? .584 : .846;
    const height = u < 0 ? .52 : .471;
    const top = .85 + height;
    box(body,steel,[cx,.869,0],width+.041,.072,1.417,.015);
    box(body,olive,[cx,.85+height/2,0],width,height,1.395,.045);
    box(body,moss,[cx,top-.02,0],width+.015,.052,1.421,.014);
    box(body,rim,[cx,top+.021,0],width+.03,.056,1.432,.015);
    box(body,olive,[cx,top+.056,0],width-.085,.05,1.311,.017);
    for (const z of [-.565,.565]) {
      box(body, moss, [cx,top+.079,z],width-.151,.034,.055);
      box(body, steel,[cx+u*width/2,.995,z],.045,.21,.106,.01);
      cyl(body, silver,[cx+u*(width/2+.027),1.046,z],.03,.021,'x',6);
      for (const dx of [-.139,.139]) {
        box(body,steel,[cx+dx,top+.119,z],.048,.057,.058);
        cyl(body,silver,[cx+dx,top+.154,z],.017,.021,'y',6);
      }
      cyl(body,steel,[cx,top+.135,z],.021,.276,'x',8);
    }
    if (u>0) {
      box(body,moss,[cx,top+.086,0],.553,.036,.727,.014);
      box(body,shadow,[cx,top+.101,0],.461,.031,.633);
      for (let i=-4;i<=4;i++) {
        box(body,olive,[cx,top+.123,i*.069],.453,.029,.048);
      }
      for (const dx of [-.253,.253]) for(const z of [-.322,.322])
        cyl(body,silver,[cx+dx,top+.109,z],.014,.018,'y',6);
    } else {
      for(const dx of [-.128,0,.128]) box(body,moss,[cx+dx,top+.087,0],.039,.028,.749);
    }
    for (const s of [-1,1]) {
      const v = cx + (u > 0 ? -.118 : 0);
      box(body, moss,[v,1.105,.7*s],.456,.313,.04,.013);
      box(body, shadow,[v,1.105,.728*s],.395,.256,.026);
      for (let i=0; i<5; i++) {
        box(body, steel,[v,1.003+i*.051,.752*s],.36,.026,.041,0,rot(.38*s,0,0));
      }
      if (u > 0) {
        const x = cx+.244;
        box(body,steel,[x,1.109,.71*s],.201,.284,.051,.015);
        box(body,shadow,[x,1.157,.745*s],.155,.103,.026);
        box(body,glass,[x,1.157,.76*s],.13,.074,.012);
        for (let i=0; i<3; i++)
          cyl(body,i===2?orange:led,[x-.056+.056*i,1.048,.746*s],.018,.028,'z',8);
      }
    }
    const end = cx + width*u/2;
    box(body, moss,[end,1.108,0],.037,.302,.819,.014);
    box(body, steel,[end+.019*u,1.108,0],.032,.242,.774);
    for (let i=-5; i<=5; ++i) box(body,olive,[end+.044*u,1.108,i*.066],.057,.214,.033);
    for (const z of [-.45,.45]) {
      box(body, steel, [end+.012*u,top-.061,z], .048,.17,.066);
      box(body, brass, [end+.044*u,top-.048,z], .033,.091,.05);
    }
  }

  // Bearing, fixed cheeks and elevation axle.
  cyl(mount, steel,[0,.889,0],.576,.114,'y',24);
  cyl(mount, moss,[0,.973,0],.528,.098,'y',24);
  cyl(mount, silver,[0,1.028,0],.466,.038,'y',24);
  cyl(mount, olive,[0,1.094,0],.494,.115,'y',16,.427);
  box(mount,moss,[0,1.208,0],.786,.256,.664,.063);
  cyl(mount,steel,[0,2.22,0],.127,1.014,'x',16);
  const cheek = [[-.391,1.169],[-.391,1.374],[-.158,2.308],[-.078,2.364],
    [.105,2.364],[.184,2.273],[.326,1.361],[.326,1.169]];
  for (const s of [-1,1]) {
    prism(mount,olive,[s*.322,0,0],cheek,.125,rot(0,tau/4,0));
    prism(mount,moss,[s*.39,0,0],[[-.272,1.394],[-.05,2.047],[.064,2.047],[.209,1.394]],
      .036,rot(0,tau/4,0));
    span(mount,rim,[s*.413,1.43,.032],[s*.413,2.082,.032],.046,.057);
    cyl(mount,moss,[s*.393,2.22,0],.224,.123,'x',16);
    cyl(mount,brass,[s*.46,2.22,0],.173,.048,'x',16);
    cyl(mount,steel,[s*.497,2.22,0],.133,.078,'x',12);
    cyl(mount,silver,[s*.545,2.22,0],.068,.042,'x',6);
    span(mount,steel,[s*.322,1.352,.369],[s*.322,2.176,.131],.037);
    hose(mount,rubber,[[s*.335,1.218,-.287],[s*.409,1.515,-.431],
      [s*.394,1.897,-.27],[s*.437,2.202,-.129]],.034);
  }
  cyl(tilt,moss,[0,0,.059],.231,.435,'x',16);
  cyl(tilt,steel,[0,0,.176],.279,.142,'z',20);
  cyl(tilt,olive,[0,0,.223],.359,.112,'z',24,.401);

  // Paired courses of twelve formed petals, with a recessed gasket under
  // their joints. Back ribs follow the paraboloid all the way to the lip.
  const sag = r => .328 + .174*r*r;
  const radii = [.18,.453,.753,1.025,1.279,1.519,1.727];
  const substrate = radii.map(r => [r,sag(r)-.026]);
  const back = radii.map(r => [r,sag(r)-.084]).reverse();
  revolve(bowl, steel,substrate);
  revolve(ribs, moss,back);
  revolve(bowl,olive,[[1.696,.842],[1.725,.872],[1.772,.864],[1.789,.849],
    [1.789,.713],[1.764,.696],[1.717,.706],[1.687,.795]]);
  revolve(bowl,steel,[[1.788,.82],[1.798,.814],[1.798,.768],[1.788,.761]]);
  revolve(bowl,rim,[[1.719,.866],[1.723,.881],[1.757,.88],[1.762,.86]]);
  for (let i=0; i<12; i++) {
    const a = i*tau/12;
    for (let tier=0; tier<2; tier++) {
      const r = radii.slice(tier*3,tier*3+4);
      r[0]+=.008;
      r[3]-=.008;
      const section = [[r[0],sag(r[0])-.028],...r.map(x=>[x,sag(x)]),[r[3],sag(r[3])-.028]];
      const gap = tier===0 ? .008 : .005;
      revolve(bowl,dishes[(i*2+tier+(i%4===0?1:0))%3],section,a+gap,tau/12-gap*2,4);
    }
    const radial = rot(tau/4,0,a);
    const rib = [[.303,.269],[.45,.282],[.748,.352],[1.025,.443],[1.28,.546],[1.52,.656],
      [1.736,.777],[1.747,.693],[1.44,.514],[.987,.314],[.411,.139],[.305,.156]];
    prism(ribs,olive,[0,0,0],rib,.073,radial);
    box(ribs,rim,[1.545*cos(a),1.545*sin(a),.595],.304,.101,.048,0,rot(0,-.491,a));
    const edge = rot(0,0,a);
    box(bowl,steel,[1.757*cos(a),1.757*sin(a),.793],.099,.104,.193,0,edge);
    cyl(bowl,silver,[1.752*cos(a),1.752*sin(a),.9],.024,.026,'z',6);
    if (i%3===0) {
      for (const s of [-1,1]) {
        const b = a + .077*s;
        box(bowl,orange,[1.749*cos(b),1.749*sin(b),.826],.097,.123,.127,0,rot(0,0,b));
      }
    }
  }
  cyl(bowl,steel,[0,0,.326],.234,.125,'z',24);
  cyl(bowl,rim,[0,0,.399],.188,.039,'z',16);
  cyl(bowl,shadow,[0,0,.426],.139,.035,'z',16);
  cyl(bowl,glass,[0,0,.451],.109,.033,'z',16);
  for (let i=0; i<8; i++) {
    const a=i*tau/8;
    cyl(bowl,silver,[.166*cos(a),.166*sin(a),.422],.013,.019,'z',6);
  }

  // Feed struts and one visible cable returning to the lower frame.
  for (let i=0; i<4; i++) {
    const a = tau*(1+2*i)/8;
    const point = (r,z) => [r*cos(a),r*sin(a),z];
    const q = rot(0,-.49,a);
    box(horn, moss,point(1.583,.796),.203,.129,.087,.012,q);
    cyl(horn,steel,point(1.546,.855),.068,.138,'z',8);
    span(horn,steel,point(1.55,.887),point(.13,1.702),.031,0,8);
    span(horn,brass,point(1.505,.913),point(1.363,.995),.046,0,8);
    span(horn,silver,point(.297,1.606),point(.129,1.703),.041,0,8);
    if (i===3) {
      hose(horn,rubber,[point(1.56,.86),point(1.54,1.006),point(1.243,1.117),
        point(.496,1.49),point(.228,1.804),point(.12,1.838)],.016);
    }
  }
  cyl(horn, shadow,[0,0,1.443],.198,.059,'z',16);
  cyl(horn, silver,[0,0,1.513],.174,.14,'z',16,.106);
  cyl(horn, steel,[0,0,1.603],.119,.085,'z',16);
  cyl(horn, olive,[0,0,1.703],.188,.177,'z',12);
  cyl(horn, orange,[0,0,1.793],.192,.057,'z',12);
  cyl(horn, steel,[0,0,1.869],.168,.108,'z',12,.147);
  cyl(horn, silver,[0,0,1.924],.12,.034,'z',12);
  cyl(horn, glass,[0,0,1.947],.091,.035,'z',12);

  for (const [part, byMaterial] of batches) {
    for (const [mat, geos] of byMaterial) {
      const mesh = new T.Mesh(mergeGeometries(geos, false), mat);
      mesh.name = part.name + ' / ' + mat.name;
      part.add(mesh);
    }
  }
  setState(root, false);
  const center = new T.Box3().setFromObject(root,true).getCenter(new T.Vector3());
  rig.position.set(-center.x,0,-center.z);
  return root;
}
