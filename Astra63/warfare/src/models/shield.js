import * as T from 'three';
import { box, cylinder, group, sphere } from '../kit.js';

const { cos, sin, PI, max, min, sqrt } = Math;
const TAU = PI*2;
const V = T.Vector3;
const down = new V(0,-1,0);
const both = [-1,1];

function mesh(parent,m,geo,name) {
  const part = new T.Mesh(geo,m);
  part.name = name;
  part.castShadow = part.receiveShadow = true;
  parent.add(part);
  return part;
}

function triangles(parent,m,name,vertices) {
  const geo = new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices.flat(),3));
  geo.computeVertexNormals();
  return mesh(parent,m,geo,name);
}

const oct = [[-.60,1],[.60,1],[1,.54],[1,-.54],[.6,-1],[-.6,-1],[-1,-.54],[-1,.54]];
const round = [[-.42,1],[.42,1],[.78,.8],[.95,.47],[1,0],[.93,-.45],[.7,-.82],[.36,-.96],
  [0,-1],[-.36,-.96],[-.7,-.82],[-.93,-.45],[-1,0],[-.95,.47],[-.78,.8]];

function loft(parent,m,name,sections,profile=oct) {
  const verts = [];
  const rings = sections.map(([y,hw,hd,cz=0])=>profile.map(([x,z])=>[x*hw,y,cz+z*hd]));
  for (let j=0; j<profile.length; j++) {
    const k = (j+1)%profile.length;
    for (let i=1;i<rings.length;i++) {
      const a=rings[i-1], b=rings[i];
      verts.push(a[j],a[k],b[j],b[j],a[k],b[k]);
    }
    if(j>0 && k>0) {
      const a = rings[0], b = rings.at(-1);
      verts.push(a[0],a[k],a[j],b[0],b[j],b[k]);
    }
  }
  return triangles(parent,m,name,verts);
}

function plate(parent,m,name,outline,z,depth,bevel=.006) {
  const shape = new T.Shape(outline.map(p=>new T.Vector2(...p)));
  const geo = new T.ExtrudeGeometry(shape,{
    depth,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,bevelSegments:1
  });
  geo.translate(0,0,z-depth/2);
  return mesh(parent,m,geo,name);
}

function inset(parent,m,name,x,y,z,w,h,d,clip=.022,bevel=.006) {
  const a=w/2, b=h/2, c=min(a*.85,b*.85,clip);
  const item=plate(parent,m,name,[
    [-a+c,-b],[a-c,-b],[a,-b+c],[a,b-c],[a-c,b],[-a+c,b],[-a,b-c],[-a,-b+c]
  ],z,d,bevel);
  item.position.set(x,y,0);
  return item;
}

function disk(parent,m,x,y,z,r,length) {
  const wheel=cylinder(parent,m,r,r,length,x,y,z,16);
  wheel.rotation.z=PI/2;
  return wheel;
}

function lamp(parent,m,name,x,y,z,w,h) {
  const housing=group(parent,name,x,y,z);
  inset(housing,m.navy,'Trim',0,0,0,w,h,.027,.016,.004);
  inset(housing,m.amber,'Gasket',0,0,.017,w-.023,h-.023,.009,.012,.002);
  inset(housing,m.glass,'Lens',0,0,.024,w-.037,h-.037,.008,.008,.001);
  return housing;
}

function makeHelmet(body,m) {
  const head=group(body,'Guard_Head',0,.581,.041);
  cylinder(head,m.dark,.169,.143,.091,0,.023,0,12);
  loft(head,m.teamDark,'Jaw',[
    [.009,.139,.151,.039],[.053,.19,.209,.043],[.112,.19,.197,.034]
  ],round);
  loft(head,m.dark,'GoggleSeal',[
    [.067,.174,.157,.056],[.143,.221,.189,.051],[.312,.237,.197,.039]
  ]);
  loft(head,m.glass,'GoldVisor',[
    [.088,.095,.074,.178],[.141,.184,.108,.178],[.293,.206,.113,.178]
  ]);
  triangles(head,m.oreLight,'VisorGlint',[
    [-.101,.145,.288],[-.051,.145,.288],[.046,.285,.293],
    [-.051,.145,.288],[.098,.285,.293],[.046,.285,.293]
  ]);
  box(head,m.navy,.127,.089,.067,0,.065,.244,.016,'Chin').rotation.x=-.27;
  loft(head,m.team,'Brow',[
    [.264,.22,.244,.043],[.275,.253,.27,.044],[.301,.254,.271,.044],[.323,.231,.256,.039]
  ],round);
  loft(head,m.team,'Crown',[
    [.293,.249,.264,.021],[.371,.24,.236,.021],[.444,.2,.185,.021],
    [.497,.151,.124,.021],[.537,.086,.067,.021],[.553,.057,.029,.021]
  ],round);
  for(const s of both) {
    const verts=[];
    const front=[[.328,.273],[.371,.257],[.444,.206],[.497,.145]];
    for(let i=1;i<front.length;i++) {
      const [y,z]=front[i-1], [v,w]=front[i];
      const x=.038*s-.026;
      const a=[x,y+.0015,z+.0015], b=[x+.052,y+.0015,z+.0015];
      const c=[x,v+.0015,w+.0015], d=[x+.052,v+.0015,w+.0015];
      verts.push(a,b,c,c,b,d);
    }
    triangles(head,m.white,'HelmetBars',verts);
    disk(head,m.rubber,s*.221,.194,.008,.112,.08);
    disk(head,m.navy,s*.266,.194,.008,.098,.039);
    disk(head,m.dark,s*.285,.194,.008,.062,.019);
    disk(head,m.gold,s*.295,.194,.008,.039,.014);
  }
  return head;
}

function makeSuit(body,m) {
  loft(body,m.teamDark,'HipArmor',[
    [-.123,.177,.143],[-.036,.264,.186],[.059,.257,.19]
  ]);
  loft(body,m.dark,'Gambeson',[
    [-.016,.261,.176],[.219,.296,.197],[.408,.354,.209],[.499,.275,.161]
  ]);
  loft(body,m.ivory,'Chest',[
    [.211,.216,.154,.053],[.278,.291,.196,.038],[.462,.325,.191,.026],
    [.532,.266,.16,.005],[.57,.209,.127,.001]
  ]);
  plate(body,m.ivory,'Breastplate',[
    [-.21,.463],[-.132,.503],[.132,.503],[.21,.463],[.191,.303],[.137,.262],
    [-.137,.262],[-.191,.303]
  ],.224,.047,.014);
  cylinder(body,m.navy,.21,.234,.079,0,.541,0,12);
  cylinder(body,m.dark,.186,.211,.05,0,.585,0,12);
  box(body,m.navy,.506,.468,.208,0,.34,-.196,.049,'Spine');
  box(body,m.ivory,.52,.263,.154,0,.456,-.251,.039,'Backplate');
  box(body,m.team,.391,.195,.057,0,.305,-.319,.028,'RearPanel');
  for(const s of both) {
    const strap=plate(body,m.ivory,'ShoulderYoke',[
      [-.274,.336],[-.248,.555],[-.134,.643],[.141,.651],[.245,.55],[.267,.355],
      [.195,.343],[.166,.516],[.113,.578],[-.097,.574],[-.188,.49],[-.198,.336]
    ],0,.06,.011);
    strap.position.x=.308*s;
    strap.rotation.y=-PI/2;
    box(body,m.gold,.046,.034,.128,.351*s,.594,-.015,.008);
    lamp(body,m,'ChestLamp',.184*s,.401,.253,.111,.102).rotation.y=s*.23;
    box(body,m.navy,.107,.18,.109,s*.272,.28,.08,.024);
  }
  for(let j=0;j<3;j++) box(body,m.dark,.268,.018,.018,0,.263+.041*j,-.353,.003);
  loft(body,m.rubber,'Belt',[
    [.006,.285,.21],[.121,.285,.21],[.144,.268,.19]
  ]);
  inset(body,m.sand,'Buckle',0,.066,.221,.153,.125,.06,.019,.007);
  lamp(body,m,'BuckleLamp',0,.066,.25,.102,.093);
  for(const s of both) {
    const pouch = group(body,'BeltKit',s*.231,.05,.147);
    pouch.rotation.y=s*.611;
    for(const x of [-.067,.067]) {
      box(pouch,m.navy,.122,.159,.095,x,.003,0,.018);
      box(pouch,m.rubber,.123,.067,.108,x,.045,.004,.011);
      box(pouch,m.navy,.029,.043,.017,x,.021,.06,.004);
    }
  }
}

// The stripe borders are embedded in the rising shoulder arch itself.
function makeShoulder(body,m,s) {
  const pad = group(body,s>0?'Guard_Shoulder_L':'Guard_Shoulder_R',s*.468,.465,0);
  loft(pad,m.dark,'FlexJoint',[[-.109,.166,.172],[.044,.19,.194],[.174,.148,.142]],round);
  loft(pad,m.ivory,'CuffPlate',[[-.079,.184,.206],[-.054,.208,.232],[.049,.203,.229]],round);
  const sections=[
    [.008,.222,.25,0],[.035,.23,.254,0],[.063,.225,.249,0],[.146,.204,.224,.159],
    [.224,.16,.176,.343],[.25,.123,.143,.343],[.274,.075,.074,.343]
  ];
  const angles=[-2.88,-2.56,-2.23,-1.92,-1.55,-1.2,-.85,-.54,-.25,.04,.32,.45,.735,1.085,1.4,1.72,2.05,2.42,2.79,PI];
  const rings=sections.map(([y,w,d,shift])=>angles.map((a,i)=>{
    const th=a+shift*max(0,1-max(9-i,i-12,0)*.24);
    const arch=max(0,sin(th))**5*max(0,.084-y)*.71;
    return [s*w*sin(th),y+arch,d*cos(th)];
  }));
  const blue=[],white=[],trim=[];
  function face(bucket,a,b,c) {
    if(s>0) bucket.push(a,b,c);
    else bucket.push(a,c,b);
  }
  for(let j=0;j<angles.length;j++) {
    const k=(j+1)%angles.length;
    for(let i=1;i<rings.length;i++) {
      const a=rings[i-1], b=rings[i];
      const mat=(j===9 || j===11)&&(i===3 || i===4) ? white : i===1 ? trim : blue;
      face(mat,a[j],a[k],b[j]); face(mat,b[j],a[k],b[k]);
    }
    face(blue,[0,.274,0],rings.at(-1)[j],rings.at(-1)[k]);
    face(trim,[0,.008,0],rings[0][k],rings[0][j]);
  }
  triangles(pad,m.team,'ArcPlate',blue);
  triangles(pad,m.white,'ShoulderInsignia',white);
  triangles(pad,m.teamDark,'LowerRim',trim);
  return pad;
}

function makeShield(root,m) {
  const shield=group(root,'Guard_Shield');
  const shape=[
    [-.22,-.716],[.22,-.716],[.373,-.546],[.373,.546],
    [.22,.716],[-.22,.716],[-.373,.546],[-.373,-.546]
  ];
  plate(shield,m.navy,'Backing',shape,0,.097,.014);
  plate(shield,m.team,'ShieldFace',[
    [-.219,-.649],[.219,-.649],[.33,-.526],[.33,.538],[.22,.66],[-.22,.66],[-.33,.538],[-.33,-.526]
  ],.058,.052,.011);
  // Two continuous beveled frames sandwich the recessed center plate.
  const frame=[
    [-.389,.106],[-.389,.557],[-.251,.733],[-.178,.733],[-.15,.676],[.15,.676],
    [.178,.733],[.251,.733],[.389,.557],[.389,.106],[.31,.067],[.31,.507],
    [.211,.584],[-.211,.584],[-.31,.507],[-.31,.067]
  ];
  for(const vertical of both) {
    plate(shield,m.ivory,'EdgeFrame',frame.map(([x,y])=>[x,y*vertical]),.059,.142,.014);
    box(shield,m.navy,.331,.069,.074,0,.688*vertical,.048,.006);
    box(shield,m.dark,.566,.052,.039,0,.536*vertical,-.064,.008);
  }
  for(const s of both) {
    box(shield,m.ivory,.069,.287,.121,s*.339,0,.043,.009,'SideRail');
    const x=s*.069;
    plate(shield,m.white,'UnitStripe',[
      [x-.099,-.166],[x-.021,-.166],[x+.099,.068],[x+.021,.068]
    ],.097,.003,.001);
    box(shield,m.navy,.096,.525,.054,.235*s,.006,-.064,.02);
    for(const y of [-.536,.536]) box(shield,m.steel,.053,.051,.012,s*.244,y,-.09,.005);
  }
  inset(shield,m.dark,'Recess',0,.333,.111,.493,.238,.047,.037,.011);
  inset(shield,m.amber,'PortRim',0,.333,.137,.441,.182,.015,.019,.004);
  inset(shield,m.glass,'GoldWindow',0,.333,.151,.408,.157,.013,.011,.002);
  plate(shield,m.oreLight,'GoldGlare',[[-.161,.263],[-.086,.263],[.023,.403],[-.052,.403]],.159,.002,0);
  inset(shield,m.rubber,'RearRecess',0,.342,-.068,.469,.215,.027,.032,.008);
  inset(shield,m.glass,'RearWindow',0,.342,-.085,.405,.149,.012,.017,.003);
  inset(shield,m.teamDark,'RearPanel',0,-.29,-.065,.515,.329,.021,.055);
  for(const y of [-.43,-.199]) box(shield,m.navy,.322,.029,.031,0,y,-.083,.005);
  for(const y of [-.013,.262]) box(shield,m.steel,.094,.069,.228,0,y,-.154,.009);
  cylinder(shield,m.rubber,.044,.044,.272,0,.125,-.252,12);
  return shield;
}

function glove(parent,m,name) {
  const fist=group(parent,name);
  box(fist,m.rubber,.198,.177,.171,0,.005,0,.045);
  for(let i=0;i<4;++i) {
    const finger=box(fist,m.navy,.046,.093,.144,(i-1.5)*.047,-.048,.031,.015);
    finger.rotation.x=.36;
  }
  const thumb=box(fist,m.navy,.066,.115,.095,-.092,.007,.063,.023);
  thumb.rotation.x=-.4;
  return fist;
}

// The wrist is fixed to the handle while the shield and torso move independently.
// Knee and elbow positions follow exact two-bone lengths in world-local space.
function aim(upper,lower,a,b,pole,cap) {
  const axis=new V(), lateral=new V(), link=new V();
  return function solve(origin,target) {
    axis.subVectors(target,origin);
    const d=axis.length();
    axis.multiplyScalar(1/d);
    const along=(a*a-b*b+d*d)/(2*d);
    lateral.copy(pole).addScaledVector(axis,-pole.dot(axis)).normalize();
    upper.position.copy(origin);
    lower.position.copy(origin).addScaledVector(axis,along)
      .addScaledVector(lateral,sqrt(max(0,a*a-along*along)));
    link.subVectors(lower.position,origin);
    upper.scale.y=link.length()/a;
    upper.quaternion.setFromUnitVectors(down,link.normalize());
    link.subVectors(target,lower.position);
    lower.scale.y=link.length()/b;
    lower.quaternion.setFromUnitVectors(down,link.normalize());
    if(cap) cap.position.copy(lower.position);
  };
}

function makeArm(root,body,shield,m,s) {
  const isFree=s>0, side=isFree?'L':'R';
  const pad=makeShoulder(body,m,s);
  const upper=group(root,'Guard_Biceps_'+side);
  const lower=group(root,'Guard_Forearm_'+side);
  sphere(upper,m.rubber,.143,.13,.143,0,-.018,0);
  cylinder(upper,m.navy,.14,.107,.283,0,-.165,0,12);
  cylinder(upper,m.dark,.122,.124,.049,0,-.256,0,12);
  sphere(lower,m.dark,.111,.123,.118);
  disk(lower,m.teamDark,s*.093,.003,0,.085,.043);
  loft(lower,m.ivory,'Vambrace',[
    [-.262,.116,.117],[-.24,.136,.141],[-.072,.146,.151],[-.047,.12,.126]
  ]);
  const light=lamp(lower,m,'WristLight',.04*s,-.151,.151,.117,.158);
  light.rotation.y=.24*s;
  cylinder(lower,m.rubber,.103,.093,.08,0,-.277,0,10);
  const hand=glove(isFree?lower:shield,m,'Guard_Hand_'+side);
  if(isFree) {
    hand.position.set(0,-.339,0);
    hand.rotation.y=.17;
  } else {
    hand.position.set(0,.123,-.254);
    hand.rotation.set(-PI/2,0,PI/2);
  }
  const start=new V(), target=new V();
  const solve=isFree?null:aim(upper,lower,.31,.294,new V(s*1.31,-.45,-.42));
  return function move(step,sway) {
    pad.rotation.z=s*(-.14+.023*sway);
    pad.rotation.x=isFree?-.05+.09*step:-.12;
    start.set(s*.451,.44,0).applyQuaternion(body.quaternion).add(body.position);
    if(!isFree) {
      target.set(-.025,.123,-.308).applyQuaternion(shield.quaternion).add(shield.position);
      solve(start,target);
      return;
    }
    // The unladen arm swings through fixed-radius arcs. Its elbow leads the wrist.
    const a=.39*step, b=.53+.455*step;
    upper.position.copy(start);
    target.set(.169,-.26*cos(a),.26*sin(a)).applyQuaternion(body.quaternion);
    lower.position.copy(start).add(target);
    upper.quaternion.setFromUnitVectors(down,target.normalize());
    target.set(.016,-.293*cos(b),.293*sin(b)).applyQuaternion(body.quaternion);
    lower.quaternion.setFromUnitVectors(down,target.normalize());
  };
}

function makeLeg(root,body,m,s) {
  const side=s>0?'L':'R';
  const upper=group(root,'Guard_Thigh_'+side);
  const lower=group(root,'Guard_Shin_'+side);
  const knee=group(root,'Guard_Knee_'+side);
  const foot=group(root,'Guard_Boot_'+side);
  cylinder(upper,m.dark,.152,.134,.327,0,-.171,0,12);
  loft(upper,m.navy,'LegArmor',[
    [-.306,.122,.132],[-.272,.156,.154],[-.098,.152,.151],[-.074,.132,.139]
  ]);
  cylinder(upper,m.rubber,.142,.145,.046,0,-.079,0,12);
  cylinder(lower,m.rubber,.123,.119,.326,0,-.182,0,12);
  loft(lower,m.teamDark,'ShinPlate',[
    [-.28,.115,.114,.016],[-.239,.127,.131,.019],[-.039,.129,.136,.021]
  ]);
  cylinder(knee,m.team,.156,.166,.133,0,0,0,10);
  disk(knee,m.navy,.146*s,.014,0,.076,.043);
  inset(knee,m.ivory,'Patella',0,.021,.124,.209,.178,.104,.042,.017);
  knee.rotation.y=s*.16;
  loft(foot,m.dark,'Heel',[[0,.146,.077,-.092],[.078,.146,.077,-.092]]);
  loft(foot,m.dark,'Tread',[[0,.16,.138,.154],[.077,.16,.138,.154]]);
  loft(foot,m.navy,'Boot',[
    [.038,.162,.229,.062],[.106,.162,.229,.062],[.167,.139,.2,.035],[.196,.117,.165,.007]
  ]);
  loft(foot,m.ivory,'FootGuard',[
    [.107,.165,.074,.132],[.144,.166,.073,.126],[.233,.118,.064,.118],[.246,.083,.059,.111]
  ]);
  const solve=aim(upper,lower,.356,.362,new V(.32*s,0,1),knee);
  const hip=new V(), ankle=new V();
  return function stride(progress,motion) {
    const u=(progress+(s>0?0:.5))%1;
    const stance=.61, sweep=1-stance, a=max(0,(u-stance)/sweep);
    // Constant ground velocity during stance. Hermite endpoints preserve that
    // same velocity while rolling out of toe-off and back into heel contact.
    const travel=u<stance?1-2*u/stance:
      -1+2*a*a*(3-2*a)-2*sweep/stance*a*(1-a)*(1-2*a);
    const lift=sin(a*PI)**2*motion;
    const pitch=.24*sin(a*TAU)*sqrt(lift);
    const sole=max(.292*sin(pitch),-.169*sin(pitch));
    foot.rotation.set(pitch,s*(.186-.104*motion),0,'YXZ');
    foot.position.set(.357*s,sole+.112*lift,-s*.035*(1-motion)+travel*.201*motion);
    hip.set(.169*s,-.012,0).applyQuaternion(body.quaternion).add(body.position);
    ankle.set(0,.157,-.008).applyQuaternion(foot.quaternion).add(foot.position);
    solve(hip,ankle);
    knee.rotation.x=-.063-.124*lift;
  };
}

export default function create(m) {
  const root=new T.Group();
  root.name='ShieldGuard';
  const body=group(root,'Guard_Torso');
  makeSuit(body,m);
  const head=makeHelmet(body,m);
  const shield=makeShield(root,m);
  const arms=both.map(s=>makeArm(root,body,shield,m,s));
  const legs=both.map(s=>makeLeg(root,body,m,s));
  function update(t,build=1,motion=1) {
    const u=t/6, phase=TAU*4*u;
    const sway=sin(phase-.34)*motion, step=-cos(phase-.34)*motion;
    const air=.007*sin(TAU*2*u);
    const bounce=motion*(.018*cos(2*phase+2.28)-.018);
    body.position.set(.035*sway,.809+bounce+air,.004);
    body.rotation.set(.049+.039*motion,.047*step,-.044*sway);
    head.rotation.set(-.074-.016*motion+.012*sin(phase*2)*motion,
      -.105+.082*sin(TAU*u)-.041*step,.029*sway);
    shield.position.set(-.319+.029*sway,.771+.091*motion+.55*bounce+.55*air,.632-.023*step);
    shield.rotation.set(-.028-.052*motion+.024*step,-.032-.039*step,.024*sway);
    for(const move of arms) move(step,sway);
    for(const stride of legs) stride(u*4,motion);
  }
  update(0,1,1);
  return {root,update};
}
