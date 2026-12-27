import { Euler, Matrix4, Quaternion, Vector3 } from 'three'
import {
  add, ease, hold, lerp, local, orientation, point, pulse, rad, reach, rotate, stand, take, track, wave,
  type Frame, type Motion, type Pose, type Side, type V,
} from './direction'

type ObjectPose = {position:V, rotation:V}
const group='romanceEvent'

// The shared object is the source of truth, including during the short interval
// where both people hold it. These curves are in metres and YXZ degrees.
function path(...keys:[number,V,V][]) {
  const sample=track(keys.map(([t,move,root])=>[t,{move,root}]))
  return (t:number):ObjectPose=>{
    const p=sample(t)
    return {position:p.move!,rotation:p.root!}
  }
}
const socket=(item:ObjectPose,offset:V)=>add(item.position,rotate(offset,item.rotation))
const quaternion=([x,y,z]:V=[0,0,0])=>new Quaternion().setFromEuler(new Euler(rad(x),rad(y),rad(z),'YXZ'))
const degrees=180/Math.PI
function angles(q:Quaternion):V {
  const e=new Euler().setFromQuaternion(q,'YXZ')
  return [e.x*degrees,e.y*degrees,e.z*degrees]
}
const hinge=new Vector3(1,0,0)

/** Turn toward a moving gift independently of the spine. Leave a little
 * travel for the eyes and keep the actor's own tilt and reaction. */
function glance(p:Pose,target:V,weight:number) {
  const [pitch,yaw,tilt]=p.head!
  const aim=new Vector3(...target).sub(new Vector3(...point(p,'head',[0,.084,0])))
    .applyQuaternion(quaternion(orientation(p,'neck')).invert())
  const sink=degrees*Math.atan2(-aim.y,Math.hypot(aim.x,aim.z))
  const turn=degrees*Math.atan2(aim.x,aim.z)
  p.head=[pitch+weight*(Math.min(37,Math.max(-28,sink))-pitch),
    yaw+weight*(Math.min(52,Math.max(-52,turn))-yaw),tilt]
}

/** A free hand can follow its forearm. A hand carrying a plate must stay
 * palm-up while the elbow moves. Align the real wrist to a prop socket, then
 * solve just the upper arm and forearm. The finger axis is local -Y, and
 * the palm normal on each hand points inwards. Blend from acting to contact
 * in joint space, without reparenting or relying on a previous frame. */
function place(p:Pose,side:Side,item:ObjectPose,offset:V,weight:number,
  fingers:V,palm:V,anchor:V=[0,-.075,0],spread=.53) {
  if(weight<=0)return
  const s=side==='L'?1:-1
  const y=new Vector3(...fingers).normalize().negate()
  const z=new Vector3(...palm).multiplyScalar(-s).cross(y).normalize()
  const x=y.clone().cross(z)
  const hand=quaternion(item.rotation)
    .multiply(new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(x,y,z)))
  const upperName=`upperArm${side}` as const
  const foreName=`forearm${side}` as const
  const handName=`hand${side}` as const
  const chest=quaternion(orientation(p,'chest')).invert()
  const axis=new Vector3(...socket(item,offset))
    .sub(new Vector3(...anchor).applyQuaternion(hand))
    .sub(new Vector3(...point(p,upperName))).applyQuaternion(chest)
  const d=Math.max(.036,Math.min(.5648,axis.length()))
  axis.normalize()
  const across=axis.clone().cross(new Vector3(spread*s,-1,-.24)).normalize()
  const ahead=axis.clone().cross(across)
  const shoulder=new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(across,axis.negate(),ahead))
  const lift=Math.acos((.30**2+d*d-.265**2)/(.60*d))
  const bend=-Math.acos((d*d-.30**2-.265**2)/(.60*.265))
  shoulder.multiply(new Quaternion().setFromAxisAngle(hinge,lift))
  const elbow=new Quaternion().setFromAxisAngle(hinge,bend)
  const wrist=shoulder.clone().multiply(elbow).invert().multiply(chest).multiply(hand)
  p[upperName]=angles(quaternion(p[upperName]).slerp(shoulder,weight))
  // The forearm moves on its X hinge only. Keep that angle unwrapped
  // through 90° flexion so a near-singular Euler readback cannot drift.
  const previous=p[foreName]?.[0]??0
  const flexion=previous+(bend*degrees-previous)*weight
  const turn=quaternion(p[handName]).slerp(wrist,weight)
  // Share pronation along the lower arm. Rotation about its longitudinal
  // axis keeps the wrist centre fixed and the inverse keeps the same palm.
  const roll=Math.atan2(2*turn.w*turn.y,turn.w*turn.w-turn.y*turn.y)*degrees*.52*weight
  p[foreName]=Math.abs(roll)<.1?[flexion,0,0]:angles(quaternion([flexion,0,0]).multiply(quaternion([0,roll,0])))
  p[handName]=angles(Math.abs(roll)<.1?turn:quaternion([0,-roll,0]).multiply(turn))
}

const flowers=path(
  [0,   [.269,1.067,.257], [9,2,-8]],
  [.12, [.255,1.145,.227], [7,4,1]],
  [.31, [.030,1.251,.108], [3,1,16]],
  [.435,[-.012,1.225,.080],[1,-3,12]],
  [.56, [-.038,1.208,.087],[2,-4,9]],
  [.72, [-.116,1.195,.105],[11,2,2]],
  [.862,[-.156,1.284,.159],[12,1,5]],
  [1,   [-.157,1.232,.136],[8,3,-3]],
)
function bouquet(t:number):Frame {
  const Bouquet=flowers(t)
  const offer=hold(t,.04,.308,.531,.774), receive=ease(t,.277,.488)
  const surprise=pulse(t,.15,.273,.471), scent=pulse(t,.722,.868,.977)
  const release=ease(t,.54,.723), soften=ease(t,.672,.967)
  const lead=stand(-.489,0,67,.012+.008*receive+.009*scent,.125,.064)
  lead.move![0]+=.041*receive-.032*surprise-.034*soften
  lead.spine=[4*receive+4*scent-5*surprise,7*receive-15*soften,3*surprise]
  lead.chest=[3*scent+3*receive-4*soften,-7*soften,2+4*scent]
  lead.head=[1-8*surprise+13*receive+7*scent-14*soften,20-12*receive+24*soften,-8*surprise-6*soften]
  const mate=stand(.489,-.02,-65,.014+.016*offer,.135,-.072)
  mate.move![0]-=.061*offer
  mate.spine=[6*offer,-10*offer,-4*release]
  mate.chest=[3*offer+3*release,-6*offer,3*offer]
  mate.head=[5+3*wave(t*1.5)-10*offer+6*pulse(t,.55,.659,.816),-20+8*offer,-6+7*release]
  glance(lead,socket(Bouquet,[0,.243,0]),.53*hold(t,.226,.425,.81,.962))
  // One hand lifts in surprise before coming down to cradle the stems.
  reach(lead,'R',point(lead,'head',[-.083,-.024,.143]),hold(t,.125,.323,.50,.86),[-.66,-1,-.35],12)
  place(lead,'L',Bouquet,[.018,.022,-.042],receive,[.91,.23,.41],[-.41,0,.91])
  place(mate,'L',Bouquet,[.008,-.039,.044],1-release,[-1,-.3+.5*offer,0],[0,0,-1])
  const cradle=ease(t,.572,.775)
  place(lead,'R',Bouquet,[-.009,-.061,.044],cradle,[1,.2,0],[0,0,-1])
  reach(mate,'R',local(mate,[-.09,.169,.155]),hold(t,.523,.714,.868,1),[-.84,-1,.04],-12)
  return {lead,mate,props:{Bouquet},
    face:{surprise,shy:.75*receive,smile:.82*receive,blink:.97*scent,lookL:.48-.37*receive,
      curlL:.663*receive,curlR:.12+.54*cradle},
    other:{smile:.36+.56*release,shy:.35*release,lookR:.44,curlL:.68-.50*release,curlR:.22}}
}

// Gifts travel in separate lanes. The nearer exchange starts first. On each
// pass the recipient supports the opposite underside before the giver lets go.
const rose=path(
  [0,   [-.210,1.099,.222], [0,-5,1]],
  [.176,[-.134,1.221,.207], [-1,-3,3]],
  [.314,[-.016,1.171,.188], [0,1,0]],
  [.485,[.025,1.160,.189],  [0,2,-1]],
  [.684,[.190,1.106,.227],  [-2,6,0]],
  [.829,[.226,1.213,.234],  [3,4,-4]],
  [1,   [.213,1.182,.211],  [1,3,-1]],
)
const teal=path(
  [0,   [.200,1.137,-.155], [0,7,0]],
  [.172,[.170,1.099,-.147], [1,7,0]],
  [.347,[.045,1.316,-.169], [1,1,-2]],
  [.464,[.006,1.298,-.168], [1,0,0]],
  [.603,[-.025,1.281,-.159],[0,1,0]],
  [.782,[-.193,1.202,-.144],[2,-5,0]],
  [.94, [-.218,1.287,-.106],[-1,-8,3]],
  [1,   [-.210,1.278,-.094],[0,-8,2]],
)
function gifts(t:number):Frame {
  const RoseGift=rose(t), TealGift=teal(t)
  const bendA=hold(t,.061,.257,.56,.788), bendB=hold(t,.14,.314,.532,.744)
  const reveal=pulse(t,.667,.827,.974), admire=hold(t,.755,.89,.919,1)
  const lead=stand(-.489,.009,78,.012+.011*bendA-.004*admire,.136,.068)
  const mate=stand(.484,-.012,-78,.013+.015*bendB-.005*reveal,.143,.052)
  lead.move![0]+=.051*bendA
  mate.move![0]-=.055*bendB
  lead.spine=[5*bendA,3*bendA-9*admire,4*bendA]
  mate.spine=[6*bendB,-4*bendB+10*reveal,-4*bendB]
  lead.chest=[3*bendA,5*wave(t)-6*admire,3*admire]
  mate.chest=[2*bendB,-5*wave(t+.05)+8*reveal,-5*reveal]
  lead.head=[13*bendA-4*reveal+19*admire,11-22*bendA+23*admire,3+6*admire]
  mate.head=[8+12*bendB+7*reveal-11*admire,-13+22*bendB+10*reveal,4-10*reveal]
  glance(lead,TealGift.position,.64*hold(t,.25,.418,.572,.72)+.77*admire)
  glance(mate,RoseGift.position,.61*hold(t,.145,.288,.426,.613)+.57*reveal)
  const giveA=1-ease(t,.441,.669), takeB=ease(t,.126,.309)
  const giveB=1-ease(t,.572,.787), takeA=ease(t,.259,.461)
  place(lead,'R',RoseGift,[-.055,-.100,.038],giveA,[1,0,0],[0,1,0])
  place(mate,'L',RoseGift,[.055,-.100,-.038],takeB,[-1,0,0],[0,1,0])
  place(mate,'R',TealGift,[.055,-.100,-.038],giveB,[-1,0,0],[0,1,0])
  place(lead,'L',TealGift,[-.055,-.100,.038],takeA,[1,0,.27+.31*admire],[0,1,0])
  return {lead,mate,props:{RoseGift,TealGift},
    face:{smile:.34+.66*ease(t,.40,.84),surprise:.46*pulse(t,.192,.315,.507),lookL:.6*takeA,
      curlR:.16-.12*giveA,curlL:.18-.14*takeA},
    other:{smile:.4+.55*ease(t,.29,.778),shy:.33*reveal,lookL:.38*reveal,
      curlR:.16-.12*giveB,curlL:.16-.12*takeB}}
}

const answer=path(
  [0,   [-.074,1.097,-.063],[0,-4,0]],
  [.592,[-.015,1.111,-.042],[0,-4,2]],
  [.694,[.014,1.091,-.052],[0,-2,0]],
  [.782,[.012,1.072,-.044],[0,-2,-1]],
  [.931,[-.012,1.214,-.011],[2,0,-2]],
  [1,   [-.018,1.201,-.008],[2,0,-3]],
)
function confession(t:number):Frame {
  const inhale=pulse(t,.04,.164,.287), bow=hold(t,.222,.37,.46,.644)
  const words=hold(t,.184,.26,.423,.55), listen=pulse(t,.227,.411,.609)
  const leanB=ease(t,.454,.719), step=ease(t,.447,.628), accept=ease(t,.562,.725)
  const nod=pulse(t,.692,.747,.856), joy=ease(t,.731,.936)
  const lead=stand(-.47,.021,73,.017-.007*inhale+.015*bow-.007*joy,.123,.104)
  const mate=stand(.495,-.026,-71,.012+.011*listen+.022*leanB-.015*joy,.128,-.059)
  lead.move![0]+=.044*bow+.019*joy
  mate.move![0]+=.044*listen-.09*step
  mate.ankleR![0]-=.162*step
  mate.ankleR![1]+=.065*pulse(t,.447,.544,.628)
  mate.ankleR![2]+=.034*step
  lead.spine=[-4*inhale+17*bow+3*joy,6*bow+4*joy,2*inhale-2*bow]
  lead.chest=[-2*inhale+10*bow,4*bow-9*joy,3*joy]
  lead.head=[12-12*inhale+4*bow-16*joy,16-13*bow-12*inhale+4*joy,5-8*bow-9*joy]
  mate.spine=[-6*listen+6*leanB,-5*step,-3*listen]
  mate.chest=[-2*listen+3*nod-4*joy,5*listen-6*step,-3*joy]
  mate.head=[3+7*listen+10*nod-5*joy,-17+10*step,8*listen-7*joy]
  // A small hand on the sternum, an exhale, a bow, then the quiet answer.
  reach(lead,'R',local(lead,[-.04,.112+.011*inhale,.153]),.65+.35*ease(t,.01,.151),[-.78,-1,-.08],18)
  lead.upperArmL=[7+21*bow,0,10+6*bow]
  lead.forearmL=[-21-4*bow,0,0]
  const recoil=hold(t,.242,.405,.544,.845)
  reach(mate,'L',local(mate,[.079,.139,.178+.12*(1-recoil)]),recoil,[.8,-1,-.15],-19)
  const palms=answer(t)
  const invite=ease(t,.403,.602)
  place(lead,'L',palms,[-.019,-.021,0],invite,[1,.08,0],[0,1,0])
  place(mate,'R',palms,[.018,.021,.005],accept,[-1,-.04,0],[0,-1,0])
  return {lead,mate,
    face:{surprise:.28*words,shy:.38+.53*words,blink:.82*bow,smile:.91*joy,lookL:.35+.34*inhale,
      curlL:.58-.51*invite,curlR:.17+.38*inhale},
    other:{surprise:.8*listen,smile:.32+.64*accept,lookR:.46-.17*step,shy:.49*joy,
      curlL:.25,curlR:.22-.11*accept}}
}

const ring=path(
  [0,   [.110,1.202,.055], [-5,-57,0]],
  [.124,[.098,1.232,.062], [-6,-55,2]],
  [.255,[.068,1.107,.069], [-3,-56,3]],
  [.422,[.037,.914,.073],  [-2,-55,0]],
  [.486,[.049,.935,.073],  [-5,-56,-1]],
  [.669,[-.053,1.144,.058],[-18,-56,1]],
  [.787,[-.046,1.122,.06], [-15,-56,0]],
  [.949,[-.064,1.158,.051],[-17,-58,0]],
  [1,   [-.059,1.15,.050], [-16,-58,0]],
)

// A right step bears the weight before the left leg folds back. Only the
// trailing toe and knee support the rear leg once the pelvis is down.
function kneel(t:number):Pose {
  const advance=ease(t,.041,.226), sink=ease(t,.146,.434), toe=ease(t,.226,.378)
  const rest=ease(t,.447,.69), lift=pulse(t,.226,.295,.378), toeAngle=65*toe
  const yaw=-80, home:V=[.422,0,-.021]
  const at=(dx:number,h:number,dz:number)=>add(home,rotate([dx,h,dz],[0,yaw,0]))
  const mate=stand(home[0],home[2],yaw)
  const rise=rad(toeAngle)
  const ankle=Math.max(.121*Math.sin(rise)+.080*Math.cos(rise),.172*Math.sin(rise)+.068*Math.cos(rise))
  mate.move=at(-.033*pulse(t,.077,.21,.393),-.022-.452*sink-.031*lift,.062*advance-.074*sink)
  mate.ankleR=at(-.124,.08+.084*pulse(t,.041,.132,.226),.091+.294*advance)
  mate.ankleL=at(.116,ankle+.071*lift,-.081-.353*toe)
  mate.footR=[0,yaw-3,0]
  mate.footL=[toeAngle,yaw+3,0]
  mate.spine=[3+12*lift-5*rest,1-6*rest,-2*advance]
  mate.chest=[3*lift-4*rest,4-3*rest,2*lift]
  mate.head=[6+14*lift-29*rest,-9+6*rest,-5*rest]
  return mate
}
function proposal(t:number):Frame {
  const RingCase=ring(t), mate=kneel(t)
  const drop=hold(t,.146,.372,.503,.749), recoil=pulse(t,.348,.488,.676)
  const answer=ease(t,.609,.813), nod=pulse(t,.682,.758,.843)+.74*pulse(t,.848,.902,.981)
  const lead=stand(-.496,.002,66,.014+.012*recoil+.012*nod,.129,-.079)
  lead.move![0]+=.015*drop-.054*recoil+.051*answer
  lead.spine=[5*drop-8*recoil+4*nod,5*answer,-4*recoil]
  lead.chest=[2*drop-4*recoil+6*answer,-6*recoil,-5*answer]
  lead.head=[8+16*drop+11*recoil+10*answer+12*nod,19-14*drop,2+8*recoil+3*answer]
  glance(lead,RingCase.position,.65*hold(t,.214,.382,.595,.713))
  const cover=ease(t,.293,.567), overHeart=ease(t,.669,.861)
  reach(lead,'L',point(lead,'head',[.051,.007,.144]),cover,[.68,-1,-.1],-27)
  const fromMouth=lerp(point(lead,'head',[-.057,.015,.149]),local(lead,[-.073,.132,.157]),overHeart)
  reach(lead,'R',fromMouth,ease(t,.255,.489),[-.71,-1,-.16],31-11*overHeart)
  for(const side of ['L','R'] as const){
    const s=side==='L'?1:-1
    place(mate,side,RingCase,[s*.041,-.054,-.019],1,[s===1?-.32:.12,-.01,1],[0,1,0],undefined,.79)
  }
  return {lead,mate,props:{RingCase},
    face:{surprise:.99*cover*(1-answer),smile:.9*answer,shy:.7*cover,lookL:.4,
      blink:.69*nod,curlL:.16,curlR:.18},
    other:{smile:.19+.76*answer,shy:.52,lookR:.41,curlL:.07,curlR:.07}}
}

const envelope=path(
  [0,   [-.121,1.234,.014],[-8,4,-4]],
  [.144,[-.106,1.284,.019],[-12,6,5]],
  [.31, [-.048,1.151,.031],[-19,8,3]],
  [.455,[-.014,1.131,.028],[-25,6,2]],
  [.581,[.009,1.134,.032], [-23,6,0]],
  [.748,[.085,1.219,.039], [-17,1,3]],
  [.866,[.106,1.338,.041], [-14,12,-4]],
  [1,   [.089,1.287,.027], [-12,7,1]],
)
function letter(t:number):Frame {
  const LoveLetter=envelope(t)
  const gather=pulse(t,0,.153,.267), bow=hold(t,.157,.349,.564,.777)
  const read=ease(t,.584,.829), lean=hold(t,.291,.452,.586,.812), nod=pulse(t,.837,.922,1)
  const letGo=ease(t,.552,.729), takeIt=ease(t,.305,.479)
  const lead=stand(-.484,.008,78,.015+.018*bow-.006*gather,.115,.086)
  const mate=stand(.490,-.007,-77,.014+.018*lean,.122,-.059)
  lead.move![0]+=.055*bow-.013*letGo
  mate.move![0]-=.043*lean
  lead.spine=[10*bow-2*gather,7*bow-9*letGo,-3*gather]
  lead.chest=[7*bow-4*letGo,-9*letGo,-4*letGo]
  lead.head=[9+7*bow+9*letGo-6*nod,10-9*bow-14*letGo+25*nod,4+5*letGo]
  mate.spine=[6*lean+5*nod,-8*lean+8*read,3*read]
  mate.chest=[4*lean+2*nod,-4*lean+5*read,2*nod]
  mate.head=[6+11*lean+15*read+10*nod-12*ease(t,.88,1),-9+7*lean-12*nod,-5*read]
  glance(mate,LoveLetter.position,.62*hold(t,.222,.41,.87,.958))
  for(const side of ['L','R'] as const) {
    const s=side==='L'?1:-1
    // She folds her empty hands at the waist as he turns the seal towards him.
    reach(lead,side,local(lead,[.033*s,-.152+.036*s,.192]),letGo,[.51*s,-1,-.37])
  }
  // Carry the corners from behind, thumbs on the near side. The scarlet
  // seal stays visible even as the second pair of fingers comes in.
  place(lead,'L',LoveLetter,[-.094,.006,-.060],1-letGo,[1,.03,.55],[0,0,1],undefined,.63)
  place(lead,'R',LoveLetter,[-.077,-.076,-.025],1-letGo,[1,.03,-.24],[0,1,0],undefined,.78)
  place(mate,'L',LoveLetter,[.077,-.073,-.023],takeIt,[-1,.03,-.32],[0,1,0],undefined,.90)
  place(mate,'R',LoveLetter,[.094,.006,-.060],ease(t,.42,.641),[-1,.14,.55],[0,0,1],undefined,.68)
  return {lead,mate,props:{LoveLetter},
    face:{shy:.72+.25*bow,blink:.72*bow,smile:.21+.34*nod,lookL:.47*(1-bow),
      curlL:.21+.14*letGo,curlR:.21+.14*letGo},
    other:{surprise:.63*pulse(t,.18,.324,.49),smile:.84*read,shy:.37*read,
      lookR:.29+.49*nod,curlL:.2,curlR:.2}}
}

const dessert=path(
  [0,   [-.233,1.020,.047], [0,0,0]],
  [.119,[-.194,1.146,.062], [1,3,-1]],
  [.277,[-.078,1.254,.066], [0,6,0]],
  [.419,[-.045,1.203,.065], [0,4,0]],
  [.573,[-.039,1.181,.06],  [0,4,0]],
  [.68, [-.064,1.150,.074], [0,5,-1]],
  [.837,[-.170,1.071,.128], [0,9,0]],
  [1,   [-.183,1.122,.131], [0,11,0]],
)
function birthday(t:number):Frame {
  const BirthdayCake=dessert(t)
  const offer=hold(t,.073,.291,.645,.864), peek=pulse(t,.115,.243,.389)
  const inhale=pulse(t,.275,.379,.497), lean=hold(t,.318,.498,.608,.79)
  const puff=hold(t,.437,.501,.602,.679), delight=ease(t,.617,.781)
  const clap=pulse(t,.68,.771,.844)+pulse(t,.846,.91,.993)
  // The wicks and the three small flames occupy one coordinate frame.
  // A brief flutter precedes their downward travel into the cake.
  const out=ease(t,.536,.564)
  const CandleFlames={position:socket(BirthdayCake,[-.008*puff*(1-out),
    .003*puff*wave(t*20)*(1-out)-.092*out,0]),rotation:BirthdayCake.rotation}
  const lead=stand(-.487,0,71,.013+.012*offer+.005*delight,.129,.084)
  const mate=stand(.464,-.029,-76,.014+.042*lean-.004*peek+.006*clap,.132,-.094)
  lead.move![0]+=.039*offer
  mate.move![0]+=.031*inhale-.067*lean
  lead.spine=[4*offer+3*delight,6*offer-9*delight,3*delight]
  lead.chest=[2*offer+3*clap,4*offer-5*delight,-2*offer]
  lead.head=[9-7*peek+4*lean-8*delight,15-9*lean+11*delight,-6*peek+5*delight]
  mate.spine=[-4*inhale+15*lean-3*delight,2*peek-5*lean+12*delight,3*peek]
  mate.chest=[-5*inhale+9*lean-3*delight,7*delight,3*clap]
  mate.head=[8+6*peek-7*inhale-3*lean-11*delight,-12+9*lean-4*delight,-6*delight]
  glance(mate,socket(BirthdayCake,[0,.172,0]),.72*lean+.56*peek)
  const applause=ease(t,.585,.734)
  const palms={position:local(mate,[0,.06+.066*clap,.325]),rotation:orientation(mate,'chest')}
  for(const side of ['L','R'] as const) {
    const s=side==='L'?1:-1
    place(lead,side,BirthdayCake,[-.045,-.043,-s*.079],1,[1,0,s===1?.86:-.18],[0,1,0])
    reach(mate,side,local(mate,[.23*s,.114,.192]),.89*peek,[s*.84,-1,-.54])
    place(mate,side,palms,[s*(.157-.135*clap),s*.011,0],applause,[0,.82,1],[-s,0,0])
  }
  return {lead,mate,props:{BirthdayCake,CandleFlames},
    face:{smile:.6+.39*delight,lookL:.32+.5*delight,blink:.5*clap,curlL:.06,curlR:.06},
    other:{surprise:.79*peek+.53*puff,smile:.94*delight,blink:.87*puff,lookR:.47,
      curlL:.16-.13*delight,curlR:.16-.13*delight}}
}

const invitation=path(
  [0,   [.225,.965,.285],  [-5,11,-17]],
  [.115,[.171,1.202,.317], [-2,8,-21]],
  [.225,[.093,1.484,.286], [-10,-6,-13]],
  [.337,[.045,1.349,.30],  [-12,-4,-3]],
  [.461,[.072,1.397,.31],  [-11,5,-8]],
  [.57, [-.006,1.284,.306],[-11,2,3]],
  [.683,[-.025,1.274,.30], [-10,4,0]],
  [.848,[-.192,1.495,.296],[-9,7,16]],
  [.927,[-.145,1.564,.267],[-12,-4,8]],
  [1,   [-.129,1.520,.265],[-10,4,18]],
)
function ticket(t:number):Frame {
  const DateTicket=invitation(t)
  const reveal=hold(t,.07,.228,.412,.558), dart=pulse(t,.299,.453,.55)
  const reachOut=ease(t,.28,.568)-.177*dart, pass=ease(t,.664,.838)
  const lift=ease(t,.643,.872)-.19*ease(t,.93,1), laugh=hold(t,.678,.841,.884,1)
  const lead=stand(-.355,0,39,.021+.028*dart-.011*lift,.146,-.072)
  const mate=stand(.37,0,-48,.017+.013*(1-reveal)-.013*pass,.136,.057)
  lead.move![0]+=.057*dart+.021*reachOut-.025*lift
  mate.move![0]+=.032*dart-.039*reveal
  lead.spine=[6*dart-3*lift,18*reachOut-28*lift,-5*dart+5*lift]
  lead.chest=[6*dart-5*lift,13*dart-10*lift,3*lift]
  lead.head=[9-15*reveal+13*dart-9*lift,38-27*reachOut+6*lift,-8*reveal+8*lift]
  mate.spine=[5*reveal-5*dart,6*reveal-9*pass,-5*reveal]
  mate.chest=[6*dart-4*pass,4*dart-4*pass,7*dart]
  mate.head=[2+12*dart-9*pass,-35+15*pass,7-8*dart+3*pass]
  glance(lead,DateTicket.position,.67*hold(t,.102,.254,.62,.79))
  place(mate,'L',DateTicket,[.085,0,.032],1-pass,[-1,-.35+.68*ease(t,.013,.191),.12],[0,0,-1])
  place(lead,'R',DateTicket,[-.067,-.053,-.025],reachOut,[1,.08+.22*lift,-.16],[0,1,0])
  lead.upperArmL=[6+19*dart-33*lift,0,12+8*dart+16*lift]
  lead.forearmL=[-18-7*dart-99*lift,0,0]
  reach(mate,'R',local(mate,[-.287,.22,.216]),laugh,[-.8,-1,-.27],-8)
  return {lead,mate,props:{DateTicket},
    face:{surprise:.65*reveal,smile:.4*dart+.97*lift,lookL:.52-.24*lift,
      curlR:.19+.03*reachOut,curlL:.16+.75*lift},
    other:{smile:.58+.4*laugh,lookR:.58,curlL:.24-.1*pass,curlR:.22-.2*laugh,peaceR:.93*laugh}}
}

const photo=path(
  [0,   [-.213,1.148,.321], [5,14,-6]],
  [.136,[-.213,1.344,.386], [11,7,-14]],
  [.211,[-.196,1.246,.363], [-11,6,6]],
  [.292,[-.176,1.412,.392], [12,2,-12]],
  [.392,[-.123,1.299,.375], [7,-8,-2]],
  [.517,[-.072,1.416,.379], [12,-8,-4]],
  [.698,[-.078,1.395,.382], [13,-11,-7]],
  [.823,[-.154,1.337,.413], [5,-43,7]],
  [.933,[-.329,1.459,.459], [4,-102,5]],
  [1,   [-.301,1.414,.451], [8,-99,4]],
)
function snapshot(t:number):Frame {
  const Snapshot=photo(t)
  const flash=hold(t,.111,.273,.348,.514), show=ease(t,.289,.527)
  const peek=hold(t,.237,.512,.69,.889), touch=hold(t,.406,.576,.679,.828)
  const surprise=pulse(t,.51,.608,.719), tease=ease(t,.655,.886)
  const turn=hold(t,.717,.83,.887,1)
  const lead=stand(-.304,.041,12,.013+.01*flash+.011*turn,.129,-.067)
  const mate=stand(.339,-.073,-17,.014+.021*peek-.007*turn,.121,.065)
  lead.move![0]+=.025*show-.014*turn
  mate.move![0]-=.043*peek
  lead.spine=[4*flash+4*show-8*tease,11*show-7*tease,4*turn]
  lead.chest=[2*show-2*tease,7*show,-3*peek]
  lead.head=[18-4*flash-8*show-13*tease,1-6*show+44*turn,5*show-9*tease]
  mate.spine=[9*peek-5*tease,-13*peek-9*tease,3*peek]
  mate.chest=[5*peek-4*tease,-6*peek,3*tease]
  mate.head=[18-9*peek-19*tease,-12-13*peek-22*tease,-8*peek+6*tease]
  glance(lead,Snapshot.position,.75*(1-tease))
  glance(mate,Snapshot.position,.57*(1-tease))
  place(lead,'R',Snapshot,[-.045,-.052,.036],1,[1,.41+.85*ease(t,.723,.932),.09],[0,0,-1])
  const showCorner=hold(t,.102,.294,.351,.493)
  place(lead,'L',Snapshot,[.024,-.013,-.001],showCorner,[-.63,.38,.67],[-.68,-.24,.14],
    [.003,-.163,.029],.53)
  // Aim the actual extended index fingertip (including the larger hand scale)
  // at the print, leaving the grip centre and the thumb clear of the picture.
  place(mate,'R',Snapshot,[.015,.013,-.001],touch,[-.66,.48,.73],[.66,.25,.12],
    [-.00312,-.16952,.03016],.53)
  reach(mate,'L',point(mate,'head',[.079,.008,.156]),.82*tease,[.67,-1,-.51],-16)
  return {lead,mate,props:{Snapshot},
    face:{smile:.38+.59*tease,shy:.69*surprise,blink:.65*turn,lookL:.56*show,
      curlR:.23,curlL:.16*(1-showCorner),pointL:showCorner},
    other:{smile:.33+.62*tease,surprise:.55*surprise,lookR:.68,pointR:touch,
      curlR:.23*(1-touch),curlL:.2}}
}

const events:Motion[]=[
  take(group,'bouquet-handoff','꽃다발 건네기',4.68,
    [[0,'꽃다발 들기'],[.31,'꽃 내밀기'],[.488,'줄기 맞잡기'],[.723,'품에 안기'],[.862,'향기 맡기']],bouquet,
    {pair:true,preview:.489,tags:['꽃다발','깜짝 선물','향기'],yaw:-5,props:{Bouquet:'bouquet'}}),
  take(group,'ribbon-exchange','선물 교환',4.36,
    [[0,'두 선물'],[.309,'분홍 상자 받기'],[.461,'청록 상자 받기'],[.787,'손 떼기'],[.94,'리본 살피기']],gifts,
    {pair:true,preview:.461,tags:['선물 상자','리본','교환'],yaw:23,pitch:12,props:{RoseGift:'giftRose',TealGift:'giftTeal'}}),
  take(group,'sincere-confession','마음 고백',5.08,
    [[.164,'숨 고르기'],[.37,'마음 전하기'],[.602,'손 내밀기'],[.725,'손 포개기'],[.931,'대답의 미소']],confession,
    {pair:true,preview:.392,tags:['고백','진심','대답'],yaw:5}),
  take(group,'one-knee-proposal','한쪽 무릎 프로포즈',5.44,
    [[.124,'반지함 준비'],[.226,'앞발 딛기'],[.434,'무릎 꿇기'],[.669,'반지 내밀기'],[.902,'두 번째 끄덕임']],proposal,
    {pair:true,preview:.69,tags:['청혼','반지','프로포즈'],yaw:-13,pitch:6,props:{RingCase:'ringBox'}}),
  take(group,'sealed-love-letter','러브레터 전달',4.72,
    [[.144,'편지 꼭 쥐기'],[.349,'두 손으로 건네기'],[.479,'함께 잡기'],[.729,'편지 받기'],[.866,'봉투 살피기']],letter,
    {pair:true,preview:.487,tags:['편지','봉투','러브레터'],yaw:10,pitch:14,props:{LoveLetter:'letter'}}),
  take(group,'birthday-wish','생일 케이크 축하',5.24,
    [[.277,'케이크 내밀기'],[.379,'숨 들이쉬기'],[.501,'촛불 불기'],[.564,'불꽃 꺼짐'],[.771,'축하 박수']],birthday,
    {pair:true,preview:.486,tags:['생일','케이크','촛불','박수'],yaw:-9,pitch:9,props:{BirthdayCake:'cake',CandleFlames:'flames'}}),
  take(group,'surprise-ticket','깜짝 티켓 건네기',3.88,
    [[.225,'티켓 공개'],[.453,'장난스런 회수'],[.568,'티켓 잡기'],[.838,'받아 들기'],[.927,'환호']],ticket,
    {pair:true,preview:.858,tags:['초대','티켓','장난'],yaw:4,props:{DateTicket:'ticket'}}),
  take(group,'instant-snapshot','즉석사진 보여주기',4.24,
    [[.136,'사진 흔들기'],[.517,'나란히 보기'],[.576,'사진 짚기'],[.836,'마주 보고 웃기']],snapshot,
    {pair:true,preview:.584,tags:['즉석사진','사진 감상','웃음'],yaw:25,pitch:10,props:{Snapshot:'print'}}),
]
export default events
