import * as T from 'three';
import { group, box, cylinder } from '../kit.js';
import { part, loft, octagon, shell, batch, insignia, beltSpec, treadGeometry, beltPose } from './tank.js';

const TAU = 2*Math.PI;
const signs = [-1,1];
const belt = beltSpec(22,.466,2.421,1.084,.160,.066);

function base(root,m) {
  const frame = group(root,'Pod_Carriage');
  box(frame,m.dark,1.805,.539,3.119,0,.680,0,.102);
  box(frame,m.dark,1.887,.236,2.737,0,1.037,0,.056);
  const outline = [];
  for (const end of signs) for (let i=0;i<=12;i++) {
    const a=i*Math.PI/12;
    outline.push([belt.axleY + end*.480*Math.cos(a),end*(belt.wheelbase/2+.480*Math.sin(a))]);
  }
  const axle = new T.Group();
  axle.name='Pod_Roller';
  for (const s of signs) {
    const x=s*belt.offset;
    part(frame,m.dark,loft('x',[[x-.281,outline],[x+.281,outline]]));
    const disk=(material,r1,r2,w,d) => {
      const wheel=cylinder(axle,material,r1,r2,w,s*d,0,0,12);
      wheel.rotation.z=-s*Math.PI/2;
    };
    disk(m.rubber,.384,.387,.140,1.301);
    disk(m.navy,.321,.358,.051,1.372);
    disk(m.dark,.199,.216,.032,1.395);
    disk(m.gold,.143,.166,.036,1.414);
  }
  batch(frame);
  batch(axle);
  const rollers=[];
  for (let i=0;i<4;i++) {
    const wheel=axle.clone();
    wheel.name+='_'+i;
    wheel.children.forEach(mesh=>{mesh.name+='_'+i;});
    wheel.position.set(0,belt.axleY,(i/3-.5)*belt.wheelbase);
    root.add(wheel);
    rollers.push(wheel);
  }
  const pad=treadGeometry(belt);
  const tracks = Array.from({length:belt.links},(_,i)=>{
    const mesh=part(root,m.navy,pad);
    mesh.name='Pod_Link_'+i;
    mesh.castShadow=mesh.receiveShadow=true;
    return mesh;
  });
  return {rollers,tracks};
}

function stripe(parent,m,x,z) {
  const slope=.398/.700;
  const y=1.656-(z-1.138)*slope;
  box(parent,m.white,.146,.016,.536,x,y+.006,z,.004).rotation.x=Math.atan(slope);
}

function hull(root,m) {
  const body=group(root,'Pod_SprungBody');
  box(body,m.navy,1.419,.558,3.641,0,.857,0,.085);
  box(body,m.ivory,1.027,.697,.496,0,.696,1.768,.077);
  box(body,m.dark,.566,.433,.072,0,.681,2.013,.037);
  for (let k=-1;k<=1;k++) box(body,m.steel,.492,.059,.064,0,.678+k*.165,2.051,.008);
  shell(body,m.ivory,[
    [1.116,1.117,-1.716,1.842,.052],
    [1.209,1.227,-1.798,1.856,.076],
    [1.526,1.204,-1.699,1.276,.103],
    [1.639,1.111,-1.567,1.088,.106]
  ]);
  const hood=loft('z',[
    [1.024,octagon(.445,1.108,1.675,.048)],
    [1.138,octagon(.458,1.056,1.656,.038)],
    [1.838,octagon(.458,1.005,1.258,.033)],
    [1.912,octagon(.420,1.004,1.195,.024)]
  ]);
  part(body,m.team,hood);
  for(const s of signs) {
    stripe(body,m,s*.130,1.471);
    const x=.884*s;
    const cheek = loft('z',[
      [1.037,octagon(.319,1.128,1.643,.059)],
      [1.167,octagon(.361,1.126,1.631,.057)],
      [1.827,octagon(.361,1.111,1.269,.044)],
      [1.873,octagon(.349,1.118,1.219,.047)]
    ]);
    part(body,m.ivory,cheek,x);
    // Two gold quarter-panel lights follow the bonnet slope.
    for (const [material,w,d,h] of [[m.navy,.449,.351,0],[m.gold,.384,.291,.017],[m.glass,.344,.254,.034]]) {
      box(body,material,w,.033,d,x,1.484+.866*h,1.462+.5*h,.011).rotation.x=.502;
    }
    box(body,m.navy,.352,.443,.562,s*1.129,1.327,.856,.058);
    box(body,m.navy,.177,.158,.741,s*1.151,1.535,-.155,.026);
    box(body,m.ivory,.322,.507,.721,s*1.098,1.320,-1.019,.047);
    box(body,m.navy,.069,.344,.543,s*1.262,1.333,-1.017,.021);
    for(const row of signs) {
      box(body,m.glass,.035,.075,.388,s*1.303,1.328+row*.076,-1.017,.011);
      box(body,m.dark,.029,.043,.231,s*1.307,1.329+row*.070,.848,.007);
    }
    box(body,m.navy,.397,.259,.130,s*.809,1.281,-1.756,.025);
    box(body,m.red,.246,.088,.049,s*.810,1.319,-1.831,.012);
  }
  box(body,m.dark,.855,.344,.134,0,1.275,-1.757,.040);
  for(let i=-1;i<=1;i++) box(body,m.navy,.688,.041,.041,0,1.282+i*.083,-1.832,.007);
  cylinder(body,m.dark,.927,.955,.083,0,1.660,0,20);
  cylinder(body,m.glass,.827,.843,.237,0,1.798,0,20);
  batch(body);
  return body;
}

function cradle(body,m) {
  const turn=group(body,'Pod_Swivel',0,1.806,0);
  cylinder(turn,m.navy,.895,.889,.127,0,.148,0,20);
  for(let i=0;i<10;i++) {
    const a=i*TAU/10;
    box(turn,m.amber,.052,.215,.084,.828*Math.sin(a),-.009,.828*Math.cos(a)).rotation.y=a;
  }
  box(turn,m.navy,2.071,.241,.794,0,.276,.041,.061);
  const pivotY=1.132, pivotZ=-.487;
  for (const s of signs) {
    const cheek=[
      [.137,.824],[.335,.918],[.511,.669],[.602,.454],
      [1.325,-.214],[1.451,-.360],[1.446,-.623],[1.202,-.858],[.984,-.823],
      [.797,-.662],[.701,-.420],[.229,.193],[.124,.358]
    ];
    const span=s*1.069;
    part(turn,m.ivory,loft('x',[[span-.141,cheek],[span+.141,cheek]]));
    const inset=cheek.map(([y,z])=>[.088+.92*y,.889*z]);
    part(turn,m.navy,loft('x',[[s*.836-.089,inset],[s*.836+.089,inset]]));
    box(turn,m.dark,.327,.632,.506,s*.441,.538,-.112,.077);
    const disc=(mat,r1,r2,d,x)=>{
      cylinder(turn,mat,r1,r2,d,s*x,pivotY,pivotZ,16).rotation.z=-s*Math.PI/2;
    };
    disc(m.ivory,.332,.377,.299,1.208);
    disc(m.sand,.307,.328,.064,1.374);
    disc(m.dark,.236,.242,.044,1.408);
    disc(m.gold,.132,.159,.041,1.441);
  }
  batch(turn);
  return {turn, head:group(turn,'Pod_CellRack',0,pivotY,pivotZ)};
}

// Each cell has a fixed honey-coloured socket and a faceted luminous centre.
// Pulses animate geometry only. No material changes can leak to other units.
function energyCell(head,m,s,row) {
  const x=s*.471, y=.089+row*.427;
  const bezel=loft('z',[
    [1.705,octagon(.432,-.397,.397,.109)],
    [1.883,octagon(.469,-.426,.426,.134)],
    [2.026,octagon(.469,-.426,.426,.134)],
    [2.055,octagon(.447,-.399,.399,.117)]
  ]);
  part(head,m.ivory,bezel,x,y);
  part(head,m.dark,loft('z',[
    [2.044,octagon(.356,-.316,.316,.093)],
    [2.065,octagon(.339,-.302,.302,.089)]
  ]),x,y);
  box(head,m.gold,.504,.497,.060,x,y,2.075,.039);
  const pulse=group(head,'Pod_Charge_'+(s<0?'L':'R')+(row<0?'1':'2'),x,y,2.080);
  part(pulse,m.glass,loft('z',[
    [0,octagon(.242,-.240,.240,.030)],
    [.043,octagon(.238,-.235,.235,.031)],
    [.105,octagon(.059,-.058,.058,.009)]
  ]));
  box(pulse,m.light,.112,.110,.027,0,0,.104,.012);
  // Fine edge highlights subdivide the four glowing facets.
  for (const u of signs) for (const v of signs) {
    const a=new T.Vector3(.054*u,.053*v,.112);
    const b=new T.Vector3(.214*u,.212*v,.047);
    const d=b.clone().sub(a);
    const fillet=cylinder(pulse,m.oreLight,.007,.009,d.length(),0,0,0,5);
    fillet.position.lerpVectors(a,b,.5);
    fillet.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());
  }
  batch(pulse);
  return pulse;
}

function rack(head,m) {
  const casing = loft('z',[
    [-.572,octagon(.836,-.556,.723,.118)],
    [-.426,octagon(1.013,-.721,.898,.191)],
    [-.242,octagon(1.014,-.734,.919,.172)],
    [1.491,octagon(1.014,-.734,.919,.172)],
    [1.767,octagon(.946,-.756,.945,.111)],
    [1.855,octagon(.871,-.672,.870,.107)]
  ]);
  part(head,m.team,casing);
  box(head,m.dark,1.588,.169,1.206,0,-.735,.676,.063);
  for (let i=-1;i<=1;i++) box(head,m.navy,.293,.104,1.136,i*.461,-.826,.682,.041);
  box(head,m.navy,1.596,1.453,.196,0,.083,1.819,.062);
  box(head,m.sand,.145,.145,.132,0,.089,1.977,.017).rotation.z=Math.PI/4;
  part(head,m.ivory,loft('z',[
    [-.685,octagon(.948,-.595,.821,.146)],
    [-.585,octagon(1.047,-.715,.936,.166)],
    [-.361,octagon(1.048,-.715,.939,.176)]
  ]));
  box(head,m.navy,1.457,1.059,.159,0,.098,-.665,.068);
  for (let i=-2;i<=2;i++) box(head,m.dark,1.189,.082,.051,0,.093+i*.165,-.761,.015);
  const pulses=[];
  for (const s of signs) {
    const sidePanel=loft('z',[
      [.221,octagon(.066,-.350,.420,.049)],
      [.277,octagon(.096,-.377,.448,.054)],
      [1.349,octagon(.096,-.377,.448,.054)],
      [1.399,octagon(.078,-.347,.411,.046)]
    ]);
    part(head,m.team,sidePanel,s*.981,.298,0);
    insignia(head,m,s,1.077,1.077,.067,.558,.857,.188,.120);
    box(head,m.navy,.079,.426,.603,s*1.036,-.339,.833,.030);
    for (let i=-1;i<=1;i++) {
      box(head,m.glass,.065,.257,.081,s*1.080,-.339,.831+.135*i,.009);
    }
    for(let i=0;i<3;i++) box(head,m.navy,.029,.069,.063,s*1.015,.231+i*.141,-.219);
    box(head,m.navy,.489,.086,.382,s*.522,.916,-.152,.027);
    box(head,m.ivory,.566,.119,.451,s*.522,.931,.256,.045);
    box(head,m.team,.803,.100,.911,s*.458,.920,1.144,.028);
    for (const row of signs) pulses.push(energyCell(head,m,s,row));
  }
  batch(head);
  return pulses;
}

export default function create(m) {
  const root=new T.Group();
  root.name='Pod';
  const {rollers,tracks}=base(root,m);
  const body=hull(root,m);
  const {turn,head}=cradle(body,m);
  const pulses=rack(head,m);
  function update(t,build=1,motion=1) {
    const cycle=((t%6)+6)%6/6, phase=cycle*TAU;
    const drive=T.MathUtils.clamp(motion,0,1);
    const travel=cycle*drive;
    rollers.forEach(wheel=>{wheel.rotation.x=travel*TAU*6;});
    tracks.forEach((mesh,i)=>beltPose(mesh,(i+travel*2*belt.links)*belt.pitch,belt));
    body.position.y=drive*.015*Math.sin(phase*9);
    // A small circular suspension orbit keeps the tall rack steady as the pads turn.
    body.rotation.z=drive*.009*Math.cos(phase*10);
    body.rotation.x=drive*.009*Math.sin(phase*10);
    turn.rotation.y=.331*Math.sin(phase)+.067*Math.sin(phase*2);
    head.rotation.x=-.579+.086*Math.sin(phase*2)+drive*.014*Math.sin(phase*6);
    pulses.forEach((node,i)=>{
      const beat=.5+.5*Math.sin(phase*3+i*Math.PI*.5);
      node.position.z=2.056+beat*.047;
      node.scale.set(.862+.168*beat,.862+.168*beat,.788+.378*beat);
    });
  }
  update(0,1,1);
  return {root,update};
}
