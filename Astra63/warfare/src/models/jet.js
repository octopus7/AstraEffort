import * as T from 'three';
import { group } from '../kit.js';
import { panels, station } from './vtol.js';

// B-mobility, lower right. Shared airframe panel builder, independent rig.
const TAU = 2 * Math.PI;
const hands = [-1, 1];
const wingTop = u => .708 - (u - .5) * .069;

function hull(p,m) {
  const {loft,block,face} = p;
  loft(m.navy, [
    station(-1.931,.386,.28,.759,.086,.074),
    station(-1.436,.518,.173,.769,.071,.142),
    station(.812,.484,.185,.593,.07,.145),
    station(1.721,.286,.273,.505,.08,.087)
  ]);
  loft(m.ivory,[
    station(-1.719,.405,.397,.893,.082,.095),
    station(-1.224,.54,.297,.93,.101,.094),
    station(.431,.551,.294,.978,.119,.103),
    station(1.072,.462,.272,.902,.16,.084),
    station(1.93,.269,.269,.686,.125,.072)
  ]);
  loft(m.navy,[
    station(1.922,.271,.267,.688,.126,.073),
    station(2.429,.135,.264,.47,.06,.047),
    station(2.5,.111,.272,.419,.031,.027)
  ]);
  loft(m.team,[
    station(-1.954,.326,.537,.995,.065,.073),
    station(-1.535,.454,.624,1.174,.112,.11),
    station(-1.276,.473,.64,1.22,.086,.109),
    station(-.292,.463,.667,1.22,.075,.107),
    station(.169,.408,.768,1.149,.101,.069)
  ]);
  for(const s of hands) {
    const x=.112*s;
    face(m.white,[
      [x-.105,1.224,-.385],[x+.014,1.224,-.385],
      [x+.105,1.224,-1.074],[x-.014,1.224,-1.074]
    ]);
    // Slotted amber sidelights follow the chamfered white nose panels.
    const yaw=s*Math.atan2(.858,.193);
    const lens=(mat,d,w,h,b) => block(mat,[
      s*.3655 + Math.sin(yaw)*d,.489,1.501+Math.cos(yaw)*d
    ],[w,h,b],.009,0,yaw);
    lens(m.navy,.001,.548,.147,.015);
    lens(m.amber,.013,.505,.116,.015);
    lens(m.glass,.023,.464,.081,.012);
    block(m.navy,[s*.523,.585,.852],[.115,.38,.295],.025,.03,s*.15);
    block(m.dark,[s*.587,.589,.85],[.017,.229,.125],.005,.006,s*.15);
    for(const z of [-.436,-.273]) {
      block(m.navy,[s*.546,.782,z],[.016,.041,.098],.003);
    }
  }
}

function canopy(p,m) {
  // Loft a compound curve across the raised cockpit. The middle strip is a
  // brighter material, so highlights read even in an unlit thumbnail.
  const data=[
    [-.209,.313,1.073,1.222],
    [-.035,.359,1.041,1.339],
    [ .269,.377,1.018,1.421],
    [ .646,.356,.994,1.416],
    [ .988,.318,.954,1.307],
    [1.282,.246,.897,1.119],
    [1.526,.135,.831,.899]
  ];
  const arch=([z,width,base,top],padding) => {
    const pts=[];
    for (let i=0; i<=10; i++) {
      const a=i*Math.PI/10;
      pts.push([Math.cos(a)*(width+padding),base+Math.sin(a)*(top+padding-base),z]);
    }
    pts.push([-width-padding,base-.119,z],[width+padding,base-.119,z]);
    return pts;
  };
  for(let i=1; i<data.length; i++) {
    const back=arch(data[i-1],0), fore=arch(data[i],0);
    for(let k=0;k<10;k++) {
      const mat = k===6 ? m.oreLight : (k===0||k>2 ? m.glass : m.gold);
      p.face(mat,[back[k],back[k+1],fore[k+1],fore[k]]);
    }
  }
  const lower=[...data,[1.577,.118,.822]].map(([z,width,base])=>[
    [-width-.044,base-.132,z],[width+.044,base-.132,z],
    [width+.044,base+.007,z],[-width-.044,base+.007,z]
  ]);
  p.loft(m.navy,lower);
  p.loft(m.navy,[
    arch([-.233,.319,1.022,1.232],.025),
    arch([-.165,.33,1.006,1.297],.041),
    arch([-.097,.344,1.005,1.311],.026)
  ]);
  p.face(m.glass,arch(data.at(-1),0));
}

// A swept, tapered wing plate. All vertices share a single dihedral plane.
// Coordinates are absolute [distance from centerline, longitudinal position].
function plate(p,mat,s,poly,top,depth,offset=[0,0,0]) {
  const uc=poly.reduce((n,a)=>n+a[0],0)/poly.length;
  const zc=poly.reduce((n,a)=>n+a[1],0)/poly.length;
  const section=(y,k)=>{
    const pts=poly.map(([a,b])=>{
      const u=uc+(a-uc)*k;
      return [s*u-offset[0],wingTop(u)+y-offset[1],zc+(b-zc)*k-offset[2]];
    });
    return s>0 ? pts : pts.reverse();
  };
  p.loft(mat,[
    section(top-depth,.958),section(top-depth+.031,1),
    section(top-.016,1),section(top,.978)
  ]);
}

function wing(p,m,s) {
  const leading = u=>1.076-.751*u;
  const inner=.419, tip=2.133;
  const frontA=leading(inner), frontB=leading(tip);
  plate(p,m.navy,s,[
    [inner-.007,frontA-.031],[tip-.012,frontB-.018],[tip-.012,-1.21],[inner-.007,-1.21]
  ],-.062,.132);
  plate(p,m.team,s,[
    [inner,frontA-.191],[tip,frontB-.191],[tip,-1.216],[inner,-1.216]
  ],0,.13);
  plate(p,m.ivory,s,[
    [inner-.011,frontA],[tip+.004,frontB],[tip+.004,frontB-.201],[inner-.011,frontA-.201]
  ],.012,.16);
  plate(p,m.ivory,s,[
    [tip-.003,frontB],[2.353,-.732],[2.45,-.861],[2.45,-1.385],
    [tip-.003,-1.431]
  ],.018,.176);
  plate(p,m.ivory,s,[
    [inner-.016,-1.203],[1.045,-1.203],[1.045,-1.592],[inner-.016,-1.669]
  ],.003,.163);
  plate(p,m.ivory,s,[
    [1.937,-1.207],[tip-.007,-1.207],[tip-.007,-1.431],[1.937,-1.452]
  ],.006,.158);
  // The insignia sits on the same inclined plane as the upper skin.
  for(const u of [1.269,1.472]) {
    const corners=[
      [u-.105,-.421],[u+.012,-.421],[u+.105,-.986],[u-.012,-.986]
    ].map(([x,z])=>[s*x,wingTop(x)+.004,z]);
    p.face(m.white,s>0?corners:corners.reverse());
  }
  for(const u of [1.173,1.815]) {
    p.block(m.navy,[s*u,wingTop(u)-.084,-1.223],[.124,.079,.128],.017,.016);
  }

  // Intake rim, recessed dark throat and a bright inset panel, all facing
  // diagonally outwards. The outer shell runs back into the swept wing.
  const angle=s*.489, offset=.899*s;
  function aperture(w,h,d,c) {
    const ring=station(0,w,-h,h,c,c);
    return ring.map(([x,y])=>[
      offset+Math.cos(angle)*x+Math.sin(angle)*d,
      .601+y,
      .571-Math.sin(angle)*x+Math.cos(angle)*d
    ]);
  }
  const bands=[
    [m.ivory,aperture(.317,.144,-.413,.051)],
    [m.ivory,aperture(.389,.216,-.093,.083)],
    [m.ivory,aperture(.352,.179,.025,.066)],
    [m.ivory,aperture(.287,.125,.025,.048)],
    [m.navy,aperture(.242,.109,-.037,.043)],
    [m.dark,aperture(.218,.097,-.068,.034)],
    [m.amber,aperture(.178,.075,-.068,.028)],
    [m.glass,aperture(.140,.057,-.057,.018)]
  ];
  p.face(m.ivory,[...bands[0][1]].reverse());
  for(let i=1;i<bands.length;i++) {
    const [mat,b]=bands[i], a=bands[i-1][1];
    for(let j=0; j<a.length; j++) {
      const k=(j+1)%a.length;
      p.face(mat,[a[j],a[k],b[k],b[j]]);
    }
  }
  p.face(m.glass,bands.at(-1)[1]);
}

function engine(p,m,s) {
  const x=.693*s;
  const at=(z,r,base,top,c1,c2)=>station(z,r,base,top,c1,c2).map(([u,y,w])=>[u+x,y,w]);
  p.loft(m.navy,[
    at(-1.966,.301,.338,.958,.104,.105),
    at(-.774,.317,.291,.902,.121,.131),
    at(-.521,.23,.325,.697,.099,.116),
    at( .167,.173,.4,.582,.071,.079)
  ]);
  p.loft(m.ivory,[
    at(-1.881,.283,.639,1.034,.074,.051),
    at(-1.607,.331,.615,1.129,.076,.057),
    at(-.818,.331,.614,1.129,.076,.057),
    at(-.607,.264,.675,.94,.055,.05)
  ]);
  p.block(m.navy,[s*1.005,.786,-1.235],[.118,.252,.602],.042,.034);
  const ring=(z,r)=>{
    const pts=[];
    for(let i=0;i<20;i++) {
      const a=(i+.5)*TAU/20;
      pts.push([x+r*Math.cos(a),.677+r*Math.sin(a),z]);
    }
    return pts;
  };
  const bands=[
    [m.dark,ring(-2.289,.178)],
    [m.amber,ring(-2.321,.205)],
    [m.navy,ring(-2.5,.23)],
    [m.navy,ring(-2.5,.294)],
    [m.navy,ring(-2.465,.334)],
    [m.navy,ring(-2.318,.334)],
    [m.gold,ring(-2.291,.318)],
    [m.gold,ring(-2.167,.318)],
    [m.navy,ring(-2.145,.345)],
    [m.navy,ring(-1.774,.345)]
  ];
  p.face(m.glass,[...bands[0][1]].reverse());
  for(let i=1;i<bands.length;i++) {
    const [material,b]=bands[i], a=bands[i-1][1];
    for(let k=0;k<a.length;k++) {
      const j=(k+1)%a.length;
      p.face(material,[a[k],a[j],b[j],b[k]]);
    }
  }
}

function tail(p,m,s,body,label) {
  const base = new T.Vector3(s*.744,1.115,-1.621);
  const axis = new T.Vector3(s*.079,.894,-.332);
  function slice(y,front,rear,w) {
    const x=base.x+axis.x*(y-base.y)/axis.y;
    return [[x-w,y,front],[x+w,y,front],[x+w,y,rear],[x-w,y,rear]];
  }
  p.loft(m.team,[
    slice(1.093,-.862,-1.613,.085),
    slice(1.267,-.862,-1.677,.085),
    slice(2.009,-1.517,-1.953,.067)
  ]);
  p.loft(m.ivory,[
    slice(2.004,-1.499,-2.199,.077),
    slice(2.086,-1.575,-2.19,.077),
    slice(2.104,-1.607,-2.16,.053)
  ]);
  p.loft(m.teamDark,[
    slice(1.138,-1.581,-1.684,.048),
    slice(1.964,-1.899,-1.989,.043)
  ]);
  // A true inclined hinge rather than a yaw around the world Y axis.
  const mount=group(body,label+'_FinJoint',base.x,base.y,base.z);
  mount.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize());
  const rudder=group(mount,label+'_Rudder');
  const surfaces=panels(rudder);
  const inv=mount.quaternion.clone().invert();
  const local=ring=>ring.map(pt=>new T.Vector3(...pt).sub(base).applyQuaternion(inv).toArray());
  surfaces.loft(m.team,[
    local(slice(1.127,-1.637,-1.835,.079)),
    local(slice(1.991,-1.958,-2.183,.059))
  ]);
  surfaces.finish();
  return rudder;
}

export default function create(m) {
  const root=new T.Group();
  root.name='Jet';
  const flight=group(root,'Jet_Flight',0,.694,0);
  const body=group(flight,'Jet_Airframe',0,-.694,0);
  const skin=panels(body);
  hull(skin,m);
  canopy(skin,m);
  const gear=group(body,'Jet_Skids');
  const boots=panels(gear);
  boots.side(m.navy,0,.22,[[1.653,.34],[1.411,0],[1.063,0],[.894,.34]],.031);
  const controls=hands.map(s=>{
    const label=s<0?'Jet_Left':'Jet_Right';
    wing(skin,m,s);
    engine(skin,m,s);
    const rudder=tail(skin,m,s,body,label);
    const origin=[s*1.486,wingTop(1.486)-.079,-1.237];
    const flap=group(body,label+'_Aileron',...origin);
    const panel=panels(flap);
    plate(panel,m.ivory,s,[
      [1.059,-1.238],[1.923,-1.238],[1.923,-1.454],[1.059,-1.591]
    ],.001,.154,origin);
    panel.finish();
    boots.side(m.navy,s*.853,.227,[
      [-.083,.451],[-.227,.057],[-.311,0],[-.959,0],[-1.048,.054],[-1.186,.451]
    ],.038);
    return {s,flap,rudder};
  });
  boots.finish();
  skin.finish();

  function update(t, build=1, motion=1) {
    const a=TAU*t/6;
    const u=T.MathUtils.clamp(motion,0,1);
    const bank=Math.sin(a), turn=Math.sin(2*a);
    flight.position.y=.694+u*(.83+.087*turn+.027*Math.sin(3*a));
    flight.rotation.set(-.058*u*turn,.087*u*bank,.19*u*bank,'YXZ');
    gear.position.y=.191*T.MathUtils.smoothstep(u,.08,.79);
    for(const {s,flap,rudder} of controls) {
      flap.rotation.x=u*(s*.231*Math.cos(a)+.093*turn);
      rudder.rotation.y=u*(-.188*turn+.041*bank);
    }
  }
  update(0);
  return {root,update};
}
