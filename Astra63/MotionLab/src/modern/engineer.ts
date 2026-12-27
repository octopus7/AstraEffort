import { Euler, Matrix4, Quaternion, Vector3 } from 'three'
import { clamp, rad, track, wave } from '../pose'
import type { Rig } from '../rig'
import type { Motion, Pose, V } from '../types'
import { Batch, finishes } from '../weapons/forge'
import { clip } from './common'

// The +Z axis runs from the D grip through the ash shaft to the cutting edge.
// Each row is [station, half width, hollow, lip]. Use the same cross sections
// for the forged scoop and the ground constraint, including rolled strokes.
const sections = [
  [.59, .096, -.005, .016], [.61, .112, -.007, .022],
  [.70, .115, -.016, .030], [.768, .103, -.014, .025],
  [.815, .071, -.007, .016], [.844, .028, -.002, .004],
  [.85, .012, 0, 0],
]
const columns = [-1, -.93, -.44, 0, .44, .93, 1]
function scoop(row:number, i:number, bottom:boolean):V {
  const [z, w, hollow, lip] = sections[row]
  const k = columns[i]
  const thickness = z === .85 ? .0007 : Math.abs(k) === 1 ? .0014 : .003
  return [w*k, hollow + k*k*lip + (bottom ? -thickness : thickness), z]
}

const hull:V[] = sections.flatMap((_, j) =>
  columns.flatMap((_, i) => [scoop(j, i, false), scoop(j, i, true)]))
for (const x of [-.113,.113]) for (const y of [-.017,.032]) hull.push([x,y,.58],[x,y,.607])

function forgeShovel() {
  const b = new Batch()
  const rubber = 0x202827, grip = 0x394238, olive = 0x677448, orange = 0xf2a437
  const dark = 0x303f43, steel = 0x67777b, nick = 0xb1beb9, ash = 0x967448
  // Closed D frame with an inset rubber crossbar.
  b.plate([[-.077,-.024],[.077,-.024],[.077,.021],[-.077,.021]],-.021,.021,rubber,grip,'impact')
  for (const s of [-1,1]) {
    b.plate([[s*.068,-.029],[s*.088,-.019],[s*.088,.041],[s*.029,.146],
      [s*.006,.146],[s*.066,.033]],-.014,.014,olive,dark,'impact')
    b.plate([[s*.04,.086],[s*.053,.086],[s*.042,.107],[s*.028,.107]],
      -.015,.015,orange,olive,'impact')
    // Serrated steps for the boot. The top contact plane is z=.58.
    b.plate([[s*.034,.58],[s*.113,.58],[s*.113,.607],[s*.034,.607]],
      -.017,.032,steel,dark,'impact')
    for (let i=0;i<4;i++) {
      const x = s*(.047+i*.017)
      b.plate([[x-.004,.58],[x+.004,.58],[x+.004,.597],[x-.004,.597]],
        -.0172,.0322,nick,steel,'impact')
    }
  }
  b.turn([[.102,0,dark],[.125,.028,olive],[.157,.027,dark],[.162,.027,orange],
    [.176,.027,dark],[.181,.026,ash],[.20,.022,ash],[.42,.021,grip],
    [.425,.024,grip],[.474,.024,rubber],[.481,.023,orange],[.497,.023,dark],
    [.502,.024,steel],[.531,.024,dark],[.541,.031,olive],[.572,.031,steel],
    [.595,.033,dark],[.632,.031,steel],[.676,.021,dark],[.69,0,dark]],12)
  for (let i=0;i<6;i++) {
    const z = .425+i*.009
    b.turn([[z,.0238,dark],[z+.002,.025,rubber],[z+.005,.0238,grip]],12)
  }
  // Thick folded steel, sharpened perimeter and contrasting central spine.
  for (let j=0;j<sections.length;j++) {
    for (let i=0;i<columns.length-1;i++) {
      for (const back of [false,true]) {
        const a=scoop(j,i,back), d=scoop(j,i+1,back)
        if (j===0 || j===sections.length-1) {
          if (!back) b.quad(a,d,scoop(j,i+1,true),scoop(j,i,true),nick,j!==0)
        }
        if (j===0) continue
        const edge = i===0 || i===columns.length-2 || j===sections.length-1
        b.quad(scoop(j-1,i,back),a,d,scoop(j-1,i+1,back),
          edge ? nick : i===1 || i===4 ? steel : back ? dark : 0x4a5b5d, back)
      }
    }
    if (j) for (const i of [0,columns.length-1]) {
      b.quad(scoop(j-1,i,false),scoop(j-1,i,true),scoop(j,i,true),scoop(j,i,false),nick,i!==0)
    }
  }
  const finish = finishes([], [olive,ash,rubber,grip,orange], [])
  finish.material.name = 'Field shovel • painted steel, ash and rubber'
  finish.material.emissiveMap!.name = 'Unlit inlays'
  const mesh = b.mesh('entrenchingShovel',new Batch(),finish)
  mesh.castShadow = mesh.receiveShadow = true
  return mesh
}
let shovel: ReturnType<typeof forgeShovel> | undefined
export function equipEngineer(rig:Rig):void {
  shovel ??= forgeShovel()
  rig.bones.gripR.add(shovel.clone())
}

const X = new Vector3(1,0,0)
const rotation = ([x,y,z]:V) => new Quaternion().setFromEuler(new Euler(rad(x),rad(y),rad(z),'YXZ'))
function angles(q:Quaternion):V {
  const e = new Euler().setFromQuaternion(q,'YXZ')
  return [e.x/rad(1), e.y/rad(1), e.z/rad(1)]
}

// Solve twice in chest coordinates. First estimate a neutral reach, then
// subtract the oriented glove to solve for the wrist. This keeps the D bar
// across the knuckles instead of running lengthwise down the forearm.
function grip(p:Pose, side:'L'|'R', goal:Vector3, orientation:Quaternion, braced:boolean,
  contact:number, trail:boolean) {
  const s = side==='L'?1:-1
  const axis = goal.sub(new Vector3(s*.205,.2,0))
  const bend = braced ? clamp((.115-s*axis.x)/.26) : 0
  const brace = bend*bend*(3-2*bend)
  const pole = new Vector3(s*(.85+.73*brace),-1,-.68+1.18*brace)
  function links(delta:Vector3, length:number) {
    const d = Math.min(.3+length-.00001,Math.max(Math.abs(.3-length)+.00001,delta.length()))
    const direction = delta.clone().normalize()
    const x = direction.clone().cross(pole).normalize()
    const z = direction.clone().cross(x)
    const upper = new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(x,direction.negate(),z))
    const alpha = Math.acos((.3**2+d*d-length**2)/(.6*d))
    const beta = Math.acos((d*d-.3**2-length**2)/(.6*length))
    upper.multiply(new Quaternion().setFromAxisAngle(X,alpha))
    const fore = new Quaternion().setFromAxisAngle(X,-beta)
    return { upper, fore, frame:upper.clone().multiply(fore) }
  }
  let limb = links(axis,.34)
  const palm = limb.frame.clone()
  if (contact>0) {
    const tangent = side==='L' ? new Vector3(0,0,-1) : new Vector3(trail?-1:1,0,0)
    tangent.applyQuaternion(orientation).applyQuaternion(palm.clone().invert())
    const turn = Math.atan2(tangent.x,tangent.z)
    const curl = Math.asin(Math.max(-1,Math.min(1,-tangent.y)))
    palm.multiply(new Quaternion().setFromEuler(new Euler(
      Math.max(-.65,Math.min(.65,curl))*contact, turn*contact, 0, 'YXZ')))
    const wrist = new Vector3(0,.075,0).applyQuaternion(palm).add(axis)
    limb = links(wrist,.265)
    const twist = new Quaternion().setFromAxisAngle(new Vector3(0,1,0),turn*.78*contact)
    limb.fore.multiply(twist)
    limb.frame.multiply(twist)
  }
  p[`upperArm${side}`] = angles(limb.upper)
  p[`forearm${side}`] = angles(limb.fore)
  p[`hand${side}`] = angles(limb.frame.invert().multiply(palm))
  p[`grip${side}`] = angles(palm.invert().multiply(orientation))
}

// The sole contact is the pivot for a planted boot.
// A forward lunge can lift the rear heel without dragging the toe.
function boot(p:Pose, side:'L'|'R', x:number,z:number,yaw:number, pitch:number, lift=0) {
  const edge = pitch<0?-.072:.156
  const a = rad(pitch), h = rad(yaw)
  const roll = .08*Math.sin(a)+edge*(1-Math.cos(a))
  p[`ankle${side}`] = [x+roll*Math.sin(h),lift+.08*Math.cos(a)+edge*Math.sin(a),z+roll*Math.cos(h)]
  p[`foot${side}`] = [pitch,yaw,0]
}

type Stance = [x:number,z:number,yaw:number]
type Beat = [at:number, pelvis:V, lean:V, gaze:V, handle:V, direction:V, support:number|V]

// Handle keys store the horizontal position of the right hand (or the
// fulcrum when levering) and vertical *clearance of the lowest blade point*.
// Support keys are either a distance along the shaft or a free glove in
// stage coordinates. The free arm can release and regrip between beats.
type Technique = {pivot?:boolean, trail?:boolean, heel?:number}
function action(left:Stance,right:Stance,beats:Beat[],{pivot=false,trail=false,heel=0}:Technique={}) {
  // The intermediate track uses neck.x as a release weight. The actual
  // neck and head share the gaze angles after the track has been sampled.
  const curve = track(beats.map(([at,move,chest,head,handR,gripR,support]) =>
    [at,{ move,chest,head,handR,gripR,
      handL:typeof support==='number'?undefined:support,
      gripL:typeof support==='number'?[support,0,0]:undefined,
      neck:[typeof support==='number'?0:1,0,0],
    }]))
  return (t:number):Pose => {
    const key = curve(t)
    const [x,y,z] = key.move!, [a,b,c] = key.chest!, [u,v,w] = key.head!
    const p:Pose = {
      move:[x,y-.96,z],root:[a*.19,b*.28,0],spine:[a*.44,b*.42,c*.45],
      chest:[a*.37,b*.3,c*.55],neck:[u*.35,v*.4,w*.35],head:[u*.65,v*.6,w*.65],
      ankleL:[left[0],.08,left[1]],footL:[0,left[2],0],
      poleL:[x+.52+.338*clamp((.642-y)/.166),.44,.82],poleR:[x-.335,.44,.82],
    }
    // Heel rise follows the depth of the squat and the forward weight shift.
    const compress = clamp((.78-y+.54*(z-right[1]))/.395)
    const toe = heel*compress*compress*(3-2*compress)
    boot(p,'R',...right,toe)
    const base = rotation(p.root!)
    const center = new Vector3(0,.12,0).applyQuaternion(base).add(new Vector3(x,y,z))
    base.multiply(rotation(p.spine!))
    center.add(new Vector3(0,.18,0).applyQuaternion(base))
    base.multiply(rotation(p.chest!)).invert()
    const q = rotation(key.gripR!)
    const n = new Vector3(0,1,0).applyQuaternion(q.clone().invert())
    let floor = Infinity
    for (const point of hull) floor = Math.min(floor,n.x*point[0]+n.y*point[1]+n.z*point[2])
    const [hx,clearance,hz] = key.handR!
    const hand = new Vector3(hx,clearance-floor,hz)
    if (pivot) {
      const tip = new Vector3(0,0,.85).applyQuaternion(q)
      hand.x -= tip.x
      hand.z -= tip.z
    }
    const support = new Vector3(0,0,key.gripL?.[0]??0).applyQuaternion(q).add(hand)
    if (key.handL) support.lerp(new Vector3(...key.handL),key.neck![0])
    const facing = base.clone().multiply(q)
    grip(p,'R',hand.sub(center).applyQuaternion(base),facing,!!key.gripL,1,trail)
    grip(p,'L',support.sub(center).applyQuaternion(base),facing,!!key.gripL,1-key.neck![0],false)
    return p
  }
}

// 113. Draw the shoulders back, drive the blade into the cut, then break
// contact with a short, diagonal withdrawal.
const dig = clip('engineer','none','engineer-dig','참호 파기','Trench Dig',1.78,true,
  action([.19,.19,14],[-.21,-.25,-10],[
    [0,  [-.035,.782,-.04],[21,-17,5],[13,17,-2],[-.08,.316,.379],[62,25,2],.27],
    [.17,[-.081,.862,-.10],[7,-26,4],[28,24,0],[-.19,.61,.32],[54,38,-5],.32],
    [.26,[-.053,.835,-.055],[14,-22,6],[23,15,-3],[-.128,.49,.364],[62,28,-4],.315],
    [.41,[.026,.621,.084],[43,-8,-2],[-3,7,1],[-.01,0,.497],[78,12,0],.206],
    [.48,[.043,.593,.056],[46,-3,-4],[-11,4,0],[.002,0,.51],[76,11,0],.215],
    [.61,[.01,.595,.022],[44,-4,-3],[-7,5,3],[-.029,0,.441],[71,15,-3],.226],
    [.78,[-.046,.675,-.038],[34,-19,4],[3,13,0],[-.134,.121,.315],[65,32,-9],.26],
    [1,  [-.035,.782,-.04],[21,-17,5],[13,17,-2],[-.08,.316,.379],[62,25,2],.27],
  ],{heel:56}),[[.17,'들기'],[.41,'찍기'],[.61,'당기기'],[.78,'회수']],['야전삽','공병','참호','반복'],{yaw:-39,pitch:12})

// 114. Brace the boots, rock the handle through a fixed point and lever back.
const pry = clip('engineer','none','engineer-pry','삽자루 젖히기','Pry with Shovel',2.42,false,
  action([.224,.268,18],[-.204,-.245,-6],[
    [0,  [.03,.673,.052],[36,2,-4],[6,-4,2],[.04,.12,.63],[79,10,0],.253],
    [.13,[.045,.634,.059],[42,5,-6],[-2,-6,1],[.04,0,.615],[78,14,0],.242],
    [.27,[.074,.55,.151],[53,12,-7],[-17,-9,4],[.04,0,.615],[93,22,0],.247],
    [.38,[.062,.568,.132],[53,9,-4],[-15,-4,2],[.04,0,.615],[91,20,0],.236],
    [.56,[-.06,.611,-.054],[34,-14,4],[3,17,-5],[.04,0,.615],[67,24,0],.207],
    [.69,[-.079,.587,-.096],[33,-17,6],[9,20,-3],[.04,0,.615],[63,25,0],.196],
    [.75,[-.103,.646,-.13],[28,-20,8],[15,22,-5],[.04,.086,.615],[58,28,3],.215],
    [.9, [-.063,.73,-.055],[21,-13,4],[17,11,-3],[.086,.253,.722],[63,29,8],.249],
    [1,  [-.038,.723,-.02],[24,-11,3],[12,12,0],[.096,.208,.742],[67,25,4],.241],
  ],{pivot:true,heel:53}),[[.13,'받치기'],[.27,'밀기'],[.69,'젖히기'],[.75,'분리']],['야전삽','공병','들기','지렛대'],{yaw:-54,pitch:14})

// 115. A low, forward scoop, rising turn and roll of the blade to shed the load.
const toss = clip('engineer','none','engineer-toss','흙 퍼내기','Scoop and Toss',2.14,false,
  action([.302,.229,34],[-.24,-.169,-15],[
    [0,  [-.063,.735,-.087],[25,-21,4],[9,14,-2],[-.19,.258,.277],[59,21,3],.268],
    [.17,[-.067,.524,-.045],[55,-21,3],[-14,14,1],[-.156,.025,.368],[53,22,1],.213],
    [.25,[-.013,.461,.038],[61,-14,0],[-22,11,3],[-.079,0,.467],[47,15,0],.21],
    [.35,[.04,.457,.107],[65,0,-6],[-27,7,4],[.006,0,.551],[45,9,0],.233],
    [.44,[.051,.5,.103],[53,7,-7],[-24,20,3],[.049,.178,.542],[37,14,0],.283],
    [.55,[.025,.691,.06],[34,16,-7],[-19,25,2],[.029,.585,.425],[21,27,-4],.257],
    [.695,[.075,.832,.069],[9,37,-10],[-9,18,-3],[.154,1.14,.375],[-12,64,-16],.265],
    [.764,[.111,.807,.067],[13,52,-13],[-10,9,3],[.255,1.085,.383],[-7,82,-67],.27],
    [.844,[.058,.77,.038],[21,39,-9],[-4,13,3],[.123,.714,.391],[17,69,-44],.249],
    [1,  [-.01,.744,-.022],[23,-4,0],[5,19,-1],[-.101,.277,.358],[56,31,-6],.242],
  ],{heel:54}),[[.25,'날 넣기'],[.44,'퍼올리기'],[.695,'던지기'],[.764,'털기']],['야전삽','공병','흙','회전'],{yaw:-14,pitch:13})

// 116. Broad contact sweep. Return above the surface to avoid undoing the pass.
const level = clip('engineer','none','engineer-level','지면 고르기','Grade the Earth',2.32,true,
  action([.307,.161,36],[-.253,-.155,-10],[
    [0,  [-.09,.599,-.045],[47,-22,8],[-11,8,-4],[-.223,.10,.361],[55,-5,-14],.233],
    [.14,[-.105,.512,.012],[55,-34,9],[-13,5,-3],[-.256,0,.385],[51,-14,-21],.213],
    [.24,[-.082,.501,.045],[57,-26,9],[-14,16,-4],[-.207,0,.414],[50,-8,-24],.225],
    [.43,[.004,.521,.025],[58,-2,-3],[-16,21,1],[-.056,0,.457],[50,15,-28],.225],
    [.62,[.109,.538,.001],[52,29,-12],[-11,15,3],[.124,0,.375],[52,47,-23],.206],
    [.70,[.129,.551,-.045],[49,36,-14],[-8,10,4],[.157,.02,.326],[54,54,-15],.206],
    [.81,[.031,.612,-.063],[41,13,-6],[-10,-16,1],[.016,.171,.343],[55,33,3],.247],
    [1,  [-.09,.599,-.045],[47,-22,8],[-11,8,-4],[-.223,.10,.361],[55,-5,-14],.233],
  ],{heel:45}),[[.14,'날 대기'],[.43,'쓸기'],[.62,'끝 정리'],[.81,'들어 회수']],['야전삽','공병','평탄화','반복'],{yaw:-12,pitch:18})


// 117. Take the support hand off the shaft to balance on one boot. The
// other sole settles on the folded step, 27 cm above the blade contact.
const plant = action([.193,.134,9],[-.186,.11,-12],[
  [0,  [.021,.648,.055],[40,3,-4],[4,-4,1],[.018,.055,.469],[83,31,0],.215],
  [.12,[-.016,.64,.048],[41,-2,1],[1,6,1],[.018,0,.452],[90,36,0],.197],
  [.22,[-.083,.697,.015],[34,4,5],[10,9,-4],[.018,0,.452],[90,36,0],[.286,.905,.385]],
  [.32,[-.101,.757,-.02],[32,11,8],[14,4,-4],[.018,0,.452],[90,36,0],[.463,1.14,.225]],
  [.425,[-.037,.703,.061],[38,16,2],[7,-12,-3],[.018,0,.452],[90,36,0],[.526,1.087,.106]],
  [.51,[.036,.641,.049],[35,13,-5],[-9,-17,5],[.018,0,.452],[90,36,0],[.601,.93,.065]],
  [.625,[.012,.696,.048],[33,11,-4],[-1,-14,2],[.018,0,.452],[90,36,0],[.565,.971,.089]],
  [.73,[-.08,.74,.006],[30,7,5],[14,-5,0],[.018,0,.452],[90,36,0],[.463,1.029,.215]],
  [.866,[-.05,.68,.039],[36,-2,2],[7,6,-2],[.018,0,.452],[90,36,0],[.279,.898,.382]],
  [1,  [-.015,.634,.031],[41,-7,1],[1,8,1],[-.012,0,.442],[86,29,0],.196],
])
const step = track([
  [0,  {ankleL:[.193,.08,.134],footL:[0,9,0],poleL:[.432,.44,.82]}],
  [.16,{ankleL:[.193,.08,.134],footL:[0,9,0],poleL:[.432,.44,.82]}],
  [.22,{ankleL:[.196,.166,.141],footL:[14,8,0]}],
  [.313,{ankleL:[.246,.448,.19],footL:[-7,22,0],poleL:[.601,.44,.82]}],
  [.373,{ankleL:[.145,.429,.265],footL:[-4,25,0]}],
  [.425,{ankleL:[.0624,.35,.3183],footL:[0,28,0],poleL:[.37,.44,.82]}],
  [.625,{ankleL:[.0624,.35,.3183],footL:[0,28,0],poleL:[.37,.44,.82]}],
  [.71,{ankleL:[.142,.433,.259],footL:[-6,26,0],poleL:[.534,.44,.82]}],
  [.803,{ankleL:[.231,.232,.136],footL:[6,16,0]}],
  [.895,{ankleL:[.216,.08,.124],footL:[0,12,0],poleL:[.433,.44,.82]}],
])
const tread = clip('engineer','none','engineer-tamp','삽날 밟기','Boot on the Tread',2.24,false,
  t=>({...plant(t),...step(t)}),[[.12,'날 세우기'],[.32,'발 들기'],[.425,'발판 접촉'],[.51,'체중 싣기'],[.895,'착지']],
  ['야전삽','공병','발판','디딤'],{yaw:43,pitch:12})

// 118. Release the guide hand, arc outside the helmet and settle the
// shaft over the padded right shoulder. Pitch passes continuously through
// vertical instead of interpolating between equivalent Euler representations.
const shoulder = clip('engineer','none','engineer-shoulder','야전삽 메기','Shoulder the Shovel',2.06,false,
  action([.152,.109,12],[-.161,-.106,-9],[
    [0,  [-.022,.796,-.031],[17,-16,4],[4,14,0],[-.112,.48,.307],[37,31,6],.263],
    [.15,[-.051,.751,-.062],[23,-24,8],[7,11,-4],[-.164,.536,.318],[32,37,-2],.257],
    [.234,[-.022,.807,-.023],[15,-13,6],[6,8,-3],[-.162,.849,.346],[12,23,-12],.218],
    [.327,[.018,.843,.028],[11,2,1],[0,-16,2],[-.277,1.245,.413],[-17,3,-18],[.083,1.142,.545]],
    [.43,[.048,.879,.035],[4,16,-5],[-8,-27,5],[-.377,1.685,.351],[-69,3,-21],[.269,1.126,.451]],
    [.535,[.057,.888,.008],[2,17,-7],[-10,-22,7],[-.389,1.846,.258],[-117,5,-13],[.37,1.035,.319]],
    [.67,[.025,.866,-.019],[6,5,-3],[-7,4,3],[-.302,1.616,.249],[-149,6,4],[.335,.91,.139]],
    [.78,[.001,.82,-.027],[10,-5,0],[-5,12,2],[-.231,1.424,.254],[-170,4,9],[.278,.817,.075]],
    [.9, [.009,.874,-.007],[6,-4,0],[-7,9,2],[-.224,1.496,.266],[-167,5,7],[.287,.819,.082]],
    [1,  [.007,.865,-.006],[7,-4,0],[-7,10,2],[-.226,1.476,.268],[-169,5,7],[.289,.81,.104]],
  ]),[[.15,'당기기'],[.327,'왼손 놓기'],[.535,'넘기기'],[.78,'어깨에 얹기']],['야전삽','공병','운반','전환'],{yaw:-63,pitch:8})

// 119. The shovel stays planted while the free glove wipes the visor.
const rest = clip('engineer','none','engineer-rest','삽 짚고 고글 닦기','Lean and Wipe Visor',3.94,true,
  action([.197,.161,20],[-.197,-.028,-15],[
    [0,  [-.031,.826,-.027],[27,-6,7],[7,1,-4],[-.246,0,.393],[86,-13,3],[.213,.892,.085]],
    [.14,[-.054,.795,-.006],[34,-9,10],[13,4,-7],[-.246,0,.393],[86,-13,3],[.211,.869,.118]],
    [.25,[-.042,.799,.011],[31,0,8],[3,12,-2],[-.246,0,.393],[86,-13,3],[.356,1.065,.319]],
    [.35,[-.026,.806,.014],[27,5,7],[-1,13,-2],[-.246,0,.393],[86,-13,3],[.173,1.444,.477]],
    [.47,[-.034,.809,.027],[25,6,6],[-7,5,4],[-.246,0,.393],[86,-13,3],[-.055,1.484,.461]],
    [.57,[-.041,.806,.024],[27,1,7],[-9,-5,2],[-.246,0,.393],[86,-13,3],[.053,1.485,.457]],
    [.664,[-.057,.792,.013],[31,-8,10],[-7,-7,-4],[-.246,0,.393],[86,-13,3],[.235,1.427,.418]],
    [.77,[-.064,.785,-.004],[35,-13,12],[1,-5,-9],[-.246,0,.393],[86,-13,3],[.296,1.02,.333]],
    [.89,[-.045,.806,-.015],[31,-10,10],[6,-2,-6],[-.246,0,.393],[86,-13,3],[.203,.878,.108]],
    [1,  [-.031,.826,-.027],[27,-6,7],[7,1,-4],[-.246,0,.393],[86,-13,3],[.213,.892,.085]],
  ]),[[.14,'기대기'],[.35,'손 올리기'],[.47,'닦기'],[.77,'손 내리기']],['야전삽','공병','휴식','대기'],{yaw:38,pitch:7})

// 120. In-place gait for a 0.90 m/s root translation. The rearward blade
// lags the right wrist. During stance the plantar contact moves at -0.90 m/s.
const carry = action([.121,0,7],[-.121,0,-7],[
  [0,  [0,.864,.003],[9,6,-2],[-6,-13,1],[-.336,.359,.291],[36,184,18],[.321,.861,-.134]],
  [.12,[.033,.871,-.006],[11,5,-3],[-8,-11,2],[-.347,.351,.198],[35,185,16],[.346,.859,-.064]],
  [.25,[.045,.899,.01],[8,-2,-4],[-7,-2,2],[-.343,.416,.016],[31,183,11],[.332,.852,.111]],
  [.39,[.027,.883,.012],[9,-9,-2],[-6,10,0],[-.319,.534,-.116],[25,180,6],[.291,.872,.278]],
  [.5, [0,.864,.003],[10,-12,1],[-5,18,-2],[-.317,.571,-.155],[22,176,4],[.233,.883,.352]],
  [.62,[-.032,.871,-.006],[10,-7,2],[-6,16,-3],[-.338,.506,-.082],[25,177,7],[.216,.86,.313]],
  [.75,[-.046,.899,.01],[8,0,3],[-7,4,-2],[-.355,.432,.079],[30,179,11],[.244,.849,.118]],
  [.89,[-.028,.883,.012],[9,4,0],[-6,-7,0],[-.352,.365,.233],[35,181,15],[.287,.86,-.074]],
  [1,  [0,.864,.003],[9,6,-2],[-6,-13,1],[-.336,.359,.291],[36,184,18],[.321,.861,-.134]],
],{trail:true})
const rocker = track([
  [0,{move:[-13,0,0]}],[.105,{move:[0,0,0]}],[.443,{move:[0,0,0]}],
  [.54,{move:[10,0,0]}],[.612,{move:[37,0,0]}],[.703,{move:[39,.058,.019]}],
  [.81,{move:[9,.077,.022]}],[.934,{move:[-9,.035,.006]}],[1,{move:[-13,0,0]}],
])
const walk = clip('engineer','none','engineer-walk','야전삽 들고 걷기','Low Trail Carry',1.24,true,t=>{
  const p = carry(t)
  for (const side of ['L','R'] as const) {
    const s = side==='L'?1:-1
    const phase = (t+(s===1?0:.5))%1
    const swing = clamp((phase-.612)/.388)
    const [pitch,lift,sweep] = rocker(phase).move!
    const stride = (.306-phase+swing*swing*(3-2*swing))*1.24*.9
    boot(p,side,s*(.12+sweep),stride,s*7,pitch,lift)
    p[`pole${side}`] = [s*.188+.031*wave(t),.48,.8]
  }
  return p
},[[0,'왼발 착지'],[.25,'삽 뒤로'],[.5,'오른발 착지'],[.75,'삽 앞으로']],
['야전삽','공병','이동','걷기','0.90 m/s'],{yaw:-58,pitch:7})

export default [dig,pry,toss,level,tread,shoulder,rest,walk] satisfies Motion[]
