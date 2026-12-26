import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [-.56, .47, 1];

const half = Math.PI / 2;
const lamps = [
  { name: 'Stop', off: 0x702424, on: 0xff3824, glow: 0xff1908 },
  { name: 'Proceed', off: 0x164540, on: 0x4bffc0, glow: 0x01ff87 }
];

export function setState(root, active) {
  root.getObjectByName('Boom bearing').rotation.z = active ? 1.39 : 0;
  lamps.forEach(({ name, off, on, glow }, i) => {
    const lit = i === (active ? 1 : 0);
    const glass = root.getObjectByName(name + ' lens').material;
    glass.color.setHex(lit ? on : off);
    glass.emissive.setHex(glow);
    glass.emissiveIntensity = lit ? 1.28 : 0;
    const led = root.getObjectByName(name + ' diodes').material;
    led.color.setHex(lit ? 0xffefbf : off);
    led.emissive.setHex(glow);
    led.emissiveIntensity = lit ? 2.4 : 0;
  });
}

export function createProp() {
  const root = new T.Group();
  root.name = 'Checkpoint | vehicle barrier';
  const material = (name, color, metalness = .19, roughness = .62) =>
    new T.MeshStandardMaterial({ name, color, metalness, roughness });
  const army = material('Field enamel', 0x667356);
  const sage = material('Worn sage', 0x85906b);
  const moss = material('Deep olive', 0x44523f);
  const green = material('Sprayed castings', 0x344035);
  const graphite = material('Gunmetal', 0x303c42, .58, .47);
  const steel = material('Parkerized steel', 0x59666a, .55, .51);
  const zinc = material('Zinc hardware', 0xb6b9a9, .67, .4);
  const shadow = material('Deep recess', 0x141e20, .16, .75);
  const rubber = material('Neoprene', 0x23292b, .03, .78);
  const ivory = material('Warm white marking', 0xefe6c9, .14, .48);
  const ceramic = material('Reflective ceramic', 0xfff8e0, .09, .41);
  const red = material('Vermilion lacquer', 0xcd3626, .16, .45);
  const safety = material('Signal red', 0xe13d29, .13, .42);
  const amber = material('Amber reflector', 0xffaa32, .17, .34);
  const bronze = material('Oxidised brass', 0x9d7442, .51, .62);
  const worn = material('Chipped paint', 0xb6b490, .4, .6);
  const motorX = -1.72, receiverX = 1.885, spindleY = 1.25, beamZ = .275;

  function group(parent, name, x = 0, y = 0, z = 0, yaw = 0) {
    const obj = new T.Group();
    obj.name = name;
    obj.position.set(x, y, z);
    obj.rotation.y = yaw;
    parent.add(obj);
    return obj;
  }
  function mesh(parent, name, geometry, mat, x, y, z, rx = 0, ry = 0, rz = 0) {
    const obj = new T.Mesh(geometry, mat);
    obj.name = name;
    obj.position.set(x, y, z);
    obj.rotation.set(rx, ry, rz);
    parent.add(obj);
    return obj;
  }
  function plate(parent, name, mat, x, y, z, outline, d, bevel = 0, rx = 0, ry = 0) {
    const shape = new T.Shape(outline.map(([a,b]) => new T.Vector2(a,b)));
    const geo = new T.ExtrudeGeometry(shape, {
      depth: d - 2 * bevel, bevelEnabled: !!bevel, bevelSize: bevel,
      bevelThickness: bevel, bevelSegments: 1, curveSegments: 1
    });
    geo.translate(0, 0, -d / 2 + bevel);
    return mesh(parent, name, geo, mat, x, y, z, rx, ry);
  }
  // A chamfered blank, specified by the full dimensions after edge finishing.
  function blank(parent, name, mat, x, y, z, w, h, d, corner, bevel = 0, flat = false) {
    const a = w/2 - bevel, b = (flat ? d : h)/2 - bevel, c = corner;
    return plate(parent, name, mat, x,y,z, [
      [-a+c,-b],[a-c,-b],[a,-b+c],[a,b-c],[a-c,b],[-a+c,b],[-a,b-c],[-a,-b+c]
    ], flat ? h : d, bevel, flat ? -half : 0);
  }
  function bar(parent, name, mat, x,y,z,w,h,d,rx=0,ry=0,rz=0) {
    return mesh(parent, name, new T.BoxGeometry(w,h,d), mat, x,y,z,rx,ry,rz);
  }
  function disk(parent, name, mat, x,y,z,r,d, sides=16, upright=false, rBase=r) {
    const geo = new T.CylinderGeometry(r,rBase,d,sides,1).rotateY(Math.PI/sides);
    return mesh(parent,name,geo,mat,x,y,z,upright ? 0 : half);
  }
  function bolts(parent, xs, ys, z, radius = .013) {
    for (const x of xs) for (const y of ys) {
      disk(parent,'Washer',graphite,x,y,z+.002,radius*1.35,.006,10);
      disk(parent,'Lock nut',zinc,x,y,z+.008,radius,.009,6);
    }
  }
  // Consolidate static pieces locally. Each named assembly remains independently editable.
  function batch(parent) {
    const byFinish = new Map();
    for (const child of parent.children) if (child.isMesh) {
      if (!byFinish.has(child.material)) byFinish.set(child.material, []);
      byFinish.get(child.material).push(child);
    }
    for (const [mat, pieces] of byFinish) {
      if (pieces.length === 1) continue;
      const geometries = pieces.map(p => {
        p.updateMatrix();
        const geo = p.geometry.index ? p.geometry.toNonIndexed() : p.geometry;
        geo.applyMatrix4(p.matrix);
        parent.remove(p);
        return geo;
      });
      mesh(parent, parent.name + ' | ' + mat.name, mergeGeometries(geometries), mat, 0,0,0);
    }
  }

  function footing(parent, w, d) {
    const base = group(parent,'Anchoring flange');
    blank(base,'Isolator',rubber,0,.015,0,w-.026,.03,d-.026,.055,.004,true);
    blank(base,'Cast foot',graphite,0,.054,0,w,.059,d,.048,.009,true);
    for (const x of [-1,1]) for (const z of [-1,1]) {
      const a = x*(w/2-.072), b = z*(d/2-.072);
      disk(base,'Anchor seat',steel,a,.088,b,.044,.012,12,true);
      disk(base,'Anchor nut',zinc,a,.106,b,.031,.029,6,true);
      disk(base,'Stud end',graphite,a,.124,b,.016,.011,10,true);
    }
    batch(base);
  }

  const machine = group(root,'Gate drive', motorX, 0, -.153);
  footing(machine,.82,.743);
  blank(machine,'Bottom casting',green,0,.135,0,.65,.108,.59,.07,.014,true);
  blank(machine,'Lower lip',steel,0,.197,0,.66,.028,.60,.067,.005,true);
  blank(machine,'Motor casing',army,0,.814,0,.617,1.214,.55,.052,.01,true);
  blank(machine,'Top cover gasket',rubber,0,1.424,0,.626,.03,.56,.045,.004,true);
  blank(machine,'Weather cap',moss,0,1.474,0,.678,.084,.616,.054,.014,true);
  blank(machine,'Cover highlight',sage,0,1.512,0,.625,.022,.57,.044,.006,true);
  for (const sign of [-1,1]) {
    bar(machine,'Corner bead',moss,sign*.236,.82,.276,.023,1.191,.014);
    bar(machine,'Corner bead',moss,sign*.236,.82,-.276,.023,1.191,.014);
    disk(machine,'Cap fastener',zinc,sign*.242,1.526,.219,.016,.01,6,true);
  }
  batch(machine);

  const face = group(machine,'Front service panel',0,0,.275);
  blank(face,'Door gasket',shadow,0,.563,.009,.44,.653,.024,.026,.003);
  blank(face,'Access hatch',sage,0,.563,.025,.418,.63,.026,.023,.005);
  blank(face,'Inset lacquer',army,0,.57,.038,.363,.56,.012,.021,.003);
  for (const y of [.352,.76]) {
    blank(face,'Hinge plate',moss,-.191,y,.045,.079,.079,.022,.009,.003);
    disk(face,'Hinge',steel,-.209,y,.059,.019,.107,10,true);
    disk(face,'Hinge pin',zinc,-.209,y+.05,.059,.014,.023,10,true);
  }
  blank(face,'Latch surround',green,.136,.58,.05,.071,.159,.025,.011,.003);
  disk(face,'Cam lock',zinc,.136,.623,.067,.022,.018,12);
  bar(face,'Keyway',shadow,.136,.623,.077,.005,.021,.003);
  blank(face,'Latch handle',steel,.136,.556,.073,.032,.095,.03,.008,.004);
  blank(face,'Button escutcheon',graphite,-.035,.705,.052,.225,.129,.026,.017,.004);
  disk(face,'Stop bezel',amber,-.087,.706,.071,.046,.021,16);
  disk(face,'Emergency stop',red,-.087,.706,.097,.033,.042,12,false,.027);
  disk(face,'Stop cap',safety,-.087,.706,.122,.029,.01,12);
  disk(face,'Key collar',zinc,.023,.706,.071,.031,.022,12);
  disk(face,'Selector',rubber,.023,.706,.087,.021,.017,10);
  bar(face,'Selector indicator',ivory,.023,.706,.099,.008,.029,.009,0,0,-.6);
  // Recessed stamped vents with individual angled lips.
  function louvres(parent,x,y,z,width,n,pitch) {
    for (let j=0;j<n;j++) {
      blank(parent,'Air slot',shadow,x,y+pitch*j,z,width,pitch*.58,.009,.008);
      bar(parent,'Air deflector',moss,x,y+pitch*j+.014,z+.01,width+.01,.012,.027,.49);
    }
  }
  louvres(face,-.03,.365,.045,.212,4,.053);
  bolts(face,[-.16,.16],[.32,.814],.044,.011);
  batch(face);

  for (const sign of [-1,1]) {
    const side = group(machine,sign>0?'Motor cooling fins':'Electrical access',sign*.308,0,0,sign*half);
    blank(side,'Side recess',moss,0,.881,.005,.372,.884,.02,.038,.003);
    blank(side,'Removable panel',army,0,.881,.019,.35,.854,.018,.03,.003);
    bolts(side,[-.14,.14],[.51,1.255],.028);
    louvres(side,0,.991,.029,.241,5,.052);
    blank(side,'Reflector frame',graphite,0,.762,.032,.247,.137,.019,.013,.003);
    blank(side,'Amber plate',amber,0,.762,.044,.214,.103,.009,.007);
    for (let i=-1;i<=1;i++) {
      plate(side,'Warning slash',graphite,i*.069,.762,.049,[[-.033,-.051],[-.002,-.051],[.033,.051],[.002,.051]],.003);
    }
    blank(side,'Inspection port',green,0,.341,.007,.24,.119,.022,.012,.004);
    blank(side,'Foot recess',shadow,0,.341,.022,.199,.074,.015,.008);
    bar(side,'Guard',steel,0,.358,.032,.203,.023,.024);
    batch(side);
  }

  const rear = group(machine,'Gearbox service hatch',0,0,-.275,Math.PI);
  blank(rear,'Back seal',rubber,0,.808,.008,.441,1.107,.024,.033,.004);
  blank(rear,'Recessed cover',moss,0,.808,.024,.424,1.086,.026,.027,.005);
  blank(rear,'Pressed steel',army,0,.799,.041,.346,.926,.021,.023,.004);
  bolts(rear,[-.17,.17],[.311,.812,1.307],.038);
  disk(rear,'Rear boss',green,0,1.132,.065,.114,.039,16);
  disk(rear,'Rear crank cover',steel,0,1.132,.095,.08,.034,12,false,.103);
  disk(rear,'Square drive',graphite,0,1.132,.114,.045,.01,8);
  bar(rear,'Drive recess',shadow,0,1.132,.12,.039,.039,.005);
  louvres(rear,0,.417,.052,.237,6,.054);
  for (const x of [-.091,.091]) bar(rear,'Grab handle bracket',graphite,x,.832,.082,.029,.058,.076);
  blank(rear,'Grab handle',steel,0,.832,.122,.212,.037,.031,.008,.005);
  batch(rear);

  // Hooded road signal. The post is offset to clear the raised arm.
  const signal = group(machine,'Lane signal',-.094,1.521,-.021);
  disk(signal,'Socket',graphite,0,.022,0,.111,.051,10,true,.137);
  disk(signal,'Mast',steel,0,.122,0,.064,.164,12,true);
  disk(signal,'Socket collar',moss,0,.064,0,.081,.042,10,true);
  disk(signal,'Head collar',green,0,.186,0,.087,.045,10,true);
  blank(signal,'Signal body',moss,0,.563,0,.43,.744,.263,.061,.018);
  blank(signal,'Signal gasket',rubber,0,.563,.138,.445,.758,.035,.058,.005);
  blank(signal,'Contrast rim',sage,0,.563,.157,.432,.742,.021,.054,.004);
  blank(signal,'Signal mask',graphite,0,.563,.176,.401,.711,.026,.047,.006);
  blank(signal,'Inspection seal',green,0,.563,-.135,.319,.635,.028,.041,.005);
  blank(signal,'Rear cap',army,0,.563,-.152,.295,.611,.027,.039,.006);
  for (const x of [-.087,0,.087]) blank(signal,'Cooling rib',moss,x,.565,-.176,.031,.475,.042,.013,.005);
  bolts(signal,[-.151,.151],[.286,.564,.84],.189,.011);
  batch(signal);
  for (let i=0;i<2;i++) {
    const name=lamps[i].name;
    const eye = group(signal,name + ' light',0,i ? .399 : .727,.188);
    disk(eye,'Lens bezel',shadow,0,0,.017,.151,.038,24);
    disk(eye,'Lens retainer',steel,0,0,.04,.131,.017,24,false,.14);
    const glass = material(name+' glass',0xffffff,.07,.27);
    disk(eye,name+' lens',glass,0,0,.06,.106,.033,24,false,.12);
    const dots = material(name+' LED',0xffffff,.02,.3);
    for (let j=-2;j<=2;j++) for (let k=-2;k<=2;k++) if (j*j+k*k<=5) {
      disk(eye,'Emitter',dots,j*.038,k*.038,.076,.011,.005,8);
    }
    // Scoop-shaped sheet visor with a shortened lower edge and a rolled lip.
    const shell = [], uv = [];
    const edge = (t,r,front) => [r*Math.sin(t),r*Math.cos(t),front ? .084+.093*Math.cos(t) : .018];
    const quad = (a,b,c,d) => {
      shell.push(...a,...b,...c,...a,...c,...d);
      const u = Math.hypot(...b.map((v,i)=>v-a[i]));
      const v = Math.hypot(...d.map((v,i)=>v-a[i]));
      uv.push(0,0,u,0,u,v,0,0,u,v,0,v);
    };
    for (let n=0;n<12;n++) {
      const a = (n-6)*.28, b = (n-5)*.28;
      const A=edge(a,.154,false), B=edge(b,.154,false), C=edge(b,.154,true), D=edge(a,.154,true);
      const E=edge(a,.143,false), F=edge(b,.143,false), G=edge(b,.143,true), H=edge(a,.143,true);
      quad(A,D,C,B); quad(E,F,G,H); quad(D,H,G,C); quad(A,B,F,E);
      if (!n) quad(A,E,H,D);
      if (n===11) quad(B,C,G,F);
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(shell,3));
    geo.computeVertexNormals();
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    mesh(eye,'Rain visor',geo,graphite,0,0,0);
    batch(eye);
    eye.children.find(o=>o.material===dots).name=name+' diodes';
  }

  const bearing = group(root,'Fixed drive hub',motorX,spindleY,.122);
  blank(bearing,'Bearing plate',green,0,0,.027,.457,.37,.059,.049,.008);
  bolts(bearing,[-.186,.186],[-.133,.133],.056,.017);
  disk(bearing,'Bearing housing',graphite,0,0,.065,.169,.061,20,false,.187);
  disk(bearing,'Drive shaft',zinc,0,0,.101,.112,.065,16);
  batch(bearing);

  const pivot = group(root,'Boom bearing',motorX,spindleY,beamZ);
  const clamp = group(pivot,'Pivot clamp');
  blank(clamp,'Cast socket',graphite,.089,0,0,.564,.296,.178,.056,.012);
  blank(clamp,'Clamp face',moss,.086,0,.092,.527,.263,.031,.048,.004);
  disk(clamp,'Hub shoulder',steel,0,0,.116,.151,.054,20,false,.165);
  disk(clamp,'Hub rim',graphite,0,0,.143,.128,.022,20);
  disk(clamp,'Hub cap',sage,0,0,.163,.087,.028,16,false,.104);
  disk(clamp,'Axle nut',steel,0,0,.185,.048,.026,6);
  disk(clamp,'Grease cover',graphite,0,0,.202,.028,.012,10);
  for (let i=0;i<8;i++) {
    const a=i*Math.PI/4;
    disk(clamp,'Hub bolt',zinc,.115*Math.sin(a),.115*Math.cos(a),.156,.012,.013,6);
  }
  bolts(clamp,[.207,.303],[-.077,.077],.108,.017);
  blank(clamp,'Compression band',steel,.367,0,0,.057,.262,.19,.009,.006);
  blank(clamp,'Flexible boot',rubber,.41,0,0,.04,.227,.156,.008,.003);
  batch(clamp);

  const arm = group(pivot,'Striped safety boom');
  // The red and white spans share oblique section boundaries around the beam.
  const step = .545, h = .098;
  for (let n=0;n<6;n++) {
    const start=.49+n*step, end=start+.272;
    const L = n ? start-h*.65 : .412, R = n ? start+h*.65 : .412;
    plate(arm,'Red sheeting',red,0,0,0,[[L,-h],[end-h*.65,-h],[end+h*.65,h],[R,h]],.128);
    const a = n===5 ? 3.799 : start+step-h*.65, b = n===5 ? 3.799 : start+step+h*.65;
    plate(arm,'White sheeting',ivory,0,0,0,[[end-h*.65,-h],[a,-h],[b,h],[end+h*.65,h]],.128);
  }
  bar(arm,'Top edge',ceramic,2.107,.102,0,3.382,.012,.12);
  bar(arm,'Rubber edge',rubber,2.106,-.108,0,3.381,.024,.118);
  blank(arm,'Tip bumper',graphite,3.812,-.005,0,.078,.244,.156,.014,.004);
  blank(arm,'Tip inset',amber,3.816,-.005,.079,.031,.164,.011,.006);
  blank(arm,'Rear tip inset',amber,3.816,-.005,-.079,.031,.164,.011,.006);
  batch(arm);

  const badge = group(pivot,'Stop roundel',2.015,0,0);
  blank(badge,'Backing bracket',graphite,0,0,.071,.17,.311,.069,.024,.007);
  disk(badge,'Rolled edge',steel,0,0,.111,.241,.04,32);
  disk(badge,'Pale rim',ceramic,0,0,.133,.232,.012,32);
  disk(badge,'Red roundel',safety,0,0,.141,.206,.009,32);
  blank(badge,'No entry bar',ceramic,0,0,.149,.308,.081,.01,.005,.001);
  for (const x of [-.096,.096]) {
    blank(badge,'Retainer',steel,x,0,-.067,.047,.173,.02,.008,.003);
    for (const y of [-.054,.054]) disk(badge,'Bolt',zinc,x,y,-.083,.013,.014,6);
  }
  batch(badge);

  const post = group(root,'Landing post',receiverX,0,beamZ);
  footing(post,.48,.469);
  blank(post,'Boot',green,0,.145,0,.3,.139,.278,.036,.009,true);
  blank(post,'Stanchion',army,0,.59,0,.236,.783,.222,.032,.009,true);
  blank(post,'Foot ferrule',steel,0,.225,0,.27,.037,.261,.029,.004,true);
  blank(post,'High visibility band',ivory,0,.778,0,.24,.076,.226,.031,.002,true);
  blank(post,'High visibility band',red,0,.856,0,.24,.08,.226,.031,.002,true);
  blank(post,'Crown',green,0,.982,0,.289,.135,.275,.033,.006,true);
  blank(post,'Cradle plate',steel,0,1.056,0,.329,.064,.351,.029,.007,true);
  blank(post,'Landing cushion',rubber,0,1.108,0,.293,.044,.18,.022,.005,true);
  for (const s of [-1,1]) {
    const pad = group(post,'Cradle cheek',0,0,s*.125,s>0?0:Math.PI);
    plate(pad,'Flared keeper',moss,0,1.077,0,[[-.137,-.013],[.137,-.013],[.122,.092],[.076,.172],[-.076,.172],[-.122,.092]],.056,.007);
    blank(pad,'Rubber liner',rubber,0,1.161,-.033,.143,.163,.016,.012,.003);
    bolts(pad,[-.071,.071],[1.141],.028,.017);
    blank(pad,'Strip inset',green,0,.512,-.009,.121,.342,.024,.026,.004);
    blank(pad,'Reflector',amber,0,.526,.005,.069,.195,.009,.009,.002);
    bolts(pad,[0],[.381,.65],.003,.01);
    batch(pad);
  }
  batch(post);

  // Flecks along exposed metal edges and a few witness marks on the clamps.
  const wear = group(machine,'Paint wear');
  for (const [x,y,z,w,h] of [
    [-.144,1.487,.308,.069,.007],[.207,1.453,.308,.036,.006],
    [-.154,.867,.313,.067,.005],[.144,.262,.313,.044,.004],
    [.092,.255,.313,.018,.005],[-.173,.545,.319,.008,.05],
    [-.232,.49,.283,.009,.067],[.247,1.084,.283,.006,.04]
  ]) plate(wear,'Exposed undercoat',worn,x,y,z,[[0,0],[w*.91,-h*.55],[w,h*.12],[w*.25,h]],.002);
  for (const x of [-.201,.176]) bar(wear,'Patina',bronze,x,.192,.302,.031,.005,.005);
  batch(wear);
  setState(root,false);
  return root;
}
