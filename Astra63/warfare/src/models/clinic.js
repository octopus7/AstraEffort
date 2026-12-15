import * as T from 'three';
import { group, box, cylinder } from '../kit.js';

// The footprint stays octagonal all the way from the foot to the eaves.
// Use real faceted shoulders so the wraparound glazing and the corner
// trims meet the wall at exactly the same angle.
function deck(parent, material, name, w, d, y, h, cut, top=0, bottom=0, x=0, z=0) {
  function section(height, inset) {
    const a=w/2-inset, b=d/2-inset, c=cut-inset*(2-Math.SQRT2);
    return [[-a+c,b],[a-c,b],[a,b-c],[a,-b+c],[a-c,-b],[-a+c,-b],[-a,-b+c],[-a,b-c]]
      .map(([u,v])=>[u,height,v]);
  }
  const rings = [section(y,bottom)];
  if (bottom) rings.push(section(y+bottom,0));
  if (top) rings.push(section(y+h-top,0));
  rings.push(section(y+h,top));
  const vertices = [];
  for (let i=1;i<rings.length;i++) {
    const low=rings[i-1], high=rings[i];
    for (let a=0;a<8;a++) {
      const b=(a+1)%8;
      vertices.push(...low[a],...low[b],...high[b], ...low[a],...high[b],...high[a]);
    }
  }
  const low=rings[0], high=rings.at(-1);
  for (let a=1;a<7;a++) {
    vertices.push(...low[0],...low[a+1],...low[a],...high[0],...high[a],...high[a+1]);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.computeVertexNormals();
  const part = new T.Mesh(geo,material);
  part.name=name;
  part.castShadow=part.receiveShadow=true;
  part.position.set(x,0,z);
  parent.add(part);
  return part;
}

// Planar shapes are drawn in local XY, facing the front (+Z).
function panel(parent, material, name, points, z, depth, bevel=0) {
  const shape = new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)));
  const geo = new T.ExtrudeGeometry(shape,{
    depth:depth-2*bevel, bevelEnabled:bevel>0, bevelSize:bevel, bevelThickness:bevel,
    bevelSegments:1, steps:1, curveSegments:1
  });
  geo.translate(0,0,z+bevel);
  const mesh = new T.Mesh(geo,material);
  mesh.name=name;
  mesh.castShadow=mesh.receiveShadow=true;
  parent.add(mesh);
  return mesh;
}

function cross(r,t) {
  return [[-r,-t],[-t,-t],[-t,-r],[t,-r],[t,-t],[r,-t],[r,t],[t,t],[t,r],[-t,r],[-t,t],[-r,t]];
}

function crest(r,c) {
  return [[-r+c,-r],[r-c,-r],[r,-r+c],[r,r-c],[r-c,r],[-r+c,r],[-r,r-c],[-r,-r+c]];
}

function arch(w,h,cut,inner,clear,innerCut) {
  return [[-w,0],[-inner,0],[-inner,clear-innerCut],[innerCut-inner,clear],
    [inner-innerCut,clear],[inner,clear-innerCut],[inner,0],[w,0],[w,h-cut],
    [w-cut,h],[cut-w,h],[-w,h-cut]];
}

export default function create(m) {
  const root=new T.Group();
  root.name='Clinic';
  const mid=-.471;
  const base=group(root,'MedicalFoot',0,0,mid);
  deck(base,m.navy,'Foot',5.5,3.781,0,.507,.508,.114);
  deck(base,m.dark,'Bay',4.857,3.16,.495,.042,.353,.011);
  for (const s of [-1,1]) {
    box(base,m.steel,.061,.032,2.801,.135*s,.539,0,.01);
    box(base,m.gold,1.013,.026,.118,1.518*s,.539,-1.158,.008);
  }
  const landing=group(root,'EmergencyEntry');
  deck(landing,m.navy,'Landing',2.926,1.06,0,.463,.142,.095,0,0,1.651);
  const lower=group(root,'WardLift',0,0,mid);
  deck(lower,m.ivory,'Ward',5.152,3.49,0,1.436,.431,.075);

  function windowRow(parent,name,x,y,z,yaw,w,h,count) {
    const frame=group(parent,name,x,y,z);
    frame.rotation.y=yaw;
    box(frame,m.dark,w,h,.057,0,0,0,.024);
    const pitch=(w-.087)/count;
    for (let i=0;i<count;i++) {
      box(frame,m.glass,pitch-.06,h-.126,.048,(i-(count-1)/2)*pitch,0,.026,.012);
    }
  }

  const belt=group(root,'StoreyJoint',0,0,mid);
  deck(belt,m.ivory,'Belt',5.373,3.667,0,.41,.465,.124,.034);
  for(const s of [-1,1]) {
    const side=s<0?'West':'East';
    windowRow(lower,side+'EntryLamp',1.76*s,.628,1.748,0,.382,.705,1);
    windowRow(lower,side+'Ward',2.58*s,.696,0,s*Math.PI/2,2.225,.751,3);
    windowRow(lower,side+'Rear',1.485*s,.69,-1.748,Math.PI,1.15,.727,2);
    for(const f of [-1,1]) {
      box(belt,m.navy,.5,.163,.067,2.462*s,.157,1.609*f,.022,
        side+(f>0?'Front':'Back')+'Clip').rotation.y=Math.atan2(s,f);
    }
  }
  // A recessed service entrance on the back keeps the rear view readable.
  const service=group(lower,'ServiceHatch',0,.024,-1.759);
  service.rotation.y=Math.PI;
  panel(service,m.navy,'ServiceArch',arch(.727,1.249,.246,.521,1.026,.165),-.048,.135,.022);
  box(service,m.teamDark,1.1,1.092,.068,0,.537,.014,.032);
  for (let i=0;i<3;i++) box(service,m.navy,.774,.043,.025,0,.354+.121*i,.053,.009);
  box(service,m.glass,.646,.083,.04,0,1.145,.095,.015);

  const observatory=group(root,'UpperWard',0,0,mid);
  deck(observatory,m.navy,'GlazingFrame',4.883,3.248,0,.852,.381,.035,.03);
  // Each band of panes is a separate strip of golden glass and mullions.
  function band(name,x,z,yaw,w,count) {
    const row=group(observatory,name,x,.422,z);
    row.rotation.y=yaw;
    const pitch=w/count;
    for(let i=0;i<count;i++) {
      const center=(i-(count-1)/2)*pitch;
      const edge=(pitch-.112)/2;
      box(row,m.glass,pitch-.066,.636,.057,center,0,0,.021);
      // Two-tone glass facets remain visible on flat or unlit exports.
      panel(row,m.gold,'Reflection',[[center-edge,-.16],[center+edge,.264],
        [center+edge,.297],[center-edge,.297]],.026,.006);
    }
  }
  for(const s of [-1,1]) {
    const side=s<0?'Left':'Right';
    band(side+'Front',s*1.303,1.633,0,1.484,3);
    band(side+'Side',s*2.45,0,s*Math.PI/2,2.497,3);
    for(const f of [-1,1]) band(side+(f>0?'Front':'Rear')+'Corner',s*2.257,f*1.44,
      Math.atan2(s,f),.533,1);
  }
  band('RearWindows',0,-1.633,Math.PI,4.092,7);

  const roof=group(root,'EavesLift',0,0,mid);
  deck(roof,m.team,'Eaves',5.223,3.556,0,.65,.512,.174,.041);
  // The two identification bars follow both planes across the eave fold.
  for (const dx of [.902,1.223]) {
    panel(roof,m.white,'LowerBar',[[dx,.128],[dx+.205,.128],[dx+.415,.477],[dx+.21,.477]],
      1.775,.013);
    const fold=group(roof,'BarFold'+Math.round(dx*100),0,.477,1.778);
    fold.rotation.x=-Math.PI/4;
    panel(fold,m.white,'UpperBar',[[dx+.21,0],[dx+.415,0],[dx+.467,.13],[dx+.262,.13]],-.003,.013);
  }
  const antennas=[],louvers=[],caps=[];
  for(const s of [-1,1]) {
    const side=s<0?'Left':'Right';
    // Corner rail with a mitred end, inset on the blue team roof.
    const rail=group(roof,side+'Rail');
    const edge=[[1.811,-1.586],[2.058,-1.586],[2.427,-1.218],[2.427,1.151],
      [2.183,1.151],[2.183,-1.08],[1.811,-1.46]].map(([u,v])=>[s*u,v]);
    panel(rail,m.ivory,'Rail',edge,.618,.124,.016).rotation.x=-Math.PI/2;
    const cap=group(roof,side+'RoofWing',1.501*s,0,0);
    deck(cap,m.team,'Casing',1.593,2.996,.633,.175,.333,.046);
    caps.push(cap);
    const pedestal=group(roof,side+'MastBase',2.023*s,.654,-.809);
    deck(pedestal,m.ivory,'MastAnchor',.756,.823,0,.34,.109,.058);
    cylinder(pedestal,m.navy,.154,.171,.282,0,.453,0,12,'Socket');
    const hinge=group(pedestal,side+'MastPivot',0,.541);
    const mast=group(hinge,side+'Extension');
    cylinder(mast,m.navy,.074,.093,.728,0,.364,0,12,'Whip');
    const tip=cylinder(hinge,m.gold,.089,.096,.251,0,.831,0,12,side+'Beacon');
    antennas.push({hinge,mast,tip});
    const filter=group(roof,side+'FanHousing',1.265*s,.781,-.993);
    deck(filter,m.ivory,'Hood',.591,1.016,0,.313,.065,.045);
    box(filter,m.navy,.352,.037,.649,0,.326,0,.015,'Filter');
    for (let i=0;i<2;i++) {
      const slots=group(filter,side+'Louver'+i,0,.345,.126-i*.267);
      box(slots,m.dark,.265,.041,.124,0,.007,0,.012,'Blade');
      louvers.push(slots);
    }
  }
  const crown=group(roof,'MedicPlate');
  deck(crown,m.team,'RoofPanel',1.871,3.255,.623,.237,.088,.039);
  const emblem=panel(crown,m.white,'RoofCross',cross(.652,.184),.852,.034,.005);
  emblem.rotation.x=-Math.PI/2;

  // Portal and steps deploy along the local Z axis on separate slides.
  const portal=group(root,'Reception');
  panel(portal,m.ivory,'GateShell',arch(1.247,1.753,.318,.833,1.429,.27),1.12,.664,.045);
  panel(portal,m.navy,'GateCollar',arch(.941,1.605,.326,.635,1.273,.228),1.447,.532,.035);
  panel(portal,m.dark,'DoorTrim',arch(.676,1.306,.258,.455,.934,.04),1.358,.498,.012);
  panel(portal,m.glass,'Transom',[[-.439,.992],[.439,.992],[.301,1.193],[-.313,1.193]],
    1.833,.074,.021);
  box(portal,m.dark,1.141,1.073,.146,0,.479,1.391,.012,'EntryHall');
  box(portal,m.ivory,1.23,.048,.703,0,.044,1.808,.015,'Sill');
  const doors=[];
  const steps=group(root,'EntranceSteps');
  const curb=[[1.869,.012],[2.549,.012],[2.549,.14],[2.238,.474],[1.869,.514]];
  for(const s of [-1,1]) {
    const side=s<0?'Left':'Right';
    const leaf=group(portal,side+'SlidingPanel',s*.236,0,1.586);
    box(leaf,m.amber,.478,.938,.063,0,.498,0,.014);
    box(leaf,m.glass,.455,.892,.054,0,.51,.039,.012);
    doors.push(leaf);
    const lamp=group(portal,side+'PathLight',1.118*s,.256,1.949);
    lamp.rotation.x=-.236;
    box(lamp,m.navy,.341,.594,.354,0,0,0,.054,'Housing');
    box(lamp,m.glass,.198,.396,.062,0,0,.172,.021,'Lamp');
    const cheek=panel(steps,m.ivory,side+'Curb',curb,-.126,.252,.012);
    cheek.rotation.y=-Math.PI/2;
    cheek.position.x=.739*s;
  }
  for(let i=0;i<2;i++) {
    const h=.146*(i+1);
    box(steps,m.navy,1.303,h,.235,0,h/2,2.412-i*.213,.018,'Stair'+i);
  }

  // An articulated sign tilts up from a horizontal position over the entry.
  const pedestal=group(root,'SignElevator');
  box(pedestal,m.sand,.946,.869,.627,0,.41,1.33,.054,'Spine');
  for(const s of [-1,1]) box(pedestal,m.ivory,.241,.777,.759,s*.388,.383,1.428,.025,'Upright');
  const signJoint=group(root,'SignHinge');
  const sign=group(signJoint,'CrossBox',0,.529,0);
  panel(sign,m.ivory,'BeaconFrame',crest(.541,.218),-.359,.628,.039);
  panel(sign,m.navy,'Backing',crest(.405,.148),.246,.056,.01);
  panel(sign,m.amber,'GoldBorder',cross(.352,.139),.29,.042,.008);
  const pulse=panel(sign,m.glass,'MedicalMark',cross(.315,.105),.314,.047,.008);

  function update(t,build=1,motion=1) {
    const step=(a,b)=>T.MathUtils.smootherstep(build,a,b);
    const phase=t*Math.PI/3;
    const expand=step(0,.191);
    base.scale.set(.706+.294*expand,.396+.604*expand,.758+.242*expand);
    landing.scale.y=base.scale.y;
    landing.position.z=-1.172*(1-step(.088,.329));
    const lowerLift=step(.137,.437);
    lower.position.y=(.315+.144*lowerLift)*base.scale.y;
    const nest=.88+.12*step(.136,.299);
    lower.scale.set(base.scale.x*nest,.003+.997*lowerLift,base.scale.z*nest);
    belt.position.y=lower.position.y+1.344*lower.scale.y;
    belt.scale.set(lower.scale.x,.004+.996*step(.174,.391),lower.scale.z);
    // The entire glazed upper storey rides on an elevator. Its full-height
    // windows remain retracted inside the wider ward until the eaves lift.
    const extendWard=step(.417,.659);
    const pocket=step(.191,.398);
    const beltTop=belt.position.y+.382*belt.scale.y;
    observatory.position.y=beltTop-.858*pocket*(1-extendWard);
    observatory.scale.set(lower.scale.x,.003+.997*pocket,lower.scale.z);
    roof.position.y=beltTop+.774*extendWard;
    roof.scale.set(lower.scale.x,.002+.998*step(.292,.524),lower.scale.z);
    for(let i=0;i<2;i++) {
      const lift=step(.773+i*.031,.945+i*.031);
      const {hinge,mast,tip}=antennas[i];
      hinge.rotation.x=(Math.PI/2)*(1-lift);
      mast.scale.y=.235+.765*step(.824+i*.031,.968+i*.031);
      tip.position.y=.103+.728*mast.scale.y;
      caps[i].position.x=(i?1:-1)*(.819+.682*step(.332,.608));
    }
    crown.position.z=-.57*(1-step(.414,.67));
    crown.scale.z=.54+.46*step(.414,.67);
    louvers.forEach((joint,i)=>{
      joint.rotation.x=-(.21+.196*Math.sin(phase*4+i*.65))*motion;
    });
    portal.scale.y=.003+.997*step(.296,.56);
    portal.position.y=.448*base.scale.y;
    portal.position.z=-1.367*(1-step(.252,.533));
    const open=motion*step(.858,1)*T.MathUtils.smootherstep(-Math.cos(phase),.16,.716);
    doors[1].position.x=.236+.462*open;
    doors[0].position.x=-doors[1].position.x;
    const extend=step(.418,.645);
    steps.position.z=-1.783*(1-extend);
    steps.position.y=.027*(1-extend);
    steps.scale.y=.005+.995*extend;
    pedestal.position.y=portal.position.y+1.705*portal.scale.y;
    pedestal.scale.y=.002+.998*step(.528,.738);
    pedestal.position.z=portal.position.z;
    // Slide the folded sign out through the front, then tilt it upright.
    const march=step(.572,.737);
    const unfold=step(.703,.884);
    signJoint.position.set(0,pedestal.position.y+.692*pedestal.scale.y,.086+1.448*march);
    signJoint.rotation.x=(Math.PI/2)*(1-unfold);
    signJoint.scale.setScalar(.004+.996*step(.3,.498));
    const beat=Math.pow(.5+.5*Math.cos(phase*3),9);
    const echo=Math.pow(.5+.5*Math.cos(phase*3-1),14);
    const glow=motion*(.094*beat+.044*echo);
    pulse.scale.set(1+glow,1+glow,1);
    pulse.position.z=.18*glow;
  }
  update(0,1,1);
  return {root,update};
}
