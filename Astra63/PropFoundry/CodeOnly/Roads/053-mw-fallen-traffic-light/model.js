import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.72, .59, 1];
const pi = Math.PI, V = (x, y, z) => new T.Vector3(x, y, z);

// The lens and its LED grid can both be exported as regular opaque meshes.
export function setState(root, active) {
  root.traverse(o => {
    if (!o.isMesh) return;
    const m = o.material;
    if (m.name === 'Amber diffuser') {
      m.color.set(active ? 0x713007 : 0xff990c);
      m.emissiveIntensity = active ? 0 : 1.2;
    }
    if (m.name === 'Amber emitters') {
      m.color.set(active ? 0xba6118 : 0xffe169);
      m.emissiveIntensity = active ? 0 : 2.4;
    }
    if (m.name === 'Warm reflector') {
      m.color.set(active ? 0x352720 : 0xf49e2f);
      m.emissiveIntensity = active ? 0 : .85;
    }
  });
}

export function createProp() {
  function group(parent, name, p = [0,0,0]) {
    const g = new T.Group();
    g.name = name;
    g.position.set(...p);
    if (parent) parent.add(g);
    return g;
  }
  const root = group(null, 'Downed intersection signal');
  function paint(name, color, metalness = .25, roughness = .5, emissive = 0) {
    const m = new T.MeshStandardMaterial({ color, metalness, roughness, emissive });
    m.name = name;
    return m;
  }
  const black = paint('Rubber and gaskets', 0x171f23, .06, .67);
  const iron = paint('Cast iron', 0x303f44, .54);
  const enamel = paint('Old petrol enamel', 0x435b60, .36);
  const bright = paint('Chafed steel', 0x9daeb0, .65, .37);
  const steel = paint('Galvanized steel', 0x62767e, .57);
  const soot = paint('Inside the mast', 0x192327);
  const oxide = paint('Exposed primer', 0x8c4529, .34, .63);
  const copper = paint('Cut copper', 0xe3844a, .54, .38);
  const gold = paint('Traffic yellow', 0xe6a22e, .3, .41);
  const ochre = paint('Oxidized ochre', 0xa56420);
  const lemon = paint('Worn yellow', 0xffcd5b);
  const ivory = paint('Reflective white', 0xf5e5bc, .15, .32);
  const red = paint('Safety red', 0xca4427);
  const lacquer = paint('Charcoal visors', 0x263339, .42, .44);
  const lamp = [
    [paint('Ruby diffuser', 0x841321, .22, .24), paint('Stop diodes', 0xe0413d, .12, .28)],
    [paint('Amber diffuser', 0xff990c, .14, .26, 0xfc5800), paint('Amber emitters', 0xffe169, .08, .32, 0xff9d19)],
    [paint('Malachite diffuser', 0x065345, .23, .28), paint('Go diodes', 0x279478, .19, .25)]
  ];
  const reflector = paint('Warm reflector', 0xf49e2f, .32, .35, 0xff7100);
  function mesh(g, geo, m, p = [0,0,0]) {
    const o = new T.Mesh(geo, m);
    o.position.set(...p);
    o.name = m.name;
    g.add(o);
    return o;
  }
  // Batch small parts locally so the pole, visors and each light stay distinct.
  function batch(g) {
    const sets = new Map();
    for (const o of [...g.children]) {
      if (!o.isMesh) continue;
      o.updateMatrix();
      const geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry;
      geo.applyMatrix4(o.matrix);
      if (!sets.has(o.material)) sets.set(o.material, []);
      sets.get(o.material).push(geo);
      g.remove(o);
    }
    for (const [m, geos] of sets) {
      const merged = mergeGeometries(geos, false);
      mesh(g, merged, m).name = g.name + ' / ' + m.name;
    }
  }
  function box(g, m, p, size, angle = 0) {
    const o = mesh(g, new T.BoxGeometry(...size), m, p);
    o.rotation.z = angle;
    return o;
  }
  function tube(g, m, a, b, radius, endRadius = radius, sides = 12) {
    const v = V(...a), d = V(...b).sub(v);
    const o = mesh(g, new T.CylinderGeometry(endRadius, radius, d.length(), sides), m);
    o.position.copy(v).addScaledVector(d, .5);
    o.quaternion.setFromUnitVectors(V(0,1,0), d.normalize());
    return o;
  }
  function cord(g, m, path, r, segments = 20, sides = 7) {
    const curve = new T.CatmullRomCurve3(path.map(p => V(...p)));
    return mesh(g, new T.TubeGeometry(curve, segments, r, sides, false), m);
  }
  function plate(g, m, p, w, h, depth, cut, bevel = .005) {
    const x = w/2 - bevel, y = h/2 - bevel;
    const shape = new T.Shape();
    shape.moveTo(-x+cut,-y);
    for (const [a,b] of [[x-cut,-y],[x,-y+cut],[x,y-cut],[x-cut,y],[-x+cut,y],[-x,y-cut],[-x,-y+cut]]) shape.lineTo(a,b);
    shape.closePath();
    const geo = new T.ExtrudeGeometry(shape, {
      depth: depth-2*bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 1
    });
    geo.translate(0,0,-depth/2+bevel);
    return mesh(g, geo, m, p);
  }
  function strip(g, m, rows) {
    const pos = [], uv = [], idx = [];
    const n = rows[0].length;
    rows.forEach((row,j) => row.forEach(([x,y,z],i) => {
      pos.push(x,y,z);
      uv.push(i/(n-1), j/(rows.length-1));
      if (i && j) {
        const k = j*n+i;
        idx.push(k-n-1,k-n,k,k-n-1,k,k-1);
      }
    }));
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv,2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return mesh(g, geo, m);
  }
  function spun(g, m, profile, count = 32) {
    strip(g, m, profile.map(([r,z]) => Array.from({length:count+1}, (_,i) => {
      const a = 2*pi*i/count;
      return [r*Math.cos(a),r*Math.sin(a),z];
    })));
  }

  const head = group(root, 'Detached three aspect head', [.29, .515, .44]);
  head.rotation.set(-.65,-.085,-.285,'YZX');
  // The front edge of the damaged green visor has torn away on one side.
  function visor(g, k) {
    const hood = group(g, 'Rolled sun hood');
    const damaged = k === 2;
    function arc(r, offset, back = false) {
      return Array.from({length:25}, (_,i) => {
        const a = (damaged ? .21 : -.45) + (damaged ? pi+.23 : pi+.9)*i/24;
        const bite = damaged ? [.105,.092,.145,.088,.106,.075,.015,.038,.012][i] || 0 : 0;
        const z = back ? .204 : .329+.130*Math.sin(a)-bite+offset;
        const radius = r + (back ? 0 : .008) - (damaged && !back && i<7 ? .048*(1-i/7) : 0);
        return [radius*Math.cos(a), radius*Math.sin(a), z];
      });
    }
    const outer = arc(.212,0), inner = arc(.199,0);
    const foot = arc(.212,0,true), under = arc(.199,0,true);
    strip(hood, lacquer, [foot,outer]);
    strip(hood, black, [inner,under]);
    strip(hood, damaged ? steel : iron, [outer,inner]);
    for (const i of [0,24]) {
      const rows = [[foot[i],outer[i]],[under[i],inner[i]]];
      strip(hood, damaged && !i ? bright : iron, i ? rows.reverse() : rows);
    }
    strip(hood, steel, [arc(.212,-.015),arc(.214,-.011),arc(.214,-.004),arc(.212,-.002)]);
    if (damaged) strip(hood,bright,[outer.slice(0,5),arc(.199,.0015).slice(0,5)]);
    batch(hood);
  }

  const faceZ = r => .267 - .036*(r/.17)**2;
  for (let k=0;k<3;k++) {
    const g = group(head, ['Stop','Caution','Go'][k]+' lantern', [(k-1)*.542,0,0]);
    plate(g, ochre, [0,0,-.013],.532,.54,.272,.052,.012);
    plate(g, gold, [0,0,.025],.538,.542,.226,.054,.013);
    plate(g, iron, [0,0,.133],.518,.522,.026,.050);
    plate(g, gold, [0,0,.153],.511,.515,.030,.054);
    plate(g, lacquer, [0,0,.166],.477,.478,.019,.062);
    plate(g, iron, [0,0,-.149],.485,.5,.020,.062);
    plate(g, gold, [0,0,-.157],.461,.479,.036,.060);
    for (const x of [-.151,-.119,.119,.151]) {
      plate(g, ochre, [x,0,-.179], .018,.294,.014,.004,.003);
    }
    for (const s of [-1,1]) {
      for (const t of [-1,1]) {
        const x = .182*s, y = .182*t;
        tube(g, steel,[x,y,.173],[x,y,.185],.016,.014,6);
        box(g, black,[x,y,.1852],[.017,.004,.001],s*.54);
        tube(g, iron,[x,y,-.181],[x,y,-.171],.015,.014,6);
      }
      box(g, ochre,[.135*s,.253,.128],[.098,.044,.068]);
      tube(g, steel,[.135*s-.06,.272,.126],[.135*s+.06,.272,.126],.019);
      tube(g, gold,[.135*s-.039,.272,.126],[.135*s+.039,.272,.126],.026);
      box(g, iron,[.141*s,-.261,.108],[.076,.035,.117]);
      box(g, steel,[.141*s,-.275,.112],[.053,.022,.080]);
      box(g, black,[.16*s,-.268,-.111],[.08,.026,.112]);
    }
    // Scuffs on the chamfered housing lips.
    for (let j=0;j<4;j++) {
      const x = -.20 + ((j*23+k*17)%37)*.010;
      box(g, j===1 ? oxide : lemon, [x,.2714,.068-j*.029],[.034+(j%3)*.018,.002,.008],0).rotation.y = j*.20;
    }
    spun(g, iron, [[.228,.172],[.228,.193],[.221,.202],[.212,.207]]);
    spun(g, black, [[.212,.207],[.195,.213],[.185,.225],[.176,.225]]);
    spun(g, k===1 ? reflector : steel, [[.179,.224],[.17,.234],[.164,.234]]);
    const [glass,led] = lamp[k];
    spun(g, glass, [.17,.148,.119,.085,.045,.018].map(r=>[r,faceZ(r)]));
    // A honeycomb of shallow facets follows the curve of each convex lens.
    for (let row=-5;row<=5;row++) {
      for (let col=-5;col<=5;col++) {
        const x = (col+(row%2)*.5)*.031, y = row*.02685;
        const r = Math.hypot(x,y);
        if (r>.153 || (k===2 && ((row===2 && col<0) || (row===3 && col<1)))) continue;
        const p = V(x,y,faceZ(r)+.0015);
        const axis = V(2.49*x,2.49*y,1).normalize();
        const emitter = mesh(g, new T.CircleGeometry(k===1 ? .0128 : .010, 6),led,p.toArray());
        emitter.quaternion.setFromUnitVectors(V(0,0,1),axis);
      }
    }
    tube(g,glass,[0,0,.263],[0,0,.267],.019,.019,16);
    if (k===2) {
      const strike = [[-.143,.086],[-.091,.065],[-.088,.04],[-.048,.041],[-.004,-.009],[.038,-.016],[.067,-.053],[.114,-.066],[.139,-.093]];
      for (const fissure of [strike,[[-.048,.041],[-.011,.055],[.013,.089],[.046,.096],[.05,.155]],[[.067,-.053],[.049,-.09],[.061,-.131],[.044,-.157]]]) {
        const path = fissure.map(([x,y])=>[x,y,faceZ(Math.hypot(x,y))+.0025]);
        cord(g, black,path,.0055,2*path.length,5);
        cord(g, bright,path.slice(0,3).map(([x,y,z])=>[x+.005,y+.005,z]),.0026,5,4);
      }
    }
    visor(g,k);
    batch(g);
  }
  for (const s of [-1,1]) {
    box(head, black,[.271*s,0,0],[.04,.412,.207]);
    box(head, iron,[.271*s,0,-.12],[.069,.394,.045]);
    box(head, steel,[.271*s,.258,-.014],[.112,.033,.078]);
  }
  // Swept rings let the octagonal folds tighten on the inside of the kink.
  // Every break has a jagged cut face and a recessed, hollow interior.
  function ring(p, dir, radius, tear = 0, phase = 0) {
    const axis = V(...dir).normalize();
    const u = V(0,0,1).cross(axis).normalize(), v = axis.clone().cross(u);
    const tooth = [.2,-.4,.81,0,-.26,.2,-.7,.84,.25,-.4,.11,.52,-.71,-.19,.45,-.13];
    return Array.from({length:17}, (_,i) => {
      const a = i*pi/8, n = tooth[(i+phase)%16];
      const r = radius+Math.abs(tear)*n*.18;
      return V(...p).addScaledVector(u,r*Math.cos(a)).addScaledVector(v,r*Math.sin(a))
        .addScaledVector(axis,n*tear).toArray();
    });
  }
  function rupture(g, p, d, r, tear, phase) {
    const direction = Math.sign(tear);
    const offset = t => V(...p).addScaledVector(V(...d).normalize(), -direction*t).toArray();
    const join = (m,a,b) => strip(g,m,direction===1 ? [a,b] : [b,a]);
    const shoulder = ring(offset(.143),d,r);
    const peeled = ring(offset(.04),d,r+.002,tear*.72,phase);
    const outer = ring(p,d,r+.004,tear,phase), inner = ring(p,d,r-.012,tear,phase);
    const inside = ring(offset(.23),d,r-.016);
    join(steel,shoulder,peeled);
    join(bright,peeled,outer);
    join(oxide,outer,inner);
    join(soot,inner,inside);
    tube(g,soot,offset(.23),offset(.237),r-.013,r-.013,16);
    return shoulder;
  }
  const post = group(root, 'Buckled roadside standard');
  const bx=-1.33, bz=-.79;
  const foot = group(post,'Anchored flared shoe',[bx,0,bz]);
  const flange = plate(foot, iron, [0,.042,0],.638,.614,.084,.09,.012);
  flange.rotation.x=-pi/2;
  const top = plate(foot, steel, [0,.084,0],.599,.58,.026,.088,.008);
  top.rotation.x=-pi/2;
  function turn(m,h1,h2,r1,r2=r1,n=12) {
    return tube(foot,m,[0,h1,0],[0,h2,0],r1,r2,n);
  }
  turn(iron,.09,.146,.257,.235);
  turn(enamel,.146,.237,.235,.183);
  turn(iron,.237,.262,.186,.175);
  turn(enamel,.26,.479,.171,.164);
  turn(steel,.479,.534,.166,.141);
  turn(iron,.534,.559,.152,.151);
  turn(steel,.559,.577,.146,.131);
  for (const x of [-.218,.218]) for (const z of [-.204,.204]) {
    tube(foot,iron,[x,.094,z],[x,.111,z],.049);
    tube(foot,bright,[x,.111,z],[x,.146,z],.036,.036,6);
    tube(foot,steel,[x,.146,z],[x,.16,z],.021,.02,8);
  }
  const panel = group(foot,'Service hatch',[0,.371,0]);
  panel.rotation.y=pi/12;
  plate(panel,iron,[0,0,.162],.173,.208,.032,.024);
  plate(panel,steel,[0,0,.180],.15,.185,.018,.021);
  plate(panel,black,[0,.004,.19],.089,.066,.009,.006,.003);
  for (const s of [-1,1]) {
    tube(panel,bright,[0,.068*s,.187],[0,.068*s,.201],.013,.013,6);
    box(panel,steel,[0,.004+s*.012,.195],[.087,.007,.007]);
  }
  batch(panel);
  turn(enamel,.57,.95,.13,.126,16);
  turn(black,.613,.907,.132,.131,16);
  turn(gold,.617,.65,.134,.134,16);
  turn(gold,.872,.901,.133,.133,16);
  // Reflective diagonal stripes conform to the cylindrical warning band.
  for (let j=0;j<7;j++) {
    const tape = (y, angle) => Array.from({length:6}, (_,i) => {
      const t = (j+i*.117)*pi*2/7+angle;
      return [.1338*Math.cos(t),y,-.1338*Math.sin(t)];
    });
    strip(foot,gold,Array.from({length:13},(_,i)=>tape(.65+.222*i/12,.69*i/12)));
  }
  turn(iron,.925,.965,.136,.136,16);
  turn(bright,.959,.974,.134,.128,16);
  batch(foot);

  const tip=[-.103,.895,-.59], slope=[1,-.51,.146];
  const torn = rupture(post,tip,slope,.103,.107,2);
  const folds = [
    [[bx,.97,bz],[0,1,0],.126],
    [[-1.317,1.166,-.789],[.15,1,0],.124],
    [[-1.288,1.253,-.785],[.36,1,.028],.117],
    [[-1.257,1.302,-.773],[.68,1,.10],.101],
    [[-1.20,1.357,-.752],[1,.65,.115],.091],
    [[-1.14,1.384,-.741],[1,.28,.13],.102],
    [[-1.067,1.38,-.73],[1,-.2,.146],.119],
    [[-.969,1.337,-.716],[1,-.51,.146],.115]
  ].map(([p,d,r])=>ring(p,d,r));
  const loops=[...folds,torn];
  for (let i=1;i<loops.length;i++) {
    strip(post, i===4 ? oxide : i===3 || i===5 ? steel : enamel,[loops[i-1],loops[i]]);
  }
  const onPost=t=>V(...tip).addScaledVector(V(...slope).normalize(),-t).toArray();
  for (const [m,t1,t2,r] of [[iron,.176,.253,.117],[bright,.187,.21,.118],[ivory,.278,.313,.111],
      [iron,.59,.78,.12],[red,.627,.746,.122],[ivory,.60,.627,.122],[ivory,.746,.77,.122]]) {
    tube(post,m,onPost(t1),onPost(t2),r,r,16);
  }
  box(post,iron,[-.304,1.010,-.497],[.081,.071,.065],-.47);
  tube(post,bright,[-.304,1.01,-.47],[-.304,1.01,-.444],.021,.021,6);
  batch(post);

  const arm = group(head,'Sheared cross arm and saddles');
  const start = [-.16,.528,-.68], end = [1.035,.30,-.61];
  const axial = V(...end).sub(V(...start)).normalize();
  const near = t=>V(...start).addScaledVector(axial,t).toArray();
  const fork = rupture(arm,start,axial.toArray(),.1,-.094,8);
  strip(arm,enamel,[fork,ring(end,axial.toArray(),.088)]);
  for(const [m,t1,t2,r] of [[ivory,.159,.185,.103],[iron,.191,.29,.113],[steel,.206,.275,.115],
          [iron,.85,.948,.108],[steel,.871,.928,.111],[iron,1.173,1.23,.104],[steel,1.23,1.259,.097]]) {
    tube(arm,m,near(t1),near(t2),r,r,16);
  }
  for (const [x,t] of [[0,.24],[.57,.90]]) {
    const p = near(t);
    plate(arm,iron,[x,0,-.193],.19,.36,.054,.035);
    tube(arm,steel,[x,.025,-.21],p,.065,.065,8);
    tube(arm,iron,[x,-.098,-.203],[p[0],p[1]-.139,p[2]+.14],.035,.035,8);
    for (const s of [-1,1]) tube(arm,bright,[x,s*.131,-.241],[x,s*.131,-.215],.021,.021,6);
    tube(arm,iron,[p[0],p[1]-.008,p[2]-.124],[p[0],p[1],p[2]-.094],.034,.034,8);
    tube(arm,bright,[p[0],p[1]-.008,p[2]-.144],[p[0],p[1]-.008,p[2]-.124],.024,.024,6);
  }
  // Folded mounting stirrup under the red housing.
  for (const x of [-.64,-.455]) {
    tube(arm,iron,[x,-.032,-.173],[x,-.032,-.22],.062,.062,8);
    tube(arm,steel,[x,-.033,-.204],[x,-.38664,-.527],.031,.031,8);
  }
  tube(arm,iron,[-.672,-.38664,-.527],[-.426,-.38664,-.527],.042,.042,10);
  batch(arm);
  batch(head);
  // Bring the folded housing down until the lowest piece touches the ground.
  head.updateMatrixWorld(true);
  head.position.y -= new T.Box3().setFromObject(head,true).min.y;
  head.updateMatrixWorld(true);
  const exit = head.localToWorld(V(...start));
  const inMast = head.localToWorld(V(...near(.25)));
  const wires = group(root,'Pulled harness');
  const tail = (x,y,z)=>exit.clone().add(V(x,y,z)).toArray();
  cord(wires,black,[onPost(.236),tip,[.011,.82,-.59],[.102,.627,-.523],tail(-.066,.021,-.013),exit.toArray(),inMast.toArray()],.027,25,8);
  cord(wires,red,[onPost(.203),[-.11,.917,-.535],[.02,.846,-.514],[.096,.516,-.382],tail(-.018,-.046,.021),inMast.toArray()],.014,25);
  cord(wires,black,[onPost(.205),[-.083,.879,-.641],[.073,.858,-.677],[.186,.694,-.612],[.315,.606,-.676]],.016,17);
  tube(wires,copper,[.315,.606,-.676],[.366,.578,-.69],.009,.008,6);
  cord(wires,black,[inMast.toArray(),tail(0,-.032,-.042),[.062,.497,-.475],[-.16,.291,-.552],[-.27,.047,-.43],[-.478,.021,-.363],[-.746,.021,-.43],[-.82,.021,-.206],[-.707,.021,.004],[-.77,.024,.31],[-.692,.028,.486]],.018,48,7);
  tube(wires,copper,[-.692,.028,.486],[-.636,.025,.534],.011,.009,6);
  batch(wires);
  const bounds = new T.Box3().setFromObject(root,true);
  const center = bounds.getCenter(new T.Vector3());
  for (const g of root.children) {
    g.position.x -= center.x;
    g.position.z -= center.z;
  }
  setState(root,false);
  return root;
}
