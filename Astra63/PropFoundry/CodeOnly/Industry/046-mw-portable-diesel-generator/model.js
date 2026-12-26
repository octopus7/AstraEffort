import * as T from 'three';

export const view = [.79, .47, 1];

const pi = Math.PI;
const hingeY = 1.693, hingeZ = .637;

// Two telescoping props keep their outer sleeves pinned to the frame.
export function setState(root, active) {
  const angle = active ? -2.036 : 0;
  root.getObjectByName('Service canopy').rotation.x = angle;
  const dy = hingeY - .58 * Math.cos(angle) + .076 * Math.sin(angle) - 1.54;
  const dz = hingeZ - .58 * Math.sin(angle) - .076 * Math.cos(angle) - .482;
  for (const side of ['Left', 'Right']) {
    const ram = root.getObjectByName(side + ' gas strut');
    ram.rotation.x = Math.atan2(dz, dy);
    ram.getObjectByName(side + ' piston').position.y = Math.hypot(dy, dz);
  }
}

export function createProp() {
  const root = new T.Group();
  root.name = 'Kestrel • mobile diesel power unit';
  const paint = (name, color, metalness = .27, roughness = .64) =>
    new T.MeshStandardMaterial({name, color, metalness, roughness});
  const moss = paint('Field enamel', 0x71805b);
  const olive = paint('Olive drab', 0x535f45);
  const deep = paint('Reinforced edges', 0x3b493b);
  const light = paint('Faded enamel', 0x92a078);
  const dark = paint('Frame steel', 0x2c373b, .52, .55);
  const iron = paint('Blued iron', 0x455256, .6, .46);
  const metal = paint('Galvanized steel', 0x91a09e, .69, .38);
  const bright = paint('Polished fasteners', 0xc2c7b7, .68, .33);
  const black = paint('Shadow wells', 0x10191d, .1, .84);
  const tyre = paint('Tyre sidewalls', 0x202529, .04, .92);
  const tread = paint('Tread blocks', 0x303438, .04, .88);
  const amber = paint('Safety ochre', 0xed9a30, .3, .53);
  const brass = paint('Warm brass', 0xb87636, .56, .45);
  const red = paint('Vermilion', 0xd33f29, .29, .4);
  const teal = paint('Indicator green', 0x7fdbb2, .21, .28);
  const glass = paint('Instrument glass', 0x325b68, .41, .21);
  const ivory = paint('Warm ivory', 0xeee2bb, .12, .59);

  // Bake the static components of each assembly into one mesh per finish.
  const buckets = new Map();
  function group(parent, name, x = 0, y = 0, z = 0) {
    const g = new T.Group();
    g.name = name;
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  }
  function add(g, mat, geometry, x, y, z, rot) {
    if (!buckets.has(g)) buckets.set(g, new Map());
    const table = buckets.get(g);
    if (!table.has(mat)) table.set(mat, {positions:[], normals:[], uvs:[]});
    const {positions, normals, uvs} = table.get(mat);
    if (rot) {
      if (rot.isQuaternion) geometry.applyQuaternion(rot);
      else geometry.rotateX(rot[0]).rotateY(rot[1]).rotateZ(rot[2]);
    }
    geometry.translate(x, y, z);
    const geo = geometry.index ? geometry.toNonIndexed() : geometry;
    const {position:p, normal:n} = geo.attributes;
    const v = new T.Vector3(), face = new T.Vector3(), edge = new T.Vector3();
    for (let i = 0; i < p.count; i += 3) {
      v.fromBufferAttribute(p,i);
      edge.fromBufferAttribute(p,i+2).sub(v);
      face.fromBufferAttribute(p,i+1).sub(v).cross(edge);
      const ax = Math.abs(face.x), ay = Math.abs(face.y), az = Math.abs(face.z);
      for (let j = i; j < i + 3; j++) {
        const px = p.getX(j), py = p.getY(j), pz = p.getZ(j);
        positions.push(px, py, pz);
        normals.push(n.getX(j), n.getY(j), n.getZ(j));
        if (ax > ay && ax > az) uvs.push(pz, py);
        else if (ay > az) uvs.push(px, pz);
        else uvs.push(px, py);
      }
    }
  }
  const box = (g,m,x,y,z,w,h,d,r) => add(g,m,new T.BoxGeometry(w,h,d),x,y,z,r);
  const orient = a => a === 'x' ? [0,pi/2,0] : a === 'y' ? [-pi/2,0,0] : null;
  function plate(g,m,x,y,z,w,h,d,c = .02,axis = 'z',bevel = 0) {
    const a = w/2 - bevel, b = h/2 - bevel;
    const shape = new T.Shape([
      [-a+c,-b],[a-c,-b],[a,-b+c],[a,b-c],[a-c,b],[-a+c,b],[-a,b-c],[-a,-b+c]
    ].map(v => new T.Vector2(...v)));
    const geo = new T.ExtrudeGeometry(shape,{depth:d-2*bevel, bevelEnabled:bevel>0,
      bevelThickness:bevel,bevelSize:bevel,bevelSegments:1});
    geo.translate(0,0,-d/2+bevel);
    add(g,m,geo,x,y,z,orient(axis));
  }
  function drum(g,m,x,y,z,r,l,axis='z',segments=12,end=r) {
    const geo = new T.CylinderGeometry(end,r,l,segments);
    add(g,m,geo,x,y,z,axis==='z' ? [pi/2,0,0] : axis==='x' ? [0,0,-pi/2] : null);
  }
  function ring(g,m,x,y,z,r,t,axis='z',segments=16,sides=6) {
    add(g,m,new T.TorusGeometry(r,t,sides,segments),x,y,z,orient(axis));
  }
  const vec = p => new T.Vector3(...p);
  function bar(g,m,a,b,w,d,cylinder=false) {
    const start = vec(a), end = vec(b), mid = start.clone().lerp(end,.5);
    const len = start.distanceTo(end);
    const q = new T.Quaternion().setFromUnitVectors(vec([0,1,0]),end.sub(start).normalize());
    const geo = cylinder ? new T.CylinderGeometry(w,w,len,d) : new T.BoxGeometry(w,len,d);
    add(g,m,geo,...mid.toArray(),q);
  }
  function hose(g,m,r,points,steps = 15,sides = 7) {
    const path = new T.CatmullRomCurve3(points.map(vec));
    add(g,m,new T.TubeGeometry(path,steps,r,sides,false),0,0,0);
  }

  const chassis = group(root,'Twin rail carriage');
  for (const s of [-1,1]) {
    box(chassis,dark,-.61,.465,s*.424,2.33,.145,.096);
    box(chassis,iron,-.61,.398,s*.424,2.33,.024,.118);
    box(chassis,deep,-.61,.568,s*.541,2.315,.126,.124);
    box(chassis,olive,-.61,.619,s*.558,2.34,.024,.123);
    for (const x of [-1.66,-1.42,-.06,.18,.43]) {
      drum(chassis,metal,x,.568,s*.609,.019,.018,'z',6);
    }
    // Flaring A-frame rails join the towing head.
    bar(chassis,olive,[.385,.463,s*.43],[1.488,.463,s*.041],.101,.102);
    bar(chassis,deep,[.385,.405,s*.43],[1.488,.405,s*.041],.107,.111);
    for (const t of [.68,1.28]) {
      drum(chassis,bright,t,.523,s*(.43-(t-.385)*.353),.021,.022,'y',6);
    }
  }
  for (const x of [-1.72,-.98,-.3,.48]) box(chassis,dark,x,.477,0,.093,.126,1.122);
  box(chassis,deep,-.607,.604,0,2.23,.09,1.135);
  box(chassis,dark,.907,.463,0,.079,.081,.5);
  plate(chassis,olive,1.383,.528,0,.27,.261,.037,.049,'y',.006);
  box(chassis,iron,1.497,.465,0,.34,.112,.144);
  drum(chassis,metal,1.62,.465,0,.065,.14,'x');
  ring(chassis,dark,1.7545,.465,0,.089,.033,'y',18,8);
  for (const s of [-1,1]) {
    for (const x of [1.32,1.425]) drum(chassis,bright,x,.554,.069*s,.019,.022,'y',6);
    hose(chassis,iron,.012,[[1.31,.442,.125*s],[1.425,.28,.114*s],[1.589,.319,.062*s],[1.607,.45,.025*s]],9,5);
  }
  // Parking screw, broad pad and folding crank.
  const leg = group(root,'Drop stand',1.04,0,.265);
  box(leg,deep,0,.456,-.04,.156,.157,.128);
  drum(leg,olive,0,.438,0,.057,.526,'y');
  drum(leg,metal,0,.13,0,.038,.204,'y');
  for (const y of [.189,.69]) drum(leg,dark,0,y,0,.066,.034,'y');
  plate(leg,dark,0,.02,0,.211,.175,.04,.035,'y',.006);
  drum(leg,iron,0,.045,0,.076,.036,'y',8,.046);
  drum(leg,metal,0,.736,0,.021,.073,'y');
  box(leg,metal,.065,.765,0,.16,.024,.032);
  drum(leg,tyre,.135,.811,0,.023,.108,'y');
  drum(leg,amber,.135,.869,0,.024,.014,'y');
  for (const x of [-.055,.055]) drum(leg,bright,x,.455,.03,.016,.03,'z',6);

  // Height to the lowest corner of the angled tread blocks.
  const wheelX = -.743, wheelY = .36614060401916504;
  drum(chassis,dark,wheelX,wheelY,0,.071,1.48,'z');
  for (const s of [-1,1]) {
    const susp = group(chassis,s===1?'Near leaf springs':'Far leaf springs',wheelX,0,.433*s);
    for (let k=0;k<3;k++) {
      const l = .426-k*.072;
      for (const sign of [-1,1])
        bar(susp,iron,[0,.28-.023*k,0],[sign*l,.36-.03*k,0],.021,.096);
    }
    for (const sign of [-1,1]) {
      plate(susp,deep,sign*.426,.38,0,.114,.135,.124,.029);
      drum(susp,metal,sign*.426,.36,.067*s,.023,.024,'z',6);
    }
    box(susp,dark,0,.302,0,.168,.134,.124);
    const wheel = group(root,s===1?'Kerbside wheel':'Offside wheel',wheelX,wheelY,s*.765);
    if(s<0) wheel.rotation.y=pi;
    // Revolved shoulder, stepped bead and recessed stamped-steel rim.
    const turned = (m,profile,n=24) =>
      add(wheel,m,new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),n),0,0,0,[pi/2,0,0]);
    turned(tyre,[[.188,-.117],[.226,-.14],[.307,-.135],[.341,-.109],[.346,-.082],
      [.346,.082],[.341,.109],[.307,.135],[.235,.144],[.2,.135],[.188,.117],[.188,-.117]]);
    for(let k=0;k<24;k++) {
      const a=k*pi/12;
      for(const row of [-1,1]){
        const b=a+row*.032;
        box(wheel,tread,.349*Math.sin(b),.349*Math.cos(b),.059*row,.062,.032,.117,[0,row*.19,-b]);
      }
      if(k%2===0) box(wheel,tread,.308*Math.sin(a),.308*Math.cos(a),.13,.047,.042,.012,[0,0,-a]);
    }
    turned(olive,[[.049,-.09],[.191,-.103],[.209,.123],[.193,.136],[.178,.136],[.167,.074],
      [.142,.066],[.096,.105],[.05,.117],[.045,.104],[.049,-.09]]);
    ring(wheel,metal,0,0,.133,.192,.009,'z',24,5);
    ring(wheel,tread,0,0,.14,.246,.005,'z',24,4);
    drum(wheel,dark,0,0,.053,.081,.189,'z',12);
    drum(wheel,olive,0,0,.151,.062,.043,'z',10,.052);
    drum(wheel,metal,0,0,.174,.032,.01,'z',8);
    for(let k=0;k<6;k++) {
      const a=k*pi/3;
      drum(wheel,black,.136*Math.sin(a),.136*Math.cos(a),.082,.025,.02,'z',8);
      drum(wheel,bright,.098*Math.sin(a+.52),.098*Math.cos(a+.52),.109,.013,.032,'z',6);
    }

    const wing = group(root,s===1?'Near wing':'Far wing',wheelX,0,s*.763);
    box(wing,olive,0,.821,0,.543,.054,.394);
    box(wing,deep,0,.789,.177*s,.552,.081,.043);
    for(const sign of [-1,1]) {
      const x = sign*.37;
      box(wing,olive,x,.718,0,.323,.053,.394,[0,0,-sign*.804]);
      box(wing,deep,x,.681,.176*s,.32,.085,.043,[0,0,-sign*.804]);
      box(wing,deep,.477*sign,.547,0,.05,.15,.391);
      drum(wing,metal,x,.681,.204*s,.016,.017,'z',6);
      box(wing,iron,0,.853,.088*sign,.43,.012,.03);
      box(wing,amber,sign*.181,.8,.203*s,.096,.031,.011);
    }
    plate(wing,tyre,-.488,.376,0,.309,.398,.025,.035,'x');
    box(wing,dark,-.505,.557,0,.022,.049,.336);
    box(wing,red,-.502,.236,0,.01,.042,.258);
    for (const z of [-.093,.093]) drum(wing,bright,-.518,.554,z,.013,.014,'x',6);
  }

  const cab = group(root,'Acoustic enclosure');
  // The service aperture is a deep pocket, with a raised sill and jambs.
  plate(cab,olive,-.61,1.198,-.18,2.21,1.104,.804,.042,'z',.014);
  box(cab,black,-.452,1.287,.227,1.529,.784,.025);
  box(cab,olive,-1.46,1.2,.396,.51,1.089,.365);
  box(cab,olive,.4,1.2,.396,.19,1.089,.366);
  box(cab,deep,-.45,.786,.396,1.512,.268,.367);
  box(cab,deep,-.45,1.701,.396,1.512,.073,.367);
  for(const s of [-1,1]) {
    plate(cab,deep,-.61,.665,.585*s,2.247,.081,.062,.014,'z',.006);
    plate(cab,moss,-.61,.776,.589*s,2.206,.122,.041,.016,'z',.005);
    for (const x of [-1.649,.429]) {
      plate(cab,deep,x,1.218,.58*s,.139,1.043,.072,.022,'z',.007);
      plate(cab,olive,x,1.224,.619*s,.092,.831,.018,.013);
      for(const y of [.755,1.671]) drum(cab,bright,x,y,.621*s,.017,.021,'z',6);
    }
    for(const x of [-1.436,.186]) {
      plate(cab,dark,x,.762,.621*s,.202,.082,.025,.012);
      box(cab,x<0?red:amber,x,.762,.638*s,.169,.053,.016);
    }
    box(cab,deep,-.603,1.708,.581*s,1.977,.059,.036);
  }
  plate(cab,deep,-.61,1.756,0,2.286,1.27,.073,.088,'y',.012);
  plate(cab,moss,-.61,1.805,0,2.276,1.258,.079,.083,'y',.023);
  for (const z of [-.492,-.301,.301,.492]) {
    plate(cab,olive,-.524,1.85,z,1.632,.068,.025,.02,'y',.006);
  }
  plate(cab,deep,-.616,1.857,0,.455,.262,.033,.044,'y',.006);
  for(const x of [-.784,-.447]) for(const z of [-.081,.081])
    drum(cab,metal,x,1.878,z,.021,.017,'y',6);
  ring(cab,dark,-.616,1.96,0,.094,.028,'z',16,7);
  box(cab,iron,-.616,1.899,0,.195,.057,.077);
  // Filler cap with a wide stamped grip.
  drum(cab,deep,.226,1.853,.232,.123,.042,'y',12);
  drum(cab,dark,.226,1.889,.232,.096,.048,'y',12);
  drum(cab,metal,.226,1.922,.232,.079,.021,'y',12);
  box(cab,iron,.226,1.943,.232,.151,.033,.036,[0,.36,0]);

  const stack=group(root,'Exhaust and rain flap',-1.392,1.843,-.087);
  drum(stack,deep,0,.021,0,.166,.048,'y',12);
  drum(stack,iron,0,.058,0,.127,.045,'y',12,.106);
  drum(stack,dark,0,.212,0,.089,.28,'y',12);
  for (let i=0;i<10;i++) {
    const a = i*pi/5;
    box(stack,iron,.094*Math.sin(a),.211,.094*Math.cos(a),.036,.235,.013,[0,a,0]);
  }
  for(const y of [.112,.305]) drum(stack,metal,0,y,0,.107,.03,'y',12);
  drum(stack,iron,0,.363,0,.091,.065,'y',12,.059);
  drum(stack,dark,0,.438,0,.059,.11,'y',12);
  ring(stack,iron,0,.49,0,.053,.008,'y',12);
  drum(stack,black,0,.492,0,.048,.005,'y',12);
  box(stack,metal,-.065,.486,0,.031,.053,.044);
  drum(stack,brass,-.069,.513,0,.018,.076,'z',8);
  add(stack,dark,new T.CylinderGeometry(.068,.085,.026,12),.006,.53,0,[0,0,.23]);
  box(stack,iron,-.099,.499,0,.052,.027,.057,[0,0,.35]);

  function vent(g,x,y,z,w,h,num,finish) {
    plate(g,deep,x,y,z,w+.042,h+.043,.031,.025,'z',.006);
    plate(g,black,x,y,z+.017,w,h,.024,.014);
    const pitch = (h-.016)/num;
    for (let j=0;j<num;j++) {
      const cy = y-h/2+.008+(j+.5)*pitch;
      box(g,finish,x,cy+.004,z+.04,w-.018,.58*pitch,.049,[-.32,0,0]);
      box(g,deep,x,cy-.28*pitch,z+.054,w-.02,.013,.022,[-.32,0,0]);
    }
  }
  vent(cab,-1.401,1.284,.585,.253,.704,9,olive);
  for (const x of [-1.208,.309]) box(cab,black,x,1.288,.582,.036,.787,.019);
  box(cab,black,-.449,.913,.587,1.553,.054,.025);
  box(cab,black,-.449,1.669,.587,1.531,.036,.026);
  const door=group(root,'Service canopy',-.45,hingeY,hingeZ);
  plate(door,deep,0,-.395,-.047,1.511,.761,.055,.037,'z',.007);
  plate(door,moss,0,-.393,-.017,1.488,.74,.041,.036,'z',.009);
  vent(door,-.306,-.391,.012,.704,.526,7,moss);
  // Pressed relief, rotary latch and diagonal service markings.
  plate(door,olive,.37,-.347,.007,.455,.365,.017,.043);
  plate(door,moss,.37,-.347,.017,.419,.326,.023,.042,'z',.006);
  for(const y of [-.278,-.411]) {
    plate(door,light,.37,y,.032,.326,.043,.023,.014,'z',.007);
  }
  for (let i=0;i<3;i++) box(door,i===2?amber:ivory,.242+i*.065,-.611,.006,.043,.099,.007,[0,0,-.44]);
  plate(door,dark,.571,-.611,.018,.194,.113,.039,.023,'z',.007);
  plate(door,black,.571,-.611,.039,.152,.076,.016,.014);
  drum(door,metal,.611,-.61,.058,.028,.038,'z',10);
  plate(door,bright,.568,-.61,.079,.123,.034,.022,.009);
  for(const x of [-.707,.707]) for(const y of [-.093,-.689])
    drum(door,metal,x,y,.008,.012,.015,'z',6);
  for(const x of [-.555,.555]) {
    plate(door,deep,x,-.055,-.004,.151,.107,.037,.013);
    box(cab,deep,x-.45,1.72,.61,.156,.045,.082);
    drum(cab,iron,x-.45,hingeY,hingeZ,.029,.212,'x',10);
    drum(door,metal,x,0,0,.033,.106,'x',10);
    for(const k of [-1,1]) drum(door,metal,x+.047*k,-.068,.021,.011,.014,'z',6);
  }
  for(const x of [-.48,0,.48]) box(door,olive,x,-.377,-.084,.043,.582,.025);
  for(const y of [-.096,-.673]) box(door,olive,0,y,-.083,1.29,.04,.028);
  for(const side of ['Left','Right']){
    const x=side==='Left'?-1.16:.26;
    const ram=group(root,side+' gas strut',x,1.54,.482);
    const shaft=group(ram,side+' piston');
    box(cab,iron,x+(x<0?-.025:.025),1.54,.482,.066,.073,.068);
    drum(ram,dark,0,.194,0,.022,.389,'y',8);
    drum(ram,bright,0,.384,0,.023,.019,'y',8);
    drum(shaft,metal,0,-.205,0,.013,.41,'y',8);
    drum(shaft,iron,0,0,0,.023,.034,'x',8);
  }

  const engine=group(root,'Diesel and alternator');
  box(engine,dark,-.43,.964,.372,1.356,.083,.253);
  plate(engine,iron,-.389,1.156,.348,.792,.358,.254,.052,'z',.01);
  plate(engine,amber,-.411,1.337,.387,.623,.316,.239,.041,'z',.009);
  box(engine,brass,-.411,1.459,.392,.669,.047,.247);
  plate(engine,iron,-.411,1.521,.38,.637,.127,.21,.032,'z',.009);
  for(let i=0;i<4;i++) {
    const x=-.648+.157*i;
    box(engine,brass,x,1.325,.511,.086,.189,.017);
    drum(engine,bright,x,1.385,.526,.018,.021,'z',6);
    hose(engine,metal,.019,[[x,1.504,.448],[x,1.489,.53],[x+.046,1.394,.55],[x+.044,1.321,.55]],7,6);
  }
  drum(engine,dark,-.388,1.319,.55,.029,.626,'x',8);
  drum(engine,iron,-.905,1.226,.36,.155,.34,'x',12);
  for(let i=0;i<6;i++) drum(engine,metal,-1.026+i*.044,1.226,.36,.163,.016,'x',12);
  for(const x of [-1.084,-.757]) drum(engine,dark,x,1.226,.36,.171,.054,'x',12);
  box(engine,dark,-.989,1.042,.36,.164,.146,.171);
  for(const x of [.04,.156]){
    drum(engine,ivory,x,1.2,.413,.048,.241,'y',10);
    drum(engine,iron,x,1.319,.413,.055,.048,'y',10);
    drum(engine,red,x,1.22,.413,.05,.036,'y',10);
    drum(engine,brass,x,1.356,.413,.019,.037,'y',8);
  }
  box(engine,iron,.099,1.33,.327,.236,.128,.181);
  hose(engine,tyre,.035,[[-1.094,1.354,.362],[-1.022,1.535,.404],[-.886,1.559,.41],[-.71,1.553,.405]],11);
  hose(engine,red,.014,[[-.755,1.522,.405],[-.81,1.479,.522],[-.905,1.373,.538],[-.859,1.255,.46]],10);
  hose(engine,brass,.015,[[.156,1.367,.413],[.113,1.549,.41],[-.045,1.574,.404],[-.133,1.539,.373]],12);
  hose(engine,dark,.023,[[.039,1.346,.414],[.018,1.457,.478],[-.084,1.471,.545],[-.174,1.319,.548]],11);
  for(const x of [-.648,-.479,-.31,-.141]) drum(engine,bright,x,1.123,.481,.02,.023,'z',6);

  const bank = group(root,'Weatherproof instrument bank',.504,0,0);
  bank.rotation.y = pi/2;
  plate(bank,deep,0,1.198,0,1.147,1.021,.048,.045,'z',.008);
  plate(bank,moss,0,1.198,.021,1.087,.948,.044,.037,'z',.009);
  plate(bank,dark,0,1.388,.059,.972,.491,.062,.034,'z',.009);
  plate(bank,iron,0,1.388,.091,.92,.443,.019,.016);
  box(bank,deep,0,1.661,.09,1.021,.043,.184);
  box(bank,olive,0,1.671,.18,1.024,.049,.025);
  for (const s of [-1,1]) {
    plate(bank,deep,.483*s,1.56,.113,.113,.187,.035,.019,'x');
    for(const y of [1.196,1.579]) drum(bank,metal,.43*s,y,.105,.012,.016,'z',6);
  }
  function gauge(x,y,theta) {
    drum(bank,black,x,y,.116,.095,.05,'z',16);
    drum(bank,metal,x,y,.143,.083,.016,'z',16);
    drum(bank,ivory,x,y,.153,.072,.011,'z',16);
    for (let i=-3;i<=3;i++) {
      const a = i*.56;
      box(bank,i===3?red:dark,x+.057*Math.sin(a),y+.057*Math.cos(a),.16,.006,.015,.005,[0,0,-a]);
    }
    box(bank,red,x+.021*Math.sin(theta),y+.021*Math.cos(theta),.165,.008,.062,.009,[0,0,-theta]);
    drum(bank,dark,x,y,.17,.012,.012,'z',8);
  }
  for(let i=0;i<2;i++) gauge(-.316+.225*i,1.48,i===0?.54:-.7);
  plate(bank,black,.209,1.482,.123,.3,.157,.049,.02,'z',.005);
  plate(bank,glass,.209,1.482,.15,.254,.109,.015,.013);
  for(let i=0;i<6;i++) box(bank,i<4?teal:iron,.12+i*.035,1.482,.16,.023,.049,.008);
  plate(bank,black,-.132,1.277,.113,.518,.107,.029,.014);
  for(let i=0;i<5;i++) {
    const x=-.326+i*.096;
    box(bank,i===0?amber:metal,x,1.277,.146,.052,.065,.041,[i===0?.3:-.25,0,0]);
  }
  drum(bank,amber,.305,1.281,.119,.088,.04,'z',12);
  drum(bank,black,.305,1.281,.149,.045,.042,'z',12);
  drum(bank,red,.305,1.281,.178,.067,.054,'z',12,.061);
  for(let i=0;i<2;i++) drum(bank,i===0?teal:amber,.174,1.247+i*.066,.111,.022,.029,'z',10);
  plate(bank,deep,0,.938,.052,.976,.285,.044,.026);
  plate(bank,olive,0,.938,.081,.932,.24,.029,.024);
  for(let i=0;i<4;i++){
    const x = -.338+i*.225;
    plate(bank,dark,x,.935,.113,.182,.185,.041,.028);
    drum(bank,black,x,.935,.142,.079,.057,'z',12);
    drum(bank,i>1?red:glass,x,.935,.176,.073,.031,'z',12);
    drum(bank,dark,x,.935,.2,.067,.033,'z',12);
    box(bank,iron,x,.939,.222,.081,.02,.018);
    drum(bank,metal,x,1.008,.184,.016,.103,'x',8);
  }
  box(bank,deep,0,.756,.077,.981,.034,.126);
  for(const s of [-1,1]) {
    box(bank,dark,s*.483,.625,.076,.155,.102,.081);
    box(bank,amber,s*.483,.625,.125,.124,.066,.023);
  }

  const rear=group(root,'Radiator grille and tail lamps',-1.706,0,0);
  rear.rotation.y=-pi/2;
  plate(rear,moss,0,1.195,.019,1.121,1.045,.062,.043,'z',.01);
  vent(rear,0,1.271,.061,.878,.677,9,deep);
  for(const x of [-.476,0,.476]){
    box(rear,olive,x,1.276,.139,.044,.784,.043);
    for(const y of [.91,1.634]) {
      box(rear,deep,x,y,.097,.081,.084,.086);
      drum(rear,metal,x,y,.163,.015,.015,'z',6);
    }
  }
  box(rear,dark,0,.548,.068,1.306,.131,.064);
  for(const s of [-1,1]) {
    plate(rear,dark,.408*s,.754,.07,.241,.122,.061,.024);
    box(rear,red,.365*s,.753,.106,.112,.082,.023);
    box(rear,amber,.465*s,.753,.106,.059,.082,.023);
    box(rear,ivory,.546*s,.55,.104,.143,.041,.012);
    box(rear,red,.425*s,.55,.104,.091,.041,.012);
  }
  const other=group(root,'Filter hatch and extension cable',-.61,0,-.585);
  other.rotation.y=pi;
  plate(other,deep,0,1.28,.007,1.865,.751,.036,.037);
  plate(other,moss,0,1.28,.024,1.83,.715,.042,.036,'z',.006);
  vent(other,.427,1.28,.055,.743,.525,7,olive);
  box(other,deep,-.038,1.277,.051,.025,.69,.019);
  for(const x of [-.845,-.121]) for(const y of [1.047,1.502]){
    plate(other,dark,x,y,.069,.077,.143,.05,.012);
    box(other,metal,x,y,.1,.045,.083,.021);
  }
  plate(other,olive,-.481,1.282,.049,.335,.311,.061,.035);
  for (let j=0;j<3;j++) ring(other,tyre,-.481,1.276,.104+.045*j,.23,.025,'z',20,6);
  for(const s of [-1,1]){
    box(other,deep,-.481,1.276+s*.219,.135,.081,.075,.209);
    box(other,amber,-.481,1.276+s*.219,.242,.08,.112,.026);
    drum(other,bright,-.481,1.276+s*.219,.261,.016,.019,'z',6);
  }
  hose(other,tyre,.022,[[-.282,1.387,.185],[-.355,1.331,.213],[-.436,1.297,.228],[-.569,1.296,.229]],9);
  drum(other,iron,-.582,1.296,.229,.036,.088,'x',10);
  drum(other,amber,-.63,1.296,.229,.038,.028,'x',10);

  // Chips on the rolled lips and the high-contact faces.
  for (const [x,y,z,w,h] of [
    [-1.522,1.816,.629,.084,.009],[-1.452,1.817,.629,.032,.006],
    [-.17,1.816,.629,.109,.008], [.243,1.816,.629,.042,.008],
    [-1.316,.828,.609,.083,.009],[-1.249,.827,.609,.017,.012],
    [.018,.832,.609,.112,.007],[-.743,.844,.959,.069,.008],
    [-.797,.844,.959,.021,.006],[-1.682,1.26,.628,.008,.079],
    [.459,1.402,.628,.008,.052],[.459,1.358,.628,.009,.013]
  ]) box(cab,metal,x,y,z,w,h,.004);
  box(door,light,.343,-.034,.003,.142,.008,.005);
  box(door,metal,.608,-.748,.003,.075,.007,.005);
  box(door,light,-.651,-.748,.003,.11,.006,.005);

  for(const [assembly, table] of buckets) for(const [material, data] of table) {
    const geo = new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(data.positions,3));
    geo.setAttribute('normal',new T.Float32BufferAttribute(data.normals,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(data.uvs,2));
    const mesh=new T.Mesh(geo,material);
    mesh.name=assembly.name+' · '+material.name;
    assembly.add(mesh);
  }
  setState(root,false);
  return root;
}
