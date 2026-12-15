import * as T from 'three';
import { group, box, cylinder, beam } from '../kit.js';
import { batch, facets, plate, shell, wheel } from './harvester.js';

const TAU = Math.PI * 2;
const SIGNS = [-1,1];
const GAUGE = .741;
const HALF_TRACK = 1.046;
const AXLES = [1.635,.545,-.545,-1.635];
const BEARING = 2.446;
const CRANE_SILL = .074;

// The four axles share one suspension height. Tread and hub geometry is
// instanced by the renderer but remains independent turns in exported glTF.
function runningGear(parent,m) {
  const beamFrame=group(parent,'RigAxles');
  const tyres=[];
  const wheelModel=wheel(m);
  for(const [i,z] of AXLES.entries()) {
    cylinder(beamFrame,m.dark,.144,.144,1.96,0,0,z,10).rotation.z=Math.PI/2;
    box(beamFrame,m.navy,.608,.322,.325,0,0,z,.068);
    for(const s of SIGNS) {
      const tyre=wheelModel.clone();
      tyre.name='RigAxle'+i+(s===1?'R':'L');
      tyre.children.forEach(o=>o.name=tyre.name+'_'+o.material.name);
      tyre.scale.setScalar(GAUGE);
      tyre.position.set(s*HALF_TRACK,0,z);
      tyre.rotation.y=s>0 ? 0 : Math.PI;
      beamFrame.add(tyre);
      tyres.push(tyre);
    }
  }
  batch(beamFrame);
  return function turn(rotation) {
    const theta=Math.abs(Math.atan2(Math.sin(14*rotation),Math.cos(14*rotation)))/14;
    beamFrame.position.y=GAUGE*(.687*Math.cos(theta)+.119*Math.sin(theta));
    for(const tyre of tyres) tyre.rotation.x=rotation;
  };
}

function headlamps(parent,m,x,y,z,w,h) {
  box(parent,m.navy,w,h,.048,x,y,z,.016);
  box(parent,m.amber,w*.91,h*.87,.039,x,y,z+.027,.014);
  box(parent,m.glass,w*.817,h*.732,.031,x,y,z+.046,.014);
  box(parent,m.light,w*.695,h*.579,.021,x,y,z+.064,.009);
}

function makeCab(parent,m) {
  const cab=group(parent,'OperatorCab');
  shell(cab,m.ivory,[
    [.777,1.544,1.112,2.594,.174],[1.034,1.573,1.062,2.651,.152],
    [1.129,1.936,1.062,2.725,.152],
    [1.297,1.936,1.062,2.725,.152],[1.456,1.735,1.165,2.592,.119]
  ]);
  shell(cab,m.ivory,[
    [.777,1.669,2.316,2.63,.122],[.89,1.908,2.202,2.731,.124],
    [1.167,1.908,2.202,2.731,.124]
  ]);
  box(cab,m.navy,.665,.334,.165,0,.925,2.674,.039);
  box(cab,m.dark,.597,.248,.051,0,.92,2.76,.013);
  for(const y of [.838,.939]) box(cab,m.navy,.573,.041,.034,0,y,2.799,.006);
  box(cab,m.team,.786,.187,.393,0,1.37,2.516,.039);
  shell(cab,m.navy,[
    [1.397,1.599,1.138,2.586,.112],[2.107,1.486,1.15,2.374,.097]
  ]);
  shell(cab,m.glass,[
    [1.477,1.622,1.216,2.574,.123],[2.062,1.514,1.218,2.404,.105]
  ]);
  const pane = (mat,pts) =>
    facets(cab,mat,[pts.map(([x,y])=>[x,y,2.581-(y-1.477)*.17/.585])]);
  pane(m.oreLight,[[-.558,1.479],[-.257,1.479],[.188,2.058],[-.113,2.058]]);
  for(const s of SIGNS) {
    const p=[[s*.571,1.47],[s*.663,1.47],[s*.636,2.064],[s*.539,2.064]];
    pane(m.navy,s<0?p.reverse():p);
    box(cab,m.team,.182,.749,.242,s*.738,1.77,1.305,.028);
    box(cab,m.navy,.08,.68,.056,s*.782,1.757,1.577,.012);
    box(cab,m.navy,.097,.073,.981,s*.769,1.465,1.926,.013);
    box(cab,m.ivory,.446,.148,.138,s*.717,.963,2.683,.027);
    headlamps(cab,m,s*.672,1.189,2.73,.356,.223);
    plate(cab,m.ivory,s*1.014-.195,s*1.014+.195,[
      [1.029,1.027],[1.359,1.027],[1.421,1.181],[1.421,2.008],
      [1.302,2.249],[1.091,2.376],[1.064,2.114],[1.123,2.00],[1.123,1.221]
    ]);
  }
  shell(cab,m.team,[
    [2.021,1.592,1.091,2.556,.148],[2.101,1.681,1.059,2.594,.145],
    [2.269,1.452,1.185,2.342,.124]
  ]);
  for(const x of [-.188,.035]) {
    const a=x+.134;
    facets(cab,m.white,[
      [[x,2.273,2.342],[a,2.273,2.342],[a,2.273,2.043],[x,2.273,2.043]],
      [[x,2.139,2.544],[a,2.139,2.544],[a,2.273,2.342],[x,2.273,2.342]]
    ]);
  }
  for(const s of SIGNS) {
    const x=s*.44;
    box(cab,m.navy,.33,.316,.345,x,2.409,1.909,.034);
    headlamps(cab,m,x,2.421,2.069,.308,.274);
  }
  batch(cab);
}

function makeCarrier(parent,m) {
  const base=group(parent,'Carrier');
  box(base,m.dark,1.533,.578,4.861,0,.657,-.013,.077);
  box(base,m.navy,1.632,.364,4.655,0,.885,-.018,.061);
  box(base,m.navy,1.941,.225,.466,0,.687,2.448,.049);
  box(base,m.navy,1.942,.28,.467,0,.682,-2.401,.044);
  shell(base,m.ivory,[
    [1.081,2.212,-2.428,1.152,.104],[1.157,2.305,-2.527,1.177,.113],
    [1.301,2.305,-2.527,1.177,.113],[1.354,2.174,-2.448,1.147,.086]
  ]);
  shell(base,m.ivory,[
    [1.28,1.915,-.675,1.074,.136],[1.391,2.09,-.717,1.074,.145],
    [2.053,2.09,-.717,1.074,.145],[2.223,1.833,-.643,.984,.137]
  ]);
  box(base,m.dark,2.029,.309,.221,0,1.321,-2.454,.039);
  box(base,m.ivory,1.911,.349,.612,0,1.382,-2.201,.063);
  box(base,m.navy,1.974,.315,.902,0,1.775,-2.029,.064);
  box(base,m.navy,1.503,.222,.126,0,.938,-2.43,.022);
  box(base,m.dark,.889,.189,.113,0,.732,-2.64,.017);
  for(const s of SIGNS) {
    box(base,m.navy,.101,.443,.842,s*1.049,1.758,.24,.023);
    box(base,m.amber,.044,.361,.738,s*1.109,1.758,.24,.015);
    for(const z of [.058,.416]) {
      box(base,m.glass,.039,.305,.292,s*1.132,1.758,z,.016);
      box(base,m.light,.014,.213,.222,s*1.152,1.765,z,.006);
    }
    box(base,m.dark,.139,.32,.256,s*1.128,1.255,.524,.035);
    box(base,m.steel,.024,.108,.103,s*1.204,1.252,.524,.009);
    for(const z of [.943,-2.112]) {
      box(base,m.navy,.083,.185,.354,s*1.15,1.212,z,.019);
      box(base,m.gold,.074,.104,.262,s*1.194,1.222,z,.018);
    }
    box(base,m.dark,.501,.198,.068,s*.686,1.362,-2.565,.015);
    box(base,m.red,.328,.123,.048,s*.73,1.362,-2.607,.015);
    box(base,m.gold,.104,.126,.046,s*.498,1.362,-2.607,.009);
    box(base,m.ivory,.372,.087,.036,s*.703,.692,-2.631,.013);
    // Removable blue panels make faction colours visible from both sides.
    box(base,m.ivory,.447,.795,1.494,s*.791,1.722,-1.216,.072);
    plate(base,m.team,s*1.048-.055,s*1.048+.055,[
      [1.406,-1.756],[1.406,-.499],[1.466,-.426],[2.067,-.426],
      [2.129,-.507],[2.129,-1.756],[2.059,-1.823],[1.467,-1.823]
    ]);
    for(const z of [-.776,-1.058]) {
      const mark = [[1.504,z],[1.504,z-.147],[2.048,z-.344],[2.048,z-.197]];
      const pts=mark.map(([y,zz])=>[s*1.107,y,zz]);
      facets(base,m.white,[s<0?pts.reverse():pts]);
    }
    box(base,m.dark,.059,.147,.431,s*1.029,1.712,-2.197,.016);
    box(base,m.ivory,.725,.484,.612,s*.616,2.138,-2.202,.08);
    box(base,m.navy,.412,.044,.283,s*.616,2.377,-2.2,.018);
    box(base,m.navy,.063,.273,.411,s*.972,2.119,-2.205,.019);
    box(base,m.glass,.043,.171,.333,s*1.017,2.119,-2.205,.016);
    box(base,m.light,.042,.127,.243,s*1.04,2.119,-2.205,.014);
  }
  box(base,m.dark,.667,.316,.064,0,2.081,-2.448,.014);
  for(const y of [2.009,2.123]) box(base,m.steel,.611,.042,.046,0,y,-2.479,.008);
  // Transverse access frame with a recessed pair of cable winches.
  for(const s of SIGNS) {
    const x=s*.586;
    box(base,m.ivory,.657,.586,.188,x,2.077,-1.023,.075);
    box(base,m.navy,.44,.444,.113,x,2.083,-.941,.052);
    for(let j=0;j<8;j++) {
      cylinder(base,m.navy,.285,.285,.097,x,2.065,-1.166-j*.094,16).rotation.x=Math.PI/2;
      cylinder(base,m.dark,.292,.292,.026,x,2.065,-1.181-j*.094,16).rotation.x=Math.PI/2;
    }
    cylinder(base,m.gold,.312,.312,.086,x,2.065,-1.897,16).rotation.x=Math.PI/2;
  }
  cylinder(base,m.dark,.765,.796,.081,0,2.246,CRANE_SILL,28);
  cylinder(base,m.navy,.711,.711,.217,0,2.339,CRANE_SILL,28);
  for(let k=0;k<12;k++) {
    const a=TAU*k/12;
    box(base,m.glass,.277,.098,.051,.707*Math.sin(a),2.341,
      CRANE_SILL+.707*Math.cos(a),.013).rotation.y=a;
  }
  cylinder(base,m.ivory,.762,.762,.096,0,BEARING,CRANE_SILL,28);
  batch(base);
}

function makeJacks(parent,m) {
  const jacks=[];
  for(const s of SIGNS) for(const end of SIGNS) {
    const suffix=(end>0?'Front':'Rear')+(s>0?'R':'L');
    const slider=group(parent,'Outrigger'+suffix,0,0,end*2.485);
    const lower=group(slider,'Shoe'+suffix);
    box(slider,m.navy,.842,.189,.205,-s*.397,.905,0,.023);
    box(slider,m.steel,.693,.092,.232,-s*.44,.903,0,.014);
    box(slider,m.navy,.353,.378,.345,0,.902,0,.031);
    box(slider,m.gold,.329,.121,.337,0,1.027,0,.018);
    box(slider,m.ivory,.292,.31,.257,0,.94,.07*end,.032);
    box(slider,m.glass,.137,.141,.055,0,.938,.207*end,.012);
    box(slider,m.glass,.033,.15,.114,.182*s,.93,0,.011);
    // The ram shortens into the upper casing as the shoe is stowed.
    const strut=group(slider,'Jack'+suffix);
    box(strut,m.navy,.241,1,.228,0,.5,0,.016);
    box(strut,m.steel,.103,1,.233,0,.5,0,.008);
    shell(lower,m.navy,[
      [0,.665,-.313,.313,.071],[.05,.681,-.322,.322,.074],
      [.176,.548,-.256,.256,.066]
    ]);
    shell(lower,m.ivory,[
      [.162,.524,-.247,.247,.046],[.325,.48,-.225,.225,.04],
      [.365,.429,-.204,.204,.038]
    ]);
    box(lower,m.gold,.339,.081,.323,0,.38,0,.019);
    batch(slider); batch(strut); batch(lower);
    jacks.push({s,slider,strut,lower});
  }
  return function brace(spread,down,lift) {
    for(const {s,slider,strut,lower} of jacks) {
      slider.position.x=s*(1.132+.503*spread);
      lower.position.y=.329*(1-down)-lift;
      strut.position.y=lower.position.y+.379;
      strut.scale.y=.839-strut.position.y;
    }
  };
}

function crossPin(parent,m,x,y,z,r,s) {
  const bearing=(mat,offset,rad,depth)=>{
    cylinder(parent,mat,rad,rad,depth,x+s*offset,y,z,16).rotation.z=Math.PI/2;
  };
  bearing(m.dark,0,r,.151);
  bearing(m.gold,.084,r*.966,.113);
  bearing(m.navy,.144,r*.684,.044);
  bearing(m.amber,.173,r*.402,.043);
  bearing(m.gold,.193,r*.339,.039);
}

function makeTurntable(parent,m) {
  const table=group(parent,'SlewBearing',0,BEARING,CRANE_SILL);
  cylinder(table,m.navy,.577,.606,.091,0,.067,0,20);
  box(table,m.gold,.631,.213,.562,0,.177,.115,.047);
  for (const s of SIGNS) {
    plate(table,m.gold,s*.314-.071,s*.314+.071,
      [[.081,.351],[.343,.351],[.844,-.427],[.874,-.589],[.669,-.742],
        [.472,-.691],[.137,-.263],[.081,-.248]]);
    crossPin(table,m,s*.333,.733,-.562,.27,s);
  }
  box(table,m.navy,.844,.419,.718,0,.408,-.889,.052);
  shell(table,m.ivory,[
    [.308,.897,-1.479,-.757,.083],[.442,1.032,-1.528,-.698,.104],
    [.899,1.032,-1.528,-.698,.104],[1.034,.827,-1.404,-.774,.087]
  ]);
  for(const s of SIGNS) {
    for(const z of [-.987,-1.253]) {
      box(table,m.dark,.052,.213,.163,s*.52,.672,z,.012);
    }
  }
  box(table,m.navy,.418,.041,.37,0,1.043,-1.113,.02);
  box(table,m.dark,.783,.308,.089,0,.654,-1.519,.021);
  for(const y of [.57,.663,.756]) box(table,m.steel,.686,.027,.066,0,y,-1.571,.007);
  batch(table);
  return table;
}

function makeOutreach(table,m) {
  const boom=group(table,'MainBoom',0,.733,-.562);
  const inner=group(boom,'TelescopicJib');
  const head=group(inner,'CraneTip',0,0,3.952);
  const hoist=group(head,'HookBlock');
  const cables=group(head,'WireRopes');
  box(boom,m.navy,.591,.521,.667,0,0,.041,.072);
  box(boom,m.gold,.438,.493,3.142,0,-.035,1.537,.05);
  box(boom,m.amber,.402,.065,2.841,0,-.249,1.659,.012);
  box(boom,m.dark,.319,.121,3.203,0,.234,1.576,.019);
  box(boom,m.gold,.403,.136,3.307,0,.341,1.642,.029);
  for(const s of SIGNS) {
    crossPin(boom,m,s*.212,-.017,3.045,.309,s);
    box(boom,m.ore,.029,.048,2.465,s*.217,.153,1.614,.009);
  }
  box(inner,m.gold,.315,.414,2.73,0,-.003,2.598,.032);
  box(inner,m.navy,.276,.12,2.639,0,.229,2.622,.017);
  box(inner,m.gold,.347,.108,2.745,0,.326,2.632,.024);
  for(const s of SIGNS) {
    plate(inner,m.gold,s*.181-.061,s*.181+.061,[
      [-.288,3.656],[-.281,4.136],[.192,4.136],[.401,3.895],[.39,3.594],[-.149,3.594]
    ]);
  }
  cylinder(inner,m.navy,.238,.238,.374,0,.05,3.893,18).rotation.z=Math.PI/2;
  for(const s of SIGNS) {
    cylinder(inner,m.amber,.113,.113,.058,s*.238,.05,3.893,14).rotation.z=Math.PI/2;
    cylinder(inner,m.gold,.082,.082,.048,s*.259,.05,3.893,14).rotation.z=Math.PI/2;
  }
  box(head,m.gold,.373,.376,.329,0,-.102,.077,.044);
  box(head,m.dark,.303,.151,.271,0,-.247,-.01,.016);
  for(const x of [-.132,.132]) {
    cylinder(cables,m.dark,.022,.022,1,x,-.5,0,8);
  }
  box(hoist,m.navy,.434,.353,.265,0,0,0,.043);
  headlamps(hoist,m,0,.014,.117,.298,.231);
  for(const s of SIGNS) box(hoist,m.gold,.026,.146,.118,s*.22,0,0,.006);
  const swivel=group(hoist,'SafetyHook');
  cylinder(swivel,m.gold,.067,.067,.243,0,-.243,0,10);
  const hook = new T.Mesh(new T.TorusGeometry(.183,.069,8,18,1.5*Math.PI),m.gold);
  hook.position.y=-.516;
  hook.rotation.z=Math.PI/2;
  swivel.add(hook);
  cylinder(swivel,m.gold,.034,.069,.103,.174,-.473,0,8).rotation.z=.174;
  batch(boom); batch(inner); batch(head); batch(cables); batch(hoist); batch(swivel);

  // A short variable-length hydraulic ram beneath the first boom section.
  const ram=group(table,'ElevationCylinder',0,.206,.219);
  cylinder(ram,m.navy,.125,.139,.563,0,.245,0,10);
  cylinder(ram,m.gold,.134,.134,.097,0,.503,0,10);
  const piston=group(ram,'ElevationPiston');
  cylinder(piston,m.steel,.077,.077,.548,0,-.274,0,10);
  cylinder(piston,m.navy,.113,.113,.318,0,0,0,10).rotation.z=Math.PI/2;
  batch(ram); batch(piston);
  const eye=new T.Vector3();
  return function operate(lift,extension,payout,swing) {
    boom.rotation.x=-.443-.33*lift;
    inner.position.z=1.398*extension;
    head.rotation.x=-boom.rotation.x+swing;
    hoist.position.y=-.837-3.075*payout;
    swivel.rotation.y=-table.rotation.y+.16*swing;
    cables.position.y=-.271;
    cables.scale.y=-hoist.position.y-.35;
    eye.set(0,-.257,1.057).applyQuaternion(boom.quaternion).add(boom.position).sub(ram.position);
    ram.rotation.x=Math.atan2(eye.z,eye.y);
    piston.position.y=eye.length();
  };
}

export default function create(m) {
  const root=new T.Group();
  root.name='ConstructionRig';
  const chassis=group(root,'LevellingFrame');
  const turn=runningGear(chassis,m);
  makeCarrier(chassis,m);
  makeCab(chassis,m);
  const brace=makeJacks(chassis,m);
  const table=makeTurntable(chassis,m);
  const operate=makeOutreach(table,m);

  // A complete drive–deploy–stow cycle. Each phase is a continuous function
  // of the requested time so the parent may seek or reverse it without drift.
  function update(t,build=1,motion=1) {
    const f=((t/6)%1+1)%1;
    const step=(a,b)=>T.MathUtils.smootherstep(f,a,b);
    const pulse=(a,b,c,d)=>(step(a,b)-step(c,d))*motion;
    const spread=pulse(.065,.188,.841,.952);
    const down=pulse(.151,.236,.777,.858);
    const level=pulse(.236,.28,.732,.777);
    const elevated=pulse(.226,.417,.595,.773);
    const outreach=pulse(.303,.457,.559,.717);
    const payout=pulse(.397,.512,.543,.641);
    const slew=pulse(.292,.487,.579,.73);
    const swing=.036*Math.sin(TAU*6*f)*pulse(.301,.459,.64,.815)
      +.061*Math.sin(TAU*2*f)*(1-motion);
    const lift=.074*level;
    chassis.position.y=lift;
    turn(TAU*(step(0,.101)+step(.927,1))*motion);
    brace(spread,down,lift);
    table.rotation.y=-.992*slew;
    operate(elevated,outreach,payout,swing);
  }
  update(0);
  return {root,update};
}
