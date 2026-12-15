import * as T from 'three';
import { box, cylinder, group } from '../kit.js';

const { PI, sin, cos, sqrt, max } = Math;
const TAU = PI*2;
const V = T.Vector3;
const down = new V(0,-1,0);
const axle = new V(1,0,0);
const both = [-1,1];

function mesh(parent, material, geometry, name) {
  const part = new T.Mesh(geometry,material);
  part.name = name;
  part.castShadow = part.receiveShadow = true;
  parent.add(part);
  return part;
}

function faces(parent, material, name, coordinates) {
  const geo = new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(coordinates.flat(),3));
  geo.computeVertexNormals();
  return mesh(parent,material,geo,name);
}

// Y, half width, front edge, rear edge, clipped corner in X and Z.
function hull(parent, material, name, rings) {
  const layers=rings.map(([y,w,f,b,c,d=c])=>[
    [-w+c,y,f],[w-c,y,f],[w,y,f-d],[w,y,b+d],
    [w-c,y,b],[-w+c,y,b],[-w,y,b+d],[-w,y,f-d]
  ]);
  const points=[];
  for(let i=0;i<8;i++) {
    const j=(i+1)%8;
    for(let k=1;k<layers.length;k++) {
      const a=layers[k-1], b=layers[k];
      points.push(a[i],a[j],b[i],b[i],a[j],b[j]);
    }
    if(i && j) {
      const a=layers[0], b=layers.at(-1);
      points.push(a[0],a[j],a[i],b[0],b[i],b[j]);
    }
  }
  return faces(parent,material,name,points);
}

function plate(parent, mat, name, points, depth, bevel=.008) {
  const shape=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)));
  const geo=new T.ExtrudeGeometry(shape,{
    depth,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,bevelSegments:1
  });
  geo.translate(0,0,-depth/2);
  return mesh(parent,mat,geo,name);
}

function disc(parent, mat, x,y,z,r,d,name='') {
  const part=cylinder(parent,mat,r,r,d,x,y,z,14,name);
  part.rotation.x=PI/2;
  return part;
}

function cab(chassis,m) {
  const cabin=group(chassis,'Walker_Cab',0,0,.817);
  hull(cabin,m.dark,'Tub',[
    [.139,.388,.411,-.551,.128],[.225,.513,.493,-.6,.139],[.609,.512,.508,-.554,.142]
  ]);
  hull(cabin,m.ivory,'Fascia',[
    [.252,.414,.482,-.433,.154],[.331,.516,.561,-.498,.173],
    [.556,.536,.582,-.482,.17],[.601,.484,.547,-.444,.14]
  ]);
  box(cabin,m.dark,.355,.165,.039,0,.444,.58,.015,'BumperRecess').rotation.x=.09;
  box(cabin,m.glass,.289,.11,.024,0,.446,.604,.008,'LightBar').rotation.x=.09;
  // The windshield and its seals share the same slope as the overhanging hood.
  hull(cabin,m.navy,'Cockpit',[
    [.593,.488,.556,-.446,.148],[.644,.493,.557,-.47,.152],
    [1.016,.475,.411,-.447,.141],[1.059,.451,.406,-.444,.126]
  ]);
  hull(cabin,m.glass,'CabGlass',[
    [.64,.502,.563,-.182,.165],[1.015,.484,.42,-.166,.154]
  ]);
  faces(cabin,m.oreLight,'ReflectedSky',[
    [-.243,.655,.559],[-.117,.655,.559],[.137,.999,.429],
    [.137,.999,.429],[-.117,.655,.559],[.263,.999,.429]
  ]);
  hull(cabin,m.team,'Visor',[
    [.992,.479,.479,-.32,.101],[1.024,.53,.519,-.37,.105],
    [1.087,.524,.503,-.369,.105],[1.191,.46,.277,-.302,.073]
  ]);
  for(const s of both) {
    const x=s*.086;
    faces(cabin,m.white,'VisorBars',[
      [x-.053,1.102,.476],[x+.053,1.102,.476],[x-.053,1.187,.292],
      [x-.053,1.187,.292],[x+.053,1.102,.476],[x+.053,1.187,.292]
    ]);
    const pillar=box(cabin,m.navy,.042,.411,.047,s*.331,.827,.494,.005);
    pillar.rotation.x=-.36;
    pillar.rotation.z=s*.023;
    box(cabin,m.navy,.111,.486,.199,s*.461,.827,-.254,.018,'BPillar');
    box(cabin,m.ivory,.189,.435,.347,s*.454,.77,-.456,.031,'CabSide');
    box(cabin,m.navy,.093,.308,.249,s*.551,.798,-.395,.017);
    for(const y of [.736,.861]) {
      box(cabin,m.glass,.024,.097,.156,s*.601,y,-.395,.008);
    }
    const guard=plate(cabin,m.ivory,'WheelArch',[
      [-.185,.336],[-.152,.488],[.022,.665],[.245,.665],[.31,.552],
      [.31,.483],[.064,.483],[-.018,.336]
    ],.122,.014);
    guard.rotation.y=-PI/2;
    guard.position.set(s*.545,0,.119);
    const lamp=group(cabin,'CabLight',s*.302,1.286,.133);
    box(lamp,m.navy,.249,.204,.243,0,0,0,.029);
    box(lamp,m.amber,.199,.151,.028,0,.004,.123,.014);
    box(lamp,m.glass,.158,.109,.019,0,.004,.146,.01);
  }
  box(cabin,m.ivory,1.044,.228,.423,0,.992,-.409,.047);
  box(cabin,m.sand,.728,.079,.19,0,1.116,-.373,.015);
  const aerial=group(cabin,'Walker_Antenna',.275,1.128,-.374);
  cylinder(aerial,m.navy,.076,.092,.139,0,.066,0,10);
  cylinder(aerial,m.rubber,.037,.051,.422,0,.318,0,10);
  cylinder(aerial,m.gold,.045,.045,.153,0,.586,0,10);
  return aerial;
}

function freight(chassis,m) {
  const cargo=group(chassis,'Freight',0,0,-.657);
  hull(cargo,m.team,'Pallet',[
    [.177,.571,.777,-.775,.073],[.199,.619,.833,-.827,.094],
    [.366,.619,.833,-.827,.094],[.398,.579,.798,-.792,.083]
  ]);
  // A recessed crate with continuous upper and lower rails and raised X braces.
  hull(cargo,m.sand,'Crate',[
    [.389,.475,.716,-.716,.074],[.487,.535,.774,-.774,.091],
    [1.454,.535,.774,-.774,.091],[1.507,.477,.718,-.718,.069]
  ]);
  for(const y of [.478,1.447]) {
    hull(cargo,m.ivory,'CrateRim',[
      [y-.085,.496,.746,-.746,.081],[y-.033,.569,.801,-.801,.102],
      [y+.033,.569,.801,-.801,.102],[y+.085,.496,.746,-.746,.081]
    ]);
  }
  for(const s of both) {
    for(const a of both) {
      box(cargo,m.ivory,.148,.933,.148,s*.476,.969,a*.707,.023);
      const brace=box(cargo,m.ivory,.037,.064,1.507,s*(.543+.003*a),.925,0,.006);
      brace.rotation.x=a*.567;
      const endBrace=box(cargo,m.ivory,1.168,.083,.035,0,.959,s*(.781+.003*a),.009);
      endBrace.rotation.z=a*.773;
    }
    box(cargo,m.ivory,.059,.08,1.406,s*.53,1.178,0,.013);
    box(cargo,m.ivory,.081,.052,1.414,s*.39,1.533,0,.009);
    const strap=plate(cargo,m.navy,'TieDown',[
      [-.593,.356],[-.593,1.467],[-.498,1.571],[.498,1.571],[.593,1.467],[.593,.356],
      [.556,.356],[.556,1.439],[.467,1.518],[-.467,1.518],[-.556,1.439],[-.556,.356]
    ],.157,.009);
    strap.position.z=s*.382;
    for(const a of both) {
      box(cargo,m.gold,.067,.241,.19,a*.612,1.147,s*.382,.014,'Latch');
    }
  }
  // Rear lift lights face the opposite direction to the cabin.
  for(const x of [-.438,.438]) {
    box(cargo,m.navy,.208,.119,.04,x,.283,-.828,.009);
    box(cargo,m.glass,.146,.071,.018,x,.283,-.855,.006);
  }
}

function lifter(chassis,m,s) {
  const hinge=group(chassis,s>0?'Clamp_L':'Clamp_R',s*.576,.265,1.091);
  const collar=cylinder(hinge,m.rubber,.151,.151,.228,0,0,0,14);
  collar.rotation.z=PI/2;
  const axleCap=cylinder(hinge,m.navy,.096,.096,.047,s*.129,0,0,12);
  axleCap.rotation.z=PI/2;
  box(hinge,m.navy,.17,.136,.366,0,-.019,.227,.029,'ClampBoom');
  const carriage=group(hinge,s>0?'Slide_L':'Slide_R',0,-.019,.384);
  box(carriage,m.rubber,.133,.105,.27,0,0,.034,.015);
  box(carriage,m.gold,.206,.293,.161,0,-.003,.169,.021,'Housing');
  box(carriage,m.navy,.177,.264,.069,0,.001,.243,.017);
  const claw=group(carriage,s>0?'Claw_L':'Claw_R',0,.058,.268);
  const hook=plate(claw,m.gold,'Hook',[
    [-.024,.05],[.191,.05],[.321,-.068],[.343,-.236],[.229,-.341],[.161,-.304],
    [.243,-.199],[.231,-.104],[.154,-.047],[-.024,-.047]
  ],.119,.009);
  hook.rotation.y=-PI/2;
  const jaw=group(carriage,s>0?'Jaw_L':'Jaw_R',0,-.075,.181);
  const finger=plate(jaw,m.gold,'Gripper',[
    [-.071,.018],[.028,.032],[.149,-.119],[.133,-.193],[.053,-.193],[-.061,-.073]
  ],.115,.008);
  finger.rotation.y=-PI/2;
  return function pose(phase,work,motion) {
    const sway=sin(phase+s*.29);
    hinge.rotation.x=.166+.067*sway*motion-.262*work;
    carriage.position.z=.38+.069*work+.012*motion*sway;
    claw.rotation.x=-.203+.478*work;
    jaw.rotation.x=.052-.297*work;
  };
}

function leg(root,body,m,s,f,offset) {
  const id=(f>0?'Front':'Rear')+(s>0?'L':'R');
  const foot=group(root,'Walker_Foot_'+id);
  hull(foot,m.navy,'Shoe',[
    [0,.329,.338,-.338,.131],[.026,.349,.355,-.355,.143],
    [.211,.302,.308,-.308,.122],[.264,.233,.241,-.241,.096]
  ]);
  cylinder(foot,m.rubber,.157,.18,.127,0,.3,0,10,'Ankle');
  const upper=group(root,'Walker_Hip_'+id);
  box(upper,m.dark,.545,.248,.31,0,0,0,.039,'CrossMember');
  box(upper,m.navy,.247,.29,.362,-.133*s,0,0,.038,'HipSocket');
  box(upper,m.navy,.384,.17,.344,.058*s,0,0,.019,'Link');
  const lower=group(root,'Walker_Strut_'+id);
  // A slanted, faceted sleeve surrounds the articulated lower link.
  hull(lower,m.ivory,'Greave',[
    [-.761,.132,.166,-.166,.041],[-.694,.173,.222,-.222,.057],
    [-.477,.204,.284,-.284,.065],[.039,.202,.292,-.292,.067],[.154,.131,.204,-.204,.043]
  ]);
  box(lower,m.navy,.162,.076,.272,0,.16,0,.014,'KneeCap');
  box(lower,m.rubber,.055,.579,.136,-s*.182,-.365,0,.016,'Cylinder');
  const panel=plate(lower,m.team,'SideArmor',[
    [-.196,.014],[.196,.014],[.23,-.031],[.23,-.447],[.162,-.559],[-.162,-.559],[-.23,-.447],[-.23,-.031]
  ],.047,.011);
  panel.rotation.y=PI/2*s;
  panel.position.x=.2*s;
  for(const side of both) {
    const x=side*.062;
    const slash=plate(lower,m.white,'SideBars',[
      [x-.091,-.383],[x-.012,-.383],[x+.091,-.151],[x+.012,-.151]
    ],.003,0);
    slash.rotation.y=PI/2*s;
    slash.position.x=.236*s;
  }
  disc(lower,m.navy,0,-.099,.307,.17,.11,'Pivot');
  disc(lower,m.gold,0,-.099,.372,.098,.05,'Hub');
  disc(lower,m.rubber,0,-.099,-.267,.121,.061);
  // Ground contact uses a constant backward velocity. A short Hermite return
  // stroke and a zero-slope foot lift preserve velocity across footfalls.
  const anchor=new V(), ankle=new V(), mid=new V(), axis=new V(), pole=new V(), link=new V();
  const a=.513,b=.805;
  return function pose(progress,motion) {
    const u=(progress+offset)%1;
    const stance=.768, sweep=1-stance, v=max(0,(u-stance)/sweep);
    const travel=u<stance?1-2*u/stance:
      -1+2*v*v*(3-2*v)-2*sweep/stance*v*(1-v)*(1-2*v);
    const lift=sin(v*PI)**2*motion;
    foot.position.set(s*(1.149+.018*lift),.184*lift,f*.915+.202*travel*motion);
    foot.rotation.y=s*f*(.049+.051*lift);
    anchor.set(s*.466,-.028,f*.788).applyQuaternion(body.quaternion).add(body.position);
    ankle.copy(foot.position); ankle.y+=.301;
    axis.subVectors(ankle,anchor);
    const distance=axis.length();
    axis.multiplyScalar(1/distance);
    const along=(a*a-b*b+distance*distance)/(2*distance);
    pole.set(s*.77,1,f*.316);
    pole.addScaledVector(axis,-pole.dot(axis)).normalize();
    mid.copy(anchor).addScaledVector(axis,along).addScaledVector(pole,sqrt(max(0,a*a-along*along)));
    upper.position.copy(anchor).lerp(mid,.5);
    link.subVectors(mid,anchor);
    upper.quaternion.setFromUnitVectors(axle,link.multiplyScalar(s).normalize());
    lower.position.copy(mid);
    lower.quaternion.setFromUnitVectors(down,link.subVectors(ankle,mid).normalize());
  };
}

export default function create(m) {
  const root=new T.Group();
  root.name='CargoWalker';
  const body=group(root,'Walker_Chassis');
  hull(body,m.rubber,'Belly',[
    [-.219,.315,1.084,-1.249,.136],[-.117,.489,1.221,-1.321,.127],
    [.111,.516,1.223,-1.334,.109],[.19,.471,1.127,-1.276,.107]
  ]);
  for(const s of both) {
    box(body,m.navy,.152,.223,.656,s*.467,-.01,-.076,.037,'Engine');
    box(body,m.ivory,.154,.224,.372,s*.52,.275,.422,.027,'Fender');
  }
  const antenna=cab(body,m);
  freight(body,m);
  const clamps=both.map(s=>lifter(body,m,s));
  const legs=[
    leg(root,body,m,1,1,0), leg(root,body,m,-1,-1,.25),
    leg(root,body,m,-1,1,.5), leg(root,body,m,1,-1,.75)
  ];
  function update(t,build=1,motion=1) {
    const u=t/6, gait=3*u, phase=TAU*gait;
    // Shift the payload opposite the rising foot. A duty factor above 3/4
    // leaves at least three feet in stance through the whole walking cycle.
    const sway=-cos(phase+.10)*motion;
    const load=sin(TAU*u*2)*.5+.5;
    const work=load**3*motion;
    body.position.set(.039*sway,1.057+.008*sin(TAU*u*2)+.021*motion*sin(4*phase),.037*motion*sin(phase*2+.18));
    body.rotation.set(.014*motion*cos(phase*2)+.013*work,.026*sway,-.036*sway);
    antenna.rotation.x=-.075-.057*motion*sin(phase*2-.5);
    antenna.rotation.z=.043*sway;
    for(const move of legs) move(gait,motion);
    for(const move of clamps) move(phase,work,motion);
  }
  update(0,1,1);
  return {root,update};
}
