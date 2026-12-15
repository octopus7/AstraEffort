import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const TAU = Math.PI * 2;
const SIDES = 16;
const ease = (t, a, b) => T.MathUtils.smoothstep(t, a, b);

function joint(parent, name, x=0, y=0, z=0) {
  const g = new T.Group();
  g.name = name;
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}

function part(parent, material, geometry, name) {
  const object = new T.Mesh(geometry, material);
  object.name = name;
  parent.add(object);
  return object;
}

function surface(positions) {
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geometry.computeVertexNormals();
  return geometry;
}

// The same sweep makes octagonal castings, stepped drums and open annular lips.
// Each section starts on the front face and runs toward the right side.
function sweep(rings, caps = true) {
  const p = [];
  for (let k = 1; k < rings.length; k++) {
    const a = rings[k - 1], b = rings[k];
    for (let i=0; i<a.length; i++) {
      const j = (i + 1) % a.length;
      p.push(...a[i], ...a[j], ...b[j], ...a[i], ...b[j], ...b[i]);
    }
  }
  if (caps) {
    const a = rings[0], b = rings.at(-1);
    for (let i=1; i<a.length-1; i++) {
      p.push(...a[0], ...a[i+1], ...a[i], ...b[0], ...b[i], ...b[i+1]);
    }
  }
  return surface(p);
}

function octagon(x, z, width, depth, corner, y) {
  const a = width / 2, b = depth / 2, c = Math.min(corner, a*.94, b*.94);
  return [[-a+c,b], [a-c,b], [a,b-c], [a,-b+c], [a-c,-b], [-a+c,-b], [-a,-b+c], [-a,b-c]]
    .map(([u,v]) => [u+x, y, v+z]);
}

function deck(parent, mat, name, x, z, w, d, bottom, top, corner, inset=0, bevel=0) {
  const section = (y, cut) => octagon(x, z, w-2*cut, d-2*cut, corner-.38*cut, y);
  const sections = [section(bottom, 0)];
  if (bevel) sections.push(section(top-bevel, inset));
  sections.push(section(top, inset+bevel));
  return part(parent, mat, sweep(sections), name);
}

function circle(y, radius, n = SIDES, side = 0) {
  return Array.from({length:n}, (_,i) => {
    const theta = TAU * (i - .5) / n;
    const x = radius * Math.sin(theta);
    // Flat mating faces keep the two wide pedestals clear of each other.
    return [side ? side*Math.max(-1.125, side*x) : x, y, radius*Math.cos(theta)];
  });
}

function lathe(parent, mat, name, profile, caps = true, sides = SIDES, side = 0) {
  return part(parent, mat, sweep(profile.map(([y,r])=>circle(y,r,sides,side)), caps), name);
}

function block(parent, mat, name, x, y, z, w, h, d) {
  const mesh = part(parent, mat, new T.BoxGeometry(w,h,d), name);
  mesh.position.set(x,y,z);
  return mesh;
}

function pressed(points, z0, z1, edge=0) {
  const shape = new T.Shape(points.map(([x,y]) => new T.Vector2(x,y)));
  return new T.ExtrudeGeometry(shape, {
    depth:z1-z0-edge*2, steps:1, bevelEnabled:!!edge, bevelSegments:1,
    bevelSize:edge, bevelThickness:edge
  }).translate(0,0,z0+edge);
}

function doorShape(w, bottom, top, corner) {
  return [[-w,bottom], [w,bottom], [w,top-corner], [w-corner,top], [-w+corner,top], [-w,top-corner]];
}

function arch(outer,inner) {
  const [a,...outside] = outer, [b,...inside] = inner;
  return [...outside,a,b,...inside.reverse()];
}

// Blend along the vertical profile but keep the angular breaks between panels.
function chimneyWall(parent, mat, profile) {
  const wall = lathe(parent,mat,'Enamel',profile,false);
  const {position,normal} = wall.geometry.attributes;
  for (let v=0;v<position.count;v++) {
    const y=position.getY(v);
    const slope = y < .995 ? .058 : .371 - .26*(y-1.02);
    const a = Math.floor(v/6) % SIDES * TAU/SIDES;
    const n = new T.Vector3(Math.sin(a),slope,Math.cos(a)).normalize();
    normal.setXYZ(v,n.x,n.y,n.z);
  }
}

// Cut the slash outlines on the actual facets. This keeps both stripes flush
// with the curved chimney at every angle and all the way through retraction.
function markings(parent, mat, profile) {
  const triangles = [];
  function clip(points, distance) {
    const out = [];
    for (let i=0; i<points.length; i++) {
      const a = points[i], b = points[(i+1)%points.length], da = distance(a), db = distance(b);
      if (da >= 0) out.push(a);
      if ((da<0) !== (db<0)) out.push(a.map((v,k)=>v+(b[k]-v)*da/(da-db)));
    }
    return out;
  }
  for (let k=1; k<profile.length; k++) {
    const a = circle(...profile[k-1]), b = circle(...profile[k]);
    for (const i of [SIDES-2, SIDES-1, 0, 1, 2]) {
      const j = (i+1)%SIDES;
      for (const x of [-.132, .132]) {
        const line = ([u,v]) => u - x - .52*(v-2.083);
        let poly = [a[i], a[j], b[j], b[i]];
        for (const test of [p=>p[1]-1.82, p=>2.346-p[1], p=>line(p)+.085, p=>.085-line(p)]) {
          poly = clip(poly, test);
        }
        const lift = ([u,v,w])=>[u*1.006,v,w*1.006];
        for (let h=1; h<poly.length-1; h++) triangles.push(...lift(poly[0]),...lift(poly[h]),...lift(poly[h+1]));
      }
    }
  }
  const badge = surface(triangles);
  part(parent,mat,badge,'TwinSlash');
  part(parent,mat,badge,'RearTwinSlash').rotation.y=Math.PI;
}

function turbine(parent, m, id) {
  const collar = joint(parent,id+'_Crown');
  lathe(collar, m.dark, 'RotorWell', [[-.018,.811],[.052,.861],[.091,.854],[.091,.667],[.073,.642]]);
  lathe(collar, m.ivory, 'IntakeLip', [
    [.032,.839], [.069,.927], [.245,.906], [.282,.872],
    [.282,.74], [.258,.713], [.081,.712], [.032,.839]
  ], false, 20);
  lathe(collar, m.sand, 'Liner', [[.251,.71],[.082,.707],[.073,.658]], false,20);

  const rotor = joint(collar,id+'_Fan',0,.173,0);
  const vanes = [];
  for (let k=0; k<6; k++) {
    const blade = pressed([[-.055,.12],[.057,.12],[.139,.602],[.116,.639],[-.135,.639],[-.166,.613]],-.032,.032,.009);
    // The twist catches the light as the rotor turns.
    blade.rotateX(Math.PI/2).rotateZ(.138).rotateY(k*TAU/6);
    vanes.push(blade);
  }
  part(rotor,m.gold,mergeGeometries(vanes),'SixPitchedVanes');
  for (const g of vanes) g.dispose();
  lathe(rotor,m.amber,'Spindle',[[-.115,.157],[-.013,.182]],true,12);
  lathe(rotor,m.gold,'RotorHub',[[-.062,.172],[-.04,.19],[.07,.19],[.09,.168]],true,12);
  return {collar,rotor};
}

function coolingTower(root,m,side) {
  const id = side<0 ? 'Port' : 'Starboard';
  const tower = joint(root,id+'_Drum',side*1.135,0,-.84);
  const foot = joint(tower,id+'_Plinth');
  lathe(foot,m.navy,'CastBase',[[0,1.319],[.056,1.35],[.307,1.35],[.362,1.307]],true,SIDES,side);
  lathe(foot,m.teamDark,'BaseStripe',[[.347,1.306],[.392,1.29],[.41,1.251]],true,SIDES,side);
  const shell = joint(tower,id+'_Lift');
  lathe(shell,m.ivory,'CoolingJacket',[[.329,1.267],[.797,1.244],[.884,1.169]],true,SIDES,side);
  lathe(shell,m.navy,'Seat',[[.87,1.139],[.927,1.129]],true,SIDES,side);
  const service = joint(shell,id+'_RearVent');
  service.rotation.y=Math.PI-side*TAU/SIDES;
  block(service,m.navy,'VentInset',0,.601,1.237,.393,.323,.045);
  for(let k=0;k<3;k++) block(service,m.sand,'CoolingFin'+k,0,.495+.102*k,1.266,.365,.035,.045).rotation.x=.27;

  // Three genuinely nested lifts share a tangent profile at full extension.
  // Each stage translates into the larger stage underneath it.
  const stages = [
    [[.904,1.117],[.99,1.112],[1.223,1.026],[1.473,.947]],
    [[1.473,.947],[1.65,.901],[1.784,.872]],
    [[1.784,.872],[2.07,.829],[2.306,.815],[2.55,.814],[2.66,.825]]
  ];
  const sections = stages.map((profile,k)=>{
    const slide = joint(shell,id+'_Sleeve'+(k+1));
    // Open bottom prevents a coincident cap at the next stage's seam.
    chimneyWall(slide,m.team,profile);
    const [y,r] = profile.at(-1);
    lathe(slide,m.teamDark,'InsideFlange',[[y,r],[y,.755],[y-.034,.755]],false);
    if (k===2) markings(slide,m.white,profile);
    return slide;
  });
  const {collar,rotor} = turbine(shell,m,id);
  const delay = side<0 ? 0 : .063;
  return (t,b,motion)=>{
    const p = b-delay;
    foot.scale.y = .4+.6*ease(b,0,.145);
    shell.scale.y = T.MathUtils.lerp(.47*foot.scale.y,1,ease(p,.075,.315));
    let height = .904;
    for (let k=0;k<3;k++) {
      const profile = stages[k];
      const extension = ease(p,.28+k*.146,.49+k*.146);
      height += (profile.at(-1)[0]-profile[0][0])*extension;
      sections[k].position.y = height-profile.at(-1)[0];
    }
    collar.position.y = height;
    // Stay phase-locked to an absolute clock, even if a late build is scrubbed.
    const start = ease(p,.716,.931);
    const phase = (start>=1 ? t : t%6)*motion*.5;
    rotor.rotation.y = side*TAU*(.035 + start*phase);
  };
}

function intake(root,m,side) {
  const id = side<0 ? 'Port' : 'Starboard';
  const pod = joint(root,id+'_Intake',side*1.804,0,.714);
  const base = joint(pod,id+'_IntakeBase');
  deck(base,m.navy,'KickPlate',0,0,1.07,1.13,0,.332,.132,0,.047);
  const cover = joint(pod,id+'_VentCassette');
  deck(cover,m.ivory,'Casing',0,0,1.001,1.064,.293,.994,.114,.035,.063);
  deck(cover,m.navy,'TopInset',0,.036,.604,.588,.984,1.01,.055,0,.012);
  deck(cover,m.steel,'AccessCover',0,.036,.537,.526,1.009,1.025,.041);
  // Physical slits in a cast bezel, with a dark recessed backplate.
  const fascia = new T.Shape([[-.331,.354],[.331,.354],[.331,.858],[-.331,.858]].map(p=>new T.Vector2(...p)));
  block(cover,m.dark,'VentShadow',0,.604,.512,.541,.423,.046);
  for (let i=0;i<3;i++) {
    const y=.464+.139*i;
    fascia.holes.push(new T.Path([[-.252,y-.048],[-.252,y+.048],[.252,y+.048],[.252,y-.048]].map(p=>new T.Vector2(...p))));
    block(cover,m.sand,'Louver'+i,0,y-.039,.54,.505,.021,.036).rotation.x=.16;
  }
  part(cover,m.ivory,new T.ExtrudeGeometry(fascia,{depth:.058,bevelSize:.008,bevelThickness:.008,bevelSegments:1}).translate(0,0,.493),'VentSlots');
  return b=>{
    base.scale.y=.45+.55*ease(b,.012,.163);
    cover.scale.y=.13+.87*ease(b,.115,.346);
    pod.position.x=side*(1.515+.289*ease(b,.065,.245));
  };
}

function supplyPipe(root,m,side) {
  const id = side<0 ? 'Port' : 'Starboard';
  const pipe = joint(root,id+'_Riser',side*1.031,0,0);
  const end = joint(pipe,id+'_Elbow',0,1.373,1.089);
  const socket = joint(pipe,id+'_Coupler',0,1.373,0);
  const axial = (p,mat,name,profile,n=12)=>{
    const shape=lathe(p,mat,name,profile,true,n);
    shape.rotation.x=Math.PI/2;
    return shape;
  };
  axial(socket,m.ivory,'Socket',[[-.176,.36],[.343,.36],[.401,.318]],8);
  axial(socket,m.navy,'Seal',[[.392,.252],[.432,.249],[.45,.23]]);
  axial(socket,m.steel,'Ferrule',[[.445,.216],[.479,.212]]);
  const tube=joint(end,id+'_Conduit');
  axial(tube,m.navy,'Telescope',[[-.66,.189],[.018,.189]]);
  const clamp=joint(end,id+'_LockRing');
  axial(clamp,m.gold,'Insulator',[[-.098,.189],[-.08,.216],[.08,.216],[.098,.189]]);
  const arc = new T.TorusGeometry(.278,.189,12,6,Math.PI/2);
  arc.rotateY(-Math.PI/2).translate(0,-.278,0);
  part(end,m.navy,arc,'PipeBend');
  const post = lathe(pipe,m.navy,id+'_VerticalFeed',[[0,.189],[1,.189]],true,12);
  post.position.z=1.367;
  const delay=side<0 ? 0 : .063;
  return b=>{
    const p=b-delay;
    const lift=ease(p,.392,.622);
    const connect=ease(p,.608,.788);
    const engage=ease(p,.781,.89);
    pipe.scale.y=.12+.88*ease(b,.13,.403);
    socket.position.y=.591+.782*lift;
    end.position.y=.604+.769*lift;
    post.scale.y=end.position.y-.274;
    tube.scale.z=.23+.77*connect;
    clamp.position.z=-.08-.1*engage;
  };
}

function controlHall(root,m) {
  const base=joint(root,'ControlPlinth');
  deck(base,m.navy,'Apron',0,1.156,3.113,1.626,0,.321,.202,0,.049);
  deck(base,m.team,'ApronStripe',0,1.156,3.054,1.568,.292,.383,.186,.043);
  const walls=joint(root,'SwitchHouse');
  deck(walls,m.ivory,'WallPanels',0,1.143,2.973,1.521,.35,1.009,.176,.126,.067);
  deck(walls,m.ivory,'RearBridge',0,-.651,.691,2.498,.102,1.322,.123,0,.097);
  deck(walls,m.navy,'BridgeInspectionPlate',0,-.456,.426,1.089,1.313,1.35,.067);
  for (let k=0;k<5;k++) block(walls,m.steel,'BridgeSlat'+k,0,1.356,-.806+.175*k,.362,.035,.079);
  const upper=joint(root,'EntryHousing');
  part(upper,m.ivory,pressed(doorShape(.724,.266,1.393,.244),.673,2.029,.062),'Portal');
  deck(upper,m.ivory,'Battery',0,.833,1.002,.78,1.201,1.476,.108,0,.071);
  deck(upper,m.navy,'BatteryCover',0,.833,.611,.398,1.472,1.492,.033);
  part(upper,m.dark,pressed(doorShape(.548,.191,1.211,.19),1.966,2.054,.019),'Threshold');
  const jamb=arch(doorShape(.513,.21,1.17,.171),doorShape(.359,.21,1.014,.123));
  part(upper,m.navy,pressed(jamb,2.042,2.166,.015),'Jamb');
  const lining=arch(doorShape(.368,.223,1.026,.134),doorShape(.312,.223,.96,.087));
  part(upper,m.dark,pressed(lining,2.046,2.134,.009),'DoorReveal');
  part(upper,m.glass,pressed(doorShape(.325,.25,.973,.087),2.053,2.068),'DoorGlass');
  block(upper,m.navy,'Transom',0,.733,2.073,.639,.044,.032);
  block(upper,m.amber,'Latch',-.25,.481,2.077,.033,.238,.028);
  const shutter=joint(upper,'SecurityShutter',0,.975,2.129);
  block(shutter,m.navy,'Shield',0,-.356,0,.634,.713,.038);
  block(shutter,m.steel,'Grip',0,-.607,.02,.347,.036,.019);

  const ramp=joint(root,'StepPivot',0,.255,2.026);
  const step=part(ramp,m.navy,pressed([[-.021,-.25],[.35,-.25],[.35,-.185],[.123,.011],[-.021,.011]],-.329,.329,.004),'Landing');
  step.rotation.y=-Math.PI/2;
  for (const s of [-1,1]) {
    const rail=part(ramp,m.ivory,pressed([[0,-.249],[.37,-.249],[.37,-.166],[.145,.058],[0,.058]],-.093,.093,.006),'StepRail');
    rail.rotation.y=-Math.PI/2;
    rail.position.x=s*.418;
    const lamp=joint(walls,s<0?'LeftEntryLamp':'RightEntryLamp',s*.881,0,1.93);
    deck(lamp,m.navy,'LampBase',0,0,.386,.23,.043,.317,.029,0,.027);
    block(lamp,m.navy,'LampFrame',0,.537,.012,.244,.5,.133).rotation.x=-.164;
    block(lamp,m.gold,'Bezel',0,.538,.083,.141,.379,.042).rotation.x=-.164;
    block(lamp,m.light,'Beacon',0,.539,.108,.074,.308,.022).rotation.x=-.164;
  }
  // The rear service bulkhead bridges the two castings.
  deck(walls,m.navy,'Spine',0,-1.632,1.003,1.063,.003,.327,.173,0,.046);
  deck(walls,m.ivory,'RearCabinet',0,-1.632,.92,.944,.31,.936,.114,.033,.063);
  block(walls,m.dark,'IntakeBack',0,.627,-2.084,.517,.404,.071);
  for (let k=0;k<3;k++) block(walls,m.steel,'CoolingSlat'+k,0,.501+.125*k,-2.126,.469,.052,.042);

  return b=>{
    base.scale.y=.4+.6*ease(b,0,.18);
    walls.scale.y=.104+.896*ease(b,.115,.385);
    walls.position.z=-.126*(1-ease(b,.115,.385));
    upper.scale.y=.088+.912*ease(b,.261,.502);
    upper.position.z=-.393*(1-ease(b,.24,.466));
    const release=ease(b,.289,.514);
    ramp.position.y=.258*(.17+.83*release);
    ramp.position.z=1.56+.466*release;
    ramp.scale.y=.17+.83*release;
    ramp.scale.z=.16+.84*release;
    ramp.rotation.x=-1.407*(1-ease(b,.503,.681));
    shutter.scale.y=1-.985*ease(b,.817,.968);
    shutter.position.z=2.129-.115*ease(b,.945,.997);
  };
}

export default function create(m) {
  const root = new T.Group();
  root.name = 'Power';
  const hall = controlHall(root,m);
  const banks = [-1,1].map(side=>({
    tower:coolingTower(root,m,side),
    vent:intake(root,m,side),
    pipe:supplyPipe(root,m,side)
  }));
  function update(t,build=1,motion=1) {
    const b = T.MathUtils.clamp(build,0,1);
    hall(b);
    for (const bank of banks) {
      bank.tower(t,b,motion);
      bank.vent(b);
      bank.pipe(b);
    }
  }
  update(0,1,1);
  return {root,update};
}
