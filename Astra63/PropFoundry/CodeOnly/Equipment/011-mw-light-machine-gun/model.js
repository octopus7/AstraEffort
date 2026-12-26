import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [0.86, 0.54, 1];

// A stylized game collectible. The handle is the only moving part.
export function setState(root, active) {
  root.getObjectByName('Carry handle hinge').rotation.x = active ? -Math.PI * 0.49 : 0;
}

export function createProp() {
  const root = new T.Group();
  root.name = 'Kestrel • belt-fed support weapon';
  const hinge = new T.Group();
  hinge.name = 'Carry handle hinge';
  hinge.position.set(0, 0.24, -0.012);
  root.add(hinge);
  const paint = (name, color, metalness = 0.18, roughness = 0.54) =>
    new T.MeshStandardMaterial({name, color, metalness, roughness});
  const olive = paint('Sage green enamel', 0x747d56);
  const field = paint('Moss polymer', 0x4b5843, 0.08);
  const light = paint('Worn edges', 0xaeb18b, 0.32);
  const steel = paint('Blue steel', 0x3c4950, 0.68, 0.38);
  const iron = paint('Gunmetal', 0x222c32, 0.6, 0.42);
  const milled = paint('Brushed edges', 0x76838a, 0.78, 0.32);
  const rubber = paint('Rubber', 0x25292a, 0.03, 0.82);
  const black = paint('Recesses', 0x0e151a, 0.14, 0.76);
  const canvas = paint('Olive canvas', 0x7d794c, 0, 0.84);
  const webbing = paint('Woven loops', 0x474832, 0, 0.74);
  const tan = paint('Saddle webbing', 0xb39b68, 0.07, 0.69);
  const amber = paint('Safety lacquer', 0xe87034, 0.22, 0.4);
  const cream = paint('Ivory paint', 0xf3e7bb, 0.02);
  const brass = paint('Tarnished brass', 0xd59e49, 0.65, 0.34);
  const copper = paint('Burnished copper', 0xc36d43, 0.71, 0.33);

  const sides = [-1, 1], vector = a => new T.Vector3(...a);
  const batches = new Map();
  function add(g, material) {
    if (!batches.has(material)) batches.set(material, []);
    batches.get(material).push(g.index ? g.toNonIndexed() : g);
  }
  // Collapse the layered details into one draw per material for each named part.
  function finish(name, parent = root) {
    const part = new T.Group();
    part.name = name;
    for (const [mat, list] of batches) {
      const g = mergeGeometries(list);
      const { position: p, uv } = g.attributes;
      const a = new T.Vector3(), b = a.clone(), c = a.clone();
      for (let i = 0; i < p.count; i += 3) {
        a.fromBufferAttribute(p, i);
        b.fromBufferAttribute(p, i + 1).sub(a);
        c.fromBufferAttribute(p, i + 2).sub(a);
        b.cross(c);
        const x = Math.abs(b.x), y = Math.abs(b.y), z = Math.abs(b.z);
        for (let j = i; j < i+3; ++j) {
          const u = x > y && x > z ? p.getZ(j) : p.getX(j);
          const v = y >= x && y > z ? p.getZ(j) : p.getY(j);
          uv.setXY(j, 0.5 + u/1100, 0.5 + v/1100);
        }
      }
      g.scale(0.001, 0.001, 0.001);
      g.computeVertexNormals();
      const mesh = new T.Mesh(g, mat);
      mesh.name = name + ' / ' + mat.name;
      part.add(mesh);
    }
    parent.add(part);
    batches.clear();
  }
  function rect(l, b, r, t, cut = 0) {
    const k = Math.min(cut, (r-l)*0.45, (t-b)*0.45);
    return k ? [[l+k,b],[r-k,b],[r,b+k],[r,t-k],[r-k,t],[l+k,t],[l,t-k],[l,b+k]]
             : [[l,b],[r,b],[r,t],[l,t]];
  }
  function shape(outline, depth, bevel, holes = []) {
    const points = poly => poly.map(([x,y]) => new T.Vector2(x,y));
    const s = new T.Shape(points(outline));
    for (const hole of holes) {
      const loop = points(hole);
      if (T.ShapeUtils.isClockWise(loop)) loop.reverse();
      s.holes.push(new T.Path(loop));
    }
    const e = Math.min(depth*0.42, bevel);
    return new T.ExtrudeGeometry(s, {
      depth: depth - 2*e, bevelEnabled: e > 0, bevelThickness: e,
      bevelSegments: 1, bevelSize: e, bevelOffset: -e,
    }).translate(0, 0, -depth/2 + e);
  }
  function plate(mat, outline, depth, z=0, bevel=1, holes) {
    add(shape(outline, depth, bevel, holes).translate(0,0,z), mat);
  }
  function block(mat, l,b,r,t, depth,z=0, cut=2, bevel=0.8) {
    plate(mat, rect(l,b,r,t,cut), depth,z,bevel);
  }
  function rod(mat, a,b, r, end=r, facets=12) {
    const v = vector(b).sub(vector(a)), mid = vector(a).addScaledVector(v,0.5);
    const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0), v.clone().normalize());
    add(new T.CylinderGeometry(end,r,v.length(),facets).applyQuaternion(q).translate(...mid.toArray()), mat);
  }
  function axle(mat,l,r,radius,y=190,z=0,taper=radius,n=16) {
    rod(mat,[l,y,z],[r,y,z],radius,taper,n);
  }
  function pin(mat,x,y,z,s,r,d=2,n=10) {
    rod(mat,[x,y,z*s],[x,y,(z+d)*s],r,r,n);
  }
  function stud(x,y,z,s,r=4.2) {
    pin(black,x,y,z-0.6,s,r+1,1.3);
    pin(milled,x,y,z+0.5,s,r,1.45,8);
    pin(iron,x,y,z+1.84,s,r*0.49,0.45,6);
  }
  function ring(mat,l,r,rad,inner,y=190,z=0,facets=16) {
    const circle = k => Array.from({length:facets}, (_,i) => {
      const a = (i + 0.5)*2*Math.PI/facets;
      return [Math.cos(a)*k,Math.sin(a)*k];
    });
    add(shape(circle(rad), r-l, 0.55, [circle(inner)]).rotateY(Math.PI/2)
      .translate((l+r)/2,y,z), mat);
  }

  // A skeleton stock with a cut-through web and a stepped cheek pad.
  plate(field,[[-524,81],[-510,223],[-496,229],[-292,213],[-271,197],
    [-275,157],[-312,145],[-482,85]],58,0,4,[
    [[-475,128],[-468,172],[-460,177],[-357,169],[-356,163],[-462,122]]]);
  plate(olive,[[-505,191],[-496,218],[-481,233],[-330,222],[-315,212],
    [-315,194],[-326,188],[-486,181]],66,0,3);
  plate(rubber,[[-489,229],[-475,239],[-346,230],[-335,224],[-337,216],
    [-482,222]],62,0,2);
  plate(steel,[[-522,80],[-515,218],[-503,223],[-499,79],[-514,74]],64,0,2.6);
  plate(rubber,[[-540,86],[-536,137],[-537,210],[-531,223],[-513,223],
    [-513,154],[-520,77],[-534,77]],70,0,3);
  for (const s of sides) {
    for (let i=0; i<9; ++i) {
      const y = 89+i*14;
      block(black,-533,y,-521,y+4,1,s*35,0.8,0.3);
    }
    plate(olive,[[-491,96],[-478,108],[-335,158],[-309,158],[-327,150],[-479,96]],3,29*s,0.8);
    plate(field,[[-477,202],[-468,211],[-357,204],[-345,198],[-349,195],[-469,199]],3,33*s);
    for(const [x,y] of [[-489,194],[-332,204],[-490,113]]) stud(x,y,x===-490?29:33,s);
    plate(light,[[-458,218],[-404,215],[-436,215]],1,s*33,0);
    plate(light,[[-360,193],[-332,195],[-338,191]],1,s*33,0);
  }
  block(iron,-308,143,-271,218,70,0,6,2);
  for (let i=0;i<3;++i) block(steel,-304+i*10,150,-299+i*10,210,74,0,2,1.2);
  finish('Skeleton stock');

  // Swept grip and the open, angular guard beneath the receiver.
  plate(iron,[[-206,130],[-82,130],[-82,80],[-96,67],[-166,67],[-197,87]],
    25,0,1.8,[[[-167,113],[-97,113],[-96,85],[-102,78],[-157,78],[-170,89]]]);
  plate(steel,[[-146,120],[-131,119],[-136,104],[-131,96],[-120,91],[-125,88],[-139,92],[-146,104]],12);
  plate(field,[[-225,137],[-144,137],[-148,113],[-172,77],[-189,19],[-182,6],
    [-243,6],[-241,31],[-210,103],[-214,115]],46,0,3.6);
  plate(rubber,[[-234,12],[-236,26],[-207,97],[-190,113],[-162,110],
    [-164,99],[-180,73],[-195,24],[-194,12]],50,0,3);
  block(iron,-249,0,-181,16,54,0,4,2);
  for (const s of sides) {
    for(let i=0;i<6;++i){
      const x=-231+5.5*i, y=23+12*i;
      plate(steel,[[x,y],[x+31,y+4],[x+33,y+8],[x+2,y+5]],2.1,s*25,0.6);
    }
    stud(-190,102,25,s,3.5);
  }
  finish('Swept grip and guard');

  plate(iron,[[-287,164],[-282,223],[-248,232],[84,232],[112,211],
    [112,141],[78,115],[-102,115],[-114,124],[-240,124],[-259,144]],80,0,4);
  block(steel,-283,141,111,214,88,0,9,2);
  plate(olive,[[-273,171],[-261,208],[87,208],[101,193],[101,141],
    [90,132],[-233,132],[-244,141],[-244,155]],91,0,2);
  block(iron,-266,205,113,217,96,0,4,1.2);
  plate(field,[[-263,216],[-250,233],[84,233],[111,222],[111,214]],90,0,1.4);
  for (const s of sides) {
    plate(field,[[-248,172],[-241,193],[-225,198],[-79,198],[-64,185],
      [-67,149],[-77,142],[-223,142],[-229,151],[-229,163]],3.5,46*s,1);
    block(iron,-236,174,-87,193,4,s*48,7,1.2);
    block(black,-227,179,-94,190,3,s*50,5,0.6);
    block(milled,-216,185,-114,187,1.5,s*51.5,0.5,0.2);
    block(steel,-183,149,-100,160,4,s*48,4,0.9);
    pin(iron,-214,156,47,s,11,4);
    pin(milled,-214,156,51,s,6,2.5,8);
    plate(iron,[[-216,153],[-213,161],[-193,167],[-192,161]],4,54*s,0.8);
    pin(amber,-198,149,47,s,3.4,1.8);
    for(const [x,y] of [[-260,185],[-236,146],[-62,193],[-60,144],[83,193],[82,145]])
      stud(x,y,45.5,s);
    for(let i=0;i<3;i++){
      const x=-167+i*12;
      plate(cream,[[x,151],[x+4,151],[x+7,158],[x+3,158]],1,s*50,0);
    }
    for(const x of [-231,-106,56]) {
      block(steel,x,201,x+14,224,7,s*47,2,0.9);
      stud(x+7,214,50.5,s,3.2);
    }
    plate(light,[[-235,134],[-189,135],[-227,137]],1,s*45.5,0);
    plate(light,[[76,136],[86,134],[95,142]],1,s*45.5,0);
  }
  block(iron,-49,161,63,207,10,-48,5,1.8);
  block(black,-41,169,53,200,3,-53,3);
  block(steel,-39,171,27,197,3,-55,3);
  block(milled,-33,190,17,194,1.5,-56.5,1,0.4);
  for(let i=0;i<5;++i) block(iron,-29+i*9,175,-25+i*9,186,2,-56.5,1);
  pin(steel,-188,184,50,-1,8,20);
  block(iron,-204,174,-175,194,19,-75,5,2);
  for(let i=0;i<4;++i) block(steel,-200+i*6,176,-197+i*6,192,2,-84,1,0.5);
  // Raised top ridges leave clearance for the folding handle.
  block(iron,-242,230,-81,241,36,0,3,0.8);
  add(shape(rect(-13,-26,76,26,7),2,0.7).rotateX(Math.PI/2).translate(0,233,0),olive);
  for (const z of [-15,0,15])
    add(shape(rect(-3,-3,65,3,2),2,0.7).rotateX(Math.PI/2).translate(0,234,z),field);
  for(let i=0;i<10;i++) block(steel,-236+i*15,238,-225+i*15,246,42,0,2);
  block(iron,-252,237,-214,257,47,0,4,1.5);
  for(const s of sides){
    plate(steel,[[-244,251],[-243,268],[-238,274],[-226,274],[-220,257]],6,18*s,1.2);
    stud(-233,247,23.5,s,4.3);
  }
  axle(iron,-238,-230,8,259);
  finish('Armored receiver');

  // The asymmetric canvas box has broad binding tapes and contrasting metal keepers.
  block(iron,-81,106,111,132,136,13,7,2);
  block(webbing,-82,19,107,116,146,13,12,3.8);
  block(canvas,-77,24,102,113,151,13,10,4);
  block(field,-84,13,109,32,153,13,6,2.8);
  block(steel,-85,108,110,122,155,13,4,1.5);
  for (const s of sides) {
    const z = 13+75*s;
    block(webbing,-27,42,57,97,3,z,6,0.8);
    block(field,-22,47,52,92,3,z+1.5*s,5,1);
    for(let i=0;i<2;i++){
      const x=-7+i*21;
      plate(tan,[[x,58],[x+9,58],[x+22,81],[x+13,81]],1,z+3*s,0);
    }
    for(const x of [-53,79]){
      block(webbing,x-13,20,x+13,121,7,z+3*s,2,1);
      block(tan,x-9,26,x+9,114,3,z+7*s,1,0.7);
      plate(iron,rect(x-13,76,x+13,99,3),6,z+10*s,0.8,[rect(x-9,81,x+9,94,1)]);
      block(milled,x-11,85,x+11,89,3,z+13*s,1,0.5);
      block(webbing,x-7,56,x+7,86,3,z+10*s,2);
      block(amber,x-7,59,x+7,66,2,z+12*s,1,0.5);
    }
  }
  for(const x of [-78,104]){
    block(field,x-6,32,x+6,110,112,13,4,1.7);
    for(const z of [-21,47]) block(webbing,x-8,33,x+8,109,19,z,2,1.1);
  }
  finish('Field box and straps');

  block(iron,-49,159,60,206,18,49,6,1.8);
  block(black,-41,168,51,199,6,58,4);
  block(iron,-44,117,54,128,29,76,4,1);
  plate(black,[[-15,121],[-14,190],[5,190],[5,121]],11,80,1);
  for (const [i,[y,z]] of [[185,50],[185,66],[177,80],[162,85],[146,83],[130,80]].entries()) {
    axle(brass,-34,22,7.2,y,z,7,10);
    axle(brass,22,29,7,y,z,4.8,10);
    axle(copper,29,46,4.9,y,z,1.4,10);
    axle(brass,-38,-34.5,7.6,y,z,7.6,10);
    axle(iron,-35,-32,6.5,y,z,6.5,10);
    axle(i%2 ? steel : iron,-16,5,8.5,y,z,8.5,10);
    axle(milled,-15,-12,8.9,y,z,8.9,10);
  }
  finish('Decorative brass belt');

  // Open vents are modeled on both sides and the upper deck.
  block(iron,102,140,123,225,88,0,7,2.5);
  block(iron,321,147,356,224,83,0,7,2);
  axle(black,112,356,26);
  axle(steel,120,340,10,154);
  const slots = [];
  for(let i=0;i<7;++i) {
    const x=134+i*27;
    slots.push([[x,183],[x+12,183],[x+20,207],[x+8,207]]);
    axle(milled,x+3,x+7,26.6);
  }
  for (const s of sides) {
    plate(steel,rect(115,163,334,222,7),9,34*s,1.5,slots);
    plate(iron,[[120,168],[330,168],[330,175],[123,175]],6,38*s,1);
    plate(milled,[[129,216],[225,216],[145,218]],1,38.5*s,0);
    for(const x of [124,327]) stud(x,194,38.5,s,3.8);
  }
  const roofHoles=Array.from({length:6},(_,i) => rect(142+i*29,-20,158+i*29,20,3));
  add(shape(rect(111,-36,339,36,6),8,1.35,roofHoles).rotateX(Math.PI/2).translate(0,221,0),steel);
  plate(field,[[113,166],[130,133],[291,133],[326,147],[340,170],[335,181],
    [120,181]],81,0,2.6);
  for(const s of sides){
    plate(olive,[[123,171],[138,141],[289,141],[321,151],[328,175],[133,175]],
      7,42*s,1.5);
    for(let i=0;i<8;i++){
      const x=148+21*i;
      plate(field,[[x,146],[x+9,146],[x+16,170],[x+7,170]],4,46*s,0.8);
    }
    stud(136,165,45.5,s,3.5);
    stud(315,162,45.5,s,3.5);
    block(field,333,159,351,214,5,s*42,4,0.8);
    stud(342,200,44.5,s);
  }
  finish('Slotted heat shield and foregrip');

  for(const x of [-36,131]){
    block(steel,x-17,222,x+17,240,37,-12,3,1.2);
    axle(iron,x-18,x+18,10,240,-12);
    for (const s of sides) {
      axle(milled,x+15*s-2,x+15*s+2,10.5,240,-12);
    }
  }
  finish('Hinge sockets');
  plate(olive,[[-48,-2],[-43,13],[-20,73],[-12,80],[15,80],[15,62],
    [-2,62],[-26,-4]],17,0,2.3);
  plate(olive,[[117,-4],[140,-3],[129,58],[122,73],[114,80],[86,80],
    [86,63],[104,63]],17,0,2.3);
  for (const s of sides) {
    plate(field,[[-37,15],[-26,15],[-7,65],[-15,65]],2,8.5*s,0.6);
    plate(field,[[119,14],[129,14],[119,63],[110,63]],2,8.5*s,0.6);
    for (const x of [-10,112]) stud(x,71,8.5,s,4);
  }
  axle(iron,-3,105,12.5,71,0,12.5,12);
  axle(rubber,3,99,14,71,0,14,12);
  for(let i=0;i<9;++i) axle(steel,6+i*10.5,10+i*10.5,14.7,71,0,14.7,12);
  for(const x of [0,97]) axle(amber,x,x+5,15,71,0,15,12);
  finish('Folding carry grip', hinge);

  // A large ring silhouette and a deep, shadowed mouth at the tip.
  plate(iron,[[333,211],[337,244],[343,251],[352,251],[358,226],[356,211]],24,0,2.5);
  ring(steel,339,352,21,15.5,261);
  rod(iron,[346,243,0],[346,263,0],3.3,1.8,8);
  rod(amber,[346,262,0],[346,266,0],2,1.8,8);
  axle(iron,350,474,15);
  axle(milled,350,366,23,190,0,19);
  axle(steel,366,403,21);
  for (let i=0;i<4;++i) axle(iron,406+i*8,411+i*8,18.5);
  axle(milled,446,449,15.6);
  axle(steel,461,480,16,190,0,23);
  axle(iron,477,488,24);
  axle(milled,481,484,24.5);
  axle(black,487,512,13);
  ring(iron,485,537,16,12);
  for(let i=0;i<6;i++){
    const strip = shape(rect(485,-7.5,534,7.5,3),6,1.2)
      .translate(0,0,20).rotateX(i*Math.PI/3).translate(0,190,0);
    add(strip,steel);
  }
  ring(iron,529,539,24,12.5);
  ring(milled,537,540,22,14);
  finish('Barrel shroud and front sight');

  block(steel,360,153,397,195,45,0,5,1.6);
  rod(iron,[377,159,-45],[377,159,45],15,15,12);
  for(const s of sides){
    const a=[377,159,33*s], b=[442,11,137*s];
    const lerp = t => vector(a).lerp(vector(b),t).toArray();
    const section = (mat,t0,t1,r0,r1=r0) => rod(mat,lerp(t0),lerp(t1),r0,r1,10);
    section(steel,0,0.96,13,8.6);
    section(field,0,0.18,16);
    section(iron,0.17,0.22,15.7);
    section(iron,0.24,0.55,13,11.5);
    section(milled,0.54,0.59,13.5);
    section(steel,0.6,0.95,10,9);
    for(let i=0;i<3;++i) section(iron,0.34+i*0.06,0.37+i*0.06,13.6);
    section(iron,0.87,0.96,12);
    section(rubber,0.94,1,13);
    pin(steel,377,159,43,s,13,6,10);
    stud(377,159,49,s,7);
    block(iron,420,5,467,17,33,137*s,4,1.5);
    block(rubber,416,0,471,9,40,137*s,3,1.3);
    for(let i=0;i<4;i++) block(black,422+i*13,1,426+i*13,6,41,137*s,1,0.3);
  }
  finish('Deployed bipod');
  return root;
}
