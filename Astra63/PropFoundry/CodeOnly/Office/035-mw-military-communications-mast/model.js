import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.47, .37, 1];

const PI = Math.PI, TAU = 2 * PI, V = (x, y, z) => new T.Vector3(x, y, z);
const up = V(0, 1, 0);
const initialBearing = .366;

export function setState(root, active) {
  root.getObjectByName('Sector head').rotation.y = initialBearing + (active ? .86 : 0);
  const lens = root.getObjectByName('Obstruction light').material;
  lens.color.setHex(active ? 0xff6031 : 0xbb3524);
  lens.emissive.setHex(0xff2d08);
  lens.emissiveIntensity = active ? 3.2 : 0;
  root.getObjectByName('Link indicators').material.emissiveIntensity = active ? 1.9 : 0;
}

export function createProp() {
  const root = new T.Group();
  root.name = 'Expeditionary communications mast';

  const paint = (name, color, metalness=.25, roughness=.59) =>
    new T.MeshStandardMaterial({ name, color, metalness, roughness });
  const olive = paint('Field enamel', 0x657354);
  const sage = paint('Faded sage enamel', 0x879071);
  const pine = paint('Deep green enamel', 0x424f40);
  const iron = paint('Blued steel', 0x354248, .62, .43);
  const alloy = paint('Brushed aluminum', 0x9ba299, .62, .41);
  const bolt = paint('Zinc hardware', 0xc3c7b6, .65, .34);
  const black = paint('Cable jacket', 0x1b2328, .03, .74);
  const shadow = paint('Recesses', 0x10191d, .08);
  const saffron = paint('Safety ochre', 0xf5a128, .22, .46);
  const red = paint('Safety orange', 0xce4927);
  const glint = paint('Edge wear', 0xc0b996);
  const cream = paint('Warm fiberglass', 0xe4dfc6, .08, .45);
  const shell = paint('Sand composite', 0xb7b49a, .12, .58);
  const ceramic = paint('Reflective ivory', 0xf2eed9, .17, .40);
  const pad = paint('Cast foot block', 0x888a80, .03, .93);
  const pixel = paint('Signal glass', 0x54cabc, .18, .31);
  pixel.emissive.setHex(0x1cffca);
  const ruby = paint('Red Fresnel glass', 0xbb3524, .08, .19);

  function group(parent, name, at=[0,0,0], rot=[0,0,0]) {
    const obj = new T.Group();
    obj.name = name;
    obj.position.set(...at);
    obj.rotation.set(...rot);
    parent.add(obj);
    return obj;
  }
  function put(parent, name, g, mat, at=[0,0,0], rot=[0,0,0]) {
    const obj = new T.Mesh(g, mat);
    obj.name = name;
    obj.position.set(...at);
    obj.rotation.set(...rot);
    parent.add(obj);
    return obj;
  }
  const box = (p, name, m, size, at, rot) =>
    put(p, name, new T.BoxGeometry(...size), m, at, rot);
  const cyl = (p, name, m, r, h, at, n=10, rot=[0,0,0], top=r) =>
    put(p, name, new T.CylinderGeometry(top,r,h,n), m, at, rot);
  function strut(p, name, m, r, a, b, sides=8) {
    const from = V(...a), to = V(...b);
    const line = to.clone().sub(from);
    const o = cyl(p, name, m, r, line.length(), from.lerp(to, .5).toArray(), sides);
    o.quaternion.setFromUnitVectors(up, line.normalize());
    return o;
  }
  function flex(p, name, m, r, points, segments=16) {
    const path = new T.CatmullRomCurve3(points.map(a => V(...a)));
    return put(p, name, new T.TubeGeometry(path, segments, r, 6, false), m);
  }
  // A folded corner and a narrow rim catch the light along both lids.
  function panel(p, name, mat, dims, at, c=.035, bevel=.008, rot) {
    const [w,h,d] = dims.map(n=>n*.5);
    const ring = (z,b) => {
      const x=w-b, y=h-b, k=c-b*.5;
      return [[-x+k,-y,z],[x-k,-y,z],[x,-y+k,z],[x,y-k,z],
        [x-k,y,z],[-x+k,y,z],[-x,y-k,z],[-x,-y+k,z]];
    };
    const rings = [ring(-d,bevel),ring(-d+bevel,0),ring(d-bevel,0),ring(d,bevel)];
    const xyz=[], uv=[];
    function tri(a,b,c) {
      xyz.push(...a,...b,...c);
      const norm = V(...b).sub(V(...a)).cross(V(...c).sub(V(...a)));
      const magnitudes = norm.toArray().map(Math.abs);
      const dominant = magnitudes.indexOf(Math.max(...magnitudes));
      const u = dominant===0 ? 2 : 0, v = dominant===1 ? 2 : 1;
      for(const pt of [a,b,c]) uv.push(.5+pt[u]/dims[u],.5+pt[v]/dims[v]);
    }
    for(let j=0;j<3;j++) for(let i=0;i<8;i++) {
      const k=(i+1)%8, l=rings[j], r=rings[j+1];
      tri(l[i],l[k],r[k]); tri(l[i],r[k],r[i]);
    }
    for(let i=1;i<7;i++) {
      tri(rings[0][0],rings[0][i+1],rings[0][i]);
      tri(rings[3][0],rings[3][i],rings[3][i+1]);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(xyz,3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv,2));
    g.computeVertexNormals();
    return put(p,name,g,mat,at,rot);
  }
  const flat = [-PI/2,0,0], forward=[PI/2,0,0];
  const footing = group(root, 'Triangular jack frame');
  const frame = group(root, 'Tapered lattice');
  const knot = group(root, 'Gussets and splices');
  const loom = group(root, 'Coax risers');
  const angles = [-PI/3,PI/3,PI];
  const spoke = (a,r,y) => [Math.sin(a)*r,y,Math.cos(a)*r];
  const tier = [[.43,1.36],[1.59,1.075],[2.74,.82],[3.79,.63],[4.76,.49]];
  for(const a of angles) {
    const foot = group(footing,'Leveling shoe',[0,0,0],[0,a,0]);
    panel(foot,'Foot block',pad,[.66,.81,.16],[0,.08,1.46],.10,.024,flat);
    panel(foot,'Sole plate',iron,[.54,.67,.06],[0,.185,1.46],.085,.012,flat);
    cyl(foot,'Jack collar',alloy,.19,.155,[0,.285,1.42],8);
    cyl(foot,'Travel lock',saffron,.215,.065,[0,.335,1.42],8);
    for(const x of [-.185,.185]) for(const z of [1.23,1.69])
      cyl(foot,'Anchor nut',bolt,.041,.052,[x,.231,z],6);
    panel(foot,'Leg socket',pine,[.465,.55,.22],[0,.448,1.37],.08,.018,flat);
    for(const x of [-.143,.143]) {
      strut(foot,'Toe stiffener',olive,.045,[x,.51,1.53],[x*.23,.83,1.286],6);
      cyl(foot,'Socket rivet',bolt,.037,.04,[x,.454,1.65],6,forward);
    }
    box(foot,'Reflector',saffron,[.22,.073,.02],[0,.455,1.65]);
    for(let i=0;i<tier.length;i++) {
      const [y,r] = tier[i], b = a+TAU/3;
      const A=spoke(a,r,y), B=spoke(b,r,y);
      strut(frame,'Ring rail',i===0 ? iron : pine,i===0?.097:.055,A,B,8);
      if(i>0) {
        cyl(knot,'Ferrule',iron,.124,.184,A,8);
        cyl(knot,'Index band',i===2||i===4?saffron:alloy,.128,.044,spoke(a,r,y+.026),8);
      }
      if (i===tier.length-1) continue;
      const [ny,nr]=tier[i+1], C=spoke(a,nr,ny), D=spoke(b,nr,ny);
      strut(frame,'Main tube',olive,.089,A,C);
      // Paired folded diagonals on the wide face, staggered webs on the return faces.
      if(a<0 || i%2===0) strut(frame,'Rising web',sage,.044,A,D,6);
      if(a<0 || i%2===1) strut(frame,'Falling web',a<0?olive:sage,.043,B,C,6);
      if(a<0) {
        const v=r/(r+nr), yy=y+v*(ny-y), zz=(r+v*(nr-r))*.50;
        cyl(knot,'Crossing plate',pine,.108,.122,[0,yy,zz],8,forward);
        cyl(knot,'Clinch bolt',alloy,.041,.033,[0,yy,zz+.072],6,forward);
      }
    }
  }

  // Field cabinet is carried by a skid hung from the wide end of the frame.
  const cabinet = group(root,'Duplex transceiver cabinet',[0,0,1.307]);
  for(const x of [-.72,.72]) {
    panel(cabinet,'Skid runner',iron,[.19,1.46,.18],[x,.192,-.045],.048,.015,flat);
    for(const z of [-.58,.5]) box(cabinet,'Skid shoe',black,[.198,.114,.23],[x,.057,z]);
    box(cabinet,'Skid toe',saffron,[.106,.077,.023],[x,.19,.69]);
    panel(cabinet,'Mounting strap',iron,[.116,.119,.358],[x,.426,-.62],.021,.007);
    strut(cabinet,'Steady stay',pine,.058,[x,1.256,-.488],[x*1.367,1.366,-.751]);
  }
  panel(cabinet,'Base rail',iron,[1.89,1.15,.15],[0,.306,0],.066,.015,flat);
  panel(cabinet,'Motor housing',pine,[1.777,1.10,1.07],[0,.914,0],.062,.021);
  panel(cabinet,'Rain lip',sage,[1.93,1.19,.137],[0,1.493,0],.094,.02,flat);
  panel(cabinet,'Rain cap',olive,[1.79,1.04,.052],[0,1.574,0],.092,.016,flat);
  panel(cabinet,'Cable access hatch',olive,[1.517,.824,.064],[0,.88,-.544],.076,.014);
  for(const x of [-.617,.617]) {
    for (const y of [.582,1.173]) cyl(cabinet,'Access bolt',alloy,.028,.034,[x,y,-.585],6,forward);
    for (const k of [0,1,2]) box(cabinet,'Stiffening flute',pine,[.061,.564,.029],
      [x*.774-Math.sign(x)*k*.185,.88,-.582]);
  }
  for (const s of [-1,1]) {
    const xc=s*.432;
    panel(cabinet,'Door gasket',black,[.847,1.012,.064],[xc,.906,.541],.051,.01);
    panel(cabinet,'Service door',olive,[.816,.974,.085],[xc,.906,.594],.047,.014);
    for(const y of [.605,1.193]) {
      box(cabinet,'Hinge cleat',iron,[.099,.141,.053],[s*.825,y,.623]);
      cyl(cabinet,'Hinge pin',alloy,.027,.156,[s*.841,y,.647],8);
    }
    for(const y of [.567,.761])
      strut(cabinet,'Grab stud',iron,.022,[s*.137,y,.621],[s*.137,y,.718]);
    cyl(cabinet,'Latch handle',black,.032,.214,[s*.137,.664,.715],8);
    for(const y of [.49,1.314]) for(const x of [.094,.748])
      cyl(cabinet,'Captive screw',bolt,.021,.014,[s*x,y,.64],6,forward);
    const flank = group(cabinet,'Cooling intake',[s*.878,.919,0],[0,s*PI/2,0]);
    panel(flank,'Vent surround',sage,[.803,.783,.059],[0,0,.025],.05,.01);
    panel(flank,'Vent recess',shadow,[.704,.677,.04],[0,0,.046],.037,.008);
    for(let k=0;k<7;k++) box(flank,'Louvre',olive,[.664,.047,.086],[0,k*.088-.26,.092],[.29,0,0]);
    for(const z of [-.34,.34]) {
      box(cabinet,'Rooftop lifting lug',iron,[.158,.054,.069],[s*.67,1.623,z]);
      cyl(cabinet,'Lift eye',iron,.058,.05,[s*.67,1.66,z],8,forward);
      cyl(cabinet,'Lift recess',shadow,.03,.053,[s*.67,1.66,z],8,forward);
    }
  }
  panel(cabinet,'Cabinet air inlet',pine,[.573,.566,.041],[-.46,1.01,.647],.041,.008);
  for(let i=0;i<5;i++) {
    box(cabinet,'Vent slot',shadow,[.456,.058,.021],[-.46,.828+i*.091,.668]);
    box(cabinet,'Vent lip',sage,[.49,.033,.071],[-.46,.858+i*.091,.693],[.31,0,0]);
  }
  panel(cabinet,'Relay panel',iron,[.594,.36,.07],[.434,1.102,.66],.035,.012);
  panel(cabinet,'Link window',shadow,[.515,.176,.023],[.434,1.152,.702],.022,.005);
  for(let k=0;k<4;k++) box(cabinet,'Link indicators',pixel,[.042,.039+k*.021,.018],
    [.264+k*.077,1.12+k*.0105,.715]);
  cyl(cabinet,'Standby lamp',saffron,.038,.022,[.605,1.155,.72],8,forward);
  for(const x of [.267,.441,.612]) box(cabinet,'Selector key',alloy,[.091,.039,.032],[x,.994,.702]);
  for(let i=0;i<3;i++) box(cabinet,'Angled ID bar',i===0?red:cream,[.058,.146,.015],
    [.491+i*.102,.623,.639],[0,0,-.36]);

  // The bundle follows the near rail and separates into a small junction at the slip ring.
  for (let k=0;k<3;k++) {
    const x = -.786+k*.118, dx=(k-1)*.052, dz=(k-1)*.049;
    cyl(loom,'Weather boot',iron,.05,.138,[x,1.645,1.239],8);
    const path=[[x,1.674,1.239],[x-.056,1.885,1.187],[-.974+dx,2.032,.746+dz],
      [-.887+dx,2.31,.565+dz],[-.810+dx,2.75,.509+dz],
      [-.654+dx,3.72,.423+dz],[-.574+dx,4.347,.373+dz],
      [-.42+dx,4.585,.337+dz],[k*.079-.154,4.767,.107]];
    flex(loom,'Coaxial harness',k===2?iron:black,.032,path,26);
  }
  for (const [x,y,z] of [[-.887,2.31,.565],[-.703,3.42,.45],[-.583,4.28,.378]])
    panel(loom,'Cable cleat',alloy,[.25,.068,.139],[x+.012,y,z-.012],.017,.005,[0,-.754,-.16]);

  // A faceted short-haul reflector on the outboard trunnion.
  const arm=group(root,'Relay outrigging');
  strut(arm,'Boom',pine,.107,[.50,3.72,.308],[1.145,3.72,.389]);
  strut(arm,'Boom brace',olive,.062,[.707,2.755,.41],[1.157,3.688,.392]);
  strut(arm,'Lateral brace',iron,.049,[0,3.793,-.63],[1.114,3.705,.391]);
  cyl(arm,'Pivot boss',iron,.145,.412,[1.111,3.72,.386],10);
  cyl(arm,'Lock ring',saffron,.151,.071,[1.111,3.851,.386],10);
  flex(arm,'Drip loop',black,.033,[[.55,3.718,.373],[.72,3.394,.47],
    [1.056,3.28,.489],[1.124,3.58,.399]]);
  const dish=group(arm,'Microwave reflector',[1.111,3.745,.386],[0,1.103,0]);
  const tilt=group(dish,'Elevation bracket',[0,0,0],[-.208,0,0]);
  cyl(tilt,'Rear drum',pine,.213,.326,[0,0,.208],12,forward,.264);
  cyl(tilt,'Reinforcing ring',iron,.328,.111,[0,0,.335],16,forward);
  // Profile is wound from center of rear face outwards and back along the parabola.
  function spun(name,material,profile) {
    const geo=new T.LatheGeometry(profile.map(([r,z])=>new T.Vector2(r,z)),24);
    const mesh=put(tilt,name,geo,material,[0,0,0],forward);
    mesh.geometry=geo.toNonIndexed();
    mesh.geometry.computeVertexNormals();
    geo.dispose();
  }
  spun('Dish shell',olive,[[.28,.333],[.445,.369],[.638,.453],[.761,.525],[.769,.574]]);
  spun('Rolled lip',shell,[[.758,.522],[.786,.547],[.786,.599],[.766,.621],[.714,.621],[.705,.591]]);
  spun('Reflector face',ceramic,[[.72,.604],[.605,.537],[.442,.476],[.23,.429],[.057,.417]]);
  cyl(tilt,'Receiver socket',iron,.098,.093,[0,0,.416],10,forward);
  for(let i=0;i<8;i++) {
    const a=TAU*i/8;
    strut(tilt,'Radial rib',sage,.026,[.28*Math.cos(a),.28*Math.sin(a),.294],
      [.745*Math.cos(a),.745*Math.sin(a),.491],6);
  }
  for(let i=0;i<3;i++) {
    const a=TAU*i/3, x=Math.sin(a),y=Math.cos(a);
    strut(tilt,'Feed strut',iron,.019,[.68*x,.68*y,.559],[x*.059,y*.059,1.077],6);
    cyl(tilt,'Strut pad',alloy,.046,.06,[.68*x,.68*y,.573],8,forward);
  }
  cyl(tilt,'Feed horn',iron,.094,.227,[0,0,1.053],10,forward,.114);
  cyl(tilt,'Feed hood',saffron,.117,.092,[0,0,1.153],10,forward,.105);
  cyl(tilt,'Feed cap',black,.089,.027,[0,0,1.205],10,forward);

  const bearing=group(root,'Antenna turntable');
  cyl(bearing,'Lower crosshead',pine,.698,.156,[0,4.802,0],12);
  cyl(bearing,'Beveled flange',sage,.699,.086,[0,4.923,0],12,[0,0,0],.634);
  cyl(bearing,'Slip ring',iron,.498,.172,[0,5.031,0],16);
  cyl(bearing,'Grease seal',saffron,.508,.054,[0,5.027,0],16);
  for(let i=0;i<12;i++) cyl(bearing,'Bearing bolt',bolt,.039,.049,spoke(i*TAU/12,.568,4.98),6);
  const head=group(root,'Sector head',[0,5.075,0]);
  cyl(head,'Azimuth hub',pine,.556,.157,[0,.093,0],12);
  cyl(head,'Spine',iron,.206,1.861,[0,1.046,0],12);
  for(const y of [.376,1.445,1.894]) cyl(head,'Hub collar',olive,.284,.182,[0,y,0],12);
  for(let i=0;i<3;i++) {
    const mast=group(head,'Sector '+(i+1),[0,0,0],[0,(i-.5)*TAU/3,0]);
    for(const y of [.392,1.45]) {
      panel(mast,'Cantilever',olive,[.151,.147,1.168],[0,y,.751],.024,.008);
      panel(mast,'Swivel',iron,[.238,.265,.157],[0,y,1.264],.054,.013);
      cyl(mast,'Pivot pin',alloy,.065,.258,[0,y,1.261],8,[0,0,PI/2]);
    }
    strut(mast,'Compression brace',sage,.052,[0,1.42,.261],[0,.404,1.165]);
    panel(mast,'Carrier rail',pine,[.173,1.739,.136],[0,.997,1.099],.037,.01);
    panel(mast,'Sector backplate',pine,[.677,1.932,.194],[0,.987,1.386],.082,.024);
    panel(mast,'Antenna seal',iron,[.721,1.96,.094],[0,.987,1.481],.094,.014);
    panel(mast,'Panel radome',cream,[.708,1.929,.203],[0,.987,1.601],.092,.029);
    panel(mast,'Radome face',ceramic,[.616,1.704,.047],[0,1.046,1.701],.076,.014);
    panel(mast,'Radome trim',shell,[.512,.027,.012],[0,1.787,1.727],.007,.003);
    panel(mast,'Recognition flash',red,[.72,.077,.218],[0,1.701,1.603],.024,.009);
    box(mast,'Recognition flash face',red,[.632,.077,.022],[0,1.701,1.72]);
    panel(mast,'End cap',shell,[.605,.119,.055],[0,.145,1.693],.026,.009);
    box(mast,'Index strip',saffron,[.222,.046,.014],[0,.146,1.727]);
    for(const k of [-1,1]) {
      box(mast,'Longitudinal rib',olive,[.051,1.585,.063],[k*.239,1.03,1.281]);
      for(const y of [.223,1.788]) cyl(mast,'Backplate stud',alloy,.032,.049,
        [k*.241,y,1.246],6,forward);
      cyl(mast,'Feed gland',iron,.055,.122,[k*.142,.026,1.409],8);
      flex(mast,'Sector coax',black,.028,[[k*.142,-.02,1.409],[k*.148,-.207,1.313],
        [k*.16,-.284,1.014],[k*.14,-.035,.695],[k*.1,.084,.478]],16);
    }
    if(i!==2) {
      cyl(mast,'Whip stand',olive,.071,.702,[0,1.749,.828],8);
      cyl(mast,'Aerial boot',black,.082,.202,[0,2.109,.828],8);
      const wh=i===0?.867:.493;
      cyl(mast,'Whip',iron,.032,wh,[0,2.199+wh/2,.828],7,[0,0,0],.018);
      cyl(mast,'Aerial tip',red,.029,.073,[0,2.199+wh,.828],7);
    }
  }
  const light=group(head,'Masthead lantern');
  cyl(light,'Beacon stem',alloy,.122,.408,[0,2.075,0],10);
  cyl(light,'Lantern shade',pine,.168,.115,[0,2.237,0],12,[0,0,0],.266);
  cyl(light,'Lantern base',iron,.247,.107,[0,2.325,0],12);
  cyl(light,'Obstruction light',ruby,.204,.297,[0,2.518,0],16,[0,0,0],.175);
  cyl(light,'Lantern cap',iron,.204,.066,[0,2.698,0],12,[0,0,0],.157);
  for(let i=0;i<4;i++) strut(light,'Lens guard',iron,.014,spoke(i*PI/2,.223,2.367),
    spoke(i*PI/2,.189,2.67),6);

  // Small exposed chips on the skid, access panels and the bottom edge of the slip ring.
  for(const [x,y,w] of [[-.622,.458,.13],[-.538,.451,.034],[.562,1.348,.081],
    [.651,1.349,.021],[.249,.447,.092]]) box(cabinet,'Door scuff',glint,[w,.012,.008],[x,y,.638]);
  for(const [x,w] of [[-.793,.107],[-.699,.032],[.636,.184]])
    box(cabinet,'Rim scuff',glint,[w,.011,.01],[x,1.536,.595]);

  // Batch fixed parts by finish within each assembly, leaving the bearing and light addressable.
  function batch(node) {
    const bins = new Map();
    for(const o of [...node.children]) {
      if(!o.isMesh) { batch(o); continue; }
      if(!bins.has(o.material)) bins.set(o.material,[]);
      bins.get(o.material).push(o);
    }
    for(const [mat,parts] of bins) {
      if(parts.length===1) continue;
      const geos=parts.map(o=>{
        o.updateMatrix();
        const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry;
        g.applyMatrix4(o.matrix);
        if (g!==o.geometry) o.geometry.dispose();
        node.remove(o);
        return g;
      });
      const g=mergeGeometries(geos,false);
      put(node,mat===pixel?'Link indicators':parts[0].name,g,mat);
      for(const geom of geos) geom.dispose();
    }
  }
  batch(root);
  setState(root,false);
  return root;
}
