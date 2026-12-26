import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [0.76, 0.49, 1];
const sides = [-1, 1];

export function setState(root, active) {
  for (const d of sides) {
    const panel = root.getObjectByName('Pleated entry ' + d);
    const zip = root.getObjectByName('Leading tape ' + d);
    panel.scale.x = active ? 1 : 0.185;
    zip.position.x = d * (active ? 0.017 : 1.08);
  }
}

export function createProp() {
  const root = new T.Group();
  root.name = 'M029 • Forward care station';
  const v = p => new T.Vector3(...p);
  const group = (name, parent = root) => {
    const g = new T.Group();
    g.name = name;
    parent.add(g);
    return g;
  };

  const mat = (name, color, metalness = 0, roughness = 0.8, glow, strength = 0) =>
    new T.MeshStandardMaterial({
      name, color, roughness, metalness, side: T.DoubleSide,
      emissive: glow ?? 0, emissiveIntensity: strength
    });
  const canvas = mat('Ivory ripstop', 0xdbd1b9);
  const pearl = mat('White stitching', 0xfff6df);
  const oat = mat('Oatmeal reinforcements', 0xc9b995);
  const sand = mat('Waxed twill', 0xa99570);
  const cord = mat('Guylines', 0xe6c992);
  const duck = mat('Moss canvas', 0x72735b);
  const mud = mat('Ground skirt', 0x464f43);
  const rubber = mat('Sealing rubber', 0x242e31, 0, 0.68);
  const web = mat('Webbing', 0x354b49);
  const aqua = mat('Triage teal', 0x037f7a, 0.03, 0.68);
  const mint = mat('Reflective piping', 0x73d3bd, 0.13, 0.43);
  const petrol = mat('Deep teal', 0x115452);
  const steel = mat('Blued frame', 0x313d41, 0.45, 0.47);
  const zinc = mat('Galvanized alloy', 0x99a6a1, 0.58, 0.36);
  const amber = mat('Amber grips', 0xf38034, 0.02, 0.52);
  const lining = mat('Warm lining', 0xe3ce9b, 0, 0.88, 0xffc26b, 0.19);
  const lens = mat('Examination light', 0xffefcf, 0, 0.29, 0xffdf91, 2.6);
  const glass = mat('Glowing vinyl', 0xf6c378, 0, 0.38, 0xffac46, 0.52);
  const shade = mat('Vinyl in shadow', 0xdea456, 0, 0.43, 0xff9334, 0.36);
  const signal = mat('Marker lamps', 0xf37d2d, 0, 0.3, 0xff5a12, 0.9);

  // Batch the fixed parts of each assembly, retaining its local pivot.
  const batches = new Map();
  function piece(g, m, geo) {
    if (!batches.has(g)) batches.set(g, new Map());
    const batch = batches.get(g);
    if (!batch.has(m)) batch.set(m, []);
    if (geo.index) geo = geo.toNonIndexed();
    geo.clearGroups();
    batch.get(m).push(geo);
  }
  function box(g, m, p, size, round = 0, roll = 0) {
    const geo = round ? new RoundedBoxGeometry(...size, 1, round) : new T.BoxGeometry(...size);
    piece(g, m, geo.rotateZ(roll).translate(...p));
  }
  const up = new T.Vector3(0, 1, 0);
  function tube(g, m, a, b, r, n = 8, rEnd = r) {
    const dv = v(b).sub(v(a));
    const geo = new T.CylinderGeometry(rEnd, r, dv.length(), n);
    geo.applyQuaternion(new T.Quaternion().setFromUnitVectors(up, dv.normalize()));
    piece(g, m, geo.translate(...v(a).lerp(v(b), 0.5).toArray()));
  }
  function sheet(g, m, us, vs, sample) {
    const pts = [], tex = [];
    const push = (i, j) => {
      pts.push(...sample(us[i], vs[j]));
      tex.push((us[i]-us[0])/(us.at(-1)-us[0]), (vs[j]-vs[0])/(vs.at(-1)-vs[0]));
    };
    for (let i = 1; i < us.length; i++) for (let j = 1; j < vs.length; j++) {
      push(i-1,j-1); push(i-1,j); push(i,j-1);
      push(i,j-1); push(i-1,j); push(i,j);
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
    geo.setAttribute('uv', new T.Float32BufferAttribute(tex, 2));
    geo.computeVertexNormals();
    piece(g, m, geo);
  }

  // A continuous arc-length coordinate carries the painted canvas over the crown.
  const outline = [[0,3.59],[.48,3.55],[.95,3.44],[1.39,3.25],[1.78,2.99],
    [2.10,2.67],[2.33,2.31],[2.46,1.93],[2.50,1.54],[2.52,.85],[2.54,.36],[2.56,.075]];
  const arc = [0], normals = [];
  outline.forEach(([x,y], i) => {
    const [x0,y0] = outline[Math.max(0,i-1)];
    const [x1,y1] = outline[Math.min(i+1,outline.length-1)];
    if (i) arc.push(arc[i-1] + Math.hypot(x-x0,y-y0));
    const n = Math.hypot(y0-y1,x1-x0);
    normals.push(i ? [(y0-y1)/n,(x1-x0)/n] : [0,1]);
  });
  function atHeight(y) {
    const k = outline.findIndex(pt => pt[1] <= y), i = Math.max(1,k);
    return T.MathUtils.lerp(arc[i-1], arc[i], (y-outline[i-1][1])/(outline[i][1]-outline[i-1][1]));
  }
  const end = arc.at(-1);
  const ribs = [-2.74, -1, 1, 2.74];
  const cuts = [...arc.slice(1).reverse().map(a=>-a), ...arc];
  const sub = (arr,a,b) => [a, ...arr.filter(t => t > a+0.001 && t < b-0.001), b];
  const longitudinal = [];
  for (let i = 0; i < 3; i++) {
    for (const t of [0,.09,.28,.51,.75,.91]) longitudinal.push(T.MathUtils.lerp(ribs[i],ribs[i+1],t));
  }
  longitudinal.push(ribs.at(-1));
  function arch(s,z,o=0) {
    const u = Math.abs(s);
    let k = 1;
    while (k < arc.length-1 && arc[k] < u) k++;
    const t = (u-arc[k-1])/(arc[k]-arc[k-1]);
    const xy = a => outline[a].map((x,i) => x + o * normals[a][i]);
    const a = xy(k-1), b = xy(k);
    return [(s<0?-1:1)*T.MathUtils.lerp(a[0],b[0],t), T.MathUtils.lerp(a[1],b[1],t), z];
  }
  function cloth(s,z,o=0) {
    const i = z<-1?0:z>1?2:1;
    const t = (z-ribs[i])/(ribs[i+1]-ribs[i]);
    const pull = Math.sin(Math.PI*t) * (.044 + .012*Math.cos(3.7*s+2*z) + .009*Math.sin(6*s-z));
    return arch(s,z,o-pull);
  }
  const shell = group('Tensioned three-bay shelter');
  const marks = group('Rescue markings');
  function patch(g,m,a,b,c,d,o) {
    sheet(g, m, sub(cuts,a,b), sub(longitudinal,c,d), (s,z) => cloth(s,z,o));
  }
  patch(shell,canvas,-end,end,-2.74,2.74,0);
  sheet(shell, lining, cuts.slice().reverse(), longitudinal, (s,z) => cloth(s,z,-.068));
  patch(marks,aqua,-.29,.29,-.835,.835,.016);
  for (const d of sides) {
    patch(marks,aqua,d<0?-.855:.29,d<0?-.29:.855,-.29,.29,.016);
    const side = (g,m,yl,yh,zl,zh,o) => {
      const a = d*atHeight(yh), b = d*atHeight(yl);
      patch(g,m,Math.min(a,b),Math.max(a,b),zl,zh,o);
    };
    side(shell, mud, .075, .47, -2.74,2.74,.031);
    side(shell, rubber, .075, .145, -2.74,2.74,.054);
    side(shell, duck, .405,.475,-2.74,2.74,.04);
    side(marks, aqua, .49,.71,-2.74,2.74,.015);
    side(marks, petrol, .47,.51,-2.74,2.74,.023);
    side(marks, aqua, .755,.788,-2.74,2.74,.015);
    side(marks, aqua, 1.37,1.80,-.665,.665,.018);
    side(marks, aqua, .935,1.37,-.215,.215,.018);
    side(marks, aqua, 1.80,2.235,-.215,.215,.018);

    // Welded window borders, warm translucent-look panes and rolled blackout flaps.
    const windows = group('Tied window shades ' + d);
    for (const e of sides) {
      const z = e*1.852;
      const band = (m,lo,hi,w,o) => side(windows,m,lo,hi,z-w,z+w,o);
      band(oat,.902,2.026,.681,.033);
      band(web,.946,1.98,.641,.047);
      band(rubber,.993,1.936,.588,.061);
      for (let j = -1; j<=1; j++) {
        const a = z+j*.366-.165;
        side(windows,shade,1.04,1.416,a,a+.33,.082);
        side(windows,glass,1.451,1.87,a,a+.33,.082);
      }
      tube(windows,sand,[d*2.455,2.064,z-.68],[d*2.455,2.064,z+.68],.101,10);
      tube(windows,oat,[d*2.46,2.087,z-.648],[d*2.46,2.087,z+.648],.105,10);
      for (const q of sides) {
        const k = z+q*.427;
        tube(windows,web,[d*2.46,2.087,k-.049],[d*2.46,2.087,k+.049],.114,10);
        box(windows,zinc,[d*2.567,2.071,k],[.022,.073,.12]);
        box(windows,web,[d*2.582,2.071,k],[.017,.039,.078]);
        box(windows,web,[d*2.54,.936,k],[.049,.135,.062]);
      }
    }
  }
  // A raised multi-layered boot around each hoop hides the wall attachment.
  const frame = group('Inflatable hoops and compression straps');
  for (const z of ribs) {
    const outer = Math.abs(z)>2;
    const ring = (m,profile) => sheet(frame,m,cuts,profile.map((_,i)=>i),
      (s,i)=>arch(s,z+profile[i][0],profile[i][1]));
    if (outer) {
      ring(web,[[-.135,-.11],[-.135,.056],[-.09,.101],[.09,.101],[.135,.056],[.135,-.11],[.084,-.154],[-.084,-.154],[-.135,-.11]]);
      ring(petrol,[[-.105,.091],[-.088,.115],[.088,.115],[.105,.091]]);
      ring(aqua,[[-.069,.116],[-.057,.124],[.057,.124],[.069,.116]]);
      for (const d of sides) ring(mint,[[d*.061,.121],[d*.079,.12]]);
    } else {
      ring(duck,[[-.084,-.044],[-.084,.024],[-.058,.048],[.058,.048],[.084,.024],[.084,-.044]]);
      ring(sand,[[-.049,.049],[-.039,.055],[.039,.055],[.049,.049]]);
      ring(oat,[[-.02,.057],[.02,.057]]);
      ring(web,[[-.085,-.054],[-.07,-.146],[-.043,-.166],[.043,-.166],[.07,-.146],[.085,-.054]]);
    }
  }
  const rig = group('Storm guys, stakes and foot protectors');
  for (const d of sides) for (const z of ribs) {
    const outer = Math.abs(z)>2, e = Math.sign(z);
    const za = outer ? z+e*.32 : z;
    box(rig, rubber, [d*2.51,.073,z], [.41,.146,.38],.034);
    box(rig, web, [d*2.553,.22,z], [.265,.28,.267],.031);
    box(rig, duck, [d*2.668,.211,z], [.068,.131,.301]);
    const a = arch(d*atHeight(2.35),z,outer?.113:.046);
    const b = [d*3.25,.094,za];
    tube(rig,rubber,[a[0],a[1],z-.108],[a[0],a[1],z+.108],.087);
    tube(rig,zinc,[a[0],a[1],z-.044],[a[0],a[1],z+.044],.099);
    const line = f=>v(a).lerp(v(b),f).toArray();
    tube(rig,cord,a,b,.015,6);
    tube(rig,mud,line(.69),line(.78),.039,6);
    tube(rig,amber,line(.695),line(.74),.044,6);
    tube(rig,amber,line(.045),line(.089),.032,6);
    tube(rig,steel,[d*3.223,.016,za],[d*3.282,.195,za],.037,8);
    tube(rig,amber,[d*3.271,.158,za],[d*3.282,.195,za],.07,8);
    tube(rig,duck,[d*3.223,0,za],[d*3.223,.058,za],.142,8,.105);
  }

  // Cut the entrance into the front wall itself so the interior is accessible.
  const ends = group('Sewn end walls and lower splash protection');
  const front = 2.747;
  for (const d of sides) {
    const shape = new T.Shape();
    shape.moveTo(0,outline[0][1]);
    for(const [x,y] of outline.slice(1)) shape.lineTo(x,y);
    if (d===1) {
      shape.lineTo(1.29,.075);
      shape.lineTo(1.29,2.237);
      shape.lineTo(-1.29,2.237);
      shape.lineTo(-1.29,.075);
    }
    for(const [x,y] of outline.slice(1).reverse()) shape.lineTo(-x,y);
    shape.closePath();
    piece(ends,canvas,new T.ExtrudeGeometry(shape,{depth:.054,bevelEnabled:false})
      .translate(0,0,d*front-(d===1?.054:0)));
    const stripe = (m,y,h,z) => {
      if (d===1) for (const q of sides) box(ends,m,[q*1.84,y,z],[1.10,h,.042]);
      else box(ends,m,[0,y,z],[4.91,h,.042]);
    };
    stripe(mud,.269,.392,d*2.76);
    stripe(rubber,.113,.078,d*2.785);
    stripe(duck,.434,.069,d*2.786);
    stripe(aqua,.591,.230,d*2.758);
    stripe(aqua,.772,.033,d*2.758);
    stripe(petrol,.49,.04,d*2.778);
    for (const q of sides) {
      box(ends,oat,[q*2.208,1.40,d*2.753],[.056,1.867,.021]);
      box(ends,duck,[q*2.208,.334,d*2.813],[.097,.375,.043]);
      box(ends,zinc,[q*2.208,.331,d*2.841],[.132,.085,.027]);
      box(ends,mud,[q*2.208,.331,d*2.862],[.079,.043,.017]);
      for (let k=0; k<3; k++)
        box(ends,sand,[q*2.208,.975+k*.461,d*2.767],[.105,.062,.031]);
    }
  }
  function cross(g,m,x,y,z,r,h=.025) {
    box(g,m,[x,y,z],[r*2,r*.68,h]);
    for (const d of sides) box(g,m,[x,y+d*.67*r,z],[r*.68,.66*r,h]);
  }
  function badge(d,x,y,r) {
    const disc = (m,radius,start,stop) =>
      tube(marks,m,[x,y,d*(2.743+start)],[x,y,d*(2.743+stop)],radius,24);
    disc(oat,r+.049,0,.017);
    disc(aqua,r+.023,.015,.03);
    disc(pearl,r-.008,.03,.047);
    cross(marks,aqua,x,y,d*2.799,r*.773,.019);
  }
  badge(1,0,2.97,.395);
  badge(-1,0,2.12,.776);

  const entry = group('Weather hood and zipper frame');
  for (const d of sides) {
    box(entry,web,[d*1.33,1.191,2.778],[.176,2.302,.177],.032);
    box(entry,petrol,[d*1.421,1.195,2.805],[.076,2.274,.101]);
    box(entry,mint,[d*1.439,1.168,2.862],[.018,2.032,.019]);
    box(entry,rubber,[d*1.341,.188,2.815],[.252,.296,.228],.036);
    box(entry,steel,[d*1.16,2.26,2.872],[.263,.208,.281],.035);
    box(entry,signal,[d*1.16,2.232,3.021],[.159,.047,.024]);
  }
  box(entry,web,[0,2.286,2.806],[2.846,.17,.198],.039);
  box(entry,steel,[0,2.235,2.882],[1.885,.092,.199],.02);
  box(entry,lens,[0,2.202,2.942],[1.753,.047,.098],.017);
  tube(entry,petrol,[-1.515,2.392,2.884],[1.515,2.392,2.884],.136,12);
  tube(entry,aqua,[-1.467,2.394,2.892],[1.467,2.394,2.892],.141,12);
  for (const x of [-1.204,-.48,.48,1.204]) {
    tube(entry,web,[x-.054,2.394,2.892],[x+.054,2.394,2.892],.158,12);
    box(entry,zinc,[x,2.373,3.047],[.126,.089,.026]);
    box(entry,web,[x,2.373,3.065],[.076,.042,.017]);
  }
  box(entry,steel,[0,.088,2.812],[2.641,.093,.395],.021);
  box(entry,zinc,[0,.139,2.984],[2.45,.016,.046]);
  for(let i=-8; i<=8; i++) box(entry,rubber,[.133*i,.138,2.817],[.074,.011,.209]);

  // Horizontal fold travel is separate from the zipper, keeping hardware full size.
  for (const d of sides) {
    const panel = group('Pleated entry ' + d);
    panel.position.x = d*1.321;
    const levels = [.146,.32,.468,.498,.709,.756,.789,1.297,1.897,2.171,2.253];
    const folds = Array.from({length:13},(_,i)=>i/12);
    const pleat = (u,y)=>[
      -d*u*1.304, y, 2.89+(Math.round(u*12)%2===0?0:.090)*(.91+.09*Math.sin(y*3.7+u*5))
    ];
    const fabric = (m,y0,y1) => sheet(panel,m,folds,sub(levels,y0,y1),pleat);
    fabric(mud,.146,.468);
    fabric(petrol,.468,.498);
    fabric(aqua,.498,.709);
    fabric(oat,.709,.756);
    fabric(aqua,.756,.789);
    fabric(canvas,.789,2.171);
    fabric(duck,2.171,2.253);
    const zip = group('Leading tape ' + d);
    box(zip,web,[0,1.185,2.908],[.036,2.102,.076]);
    box(zip,oat,[0,1.181,2.95],[.022,2.093,.015]);
    box(zip,steel,[d*.027,1.152,2.954],[.081,.189,.035]);
    box(zip,amber,[d*.035,1.067,2.986],[.049,.177,.035],.011);
  }

  // Intake louvres and a protected exterior emergency kit.
  const vents = group('Weather louvres');
  function louvres(x,y,d,w,h,count) {
    box(vents,oat,[x,y,d*2.767],[w+.11,h+.105,.046],.022);
    box(vents,web,[x,y,d*2.811],[w,h,.087],.031);
    box(vents,rubber,[x,y,d*2.859],[w-.089,h-.084,.025]);
    for (let j=0;j<count;j++) {
      const geo = new T.BoxGeometry(w-.069,.033,.11);
      piece(vents,duck,geo.rotateX(.34*d).translate(x,y+(j-(count-1)*.5)*(h-.09)/count,d*2.89));
    }
  }
  louvres(-1.82,1.607,1,.498,.574,5);
  for (const d of sides) {
    louvres(d*1.649,1.568,-1,.669,.722,6);
    box(vents,oat,[d*1.667,2.14,-2.766],[.8,.163,.082],.036);
    box(vents,steel,[d*1.667,2.137,-2.82],[.683,.113,.075],.023);
    box(vents,lens,[d*1.667,2.134,-2.87],[.559,.061,.045]);
  }
  const kit = group('Quick-release field kits');
  function casework(x,y,z,d) {
    box(kit,web,[x,y,z],[.583,.656,.17],.052);
    box(kit,petrol,[x,y,z+d*.096],[.52,.576,.1],.039);
    box(kit,aqua,[x,y+.021,z+d*.15],[.433,.434,.052],.025);
    cross(kit,pearl,x,y+.02,z+d*.182,.148,.015);
    for(const q of sides) {
      box(kit,zinc,[x+q*.178,y-.277,z+d*.149],[.078,.102,.059]);
      box(kit,amber,[x+q*.178,y-.282,z+d*.186],[.055,.057,.022]);
      box(kit,web,[x+q*.119,y+.342,z],[.045,.115,.055]);
    }
    box(kit,steel,[x,y+.394,z],[.282,.04,.062]);
  }
  casework(1.827,1.306,2.828,1);
  box(kit,steel,[1.827,1.983,2.812],[.565,.159,.126],.029);
  box(kit,lens,[1.827,1.984,2.887],[.438,.09,.035],.016);
  box(kit,web,[1.827,2.079,2.825],[.599,.063,.184]);
  box(kit,oat,[0,.977,-2.76],[1.792,.141,.053]);
  for (let k=-2; k<=2; k++) {
    box(kit,web,[k*.351,.971,-2.801],[.105,.188,.054]);
    box(kit,zinc,[k*.351,.951,-2.844],[.137,.091,.032]);
    box(kit,mud,[k*.351,.951,-2.866],[.092,.047,.017]);
  }
  const inner = group('Illuminated treatment bay');
  box(inner,mud,[0,.057,0],[5.074,.114,5.45]);
  box(inner,duck,[0,.116,0],[4.88,.019,5.379]);
  for (const z of [-1.856,0,1.856]) {
    box(inner,web,[0,3.436,z],[.31,.195,1.232]);
    box(inner,steel,[0,3.321,z],[.46,.095,1.34],.03);
    for (const d of sides) box(inner,lens,[d*.103,3.245,z],[.135,.088,1.17],.024);
  }
  for (const d of sides) {
    box(inner,web,[d*1.343,1.23,2.649],[.147,2.161,.111]);
    box(inner,lens,[d*1.276,1.29,2.638],[.042,1.827,.072],.018);
    box(inner,steel,[d*2.352,1.21,0],[.134,1.17,.54]);
    box(inner,web,[d*2.287,1.296,0],[.086,1.453,.768]);
    box(inner,glass,[d*2.224,1.296,0],[.048,1.342,.638]);
  }
  box(inner,web,[0,1.638,-2.644],[2.686,1.56,.131]);
  box(inner,lining,[0,1.65,-2.561],[2.52,1.374,.057]);
  cross(inner,aqua,0,1.65,-2.52,.51);

  const cots = group('Folding recovery cots');
  function cot(x,z) {
    for(const q of sides) {
      const dz = z+q*.725;
      for (const d of sides) {
        tube(cots,zinc,[x+d*.389,.145,dz],[x-d*.389,.639,dz],.032);
        box(cots,rubber,[x+d*.382,.158,dz],[.123,.064,.104]);
      }
      tube(cots,steel,[x,.398,dz-.059],[x,.398,dz+.059],.066,10);
      const dx = x+q*.411;
      tube(cots,steel,[dx,.643,z-1.089],[dx,.643,z+1.089],.039);
      tube(cots,amber,[dx,.643,z+.952],[dx,.643,z+1.116],.047);
    }
    box(cots,web,[x,.631,z],[.822,.087,1.925]);
    box(cots,pearl,[x,.729,z],[.816,.172,1.944],.074);
    box(cots,canvas,[x,.874,z-.682],[.685,.159,.437],.077);
    box(cots,aqua,[x,.807,z+.322],[.83,.085,1.196],.036);
    box(cots,petrol,[x,.846,z-.222],[.837,.065,.149],.027);
    box(cots,mint,[x,.854,z+.744],[.812,.016,.103]);
  }
  cot(-.722,1.306);
  cot(1.425,-.924);
  const drip = group('Bedside drip stand');
  tube(drip,zinc,[-.165,.152,1.28],[-.165,2.038,1.28],.023);
  box(drip,steel,[-.165,.152,1.28],[.312,.05,.307]);
  tube(drip,zinc,[-.4,2.028,1.28],[.079,2.028,1.28],.019);
  tube(drip,steel,[-.032,2.03,1.28],[-.032,1.928,1.28],.018);
  box(drip,pearl,[-.032,1.772,1.28],[.156,.329,.09],.041);
  box(drip,mint,[-.032,1.737,1.28],[.163,.136,.098],.02);
  tube(drip,zinc,[-.032,1.628,1.28],[-.032,1.521,1.28],.023);
  tube(drip,mint,[-.032,1.521,1.28],[-.167,1.254,1.28],.008);
  box(inner,web,[1.58,.474,1.685],[1.122,.68,.721],.043);
  box(inner,duck,[1.58,.809,1.685],[1.136,.142,.746],.028);
  box(inner,lining,[1.58,.901,1.685],[1.186,.067,.808],.028);
  casework(1.595,1.265,1.735,1);

  for (const [parent, batch] of batches) for (const [m, parts] of batch) {
    const geo = parts.length === 1 ? parts[0] : mergeGeometries(parts);
    const mesh = new T.Mesh(geo,m);
    mesh.name = parent.name + ' · ' + m.name;
    parent.add(mesh);
  }
  setState(root,false);
  return root;
}
