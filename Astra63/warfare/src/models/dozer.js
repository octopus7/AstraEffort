import * as T from 'three';
import { group, box, cylinder } from '../kit.js';
import { batch, facets, plate, shell } from './harvester.js';

const SIDES=[-1,1];
const TAU=2*Math.PI;
const R=.364, L=R*Math.PI*.75, CX=1.054, CZ=-.303;
const PATH=4*L+TAU*R, LINKS=24;

// A closed path made of two tangent lines and two exact half circles.
// Distance, not time, selects the tangent frame for every individual pad.
function follow(link,distance) {
  let u=distance%PATH, angle, z, y;
  if(u<2*L) {
    angle=0; z=u-L; y=R;
  } else if((u-=2*L)<Math.PI*R) {
    angle=u/R; z=L+R*Math.sin(angle); y=R*Math.cos(angle);
  } else if((u-=Math.PI*R)<2*L) {
    angle=Math.PI; z=L-u; y=-R;
  } else {
    angle=Math.PI+(u-2*L)/R; z=-L+R*Math.sin(angle); y=R*Math.cos(angle);
  }
  link.position.y=y;
  link.position.z=z;
  link.rotation.x=angle;
  // Keep the lowest corner of the chamfered pads on the ground.
  const s=Math.abs(Math.sin(angle)), c=Math.abs(Math.cos(angle));
  return Math.max(.084*c+.093*s,.067*c+.11*s)-y;
}

function tracks(parent,m) {
  const assembly=group(parent,'Crawler',0,0,CZ);
  const belt=group(assembly,'Belts');
  const pads=[], rollers=[];
  const template=group(assembly,'ShoeTemplate');
  plate(template,m.navy,-.321,.321,[
    [-.079,-.078],[-.039,-.11],[.067,-.11],[.084,-.093],
    [.084,.093],[.067,.11],[-.039,.11],[-.079,.078]
  ]);
  batch(template);
  const pad=template.children[0];
  assembly.remove(template);
  for(const s of SIDES) {
    const side=s>0?'R':'L';
    const offset=s*CX;
    const hull=[];
    // Semicircles run from top to bottom along the +Z nose, then back.
    for(const end of [1,-1]) for(let k=0;k<=10;k++) {
      const a=(k/10+(end<0?1:0))*Math.PI;
      hull.push([.34*Math.cos(a),.34*Math.sin(a)+end*L]);
    }
    plate(assembly,m.dark,offset-.285,offset+.285,hull);
    for(let i=0;i<LINKS;i++) {
      const part=pad.clone();
      part.name='Tread'+side+i;
      part.position.x=offset;
      belt.add(part);
      pads.push(part);
    }
    for(let i=-1;i<=1;i++) {
      const roller=group(assembly,'Roller'+side+(i+1),offset,0,i*.724);
      const cap=(mat,top,bottom,w,d) => {
        cylinder(roller,mat,top,bottom,w,d*s,0,0,12).rotation.z=-s*Math.PI/2;
      };
      cap(m.rubber,.29,.29,.133,.27);
      cap(m.navy,.225,.247,.09,.354);
      cap(m.steel,.037,.039,.009,.397);
      batch(roller);
      rollers.push(roller);
    }
  }
  batch(assembly);
  return function roll(progress) {
    const distance=PATH*2*progress;
    let height=0;
    for(let i=0;i<pads.length;i++) {
      const link=pads[i];
      height=Math.max(height,follow(link,distance+PATH*(i%LINKS)/LINKS));
    }
    assembly.position.y=height;
    for(const roller of rollers) roller.rotation.x=distance/R;
  };
}

function tractor(parent,m) {
  const chassis=group(parent,'Tractor');
  box(chassis,m.dark,1.565,.665,2.247,0,.638,-.349,.064);
  box(chassis,m.navy,1.506,.294,2.16,0,.891,-.273,.062);
  shell(chassis,m.ivory,[
    [1.005,1.32,-1.392,.843,.105],[1.087,1.411,-1.507,.892,.142],
    [1.356,1.411,-1.507,.892,.142],[1.529,1.267,-1.384,.757,.108]
  ]);
  box(chassis,m.navy,1.298,.141,.283,0,.969,.789,.037);
  box(chassis,m.team,1.218,.183,.633,0,1.568,.287,.033);
  for(const s of SIDES) {
    box(chassis,m.dark,.353,.215,.034,s*.323,1.24,.889,.02);
    box(chassis,m.sand,.371,.046,.05,s*.323,1.24,.91,.007);
    const x=s*.473;
    box(chassis,m.navy,.319,.279,.29,x,1.641,.549,.038);
    box(chassis,m.amber,.241,.212,.047,x,1.641,.694,.018);
    box(chassis,m.glass,.216,.182,.028,x,1.641,.728,.014);
    box(chassis,m.light,.169,.147,.028,x,1.641,.742,.014);
    box(chassis,m.dark,.42,.208,.86,s*.927,1.005,-.882,.026);
    box(chassis,m.navy,.158,.202,.683,s*1.11,1.017,-.956,.035);
    box(chassis,m.gold,.082,.106,.498,s*1.199,1.015,-.953,.021);
    // Sloped self-supporting fairings surround the two removable team plates.
    plate(chassis,m.ivory,s*.852-.252,s*.852+.252,[
      [1.101,-1.5],[1.101,-.199],[1.193,-.097],[1.822,-.097],
      [2.054,-.314],[2.054,-1.402],[1.872,-1.574],[1.178,-1.574]
    ]);
    plate(chassis,m.teamDark,s*1.124-.04,s*1.124+.04,[
      [1.274,-1.381],[1.274,-.341],[1.349,-.251],[1.777,-.251],
      [1.972,-.419],[1.972,-1.314],[1.821,-1.444],[1.367,-1.444]
    ]);
    plate(chassis,m.team,s*1.176-.018,s*1.176+.018,[
      [1.294,-1.366],[1.294,-.36],[1.367,-.267],[1.777,-.267],
      [1.951,-.429],[1.951,-1.298],[1.8,-1.423],[1.376,-1.423]
    ]);
    for(const z of [-.499,-.773]) {
      const decal=[[1.416,z],[1.416,z-.16],[1.869,z-.371],[1.869,z-.211]]
        .map(([y,zz])=>[s*1.199,y,zz]);
      facets(chassis,m.white,[s<0?decal.reverse():decal]);
    }
    box(chassis,m.navy,.336,.204,.044,s*.81,1.423,-1.573,.018);
    box(chassis,m.red,.251,.106,.04,s*.81,1.423,-1.606,.015);
  }
  box(chassis,m.dark,1.107,.652,.219,0,1.596,-1.453,.041);
  for(let i=0;i<4;i++) box(chassis,m.navy,.976,.066,.094,0,1.375+.142*i,-1.572,.013);
  box(chassis,m.navy,1.302,.227,.16,0,.901,-1.507,.038);
  batch(chassis);
}

function makeCab(parent,m) {
  const cab=group(parent,'DozerCab');
  shell(cab,m.navy,[
    [1.532,1.252,-1.387,.283,.107],[1.711,1.344,-1.387,.252,.097],
    [2.435,1.239,-1.393,-.112,.092]
  ]);
  shell(cab,m.glass,[
    [1.721,1.368,-1.317,.267,.106],[2.379,1.274,-1.322,-.064,.108]
  ]);
  const face=(mat,points)=>facets(cab,mat,[points.map(([x,y])=>[x,y,.273-(y-1.721)*.331/.658])]);
  face(m.oreLight,[[-.272,1.724],[-.013,1.724],[.433,2.372],[.174,2.372]]);
  for(const s of SIDES) {
    const a=[[s*.467,1.713],[s*.568,1.713],[s*.528,2.387],[s*.431,2.387]];
    face(m.navy,s<0?a.reverse():a);
    box(cab,m.navy,.099,.798,.094,s*.644,2.039,-.663,.016);
    box(cab,m.team,.126,.794,.13,s*.628,2.038,-1.299,.022);
    box(cab,m.navy,.08,.106,.697,s*.648,2.074,-1.028,.011);
    plate(cab,m.navy,s*.659-.041,s*.659+.041,[
      [1.646,.158],[1.73,.158],[1.782,-.032],[1.969,-.139],[2.007,-.641],
      [1.91,-.641],[1.863,-.219],[1.67,-.103]
    ]);
  }
  box(cab,m.navy,1.104,.084,.104,0,1.704,.235,.014);
  box(cab,m.team,1.31,.663,.179,0,2.041,-1.357,.042);
  box(cab,m.navy,1.111,.37,.045,0,2.178,-1.448,.017);
  box(cab,m.amber,.992,.277,.037,0,2.173,-1.478,.018);
  shell(cab,m.team,[
    [2.347,1.307,-1.439,.071,.119],[2.394,1.422,-1.48,.098,.121],
    [2.612,1.217,-1.369,-.234,.117]
  ]);
  for(const x of [-.201,.044]) {
    facets(cab,m.white,[
      [[x,2.415,.075],[x+.149,2.415,.075],[x+.149,2.617,-.234],[x,2.617,-.234]],
      [[x,2.617,-.234],[x+.149,2.617,-.234],[x+.149,2.617,-.401],[x,2.617,-.401]]
    ]);
  }
  const beaconZ=-.958;
  cylinder(cab,m.ivory,.323,.393,.136,0,2.663,beaconZ,8);
  cylinder(cab,m.navy,.248,.248,.073,0,2.751,beaconZ,16);
  cylinder(cab,m.amber,.169,.216,.251,0,2.896,beaconZ,12);
  cylinder(cab,m.gold,.116,.17,.057,0,3.048,beaconZ,12);
  cylinder(cab,m.glass,.091,.105,.019,0,3.079,beaconZ,12);
  const beacon=group(cab,'Beacon',0,2.904,beaconZ);
  for(const s of SIDES) {
    box(beacon,m.glass,.143,.165,.051,0,0,s*.182,.019).rotation.x=-s*.174;
    box(beacon,m.light,.083,.102,.048,0,-.014,s*.201,.014);
  }
  batch(beacon);

  const stack=group(cab,'Stack',.862,2.04,-1.113);
  cylinder(stack,m.navy,.162,.164,.764,0,.356,0,12);
  cylinder(stack,m.gold,.174,.174,.156,0,.571,0,12);
  cylinder(stack,m.dark,.215,.183,.106,0,.702,0,14);
  cylinder(stack,m.navy,.218,.218,.19,0,.793,0,14);
  cylinder(stack,m.dark,.163,.163,.016,0,.89,0,14);
  for(let i=0;i<14;i++) {
    const p=(step,r,y)=>[r*Math.sin(TAU*step/14),y,r*Math.cos(TAU*step/14)];
    const j=i+1;
    facets(stack,m.navy,[[p(i,.218,.87),p(j,.218,.87),p(j,.218,1.012),p(i,.218,1.012)]]);
    facets(stack,m.steel,[[p(i,.218,1.012),p(j,.218,1.012),p(j,.135,1.012),p(i,.135,1.012)]]);
    facets(stack,m.dark,[[p(i,.135,1.012),p(j,.135,1.012),p(j,.135,.889),p(i,.135,.889)]]);
  }
  for(let i=0;i<4;i++) {
    const a=i*TAU/4;
    for(const y of [.272,.36,.822,.912]) {
      const r=y<.55?.158:.212;
      box(stack,m.dark,.153,.047,.032,r*Math.sin(a),y,r*Math.cos(a),.01).rotation.y=a;
    }
  }
  batch(stack);
  batch(cab);
  return beacon;
}

function makeBlade(parent,m) {
  const carrier=group(parent,'PushFrame');
  const edge=group(carrier,'CuttingAngle');
  const blade=group(edge,'Blade',0,-.578,-1.25);
  plate(blade,m.gold,-.919,.919,[
    [.133,1.188],[.099,2.015],[.22,2.015],[.373,1.671],[.469,1.513],
    [.622,1.384],[.822,1.319],[1.14,1.305],[1.14,1.153],[.594,1.107]
  ]);
  for(const s of SIDES) {
    plate(blade,m.gold,s*.939-.089,s*.939+.089,[
      [.088,1.475],[.088,1.978],[.277,1.978],[.368,1.797],[.495,1.639],
      [.643,1.527],[.826,1.466],[1.166,1.403],[1.254,1.288],[1.254,1.096],
      [1.183,1.046],[.473,1.046]
    ]);
    cylinder(blade,m.navy,.251,.255,.172,s*1.102,.578,1.25,14).rotation.z=Math.PI/2;
    cylinder(blade,m.dark,.169,.169,.045,s*1.195,.578,1.25,14).rotation.z=Math.PI/2;
    cylinder(blade,m.gold,.106,.124,.052,s*1.222,.578,1.25,12).rotation.z=-s*Math.PI/2;
    box(blade,m.amber,.237,.32,.159,s*.777,.592,1.109,.034);
  }
  for(let k=-2;k<=2;k++) {
    plate(blade,m.gold,k*.469-.122,k*.469+.122,[
      [.061,1.792],[.061,2.219],[.206,2.151],[.309,2.002],[.309,1.794],[.198,1.794]
    ]);
  }
  batch(blade);
  const mount=group(parent,'BladeArms',0,1.269,.415);
  const rods=group(mount,'BladeRods');
  for(const s of SIDES) {
    const x=s*.842;
    box(mount,m.navy,.295,.322,.311,x,0,0,.055);
    cylinder(mount,m.ivory,.211,.213,.261,x,.262,0,8);
    cylinder(mount,m.navy,.162,.163,.505,x,.434,0,12);
    cylinder(mount,m.dark,.171,.171,.064,x,.656,0,12);
    cylinder(rods,m.steel,.12,.12,.634,x,-.299,0,10);
    cylinder(rods,m.navy,.128,.128,.174,x,0,0,10).rotation.z=Math.PI/2;
  }
  batch(mount); batch(rods);
  const lug=new T.Vector3();
  return function pose(lift,tilt) {
    carrier.position.set(0,.578+lift,1.25+.093*lift);
    edge.rotation.x=tilt;
    lug.set(0,.064,-.129).applyQuaternion(edge.quaternion).add(carrier.position).sub(mount.position);
    mount.rotation.x=Math.atan2(lug.z,lug.y);
    rods.position.y=lug.length();
  };
}

export default function create(m) {
  const root=new T.Group();
  root.name='Dozer';
  const roll=tracks(root,m);
  const body=group(root,'DozerSuspension');
  tractor(body,m);
  const beacon=makeCab(body,m);
  const blade=makeBlade(body,m);
  function update(t,build=1,motion=1) {
    const p=((t/6)%1+1)%1;
    const step=(a,b)=>T.MathUtils.smootherstep(p,a,b);
    const push=(step(.019,.128)-step(.321,.467))*motion;
    const lift=(step(.322,.49)-step(.733,.94))*motion;
    roll((step(0,.465)-step(.525,.966))*motion);
    body.position.y=.005*Math.sin(TAU*p*9);
    body.rotation.x=.008*motion*Math.sin(TAU*p*5);
    beacon.rotation.y=TAU*3*p;
    blade(.536*lift-.014*push,.017*push-.223*lift);
  }
  update(0);
  return {root,update};
}
