import * as T from 'three';
import {
  joint, finish, loft, ring, block, round, inlay, helmet, suit, arm, leg, limbSolver
} from './scout.js';

const { sin, cos, PI } = Math;

function flightSuit(pelvis,chest,m) {
  suit(pelvis,chest,m);
  loft(chest,m.ivory,[
    ring(.178,.099,.038,0,.190),ring(.205,.126,.046,0,.195),
    ring(.350,.179,.052,0,.197),ring(.421,.150,.045,0,.150)
  ]);
  block(chest,m.amber,0,.306,.246,.160,.077,.030,.010);
  block(chest,m.glass,0,.306,.260,.137,.052,.018,.007);
  block(pelvis,m.ivory,0,.065,.173,.134,.078,.042,.013);
  loft(pelvis,m.teamDark,[
    ring(-.078,.093,.114,0,.003),ring(-.012,.165,.143),
    ring(.028,.152,.133)
  ]);
  for (const s of [-1,1]) {
    block(pelvis,m.navy,s*.185,.061,.118,.114,.154,.114,.018);
    block(pelvis,m.rubber,s*.185,.078,.170,.104,.014,.022,.004);
    block(pelvis,m.navy,s*.258,.056,.019,.076,.145,.127,.018);
    round(chest,m.dark,s*.273,.394,0,[[-.062,.119],[.027,.127],[.061,.096]],10,true);
  }
}

function dorsalFrame(chest,m) {
  const frame=joint(chest,'FlightFrame',0,.386,-.276);
  block(frame,m.navy,0,-.054,.057,.401,.484,.190,.034);
  block(frame,m.ivory,0,-.023,-.024,.422,.480,.175,.038);
  block(frame,m.team,0,-.016,-.113,.326,.335,.059,.022);
  block(frame,m.dark,0,-.093,-.139,.234,.079,.037,.010);
  block(frame,m.glass,0,-.093,-.159,.172,.034,.012,.005);
  for (const s of [-1,1]) {
    block(frame,m.white,s*.038,.060,-.146,.052,.116,.012,.004);
    block(frame,m.navy,s*.301,-.038,-.024,.261,.195,.159,.024);
    block(frame,m.ivory,s*.278,-.010,-.087,.151,.123,.079,.021);
    round(frame,m.dark,s*.332,.007,-.029,[[-.059,.126],[.059,.126]],12,true);
    round(frame,m.steel,s*.327,-.150,-.014,[[-.096,.038],[.096,.038]],8,true);
  }
  return frame;
}

function liftPod(frame,m,s,label) {
  const pod=joint(frame,label+'_Turbine',s*.503,0,-.036);
  const barrel=(material,profile)=>round(pod,material,0,0,0,profile,12);
  barrel(m.navy,[[-.177,.132],[-.106,.145],[.152,.151],[.213,.135]]);
  barrel(m.team,[[-.273,.125],[-.262,.150],[-.205,.155],[-.073,.143],[-.059,.135]]);
  barrel(m.teamDark,[[.086,.142],[.103,.164],[.118,.167]]);
  barrel(m.team,[[.113,.167],[.140,.171],[.277,.153],[.296,.14]]);
  barrel(m.ivory,[[.289,.123],[.310,.145],[.359,.119],[.373,.10]]);
  barrel(m.dark,[[.369,.077],[.389,.074],[.405,.052]]);
  barrel(m.steel,[[.401,.047],[.416,.046]]);
  barrel(m.navy,[[.402,.032],[.552,.028]]);
  barrel(m.gold,[[.533,.032],[.629,.032],[.641,.027]]);
  for (const sign of [-1,1]) {
    block(pod,m.navy,0,.022,sign*.136,.175,.143,.054,.014);
    block(pod,m.glass,0,.023,sign*.161,.135,.080,.022,.007);
  }
  block(pod,m.dark,s*.136,.023,0,.038,.152,.129,.014);
  block(pod,m.glass,s*.153,.023,0,.016,.075,.095,.006);
  barrel(m.dark,[[-.325,.108],[-.311,.125],[-.260,.127]]);
  barrel(m.glass,[[-.332,.120],[-.302,.132],[-.293,.128]]);
  barrel(m.navy,[[-.362,.094],[-.349,.116],[-.327,.119]]);
  barrel(m.gold,[[-.368,.078],[-.350,.088]]);
  const flame=joint(pod,label+'_Exhaust',0,-.359,0);
  // Faceted diorama-style thrust. The brighter core stands proud on both
  // faces, then retracts inside the nozzle in standby.
  const plume=round(flame,m.oreLight,0,0,0,[
    [-.401,.003],[-.208,.055],[-.153,.085],[-.093,.096],[-.004,.060]
  ],12);
  for(const sign of [-1,1]) {
    inlay(flame,m.light,plume,[
      (x,y,z)=>sign*z-.024,(x,y)=>-y-.006,
      (x,y)=>.291*(.277+y)+x,(x,y)=>.291*(.277+y)-x,
      (x,y)=>.031-.262*y+x,(x,y)=>.031-.262*y-x
    ],[0,0,sign*.0013]);
  }
  return {pod,flame};
}

function glove(chest,m,s,label) {
  const hand=joint(chest,label+'_Glove');
  const along=profile=>s===1 ? profile : [...profile].reverse().map(([u,r])=>[-u,r]);
  round(hand,m.rubber,0,0,0,along([[-.033,.066],[.032,.067],[.051,.053]]),10,true);
  block(hand,m.navy,s*.063,0,0,.130,.156,.097,.031);
  block(hand,m.dark,s*.077,0,.042,.081,.109,.022,.010);
  const fingers=[];
  for(let i=0;i<4;i++) {
    const finger=joint(hand,label+'_Digit'+i,s*.103,(i-1.5)*.034,0);
    const length=[.100,.139,.151,.130][i];
    round(finger,m.navy,0,0,0,along([
      [-.016,.021],[.014,.026],[length-.023,.023],[length-.007,.018],[length,.009]
    ]),8,true);
    fingers.push(finger);
  }
  const thumb=joint(hand,label+'_Thumb',s*.041,-.030,.036);
  round(thumb,m.navy,0,0,0,along([[-.019,.026],[.050,.033],[.094,.029],[.108,.014]]),8,true);
  thumb.rotation.set(-.17,-s*1.014,-s*.263,'YXZ');
  return {hand,fingers};
}

function flightLimb(root,chest,frame,m,s) {
  const label=s===1?'Left':'Right';
  const sleeve=arm(chest,{...m,navy:m.teamDark},s,label);
  sleeve.pad.scale.set(.82,.86,.883);
  sleeve.pad.position.set(s*.28,.418,0);
  round(sleeve.lower,m.ivory,0,0,0,[[-.207,.091],[-.185,.105],[-.074,.104],[-.055,.093]],10);
  round(sleeve.lower,m.teamDark,0,0,0,[[-.071,.106],[-.051,.106]],10);
  const lower=leg(root,m,s,label);
  loft(lower.thigh,m.ivory,[
    ring(-.197,.114,.131,0,.006),ring(-.188,.127,.141,0,.008),
    ring(-.066,.128,.137,0,.008),ring(-.042,.104,.108,0,.013)
  ]);
  // Blue flex pad between the two ivory leg shells.
  block(lower.thigh,m.team,0,-.268,.111,.139,.113,.086,.023);
  return {...sleeve,...lower,...glove(chest,m,s,label),...liftPod(frame,m,s,label)};
}

export default function create(m) {
  const root=joint(null,'Jetpack_Root');
  const pelvis=joint(root,'Hips',0,.721,0), chest=joint(pelvis,'Spine');
  const head=joint(chest,'Helmet',0,.756,.026);
  head.scale.set(.95,1,.97);
  flightSuit(pelvis,chest,m);
  helmet(head,m);
  const frame=dorsalFrame(chest,m);
  const limbs=[-1,1].map(s=>flightLimb(root,chest,frame,m,s));
  finish(root,new Map(Object.entries(m).map(([k,v])=>[v,k])));
  const solve=limbSolver(), target=new T.Vector3();
  function update(t,build=1,motion=1) {
    const a=t*PI/3, fly=motion, grounded=1-fly, opening=sin(fly*PI);
    const breath=.005*sin(2*a), bank=sin(a)*fly;
    const heave=sin(2*a+.30), kick=cos(2*a-.8);
    const altitude=fly*(.362+.061*heave+.016*sin(4*a));
    pelvis.position.set(.028*bank,.721+altitude+breath,.011*fly*sin(2*a));
    pelvis.rotation.set(-.073*fly,.061*fly*sin(a+.65),-.071*bank,'YXZ');
    chest.position.y=breath;
    chest.rotation.set(.011+.028*heave*fly,.043*sin(a-.21),.026*bank+.012*grounded*sin(a),'YXZ');
    head.rotation.set(-.033+.115*fly+.041*fly*sin(2*a+.4),
      .16*sin(a-.1)-.058*sin(2*a),.059*bank,'YXZ');
    for (const l of limbs) {
      const s=l.s, near=s===1;
      l.boot.position.set(s*(.220-.056*fly)+.041*bank,
        .140+altitude+fly*((near ? .080 : .188)+.021*s*kick),
        -.026*s*grounded+fly*((near ? .265 : .044)+.029*s*sin(2*a)));
      l.boot.rotation.set(fly*(.753-.051*s+.093*s*kick),s*(.175-.095*fly),.069*bank,'YXZ');
      target.copy(l.socket).applyQuaternion(pelvis.quaternion).add(pelvis.position);
      solve(l.thigh,l.shin,target,l.boot.position,l.pole,.316,.296);
      // Move the arms forward before spreading them to clear both pods.
      l.hand.position.set(s*(.467+.274*fly),.006+.354*fly+.031*s*bank+.019*heave*fly,
        .078-.065*fly+.014*fly*cos(a+.2*s)+.13*opening);
      l.hand.rotation.set(-.12+.14*fly*sin(2*a),-s*(.22-.24*fly),
        -1.072*s*grounded+.09*bank+.071*fly*sin(2*a+.9*s),'YXZ');
      l.fingers.forEach((finger,i)=>{
        finger.rotation.set(0,-s*(grounded*.92+.111+.045*sin(3*a+i)),
          s*(i-1.5)*(.063+.232*fly+.02*sin(2*a+i)),'ZYX');
      });
      l.poleArm.set(s*(.91-.7*fly),-.37-.58*fly,-.75+.59*fly+.27*opening);
      solve(l.upper,l.lower,l.shoulder,l.hand.position,l.poleArm,.235,.249);
      l.pad.rotation.set(0,0,s*(.042+.292*fly+.082*s*bank));
      l.pod.rotation.set(-.045*fly+.076*fly*sin(2*a-.26),0,s*(.020+.064*fly)+.055*bank);
      const plume=.97+.088*sin(13*a+.73*s)+.052*cos(19*a+1.65*s)-.093*heave;
      const radius=.72+.25*fly+.033*sin(16*a+s);
      l.flame.scale.set(radius,.0001+fly*plume,radius);
      l.flame.rotation.set(.068*fly*sin(7*a+s),0,.063*fly*cos(9*a+s));
    }
  }
  update(0,1,1);
  return {root,update};
}
