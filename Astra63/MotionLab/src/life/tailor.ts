import { Color } from 'three'
import type { Forge } from '../character/forge'
import type { V } from '../types'
import type { LifeGroup } from './groups'

// The swatches pick texel centres from the four-sample fabric / skin / hair /
// hardware strip in uniform.ts. All dimensions below are in joint-local mm.
export const dye = (hex: number, finish = 0) =>
  ({ id: 0, color: new Color(hex), u: (finish + .5) / 4 })
type Dye = ReturnType<typeof dye>
type Side = 'L' | 'R'

export const cream = dye(0xffedcc), milk = dye(0xfff5df), brass = dye(0xfcb947, 3)
const gum = dye(0x462c34), indigo = dye(0x304363)
const linen = dye(0xe7c698), lichen = dye(0x237968), ochre = dye(0xf4a232)
const red = dye(0xdd4936), leather = dye(0x8d4732, 2), slate = dye(0x344052)

function outfit(shirt: Dye, jacket: Dye, trim: Dye, trousers: Dye, shoe: Dye, glove?: Dye) {
  return { shirt, jacket, trim, trousers, shoe, glove }
}

// Jacket is the outer cloth (bib, sweater, jumpsuit). Large areas carry the
// colour identity, so a busy tool or a downturned head can cover the chest.
export const outfits = {
  lifecook:  outfit(milk, red, ochre, indigo, dye(0x7e3931)),
  lifeclean: outfit(dye(0x88e8d4), dye(0x118c9e), cream, dye(0x265069), cream, dye(0xffbc39, 1)),
  lifefarm:  outfit(dye(0xf4ab36), dye(0x396fa5), red, dye(0x345c8a), leather),
  lifefix:   outfit(dye(0x386073), dye(0x294658), dye(0xff7d2b), dye(0x294658), leather, dye(0xb46b3c, 2)),
  lifeshop:  outfit(cream, lichen, ochre, dye(0x414052), leather),
  lifehobby: outfit(cream, dye(0x5865b9), dye(0xe95654), dye(0x976045), indigo),
  lifepets:  outfit(dye(0xffbe46), dye(0x188883), cream, dye(0x355765), red),
  lifevisit: outfit(milk, dye(0xdb5445), dye(0xff9a59), dye(0x3b6288), leather),
  neighbour: outfit(dye(0xc0e7eb), dye(0xee9d36), dye(0x87503d), slate, dye(0x92513c)),
} satisfies Record<LifeGroup | 'neighbour', ReturnType<typeof outfit>>
export type Cut = keyof typeof outfits
const bib = (cut: Cut) => cut === 'lifeshop' || cut === 'lifecook' || cut === 'lifefarm'
const jumper = (cut: Cut) => cut === 'neighbour' || cut === 'lifevisit' || cut === 'lifehobby'
const wellies = (cut: Cut) => cut === 'lifefarm' || cut === 'lifefix'

/** Continue the same blend onto the trims. Otherwise the waist and pockets
 * separate on a deep bow. Rings meet 104 mm below the chest pivot. */
function chest(f: Forge, sign = 1) {
  f.joint('chest', sign, 'spine', ([, y]) => (36 - y) / 140)
}

const bodice: [number,number,number][] = [
  [248,77,65],[234,149,87],[216,179,95],[190,184,99],[138,175,109],
  [105,170,111],[87,166,111],[47,159,108],[28,156,106],[-13,150,103],
  [-31,149,102],[-73,151,103],[-89,150,102],[-111,146,100],
]

// Evaluate the same superellipse as the shirt at a seam or a pocket. The
// allowance sits outside the polygon chords, including on the curved sides.
function seam(x: number, y: number, back = false, gap = 4): V {
  const i = Math.max(1, bodice.findIndex(r => y >= r[0]))
  const [a,w,d] = bodice[i-1], [b,u,v] = bodice[i]
  const t = (y-a)/(b-a)
  const r = Math.abs(x/(w+(u-w)*t))
  const z = (d+(v-d)*t)*Math.pow(Math.max(0,1-r**(2/.83)),.83/2)
  return [x,y,(back ? -1 : 1)*(z+gap)]
}

function apron(f: Forge, cut: Cut) {
  const { jacket, trim } = outfits[cut]
  const piping = cut === 'lifefarm' ? linen : trim
  for (const s of [-1, 1]) {
    chest(f, s)
    // Cross at the back, then turn over the shoulder to meet the bib.
    const strap = (x: number, y: number, back = false) =>
      [-16,0,16].map(dx => seam(x+dx,y,back,back && s===-1 ? 7 : 5))
    const crest = (z: number): V[] => [-16,0,16].map(dx => [107+dx,245-.21*dx,z])
    f.surface([strap(-93,-32,true),strap(-69,-11,true),strap(-28,28,true),
      strap(14,72,true),strap(65,126,true),strap(96,168,true),
      strap(106,196,true),strap(107,216,true),strap(107,234,true),
      crest(-28),crest(28),strap(107,234),strap(107,216),strap(100,190),
      strap(82,151),strap(78,131)], [jacket], false, .9)
    f.ball([78,124,108], [9,9,4], brass, 8)
  }
  chest(f)
  const row = (y: number, w: number): V[] =>
    [-1,-.87,-.68,-.46,-.23,0,.23,.46,.68,.87,1].map(t => seam(w*t,y,false,7))
  f.surface([
    row(139,95),row(127,96),row(87,100),row(47,103),row(28,109),
    row(-13,118),row(-32,129),row(-37,127).map(([x,y,z]) => [x,y,z-8]),
  ], [piping,jacket], false, .9)
  // Folded pocket, contrast facing and a pair of bar tacks.
  f.shell([[41,65,7,0,114],[30,65,8,0,114],[-21,64,8,0,109],
    [-40,43,7,0,105,5]], [piping,jacket,jacket], 10, .45)
  for (const x of [-52,52]) f.ball([x,30,121], [4,4,3], brass, 6)
  if (cut === 'lifeshop') {
    f.shell([[112,34,5,34,116],[84,34,5,34,116]], [cream], 8, .38)
    f.sweep([[30,98,122,3],[58,98,121,3]], [lichen], 5)
    f.ball([15,98,122],[6,6,2],brass,6)
  } else if (cut === 'lifefarm') {
    for (const s of [-1,1]) {
      f.fan([[0,-9,120],[4*s,8,123],[25*s,15,123],[18*s,-3,120]],
        [12*s,2,123],cream)
    }
    f.sweep([[0,-6,121,3],[0,-21,119,2]],[cream],5)
  } else {
    f.fan([[-25,11,123],[-9,15,123],[0,7,123],[9,15,123],[25,11,123],
      [22,-3,121],[0,-23,119],[-22,-3,121]], [0,-5,122],cream)
  }
}

function shirt(f: Forge, cut: Cut) {
  const { shirt, jacket, trim, trousers } = outfits[cut]
  const smock = cut === 'lifeclean' || cut === 'lifefix'
  const top = jumper(cut) || smock ? jacket : shirt
  const stripe = cut === 'lifehobby'
  const cloth = smock ? shirt : top
  const belt = bib(cut) || smock ? jacket : top
  const hem = bib(cut) ? jacket : trim

  f.joint('spine', 1, 'root', ([,y]) => (76-y)/135)
  const apronHem = cut === 'lifecook' || cut === 'lifeshop'
  f.shell([[76,147,101],[39,149,105,0,0,3,4],[-4,160,109,0,-2,0,-5],
    [-32,166,109,0,-2],[-39,163,109,0,-2],
    apronHem ? [-117,184,119,0,-5] : [-68,166,110,0,-2],
    apronHem ? [-131,181,116,0,-5] : [-76,160,104,0,-3]],
  [belt,stripe?shirt:belt,belt,hem,bib(cut)?hem:belt,belt], 16, .83)

  chest(f)
  f.shell(bodice,
    [cloth,cloth,cloth,cloth,smock?trim:cloth,smock?cream:stripe?shirt:top,
      top,stripe?shirt:top,top,stripe?shirt:top,belt,stripe?shirt:belt,belt], 16, .83)
  if (bib(cut)) apron(f, cut)

  if (cut === 'lifevisit') {
    // Open front and a bound edge, unbroken through the bottom button.
    for (const sign of [1,-1]) {
      chest(f, sign)
      const edge = [[55,238],[59,216],[59,190],[50,138],[27,74],[3,17]]
      f.surface(edge.map(([x,y]) => [seam(0,y),seam(x,y)]), [shirt], false, 1)
      f.sweep(edge.map(([x,y]) => [...seam(x,y),7]), [trim], 6, 1)
    }
    chest(f)
    f.sweep([[0,16,110,7],[0,-102,104,7]], [trim], 6, 1)
    for (const y of [14,-30,-74]) f.ball([0,y,117+y*.05],[8,8,4],brass,8)
  }
  if (smock) {
    f.sweep([234,216,190,138,87,28,-13,-105].map(y => [...seam(0,y,false,2),4]), [indigo], 6, 1)
    f.shell([[81,39,9,74,102],[66,40,9,74,102],[8,38,9,74,96],
      [-7,26,8,74,94]], [trim,shirt,shirt], 8, .56)
    f.ball([74,71,112],[6,6,4],brass,6)
  }
  if (cut === 'lifepets') {
    f.ball([69,113,102],[43,44,11],jacket)
    f.ball([69,104,113],[18,14,4],cream,8)
    for (const x of [-18,0,18]) f.ball([69+x,x?122:129,112], [6,8,3], cream, 6)
  }
  f.joint('chest')
  const collar = cut === 'lifecook' ? red
    : cut === 'neighbour' || cut === 'lifevisit' ? shirt : bib(cut) ? milk : jacket
  f.shell([[263,60,64],[252,71,75],[243,78,91,0,0,8],[232,84,101,0,0,20]],
    [cut === 'lifehobby' ? trim : collar,collar,collar], 16)
  if (cut === 'lifecook') {
    f.sweep([[22,220,100,12],[-2,211,108,16],[-29,165,112,13],[-43,150,113,3]], [red], 7)
    f.ball([0,211,108],[21,17,12],red)
  } else if (cut === 'neighbour' || cut === 'lifeshop' || cut === 'lifepets') {
    for (const s of [-1,1]) {
      f.joint('chest', s)
      f.fan([[1,215,103],[53,245,81],[84,226,93],[49,173,110]],
        [48,217,104], collar)
    }
  }
}

function hands(f: Forge, side: Side, cut: Cut, skin: Dye) {
  const paint = outfits[cut].glove ?? skin
  f.joint(`hand${side}`, side === 'L' ? 1 : -1)
  // The fingers curl around the socket's Z axis at y = -75. Their weights
  // stay on the hand when an animator turns the tool independently at grip.
  f.shell([[0,29,33],[-7,30,34],[-31,34,43,3],[-48,33,44,5],
    [-61,27,44,10],[-70,18,43,16],[-86,12,38,20]], [paint], 10)
  for (let i=0; i<4; i++) {
    const z = 31 - i*20.5, lift = i === 3 ? 6 : i === 2 ? 2 : 0
    f.sweep([[19,-45,z,10,10],[26,-63+lift,z,12,11],[28,-76+lift,z,13,11],[19,-92+lift,z,13,11],
      [-5,-98+lift,z,13,11],[-20,-91+lift,z,13,11],[-22,-72+lift,z,12,11],
      [-16,-60+lift,z,10,9]], [paint], 7, 1)
  }
  f.sweep([[-11,-24,23,13],[-27,-39,35,15],[-36,-63,30,14],[-37,-76,12,12],
    [-36,-79,6,8]], [paint], 8, 1)
}

function sleeves(f: Forge, side: Side, cut: Cut, skin: Dye) {
  const { shirt, jacket, trim, glove } = outfits[cut]
  const s = side === 'L' ? 1 : -1
  const long = jumper(cut) || cut === 'lifefix'
  const short = cut === 'lifepets'
  const cloth = jumper(cut) ? jacket : shirt
  const stripe = cut === 'lifehobby' ? shirt : cut === 'lifefix' ? trim : cloth
  const cuff = short ? jacket : cut === 'lifeclean' ? cream : cloth
  const end = short ? -139 : -209
  f.joint(`upperArm${side}`, s, 'chest', ([x,y]) => (y-0.45*x+25)/101)
  f.shell([[36,24,30,-33],[29,44,49,-21],[13,56,62,-11],[-15,64,68,-5],
    [-61,63,67],[-83,62,66],[end+16,57,61,0,0,3,5],[end,55,60,0,0,4,-4],
    [end-6,62,67],[end-29,62,65],[end-36,55,60]],
  [cloth,cloth,cloth,cloth,stripe,cloth,cloth,cuff,cuff,cuff], 12)
  const lower = long ? cloth : skin
  f.joint(`upperArm${side}`, s)
  f.shell([[end-24,49,52],[end-50,48,51],[-282,45,47],[-300,44,46],
    [-318,40,42],[-333,29,31],[-343,12,13]], [lower], 10)

  f.joint(`forearm${side}`,s,`hand${side}`,([,y]) => (-198-y)/57)
  const wrist = glove ?? lower
  const roll = glove ?? (long ? trim : lower)
  f.shell([[39,12,15],[29,29,31],[14,41,43],[-16,46,49,0,-2],[-62,49,53,0,-2],
    [-99,47,50],[-113,glove?51:45,glove?55:48],[-139,43,46],
    [-198,37,41],[-220,36,40],[-229,34,38],[-250,34,38],
    long || glove ? [-265,33,37] : [-265,29,33]],
  [lower,lower,lower,lower,lower,roll,wrist,wrist,wrist,roll,wrist,wrist], 10)
  hands(f, side, cut, skin)
}

function legs(f: Forge, side: Side, cut: Cut) {
  const { trousers, shoe, trim } = outfits[cut]
  const s = side === 'L' ? 1 : -1
  // At the belt each leg spans a half ellipse. The two centre seams meet
  // under the seat and become a full leg loop. Keep their shared points on
  // the pelvis through the split, even when the feet are far apart.
  f.joint(`thigh${side}`,s,'root',([x,y]) => Math.max((y+120)/168,
    Math.max(0,(-x-39)/64) * Math.max(0,Math.min(1,(y+165)/73))))
  const waist = (y: number, w: number, d: number): V[] =>
    Array.from({length:13},(_,i) => [w*Math.sin(Math.PI*i/12)-103,y,d*Math.cos(Math.PI*i/12)-4])
  const seat: V[] = [[0,69],[25,82],[56,92],[93,95],[137,82],[168,49],[179,-3],
    [168,-56],[138,-94],[97,-111],[56,-112],[24,-104],[0,-94]].map(([x,z])=>[x-103,-36,z])
  const tube = (y: number, w: number, d: number, x = 0, z = 0, tilt = 0): V[] =>
    Array.from({length:12},(_,i) => {
      const a = Math.PI*i/6
      return [x-w*Math.cos(a),y+tilt*Math.cos(a),z+d*Math.sin(a)]
    })
  const top = waist(81,139,92), split = tube(-92,91,99,-12,-6), knee = tube(-374,64,71)
  f.surface([top,waist(29,166,105),seat,[...split,split[0]]], [trousers], false, 1)
  f.fan(top,[-50,81,-4],trousers,[0,1,0])
  f.surface([split,tube(-142,86,98,-3,-4),tube(-251,77,86),tube(-311,71,78,0,0,9),
    tube(-329,73,79,0,0,-6),knee], [trousers], true, 1)
  if (cut === 'lifefix' && side === 'R') {
    f.shell([[-138,20,53,78],[-161,24,56,78],[-227,21,52,74],
      [-249,16,47,72]], [leather,shoe,leather], 8, .53)
    f.ball([101,-161,0],[5,8,8],brass,6)
  }
  // Continuous cloth over the kneecap. The inner rounded volume supports
  // the outside of deep kneels where linear skin blending loses volume.
  f.joint(`thigh${side}`,s)
  f.shell([[ -382,3,3],[-388,25,25],[-402,42,43],[-420,53,54],[-440,56,57],
    [-460,53,54],[-478,42,43],[-492,25,25],[-498,3,3]], [trousers], 10, 1)
  f.joint(`thigh${side}`,s,`shin${side}`,([,y]) => (-374-y)/125)
  f.surface([knee,tube(-415,62,68),tube(-440,61,66),tube(-468,61,66,0,-2),
    tube(-499,61,68,0,-4)],[trousers],true,1)
  f.joint(`shin${side}`,s)
  const tall = wellies(cut)
  const cuff = tall ? -231 : -301
  f.shell([[-59,61,68,0,-4],
    [-126,65,73,0,-9],[-192,59,68,0,-9,4,8],[cuff+20,55,63,0,-6],
    [cuff+7,57,65,0,-5],[cuff,60,65,0,-5],[cuff-35,59,62,0,-5],
    [cuff-43,52,57,0,-5],[-374,47,52,0,-4],[-437,40,44,0,-5]],
  [trousers,trousers,trousers,trousers,
    tall?trim:trousers,tall?shoe:trousers,tall?shoe:trousers,tall?shoe:cream,tall?shoe:cream], 12, 1)

  f.joint(`foot${side}`,s,`shin${side}`,([,y]) => (y-8)/32)
  const sole = tall || cut === 'lifecook' ? gum : cream
  const stripe = tall ? linen : shoe
  // The sole follows MotionLab's two rocker pivots. A single continuous
  // upper keeps the toe closed when kneeling or being viewed from below.
  f.shell([[42,47,54,0,-6],[31,49,56,0,-6],[14,51,60,0,-5,5],
    [2,53,77,0,9,11],[-11,56,103,0,33,13],[-28,58,111,0,41,9],
    [-49,60,113,0,42],[-55,62,114,0,42],[-64,62,114,0,42],[-80,61,114,0,42]],
  [stripe,shoe,shoe,shoe,shoe,shoe,sole,stripe,sole], 16, .68)
  if (!tall && cut !== 'lifecook') {
    for (const [y,z] of [[6,58],[-2,73],[-9,87]]) {
      f.sweep([[-27,y-3,z,3],[0,y,z+3,4],[27,y-3,z,3]], [cream], 5, 1)
    }
  }
}

export function tailor(f: Forge, cut: Cut, skin: Dye) {
  shirt(f, cut)
  for (const side of ['L','R'] as const) {
    sleeves(f, side, cut, skin)
    legs(f, side, cut)
  }
}
