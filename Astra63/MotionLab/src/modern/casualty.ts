import { Euler, Matrix4, Vector3 } from 'three'
import { clamp, rad, track } from '../pose'
import { createRig } from '../rig'
import type { Motion, Pose, V } from '../types'
import { clip } from './common'

type Side = 'L' | 'R'
type Key = Pose & { palmL?: V; palmR?: V; elbowL?: V; elbowR?: V }
type Frame = [number,Key]
const scale = ([x,y,z]:V, k:number):V => [x*k,y*k,z*k]
const sides = ['L','R'] as const

// Palm goals are relative to the centre of the shoulder line. The pole is
// a direction, so the elbow can open out while a hand stays on the helmet.
function reach(p:Pose, side:Side) {
  const palm=p[`upperArm${side}`]!
  const axis=new Vector3(...palm)
  axis.x-=side==='L' ? .205 : -.205
  const d=Math.max(.125,Math.min(.639,axis.length()))
  axis.normalize()
  const lateral=axis.clone().cross(new Vector3(...p[`forearm${side}`]!)).normalize()
  const bend=lateral.clone().cross(axis)
  const a=.30, b=.34
  const c=(a*a+d*d-b*b)/(2*a*d)
  const up=axis.multiplyScalar(-c).addScaledVector(bend,-Math.sqrt(1-c*c))
  const rot=new Euler().setFromRotationMatrix(
    new Matrix4().makeBasis(lateral,up,lateral.clone().cross(up)),'YXZ')
  p[`upperArm${side}`]=scale([rot.x,rot.y,rot.z],180/Math.PI)
  p[`forearm${side}`]=[-Math.acos((d*d-a*a-b*b)/(2*a*b))*180/Math.PI,0,0]
}

const ready:Key={
  move:[0,-.065,0], root:[0,-6,0], chest:[8,4,0], head:[-6,2,0],
  ankleL:[.168,0,.106], ankleR:[-.171,0,-.099],
  footL:[0,8,0], footR:[0,-15,0],
  palmL:[.278,-.56,.196], palmR:[-.292,-.554,.18],
  elbowL:[.51,-.89,-.8], elbowR:[-.51,-.89,-.8],
}

// The keyed ankle height represents sole clearance. Account for the rocker
// around the toe or heel and, for the lateral fall, the outside boot edge.
function reaction(keys:Frame[], adjust?:(p:Pose,t:number)=>void) {
  const curve=track(keys.map(([t,key])=>{
    const {palmL,palmR,elbowL,elbowR,...p}=t===0 ? {...ready,...key} : key
    return [t,{...p,upperArmL:palmL,upperArmR:palmR,forearmL:elbowL,forearmR:elbowR}]
  }))
  return (t:number):Pose=>{
    const p=curve(t)
    p.spine=scale(p.chest!,.45)
    p.chest=scale(p.chest!,.55)
    p.neck=scale(p.head!,.4)
    p.head=scale(p.head!,.6)
    adjust?.(p,t)
    for(const side of sides) {
      const [pitch,,roll]=p[`foot${side}`]!
      const h=rad(pitch), r=rad(roll)
      p[`ankle${side}`]![1]+=(.08*Math.cos(r)+.060*Math.abs(Math.sin(r)))*Math.cos(h)
        +(pitch<0?-.072:.156)*Math.sin(h)
      reach(p,side)
    }
    return p
  }
}

// For push-off and controlled kneeling, pin the actual toe in world
// space through the heel roll. Release only once the sole has lifted.
function pivot(p:Pose,side:Side,base:V,yaw:number,weight:number,kneeling=false) {
  const boot=p[`ankle${side}`]!
  const [pitch,turn]=p[`foot${side}`]!
  const initial=kneeling ? -.08 : .156
  const current=.156*Math.cos(rad(pitch))-.08*Math.sin(rad(pitch))
  const u=clamp(weight), w=u*u*(3-2*u)
  boot[0]+=(base[0]+initial*Math.sin(rad(yaw))-current*Math.sin(rad(turn))-boot[0])*w
  boot[2]+=(base[2]+initial*Math.cos(rad(yaw))-current*Math.cos(rad(turn))-boot[2])*w
}

// The right boot barely clears the ground. It supports the body briefly
// while the good leg swings through, then the hips stay over the good leg.
const lean:Key={
  move:[.032,-.102,.008],root:[4,5,1],chest:[15,7,-6],head:[-8,-6,1],
  palmL:[.393,-.475,.25],palmR:[-.287,-.541,.147],
}
const limp=reaction([
  [0,lean],
  [.118,{move:[-.075,-.178,.018],root:[8,6,6],chest:[21,9,5],head:[5,-4,5],
         palmL:[.485,-.294,.307],palmR:[-.331,-.501,.201]}],
  [.211,{move:[-.043,-.159,.01],chest:[19,-3,9],head:[-2,6,3],
         palmL:[.569,-.311,.164],palmR:[-.342,-.494,.21]}],
  [.314,{move:[.047,-.112,-.012],root:[5,-5,1],chest:[12,-11,2],head:[-15,10,-2],
         palmL:[.39,-.476,.048],palmR:[-.27,-.483,.226]}],
  [.467,{move:[.111,-.067,-.024],root:[1,-7,-3],chest:[9,-7,-7],head:[-12,5,2],
         palmL:[.33,-.56,.015],palmR:[-.25,-.48,.25]}],
  [.68,{move:[.126,-.076,-.015],root:[2,-2,-5],chest:[11,1,-8],head:[-9,2,3],
        palmL:[.329,-.561,.111],palmR:[-.244,-.449,.254]}],
  [.872,{move:[.095,-.087,0],root:[4,3,-2],chest:[14,5,-9],head:[-9,-5,0],
         palmL:[.325,-.526,.221],palmR:[-.271,-.508,.195]}],
  [1,lean],
],(p,t)=>{
  for(const side of sides) {
    const good=side==='L'
    const phase=(t+(good ? .69 : 0))%1
    const duty=good ? .76 : .37
    const u=clamp((phase-duty)/(1-duty))
    const arch=Math.sin(Math.PI*u)**2
    const stride=.59*(u*u*(3-2*u)-phase+duty/2)
    p[`ankle${side}`]=good?[.148+.029*arch,.087*arch,stride]:[-.163-.06*arch,.024*arch,stride-.026]
    p[`foot${side}`]=good?[arch*(41-62*u),6,0]:[arch*(25-23*u),-19-7*arch,0]
  }
})

const winded=reaction([
  [0,{}],
  [.076,{move:[.008,-.051,.015],chest:[5,7,0],head:[-4,-2,0],
         palmL:[.294,-.51,.254],palmR:[-.248,-.466,.287]}],
  [.139,{ankleR:ready.ankleR,footR:ready.footR,move:[-.022,-.124,-.103],root:[12,-3,3],chest:[18,4,-1],head:[-22,-8,0],
         palmL:[.46,-.352,.212],palmR:[-.479,-.34,.243]}],
  [.21,{move:[-.064,-.193,-.192],root:[24,3,1],chest:[26,-1,5],head:[10,4,5],
        ankleR:[-.209,.057,-.261],footR:[13,-19,0],
        palmL:[.195,-.231,.295],palmR:[-.135,-.297,.285],
        elbowL:[.971,-.79,.145],elbowR:[-.955,-.848,.23]}],
  [.275,{move:[-.069,-.247,-.249],ankleR:[-.244,0,-.493],footR:[0,-22,0],
         root:[32,5,2],chest:[32,-6,8],head:[19,9,6],
         palmL:[.045,-.196,.218],palmR:[-.075,-.247,.218],
         elbowL:[.96,-.7,.17],elbowR:[-1,-.8,.24]}],
  [.365,{move:[-.067,-.271,-.256],root:[34,6,3],chest:[35,-10,8],head:[14,17,8],
         palmL:[.03,-.183,.218],palmR:[-.074,-.245,.216]}],
  [.503,{move:[-.047,-.191,-.222],root:[21,3,1],chest:[24,-7,4],head:[-9,12,9]}],
  [.587,{move:[-.062,-.237,-.235],root:[28,2,1],chest:[34,-8,8],head:[13,6,2],
         palmL:[.038,-.188,.223],palmR:[-.082,-.244,.216]}],
  [.742,{ankleR:[-.244,0,-.493],footR:[0,-22,0],
         move:[-.025,-.148,-.176],root:[14,-6,0],chest:[21,-1,4],head:[-17,13,1],
         palmL:[.095,-.21,.243],palmR:[-.051,-.231,.217],
         elbowL:[.915,-.76,.14],elbowR:[-.984,-.76,.24]}],
  [.827,{move:[.026,-.124,-.097],ankleR:[-.195,.065,-.331],footR:[12,-21,0],
         palmL:[.268,-.395,.308],palmR:[-.054,-.235,.221],elbowR:[-.99,-.74,.186]}],
  [.929,{move:[.011,-.085,-.016],ankleR:[-.171,0,-.099],footR:[0,-15,0],
         root:[6,-7,0],chest:[12,2,1],head:[-12,6,-3],
         palmL:[.311,-.52,.209],palmR:[-.168,-.342,.277],elbowR:[-.71,-.83,-.391]}],
  [1,ready],
])

// As each knee hits, shorten the horizontal heel distance by the exact
// two-link bend. The boots can bounce independently of the knee pads.
function prone(p:Pose,t:number) {
  if(t<.236) {
    pivot(p,'L',[.168,0,-.462],8,(.236-t)/.078)
    pivot(p,'R',[-.171,0,-.667],-15,(.236-t)/.078)
  }
  if(t<.397) return
  const u=clamp((t-.397)/.07)
  const [pitch,yaw,roll]=p.root!
  for(const side of sides) {
    const sign=side==='L'?1:-1
    const hip=new Vector3(.103*sign,0,0)
      .applyEuler(new Euler(rad(pitch),rad(yaw),rad(roll),'YXZ'))
      .add(new Vector3(...p.move!))
    hip.y+=.96
    const ankle=p[`ankle${side}`]!
    const h=rad(p[`foot${side}`]![0])
    const bootY=ankle[1]+.08*Math.cos(h)+.156*Math.sin(h)
    const pad=.092
    const length=Math.sqrt(.44**2-(hip.y-pad)**2)+Math.sqrt(.44**2-(bootY-pad)**2)
    const z=hip.z-Math.sqrt(length**2-(hip.x-ankle[0])**2)
    ankle[2]+=(z-ankle[2])*u*u*(3-2*u)
  }
}

const blast=reaction([
  [0,{move:[0,-.065,-.568],ankleL:[.168,0,-.462],ankleR:[-.171,0,-.667],
      poleL:[.235,.42,.29],poleR:[-.235,.42,.221]}],
  [.095,{ankleL:[.168,0,-.462],ankleR:[-.171,0,-.667],footL:ready.footL,footR:ready.footR,
         move:[.022,-.081,-.558],chest:[11,3,-1],head:[-8,-12,3],
         palmL:[.235,-.456,.284],palmR:[-.219,-.398,.294]}],
  [.158,{move:[.037,-.031,-.414],root:[13,-3,-2],chest:[26,6,-4],head:[-26,-12,2],
         ankleL:[.168,0,-.433],ankleR:[-.18,0,-.61],footL:[17,8,0],footR:[32,-12,0],
         palmL:[.421,-.51,.014],palmR:[-.491,-.448,.05]}],
  [.236,{move:[.039,-.004,-.221],root:[37,2,-3],chest:[21,4,-4],head:[-12,-14,0],
         ankleL:[.156,.106,-.65],ankleR:[-.195,.173,-.742],footL:[46,12,0],footR:[61,-10,0],
         palmL:[.673,-.214,.176],palmR:[-.707,-.158,.246],
         elbowL:[.72,-1,-.49],elbowR:[-.71,-1,-.49],
         poleL:[.211,-.51,.056],poleR:[-.198,-.51,-.021]}],
  [.33,{move:[.021,-.185,-.038],root:[60,1,-3],chest:[17,-2,2],head:[3,-23,2],
        ankleL:[.218,.209,-.723],ankleR:[-.23,.425,-.848],footL:[74,9,0],footR:[81,-8,0],
        palmL:[.655,.194,.355],palmR:[-.526,.203,.44],
        elbowL:[1,-.33,-.23],elbowR:[-1,-.35,-.26],
        poleL:[.19,-.71,-.255],poleR:[-.19,-.71,-.345]}],
  [.397,{move:[.012,-.449,.072],root:[74,1,-3],chest:[16,-1,2],head:[-11,-31,1],
         ankleL:[.209,.148,-.733],ankleR:[-.277,.279,-.748],footL:[76,6,0],footR:[87,-5,0],
         palmL:[.479,.387,.381],palmR:[-.298,.303,.398],
         elbowL:[1,-.33,.065],elbowR:[-1,-.35,.076],
         poleL:[.164,-.89,-.35],poleR:[-.18,-.89,-.35]}],
  [.451,{move:[.006,-.685,.176],root:[81,0,-1],chest:[12,0,1],head:[-18,-45,0],
         ankleL:[.211,.079,-.67],ankleR:[-.296,.155,-.668],
         palmL:[.348,.418,.209],palmR:[-.237,.198,.207]}],
  [.492,{move:[.004,-.814,.216],root:[82,0,0],chest:[9,0,0],head:[-3,-62,0],
         palmL:[.309,.43,.109],palmR:[-.195,.181,.111],
         elbowL:[1,-.12,.185],elbowR:[-1,-.11,.167],
         ankleL:[.222,0,-.65],footL:[90,8,0],ankleR:[-.296,.073,-.65],
         poleL:[.163,-1,-.211],poleR:[-.198,-1,-.211]}],
  [.548,{move:[.005,-.796,.238],root:[78,0,0],chest:[8,0,0],head:[-15,-47,0],
         palmL:[.295,.405,.19],palmR:[-.196,.176,.176],
         ankleL:[.232,.04,-.65],footL:[79,9,0],ankleR:[-.287,.163,-.65],footR:[64,-11,0]}],
  [.628,{move:[.006,-.816,.246],root:[82,0,0],chest:[9,0,0],head:[1,-62,1],
         palmL:[.305,.409,.11],palmR:[-.207,.182,.11],
         ankleL:[.235,0,-.65],footL:[90,10,0],ankleR:[-.284,.011,-.65],footR:[88,-14,0]}],
  [.703,{ankleR:[-.293,0,-.65],footR:[90,-14,0],head:[-1,-65,1]}],
  [.84,{move:[.006,-.814,.246],chest:[8,0,0],head:[-4,-66,0],
        palmL:[.304,.41,.123],palmR:[-.208,.185,.119]}],
  [1,{move:[.006,-.816,.246],chest:[9,0,0],head:[1,-67,0],
      palmL:[.306,.41,.11],palmR:[-.207,.185,.109]}],
],prone)

// A whiteout breaks eye contact. One arm shields the visor while the
// opposite hand searches for a wall and the rear foot catches the drift.
const flash=reaction([
  [0,{}],
  [.081,{move:[.018,-.049,.021],head:[-11,7,1],
         palmL:[.284,-.474,.232],palmR:[-.217,-.401,.323]}],
  [.151,{ankleR:ready.ankleR,footR:ready.footR,
         move:[-.041,-.127,-.063],root:[-7,-15,4],chest:[-12,-18,9],head:[12,-34,8],
         palmL:[.471,-.153,.413],palmR:[-.177,.042,.331],
         elbowL:[.86,-1,-.37],elbowR:[-.75,-1,-.43]}],
  [.232,{move:[-.123,-.174,-.138],root:[1,-18,4],chest:[13,-22,12],head:[12,-22,4],
         palmL:[.717,-.026,.325],palmR:[-.026,.181,.218],elbowR:[-.73,-.42,.53],
         ankleR:[-.283,.047,-.184],footR:[8,-36,0]}],
  [.32,{ankleL:ready.ankleL,footL:ready.footL,
        move:[-.212,-.142,-.183],root:[3,-24,2],chest:[22,-13,14],head:[8,-16,3],
        ankleR:[-.444,0,-.249],footR:[0,-42,0],
        palmL:[.749,.056,.254],palmR:[-.015,.174,.206]}],
  [.43,{move:[-.306,-.105,-.145],root:[2,-21,4],chest:[13,6,3],head:[3,-7,-6],
        ankleL:[-.002,.053,.039],footL:[15,-9,0],
        palmL:[.573,-.13,.471],palmR:[.006,.206,.201]}],
  [.535,{move:[-.262,-.156,-.111],ankleL:[-.076,0,-.017],footL:[0,-4,0],
         root:[1,-14,-3],chest:[-3,28,-11],head:[-6,17,-9],
         palmL:[.543,-.027,.516],palmR:[-.091,.229,.22]}],
  [.661,{ankleL:[-.076,0,-.017],footL:[0,-4,0],move:[-.197,-.086,-.06],root:[2,0,-4],chest:[4,23,-9],head:[9,-14,6],
         palmL:[.609,-.142,.324],palmR:[.064,.128,.218],
         elbowR:[-.81,-.59,.34]}],
  [.731,{move:[-.171,-.143,-.059],chest:[14,11,-3],head:[7,-10,5],
         palmL:[.524,-.218,.31],palmR:[-.191,.158,.292],
         ankleL:[.057,.063,.041],footL:[-5,6,0]}],
  [.826,{ankleR:[-.444,0,-.249],footR:[0,-42,0],move:[-.092,-.154,-.045],root:[3,4,0],chest:[9,6,1],head:[-2,15,3],
         ankleL:[.168,0,.106],footL:[0,8,0],palmL:[.371,-.371,.389],palmR:[-.258,-.105,.408],
         elbowR:[-.7,-1,-.23]}],
  [.91,{move:[.015,-.094,-.005],head:[-9,-11,-1],
        ankleR:[-.307,.056,-.15],footR:[3,-24,0],
        palmL:[.269,-.505,.253],palmR:[-.291,-.33,.324]}],
  [1,ready],
])

// A short hop releases the built-up crouch. The fist peaks before the
// hips, then snaps back to the plate carrier as the heels land.
const rally=reaction([
  [0,{}],
  [.11,{move:[-.017,-.039,-.007],chest:[-2,9,2],head:[-16,24,0],
        palmL:[.286,-.488,.258],palmR:[-.256,-.44,.322]}],
  [.223,{move:[-.049,-.216,-.055],root:[8,-18,2],chest:[15,-8,3],head:[4,9,-5],
         palmL:[.139,-.185,.288],palmR:[-.422,-.264,.081],
         elbowL:[.58,-1,-.64],elbowR:[-.9,-.46,-1]}],
  [.306,{ankleL:ready.ankleL,ankleR:ready.ankleR,footL:ready.footL,footR:ready.footR,
         move:[-.014,-.124,-.022],root:[4,-9,-2],chest:[1,9,-6],head:[-16,-17,1],
         palmR:[-.333,.102,.393],palmL:[.202,-.306,.12],
         elbowR:[-1,-.52,-.49]}],
  [.375,{move:[.012,.059,.001],root:[-3,4,-3],chest:[-8,11,-7],head:[-20,-18,4],
         ankleL:[.16,.005,.159],ankleR:[-.178,.03,-.044],footL:[36,8,0],footR:[43,-16,0],
         palmR:[-.401,.524,.201],palmL:[.301,-.466,.061]}],
  [.438,{move:[.021,.158,.011],root:[-5,7,-2],chest:[-12,11,-9],head:[-17,-18,1],
         ankleL:[.148,.124,.04],ankleR:[-.184,.202,-.216],footL:[41,8,0],footR:[53,-17,0],
         palmR:[-.389,.605,.062],palmL:[.436,-.54,-.052],
         elbowR:[-1,-.28,-.67]}],
  [.474,{move:[.021,.175,.015],head:[-11,-23,-1],palmR:[-.389,.599,.093],
         ankleL:[.154,.158,.022],ankleR:[-.188,.252,-.237]}],
  [.541,{move:[.012,.098,.019],root:[3,-5,0],chest:[4,0,-2],head:[-4,-2,3],
         ankleL:[.16,.071,.117],ankleR:[-.178,.129,-.123],footL:[24,8,0],footR:[35,-15,0],
         palmR:[-.369,.342,.293],palmL:[.406,-.417,.18],elbowR:[-1,-.38,-.52]}],
  [.601,{move:[.008,-.023,.004],ankleL:[.175,0,.138],ankleR:[-.18,.016,-.073],
         footL:[14,8,0],footR:[22,-15,0],palmR:[-.284,.046,.287],elbowR:[-.95,-.72,-.442]}],
  [.67,{move:[.011,-.189,-.037],root:[12,-13,1],chest:[11,-11,8],head:[7,15,3],
        ankleL:[.168,0,.106],ankleR:[-.171,0,-.099],footL:[0,8,0],footR:[0,-15,0],
        palmR:[-.215,-.284,.184],palmL:[.496,-.339,.255],elbowR:[-.68,-.63,-1]}],
  [.802,{move:[.004,-.057,-.01],root:[2,-7,0],chest:[-2,4,-2],head:[-14,21,1],
         palmR:[-.079,-.101,.231],elbowR:[-.92,-.77,.298],palmL:[.333,-.517,.212]}],
  [.91,{move:[-.003,-.061,-.007],head:[-9,13,0],palmR:[-.198,-.316,.296]}],
  [1,ready],
],(p,t)=>{
  const weight=Math.max((.386-t)/.043,(t-.548)/.053)
  pivot(p,'L',ready.ankleL!,8,weight)
  pivot(p,'R',ready.ankleR!,-15,weight)
})

const padHeight=.0915
const padDepth=-.405+Math.sqrt(.44**2-(.156-padHeight)**2-.028**2)

// During the kneel the right shin takes the load first. The toe and knee
// positions are fixed, so shifting the hips back must also lower the pelvis.
function kneel(p:Pose,t:number) {
  pivot(p,'R',[-.17,0,-.405],-5,(t-.418)/.072,true)
  pivot(p,'L',[.17,0,-.405],5,(t-.746)/.066,true)
  if(t<=.49) return
  // The gloves slide onto the back rim above the radio aerial and then
  // follow the helmet as the soldier lowers and bows their head.
  const u=clamp((t-.49)/.111)
  for(const side of sides) {
    const hand=p[`upperArm${side}`]!
    const goal=new Vector3(side==='L' ? .063 : -.063,.16,-.158)
    for(const joint of ['head','neck'] as const){
      const [x,y,z]=p[joint]!
      goal.applyEuler(new Euler(rad(x),rad(y),rad(z),'YXZ'))
      goal.y+=joint==='head' ? .09 : .06
    }
    new Vector3(...hand).lerp(goal,u*u*(3-2*u)).toArray(hand)
  }
  const [pitch,yaw,roll]=p.root!
  const hip=new Vector3(-.103,0,0).applyEuler(new Euler(rad(pitch),rad(yaw),rad(roll),'YXZ'))
  const [x,y,forward]=p.move!
  const height=padHeight+Math.sqrt(.44**2-(x+hip.x+.142)**2-(forward+hip.z-padDepth)**2)
  p.move![1]+=(height-.96-hip.y-y)*u*u*(3-2*u)
}

const surrender=reaction([
  [0,{poleL:[.246,.408,.775],poleR:[-.249,.408,.775]}],
  [.084,{move:[-.024,-.093,-.053],root:[-5,-8,1],chest:[3,1,1],head:[-3,13,2],
         palmL:[.453,-.398,.332],palmR:[-.496,-.305,.25]}],
  [.191,{move:[-.013,-.051,-.024],root:[-2,1,0],chest:[0,-2,1],head:[6,-7,-1],
         palmL:[.563,.255,.248],palmR:[-.612,.31,.19],
         elbowL:[.88,-1,-.36],elbowR:[-.88,-1,-.36]}],
  [.295,{ankleR:ready.ankleR,footR:ready.footR,move:[.016,-.038,-.03],chest:[-4,-1,0],head:[1,8,0],
         palmL:[.462,.501,.142],palmR:[-.49,.524,.108],
         elbowL:[1,-.62,-.48],elbowR:[-1,-.63,-.46]}],
  [.406,{move:[.064,-.093,-.004],root:[3,7,-3],chest:[6,-6,-2],head:[8,9,0],
         ankleR:[-.178,.061,-.243],footR:[26,-11,0],
         palmL:[.251,.335,.091],palmR:[-.221,.355,.023],
         elbowL:[1,-.2,.45],elbowR:[-1,-.23,.45]}],
  [.49,{poleR:[-.199,.231,.409],move:[.058,-.224,-.029],root:[6,6,0],chest:[9,-4,-3],head:[6,3,-3],
        ankleR:[-.173,0,-.409],footR:[67,-7,0],
        palmL:[.167,.302,-.085],palmR:[-.154,.31,-.111],
        elbowL:[1,-.12,.73],elbowR:[-1,-.13,.72]}],
  [.601,{ankleL:ready.ankleL,footL:ready.footL,move:[-.004,-.41,-.111],root:[8,3,1],chest:[11,-3,3],head:[11,0,1],
         ankleR:[-.17,0,-.405],footR:[90,-5,0],poleR:[-.142,padHeight,padDepth],
         palmL:[.096,.314,-.154],palmR:[-.084,.317,-.159]}],
  [.674,{poleL:[.25,.293,.688],move:[-.047,-.432,-.13],root:[6,1,1],chest:[7,-3,4],head:[-3,8,0],
         ankleL:[.193,.087,-.105],footL:[47,11,0]}],
  [.746,{move:[-.028,-.433,-.107],root:[3,1,0],chest:[6,-1,-1],head:[3,2,0],
         ankleL:[.175,.029,-.377],footL:[78,7,0]}],
  [.812,{poleL:[.142,padHeight,padDepth],move:[0,-.444,-.087],root:[5,0,0],chest:[12,0,-1],head:[11,1,1],
         ankleL:[.17,0,-.405],footL:[90,5,0],ankleR:[-.17,0,-.405]}],
  [.907,{move:[0,-.435,-.119],root:[-2,0,0],chest:[3,1,0],head:[4,-3,-2]}],
  [1,{move:[0,-.437,-.122],root:[0,0,0],chest:[5,1,0],head:[10,-5,-2]}],
],kneel)

// The knee folds first, then the outside hip, forearm and helmet settle in
// sequence. Keep the knee poles facing the front as the pelvis rolls over.
const collapse=reaction([
  [0,{poleL:[.23,.5,1],poleR:[-.236,.5,1]}],
  [.11,{move:[.06,-.054,.003],root:[-2,2,-2],chest:[-5,9,-5],head:[-17,16,12],
        palmL:[.353,-.52,.202],palmR:[-.104,-.245,.263],elbowR:[-1,-.88,.225]}],
  [.197,{ankleR:ready.ankleR,footR:ready.footR,move:[-.067,-.14,.026],root:[6,6,7],chest:[15,-12,11],head:[19,-15,16],
         palmL:[.248,-.381,.213],palmR:[-.037,-.179,.222],elbowR:[-1,-.81,.239]}],
  [.268,{ankleL:ready.ankleL,footL:ready.footL,
         move:[-.152,-.279,.025],root:[11,3,16],chest:[12,-15,16],head:[13,-22,18],
         ankleR:[-.16,.048,-.229],footR:[31,-16,12],
         palmL:[.12,-.277,.244],elbowL:[.935,-.702,.236],palmR:[-.362,-.33,.298]}],
  [.337,{move:[-.254,-.429,.052],root:[9,0,29],chest:[8,-7,21],head:[2,-17,1],
         ankleR:[-.119,.018,-.315],footR:[41,-15,32],ankleL:[.16,0,.127],footL:[-6,4,18],
         palmL:[.062,-.245,.24],palmR:[-.644,-.237,.3],
         elbowR:[-.41,-1,-.47]}],
  [.418,{move:[-.372,-.608,.103],root:[5,0,51],chest:[5,-4,11],head:[-3,9,-8],
         ankleR:[.039,0,-.336],footR:[23,-16,58],ankleL:[.246,.009,.129],footL:[-9,7,31],
         palmL:[-.013,-.219,.255],palmR:[-.465,-.107,.498],
         elbowR:[-.16,-1,-.32],elbowL:[.62,-.66,.609],
         poleR:[.036,.169,.741],poleL:[.44,.46,.852]}],
  [.476,{move:[-.471,-.704,.149],root:[2,0,72],chest:[1,-3,0],head:[1,12,-12],
         ankleR:[.17,0,-.279],footR:[8,-20,74],ankleL:[.299,.061,.107],footL:[-6,5,49],
         palmL:[-.041,-.187,.348],palmR:[-.266,.032,.565],
         elbowR:[-.103,-1,-.21],elbowL:[.42,-.28,1]}],
  [.541,{move:[-.527,-.704,.166],root:[0,0,87],chest:[0,0,-5.4],head:[0,8,24],
         ankleR:[.197,0,-.201],footR:[0,-24,88],ankleL:[.225,.139,.102],footL:[-3,-6,68],
         palmL:[-.119,-.188,.436],palmR:[-.254,.097,.582],
         elbowR:[.025,-1,-.19],elbowL:[.15,-.12,1],
         poleR:[.063,.114,.729],poleL:[.313,.439,.901]}],
  [.604,{move:[-.534,-.699,.168],root:[0,0,84],chest:[0,0,-5.4],head:[4,12,16],
         ankleL:[.206,.174,.038],footL:[-2,-13,72],
         palmL:[-.151,-.218,.377],palmR:[-.276,.073,.579]}],
  [.694,{move:[-.542,-.704,.172],root:[0,0,87],chest:[0,0,-5.4],head:[5,12,42],
         ankleL:[.167,.079,.087],footL:[0,-16,89],ankleR:[.203,0,-.193],
         palmL:[-.193,-.251,.337],palmR:[-.267,.083,.578]}],
  [.82,{head:[6,13,38],ankleL:[.174,.087,.08],palmL:[-.208,-.257,.311]}],
  [1,{head:[7,12,40],ankleL:[.179,.081,.082],palmL:[-.217,-.263,.298]}],
])

// Resolve the knee contacts from the same leg solve as the rendered rig.
// The glove centres remain anchored through both breathing cycles.
const knees=createRig()
function brace(p:Pose) {
  const [xl,,zl]=p.ankleL!,[xr,,zr]=p.ankleR!
  knees.apply({...p,ankleL:[xl,.08,zl],ankleR:[xr,.08,zr]})
  const local=knees.bones.chest.matrixWorld.clone().invert()
  for(const side of sides){
    const point=new Vector3().setFromMatrixPosition(knees.bones[`shin${side}`].matrixWorld)
    point.add(new Vector3(side==='L' ? .046 : -.046,side==='L' ? .082 : .08,.082)).applyMatrix4(local)
    p[`upperArm${side}`]=[point.x,point.y-.2,point.z]
  }
}

const pant:Key={
  move:[.008,-.224,-.108],root:[30,0,0],chest:[29,0,-2],head:[17,0,2],
  ankleL:[.239,0,.048],ankleR:[-.247,0,-.071],footL:[0,14,0],footR:[0,-18,0],
  poleL:[.442,.414,.75],poleR:[-.499,.411,.732],
  elbowL:[.92,-.97,-.61],elbowR:[-.92,-.97,-.61],
}
const exhausted=reaction([
  [0,pant],
  [.119,{move:[.014,-.21,-.106],root:[29,0,-1],chest:[23,-1,-2],head:[5,6,-1]}],
  [.2,{move:[.016,-.204,-.098],root:[28,0,-1],chest:[22,2,-2],head:[-17,13,-2]}],
  [.309,{move:[.012,-.227,-.102],root:[31,0,0],chest:[31,3,-2],head:[8,10,3]}],
  [.37,{move:[.003,-.22,-.108],chest:[27,2,0],head:[12,9,3]}],
  [.42,{move:[-.002,-.235,-.11],root:[32,0,1],chest:[34,1,0],head:[17,6,1]}],
  [.559,{move:[-.024,-.217,-.115],root:[29,0,1],chest:[26,-3,3],head:[3,-5,-3]}],
  [.671,{move:[-.027,-.205,-.103],root:[28,0,1],chest:[22,-5,3],head:[-27,-31,-6]}],
  [.768,{move:[-.022,-.212,-.104],root:[29,0,1],chest:[25,-4,2],head:[-21,-38,-4]}],
  [.88,{move:[-.004,-.222,-.115],root:[31,0,0],chest:[31,-2,0],head:[14,-12,3]}],
  [1,pant],
],brace)

const casualty:Motion[]=[
  clip('casualty','none','casualty-limp','다리 절며 걷기','Limping Walk',1.52,true,limp,
    [[.035,'오른발 지지'],[.144,'휘청임'],[.31,'왼발 착지'],[.665,'다리 끌기']],
    ['부상','절뚝임','이동','걷기','0.39 m/s'],{yaw:33}),
  clip('casualty','none','casualty-winded','복부 충격','Wind Knocked Out',2.21,false,winded,
    [[.139,'충격'],[.275,'뒷걸음'],[.365,'복부 감싸기'],[.587,'헛기침'],[.929,'회복']],
    ['피격','복부','비틀거림'],{yaw:-29}),
  clip('casualty','none','casualty-blast','폭발에 넘어지기','Blasted Forward',1.84,false,blast,
    [[.158,'폭압'],[.33,'공중 회전'],[.451,'손 짚기'],[.492,'낙하 충격'],[.703,'엎드림']],
    ['폭발','넉백','낙법','쓰러짐'],{yaw:-65,pitch:18,focus:[0,.86,.015],
    cues:[{kind:'dust',anchor:'floor',at:.47,end:.696,scale:.84}]}),
  clip('casualty','none','casualty-flash','섬광에 눈 가리기','Flash Daze',2.77,false,flash,
    [[.151,'섬광'],[.32,'눈 가리기'],[.535,'벽 더듬기'],[.661,'시야 확인'],[.91,'복귀']],
    ['섬광탄','실명','방향 감각','경직'],{yaw:-23}),
  clip('casualty','none','casualty-rally','승리의 주먹','Victory Fist Pump',1.96,false,rally,
    [[.11,'승리 확인'],[.223,'움츠리기'],[.438,'환호'],[.601,'착지'],[.802,'주먹 당기기']],
    ['사기','감정','기쁨','환호','점프'],{yaw:24,pitch:7,focus:[0,1.06,0],
    cues:[{kind:'dust',anchor:'footL',at:.598,end:.724,scale:.36}]}),
  clip('casualty','none','casualty-surrender','무릎 꿇고 항복','Kneeling Surrender',3.09,false,surrender,
    [[.191,'양손 들기'],[.406,'손을 머리로'],[.601,'오른쪽 무릎'],[.812,'두 무릎'],[1,'항복']],
    ['투항','항복','포로','비무장'],{yaw:32,pitch:11}),
  clip('casualty','none','casualty-collapse','옆으로 쓰러지기','Side Collapse',2.26,false,collapse,
    [[.11,'현기증'],[.268,'무릎 꺾임'],[.418,'옆으로 기울기'],[.541,'바닥 충격'],[.82,'탈력']],
    ['실신','기절','부상','쓰러짐'],{yaw:-18,pitch:18,focus:[-.36,.86,.09],
    cues:[{kind:'dust',anchor:'floor',at:.51,end:.704,scale:.61}]}),
  clip('casualty','none','casualty-exhausted','무릎 짚고 숨 고르기','Catching Breath',3.38,true,exhausted,
    [[.119,'들숨'],[.309,'날숨'],[.42,'기침'],[.671,'주변 살피기'],[.88,'고개 떨구기']],
    ['탈진','피로','호흡','체력 회복'],{yaw:-44,pitch:15,focus:[0,.74,.09],height:2.1}),
]

export default casualty
