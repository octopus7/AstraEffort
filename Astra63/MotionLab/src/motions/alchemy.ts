import { Euler, Matrix4, Quaternion, Vector3, type Mesh } from 'three'
import { clamp, rad, track, wave } from '../pose'
import type { Rig } from '../rig'
import type { Motion, Pose, V } from '../types'
import { Batch, finishes, type Point } from '../weapons/forge'
import { angles, grasp } from '../weapons/grasp'

const gold=0xedb55d, brass=0xa86531, glint=0xffedac, ink=0x243457, teal=0x0b858b
const plum=0x662497, berry=0xbb38e1, pink=0xfb6ce9, pearl=0xffdafe
const paint=finishes([gold,brass,glint],[ink,teal],[plum,berry,pink,pearl])

/** A transparent outer flask surrounds a separate luminous suspension.
 * The unstoppered neck passes through the right fist along its local Z. */
function bottle() {
  const frame=new Batch(), liquid=new Batch(), glass=new Batch()
  frame.turn([
    [-.216,0,brass],[-.216,.039,gold],[-.21,.051,glint],[-.204,.051,teal],
    [-.199,.049,brass],[-.19,.066,gold],[-.184,.069,glint],[-.182,.063,glint],
  ],12)
  frame.turn([
    [-.081,.055,gold],[-.074,.053,brass],[-.063,.032,glint],[-.055,.023,teal],
    [.052,.02,brass],[.061,.026,gold],[.079,.025,ink],[.083,.032,gold],
    [.091,.032,glint],[.096,.027,brass],[.096,.016,ink],[.08,.014,ink],[.08,0,ink],
  ],12)
  liquid.turn([
    [-.204,0,plum],[-.193,.048,plum],[-.173,.066,berry],[-.138,.077,berry],
    [-.114,.074,pink],[-.106,.069,pearl],[-.108,.058,pink],[-.109,0,pink],
  ],12)
  glass.turn([
    [-.203,.041,0xeaffff],[-.184,.066,0xa1e4ff],[-.158,.081,0xcdfaff],
    [-.131,.084,0x9bc8ff],[-.106,.08,0xccf7ff],[-.082,.061,0xe6fdff],[-.064,.028,0x7fbded],
  ],12)
  // Six openwork ribs frame bright triangular cuts without obscuring the brew.
  for (let i=0;i<6;i++) {
    const a=i*Math.PI/3
    const p=(u:number,z:number,r:number):V =>
      [r*Math.cos(a)-u*Math.sin(a),r*Math.sin(a)+u*Math.cos(a),z]
    frame.quad(p(-.007,-.193,.06),p(.007,-.193,.06),p(.004,-.155,.084),p(-.004,-.155,.084),gold)
    frame.quad(p(-.004,-.155,.084),p(.004,-.155,.084),p(.004,-.115,.085),p(-.004,-.115,.085),brass)
    frame.quad(p(-.004,-.115,.085),p(.004,-.115,.085),p(.008,-.072,.052),p(-.008,-.072,.052),gold)
    frame.tri(p(-.02,-.182,.068),p(.02,-.182,.068),p(0,-.142,.091),glint)
    frame.tri(p(-.016,-.078,.059),p(0,-.119,.09),p(.016,-.078,.059),teal)
    liquid.quad(p(-.008,-.122,.082),p(0,-.13,.086),p(.008,-.122,.082),p(0,-.101,.08),pearl)
    // Small bright inclusions suspended just under the glass.
    for (const [u,z,r] of [[.022,-.158,.006],[-.024,-.13,.004]]) {
      liquid.quad(p(u-r,z,.073),p(u,z-r,.075),p(u+r,z,.073),p(u,z+r,.075),pearl)
    }
  }
  const insignia:Point[]=[[-.189,0],[-.149,.025],[-.111,0],[-.149,-.025]]
  frame.plate(insignia,-.086,.086,glint,brass)
  liquid.stone([-.148,0],[.025,.016],.086,.092,[pearl,pink,berry,plum])
  const item=frame.mesh('potion',liquid,paint)
  const shell=glass.mesh('potion-glass',new Batch(),paint)
  shell.material=paint.material.clone()
  shell.material.name='Thin crystal'
  shell.material.transparent=true
  shell.material.opacity=.23
  shell.material.depthWrite=false
  item.add(shell)
  return item
}

let shared: Mesh | undefined
export function equipPotion(rig: Rig): void {
  if (rig.bones.gripR.getObjectByName('potion')) return
  rig.bones.gripR.add((shared ??= bottle()).clone())
}

type Beat=[time:number, weight:V, torso:V, gaze:V, right:V, left:V, tilt:V]
type Action=Omit<Motion,'weapon'|'group'|'sample'> & {
  beats:Beat[]
  guide?: (p:Pose,t:number)=>void
  steps?: [number,Pose][]
}
const ready:Beat=[0,[.016,-.074,-.016],[4,9,1],[10,-13,-3],[-.083,-.243,.348],[.103,-.49,.141],[-4,-4,4]]
const rest:Pose={
  ankleL:[.153,.08,.093], ankleR:[-.172,.08,-.112],footL:[0,12,0],footR:[0,-19,0],
  poleL:[.325,.45,.85],poleR:[-.44,.45,.87],
}
const chest=new Quaternion(), fore=new Quaternion(), rot=new Quaternion(), head=new Quaternion()
const e=new Euler(0,0,0,'YXZ'), basis=new Matrix4()
const lower=new Vector3(), axis=new Vector3(), across=new Vector3(), up=new Vector3(), target=new Vector3()
const shoulder=new Vector3(), lip=new Vector3(), scratch=new Vector3()
function rotation([a,b,c]:V) {
  return rot.setFromEuler(e.set(rad(a),rad(b),rad(c),'YXZ'))
}
function ease(v:number) {
  const u=clamp(v)
  return u*u*(3-2*u)
}

function sample(p:Pose,t:number,guide?:Action['guide']) {
  const [a,b,c]=p.root!, [u,v,w]=p.head!
  p.root=[a*.23,b*.42,c*.24]
  p.spine=[a*.4,b*.26,c*.39]
  p.chest=[a*.37,b*.32,c*.37]
  p.neck=[(u-a)*.4,(v-b)*.4,(w-c)*.4]
  p.head=[(u-a)*.6,(v-b)*.6,(w-c)*.6]
  chest.identity()
  for(const j of [p.root,p.spine,p.chest]) chest.multiply(rotation(j))
  const [pitch,yaw,bank]=p.gripR!
  axis.set(0,0,1).applyEuler(e.set(rad(pitch-90),rad(yaw),rad(bank),'YZX'))
  guide?.(p,t)
  grasp(p,'L',p.upperArmL!,chest,lower,fore)
  grasp(p,'R',p.upperArmR!,chest,lower,fore)

  // Orient the fist around the bottle neck. Keep the bulb out of the
  // vambrace as the elbow folds, while retaining the requested pouring angle.
  const dot=lower.dot(axis)
  if(dot>.36 || dot<-.49) {
    const side=scratch.copy(axis).addScaledVector(lower,-dot).normalize()
    const limit=dot>0 ? .36 : -.49
    const projection=limit+.07*Math.tanh((dot-limit)/.07)
    axis.copy(side).multiplyScalar(Math.sqrt(1-projection**2)).addScaledVector(lower,projection)
  }
  across.crossVectors(axis,lower).normalize()
  up.crossVectors(axis,across)
  rot.setFromRotationMatrix(basis.makeBasis(across,up,axis))
  p.gripR=angles(fore.invert().multiply(rot))
  return p
}

function action({beats,guide,steps=[],...info}:Action):Motion {
  const k:[number,Pose][]=beats.map(([at,move,root,head,upperArmR,upperArmL,gripR])=>
    [at,{move,root,head,upperArmR,upperArmL,gripR}])
  const curve=track([[0,rest],...k,...steps,[1,rest],[1,k[0][1]]])
  return {...info,weapon:'none',group:'alchemy',sample:t=>sample(curve(t),t,guide)}
}

function drink(p:Pose,t:number) {
  const hold=ease((t-.208)/.118)*(1-ease((t-.594)/.105))
  if(!hold)return
  // Track the lower edge of the mask while tipping the bottle. All positions
  // here are relative to the moving chest, so there is no head/hand drift.
  shoulder.set(-.205,.20,0).applyQuaternion(chest)
  lip.set(0,.26,0).applyQuaternion(chest)
  head.copy(chest).multiply(rotation(p.neck!))
  lip.add(scratch.set(0,.09,0).applyQuaternion(head))
  head.multiply(rotation(p.head!))
  lip.add(scratch.set(0,-.041,.149).applyQuaternion(head))
  target.copy(lip).sub(shoulder).addScaledVector(axis,-.096)
  p.upperArmR=scratch.fromArray(p.upperArmR!).lerp(target,hold).toArray()
}

const sip=action({
  id:'alchemy-moon-draught', title:'달빛 한 모금', en:'A Sip of Moonlight',
  duration:3.25,loop:false,yaw:52,height:2.22,focus:[-.04,.972,.07],tags:['음료','물약','회복'],
  markers:[{at:.163,label:'들어 올리기'},{at:.326,label:'입가에'},{at:.488,label:'삼키기'},{at:.764,label:'숨 고르기'}],
  guide:drink,
  cues:[{at:.563,end:.862,kind:'heal',anchor:'chest',scale:.52,color:'#c489fe'}],
  beats:[
    ready,
    [.127,[.009,-.094,.006],[10,6,3],[23,-19,4],[.036,-.151,.366],[.053,-.413,.198],[-9,-6,7]],
    [.233,[-.023,-.087,.012],[6,1,5],[11,-13,1],[.14,.012,.337],[.022,-.372,.261],[-44,-14,5]],
    [.328,[-.034,-.07,-.015],[-1,2,3],[2,-10,-3],[.17,.09,.317],[.073,-.392,.238],[-67,-19,5]],
    [.424,[-.026,-.065,-.042],[-8,5,1],[-14,-9,-2],[.16,.13,.306],[.093,-.427,.171],[-95,-21,4]],
    [.491,[-.011,-.061,-.055],[-12,8,-1],[-26,-6,1],[.16,.17,.29],[.124,-.451,.125],[-114,-22,2]],
    [.555,[-.008,-.065,-.044],[-8,7,0],[-18,-6,0],[.15,.129,.299],[.101,-.448,.16],[-106,-24,3]],
    [.605,[-.013,-.075,-.031],[-3,6,2],[-7,-11,-1],[.143,.101,.307],[.042,-.341,.217],[-88,-18,2]],
    [.702,[.018,-.116,.014],[13,12,2],[25,-15,-6],[.037,-.136,.412],[-.085,-.239,.202],[-21,-9,8]],
    [.785,[.034,-.12,.028],[17,10,1],[28,-19,-8],[-.074,-.248,.337],[-.112,-.187,.211],[-1,0,8]],
    [.895,[.023,-.065,-.013],[-2,11,-2],[-8,-6,3],[-.091,-.195,.342],[.057,-.392,.166],[-6,-3,2]],
  ],
})

const inspect=action({
  id:'alchemy-glass-reading', title:'유리병 속 별빛', en:'Stars in the Glass',
  duration:4.16,loop:true,yaw:21,height:2.27,focus:[-.045,.985,.104],tags:['관찰','감정','조사'],
  markers:[{at:.169,label:'눈높이'},{at:.388,label:'빛에 비추기'},{at:.563,label:'기울이기'},{at:.774,label:'확인'}],
  beats:[
    ready,
    [.092,[.033,-.093,.012],[8,17,-2],[18,-15,-5],[.005,-.096,.371],[.023,-.411,.218],[-8,5,6]],
    [.18,[.04,-.095,.024],[10,14,-3],[4,-18,-11],[.018,.122,.416],[-.095,-.261,.26],[-18,2,-14]],
    [.296,[.036,-.119,.043],[12,6,1],[6,-25,-14],[-.078,.161,.381],[-.131,-.198,.271],[-9,3,-36]],
    [.405,[-.019,-.082,.016],[1,-6,4],[-12,-39,8],[-.188,.259,.403],[-.061,-.184,.267],[-17,-8,6]],
    [.492,[-.035,-.079,-.009],[-3,-12,5],[-14,-44,16],[-.201,.267,.392],[-.073,-.214,.248],[-5,-10,29]],
    [.581,[.004,-.099,.016],[4,-2,2],[0,-27,9],[-.021,.18,.404],[-.123,-.207,.258],[8,18,46]],
    [.666,[.034,-.124,.048],[15,13,-2],[13,-1,-6],[.148,.064,.384],[-.157,-.153,.244],[-9,17,22]],
    [.769,[.025,-.112,.041],[12,10,-1],[8,-9,-9],[.103,.101,.323],[-.154,-.134,.191],[-16,-4,-9]],
    [.866,[.016,-.098,.016],[6,9,1],[18,-13,3],[.058,-.057,.369],[-.065,-.286,.221],[-6,-4,7]],
    [.955,[.016,-.078,-.01],[4,9,1],[11,-14,-3],[-.068,-.234,.348],[.087,-.475,.141],[-4,-4,4]],
  ],
})

/** Bring the second hand to a fixed station on the bottle axis, measured
 * from its neck. The two shoulder pivots are 41 cm apart in chest space. */
function touch(p:Pose,station:number,weight:number) {
  target.set(-.41,0,0).applyQuaternion(chest).add(scratch.fromArray(p.upperArmR!)).addScaledVector(axis,station)
  if (station<0) {
    // Support the near edge of the base so the far vambrace clears the glass.
    target.x+=.031
    target.y-=.046*(1-weight)
    target.z-=.026
  }
  p.upperArmL=scratch.fromArray(p.upperArmL!).lerp(target,weight).toArray()
}

const offer=action({
  id:'alchemy-peace-gift', title:'나눔의 묘약', en:'An Elixir Offered',
  duration:3.72,loop:false,yaw:-39,height:2.28,focus:[0,.946,.193],tags:['건네기','선물','동료'],
  markers:[{at:.172,label:'감싸기'},{at:.33,label:'한 발 앞으로'},{at:.491,label:'내밀기'},{at:.723,label:'거두기'}],
  guide(p,t) { touch(p,-.265,ease((t-.08)/.125)*(1-ease((t-.72)/.15))) },
  steps:[
    [.19,{ankleL:rest.ankleL,footL:rest.footL}], [.271,{ankleL:[.175,.168,.224],footL:[10,5,0]}],
    [.357,{ankleL:[.179,.08,.367],footL:[0,3,0]}], [.73,{ankleL:[.179,.08,.367],footL:[0,3,0]}],
    [.82,{ankleL:[.193,.174,.203],footL:[-8,9,0]}], [.91,{ankleL:rest.ankleL,footL:rest.footL}],
  ],
  beats:[
    ready,
    [.096,[.025,-.091,.006],[6,9,1],[14,-7,1],[.071,-.158,.337],[-.07,-.399,.274],[-5,1,5]],
    [.184,[-.018,-.117,.024],[12,4,4],[21,-2,-5],[.163,-.05,.317],[-.214,-.356,.32],[-3,0,-4]],
    [.25,[-.066,-.168,.043],[9,1,7],[4,7,-1],[.171,-.087,.328],[-.21,-.329,.35],[2,2,-3]],
    [.362,[.031,-.18,.147],[18,0,-4],[18,2,1],[.192,-.079,.454],[-.184,-.34,.426],[-5,2,-2]],
    [.487,[.066,-.183,.188],[24,-3,-5],[28,2,1],[.202,-.056,.504],[-.185,-.329,.451],[-5,-3,1]],
    [.572,[.066,-.17,.183],[17,-2,-5],[7,6,-3],[.209,-.027,.516],[-.18,-.29,.465],[-3,-3,-1]],
    [.667,[.048,-.17,.164],[14,1,-3],[1,9,-4],[.212,-.036,.502],[-.179,-.313,.479],[-4,-2,1]],
    [.748,[-.024,-.169,.087],[10,2,4],[9,2,-1],[.168,-.084,.354],[-.19,-.35,.375],[-5,4,3]],
    [.853,[-.035,-.122,.02],[7,7,4],[14,-4,1],[.073,-.124,.367],[-.123,-.388,.293],[-4,1,1]],
    [.933,[.024,-.096,-.012],[5,10,-1],[14,-12,-6],[-.06,-.226,.349],[.08,-.471,.162],[-5,-4,2]],
  ],
})

const swirl=action({
  id:'alchemy-vortex', title:'소용돌이 배합', en:'Vortex Blend',
  duration:3.52,loop:true,yaw:-18,height:2.21,focus:[-.045,.94,.1],tags:['섞기','제조','회전'],
  markers:[{at:.165,label:'준비'},{at:.312,label:'원 그리기'},{at:.535,label:'휘젓기'},{at:.796,label:'잔물결'}],
  guide(p,t) {
    const strength=ease((t-.088)/.157)*(1-ease((t-.685)/.183))
    const phase=(t-.12)*4.4
    const a=wave(phase,.25)*strength, b=wave(phase)*strength
    p.upperArmR![0]+=.093*a
    p.upperArmR![1]+=.051*b
    p.upperArmR![2]+=.049*b
    axis.x+=.235*wave(phase,-.12)*strength
    axis.z-=.19*wave(phase,.13)*strength
    axis.normalize()
  },
  beats:[
    ready,
    [.124,[-.013,-.122,.028],[15,6,6],[26,-16,5],[.022,-.118,.406],[.008,-.379,.196],[-4,-4,4]],
    [.263,[-.042,-.137,.04],[16,2,7],[27,-22,4],[.008,-.072,.407],[-.052,-.24,.235],[-7,-6,2]],
    [.391,[-.014,-.107,.027],[13,13,4],[20,-12,-2],[.061,-.041,.392],[-.102,-.248,.229],[-5,-1,5]],
    [.521,[.016,-.143,.052],[17,6,1],[23,-18,3],[.024,-.082,.431],[-.073,-.258,.207],[-9,-5,1]],
    [.648,[-.01,-.099,.016],[8,12,4],[12,-17,-6],[.048,.026,.406],[-.057,-.231,.196],[-5,-3,-2]],
    [.794,[.023,-.093,.008],[7,10,0],[14,-14,-7],[.071,.065,.355],[-.081,-.255,.253],[-7,-4,-6]],
    [.913,[.022,-.086,-.006],[7,8,-2],[17,-10,1],[-.056,-.19,.362],[.059,-.44,.187],[-6,2,4]],
  ],
})

const uncork=action({
  id:'alchemy-stubborn-stopper', title:'꿈쩍도 않는 마개', en:'The Stubborn Stopper',
  duration:3.17,loop:false,yaw:18,height:2.33,focus:[.023,.99,.114],tags:['마개','당기기','개봉'],
  markers:[{at:.209,label:'잡기'},{at:.373,label:'비틀기'},{at:.55,label:'뽑기'},{at:.71,label:'확인'}],
  guide(p,t) { touch(p,.123,ease((t-.087)/.122)*(1-ease((t-.478)/.091))) },
  steps:[
    [0,{handL:[0,0,0]}],[.205,{handL:[0,4,0]}],[.303,{handL:[0,-49,0]}],
    [.397,{handL:[0,34,0]}],[.497,{handL:[0,-55,0]}],[.63,{handL:[0,-17,0]}],[1,{handL:[0,0,0]}],
  ],
  cues:[{at:.521,end:.666,kind:'spark',anchor:'gripR',color:'#fcb0fa',scale:.25}],
  beats:[
    ready,
    [.119,[.008,-.115,.019],[12,7,1],[18,-6,4],[.119,-.163,.366],[-.136,.026,.35],[-7,3,-8]],
    [.214,[-.012,-.138,.043],[17,4,5],[26,-7,3],[.161,-.187,.379],[-.2,-.06,.364],[-3,1,-6]],
    [.302,[-.041,-.143,.048],[19,-5,8],[29,-12,9],[.147,-.153,.374],[-.234,-.056,.35],[-8,1,-8]],
    [.398,[.037,-.159,.052],[22,13,-6],[32,3,-5],[.151,-.195,.362],[-.216,-.092,.332],[-4,0,-13]],
    [.496,[.046,-.197,.073],[28,8,-9],[35,-3,-7],[.177,-.228,.359],[-.221,-.113,.36],[-5,-3,-6]],
    [.555,[-.021,-.093,-.023],[-3,-5,6],[-8,7,7],[-.028,-.328,.404],[.005,.133,.302],[3,3,9]],
    [.605,[-.038,-.08,-.043],[-7,-9,7],[-12,24,8],[-.132,-.289,.377],[.161,.282,.252],[-4,-2,7]],
    [.711,[-.012,-.112,.018],[8,4,2],[4,22,-5],[.016,-.192,.369],[.022,.14,.313],[-6,3,-3]],
    [.816,[.029,-.121,.027],[13,9,-3],[17,-16,-4],[.055,-.101,.385],[-.003,-.089,.259],[-10,1,3]],
    [.921,[.022,-.084,-.012],[5,7,0],[11,-17,-1],[-.074,-.202,.346],[.07,-.367,.141],[-7,-2,1]],
  ],
})

const venom=action({
  id:'alchemy-nightshade', title:'달그늘 독액', en:'Nightshade Anointment',
  duration:3.87,loop:false,yaw:15,height:2.25,focus:[.012,.91,.123],tags:['독','도포','은밀'],
  markers:[{at:.122,label:'경계'},{at:.291,label:'병 기울이기'},{at:.483,label:'한 방울'},{at:.683,label:'도포'},{at:.84,label:'감추기'}],
  cues:[{at:.445,end:.673,kind:'shadow',anchor:'gripL',color:'#a8df72',scale:.28}],
  beats:[
    ready,
    [.119,[.052,-.132,.039],[13,22,-6],[6,63,-9],[-.121,-.319,.282],[.126,-.345,.182],[-3,3,-3]],
    [.207,[.015,-.18,.064],[23,4,1],[26,-24,5],[.041,-.143,.328],[-.044,-.257,.393],[-2,-3,-8]],
    [.299,[-.026,-.203,.069],[26,-4,5],[34,2,7],[.056,-.054,.376],[-.104,-.293,.376],[56,112,-16]],
    [.39,[-.024,-.21,.077],[27,-3,5],[36,-1,6],[.103,-.009,.394],[-.198,-.24,.324],[112,120,-10]],
    [.473,[.002,-.219,.087],[31,2,3],[42,2,5],[.149,.006,.423],[-.202,-.244,.408],[141,116,-4]],
    [.528,[.006,-.219,.087],[31,2,2],[42,0,3],[.151,.002,.421],[-.197,-.25,.403],[137,116,-3]],
    [.616,[.016,-.185,.074],[19,3,-1],[27,9,2],[.008,-.093,.351],[-.125,-.224,.394],[47,125,-10]],
    [.683,[.041,-.182,.079],[20,11,-5],[24,19,-2],[-.093,-.216,.297],[.076,-.119,.482],[-7,3,-4]],
    [.775,[.048,-.157,.056],[17,19,-7],[4,45,-8],[-.169,-.381,.171],[.149,-.183,.433],[-4,-9,6]],
    [.843,[.017,-.147,.023],[11,6,1],[5,-29,2],[-.209,-.447,.095],[.021,-.257,.254],[-5,3,7]],
    [.936,[-.013,-.096,.006],[7,1,4],[10,-31,-1],[-.152,-.323,.227],[.083,-.43,.166],[-6,1,4]],
  ],
})

const catalyst=action({
  id:'alchemy-catalyst-kick', title:'뜻밖의 반응', en:'Catalyst Kick',
  duration:3.14,loop:false,yaw:-21,height:2.36,focus:[-.032,.955,.091],tags:['실험','폭발','실패'],
  markers:[{at:.167,label:'재료 꺼내기'},{at:.325,label:'투입'},{at:.474,label:'반응'},{at:.574,label:'반동'},{at:.774,label:'살펴보기'}],
  steps:[
    [.477,{ankleR:rest.ankleR,footR:rest.footR}],[.542,{ankleR:[-.247,.166,-.24],footR:[12,-26,0]}],
    [.626,{ankleR:[-.306,.08,-.319],footR:[0,-28,0]}],[.751,{ankleR:[-.306,.08,-.319],footR:[0,-28,0]}],
    [.821,{ankleR:[-.219,.179,-.211],footR:[10,-22,0]}],[.909,{ankleR:rest.ankleR,footR:rest.footR}],
  ],
  cues:[
    {at:.316,end:.43,kind:'spark',anchor:'gripL',scale:.16,color:'#e6adff'},
    {at:.478,end:.669,kind:'burst',anchor:'gripR',scale:.7,color:'#ff78d8'},
    {at:.617,end:.785,kind:'dust',anchor:'footR',scale:.35},
  ],
  beats:[
    ready,
    [.088,[.055,-.12,.033],[14,12,-7],[22,32,-4],[-.063,-.274,.373],[.027,-.436,.102],[-7,0,3]],
    [.165,[.012,-.112,.022],[8,5,-3],[1,17,-1],[.068,-.18,.386],[-.071,.057,.301],[-6,2,-3]],
    [.254,[-.016,-.133,.05],[17,4,2],[23,-3,5],[.134,-.184,.411],[-.22,.114,.412],[-3,-3,-3]],
    [.326,[-.024,-.132,.054],[19,4,4],[26,-4,7],[.132,-.18,.404],[-.264,.034,.437],[-4,2,-2]],
    [.403,[-.04,-.159,.063],[23,-3,6],[37,-13,8],[.104,-.141,.361],[-.216,.012,.37],[-2,0,0]],
    [.468,[-.031,-.176,.08],[28,-5,8],[41,-11,9],[.112,-.106,.348],[-.169,-.03,.33],[-4,1,1]],
    [.526,[.01,-.101,.001],[-4,11,-5],[-9,-28,-7],[-.138,-.052,.47],[.077,.152,.358],[-24,4,22]],
    [.595,[-.069,-.144,-.153],[-13,28,-11],[-19,-24,-12],[-.372,-.015,.403],[.131,.304,.113],[-31,8,32]],
    [.657,[-.099,-.225,-.171],[4,23,-4],[4,-27,0],[-.32,-.189,.405],[.109,.141,.25],[-9,5,14]],
    [.766,[-.062,-.182,-.104],[13,17,7],[14,-23,9],[-.198,-.076,.429],[.028,-.083,.294],[-16,5,-4]],
    [.866,[.04,-.142,.026],[15,8,-2],[23,-12,-4],[.032,-.085,.394],[.028,-.23,.221],[-6,0,3]],
    [.953,[.027,-.091,-.003],[7,9,1],[13,-16,-4],[-.065,-.234,.331],[.092,-.451,.162],[-3,0,4]],
  ],
})

const discovery=action({
  id:'alchemy-aurora-prize', title:'오로라의 정수', en:'Essence of the Aurora',
  duration:3.69,loop:false,yaw:12,height:2.49,focus:[-.113,1.021,.093],tags:['발견','환희','성공'],
  markers:[{at:.15,label:'흔들림'},{at:.272,label:'발견'},{at:.43,label:'번쩍'},{at:.57,label:'환호'},{at:.788,label:'품에 안기'}],
  cues:[
    {at:.262,end:.442,kind:'spark',anchor:'gripR',scale:.38,color:'#f1b5ff'},
    {at:.421,end:.695,kind:'heal',anchor:'gripR',scale:.54,color:'#d479ff'},
    {at:.438,end:.75,kind:'rune',anchor:'floor',scale:.69,color:'#b687ff'},
  ],
  beats:[
    ready,
    [.071,[-.047,-.158,.029],[23,3,8],[34,-19,2],[.051,-.249,.339],[-.098,-.303,.288],[-11,4,7]],
    [.154,[-.056,-.181,.078],[28,-1,8],[43,-9,4],[.112,-.188,.384],[-.139,-.261,.353],[-8,1,-16]],
    [.219,[-.029,-.15,.044],[18,2,4],[23,-16,-7],[.069,-.047,.385],[-.132,-.238,.354],[2,4,12]],
    [.287,[.012,-.109,.011],[8,8,0],[4,-16,-4],[.035,.093,.4],[-.116,-.157,.367],[-10,4,7]],
    [.347,[.015,-.186,.031],[15,17,-6],[18,-13,-4],[.117,-.112,.289],[-.035,-.321,.202],[-3,0,0]],
    [.436,[-.072,-.049,-.015],[-7,-7,5],[-25,-31,1],[-.22,.352,.334],[.294,.052,.237],[-21,2,14]],
    [.501,[-.074,-.045,-.021],[-11,-14,6],[-31,-43,2],[-.264,.428,.278],[.39,.182,.132],[-25,6,12]],
    [.577,[-.021,-.084,-.016],[-4,-7,3],[-22,-31,4],[-.228,.361,.336],[.208,.265,.216],[-11,4,7]],
    [.648,[-.034,-.066,-.015],[-9,-12,4],[-28,-38,1],[-.249,.395,.316],[.301,.126,.18],[-15,8,15]],
    [.747,[.017,-.128,.04],[12,11,0],[17,-13,-3],[.092,.018,.297],[-.101,-.234,.273],[-8,-3,-5]],
    [.815,[.041,-.14,.035],[19,14,-4],[28,-7,-7],[.149,-.147,.221],[-.129,-.258,.312],[-5,2,-11]],
    [.901,[.021,-.082,.007],[5,9,-1],[0,8,-3],[.069,-.146,.303],[-.039,-.297,.237],[-10,3,-3]],
  ],
})

export default [sip,inspect,offer,swirl,uncork,venom,catalyst,discovery] satisfies Motion[]
