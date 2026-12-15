import * as T from 'three';
import { group, box, cylinder } from '../kit.js';
import { part, loft, octagon, shell, batch, insignia, beltSpec, treadGeometry, beltPose } from './tank.js';

const TAU = Math.PI*2;
const signs = [-1,1];
const belt = beltSpec(14,.494,.862,1.256,.195,.070);
const podZ = 1.221;
const turnZ = -.523;

// A clipped, inset panel facing along Z. Use broad planar chamfers to keep
// these silhouettes as readable as the two small square lights on the scout.
function panel(parent,mat,x,y,z,halfWidth,halfHeight,halfDepth,cut,edge=.015) {
  const shape = (e) => octagon(halfWidth-e,e-halfHeight,halfHeight-e,cut-.40*e);
  return part(parent,mat,loft('z',[
    [-halfDepth,shape(edge)],[-halfDepth+edge,shape(0)],
    [halfDepth-edge,shape(0)],[halfDepth,shape(edge)]
  ]),x,y,z);
}

function lamp(parent,m,x,y,z,w,h) {
  box(parent,m.navy,w,h,.055,x,y,z,.022);
  box(parent,m.amber,w-.044,h-.044,.054,x,y,z+.012,.012);
  box(parent,m.glass,w-.067,h-.067,.035,x,y,z+.032,.010);
}

function grille(parent,m,x,y,z,w,d,slots) {
  box(parent,m.navy,w,.125,d,x,y,z,.021);
  const span = d/(slots+1);
  for (let i=0;i<slots;i++) {
    box(parent,m.dark,w*.705,.014,span*.567,x,y+.062,z+span*(i-(slots-1)*.5));
  }
}

function makeRoller(parent,m,large) {
  const wheels = group(parent,parent.name + (large ? '_Hub' : '_Roller'),0,belt.axleY,large ? -.409 : .421);
  for (const sign of signs) {
    const disc = (mat,x,depth,outer,inner=outer,n=12) => {
      const rim=cylinder(wheels,mat,outer,inner,depth,sign*x,0,0,n);
      rim.rotation.z = -sign*Math.PI/2;
    };
    if (large) {
      disc(m.rubber,1.559,.163,.493);
      disc(m.teamDark,1.632,.068,.469);
      disc(m.team,1.667,.062,.418,.465);
      disc(m.navy,1.698,.022,.225,.247);
      disc(m.dark,1.708,.016,.181);
      disc(m.gold,1.720,.041,.125,.149);
    } else {
      disc(m.rubber,1.573,.136,.315);
      disc(m.navy,1.638,.038,.232,.249);
      disc(m.dark,1.659,.014,.155);
      disc(m.navy,1.668,.020,.131);
    }
  }
  batch(wheels);
  return wheels;
}

// The body bridges two short independent pairs of pods. Keep the pad
// geometry shared across both for runtime instancing and GLB deduplication.
function runningGear(root,m) {
  const base=group(root,'Heavy_Frame');
  box(base,m.dark,1.963,.587,3.731,0,.678,0,.117);
  const outline = [];
  for (const end of signs) for (let i=0;i<=10;i++) {
    const a=i*Math.PI/10;
    outline.push([belt.axleY+end*.509*Math.cos(a),end*(belt.wheelbase/2+.509*Math.sin(a))]);
  }
  const pad = treadGeometry(belt);
  const pods = signs.map(end => {
    const track=group(root,end>0?'Heavy_ForePair':'Heavy_AftPair',0,0,end*podZ);
    for (const side of signs) {
      const x = side*belt.offset;
      part(base,m.dark,loft('x',[[x-.350,outline],[x+.350,outline]]),0,0,end*podZ);
    }
    const large = makeRoller(track,m,true);
    const small = makeRoller(track,m,false);
    const shoes=Array.from({length:belt.links},(_,i)=>{
      const shoe=part(track,m.navy,pad);
      shoe.name=track.name+'_Belt_'+i;
      shoe.castShadow=shoe.receiveShadow=true;
      return shoe;
    });
    return {large,small,shoes};
  });
  batch(base);
  return pods;
}

function fender(parent,m,x,z,front) {
  // A raised centre and two folded shoulders over each tread.
  const stations = [
    [-.960,1.113,.884],[-.733,1.496,1.091],[-.609,1.603,1.258],
    [.317,1.603,1.258],[.914,1.142,.920],[.941,1.070,.984]
  ];
  const hood = stations.map(([d,top,bottom]) => [d,octagon(.438,bottom,top,Math.min(.068,(top-bottom)*.38))]);
  const lining = stations.map(([d,,bottom]) => [d*.972,octagon(.423,bottom-.094,bottom+.055,.032)]);
  const cradle = stations.map(([d,,bottom]) => [d*.937,octagon(.365,bottom-.211,bottom+.030,.037)]);
  part(parent,m.ivory,loft('z',hood),x,0,z);
  part(parent,m.navy,loft('z',lining),x,0,z);
  part(parent,m.dark,loft('z',cradle),x,0,z);
  if (front) {
    grille(parent,m,x,1.631,z-.114,.408,.604,3);
    // Recessed amber shoulder lamps follow the rake of the leading edge.
    const tilt=.657;
    for (const [material,w,h,d,outset] of [
      [m.navy,.567,.061,.279,.006],
      [m.amber,.454,.049,.172,.034],
      [m.glass,.413,.046,.139,.049]
    ]) {
      box(parent,material,w,h,d,x,1.365+Math.cos(tilt)*outset,z+.625+Math.sin(tilt)*outset,.012).rotation.x=tilt;
    }
  } else {
    box(parent,m.navy,.349,.104,.659,x,1.637,z-.117,.020);
    box(parent,m.gold,.203,.055,.506,x,1.684,z-.117,.012);
    box(parent,m.glass,.159,.038,.442,x,1.704,z-.117,.012);
    box(parent,m.dark,.427,.082,.231,x,1.315,z-.855,.017).rotation.x=-1.035;
    box(parent,m.red,.293,.069,.129,x,1.341,z-.909,.015).rotation.x=-1.035;
  }
}

function coachwork(root,m) {
  const body=group(root,'Heavy_Suspension');
  shell(body,m.navy,[
    [.388,.662,-1.815,1.852,.086],
    [.596,.802,-1.946,1.969,.095],
    [1.108,.806,-1.788,1.851,.096]
  ]);
  shell(body,m.ivory,[
    [.768,.695,-1.756,1.917,.054],
    [.928,.764,-1.911,2.012,.076],
    [1.198,.750,-1.877,1.953,.081],
    [1.429,.699,-1.606,1.619,.094],
    [1.476,.656,-1.556,1.544,.078]
  ]);
  shell(body,m.navy,[
    [1.394,.583,-1.774,1.698,.093],
    [1.545,.572,-1.655,1.482,.102],
    [1.589,.515,-1.590,1.425,.080]
  ]);
  box(body,m.navy,.362,.088,.552,0,1.421,1.599,.025).rotation.x=.525;
  // Two arms around the central recessed intake.
  panel(body,m.navy,0,.788,1.988,.291,.196,.060,.054);
  panel(body,m.dark,0,.797,2.026,.230,.140,.043,.045);
  for (const side of signs) {
    box(body,m.navy,.396,.037,.034,0,.793+side*.058,2.073,.007);
    panel(body,m.gold,side*.511,.595,1.994,.090,.184,.105,.026);
    lamp(body,m,side*.496,1.075,1.979,.314,.249);
    part(body,m.ivory,loft('z',[
      [1.381,octagon(.183,1.387,1.550,.034)],
      [1.525,octagon(.194,1.358,1.539,.038)],
      [1.899,octagon(.201,1.125,1.302,.040)],
      [1.955,octagon(.196,1.123,1.211,.026)]
    ]),side*.438,0,0);
    box(body,m.dark,.471,.581,.645,side*1.033,.902,0,.102);
    box(body,m.ivory,.193,.389,.390,side*1.274,.940,0,.062);
    box(body,m.navy,.045,.243,.228,side*1.370,.940,0,.035);
    fender(body,m,side*belt.offset,podZ,true);
    fender(body,m,side*belt.offset,-podZ,false);
    box(body,m.steel,.132,.142,.082,side*.563,.598,-1.954,.029);
    panel(body,m.navy,side*.487,1.063,-1.899,.138,.120,.065,.033);
    box(body,m.red,.172,.103,.042,side*.487,1.064,-1.976,.022);
  }
  panel(body,m.dark,0,1.079,-1.901,.315,.185,.068,.039);
  for(let k=-1;k<=1;k++) box(body,m.navy,.498,.043,.046,0,1.079+.091*k,-1.972,.009);
  cylinder(body,m.sand,.746,.816,.113,0,1.609,turnZ,12);
  cylinder(body,m.dark,.704,.733,.153,0,1.710,turnZ,12);
  batch(body);
  return body;
}

function twinHead(body,m) {
  const cap=group(body,'Heavy_TwinHead',0,1.713,turnZ);
  shell(cap,m.teamDark,[
    [.015,.792,-1.155,1.16,.162],
    [.135,.906,-1.199,1.26,.142]
  ]);
  shell(cap,m.team,[
    [.125,.903,-1.199,1.260,.142],
    [.629,.925,-1.199,1.260,.182],
    [.824,.817,-1.107,1.165,.150],
    [.850,.781,-1.079,1.141,.142]
  ]);
  for (const s of signs) {
    const width=y=>.903+(y-.125)*.022/.504;
    insignia(cap,m,s,width(.190),width(.593),.190,.593,-.210,.203,.245);
    // The ivory lamp pods sit clear of the moving twin front cylinders.
    panel(cap,m.ivory,s*.994,.318,.910,.239,.215,.497,.066,.020);
    lamp(cap,m,s*.994,.319,1.411,.334,.243);
    panel(cap,m.dark,s*.401,.448,1.234,.357,.344,.097,.099);
    box(cap,m.team,.535,.042,1.070,s*.390,.850,.601,.015);
    panel(cap,m.navy,s*.591,.488,-1.198,.273,.301,.251,.077);
    panel(cap,m.ivory,s*.591,.749,-1.222,.269,.188,.253,.061);
    box(cap,m.dark,.053,.191,.241,s*.862,.418,-1.239,.025);
    box(cap,m.red,.256,.109,.051,s*.592,.480,-1.464,.010);
    box(cap,m.navy,.231,.107,.231,s*.591,.973,-1.248,.015);
  }
  shell(cap,m.ivory,[
    [.847,.689,-1.088,.271,.097],
    [.937,.655,-1.016,.213,.095]
  ]);
  const raised=shell(cap,m.ivory,[
    [.844,.375,-.968,.339,.064],
    [1.050,.328,-.907,.221,.053],
    [1.097,.292,-.873,.160,.051]
  ]);
  raised.position.x=-.315;
  box(cap,m.navy,.557,.161,.093,-.315,.949,.287,.021).rotation.x=-.519;
  for (const s of signs) {
    box(cap,m.glass,.171,.088,.067,-.315+s*.115,.963,.333,.013).rotation.x=-.519;
  }
  grille(cap,m,-.315,1.095,-.323,.271,.667,4);
  grille(cap,m,.337,1.001,-.340,.471,.917,4);
  panel(cap,m.navy,0,.577,-1.172,.328,.201,.108,.058);
  for(let i=-2;i<=2;i++) box(cap,m.dark,.059,.228,.057,.116*i,.584,-1.276,.006);
  batch(cap);

  const aerials = signs.map(s=>{
    const mast=group(cap,s>0?'Heavy_RightAerial':'Heavy_LeftAerial',s*.591,1.008,-1.248);
    cylinder(mast,m.navy,.055,.064,.535,0,.255,0,8);
    cylinder(mast,m.gold,.056,.062,.133,0,.581,0,8);
    batch(mast);
    return mast;
  });

  const twin=group(cap,'Heavy_TwinFace',0,.446,1.201);
  for (const s of signs) {
    const x=s*.401;
    panel(twin,m.ivory,x,0,.217,.310,.297,.182,.082,.020);
    const ring=(mat,r1,r2,z,d) => {
      cylinder(twin,mat,r1,r2,d,x,0,z,14).rotation.x=Math.PI/2;
    };
    ring(m.navy,.249,.254,.461,.145);
    ring(m.ivory,.205,.211,1.016,1.011);
    ring(m.gold,.219,.219,1.472,.167);
    ring(m.ivory,.216,.218,1.619,.133);
    ring(m.navy,.190,.214,1.703,.039);
    ring(m.dark,.125,.136,1.730,.021);
  }
  batch(twin);
  return {cap,aerials,twin};
}

export default function create(m) {
  const root = new T.Group();
  root.name='Heavy';
  const pods=runningGear(root,m);
  const body=coachwork(root,m);
  const {cap,aerials,twin}=twinHead(body,m);
  function update(t,build=1,motion=1) {
    const cycle=((t%6)+6)%6/6, phase=TAU*cycle;
    const drive=T.MathUtils.clamp(motion,0,1);
    const roll=cycle*drive;
    for (const {large,small,shoes} of pods) {
      large.rotation.x=TAU*roll*5;
      small.rotation.x=TAU*roll*8;
      for (let i=0;i<belt.links;i++) {
        beltPose(shoes[i],(i+3*roll*belt.links)*belt.pitch,belt);
      }
    }
    body.position.y=drive*.016*Math.sin(phase*8);
    body.rotation.x=drive*.010*Math.sin(phase*6);
    body.rotation.z=drive*.007*Math.sin(phase*4);
    cap.rotation.y=.403*Math.sin(phase) + .059*Math.sin(phase*3);
    twin.rotation.x=.011+.064*Math.sin(phase*2)+.009*drive*Math.sin(phase*8);
    aerials.forEach((mast,i)=>{
      mast.rotation.x=-.042+.048*Math.sin(phase*3+i*.26)+drive*.087*Math.sin(phase*9+i*.67);
      mast.rotation.z=.035*Math.sin(phase*5+i*.36);
    });
  }
  update(0,1,1);
  return {root,update};
}
