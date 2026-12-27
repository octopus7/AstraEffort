import { DataTexture, Matrix4, MeshStandardMaterial, Skeleton, SkinnedMesh, Vector3,
  type BufferGeometry } from 'three'
import { Forge } from '../character/forge'
import type { Rig } from '../rig'
import { joints, type V } from '../types'
import { brass, cream, dye, milk, outfits, tailor, type Cut } from './tailor'

const peach = dye(0xffb281,1), cinnamon = dye(0xc4764a,1)
const chestnut = dye(0x69372c,2), honey = dye(0x935036,2), coffee = dye(0x452533,2)
const midnight = dye(0x282434,2), plum = dye(0x48354b,2)
const eye = dye(0x321e26,2), lip = dye(0x813431), frames = dye(0x392436,2)
const apricot = dye(0xf2965d,1), rose = dye(0xef755e,1), sienna = dye(0xb35d40,1)

// Two people share the same sockets. The mouth and eyes are contact points
// for the tasting spoon and viewfinder, in metres relative to the head.
// Mouth (0, -.026, .113), eyes (±.045, .026, .117).
function face(f: Forge, guest: boolean) {
  const skin = guest ? cinnamon : peach
  const blush = guest ? sienna : rose
  f.joint('neck')
  f.shell([[99,42,43],[46,46,47],[2,52,51],[-20,55,58]],[skin])
  f.joint('head')
  f.shell([[151,68,69,0,3],[124,95,93,0,5],[86,104,102,0,7],
    [58,108,106,0,9],[26,108,106,0,10],[3,105,103,0,12],[-15,98,99,0,13],
    [-27,90,93,0,16],[-49,71,79,0,18],[-62,44,55,0,23],[-65,27,37,0,27]],
  [skin], 20, .84)
  f.ball([0,1,114],[9,8,9],guest ? sienna : apricot,8)
  f.sweep([[-19,-19,111,1.6],[-12,-24,111,2.4],[0,-26,110.5,2.5],
    [12,-24,111,2.4],[20,-18,111,1.6]], [guest ? coffee : lip], 8, 1)
  for (const s of [-1,1]) {
    f.joint('head',s)
    f.ball([104,13,14],[18,26,19],skin)
    f.ball([114,13,25],[8,14,8],blush,8)
    if (!guest) f.ball([112,-6,26],[6,7,6],brass,8)
    // Keep the catchlights on the same side in both eyes.
    f.ball([45,26,110],[12,17,7],eye,10)
    f.ball([45-4*s,32,116],[3.6,4,2],milk,6)
    f.sweep([[27,59,115,3],[42,64,111,5],[56,63,107,4.5],[68,57,99,2]],
      [guest ? midnight : coffee], 7, 1)
    f.fan([[51,-2,108],[60,3,105],[74,2,97],[81,-2,90],[72,-7,95],[60,-8,101]],
      [66,-3,101],blush)
    if (guest) {
      const loop: Parameters<Forge['sweep']>[0] = []
      for (let i=0;i<=14;i++) {
        const a = (2*Math.PI*i)/14
        loop.push([46+32*Math.cos(a),26+31*Math.sin(a),122-8*Math.cos(a),3.7])
      }
      f.sweep(loop,[frames],6,1)
      f.sweep([[76,33,114,4],[92,34,102,4],[108,32,27,4]], [frames],6,1)
    }
  }
  f.joint('head')
  if (guest) f.sweep([[-15,30,130,3],[0,34,130,4],[15,30,130,3]], [frames], 6, 1)
}

function hair(f: Forge, cut: Cut) {
  const guest = cut === 'neighbour'
  const covered = !guest && cut !== 'lifevisit' && cut !== 'lifeshop'
  const dark = guest ? midnight : coffee, base = guest ? midnight : chestnut
  const streak = guest ? plum : honey
  const ring = (y: number, w: number, d: number, sweep: number): V[] =>
    Array.from({length:20},(_,i) => {
      const t = Math.PI*i/10, x = Math.sin(t), z = Math.cos(t)
      return [x*w, y+sweep*(Math.max(z,0)**1.5 + .45*Math.min(z,0)), z*d-6]
    })
  f.joint('head')
  // A continuous hairline around the ears closes inside the cranium.
  f.surface([ring(183,16,19,0),ring(179,54,61,0),ring(165,90,97,0),
    ring(139,115,119,0),ring(98,126,132,19),ring(57,123,130,46),
    ring(guest?21:7,114,120,guest?78:86),ring(17,85,82,80)],
  [base,base,base,base,base,dark,dark], true, 1)
  f.fan(ring(183,16,19,0),[0,185,-6],base,[0,1,0])
  for (const s of [-1,1]) {
    f.joint('head',s)
    f.sweep([[93,covered?83:109,67,covered?17:26],[103,65,61,22],[105,37,49,12],[99,22,51,3]],
      [base,base,dark],9,1)
    if (!guest) {
      f.sweep([[99,92,-39,26,34],[103,34,-46,22,35],[91,-15,-49,17,31],
        [80,-41,-45,8,19],[84,-47,-37,3,9]], [base,base,dark,dark],9,1)
    }
  }
  f.joint('head')
  if (guest) {
    for (const x of [-78,-34,13,60,90]) {
      const h = 1-Math.abs(x)/140
      f.ball([x,98+19*h,66+39*h], [34,33+14*h,26], x===13?plum:midnight, 9)
    }
  } else if (covered) {
    // Roll the hair under a cap instead of pushing the brim through it.
    f.sweep([[45,98,89,8,11],[22,93,108,14,12],[-28,86,117,14,12],
      [-68,78,104,12,10],[-88,66,85,10,9],[-95,49,67,3,5]], [base],9,1)
    f.sweep([[38,95,99,9],[65,87,101,12],[88,72,84,12],[105,45,57,4]], [base],8,1)
  } else {
    // Side part, rolled fringe and a single warm reflection along its arc.
    f.sweep([[51,120,94,17,13],[22,114,111,28,23],[-28,98,121,25,19],
      [-68,87,105,20,17],[-88,73,85,12,12],[-94,51,66,3,5]], [base],10,1)
    f.sweep([[47,119,98,16],[67,108,104,23],[91,84,86,20],[104,43,58,4]], [base],9,1)
    f.sweep([[1,119,133,2],[-21,106,140,5],[-46,99,132,4],[-65,91,122,2]], [streak],6,1)
  }
}

function headwear(f: Forge, cut: Cut) {
  if (cut === 'neighbour') return
  const {jacket,trim} = outfits[cut]
  f.joint('head')
  if (cut === 'lifecook') {
    // Fluted crown, folded band and piping on the baker's cap.
    const crown = (y: number, r: number, curl: number): V[] =>
      Array.from({length:32},(_,i) => {
        const t = Math.PI*i/16, wave = Math.cos(8*t)
        const radius = r*(1+wave*curl)
        return [radius*Math.sin(t),y+wave*curl*38,radius*Math.cos(t)-6]
      })
    const top = crown(235,82,.035)
    f.fan(top,[0,241,-6],cream,[0,1,0])
    f.surface([top,crown(218,121,.067),crown(188,138,.073),crown(165,135,.051),
      crown(151,123,0),crown(123,136,0),crown(113,138,0),crown(108,127,0)],
    [milk,milk,milk,cream,milk,jacket,cream],true,1)
  } else if (cut === 'lifefarm') {
    const straw = dye(0xf3be63), strawEdge = dye(0xce7936)
    f.shell([[194,75,75,0,-7],[185,101,104,0,-7],[158,116,120,0,-7],
      [138,122,126,0,-7],[131,127,131,0,-7],[122,161,165,0,-7,-8],
      [109,188,190,0,-7,-11],[102,188,190,0,-7,-11],[99,174,176,0,-7,-11],
      [111,123,127,0,-7]], [straw,straw,trim,trim,straw,straw,strawEdge,straw,straw], 20, 1)
  } else if (cut === 'lifehobby') {
    f.shell([[211,41,47,29,-9],[201,94,102,26,-9],[174,129,132,19,-9,0,-11],
      [151,143,144,15,-9,0,-13],[123,132,141,4,-9,0,-9],[109,131,141,0,-9,0,-9]],
    [jacket,jacket,jacket,jacket,trim], 18, 1)
    f.sweep([[32,209,-11,8],[40,223,-10,7],[47,227,-10,6]],[jacket],8)
  } else if (cut === 'lifefix' || cut === 'lifepets') {
    if (cut === 'lifefix') {
      f.shell([[193,37,40,0,-4],[187,75,82,0,-4],[165,107,117,0,-5],
        [130,126,133,0,-5],[109,130,138,0,-6],[100,128,136,0,-6]],
      [trim,trim,trim,jacket,jacket],16)
      f.ball([0,191,-7],[12,7,12],jacket,8)
    } else {
      f.shell([[132,125,132,0,-6],[109,130,138,0,-6],[100,128,136,0,-6]],
        [jacket,jacket],16)
    }
    f.shell([[113,99,57,0,110,13],[104,115,70,0,114,11],[94,106,67,0,112,8]],
      [jacket,trim],14,.77)
  } else if (cut === 'lifeclean') {
    f.shell([[151,114,121,0,-6,1,-7],[131,127,134,0,-6,0,6],
      [109,129,138,0,-6,0,6]], [jacket,jacket], 16)
    f.sweep([[-57,131,102,9],[-81,160,94,17],[-111,169,78,5]], [jacket],8)
    f.sweep([[-65,135,101,10],[-58,174,84,15],[-39,189,76,4]], [jacket],8)
    f.ball([-65,135,109],[15,14,11],trim,8)
  } else {
    // Enamel flower clasp, high enough to leave the gaze unobstructed.
    for (let i=0;i<5;i++) {
      const t = 2*Math.PI*i/5
      f.ball([-92+10*Math.cos(t),87+13*Math.sin(t),99+9*Math.cos(t)],
        [8,10,8],cut === 'lifevisit' ? cream : trim,7)
    }
    f.ball([-96,88,106],[8,8,7],cut === 'lifevisit' ? brass : jacket,7)
  }
}

/** The loft keeps a hard edge between rings by default. Ease the shallow
 * turns along cheeks, cloth and knuckles, preserving sharper sewn edges.
 * Only the normals change, so split colours and skin weights stay intact. */
function soften(geometry: BufferGeometry) {
  const p = geometry.getAttribute('position'), normal = geometry.getAttribute('normal')
  const previous = new Map<string,number>()
  const a = new Vector3(), b = new Vector3()
  for (let i = 0; i < p.count; i++) {
    const key = p.getX(i) + '/' + p.getY(i) + '/' + p.getZ(i)
    const j = previous.get(key)
    previous.set(key,i)
    if (j === undefined) continue
    a.fromBufferAttribute(normal,j)
    b.fromBufferAttribute(normal,i)
    if (a.dot(b) < .73) continue
    a.add(b).normalize()
    normal.setXYZ(j,a.x,a.y,a.z)
    normal.setXYZ(i,a.x,a.y,a.z)
  }
}

function pattern(cut: Cut) {
  const f = new Forge(), guest = cut === 'neighbour'
  tailor(f,cut,guest ? cinnamon : peach)
  face(f,guest)
  hair(f,cut)
  headwear(f,cut)
  const geometry = f.build()
  soften(geometry)
  geometry.name = 'Village • ' + cut
  return {geometry,inverse:f.inverse}
}

// A single glTF metallic-roughness texture serves every garment and both
// people. No external images, transparency or auxiliary meshes are needed.
const finishes = new DataTexture(new Uint8Array([
  255,226,0,255, 255,196,0,255, 255,144,0,255, 255,93,101,255,
]),4,1)
finishes.name = 'Cotton, skin, satin and brass'
finishes.needsUpdate = true
const material = new MeshStandardMaterial({
  name:'Village • daywear',vertexColors:true,
  roughness:1,metalness:1,roughnessMap:finishes,metalnessMap:finishes,
})
const patterns = new Map<Cut,ReturnType<typeof pattern>>()

function bind(rig: Rig, cut: Cut) {
  if (!patterns.has(cut)) patterns.set(cut, pattern(cut))
  const {geometry,inverse} = patterns.get(cut)!
  const skin = new SkinnedMesh(geometry,material)
  skin.bind(new Skeleton(joints.map(j=>rig.bones[j]),inverse.map(m=>m.clone())),new Matrix4())
  skin.name = cut === 'neighbour' ? 'Partner' : 'Resident'
  skin.frustumCulled = false
  skin.castShadow = skin.receiveShadow = true
  rig.group.name = cut === 'neighbour' ? 'Neighbour' : 'Villager'
  rig.group.add(skin)
}

export function dressLife(rig: Rig, group: string): void {
  bind(rig, Object.hasOwn(outfits,group) && group !== 'neighbour' ? group as Cut : 'lifevisit')
}

/** The paired exporter will rename the bones after binding. */
export function dressLifePartner(rig: Rig): void {
  bind(rig, 'neighbour')
}
