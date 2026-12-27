import { Euler, Matrix4, Quaternion, Vector3, type Mesh } from 'three'
import { rad, track, wave } from '../pose'
import type { Motion, Pose, V } from '../types'
import type { Rig } from '../rig'
import { Batch, finishes, type Point } from '../weapons/forge'

// Open codex. The binding lies along +Z and the outer edges lift away from
// the palm. Front and back are ornamented for reading and casting angles.
const gilt = 0xe8b35d, brass = 0x9a5a2f, glint = 0xffe4a0, wine = 0x792e3c
const hide = 0x291d3f, indigo = 0x31305c, blue = 0x154f70, ruby = 0xc54f47
const vellum = 0xf7dfad, edge = 0xd29d63, paper = 0xffefcf, ink = 0x53405e
const dawn = 0x92f7ff, star = 0x3ddaea, mist = 0xc2fbff, amethyst = 0x9575ef
const pi = Math.PI
const pageX = .011, pageZ = .147, widthScale = .875, depthScale = .854

function makeBook() {
  const skin = new Batch(), glow = new Batch()
  const paint = finishes([gilt,brass,glint],[hide,indigo,wine,blue,vellum,paper,ink,edge],[dawn,star,mist,amethyst])
  const diamond = (x: number, z: number, w: number, h: number): Point[] =>
    [[x-w,z],[x,z+h],[x+w,z],[x,z-h]]
  function bar(part: Batch, x: number, z: number, u: number, v: number, w: number, h: number, tint: number) {
    const scale = w/Math.hypot(u-x,v-z), a=(v-z)*scale, b=(x-u)*scale
    part.plate([[x+a,z+b],[u+a,v+b],[u-a,v-b],[x-a,z-b]],h,h,tint,undefined,'impact')
  }
  skin.turn([
    [-.166,0,glint],[-.162,.018,gilt],[-.146,.022,brass],[-.136,.021,hide],
    [.136,.021,brass],[.146,.022,gilt],[.162,.018,glint],[.166,0,gilt],
  ],12)
  for (const z of [-.108,-.071,.071,.108]) {
    skin.turn([[z-.006,.021,brass],[z-.004,.023,gilt],[z+.003,.023,glint],[z+.006,.021,glint]],12)
  }
  // Leather thumb loop under the lower cap of the spine.
  skin.plate([[-.178,-.027],[-.15,-.011],[-.119,-.017],[-.144,-.05],[-.166,-.066]],
    -.019,.019,hide,brass)
  skin.plate([[-.178,-.027],[-.149,-.011],[-.128,-.015],[-.153,-.026]],
    -.02,.02,gilt)
  for (const s of [-1,1]) {
    const panel = (points: Point[], lo: number, hi: number, color: number, rim?: number) =>
      skin.plate(points.map(([x,z])=>[s*x,z]),lo,hi,color,rim,'impact')
    const rect = (a: number, b: number, z: number): Point[] => [[a,-z],[a,z],[b,z],[b,-z]]
    panel([[.002,-.151],[.002,.151],[.202,.151],[.218,.135],[.218,-.135],[.202,-.151]],
      -.009,.008,hide,brass)
    panel(rect(.02,.201,.137),-.010,-.008,gilt)
    panel(rect(.025,.196,.132),-.011,-.009,wine)
    panel(rect(.034,.187,.123),-.012,-.010,brass)
    panel(rect(.038,.183,.119),-.013,-.011,indigo)
    panel(diamond(.11,0,.071,.117),-.014,-.012,gilt)
    panel(diamond(.11,0,.061,.102),-.015,-.013,blue)
    panel(diamond(.11,0,.048,.074),-.016,-.014,glint)
    panel(diamond(.11,0,.029,.052),-.017,-.015,hide)
    glow.stone([s*.11,0],[.022,.037],.017,.026,[dawn,star,amethyst,mist],'impact')
    for (const d of [-1,1]) {
      const corner: Point[] = [[.154,d*.151],[.202,d*.151],[.218,d*.135],
        [.218,d*.084],[.204,d*.098],[.195,d*.128],[.169,d*.136]]
      panel(corner,-.014,.013,gilt,glint)
      panel(diamond(.201,d*.134,.008,.009),-.016,.014,brass)
    }
    // Four visible signatures and a slim gilt fore-edge beneath the top folio.
    for (let i = 0; i < 4; i++) {
      const base = .008 + i*.007
      panel(rect(.009,.205-i*.0008,.139-i*.0006),base,base+.006,edge,i%2 ? vellum : edge)
      panel(rect(.01,.203-i*.0008,.138-i*.0006),base+.006,base+.007,paper,brass)
    }
    panel(rect(.004,.205,.14),.036,.039,vellum,edge)
    panel(rect(.013,.196,.131),.0391,.0391,edge)
    panel(rect(.016,.193,.128),.0392,.0392,paper)
    for (const d of [-1,1]) {
      panel(diamond(.027,d*.117,.006,.009),.0395,.0395,ruby)
      panel(diamond(.183,d*.117,.006,.009),.0395,.0395,ruby)
    }
    // A pair of circular star charts and interrupted rules. No text sprites.
    const cx = .104*s, cz = s>0 ? .038 : .058, r = s>0 ? .069 : .05
    for (let i=0;i<24;i++) {
      const a=i*pi/12,b=(i+1)*pi/12
      bar(skin,cx+r*Math.cos(a),cz+r*Math.sin(a),cx+r*Math.cos(b),cz+r*Math.sin(b),
        .0016,.0396,ink)
      if (i%3 === 0) {
        const dx=Math.cos(a), dz=Math.sin(a)
        bar(skin,cx+dx*r*.87,cz+dz*r*.87,cx+dx*r*1.09,cz+dz*r*1.09,.002,.0399,ruby)
        bar(skin,cx,cz,cx+dx*r*.71,cz+dz*r*.71,.0015,.0398,blue)
      }
    }
    panel(diamond(.104,cz,r*.39,r*.83),.040,.040,blue)
    panel(diamond(.104,cz,r*.77,r*.26),.0401,.0401,indigo)
    glow.stone([cx,cz],[r*.231,r*.384],.0402,.046,[dawn,star,mist,amethyst],'impact')
    for (let i=0;i<(s>0 ? 4 : 7);i++) {
      const z = -.107+i*.015
      bar(skin,s*.044,z,s*(.09+.015*Math.cos(i)),z,.0018,.0396,i===0 ? ruby : ink)
      bar(skin,s*.113,z,s*(.164+.013*Math.sin(i*3)),z,.0018,.0396,i%3 ? ink : brass)
    }
  }
  // A forked ribbon spills out of the foot of the binding.
  const trail: V[] = [[.042,.037,-.123],[.037,.02,-.156],[.052,-.035,-.182],[.048,-.089,-.174]]
  const ribbon = (p: V, dx: number, dz=0): V => [p[0]+dx,p[1],p[2]+dz]
  for (let i=1;i<trail.length;i++) {
    const a = trail[i-1], b = trail[i]
    for (const flip of [true,false]) {
      skin.quad(ribbon(a,-.013),ribbon(a,.013),ribbon(b,.013),ribbon(b,-.013),ruby,flip)
      skin.quad(ribbon(a,-.006,-.001),ribbon(a,-.003,-.001),ribbon(b,-.003,-.001),ribbon(b,-.006,-.001),glint,flip)
      if (i===3) for (const s of [-1,1]) {
        skin.tri(b,ribbon(b,.013*s),[b[0]+.013*s,b[1]-.024,b[2]+.006],ruby,flip)
      }
    }
  }
  const mesh = skin.mesh('CelestialCodex',glow,paint)
  const geometry = mesh.geometry, pos = geometry.getAttribute('position')
  // Support the book at the foot of the binding, clear of the vambrace.
  for (let i=0;i<pos.count;i++) {
    const x = widthScale*pos.getX(i)
    pos.setXYZ(i,x+pageX,pos.getY(i)+.074+.145*Math.abs(x),pageZ+depthScale*pos.getZ(i))
  }
  geometry.computeVertexNormals()
  geometry.computeBoundingBox()
  geometry.computeBoundingSphere()
  return mesh
}

let sharedBook: Mesh | undefined
/** Immutable geometry and one material are shared by every reader. */
export function equipBook(rig: Rig): void {
  if (rig.bones.gripL.getObjectByName('CelestialCodex')) return
  rig.bones.gripL.add((sharedBook ??= makeBook()).clone())
}

// Hand paths are in a level frame following the shoulders. For close reading
// and page turns, the free hand moves in the page frame instead.
type Frame = Pose & { book?: V, tilt?: V, gesture?: V }
type Key = [number,Frame]
const ready: Frame = {
  move:[.009,-.093,-.009],root:[3,-13,-1],spine:[3,6,1],chest:[4,5,1],
  neck:[8,7,-2],head:[11,8,0],ankleL:[.157,.08,.154],ankleR:[-.18,.08,-.156],
  poleL:[.435,.55,1.16],poleR:[-.407,.51,1.12],
  footL:[0,7,0],footR:[0,-29,0],book:[.155,-.239,.397],tilt:[-24,11,-5],
  gesture:[-.336,-.221,.256],handR:[0,17,0],
}
const euler = new Euler(0,0,0,'YXZ'), m = new Matrix4()
const torso = new Quaternion(), facing = new Quaternion(), bookRotation = new Quaternion()
const rotation = new Quaternion(), upper = new Quaternion(), forearm = new Quaternion()
const book = new Vector3(), target = new Vector3(), axis = new Vector3(), pole = new Vector3()
const x = new Vector3(), y = new Vector3(), z = new Vector3(), up = new Vector3(0,1,0)
const from = ([a,b,c]: V) => rotation.setFromEuler(euler.set(rad(a),rad(b),rad(c)))
function angles(q: Quaternion): V {
  euler.setFromQuaternion(q,'YXZ')
  return [euler.x*180/pi,euler.y*180/pi,euler.z*180/pi]
}

function pack({book, tilt, gesture, ...p}: Frame) {
  if (book) p.gripL = book
  if (tilt) p.handL = tilt
  if (gesture) p.gripR = gesture
  return p
}

function solve(p: Pose, onPage: boolean): Pose {
  torso.copy(from(p.root!)).multiply(from(p.spine!)).multiply(from(p.chest!))
  z.set(0,0,1).applyQuaternion(torso)
  facing.setFromAxisAngle(up,Math.atan2(z.x,z.z))
  bookRotation.copy(facing).multiply(from(p.handL!))
  book.fromArray(p.gripL!).applyQuaternion(facing)
  for (const side of ['L','R'] as const) {
    const left = side === 'L', s = left ? 1 : -1
    if (left) target.copy(book)
    else if (onPage) {
      const [u,v,w] = p.gripR!
      target.set(pageX+widthScale*u,v+.027,pageZ+depthScale*w).applyQuaternion(bookRotation).add(book)
    }
    else target.fromArray(p.gripR!).applyQuaternion(facing)
    axis.copy(target).sub(x.set(.205*s,0,0).applyQuaternion(torso))
    const d = Math.max(.065,Math.min(.639,axis.length()))
    axis.normalize()
    pole.set(s*.84,!left && onPage ? .22 : -.78,-.39).applyQuaternion(facing)
    pole.addScaledVector(axis,-axis.dot(pole)).normalize()
    const c = (.30**2+d*d-.34**2)/(.60*d), h = Math.sqrt(1-c*c)
    y.copy(axis).multiplyScalar(-c).addScaledVector(pole,-h)
    z.copy(axis).multiplyScalar(h).addScaledVector(pole,-c)
    x.crossVectors(y,z)
    upper.setFromRotationMatrix(m.makeBasis(x,y,z))
    const flex = -Math.acos((d*d-.30**2-.34**2)/(.60*.34))*180/pi
    p[`upperArm${side}`] = angles(rotation.copy(torso).invert().multiply(upper))
    p[`forearm${side}`] = [flex,0,0]
    if (left) {
      p.handL = [0,-43,0]
      forearm.copy(upper).multiply(from(p.forearmL!)).multiply(from(p.handL))
      p.gripL = angles(forearm.invert().multiply(bookRotation))
    }
  }
  delete p.gripR
  return p
}

function cast(keys: Key[], onPage = false) {
  const base: Frame = onPage ? {...ready,gesture:[-.135,.194,-.086]} : ready
  const frames: Key[] = [[0,base],...keys,[1,base]]
  const path = track(frames.map(([t,p])=>[t,pack(p)]))
  return (t: number) => solve(path(t),onPage)
}

function reading(t: number) {
  const breath = wave(t,-.04), line = wave(t*2,-.18), scan = wave(t,.13)
  return solve(pack({
    ...ready, move:[.009+.013*scan,-.095+.007*breath,-.014+.01*line],
    spine:[4-1.7*breath,5+2*scan,1], chest:[4+1.2*breath,4+2*line,.6*scan],
    neck:[9+1.6*scan,7+1.8*line,-3+1.4*breath],head:[12-2*scan,6+5*line,1.2*scan],
    book:[.121+.014*breath,-.238+.013*breath,.397+.009*scan],
    tilt:[-26+2.6*breath,10+2*scan,-4-2*line],
    gesture:[-.095+.063*line,.195+.006*wave(t*4),-.04+.048*scan],handR:[0,49+5*line,0],
  }),true)
}

const pageTurn = cast([
  [.125,{move:[-.016,-.109,.005],root:[4,-10,-2],chest:[7,7,3],
    neck:[12,3,2],head:[14,1,2],book:[.127,-.214,.381],tilt:[-29,13,-4],
    gesture:[-.183,.195,-.023],handR:[0,42,0]}],
  [.262,{move:[-.031,-.122,.024],root:[6,-7,-2],chest:[7,3,3],
    head:[11,-1,-1],book:[.089,-.225,.367],tilt:[-24,8,-3],
    gesture:[-.179,.195,.093],handR:[0,65,0]}],
  [.344,{head:[10,0,2],gesture:[-.178,.188,.091],handR:[0,38,0]}],
  [.482,{move:[-.016,-.09,.017],root:[4,-9,0],chest:[2,7,2],
    neck:[7,8,-5],head:[6,9,-4],book:[.078,-.245,.389],tilt:[-28,5,-9],
    gesture:[-.073,.302,.081],handR:[0,-17,0]}],
  [.579,{gesture:[.05,.285,.063],head:[8,16,-3],handR:[0,-37,0]}],
  [.706,{move:[.027,-.104,-.003],root:[4,-8,2],chest:[6,13,-1],
    neck:[9,15,-2],head:[12,17,1],book:[.071,-.255,.354],tilt:[-26,2,-12],
    gesture:[.131,.194,.018],handR:[0,-24,0]}],
  [.79,{gesture:[.094,.193,-.049],handR:[0,13,0]}],
  [.905,{move:[.017,-.105,-.009],chest:[4,8,0],neck:[8,9,-3],head:[12,11,1],
    book:[.119,-.244,.372],tilt:[-23,7,-1],gesture:[-.028,.219,-.076]}],
],true)

const glyph = cast([
  [.12,{move:[.028,-.133,.013],chest:[7,9,4],neck:[11,3,-3],head:[14,5,1],
    book:[.115,-.242,.37],tilt:[-17,7,-3],gesture:[.002,-.013,.302],handR:[0,52,0]}],
  [.238,{move:[.013,-.089,.004],root:[2,-12,-2],chest:[1,2,1],
    neck:[3,-7,0],head:[5,-6,0],gesture:[-.172,.044,.402],handR:[0,34,0]}],
  [.37,{move:[-.03,-.067,-.02],root:[-2,-18,1],spine:[-3,1,-2],chest:[-1,-4,3],
    neck:[-3,-14,-5],head:[-7,-8,3],book:[.265,-.27,.336],tilt:[-31,17,-8],
    gesture:[-.426,.223,.385],handR:[0,-12,0]}],
  [.488,{head:[-11,-7,1],gesture:[-.254,.356,.416],handR:[0,-47,0]}],
  [.61,{move:[-.052,-.113,.019],root:[4,-9,-4],spine:[5,7,5],chest:[4,11,1],
    neck:[-12,-2,-2],head:[-3,-5,4],gesture:[-.054,.127,.528],handR:[0,-64,0]}],
  [.738,{move:[-.011,-.077,.008],root:[2,-5,4],chest:[-4,2,2],
    neck:[-8,-12,4],head:[-6,-6,1],gesture:[-.267,.105,.585],handR:[0,-39,0]}],
  [.873,{move:[.003,-.104,-.007],neck:[-2,-6,0],head:[0,-2,0],
    book:[.21,-.258,.365],gesture:[-.399,-.059,.432],handR:[0,11,0]}],
])

const charm = cast([
  [.147,{move:[-.044,-.122,.018],root:[5,-6,5],chest:[10,3,-4],head:[13,1,-7],
    book:[.133,-.23,.368],tilt:[-21,18,-8],gesture:[-.032,-.041,.296],handR:[0,46,0]}],
  [.31,{move:[.027,-.091,-.023],root:[3,-15,-4],spine:[-4,1,3],chest:[-2,-6,5],
    neck:[4,4,6],head:[8,7,6],book:[.303,-.293,.29],tilt:[-32,25,-12],
    gesture:[-.087,.064,.225],handR:[0,17,0]}],
  [.433,{move:[.046,-.129,-.046],root:[-2,-19,-5],head:[7,4,8],
    gesture:[-.063,.072,.212],handR:[0,-5,0]}],
  [.557,{move:[.031,-.084,.025],root:[4,-14,2],spine:[5,5,-7],chest:[8,16,-1],
    neck:[-12,-1,1],head:[-4,-1,-8],gesture:[-.154,.054,.519],handR:[0,-58,0]}],
  [.689,{move:[-.038,-.11,.048],root:[7,-11,5],spine:[6,4,1],chest:[7,12,-5],
    neck:[-13,-5,-2],head:[-8,-8,-7],gesture:[-.357,.119,.535],handR:[0,-82,0]}],
  [.811,{move:[-.021,-.124,.025],chest:[4,4,-2],head:[-2,-9,3],
    book:[.248,-.262,.338],gesture:[-.531,-.039,.349],handR:[0,-9,0]}],
])

// The rear hand stamps the circle as the hips settle over a forward plant.
const seal = cast([
  [.102,{move:[.049,-.133,.029],root:[1,-4,-4],spine:[1,7,-2],chest:[-3,4,1],
    neck:[-3,-4,0],head:[-8,-12,0],gesture:[-.442,.042,.304],
    ankleR:[-.18,.08,-.156],footR:[0,-29,0]}],
  [.23,{move:[.042,-.117,.081],root:[3,7,-6],spine:[1,5,-2],chest:[-6,11,2],
    neck:[-6,-8,5],head:[6,-12,3],book:[.353,-.292,.27],tilt:[-36,21,-11],
    gesture:[-.295,.411,.269],handR:[0,-31,0],ankleR:[-.25,.235,.121],footR:[14,-7,0]}],
  [.315,{move:[-.043,-.213,.135],root:[15,12,-3],spine:[9,6,2],chest:[4,8,2],
    neck:[-5,-6,4],head:[5,-8,-3],gesture:[-.198,.214,.48],handR:[0,-53,0],
    ankleR:[-.227,.08,.338],footR:[0,-13,0]}],
  [.449,{move:[-.049,-.484,.178],root:[39,8,3],spine:[20,3,-3],chest:[13,4,-3],
    neck:[-26,-9,-3],head:[-14,-4,0],book:[.462,-.011,.216],tilt:[-33,28,1],
    gesture:[-.242,-.563,.156],handR:[0,-71,0]}],
  [.503,{move:[-.043,-.504,.182],root:[42,8,2],spine:[22,3,-3],chest:[12,3,-2],
    neck:[-22,-12,0],head:[-16,-3,0],gesture:[-.242,-.564,.132]}],
  [.638,{move:[-.057,-.45,.155],root:[36,10,2],spine:[17,2,0],chest:[10,6,1],
    neck:[-30,-9,-3],head:[-22,-8,0],book:[.441,-.058,.254],gesture:[-.318,-.461,.167]}],
  [.782,{move:[.046,-.181,.093],root:[9,1,-3],spine:[6,4,0],chest:[5,4,-1],
    neck:[-11,-9,2],head:[-4,-6,1],ankleR:[-.227,.08,.338],footR:[0,-13,0],
    book:[.28,-.219,.347],tilt:[-12,19,-7],gesture:[-.473,-.131,.351],handR:[0,-7,0]}],
  [.876,{move:[.061,-.12,.067],ankleR:[-.222,.201,.088],footR:[8,-17,0]}],
  [.958,{move:[.019,-.123,-.007],ankleR:ready.ankleR,footR:ready.footR}],
])

const ward = cast([
  [.13,{move:[.03,-.152,.024],root:[9,-21,5],spine:[9,0,-2],chest:[4,0,0],
    neck:[2,7,0],head:[3,11,-3],book:[.109,-.22,.36],tilt:[-31,18,-2],
    gesture:[-.065,-.026,.272],handR:[0,48,0]}],
  [.26,{move:[.012,-.196,.014],root:[6,-26,4],spine:[2,0,-3],chest:[1,-8,-1],
    neck:[-5,13,3],head:[-4,18,-3],book:[.138,-.109,.412],tilt:[-51,6,-8],
    gesture:[-.143,.034,.28],handR:[0,-4,0]}],
  [.358,{move:[-.018,-.141,.05],root:[7,-31,3],spine:[0,5,-2],chest:[-4,11,-1],
    neck:[-2,7,0],head:[-4,6,0],book:[.202,-.021,.585],tilt:[-76,-3,-7],
    ankleR:ready.ankleR,footR:ready.footR,
    gesture:[-.191,.084,.568],handR:[0,-57,0]}],
  [.458,{move:[-.034,-.236,-.063],root:[-4,-35,4],spine:[-4,5,-1],chest:[-5,13,2],
    neck:[8,8,-1],head:[7,8,1],book:[.184,-.104,.412],tilt:[-65,1,9],
    gesture:[-.136,.104,.397],ankleR:[-.209,.163,-.274],footR:[13,-31,0]}],
  [.545,{move:[-.047,-.195,-.134],root:[1,-36,3],spine:[2,4,-2],chest:[4,11,0],
    neck:[-5,11,0],head:[-3,9,2],book:[.198,-.041,.558],tilt:[-74,3,4],
    gesture:[-.183,.15,.52],ankleR:[-.237,.08,-.373],footR:[0,-36,0]}],
  [.701,{move:[-.034,-.179,-.087],root:[6,-32,0],spine:[2,5,0],chest:[3,13,1],
    neck:[-6,9,1],head:[-5,7,0],book:[.226,-.037,.565],tilt:[-72,6,-3],
    gesture:[-.235,.121,.554],handR:[0,-47,0],ankleR:[-.237,.08,-.373],footR:[0,-36,0]}],
  [.827,{move:[.038,-.154,.006],root:[4,-19,-2],spine:[6,5,2],chest:[4,6,2],
    book:[.225,-.176,.417],tilt:[-47,14,-4],gesture:[-.418,-.083,.349],
    ankleR:[-.235,.177,-.246],footR:[13,-31,0]}],
  [.929,{move:[.031,-.117,.004],ankleR:ready.ankleR,footR:ready.footR}],
])

const exorcise = cast([
  [.117,{move:[-.039,-.137,-.046],root:[7,-21,4],spine:[5,3,2],chest:[3,-6,2],
    neck:[3,9,-5],head:[5,9,-3],book:[.21,-.17,.343],tilt:[-37,14,-4],
    gesture:[-.041,-.043,.206],handR:[0,49,0]}],
  [.255,{move:[-.011,-.082,-.013],root:[-2,-17,3],spine:[-4,4,-1],chest:[-6,5,-3],
    neck:[-6,4,3],head:[-6,0,4],book:[.281,-.244,.333],tilt:[-34,17,6],
    gesture:[-.152,.478,.29],handR:[0,6,0]}],
  [.307,{head:[-4,3,1],gesture:[-.138,.443,.359]}],
  [.418,{move:[.021,-.169,.062],root:[12,-6,0],spine:[7,7,2],chest:[10,12,4],
    neck:[-10,-6,2],head:[-8,-6,-4],gesture:[-.16,-.368,.436],handR:[0,-53,0]}],
  [.519,{move:[-.029,-.138,-.002],root:[1,-22,6],spine:[4,-6,3],chest:[4,-6,-1],
    neck:[-6,13,-5],head:[-7,17,-4],book:[.362,-.147,.303],tilt:[-27,19,-6],
    gesture:[-.61,.083,.329],handR:[0,-73,0]}],
  [.655,{move:[.052,-.104,.059],root:[4,-8,-5],spine:[2,10,-1],chest:[3,17,1],
    neck:[-8,-9,3],head:[-3,-12,1],book:[.441,-.253,.262],tilt:[-24,29,-6],
    gesture:[.076,.076,.457],handR:[0,42,0]}],
  [.722,{move:[.013,-.176,.006],root:[4,-12,0],spine:[5,6,-1],chest:[1,5,3],
    head:[-4,1,-2],gesture:[-.108,-.03,.274],handR:[0,21,0]}],
  [.795,{move:[.014,-.109,.091],root:[13,-8,0],spine:[4,5,1],chest:[6,6,1],
    neck:[-12,0,0],head:[-8,1,-3],book:[.347,-.186,.332],
    gesture:[-.161,.031,.61],handR:[0,-58,0]}],
  [.874,{move:[-.027,-.143,.04],root:[9,-15,3],spine:[2,1,0],chest:[4,5,0],
    neck:[-10,4,1],head:[-7,5,-2],gesture:[-.236,.002,.478]}],
])

const ascend = cast([
  [.121,{move:[.016,-.173,.012],root:[11,-11,-2],spine:[8,7,1],chest:[7,9,2],
    neck:[7,4,-3],head:[9,3,-5],book:[.088,-.23,.349],tilt:[-22,8,2],
    gesture:[-.046,-.032,.26],handR:[0,56,0]}],
  [.234,{move:[.006,-.074,0],root:[2,-7,1],spine:[2,5,-1],chest:[-1,3,1],
    neck:[3,1,0],head:[3,2,-1],book:[.144,-.125,.449],tilt:[-19,7,1],
    gesture:[-.053,.057,.366],ankleL:ready.ankleL,ankleR:ready.ankleR,
    footL:ready.footL,footR:ready.footR}],
  [.362,{move:[.025,.109,-.028],root:[-5,-17,-3],spine:[-6,5,4],chest:[-7,2,3],
    neck:[-9,-6,-3],head:[-9,-5,-1],book:[.428,-.018,.36],tilt:[-13,26,-8],
    gesture:[-.43,.238,.326],handR:[0,-21,0],ankleL:[.141,.239,.082],
    ankleR:[-.123,.296,-.168],footL:[33,9,0],footR:[39,-15,0]}],
  [.494,{move:[.053,.254,-.063],root:[-7,-26,-4],spine:[-8,4,6],chest:[-9,2,4],
    neck:[-12,-4,-3],head:[-9,-7,0],book:[.536,.097,.326],tilt:[-19,24,-11],
    gesture:[-.326,.531,.173],handR:[0,-76,0],ankleL:[.183,.369,.093],
    ankleR:[-.104,.539,-.293],footL:[39,7,0],footR:[44,-16,0]}],
  [.624,{move:[.032,.203,-.019],root:[-3,-13,0],spine:[-4,2,3],chest:[-6,9,-2],
    neck:[-18,4,2],head:[-11,7,-2],book:[.356,.176,.437],tilt:[-29,12,-3],
    gesture:[-.166,.517,.287],ankleL:[.163,.369,.052],ankleR:[-.116,.448,-.265],
    footL:[36,8,0],footR:[41,-12,0]}],
  [.72,{move:[.004,.067,.013],root:[3,-9,-3],spine:[7,1,-3],chest:[6,4,1],
    neck:[-9,3,2],head:[-11,1,1],book:[.234,-.131,.515],tilt:[-37,5,7],
    gesture:[-.145,.041,.602],handR:[0,-48,0],ankleL:[.155,.208,.141],
    ankleR:[-.16,.253,-.178],footL:[21,8,0],footR:[24,-22,0]}],
  [.795,{move:[.012,-.121,.021],root:[8,-10,-2],spine:[8,7,2],chest:[9,4,3],
    neck:[-14,1,2],head:[-11,-2,0],book:[.279,-.279,.389],tilt:[-14,14,0],
    gesture:[-.451,-.213,.354],ankleL:ready.ankleL,ankleR:ready.ankleR,
    footL:ready.footL,footR:ready.footR}],
  [.847,{move:[.005,-.279,.029],root:[17,-14,3],spine:[12,7,1],chest:[8,4,1],
    neck:[-16,0,-3],head:[-9,2,0],gesture:[-.491,-.254,.215]}],
])

const common = { group:'grimoire', weapon:'none', loop:false } as const
const motions: Motion[] = [
  {
    ...common,id:'atlas-reading',title:'별자리 고서 읽기',en:'Reading the Star Atlas',
    duration:3.92,loop:true,sample:reading,yaw:113,height:2.26,
    markers:[{at:0,label:'첫 행'},{at:.375,label:'도표 확인'},{at:.75,label:'다음 행'}],
    tags:['독서','대기','마법서','idle','study'],
  },
  {
    ...common,id:'ember-folio',title:'불씨로 책장 넘기기',en:'Ember Page Turn',
    duration:1.89,sample:pageTurn,yaw:106,height:2.28,
    markers:[{at:.262,label:'모서리 잡기'},{at:.482,label:'넘기기'},{at:.706,label:'펼치기'}],
    cues:[{at:.32,end:.724,kind:'heal',anchor:'gripR',scale:.42,color:'#ffa65b'}],
    tags:['책갈피','독서','손짓','folio'],
  },
  {
    ...common,id:'vagrant-glyph',title:'떠도는 문양',en:'The Wandering Glyph',
    duration:2.47,sample:glyph,yaw:-17,height:2.48,
    markers:[{at:.12,label:'발췌'},{at:.37,label:'공중에 그리기'},{at:.61,label:'맺기'},{at:.738,label:'전개'}],
    cues:[{at:.16,end:.877,kind:'rune',anchor:'gripR',scale:.84,color:'#5cf2ed'},
      {at:.725,end:.9,kind:'spark',anchor:'gripR',scale:.53,color:'#b8fff0'}],
    tags:['마법진','룬','각인','rune'],
  },
  {
    ...common,id:'lilac-suggestion',title:'라일락의 매혹',en:'Lilac Charm',
    duration:2.06,sample:charm,yaw:-28,height:2.36,
    markers:[{at:.147,label:'향기 모으기'},{at:.31,label:'속삭임'},{at:.557,label:'불어 보내기'},{at:.689,label:'매혹'}],
    cues:[{at:.079,end:.437,kind:'heal',anchor:'gripR',scale:.57,color:'#f796d6'},
      {at:.513,end:.875,kind:'burst',anchor:'gripR',scale:.85,color:'#ff8cc9'}],
    tags:['유혹','혼란','정신 마법','enchant'],
  },
  {
    ...common,id:'brazen-writ',title:'황동 봉인문',en:'Brazen Seal',
    duration:2.24,sample:seal,yaw:-38,height:2.43,
    markers:[{at:.23,label:'문장 들기'},{at:.315,label:'발 디디기'},{at:.449,label:'봉인'},{at:.638,label:'확인'}],
    cues:[{at:.178,end:.464,kind:'rune',anchor:'gripR',scale:.49,color:'#ffc765'},
      {at:.434,end:.869,kind:'rune',anchor:'floor',scale:.93,color:'#ffb454'},
      {at:.449,end:.607,kind:'burst',anchor:'gripR',scale:.62,color:'#ffe997'}],
    tags:['결박','속박','땅','seal','bind'],
  },
  {
    ...common,id:'sapphire-covenant',title:'푸른 서약의 결계',en:'Sapphire Ward',
    duration:2.13,sample:ward,yaw:-39,height:2.36,
    markers:[{at:.13,label:'주문 찾기'},{at:.358,label:'결계 전개'},{at:.458,label:'충격'},{at:.545,label:'버티기'}],
    cues:[{at:.263,end:.798,kind:'rune',anchor:'gripR',scale:1.06,color:'#64bfff'},
      {at:.413,end:.602,kind:'spark',anchor:'gripL',scale:.73,color:'#9ee5ff'}],
    tags:['방어','보호막','마법 방패','barrier'],
  },
  {
    ...common,id:'vesper-exorcism',title:'저녁별 퇴마식',en:'Vesper Exorcism',
    duration:2.71,sample:exorcise,yaw:-13,height:2.5,
    markers:[{at:.255,label:'별빛 받기'},{at:.418,label:'세로획'},{at:.655,label:'가로획'},{at:.795,label:'추방'}],
    cues:[{at:.192,end:.696,kind:'heal',anchor:'gripR',scale:.62,color:'#ffd488'},
      {at:.713,end:.855,kind:'rune',anchor:'gripR',scale:.77,color:'#fff19e'},
      {at:.788,end:.953,kind:'lightning',anchor:'gripR',scale:.71,color:'#ffda8f'}],
    tags:['퇴치','축성','악령','banish'],
  },
  {
    ...common,id:'memory-corona',title:'지식의 광환',en:'Crown of Knowledge',
    duration:3.14,sample:ascend,yaw:-27,height:2.92,
    markers:[{at:.121,label:'집중'},{at:.362,label:'부유'},{at:.494,label:'깨달음'},{at:.72,label:'방출'},{at:.795,label:'착지'}],
    cues:[{at:.119,end:.8,kind:'rune',anchor:'floor',scale:.98,color:'#ae92ff'},
      {at:.319,end:.743,kind:'heal',anchor:'gripL',scale:.8,color:'#d4bcff'},
      {at:.449,end:.704,kind:'rune',anchor:'gripR',scale:.7,color:'#ffdc84'},
      {at:.711,end:.883,kind:'burst',anchor:'gripR',scale:.89,color:'#efd7ff'}],
    tags:['각성','공중','승천','마력','levitate'],
  },
]
export default motions
