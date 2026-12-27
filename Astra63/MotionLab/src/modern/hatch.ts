import { Euler, Matrix4, Quaternion, Vector3 } from 'three'
import { clamp, rad, track } from '../pose'
import type { Motion, Pose, PropTrack, V } from '../types'
import { createHatch, type HatchKind } from './hatchProp'
import { mission } from './mission'

type Side = 'L' | 'R'
type Step = [time:number,x:number,z:number,yaw:number,lift?:number,pitch?:number]
type Key = [time:number,pelvis:V,yaw:number,torso:V,look:V,left?:V,right?:V]
type Bind = (side: Side, point: Vector3, weight: number, pole?: V) => void
type Interact = (t: number, pose: Pose, bind: Bind) => void
const sides = ['L','R'] as const
const direction = (s: Side) => s==='L' ? 1 : -1
const xyz = (v: Vector3): V => [v.x,v.y,v.z]
const mul = ([x,y,z]: V,k: number): V => [x*k,y*k,z*k]
const facing = ([x,y,z]: V) => new Quaternion().setFromEuler(new Euler(rad(x),rad(y),rad(z),'YXZ'))
const smooth = (t: number,a: number,b: number) => {
  const f = clamp((t-a)/(b-a))
  return f*f*(3-2*f)
}
const held = (t: number,a: number,b: number,c: number,d: number) =>
  smooth(t,a,b)*(1-smooth(t,c,d))

// Compile one set of continuous curves for both the moving hardware and
// its grip targets. The final baked scene needs no constraints or callbacks.
function channel(...keys:[number,number][]) {
  const sample=track(keys.map(([t,k])=>[t,{move:[k,0,0]}]))
  return (t:number)=>sample(t).move![0]
}
function assembly(kind:HatchKind, tracks:PropTrack[], yaw:number, pitch:number, focus:V, height:number): Partial<Motion> {
  return { prop:{ id:'hatch-'+kind, create:()=>createHatch(kind), tracks }, yaw, pitch, focus, height }
}
const hinge:V = [.54,0,.66]
const lever:V = [-.91,1.04,-.115]
const doorPoint = (angle:number, point:V) => new Vector3(...point)
  .applyQuaternion(facing([0,angle,0])).add(new Vector3(...hinge))
function latch(angle:number, twist:number) {
  return doorPoint(angle,[lever[0]+.083*Math.cos(rad(twist)),lever[1]+.083*Math.sin(rad(twist)),lever[2]])
}
function swing(angle:(t:number)=>number, twist:(t:number)=>number, yaw:number, focus:V, pitch=16) {
  return assembly('swing',[
    {name:'HatchDoor',position:()=>[...hinge], rotation:t=>[0,angle(t),0]},
    {name:'HatchLever',position:()=>[...lever], rotation:t=>[0,0,twist(t)]},
  ],yaw,pitch,focus,2.75)
}

// The contact pivot changes from heel to toe as each boot rocks.
// Key values describe the flat sole projection and added swing clearance.
function steps(...keys: Step[]) {
  const sample=track(keys.map(([t,x,z,yaw,lift=0,pitch=0])=>[t,{move:[x,lift,z],root:[pitch,yaw,0]}]))
  return (p:Pose,side:Side,t:number)=>{
    const {move,root}=sample(t)
    const [pitch,yaw]=root!, a=rad(pitch), y=rad(yaw)
    const pivot=pitch>0 ? .156 : -.072
    const travel=pivot*(1-Math.cos(a))+.08*Math.sin(a)
    const [x,h,z]=move!
    p[`ankle${side}`]=[x+travel*Math.sin(y),h+.08*Math.cos(a)+pivot*Math.sin(a),z+travel*Math.cos(y)]
    p[`foot${side}`]=root!
    const lead=rad(.62*p.root![1]+.38*yaw+12*direction(side))
    p[`pole${side}`]=[x+.86*Math.sin(lead),.48,z+.86*Math.cos(lead)]
  }
}

function arm(p:Pose,side:Side) {
  const axis=new Vector3(...p[`upperArm${side}`]!)
  axis.x-=direction(side)*.205
  const d=Math.max(.158,Math.min(.638,axis.length()))
  axis.normalize()
  const x=axis.clone().cross(new Vector3(...p[`forearm${side}`]!)).normalize()
  const a=.30,b=.265+.075
  const c=(a*a+d*d-b*b)/(2*a*d)
  const pole=x.clone().cross(axis)
  const y=axis.multiplyScalar(-c).addScaledVector(pole,-Math.sqrt(1-c*c))
  const e=new Euler().setFromRotationMatrix(new Matrix4().makeBasis(x,y,x.clone().cross(y)),'YXZ')
  p[`upperArm${side}`]=mul([e.x,e.y,e.z],180/Math.PI)
  p[`forearm${side}`]=[-Math.acos((d*d-a*a-b*b)/(2*a*b))*180/Math.PI,0,0]
}

function actor(keys:Key[], left:ReturnType<typeof steps>,right:ReturnType<typeof steps>,interact:Interact): Motion['sample'] {
  const curve=track(keys.map(([t,move,yaw,chest,head,l,r])=>[t,{
    move, root:[0,yaw,0], chest, head,
    upperArmL:l??(t===0||t===1?[.265,-.481,.217]:undefined),
    upperArmR:r??(t===0||t===1?[-.248,-.455,.212]:undefined),
  }]))
  return t=>{
    const p=curve(t)
    p.spine=mul(p.chest!,.43)
    p.chest=mul(p.chest!,.57)
    p.neck=mul(p.head!,.38)
    p.head=mul(p.head!,.62)
    p.forearmL=[.59,-1,-.43]
    p.forearmR=[-.59,-1,-.43]
    p.handL=[0,15,0]
    p.handR=[0,-15,0]
    left(p,'L',t)
    right(p,'R',t)

    // Transform the world contact into the moving shoulder frame. The
    // distal IK link includes the .075 m offset from wrist to glove centre.
    const root=facing(p.root!), spine=root.clone().multiply(facing(p.spine!))
    const chest=spine.clone().multiply(facing(p.chest!))
    const centre=new Vector3(...p.move!)
    centre.y+=.96+.12
    centre.add(new Vector3(0,.18,0).applyQuaternion(spine)).add(new Vector3(0,.2,0).applyQuaternion(chest))
    chest.invert()
    interact(t,p,(side,target,weight,pole)=>{
      const goal=target.sub(centre).applyQuaternion(chest)
      const key=`upperArm${side}` as const
      p[key]=xyz(new Vector3(...p[key]!).lerp(goal,weight))
      if(pole) {
        const joint=`forearm${side}` as const
        p[joint]=xyz(new Vector3(...p[joint]!).lerp(new Vector3(...pole),weight))
      }
    })
    for(const side of sides) arm(p,side)
    return p
  }
}

// W153. The first step carries the wrist forward with the latch. The panel
// coasts past the released hand as the actor crosses the threshold.
const pushAngle=channel([0,0],[.274,0],[.39,10],[.5,25],[.606,46],[.763,86],[.862,82],[1,84])
const pushLever=channel([0,0],[.18,0],[.27,-29],[.578,-29],[.687,0],[1,0])
const push=mission('hatch',0,2.62,false,actor([
  [0,[-.07,-.069,-.056],-6,[8,-5,1],[8,-9,1]],
  [.18,[-.084,-.094,.045],-4,[17,4,4],[14,-16,-1],[.136,-.184,.278],[-.229,-.283,.38]],
  [.286,[-.062,-.14,.112],0,[23,8,5],[5,-25,-4]],
  [.38,[-.044,-.11,.188],5,[19,8,4],[-10,-19,-3],[.119,-.116,.267]],
  [.476,[-.136,-.135,.33],7,[22,12,4],[-17,-24,-5]],
  [.569,[-.151,-.115,.499],-4,[20,14,2],[-14,-10,-2],[.142,-.13,.259],[-.14,-.187,.417]],
  [.664,[-.081,-.142,.651],-8,[19,1,-3],[-15,9,2],[.139,-.161,.258],[-.129,-.266,.324]],
  [.77,[-.114,-.118,.903],4,[14,4,1],[-11,-9,-1],[.146,-.312,.242],[-.287,-.457,.104]],
  [.867,[-.115,-.092,1.178],-5,[14,-8,-2],[-7,19,1],[.199,-.373,.183],[-.164,-.299,.316]],
  [1,[-.087,-.08,1.391],0,[8,-5,0],[-4,13,0]],
],steps([0,.082,.115,5],[.449,.082,.115,5,0,19],[.531,.075,.418,1,.105,16],
  [.621,.059,.79,1],[.773,.059,.79,1,0,22],[.85,.062,1.145,1,.114,10],[.955,.07,1.511,4]),
steps([0,-.232,-.198,-13],[.227,-.232,-.198,-13,0,17],[.327,-.236,.154,-8,.118,13],
  [.429,-.26,.483,-5],[.603,-.26,.483,-5,0,22],[.694,-.268,.825,-4,.12,14],[.809,-.267,1.214,-7]),
(t,p,bind)=>{
  const hold=held(t,.035,.18,.586,.699)
  bind('R',latch(pushAngle(t),pushLever(t)),hold,[-.68,-1,-.34])
  p.handR=[0,-15-43*hold,0]
}),swing(pushAngle,pushLever,-142,[0,1,.78]))

// W154. Back out of the swept volume, stepping around the free edge.
const pullAngle=channel([0,0],[.284,0],[.4,-12],[.536,-34],[.657,-58],[.8,-84],[.892,-81],[1,-83])
const pullLever=channel([0,0],[.2,0],[.284,-29],[.755,-29],[.829,0],[1,0])
const pull=mission('hatch',1,2.83,false,actor([
  [0,[-.35,-.089,-.03],10,[11,-3,-3],[9,3,1]],
  [.195,[-.347,-.121,.064],5,[24,-8,-7],[5,11,4],[.13,-.292,.353],[-.223,-.192,.233]],
  [.292,[-.305,-.168,-.019],3,[26,-7,-4],[1,6,4]],
  [.397,[-.286,-.179,-.267],8,[21,-15,2],[4,12,-1],[.155,-.245,.354],[-.347,-.333,.11]],
  [.514,[-.238,-.156,-.427],11,[15,-13,5],[-1,18,-1]],
  [.615,[-.083,-.16,-.604],11,[14,-3,4],[-6,22,-2],[.245,-.204,.357],[-.371,-.403,.066]],
  [.701,[.169,-.149,-.695],3,[17,4,2],[-2,7,-1]],
  [.793,[.435,-.145,-.711],-6,[15,5,4],[-4,-13,-2],[.318,-.141,.32],[-.206,-.263,.246]],
  [.902,[.392,-.148,-.791],-14,[9,-12,-4],[-6,-14,2],[.347,-.328,.205]],
  [1,[.308,-.092,-.815],-21,[11,-9,-1],[-7,-3,2]],
],steps([0,-.168,.112,12],[.336,-.168,.112,12,0,19],[.429,-.083,-.129,19,.087,9],
  [.518,.061,-.472,12],[.64,.061,-.472,12,0,8],[.728,.308,-.76,5,.074,-4],[.808,.579,-.831,-9]),
steps([0,-.53,-.151,-6],[.177,-.53,-.151,-6,0,9],[.266,-.519,-.337,-7,.076,9],
  [.361,-.473,-.574,-4],[.515,-.473,-.574,-4,0,12],[.604,-.213,-.766,-10,.103,5],[.7,.109,-.934,-26]),
(t,p,bind)=>{
  const hold=held(t,.051,.2,.805,.888)
  bind('L',latch(pullAngle(t),pullLever(t)),hold,[1,.066,-.32])
  p.handL=[0,15+46*hold,0]
}),swing(pullAngle,pullLever,126,[0,1,-.035],21))


// W155. Test the plate with both hands, recoil, then take the second
// impact on the right shoulder. Only the second impact releases the door.
const bargeAngle=channel([0,0],[.173,0],[.207,2.4],[.26,0],[.456,0],[.558,55],[.68,89],[.786,81],[1,85])
const barge=mission('hatch',2,2.37,false,actor([
  [0,[-.057,-.118,-.123],-4,[14,-7,0],[0,-5,2]],
  [.108,[-.029,-.128,.001],-9,[21,-3,-2],[-5,15,0],[.222,-.096,.379],[-.161,-.16,.338]],
  [.175,[.014,-.164,.129],-3,[28,1,-4],[-6,3,3]],
  [.218,[.022,-.206,.16],-1,[33,3,-6],[-9,3,4]],
  [.283,[-.054,-.113,-.029],-13,[4,-6,4],[8,13,-2],[.234,-.071,.407],[-.151,-.034,.421]],
  [.354,[-.117,-.225,-.108],19,[21,9,6],[-11,-26,-2],[.312,-.249,.173],[-.1,-.122,.254]],
  [.412,[-.118,-.174,.102],29,[19,23,3],[4,-49,4],[.287,-.213,.219],[.041,-.072,.258]],
  [.456,[-.081,-.19,.256],32,[18,26,7],[11,-58,5],[.233,-.191,.215],[.046,-.033,.247]],
  [.481,[-.06,-.208,.269],36,[24,25,9],[17,-63,7],[.207,-.138,.219],[.028,-.018,.247]],
  [.558,[-.101,-.183,.499],23,[27,10,3],[-16,-28,0],[.272,-.225,.172],[-.073,.011,.291]],
  [.673,[-.101,-.164,.801],-6,[24,-4,-4],[-15,14,3],[.138,-.145,.272],[-.366,-.307,.095]],
  [.792,[-.118,-.135,1.097],7,[14,7,3],[-11,-15,-1],[.238,-.429,.117],[-.149,-.087,.319]],
  [.914,[-.056,-.107,1.319],1,[11,-12,-3],[-5,31,1],[.162,-.134,.323],[-.263,-.375,.125]],
  [1,[-.082,-.092,1.395],-7,[9,-9,0],[-6,22,0]],
],steps([0,.116,.124,7],[.442,.116,.124,7,0,22],[.529,.085,.46,7,.105,14],
  [.623,.057,.865,4],[.737,.057,.865,4,0,21],[.827,.067,1.164,2,.102,15],[.948,.124,1.546,7]),
steps([0,-.243,-.283,-16],[.193,-.243,-.283,-16,0,22],[.326,-.243,-.283,-16,0,18],
  [.402,-.251,-.026,9,.098,4],[.472,-.225,.18,28],[.552,-.225,.18,28,0,24],
  [.652,-.267,.776,-1,.124,8],[.766,-.247,1.206,-11]),
(t,p,bind)=>{
  const touch=held(t,.03,.17,.224,.303)
  bind('L',doorPoint(bargeAngle(t),[-.325,1.248,-.095]),touch,[.65,-.74,-.39])
  bind('R',doorPoint(bargeAngle(t),[-.71,1.172,-.095]),touch,[-.68,-.83,-.33])
  const tuck=held(t,.313,.418,.49,.61)
  p.forearmR=xyz(new Vector3(...p.forearmR!).lerp(new Vector3(-.68,-.95,.31),tuck))
  p.handR=[0,-12+55*tuck,0]
}),swing(bargeAngle,()=>0,146,[0,1,.63],14))

// W156. Contact is authored at the tip of the raised boot. Remove the
// rotated sole offset to get the exact ankle goal while the plate closes.
const secureAngle=channel([0,-25],[.235,-25],[.37,-14],[.48,0],[.523,-1.2],[.572,0],[1,0])
const secureLever=channel([0,-28],[.57,-28],[.653,0],[1,0])
const secure=mission('hatch',3,2.68,false,actor([
  [0,[-.093,-.1,-.291],7,[11,-11,2],[9,-13,0]],
  [.143,[-.147,-.144,-.267],-1,[19,7,3],[15,-14,1],[.315,-.271,.197],[-.126,-.242,.265]],
  [.235,[-.076,-.115,-.223],-11,[11,7,1],[17,-5,1],[.352,-.209,.111]],
  [.375,[-.103,-.119,-.135],-9,[8,8,-4],[16,-9,3],[.409,-.265,.064]],
  [.48,[-.133,-.128,-.055],-12,[15,12,-4],[7,-12,4],[.429,-.278,.077]],
  [.556,[-.141,-.115,-.041],-9,[17,10,-3],[8,-19,3]],
  [.653,[-.119,-.156,-.007],-4,[21,4,2],[10,-24,-2],[.254,-.202,.212],[-.127,-.106,.363]],
  [.757,[-.086,-.164,.067],-8,[19,13,4],[7,-26,-1]],
  [.9,[-.106,-.099,-.013],-9,[9,-4,1],[2,-9,0],[.189,-.288,.238],[-.181,-.193,.254]],
  [1,[-.096,-.093,-.042],-5,[8,-8,1],[-5,-11,0]],
],steps([0,.105,-.194,4],[.086,.105,-.194,4,0,11],[.163,.093,.018,-10,.125,6],
  [.247,.139,.152,-21,.216,-36],[.58,.087,.369,-2,.239,-35],[.684,.091,.29,3,.146,-10],[.779,.106,.159,6]),
steps([0,-.236,-.31,-15],[.556,-.236,-.31,-15,0,13],[.765,-.236,-.31,-15,0,14],
  [.828,-.255,-.253,-19,.064,3],[.919,-.273,-.211,-21]),
(t,p,bind)=>{
  const angle=secureAngle(t), w=held(t,.109,.235,.562,.704)
  const end=doorPoint(angle,[-.581,.29,-.063])
  const tip:V=[-39,angle,0]
  end.sub(new Vector3(0,-.08,.156).applyQuaternion(facing(tip)))
  p.ankleL=xyz(new Vector3(...p.ankleL!).lerp(end,w))
  p.footL=xyz(new Vector3(...p.footL!).lerp(new Vector3(...tip),w))
  p.poleL=[.472,.76,.63]
  const grip=held(t,.02,.193,.719,.855)
  bind('R',latch(angle,secureLever(t)),grip,[-.38,-1,-.37])
  p.handR=[0,-14-51*grip,0]
}),swing(secureAngle,secureLever,116,[0,.999,.211],18))

// W157. Two fixed heights on a vertical rail, with an alternating lateral
// step beneath the moving centre of mass.
const slideX=channel([0,0],[.281,0],[.39,.156],[.506,.532],[.61,.865],[.7,1.08],[1,1.08])
const slide=mission('hatch',4,3.11,false,actor([
  [0,[-.352,-.078,-.049],13,[10,4,0],[5,-12,1]],
  [.154,[-.316,-.127,.013],7,[19,-3,-4],[8,-3,3],[.118,.026,.313],[-.119,-.227,.344]],
  [.238,[-.288,-.107,.053],-3,[16,2,-4],[4,7,4]],
  [.309,[-.346,-.182,.027],-4,[24,4,-1],[0,21,-3]],
  [.39,[-.226,-.163,.04],4,[17,7,-7],[-3,26,7]],
  [.496,[.063,-.152,.022],9,[17,7,-6],[1,15,6],[.189,-.063,.389],[-.099,-.217,.357]],
  [.585,[.341,-.118,.059],3,[14,12,-11],[-1,14,7]],
  [.702,[.664,-.175,.037],-1,[22,6,-11],[2,16,7]],
  [.771,[.742,-.136,.019],1,[15,1,-3],[-2,-6,2]],
  [.84,[.688,-.099,-.026],-12,[11,-16,3],[-4,-28,-1],[.237,-.055,.311],[-.128,-.227,.332]],
  [1,[.571,-.084,-.06],-24,[9,-16,1],[-8,-20,1]],
],steps([0,-.159,.093,19],[.286,-.159,.093,19,0,6],[.381,.028,.152,24,.094,-2],
  [.454,.276,.124,22],[.51,.276,.124,22,0,14],[.592,.517,.143,23,.107,7],[.699,.865,.106,6]),
steps([0,-.493,-.13,-12],[.39,-.493,-.13,-12,0,17],[.474,-.214,-.101,2,.105,9],
  [.547,.046,-.081,-6],[.616,.046,-.081,-6,0,15],[.705,.305,-.127,-13,.083,4],[.795,.478,-.146,-18]),
(t,p,bind)=>{
  const x=slideX(t)-.27
  const l=held(t,.054,.204,.782,.901),r=held(t,.093,.238,.733,.849)
  bind('L',new Vector3(x,1.28,.52),l,[.8,-.76,-.41])
  bind('R',new Vector3(x,1.04,.52),r,[-.73,-.83,-.21])
  p.handL=[0,12+46*l,0]
  p.handR=[0,-12-48*r,0]
}),assembly('slider',[{name:'HatchSlide',position:t=>[slideX(t),0,.66],rotation:()=>[0,0,0]}],-131,16,[.469,1,.258],2.67))


// W158. Two loaded turns separated by staggered re-grips. The rim is
// stationary while each hand arcs out of plane to a new point on it.
const spin=channel([0,0],[.207,0],[.249,-3],[.348,43],[.43,72],[.624,72],[.732,121],[.803,146],[.862,144],[1,144])
const wheel=mission('hatch',5,3.46,false,actor([
  [0,[-.071,-.09,-.048],9,[11,2,-1],[12,-9,1]],
  [.103,[-.017,-.126,-.023],0,[16,3,0],[5,5,-1],[.318,-.168,.282],[-.288,.084,.387]],
  [.19,[.034,-.155,.018],-5,[21,0,-7],[7,9,3]],
  [.249,[.071,-.189,.059],-7,[22,-1,-11],[1,8,6]],
  [.348,[-.034,-.121,-.017],3,[16,2,7],[0,-12,-3]],
  [.43,[-.096,-.162,.036],7,[21,-3,13],[2,-9,-8],[.248,.104,.342],[-.281,-.199,.343]],
  [.544,[-.024,-.105,-.036],-6,[13,3,-2],[6,15,3]],
  [.623,[.092,-.165,.031],-12,[22,1,-13],[4,17,7],[.282,-.164,.378],[-.249,.105,.361]],
  [.736,[-.016,-.111,-.021],2,[14,6,6],[4,-15,-4]],
  [.816,[-.081,-.151,.044],12,[23,-6,15],[1,-11,-11]],
  [.894,[-.056,-.122,-.026],6,[16,-2,4],[-2,-5,-2],[.295,.038,.322],[-.294,-.21,.345]],
  [1,[-.014,-.084,-.065],3,[7,4,0],[1,7,1]],
],steps([0,.158,.098,11],[.365,.158,.098,11,0,9],[.553,.158,.098,11],[.772,.158,.098,11,0,11],[1,.158,.098,11]),
steps([0,-.201,-.162,-18],[.237,-.201,-.162,-18,0,11],[.44,-.201,-.162,-18],[.626,-.201,-.162,-18,0,13],[.86,-.201,-.162,-18]),
(t,p,bind)=>{
  for(const side of sides) {
    const left=side==='L'
    const handover=left?smooth(t,.431,.537):smooth(t,.519,.617)
    const angle=spin(t)+(left?-36:144)-72*handover
    const grip=held(t,left?.061:.034,left?.19:.172,left?.852:.878,left?.949:.97)
    const point=new Vector3(.295*Math.cos(rad(angle)),1.23+.295*Math.sin(rad(angle)),
      .51-.131*Math.sin(Math.PI*handover)**2)
    bind(side,point,grip,[direction(side)*.68,-.9,-.34])
    p[`hand${side}`]=[0,direction(side)*21+grip*(angle-(left?0:180)),0]
  }
}),assembly('wheel',[{name:'HatchWheel',position:()=>[0,1.23,.51],rotation:t=>[0,0,spin(t)]}],139,18,[0,1,.306],2.68))

// Both lids rotate about transverse hinge pins. The grip centres are beyond
// the free edge so the wrists never have to travel through the plate.
const floorHinge:V=[0,.045,1.17], overheadHinge:V=[0,2.15,1.27]
const raise=channel([0,0],[.322,0],[.394,7],[.508,31],[.64,56],[.742,69],[.792,68],[1,68])
const lower=channel([0,0],[.316,0],[.398,-13],[.48,-31],[.61,-58],[.765,-90],[.81,-88],[.856,-90],[1,-90])
function crossbar(t:number,p:Pose,bind:Bind,high:boolean) {
  const angle=high?lower(t):raise(t)
  const rotation=facing([angle,0,0])
  for(const side of sides) {
    const s=direction(side)
    const contact=high?held(t,.091,.29,.854,.95):held(t,.168,.315,.811,.927)
    const bar=new Vector3((high?.184:.153)*s,high?-.065:.065,high?-1.005:-.895)
      .applyQuaternion(rotation).add(new Vector3(...(high?overheadHinge:floorHinge)))
    bind(side,bar,contact,high?[.95*s,-.62,-.41]:[.16*s,-.91,-.25])
    p[`hand${side}`]=[0,s*(12+contact*(high?48:-54)),0]
  }
}

const floor=mission('hatch',6,3.22,false,actor([
  [0,[.033,-.097,-.192],-7,[13,7,1],[26,1,1]],
  [.098,[.053,-.164,-.193],0,[21,-3,-2],[24,3,1],[.17,-.27,.347],[-.238,-.451,.26]],
  [.167,[.008,-.288,-.178],-2,[38,1,1],[16,1,0],[.159,-.062,.447],[-.163,-.064,.435]],
  [.263,[.002,-.504,-.2],0,[67,0,0],[-6,0,0],[.239,-.134,.493],[-.239,-.136,.49]],
  [.315,[0,-.588,-.195],0,[81,0,0],[-24,0,0]],
  [.361,[-.015,-.571,-.201],0,[78,-1,2],[-25,4,0]],
  [.44,[.009,-.478,-.116],1,[60,-1,1],[-12,3,0]],
  [.51,[.035,-.391,-.043],1,[47,-3,-2],[-7,4,0]],
  [.617,[.014,-.312,.059],0,[41,0,-1],[-16,0,0]],
  [.739,[.032,-.236,.203],0,[33,0,-1],[-11,0,0]],
  [.8,[.055,-.248,.221],-2,[34,2,-2],[-9,0,2]],
  [.88,[.018,-.177,.083],0,[23,2,-1],[6,-3,2],[.275,-.186,.345],[-.284,-.151,.381]],
  [1,[-.008,-.085,-.03],-7,[11,6,1],[16,3,0]],
],steps([0,.172,-.082,9],[.088,.172,-.082,9,0,7],[.159,.248,-.087,21,.067,3],
  [.214,.281,-.13,29],[.509,.281,-.13,29,0,9],[.574,.26,-.091,21,.087,4],
  [.649,.217,.024,8],[.781,.217,.024,8,0,18],[.92,.217,.024,8]),
steps([0,-.228,-.329,-25],[.166,-.228,-.329,-25,0,11],[.242,-.267,-.301,-28,.058,13],
  [.307,-.296,-.257,-32,0,21],[.587,-.296,-.257,-32,0,26],[.673,-.263,-.136,-18,.083,8],
  [.742,-.179,-.034,-14],[.823,-.179,-.034,-14],[.907,-.195,-.104,-16,.057,6],[.976,-.202,-.197,-17]),
(t,p,bind)=>{
  p.poleL=[1.05,.48,.38]
  p.poleR=[-1.05,.41,.38]
  crossbar(t,p,bind,false)
}),assembly('floor',[{name:'HatchFloor',position:()=>[...floorHinge],rotation:t=>[raise(t),0,0]}],-64,23,[0,.767,.392],2.39))

const overhead=mission('hatch',7,2.94,false,actor([
  [0,[-.023,-.089,-.064],8,[9,-4,-3],[-26,9,2]],
  [.094,[.047,-.105,.009],3,[2,-1,-2],[-33,4,1],[.307,-.102,.441],[-.324,-.126,.424]],
  [.17,[.011,-.039,.071],0,[-6,1,-2],[-34,0,0],[.302,.327,.386],[-.291,.274,.405]],
  [.29,[0,.043,.133],0,[2,0,0],[-41,0,0],[.228,.536,.216],[-.237,.561,.217]],
  [.346,[.015,.031,.128],0,[3,0,-1],[-39,0,0]],
  [.418,[-.017,-.074,.074],-2,[2,4,0],[-31,0,0]],
  [.481,[.006,-.168,.018],0,[4,0,-2],[-22,0,1],[.344,.081,.391],[-.314,.079,.389]],
  [.575,[.056,-.192,.179],0,[12,4,-2],[-14,-1,1]],
  [.67,[.007,-.138,.393],-1,[19,0,2],[-11,3,0]],
  [.765,[.019,-.164,.747],0,[21,-1,1],[-3,0,0]],
  [.813,[-.017,-.194,.778],-2,[24,1,1],[-4,2,0]],
  [.904,[.021,-.12,.684],3,[12,-3,-1],[-2,9,1],[.273,-.101,.393],[-.218,-.171,.368]],
  [1,[.016,-.085,.624],2,[6,-6,0],[-14,3,1]],
],steps([0,.143,.072,7],[.17,.143,.072,7,0,7],[.288,.143,.072,7,0,33],
  [.355,.143,.072,7,0,29],[.45,.143,.072,7],[.558,.143,.072,7,0,13],
  [.654,.158,.485,9,.118,8],[.753,.18,.869,8],[1,.18,.869,8]),
steps([0,-.186,-.179,-11],[.07,-.186,-.179,-11],[.134,-.161,-.063,-5,.077,8],
  [.204,-.149,.042,-7,0,14],[.29,-.149,.042,-7,0,32],[.351,-.149,.042,-7,0,29],
  [.441,-.149,.042,-7],[.483,-.149,.042,-7,0,7],[.555,-.127,.266,-6,.091,6],
  [.615,-.133,.483,-7],[.81,-.133,.483,-7,0,22],[.953,-.133,.483,-7]),
(t,p,bind)=>crossbar(t,p,bind,true)),assembly('overhead',[
  {name:'HatchOverhead',position:()=>[...overheadHinge],rotation:t=>[lower(t),0,0]},
],-132,2,[0,1.086,.618],2.78))

const hatch:Motion[]=[push,pull,barge,secure,slide,wheel,floor,overhead]
export default hatch
