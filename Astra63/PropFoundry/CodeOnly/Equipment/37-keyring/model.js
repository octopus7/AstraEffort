import * as THREE from 'three';

// The gaoler of the Drowned Abbey carries keys to the cloister, crypt and tower.
// All construction dimensions below are in centimetres.
export const view = [0.19, 0.18, 1];

const pi = Math.PI, rad = pi / 180;
const cos = Math.cos, sin = Math.sin;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const xy = points => points.map(([x, y]) => new THREE.Vector2(x, y));
const mirror = pts => pts.map(([x, y]) => [-x, y]);
const symmetrical = pts => pts.concat(mirror(pts.slice(1, -1)).reverse());
const scaled = (pts, amount, x0 = 0, y0 = 0) =>
  pts.map(([x, y]) => [x0 + (x - x0) * amount, y0 + (y - y0) * amount]);
function path(rows, samples = 6) {
  const pen = new THREE.Path();
  pen.moveTo(...rows[0]);
  for (const row of rows.slice(1)) {
    if (row.length === 2) pen.lineTo(...row);
    if (row.length === 4) pen.quadraticCurveTo(...row);
    if (row.length === 6) pen.bezierCurveTo(...row);
  }
  return pen.getPoints(samples).map(p => [p.x, p.y]);
}
function oval(rx, ry, x = 0, y = 0, n = 28, angle = 0) {
  return Array.from({length: n}, (_, i) => {
    const a = angle + 2 * pi * i / n;
    return [x + rx * cos(a), y + ry * sin(a)];
  });
}

// A finely tessellated relief can be domed without flattening its cutouts.
// Transform the normals with the same displacement as the surface.
function relief(base, height, step) {
  const pos = [], nor = [], uv = [];
  function split(a, b, c) {
    const lengths = [[a, b, c], [b, c, a], [c, a, b]];
    const square = ([p, q]) => (p[0]-q[0])**2 + (p[1]-q[1])**2;
    lengths.sort((aa, bb) => square(bb) - square(aa));
    for (const [p, q, r] of lengths) {
      if ((p[0]-q[0])**2 + (p[1]-q[1])**2 <= step * step) continue;
      const m = p.map((v, j) => (v + q[j]) * .5);
      split(p, m, r);
      split(m, q, r);
      return;
    }
    for (const [x, y, z, nx, ny, nz, u, v] of [a, b, c]) {
      const dx = (height(x + .01, y) - height(x - .01, y)) * 50;
      const dy = (height(x, y + .01) - height(x, y - .01)) * 50;
      const n = V(nx - nz * dx, ny - nz * dy, nz).normalize();
      pos.push(x, y, z + height(x, y));
      nor.push(n.x, n.y, n.z);
      uv.push(u, v);
    }
  }
  const {position: p, normal: n, uv: tex} = base.attributes;
  const vert = i => [p.getX(i),p.getY(i),p.getZ(i), n.getX(i),n.getY(i),n.getZ(i),tex.getX(i),tex.getY(i)];
  for (let i = 0; i < p.count; i += 3) split(vert(i), vert(i+1), vert(i+2));
  base.dispose();
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  return g;
}

export function createProp() {
  const root = new THREE.Group();
  root.name = 'Keys of the Drowned Abbey';
  const material = (name, color, metalness, roughness, emissive = 0) =>
    new THREE.MeshStandardMaterial({name, color, metalness, roughness, emissive, vertexColors: true});
  const black = material('Charcoal in the recesses', 0x221b2b, .22, .71);
  const iron = material('Storm blue forged iron', 0x536985, .58, .38);
  const gun = material('Blued steel patina', 0x344060, .5, .44);
  const steel = material('Burnished edges of iron', 0x91acc1, .63, .35);
  const pale = material('Silver high ridges', 0xd0dcd8, .59, .33);
  const bronze = material('Oxidised old bronze', 0x8d4d2b, .49, .47);
  const brass = material('Butterscotch brass', 0xe39442, .57, .37);
  const gilt = material('Gilded edge polish', 0xffcf74, .57, .32);
  const leather = material('Oxblood leather', 0xa93128, .05, .59);
  const red = material('Cordovan leather highlights', 0xdc4e32, .05, .57);
  const wine = material('Deep leather creases', 0x601f28, .04, .69);
  const ivory = material('Scrimshaw bone', 0xe3bf8e, .08, .48);
  const stain = material('Sepia in the old ivory', 0x99603e, .05, .58);
  const enamel = material('Midnight verdigris', 0x10656d, .35, .33);
  const gem = material('Faceted spectral beryl', 0x18daca, .27, .2, 0x034d48);
  const spark = material('Spectral heart', 0x9effe8, .06, .26, 0x148773);

  function group(parent, name, x = 0, y = 0, z = 0) {
    const g = new THREE.Group();
    g.name = name;
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  }
  function part(parent, geo, mat, x = 0, y = 0, z = 0) {
    const item = new THREE.Mesh(geo, mat);
    item.name = mat.name;
    item.position.set(x, y, z);
    parent.add(item);
    return item;
  }
  function plate(parent, contour, holes, d, b, mat, z = 0, dome = null) {
    const shape = new THREE.Shape(xy(contour));
    for (const hole of holes) {
      const pts = xy(hole);
      shape.holes.push(new THREE.Path(THREE.ShapeUtils.isClockWise(pts) ? pts.reverse() : pts));
    }
    let geo = new THREE.ExtrudeGeometry(shape, {
      depth: d - 2*b, bevelEnabled: !!b, bevelSize: b, bevelThickness: b, bevelSegments: 2
    });
    geo.translate(0, 0, -d/2 + b);
    if (dome) geo = relief(geo, dome, .52);
    return part(parent, geo, mat, 0, 0, z);
  }
  function turn(parent, rows, mat, sides = 24) {
    const profile = rows[0][1] > rows.at(-1)[1] ? rows.slice().reverse() : rows.slice();
    if (profile[0][0]) profile.unshift([0, profile[0][1]]);
    if (profile.at(-1)[0]) profile.push([0, profile.at(-1)[1]]);
    const m = part(parent, new THREE.LatheGeometry(xy(profile), sides), mat);
    m.rotation.y = pi / sides;
    return m;
  }
  function collar(parent, y, r, w, mat, sides = 24) {
    const b = Math.min(.095, w * .28);
    return turn(parent, [[r-b,y-w*.5],[r,y-w*.5+b],[r,y+w*.5-b],[r-b,y+w*.5]],mat,sides);
  }
  function stud(parent, x, y, z, r, mat, side = 1, sides = 10) {
    const g = group(parent, 'Peened rivet', x, y, z * side);
    g.rotation.x = side*pi/2;
    turn(g, [[r*.9,-.04],[r,.015],[r*.88,r*.41],[r*.58,r*.58]], mat, sides);
  }
  function tube(parent, points, radius, mat, closed = false, segments = 30, sides = 8) {
    const spline = new THREE.CatmullRomCurve3(points.map(p => V(...p)), closed);
    return part(parent, new THREE.TubeGeometry(spline, segments, radius, sides, closed),mat);
  }
  function gemCut(parent, x, y, z, r, h, side = 1) {
    const mount = group(parent, 'Beryl setting', x, y, z*side);
    mount.rotation.y = side < 0 ? pi : 0;
    const lozenge = [[0,h],[r,0],[0,-h],[-r,0]];
    plate(mount, scaled(lozenge,1.23), [], .18, .052, gilt, .025);
    plate(mount, scaled(lozenge,1.04), [], .14, .033, enamel, .114);
    const cut = turn(mount, [[1, .17],[1,.22],[.55,.22+r*.42],[0,.23+r*.56]],gem,4);
    cut.rotation.set(pi/2, 0, 0);
    cut.scale.set(r, 1, h);
    cut.geometry = cut.geometry.toNonIndexed();
    cut.geometry.computeVertexNormals();
  }

  // Swept ferrules and leather sections share the curvature of the great ring.
  const R = 8.2;
  function sweep(parent, rows, mat, sides = 16) {
    const geo = new THREE.BufferGeometry(), vs = [], uvs = [], ids = [];
    for (let i = 0; i < rows.length; ++i) {
      const [angle, size, skew = 0] = rows[i];
      for (let j = 0; j <= sides; ++j) {
        const b = 2*pi*j/sides, a = (angle+skew*cos(b))*rad;
        const q = R+size*cos(b);
        vs.push(q*cos(a), q*sin(a), size*sin(b));
        uvs.push(i/(rows.length-1),j/sides);
        if (i && j) {
          const k = i*(sides+1)+j, l = k-sides-1;
          ids.push(l-1,k-1,k, l-1,k,l);
        }
      }
    }
    geo.setIndex(ids);
    geo.setAttribute('position',new THREE.Float32BufferAttribute(vs,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
    geo.computeVertexNormals();
    const normals = geo.attributes.normal;
    for (let i = 0; i < rows.length; i++) {
      const a = i*(sides+1), b = a+sides;
      const n = V().fromBufferAttribute(normals,a).add(V().fromBufferAttribute(normals,b)).normalize();
      for (const index of [a,b]) normals.setXYZ(index,n.x,n.y,n.z);
    }
    return part(parent,geo,mat);
  }
  function cuff(parent, angle, width, r, mat) {
    const a = angle-width/2, b = angle+width/2, s = Math.min(.63,width*.24);
    const n = Math.ceil(width/4);
    const body = Array.from({length:n+1},(_,i)=>[a+s+i*(b-a-2*s)/n,r]);
    sweep(parent, [[a,.62],[a,r-.085],...body,[b,r-.085],[b,.62]], mat);
  }
  const hoop = group(root,'Gaoler’s forged shackle');
  const shackle = sweep(hoop,Array.from({length:121},(_,i)=>[3*i,.686+.012*sin(i*pi*14/60)]),iron,24);
  function scuff(from, to, width, edge, mat = steel) {
    for (const side of [-1,1]) {
      const vs = [], uvs = [], ids = [];
      for (let i = 0; i <= 10; i++) {
        const t = i/10, a = (from+t*(to-from))*rad;
        for (const s of [-1,1]) {
          const offset = edge+s*(.002+width*sin(pi*t))+.038*cos(t*4);
          const z = Math.sqrt((.693+.012*sin(a*14))**2-offset**2);
          vs.push((R+offset)*cos(a),(R+offset)*sin(a),z*side);
          uvs.push(t,.5+s*.5);
        }
        if(i) {
          const k = 2*i;
          if (side>0) ids.push(k-2,k-1,k+1,k-2,k+1,k);
          else ids.push(k-2,k+1,k-1,k-2,k,k+1);
        }
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.Float32BufferAttribute(vs,3));
      geo.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
      geo.setIndex(ids); geo.computeVertexNormals();
      part(hoop,geo,mat);
    }
  }
  for (const [a,b,w,r] of [[22,38,.039,.434],[24,29,.02,.3],[165,187,.053,.382],
    [180,189,.027,.259],[208,216,.04,.344],[238,256,.042,-.426],
    [277,294,.044,-.39],[325,348,.038,.478],[326,332,.03,.36]]) scuff(a,b,w,r);
  cuff(hoop,90,86,.803,wine);
  for (let i = 0; i < 10; i++) {
    const a = 48 + i*8.4;
    const skew = i===0?0:2.7, next = i===9?0:2.7;
    sweep(hoop,[[a,.78,skew],[a+.36,.907,skew],[a+1.2,.954,skew],
      [a+5,.94,next],[a+7.54,.903,next],[a+8.26,.793,next]],i%3===0 ? red:leather);
    sweep(hoop,[[a+.42,.905,skew],[a+.79,.952,skew],[a+1.02,.946,skew]],red);
  }
  for (const a of [45,135]) {
    cuff(hoop,a,10.4,1.025,bronze);
    cuff(hoop,a,7,1.059,brass);
    for (const s of [-1,1]) cuff(hoop,a+s*3.98,1.57,1.114,gilt);
    for (const face of [-1,1]) stud(hoop,R*cos(a*rad),R*sin(a*rad),1.01,.23,gun,face);
  }
  // Hinge, pin and keep of the opening section.
  cuff(hoop,14,18,.8,gun);
  cuff(hoop,14,10,.87,steel);
  for (const s of [-1,1]) cuff(hoop,14+s*6.1,2.4,.922,brass);
  for (const side of [-1,1]) {
    const x = R*cos(14*rad), y = R*sin(14*rad);
    stud(hoop,x,y,.825,.405,iron,side,12);
    stud(hoop,x,y,1.012,.25,gilt,side,8);
  }

  // The two ends of a leather tally tied through the ring.
  const tie = group(hoop,'Cordovan prison tally', R*cos(156*rad), R*sin(156*rad), 0);
  function strap(outline, shade, z, twist, stripes) {
    plate(tie,outline,[],.205,.066,shade,z,twist);
    for (const stripe of stripes) {
      for (const face of [-1,1]) tube(tie, stripe.map(([x,y])=>[x,y,z+twist(x,y)+.111*face]), .04,
        face>0 ? red : wine, false, 24, 6);
    }
  }
  strap(path([[-.48,.03],[-2.27,-.92,-2.06,-3.55],[-2.03,-5.56,-3.795,-7.43],[-2.54,-6.966],
    [-2.11,-7.56],[-.794,-5.11,-.792,-3.56],[-.686,-1.88,.59,.016]]),
    leather,-.941, (x,y)=>.19*sin(1.4*y+.55)+.09*x+.054*y, [
      [[-.52,-.31],[-1.579,-1.74],[-1.867,-3.38],[-2.124,-5.35],[-3.103,-6.91]]
    ]);
  strap(path([[-.433,.05],[-1.642,-.52,-2.2,-1.55],[-3.16,-3.38,-5.9,-3.73],[-4.82,-4.35],
    [-5.45,-5.25],[-2.08,-4.95,-1.12,-2.87],[-.49,-1.55,.497,-.264]]),
    leather,.872,(x,y)=>.17*sin(-y*.77)-.103*Math.max(-x-1,0),[
      [[-.56,-.239],[-1.55,-.977],[-2.22,-2.08],[-3.48,-3.19],[-5.25,-3.81]],
      [[.092,-.563],[-.94,-1.99],[-1.72,-3.4],[-3.01,-4.32],[-4.97,-5]]
    ]);
  cuff(hoop,156,12,.988,wine);
  cuff(hoop,156,9.25,1.084,leather);
  cuff(hoop,156,4.2,1.127,red);
  for (const side of [-1,1]) stud(tie,0,0,1.10,.355,brass,side,8);

  // The small oval links pass through the ring in one plane and the
  // differently canted eyes of the keys in the other.
  function hang(name, angle, lean, twist, fall, mat, dark) {
    const a = (angle-90)*rad;
    const mount = group(root,name,R*cos(a),R*sin(a),0);
    mount.rotation.z = lean*rad;
    const link = group(mount,'Oval swivel',0,-.121,0);
    link.rotation.y = (twist*.43+13)*rad;
    const linkPts = Array.from({length:20},(_,i)=>{
      const t = 2*pi*i/20;
      return [0,-.84+1.98*cos(t),1.173*sin(t)];
    });
    tube(link, linkPts, .315, steel,true,48,10);
    const splice = group(link,'Bronze splice',0,-.84,1.173);
    collar(splice,0,.375,.53,brass,12);
    const key = group(mount,'Pierced key',0,-3.125,0);
    key.rotation.order = 'YXZ';
    key.rotation.x = fall*rad;
    key.rotation.y = twist*rad;
    plate(key,oval(1.043,1.09),[oval(.65,.67)],.698,.119,dark);
    for (const s of [-1,1]) {
      plate(key,oval(.964,1.009),[oval(.711,.74)],.146,.056,mat,.368*s);
    }
    return key;
  }

  function ribbon(parent, outline, z, thickness, mat, close = false) {
    for (const side of [-1,1])
      tube(parent,outline.map(([x,y])=>[x,y,z*side]),thickness,mat,close,Math.max(12,outline.length*2),7);
  }
  // A cast trefoil bow. Its three openings meet at a repousse diamond.
  const cloister = hang('Cloister • trefoil',-40,-25,23,6,gilt,bronze);
  {
    const bow = group(cloister,'Cast trefoil',0,-3.81,0);
    const edge = symmetrical(path([[0,3.12],[1.31,2.45,1.74,1.64,1.47,.99],
      [2.56,1.17,3.29,.53,3.19,-.3],[3.08,-1.17,2.18,-1.72,1.57,-1.52],
      [1.38,-1.97,.74,-2.33,.61,-2.67],[0,-2.85]]));
    const arch = symmetrical(path([[0,2.35],[1.05,1.52,.86,1.04,.46,.74],[0,.44]]));
    const leaf = path([[.73,-.03],[1.27,.77,2.59,.69,2.52,-.27],
      [2.43,-1.12,1.27,-1.26,.73,-.03]]);
    leaf.pop();
    const slot = [[0,-.65],[.621,-.966],[0,-1.8],[-.621,-.966]];
    const holes = [arch,leaf,mirror(leaf),slot];
    plate(bow,edge,holes,.865,.132,bronze);
    for (const side of [-1,1]) {
      plate(bow,scaled(edge,.971),holes,.173,.057,brass,.449*side);
      gemCut(bow,0,-.022,.508,.48,.565,side);
      for (const s of [-1,1]) {
        stud(bow,2.915*s,-.11,.516,.192,gilt,side,8);
        stud(bow,1.15*s,-1.277,.52,.119,gilt,side,8);
      }
    }
    ribbon(bow,scaled(arch,1.15,0,1.37),.536,.061,gilt,true);
    for (const s of [-1,1]) {
      ribbon(bow,[[.59*s,.463],[1.24*s,.816],[2.11*s,.83],[2.64*s,.541]],.526,.071,gilt);
      ribbon(bow,[[.62*s,-.49],[1.29*s,-1.024],[2*s,-1.24],[2.53*s,-1.053]],.523,.07,gilt);
    }
    turn(cloister,[[.73,-6.01],[.85,-6.4],[.738,-6.86],[.51,-7.39],[.459,-10.8],
      [.586,-11.57],[.59,-16.9],[.627,-17.38],[.514,-17.54]],brass,16);
    collar(cloister,-6.458,1.024,.395,gilt,16);
    collar(cloister,-6.96,.764,.26,gun,16);
    collar(cloister,-7.28,.625,.22,gilt);
    collar(cloister,-11.57,.661,.47,bronze);
    collar(cloister,-11.47,.722,.231,gilt);
    collar(cloister,-12.18,.668,.222,gun);
    collar(cloister,-16.83,.681,.23,gilt);
    for (const side of [-1,1]) {
      const groove = [[0,-7.45],[.131,-7.92],[.11,-10.35],[0,-11.03],[-.11,-10.35],[-.131,-7.92]];
      plate(cloister,groove,[],.072,.022,bronze,.474*side);
    }
    const ward = [[-.37,-12.57],[-2.17,-12.57],[-2.17,-13.45],[-2.914,-13.45],[-2.914,-12.57],
      [-3.83,-12.57],[-4.19,-12.909],[-4.19,-13.89],[-3.59,-13.89],[-3.59,-14.63],
      [-2.6,-14.63],[-2.6,-15.38],[-4.17,-15.38],[-4.17,-16.04],[-2.085,-16.04],
      [-2.085,-15.35],[-1.365,-15.35],[-1.365,-16.04],[-.37,-16.04]];
    const bitHole = [[-1.037,-14.003],[-1.572,-13.35],[-2.08,-14.003],[-1.572,-14.653]];
    plate(cloister,ward,[bitHole],.774,.116,brass);
    ribbon(cloister,scaled(bitHole,1.25,-1.572,-14),.376,.059,gilt,true);
    for (const s of [-1,1]) {
      stud(cloister,-3.534,-13.246,.377,.166,bronze,s,8);
      plate(cloister,[[-3.943,-15.577],[-2.476,-15.577],[-2.387,-15.749],[-3.855,-15.716]],
        [],.046,.017,gilt,.385*s);
      plate(cloister,[[-3.39,-14.186],[-3.255,-13.906],[-2.815,-14.179],[-3.276,-14.273]],
        [],.054,.02,bronze,.378*s);
    }
  }

  // Short iron tower key, with a working miniature portcullis silhouette.
  const tower = hang('Tower • portcullis',39,24,-13,11,steel,gun);
  {
    const bow = group(tower,'Arched iron grille',0,-3.91,0);
    const outer = symmetrical([[0,3.285],[1.328,2.58],[2.793,1.08],[2.793,-1.19],
      [1.41,-2.51],[.76,-2.51],[.67,-2.81],[0,-2.93]]);
    const inner = symmetrical([[0,2.302],[.96,1.72],[1.987,.7],[1.987,-.815],
      [1.073,-1.707],[0,-1.707]]);
    plate(bow,outer,[inner],.92,.141,gun);
    for (const side of [-1,1]) {
      plate(bow,scaled(outer,.959),[scaled(inner,1.053)],.196,.073,steel,.478*side);
      for(const s of [-1,1]) {
        for (const y of [-.975,.92]) stud(bow,2.39*s,y,.569,.222,brass,side);
        stud(bow,1.216*s,-2.028,.572,.15,gun,side);
      }
      gemCut(bow,0,2.696,.572,.296,.366,side);
    }
    for(const s of [-1,1]) {
      ribbon(bow,[[s*.625,2.41],[s*1.092,2.14],[s*2.06,1.138]],.568,.065,pale);
      ribbon(bow,[[s*2.404,.54],[s*2.404,-.56]],.57,.059,iron);
    }
    for (const s of [-1,0,1]) {
      const h = s===0 ? 2.48 : 1.83;
      const bar = group(bow,'Gothic palisade',s*.944,0,0);
      turn(bar,[[.2,h],[.173,h-.364],[.157,-.754],[.304,-.826],[.03,-1.47]],iron,8);
      collar(bar,-.811,.313,.183,brass,8);
    }
    plate(bow,[[-2.158,.482],[2.158,.482],[2.158,.113],[-2.158,.113]],[],.503,.071,brass);
    for (const side of [-1,1]) for (const s of [-1,0,1])
      stud(bow,s*.944,.299,.24,.166,gilt,side,8);
    turn(tower,[[.759,-6.302],[.89,-6.64],[.661,-7.1],[.521,-7.23],[.504,-9.575],
      [.592,-9.924],[.592,-15.2],[.538,-15.47],[.342,-15.7]],steel,12);
    collar(tower,-6.505,1.022,.395,brass,16);
    collar(tower,-7.02,.761,.25,gun,16);
    collar(tower,-7.429,.594,.163,brass);
    collar(tower,-9.77,.68,.357,gun);
    collar(tower,-10.066,.729,.254,brass);
    collar(tower,-15.035,.685,.319,bronze);
    collar(tower,-15.06,.703,.2,brass);
    const bit = [[.372,-10.56],[1.56,-10.56],[1.56,-11.21],[2.338,-11.21],[2.338,-10.56],
      [3.629,-10.56],[4.036,-11.01],[4.036,-11.77],[3.301,-11.77],[3.301,-12.38],
      [2.576,-12.38],[2.576,-13.14],[3.301,-13.14],[3.301,-13.79],[4.036,-13.79],
      [4.036,-14.458],[2.415,-14.458],[2.415,-13.878],[1.573,-13.878],
      [1.573,-14.458],[.372,-14.458]];
    plate(tower,bit,[],.847,.11,iron);
    for (const s of [-1,1]) {
      plate(tower,scaled(bit,.955,2.1,-12.52),[],.157,.052,steel,.422*s);
      plate(tower,[[1.43,-11.569],[1.863,-12.58],[1.43,-13.61],[1.008,-12.58]],[],
        .093,.037,iron,.502*s);
      stud(tower,1.433,-12.583,.484,.383,gun,s,8);
      stud(tower,1.433,-12.583,.633,.234,brass,s,8);
      plate(tower,[[2.607,-10.899],[3.573,-10.899],[3.775,-11.18],[3.588,-11.111]],
        [],.043,.016,pale,.494*s);
      plate(tower,[[2.794,-14.19],[3.817,-14.143],[3.623,-14.05],[2.856,-14.059]],
        [],.042,.016,pale,.494*s);
      plate(tower,[[0,-7.733],[.147,-8.369],[0,-9.496],[-.147,-8.369]],[],.084,.027,iron,.48*s);
    }
  }

  const crypt = hang('Crypt • death’s head',-2,-3,2,-7,gilt,gun);
  const crest = group(crypt,'Quatrefoil reliquary',0,-4.037,0);
  {
    const shield = symmetrical(path([[0,3.578],[.84,3.193],[1.366,3.315],
      [1.935,2.667],[3.09,2.028],[3.113,1.138],[4.013,.185],
      [3.442,-.561],[3.61,-1.336],[2.3,-1.731,2.031,-2.551],
      [1.349,-2.391],[.714,-3.243],[0,-3.415]]));
    const bezel = symmetrical(path([[0,3.063],[1.831,2.686,2.757,1.386,2.764,.659],
      [3.318,.028],[2.91,-.785],[2.962,-1.214],[2.064,-1.377,1.755,-2.063],
      [1.444,-2.128],[.662,-2.841],[0,-2.969]]));
    plate(crest,shield,[],.974,.16,gun);
    for (const side of [-1,1]) {
      plate(crest,scaled(shield,.964),[],.299,.115,brass,.493*side);
      plate(crest,scaled(shield,.912),[],.257,.083,iron,.679*side);
      plate(crest,bezel,[],.161,.073,bronze,.804*side);
      plate(crest,scaled(bezel,.958),[],.148,.061,black,.908*side);
      for (const s of [-1,1]) {
        stud(crest,s*3.449,.179,.785,.275,bronze,side,8);
        stud(crest,s*3.449,.179,.911,.188,gilt,side,8);
        stud(crest,s*2.614,1.717,.801,.162,gilt,side,8);
        stud(crest,s*2.184,-1.77,.8,.145,gilt,side,8);
      }
    }
    // Reverse of the seal, chased in brass and blue-green enamel.
    const reverse = group(crest,'Abbey seal');
    reverse.rotation.y = pi;
    plate(reverse,oval(2.341,2.341),[],.261,.098,gun,1.004);
    plate(reverse,oval(2.142,2.142),[],.148,.06,enamel,1.091);
    tube(reverse,oval(2.201,2.201).map(([x,y])=>[x,y,1.149]),.085,gilt,true,40);
    const star = Array.from({length:16},(_,i)=>{
      const r = i%2 ? .639 : i%4 ? 1.405 : 1.915;
      return [r*cos(i*pi/8),r*sin(i*pi/8)];
    });
    plate(reverse,star,[],.262,.061,brass,1.202);
    gemCut(reverse,0,0,1.318,.592,.871);
    for (let i=0;i<8;i++) {
      const a = (i+.5)*pi/4;
      stud(reverse,1.734*cos(a),1.734*sin(a),1.153,.122,gilt);
    }
  }

  // Domed ivory, cut completely through at the two orbits and nasal cavity.
  {
    const skull = group(crest,'Carved death’s head',0,.091,0);
    const outline = symmetrical(path([[0,2.587],[1.443,2.587,2.543,1.788,2.576,.773],
      [2.64,.19,2.465,-.216],[2.743,-.583,2.513,-1.066,2.243,-1.225],
      [1.767,-1.198,1.321,-1.477,1.387,-1.883],[.937,-1.949],[0,-2.041]]));
    const orbit = path([[.36,.056],[.767,.215,1.477,.609,1.949,.699],
      [2.267,.593,2.28,-.22,1.864,-.642],[1.358,-1.071,.71,-.971,.46,-.673],
      [.294,-.419,.29,-.127,.36,.056]]);
    orbit.pop();
    const nose = symmetrical(path([[0,-.484],[.135,-.626,.548,-1.268,.48,-1.427],
      [.384,-1.588,.17,-1.512,0,-1.355]]));
    const dome = (x,y) => .958 - .077*x*x - .061*(y-.14)**2 +
      .166*Math.exp(-((y-.33-.263*Math.abs(x))**2)*4.6) +
      .143*Math.exp(-((Math.abs(x)-1.866)**2+(y+.948)**2)*4);
    plate(skull,scaled(outline,.968),[],.609,.149,black,1.001,dome);
    plate(skull,outline,[orbit,mirror(orbit),nose],.616,.145,ivory,1.237,dome);
    // A shallow dark undercut joins and separates the five carved teeth.
    plate(skull,[[-1.455,-1.517],[1.455,-1.517],[1.278,-2.286],[.687,-2.539],
      [-.714,-2.539],[-1.294,-2.298]],[],.587,.133,black,1.344);
    for (const s of [-2,-1,0,1,2]) {
      const i = Math.abs(s);
      const tooth = group(skull,'Ivory tooth',s*.57,-2.055+i*.09,1.921-i*i*.036);
      tooth.rotation.z = s*.062;
      tooth.rotation.y = s*.132;
      const w = .217-i*.014, h = .461-i*.049;
      const shape = [[-w,h*.65],[0,h],[w,h*.68],[w*.922,-h*.69],[w*.633,-h],
        [-w*.787,-h+.043],[-w,-h*.546]];
      plate(tooth,shape,[],.506,.071,ivory);
    }
    for (const s of [-1,1]) {
      const crystal = group(skull,'Soul light',1.222*s,-.19,1.348+dome(1.222,-.19));
      crystal.rotation.z = .24*s;
      crystal.rotation.y = .18*s;
      stud(crystal,0,0,-.084,.42,enamel,1,8);
      const eye = turn(crystal,[[.382,.011],[.403,.064],[.202,.274],[.02,.318]],gem,6);
      eye.rotation.set(pi/2,0,0);
      eye.geometry = eye.geometry.toNonIndexed();
      eye.geometry.computeVertexNormals();
      plate(crystal,[[0,.165],[.059,.018],[0,-.153],[-.052,0]],[],.046,.017,spark,.309);
    }
    // The pair of branching age cracks follows the dome itself.
    for (const mark of [
      [[-.57,2.566],[-.663,2.199],[-.504,1.963],[-.792,1.657],[-.781,1.361]],
      [[-.516,1.967],[-.407,1.792],[-.296,1.704]],
      [[1.773,-.788],[1.721,-1.047],[1.911,-1.235]]]) {
      tube(skull,mark.map(([x,y])=>[x,y,1.543+dome(x,y)]),.023,stain,false,14,6);
    }
  }
  // The master key has an octagonal, double-shouldered shank and deep wards.
  {
    turn(crypt,[[.777,-6.793],[1.044,-7.359],[1.201,-7.594],[1.103,-7.931],
      [.839,-8.454],[.727,-9.062],[.681,-12.898],[.862,-13.884],[.856,-19.98],
      [.777,-20.779],[.461,-21.189]],iron,12);
    collar(crypt,-7.368,1.361,.398,brass,12);
    collar(crypt,-7.285,1.373,.126,gilt,12);
    collar(crypt,-7.847,1.181,.191,bronze,16);
    collar(crypt,-8.333,1.033,.389,gilt,16);
    collar(crypt,-8.848,.859,.257,gun,16);
    collar(crypt,-8.959,.883,.161,brass,16);
    for (const side of [-1,1]) {
      const line = [[0,-9.212],[.307,-9.851],[.226,-12.216],[0,-12.905],
        [-.226,-12.216],[-.307,-9.851]];
      plate(crypt,line,[],.104,.042,gun,.689*side);
      plate(crypt,scaled(line,.822,0,-11.051),[],.063,.023,steel,.757*side);
      gemCut(crypt,0,-10.981,.791,.268,.621,side);
    }
    collar(crypt,-13.273,.902,.299,bronze);
    collar(crypt,-13.314,.928,.153,gilt);
    collar(crypt,-13.939,.97,.43,gun,16);
    collar(crypt,-14.13,1.018,.238,brass,16);
    collar(crypt,-20.33,.979,.329,brass,16);
    collar(crypt,-20.618,.898,.149,gilt,16);
    const bit = [[.482,-14.647],[2.701,-14.647],[2.701,-15.572],[3.595,-15.572],
      [3.595,-14.647],[5.032,-14.647],[5.507,-15.13],[5.507,-16.012],
      [4.606,-16.012],[4.606,-16.919],[5.507,-16.919],[5.507,-17.983],
      [3.785,-17.983],[3.785,-18.951],[5.507,-18.951],[5.507,-19.63],
      [4.979,-19.899],[2.719,-19.899],[2.719,-19.009],[1.811,-19.009],
      [1.811,-19.899],[.477,-19.899]];
    const hole = [[2.301,-15.838],[2.715,-16.38],[2.715,-17.019],
      [3.436,-17.019],[3.436,-17.866],[2.715,-17.866],[2.715,-18.533],
      [1.887,-18.533],[1.887,-17.866],[1.166,-17.866],[1.166,-17.019],
      [1.887,-17.019],[1.887,-16.38]];
    plate(crypt,bit,[hole],1.097,.129,gun);
    for (const s of [-1,1]) {
      plate(crypt,scaled(bit,.966,2.957,-17.31),[scaled(hole,1.04,2.23,-17.371)],.255,.08,steel,.594*s);
      plate(crypt,scaled(hole,1.149,2.3,-17.319),[scaled(hole,1.073,2.3,-17.319)],.048,.014,iron,.715*s);
      stud(crypt,4.23,-16.961,.719,.232,bronze,s,8);
      stud(crypt,4.23,-16.961,.812,.145,gilt,s,8);
    }
    ribbon(crypt,[[1.031,-15.082],[1.891,-15.082],[2.294,-15.171]],.727,.072,gilt);
    ribbon(crypt,[[3.957,-15.119],[4.681,-15.119],[4.996,-15.447]],.727,.072,gilt);
    ribbon(crypt,[[3.115,-19.488],[4.26,-19.488],[4.87,-19.456]],.727,.065,gilt);
  }

  // Broad value strokes in object space and a lighter hand-polished bevel.
  // Keep all coloration in vertex attributes for later baking.
  root.updateMatrixWorld(true);
  const p = V(), n = V();
  root.traverse(obj => {
    if (!obj.isMesh) return;
    const geo = obj.geometry, m = obj.material;
    const {position,normal} = geo.attributes;
    const colors = new Float32Array(position.count*3);
    const polished = m.metalness > .4;
    for (let j=0; j<position.count; j++) {
      p.fromBufferAttribute(position,j).applyMatrix4(obj.matrixWorld);
      n.fromBufferAttribute(normal,j);
      const stroke = .064*sin(p.x*1.688+p.y*.712+p.z)+.041*sin(p.y*3.83-p.z*.776+p.x*.7);
      const facet = Math.abs(n.z);
      const highlight = polished ? .181*4*facet*(1-facet) : 0;
      const machined = polished && geo.type==='LatheGeometry' && Math.abs(n.y)<.925;
      const sheen = machined ? .813+.53*Math.pow(Math.max(0,Math.abs(.436*n.x+.9*n.z)),12)+
        .16*Math.pow(Math.abs(n.x),6) : 1;
      n.transformDirection(obj.matrixWorld);
      let shade = 1.002+stroke*1.25+.085*n.y+highlight+.109*cos(.362*p.x-.296*p.y);
      shade *= sheen;
      if (obj===shackle) {
        const q = Math.hypot(p.x,p.y)-R;
        shade *= .79 + .368*Math.cos(6.729*q-1.11) + .225*q + .13*Math.cos(1.57*p.y-p.x*.676);
      }
      if (m===black || m===gun) shade *= .86;
      if (m===ivory) {
        const warmth = THREE.MathUtils.clamp(.515+(p.y+15.03)*.157,0,1);
        shade *= 1.021+.072*n.y;
        colors.set([shade,shade*(.741+.259*warmth),shade*(.533+.467*warmth)],3*j);
      } else {
        colors.set([shade*1.026,shade,shade*(1.028-.043*n.y)],3*j);
      }
    }
    geo.setAttribute('color',new THREE.BufferAttribute(colors,3));
  });
  root.scale.setScalar(.01);
  root.rotation.z = -.032;
  return root;
}
