import * as T from 'three';
import {
  joint, finish, loft, ring, block, round, inlay, helmet, suit, arm, leg, limbSolver
} from './scout.js';

const {cos,sin,PI,max} = Math;

// Project the insignia onto the actual facets. The three pieces meet
// edge-to-edge instead of stacking coincident white rectangles.
function helmetMark(head,m,surface) {
  const h = (x,y,z)=>.74*y-.67*z-.036;
  for (const [left,right,half] of [[-.036,.036,.116],[-.113,-.036,.036],[.036,.113,.036]]) {
    inlay(head,m.white,surface,[
      x=>x-left,x=>right-x,(x,y,z)=>z-.05,
      (x,y,z)=>half+h(x,y,z),(x,y,z)=>half-h(x,y,z)
    ],[0,.0017,.0017]);
  }
}

function insignia(node,material,x,y,z,size,side) {
  const stroke=size/3, tip=.012;
  if (side) {
    block(node,material,x,y,z,tip,size,stroke,.003);
    for (const s of [-1,1]) block(node,material,x,y,z+s*stroke,tip,stroke,stroke,.003);
  } else {
    block(node,material,x,y,z,stroke,size,tip,.003);
    for (const s of [-1,1]) block(node,material,x+s*stroke,y,z,stroke,stroke,tip,.003);
  }
}

function pack(chest,m) {
  const bag=joint(chest,'RescuePack',0,.320,-.308);
  bag.scale.set(1.126,1,1.158);
  block(bag,m.dark,0,-.022,0,.526,.552,.309,.034);
  block(bag,m.team,0,.017,0,.561,.355,.336,.025);
  block(bag,m.ivory,0,.194,0,.566,.116,.343,.033);
  block(bag,m.navy,0,.235,-.038,.329,.080,.198,.022);
  block(bag,m.glass,0,.276,-.038,.196,.027,.163,.010);
  block(bag,m.navy,0,-.226,0,.542,.113,.296,.019);
  for (const s of [-1,1]) {
    block(bag,m.team,s*.268,.146,0,.039,.073,.197,.015);
    insignia(bag,m.ivory,s*.282,-.002,-.039,.190,true);
    block(bag,m.dark,s*.269,-.214,0,.024,.082,.235,.011);
    block(bag,m.glass,s*.281,-.211,0,.017,.047,.178,.006);
    block(bag,m.dark,s*.19,-.011,-.169,.038,.357,.028,.009);
    block(bag,m.glass,s*.147,-.218,-.157,.121,.038,.027,.008);
  }
  insignia(bag,m.white,0,.010,-.170,.236,false);
}

function uniform(pelvis,chest,m) {
  suit(pelvis,chest,m);
  loft(pelvis,m.ivory,[
    ring(.024,.228,.156),ring(.031,.235,.170),ring(.087,.235,.170),ring(.096,.228,.156)
  ]);
  block(pelvis,m.ivory,0,.059,.178,.170,.127,.077,.021);
  loft(chest,m.ivory,[
    ring(.186,.085,.040,0,.188),ring(.205,.107,.042,0,.191),
    ring(.347,.162,.061,0,.187),ring(.407,.141,.045,0,.153)
  ]);
  block(chest,m.navy,0,.312,.242,.158,.083,.037,.012);
  block(chest,m.glass,0,.312,.261,.126,.057,.015,.006);
  for (const s of [-1,1]) {
    block(chest,m.dark,s*.178,.405,-.012,.082,.168,.321,.032);
    block(chest,m.navy,s*.170,.325,.157,.086,.151,.154,.019);
    block(chest,m.steel,s*.174,.337,.234,.068,.085,.020,.008);
    block(chest,m.navy,s*.174,.337,.245,.053,.064,.013,.005);
  }
}

function equipment(chest,m,s,label) {
  const sleeve=arm(chest,{...m,navy:m.teamDark},s,label);
  sleeve.pad.scale.set(.97,1,.96);
  sleeve.shoulder.set(s*.276,.403,0);
  sleeve.poleArm.set(s,.065,-.57);
  round(sleeve.lower,m.ivory,0,0,0,[[-.209,.105],[-.192,.118],[-.066,.112],[-.054,.099]],10);
  const hand=joint(chest,label+'_Glove');
  block(hand,m.navy,0,-.040,0,.150,.137,.160,.032);
  for (let f=-1;f<=1;f++) {
    block(hand,m.rubber,s*.009,-.091,f*.048,.110,.069,.045,.015);
    block(hand,m.navy,s*.057,-.078,f*.048,.056,.063,.046,.014);
  }
  block(hand,m.navy,-s*.063,-.070,.064,.066,.099,.069,.021);
  return {...sleeve,hand};
}

// Ivory clamshell with a recessed blue panel, independent case pivot and
// solid handle. The pivot rests in the closed hand as the load swings.
function medicalKit(hand,m) {
  const pivot=joint(hand,'KitHandle',0,-.084,0);
  const caseBody=joint(pivot,'Kit',0,-.279,0);
  block(pivot,m.gold,0,0,0,.051,.045,.268,.011);
  for(const s of [-1,1]) block(pivot,m.gold,0,-.053,s*.122,.056,.135,.046,.011);
  const plate=(material,x,w,h,d,cut)=>{
    const edge=Math.min(.015,w*.24);
    const outer=(dx,r)=>ring(x+dx,h/2-r,d/2-r,0,0,cut).map(([u,v,z])=>[v,-u,z]);
    loft(caseBody,material,[outer(-w/2,edge),outer(-w/2+edge,0),
      outer(w/2-edge,0),outer(w/2,edge)]);
  };
  plate(m.navy,0,.160,.368,.412,.221);
  for(const s of [-1,1]) {
    plate(m.ivory,s*.065,.074,.393,.432,.193);
    plate(m.teamDark,s*.098,.020,.314,.308,.135);
    plate(m.team,s*.109,.017,.293,.288,.126);
    insignia(caseBody,m.white,s*.12,0,0,.196,true);
    for(const v of [-1,1]) {
      block(caseBody,m.gold,0,v*.130,s*.183,.098,.075,.072,.016);
      round(caseBody,v===1 ? m.sand : m.gold,0,v*.144,s*.157,
        [[-.110,.022],[-.093,.026],[.093,.026],[.110,.022]],8,true);
    }
  }
  return pivot;
}

export default function create(m) {
  const root=joint(null,'Medic_Root'), pelvis=joint(root,'Hips',0,.709,0);
  const chest=joint(pelvis,'Spine'), head=joint(chest,'Helmet',0,.735,.022);
  head.scale.set(.94,.985,.96);
  uniform(pelvis,chest,m);
  helmet(head,m,{mark:helmetMark,chin:m.navy});
  pack(chest,m);
  const limbs=[-1,1].map(s=>{
    const label=s===1?'Left':'Right';
    const limb={...equipment(chest,m,s,label),...leg(root,m,s,label)};
    loft(limb.thigh,m.sand,[
      ring(-.138,.121,.134),ring(-.132,.13,.142),ring(-.079,.13,.14),ring(-.069,.122,.132)
    ]);
    block(limb.thigh,m.ivory,s*.012,-.090,.123,.184,.171,.106,.030);
    return limb;
  });
  const kit=medicalKit(limbs[1].hand,m);
  finish(root,new Map(Object.entries(m).map(([k,v])=>[v,k])));

  const target=new T.Vector3(), solve=limbSolver();
  function update(t,build=1,motion=1) {
    const phase=t*PI/3, step=7*phase, idle=1-motion;
    const weight=motion*sin(step), swing=motion*cos(step);
    const bob=-motion*cos(2*step), breath=.005*sin(phase*2);
    const rest=idle*sin(phase);
    // Pause to listen at the earpiece when standing by.
    const listen=max(0,-cos(phase));
    const call=idle*listen*listen*(3-2*listen);
    const arc=sin(call*PI);
    pelvis.position.set(-.011-.026*weight+.014*rest,.709+breath+.012*bob-.008*motion,-.006*rest);
    pelvis.rotation.set(0,.086*swing,.033*weight+.013*rest);
    chest.position.y=breath;
    chest.rotation.set(.015+.081*motion+.011*bob,-.171*swing+.031*rest,
      .027-.062*weight-.035*rest+.035*call,'YXZ');
    head.rotation.set(-.043-.063*motion+.021*call+.018*motion*sin(2*step-.6),
      .060*swing+.209*rest+.096*call,.033*weight-.021*rest+.085*call,'YXZ');
    for (const l of limbs) {
      const s=l.s, stride=-s*swing, lift=max(0,s*weight)**2;
      l.boot.position.set(s*(.253-.077*motion+.013*lift),.14+.106*lift,-s*.034*idle+.199*stride);
      l.boot.rotation.set(-.42*stride*lift,s*(.191-.11*motion),.030*s*lift,'YXZ');
      target.copy(l.socket).applyQuaternion(pelvis.quaternion).add(pelvis.position);
      solve(l.thigh,l.shin,target,l.boot.position,l.pole,.316,.296);
      if (s===1) {
        l.hand.position.set(.519+.012*rest+.015*weight,.025+.012*bob+.020*motion+breath,.076+.074*swing);
        l.hand.rotation.set(.075*swing,-.376+.059*weight,.045*rest,'YXZ');
        kit.rotation.set(.112*motion*cos(step-.58)-.042*rest,.051*rest,.101-.031*weight);
      } else {
        l.hand.position.set(-.464-.137*arc+.047*call,.006+.626*call+.028*motion,
          .080+.174*arc-.026*call-.145*swing);
        l.hand.rotation.set(-2.86*call+.275*swing,-.135,-.157-.12*arc+.21*call,'YXZ');
        l.poleArm.set(-1,.065-.37*call,-.57+.78*call);
      }
      solve(l.upper,l.lower,l.shoulder,l.hand.position,l.poleArm,.235,.249);
      // Preserve the elbow's hinge plane as the forearm turns nearly vertical
      // at the earpiece. A shortest-arc rotation would roll the cuff here.
      if (s===-1) {
        const axis=target.subVectors(l.hand.position,l.lower.position).normalize();
        l.lower.rotation.set(Math.atan2(-axis.z,-axis.y),0,Math.asin(axis.x),'XYZ');
      }
      l.pad.rotation.set(.09*s*swing,.026*s*weight,-s*(.04+.055*motion+(s===-1?.57*call:0)));
    }
  }
  update(0,1,1);
  return {root,update};
}
