import { Color, Matrix4, Skeleton, SkinnedMesh } from 'three'
import { Forge, makeMaterial } from '../character/forge'
import type { Rig } from '../rig'
import { joints, type V } from '../types'

// Use the gallery lofting primitives and finish atlas. Distances are mm in
// local joint space. Surface colours are baked into one indexed vertex stream.
const partnerTint: Color[] = []
function dye(hex: number, partner: number, finish = 0) {
  const color = new Color(hex)
  const id = partnerTint.length
  const target = new Color(partner)
  partnerTint.push(new Color(target.r/color.r, target.g/color.g, target.b/color.b))
  return { id, color, u: (finish + .5) / 8 }
}
type Dye = ReturnType<typeof dye>
const shadow = dye(0x171e23,0x101e32), web = dye(0x30393a,0x253b54)
const fabric = dye(0x46545b,0x526f91), crease = dye(0x354248,0x384e6d)
const sage = dye(0x8b9272,0xa1bccf), olive = dye(0x6f785a,0x7c9ab2)
const field = dye(0x525d48,0x56798f), seam = dye(0x414a39,0x36566e)
const rubber = dye(0x1b2124,0x172230,5), leather = dye(0x393837,0x344457,5)
const sand = dye(0xbca77e,0xc3e1e6,5), shell = dye(0x7b825f,0x88a5bb,1)
const edge = dye(0xa0a580,0xb5d3df,1), graphite = dye(0x343d40,0x2d4258,6)
const steel = dye(0x637072,0x7596ae,6), flash = dye(0xffab49,0x40f4ff,3)
const glass = dye(0xbd591e,0x007697,7), amber = dye(0xf39229,0x2bcfdf,7)
const reflection = dye(0xffdd95,0xbefaff,7), teal = dye(0x64dbda,0x64dbda,4)

function block(f: Forge, [x, y, z]: V, [w, h, d]: V, paint: Dye, cut = 3) {
  const a = w / 2, b = d / 2, c = Math.min(cut, a * .8, b * .8)
  const rim = (v: number): V[] => [
    [x-a+c,v,z+b],[x+a-c,v,z+b],[x+a,v,z+b-c],[x+a,v,z-b+c],
    [x+a-c,v,z-b],[x-a+c,v,z-b],[x-a,v,z-b+c],[x-a,v,z+b-c],
  ]
  const top = rim(y+h/2), base = rim(y-h/2)
  f.surface([top, base], [paint], true)
  f.fan(top, [x,y+h/2,z], paint, [0,1,0])
  f.fan(base, [x,y-h/2,z], paint, [0,-1,0], .63)
}

// Paired amber chevrons, facing forward on both arms and the helmet.
function insignia(f: Forge, x: number, y: number, z: number, scale: number) {
  for (const offset of [-11, 11]) {
    const line = (v: number, u: number): V[] => [6,-6].map(k =>
      [x, y+v*scale, z+(offset+u+k)*scale])
    f.surface([line(19,-7), line(0,6), line(-19,-7)], [flash])
  }
}

function helmet(f: Forge) {
  f.joint('neck')
  f.shell([[101,57,62],[45,63,69],[5,75,78],[-26,82,85]], [shadow,crease,shadow])
  f.joint('head')
  // Balaclava, lower face wrap and a folded chin seam.
  f.shell([[121,58,64],[76,89,97],[17,93,101,0,7],[-38,81,90,0,12],
    [-68,56,64,0,21]], [web,shadow,shadow,web], 14)
  f.shell([[12,91,99,0,11,-16],[-8,93,110,0,12,-17],[-26,88,104,0,15,-9],
    [-37,86,100,0,15,-10],[-58,74,91,0,18],[-69,59,74,0,19]],
  [web,crease,web,fabric,crease], 14, .8)
  // High-cut shell, rubber edging and three-point front accessory shroud.
  f.shell([[164,39,46,0,-7],[154,70,84,0,-7],[132,96,110,0,-5],
    [101,110,126],[61,115,133,0,0,-12],[55,117,135,0,0,-12],
    [46,116,134,0,0,-12]], [edge,shell,shell,olive,field,rubber], 16, .94, .65)
  f.panel([[-31,132,107],[-38,76,135],[38,76,135],[31,132,107]],
    [0,105,138], graphite, rubber, .25)
  block(f,[0,99,137],[37,37,13],steel)
  block(f,[0,100,144],[23,21,5],rubber)
  block(f,[0,95,147],[20,5,3],sand)
  block(f,[0,163,-24],[57,14,68],graphite,8)
  block(f,[0,171,-38],[34,5,22],sand)
  block(f,[0,64,-128],[98,43,23],web,9)
  block(f,[0,64,-142],[52,9,6],sand)
  // Wraparound ballistic goggles. The second highlight follows the lens curve.
  for (const sign of [1,-1]) {
    f.joint('head',sign)
    f.surface([
      [[0,64,122],[32,63,119],[73,59,99],[99,53,55],[104,49,0]],
      [[0,58,133],[32,58,128],[76,54,108],[102,49,61],[106,44,0]],
      [[0,47,136],[32,48,134],[74,46,113],[101,42,69],[108,39,0]],
      [[0,26,134],[32,-3,131],[74,0,108],[99,9,64],[104,11,0]],
      [[0,20,125],[32,-10,122],[74,-7,101],[98,4,57],[101,8,0]],
      [[0,17,107],[32,-13,105],[69,-11,81],[88,0,48],[88,5,0]],
    ], [graphite,rubber,rubber,graphite,shadow], false, .45)
    f.surface([
      [[3,48,138],[33,50,136],[72,47,116],[94,43,87]],
      [[4,40,139],[33,41,137],[72,39,116],[95,37,87]],
      [[5,36,139],[33,37,137],[72,35,116],[95,34,87]],
      [[6,28,137],[33,22,136],[72,20,115],[95,23,86]],
      [[8,24,136],[33,1,135],[72,5,111],[94,13,83]],
    ], [amber,reflection,amber,glass], false, .4)
    // Ear defenders with a pivot yoke that runs into the side rail.
    block(f,[110,82,-6],[18,30,115],graphite,7)
    block(f,[119,84,-8],[6,17,83],field)
    insignia(f,123,84,8,.39)
    f.shell([[50,16,29,99,-5],[29,26,44,100,-6],[-22,25,42,101,-7],
      [-40,16,30,99,-8]], [rubber,field,seam], 10,.72)
    block(f,[123,2,-8],[13,51,54],shell,5)
    block(f,[130,0,-8],[5,21,27],graphite)
    f.sweep([[118,74,-25,5],[131,42,-35,5],[132,19,-24,4]], [rubber],6)
  }
  f.joint('head')
  f.sweep([[121,-13,7,5],[121,-35,48,4],[97,-46,83,4],[47,-40,120,4],
    [23,-37,123,5]], [graphite],6)
  block(f,[27,-37,123],[38,18,20],rubber,7)
}

function carrier(f: Forge, light: boolean) {
  f.joint('root')
  f.shell([[126,133,91],[53,161,106],[-25,181,111,0,-6],[-85,155,95,0,-6],
    [-112,104,69]], [shadow,crease,crease,web])
  f.joint('spine',1,'root',([,y]) => (.03-y/1000)/.105)
  f.shell([[197,131,90],[108,137,94],[40,143,97],[-9,153,103],[-39,156,104]],
    [crease,fabric,crease,shadow])
  f.joint('root')
  f.shell([[100,151,106],[95,160,110],[49,165,113],[43,162,110]],
    [field,web,shadow],14,.68)
  block(f,[0,71,111],[81,51,17],graphite)
  block(f,[0,71,121],[51,30,7],steel)
  block(f,[0,72,125],[32,14,4],shadow)
  for (const sign of [1,-1]) {
    f.joint('root',sign)
    block(f,[64,71,107],[19,54,13],field)
    block(f,[150,56,-49],[47,93,84],field,11)
    block(f,[156,72,-49],[44,32,88],olive,10)
    block(f,[179,54,-49],[7,53,23],web)
  }
  f.joint('chest',1,'spine',([,y]) => (31-y)/135)
  f.shell([[248,78,76],[222,158,89],[197,191,102],[116,177,111],[9,155,105],
    [-62,149,101],[-80,148,103,0,0,5],[-101,143,99],[-133,152,105,0,0,-6],
    [-165,145,98],[-203,140,92]], [fabric,crease,fabric,fabric,crease,crease,
    fabric,crease,fabric,crease], 14)
  f.joint('chest')
  f.shell([[262,75,78],[246,90,91],[221,91,93,0,0,20],[213,80,85,0,0,19]],
    [crease,fabric,web])
  f.shell([[213,106,102],[159,143,121],[87,163,119],[4,155,115],[-61,149,110],
    [-71,141,102]], [field,olive,field,field,seam], 12,.57)
  // Sewn shoulder straps and the chest placard.
  for (const sign of [1,-1]) {
    f.joint('chest',sign)
    f.sweep([[92,126,106,30,12],[114,191,94,33,13],[119,230,51,34,12],
      [119,237,-38,32,14],[102,191,light ? -106 : -114,29,15]], [seam,olive,sage,olive],8,.15)
    block(f,[108,175,110],[54,38,21],graphite)
    block(f,[108,175,123],[39,21,7],field)
    block(f,[110,139,104],[36,23,29],web)
  }
  f.joint('chest')
  block(f,[0,151,121],[146,40,12],seam)
  block(f,[0,151,128],[102,18,5],sand)
  if (light) {
    // Flush panels for carries and supine contact. Both faces are 125 mm
    // from the chest joint. No pack, aerial, handset or hard magazines.
    block(f,[0,65,-111],[196,212,28],seam,12)
    block(f,[0,52,111],[164,141,28],field,10)
    for (const x of [-100,100]) {
      for (const y of [9,46,83]) block(f,[x,y,105],[31,17,21],olive)
    }
    block(f,[0,151,131],[39,11,3],flash)
    return
  }
  for(const i of [-1,0,1]) {
    // Three magazine pouches, each with a visible top and retention tab.
    const x = i*80, z = i ? 126 : 134
    block(f,[x,26,z],[72,128,41],graphite,6)
    block(f,[x,84,z],[73,11,43],steel)
    block(f,[x,-10,z],[76,91,53],field,7)
    block(f,[x,43,z],[78,28,58],olive,6)
    block(f,[x,56,z+27],[19,79,9],seam)
    block(f,[x,90,z+12],[19,9,32],seam)
    block(f,[x,67,z+32],[15,12,4],sand)
    block(f,[x,-22,z+27],[73,14,5],olive)
  }
  // Compact assault pack, webbing, radio handset and a flexible aerial.
  block(f,[0,68,-148],[231,302,98],seam,21)
  block(f,[0,128,-172],[220,151,87],olive,17)
  block(f,[0,131,-214],[134,46,12],field)
  block(f,[0,131,-222],[73,16,6],sand)
  block(f,[0,8,-193],[207,123,82],field,14)
  for(const y of [41,10,-21]) block(f,[0,y,-233],[188,16,7],olive)
  for(const s of [-1,1]) {
    f.sweep([[65*s,209,-149,15,7],[65*s,196,-218,15,7],[65*s,66,-220,15,7],
      [65*s,56,-238,15,7],[65*s,-43,-238,15,7],[65*s,-60,-163,15,7]],
    [web],8,.06)
    block(f,[65*s,80,-222],[42,42,15],graphite)
    block(f,[65*s,80,-232],[28,14,8],steel)
  }
  block(f,[-125,75,-135],[55,172,84],graphite,9)
  block(f,[-125,29,-136],[65,98,95],olive,12)
  block(f,[-126,166,-114],[26,15,22],steel)
  f.sweep([[-127,152,-156,9],[-127,206,-159,8],[-132,211,-162,4],
    [-150,371,-192,3],[-150,381,-194,5]], [rubber,steel,rubber,rubber],6)
  block(f,[106,116,120],[48,57,26],graphite)
  for(const y of [105,115,125]) block(f,[106,y,133],[30,4,4],rubber)
  block(f,[106,137,133],[21,5,4],teal)
}

function sleeve(f: Forge, side:'L'|'R', s:number) {
  f.joint(`upperArm${side}`,s)
  f.shell([[61,42,45],[38,68,71],[1,78,81],[-66,75,76],[-124,66,72],
    [-177,61,65,0,1,0,-7],[-210,62,68,0,-1,5,8],[-228,55,61],
    [-249,57,61,0,0,-9,-4],[-278,48,55],[-302,46,48]],
  [fabric,fabric,olive,olive,field,fabric,crease,fabric,crease,web],12)
  // Upper sleeve pocket with removable unit patch.
  f.shell([[-31,16,43,61],[-52,20,56,61],[-141,20,50,53],[-156,13,42,50]],
    [sage,field,seam],8,.48,.26)
  block(f,[75,-83,0],[14,66,85],shadow,6)
  insignia(f,83,-83,0,1.31)
  f.shell([[-139,69,76],[-144,71,77],[-163,69,75],[-169,64,69]],
    [seam,sand,field],12)
  f.joint(`forearm${side}`,s)
  f.shell([[47,34,38],[16,51,53],[-38,56,62,0,-3],[-94,58,59],
    [-135,51,57,0,1,-10,-4],[-156,54,57,0,-1,3,7],[-185,47,52],
    [-200,49,51,0,0,-6],[-225,41,47],[-244,39,40],[-271,33,36]],
  [web,crease,fabric,fabric,crease,fabric,crease,fabric,web,rubber],10)
  // Elbow cup over a compression strap.
  f.shell([[41,39,32,3,-23],[15,54,38,4,-27],[-34,53,35,4,-30],
    [-69,41,26,3,-30]], [steel,graphite,rubber], 8,.75)
  f.shell([[-45,55,63,0,-4],[-50,58,65,0,-4],[-77,59,64,0,-2],[-81,57,61]],
    [field,web,shadow],10)
  f.shell([[-207,45,49],[-212,48,51],[-238,44,48],[-249,39,43]],
    [shadow,web,rubber],10,.82)
  if(side === 'L') {
    block(f,[46,-225,0],[21,47,48],graphite,8)
    block(f,[57,-225,0],[4,35,37],shadow)
    block(f,[60,-222,0],[3,9,24],teal)
    block(f,[60,-232,7],[3,4,10],sand)
  }
  // Fingers follow the hand. The grip is a separate orientation socket,
  // so changing the barrel angle cannot twist the palm off the wrist.
  f.joint(`hand${side}`,s)
  f.shell([[17,32,34],[-12,37,40],[-43,41,47,4],[-68,39,48,6],
    [-92,34,43,3],[-104,28,34]], [rubber,web,leather,leather,rubber],10,.73)
  f.panel([[35,-13,-23],[38,-16,25],[44,-59,36],[45,-66,-30]],
    [48,-43,0],field,rubber,.2,[1,0,0])
  for(let i=0;i<4;i++) {
    const z = 32-21*i, y = -75+Math.max(0,i-2)*7
    f.sweep([[29,y+19,z,12,10],[34,y-12,z,13,10],[20,y-25,z,12,10],
      [-17,y-27,z,11,10],[-32,y-16,z,11,10],[-35,y+6,z,9,9]],
    [graphite,rubber,leather,web,web],6)
  }
  f.sweep([[-14,-25,27,16],[-31,-44,35,15],[-43,-70,25,14],
    [-44,-79,9,11]], [web,leather,rubber],7)
}

function trousers(f: Forge, side:'L'|'R', s:number) {
  f.joint(`thigh${side}`,s,'root',([,y]) => (y+116)/168)
  f.shell([[54,68,77,-7],[10,87,97,-6,-5],[-76,90,101,-4,-6],
    [-146,87,98,-1,-2],[-220,83,93],[-273,76,86,0,2,0,11],
    [-303,79,86,0,-3,-4,-7],[-337,68,76],[-371,67,76,0,0,7],
    [-409,58,64],[-455,49,55]], [crease,crease,fabric,fabric,crease,
    fabric,crease,fabric,web,shadow],12)
  f.joint(`thigh${side}`,s)
  f.shell([[-175,88,99],[-181,90,101],[-211,86,97],[-217,83,94]],
    [shadow,web,shadow],12)
  if(side === 'L') {
    block(f,[84,-188,-6],[46,149,118],field,13)
    block(f,[89,-137,-6],[51,44,121],olive,11)
    block(f,[113,-164,-6],[8,71,24],web)
    block(f,[118,-174,-6],[6,25,30],steel)
  } else {
    // Rigid drop-leg utility case on a flexible thigh strap.
    block(f,[84,-158,-7],[41,182,105],rubber,12)
    block(f,[102,-165,-7],[41,138,91],graphite,10)
    block(f,[124,-126,-7],[6,14,74],sand)
    for (const z of [-26,-7,12]) block(f,[124,-186,z],[6,60,8],rubber)
  }
  f.shell([[-343,70,79],[-348,72,80],[-375,69,78],[-381,66,73]],
    [seam,web,shadow],10)
  f.ball([0,-440,0],[59,59,59],web)
  f.joint(`shin${side}`,s)
  f.shell([[19,53,55],[-62,61,66,0,-3],[-129,67,75,0,-9],
    [-180,62,69,0,-10],[-211,56,64,0,-6,-6,9],[-233,61,65,0,-6,3,-7],
    [-256,58,62,0,-3],[-272,60,63,0,-5,-5],[-303,50,56,0,-3]],
  [web,crease,fabric,fabric,crease,fabric,crease,fabric], 10)
  f.shell([[-77,63,70,0,-5],[-83,66,72,0,-6],[-107,68,76,0,-8],
    [-114,66,73,0,-8]], [seam,web,shadow],10)
  // Rigid shin-mounted pad. Its rounded 90 mm contact profile remains
  // intact even with the leg fully folded in a two-knee stance.
  f.shell([[57,42,33,0,14],[28,64,49,0,12],[-26,66,53,0,11],
    [-76,55,43,0,11]], [field,seam,field],10,.84)
  const band = (y:number, w:number, depth:number): V[] => [
    [-w,y,4],[-w*.94,y,depth*.65],[-w*.65,y,depth*.93],
    [0,y,depth],[w*.65,y,depth*.93],[w*.94,y,depth*.65],[w,y,4],
  ]
  f.surface([band(61,36,23),band(55,47,61),band(37,60,77),band(27,64,85),
    band(0,66,90),band(-34,63,83),band(-45,60,76),band(-66,49,58),
    band(-77,43,31)], [rubber,graphite,steel,shell,shell,field,graphite,rubber])
  f.shell([[-277,53,58,0,-4],[-286,60,65,0,-4],[-307,58,63,0,-3],
    [-320,55,59,0,-4],[-371,49,52,0,-5],[-405,47,52,0,-3],
    [-446,44,48]], [web,rubber,field,leather,web,leather], 10,.8)
  for(const [y,z] of [[-335,51],[-354,49],[-373,47],[-392,47]]) {
    block(f,[0,y,z],[53,7,8],sand)
  }
}

function boot(f: Forge, side:'L'|'R', s:number) {
  f.joint(`foot${side}`,s)
  f.shell([[46,45,49,0,-6],[16,49,57,0,-5],[0,51,75,0,10,7],
    [-16,52,83,0,20,9],[-44,53,91,0,28],[-56,53,91,0,28]],
  [leather,web,leather,leather,rubber],12,.65)
  f.shell([[1,46,35,0,87,11],[-19,57,51,0,99,5],[-46,59,54,0,101],
    [-57,58,55,0,100]], [leather,web,rubber],10,.62)
  f.shell([[32,48,51,0,-5],[17,53,62,0,-4,7],[7,51,67,0,1,11]],
    [rubber,leather],10,.72)
  // Preserve both gait rocker pivots at y=-80 mm. No geometry extends
  // beyond the heel or toe, even when a foot is vertical during a kneel.
  const contour = [[0,156],[42,149],[60,123],[60,68],[51,21],[53,-42],[38,-66],
    [0,-72],[-38,-66],[-53,-42],[-51,21],[-60,68],[-60,123],[-42,149]]
  const rim = (y:number, w:number): V[] => contour.map(([x,z]) => [w*x,y,z])
  const base = rim(-80,.97)
  f.surface([rim(-43,.98),rim(-49,1),rim(-57,1),rim(-66,1),base],
    [rubber,field,leather,rubber],true,.36)
  f.fan(base,[0,-80,33],rubber,[0,-1,0])
}

function buildUniform(partner = false, light = false) {
  const f = new Forge()
  carrier(f,light)
  helmet(f)
  for (const side of ['L','R'] as const) {
    const sign = side === 'L' ? 1 : -1
    sleeve(f,side,sign)
    trousers(f,side,sign)
    boot(f,side,sign)
  }
  const geometry = f.build()
  if (partner) {
    // Tint only the newly built kit, preserving the loft's per-vertex shading.
    const colors = geometry.getAttribute('color')
    const pos = geometry.getAttribute('position')
    const weights = geometry.getAttribute('skinIndex')
    const head = joints.indexOf('head')
    f.dyes().forEach((id, i) => {
      const tint = partnerTint[id]
      colors.setXYZ(i,colors.getX(i)*tint.r,colors.getY(i)*tint.g,colors.getZ(i)*tint.b)
      // Low-profile rear helmet mount sits level with the light back plate.
      if (light && weights.getX(i) === head && pos.getZ(i) < 0) {
        pos.setZ(i,pos.getZ(i)*125/145)
      }
    })
    geometry.computeBoundingBox()
    geometry.computeBoundingSphere()
  }
  const name = partner ? 'Partner' : 'Ranger'
  geometry.name = name + ' • field equipment'
  const material = makeMaterial(partner ? 0x005060 : 0x702800,0x298080)
  material.name = name + ' • twill, polymer and ballistic glass'
  return { geometry, material, inverse:f.inverse }
}

type Uniform = ReturnType<typeof buildUniform>
let kit: Uniform | undefined
let rescueKit: Uniform | undefined
let lightKit: Uniform | undefined
let fullKit: Uniform | undefined

function bindKit(rig: Rig, { geometry, material, inverse }: Uniform, name: string) {
  const skin = new SkinnedMesh(geometry,material)
  const skeleton = new Skeleton(joints.map(name => rig.bones[name]), inverse.map(m => m.clone()))
  skin.bind(skeleton,new Matrix4())
  skin.name = name
  rig.group.name = name === 'Ranger' ? 'Field operator' : 'Partner operator'
  skin.frustumCulled = false
  skin.castShadow = skin.receiveShadow = true
  rig.group.add(skin)
}

export function dressModern(rig: Rig, light=false): void {
  const uniform=light ? rescueKit ??= buildUniform(false,true) : kit ??= buildUniform()
  bindKit(rig, uniform, 'Ranger')
}

/** Independent actor. Bone names stay canonical until the paired export pass. */
export function dressPartner(rig: Rig, light = true): void {
  const uniform = light ? lightKit ??= buildUniform(true,true) : fullKit ??= buildUniform(true)
  bindKit(rig, uniform, 'Partner')
}
