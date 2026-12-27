import { Color, Vector3, type BufferGeometry } from 'three'
import type { Forge } from '../character/forge'
import type { V } from '../types'

// Local to the cast. All colours end up on a single vertex-coloured skin,
// including the small folded edges and contact shadows at the seams.
const dye = (hex: number) => ({ id: 0, color: new Color(hex), u: .5 })
const ivory = dye(0xfff4da), pearl = dye(0xfffbe9), oatmeal = dye(0xe5d4bc)
const rib = dye(0xc74865), petal = dye(0xffdbb7)
const leather = dye(0x77432d), brass = dye(0xdf993e), glint = dye(0xffdc87)
const rubber = dye(0x9b684c), sole = dye(0x593934), ink = dye(0x242238)
const rose = {
  skin: dye(0xffcbab), jacket: dye(0xd85570), edge: dye(0xf4858a), seam: dye(0xb03459),
  shadow: dye(0x8d2948), pants: dye(0x383853), pressed: dye(0x484763), dart: dye(0x28273f),
  trim: dye(0xbb435a),
}
const peacock = {
  skin: dye(0xd99c7a), jacket: dye(0x157378), edge: dye(0x40a39b), seam: dye(0x135260),
  shadow: dye(0x14354a), pants: dye(0xc59466), pressed: dye(0xd6a777), dart: dye(0xa17152),
  trim: dye(0x244c5b),
}
type Palette = typeof rose
const sides = ['L', 'R'] as const
type Side = typeof sides[number]
const sign = (side: Side) => side === 'L' ? 1 : -1

// A transverse section in chest space (mm). The shirt, underside of the
// placket, bound edge and main fabric all meet on the same cross-section.
type Cut = [y: number, width: number, depth: number, front: number, open: number, shade?: number]
const cardigan: Cut[] = [
  [269, 71, 58, -4, 59, .82],
  [252, 126, 72, -5, 77],
  [235, 177, 86, -5, 88],
  [207, 187, 96, -5, 86],
  [150, 175, 104, 0, 73],
  [99, 167, 109, 5, 50],
  [53, 154, 102, 4, 22],
  [18, 145, 98, 1, 1],
  [-48, 141, 92, 1, 1, .96],
  [-99, 146, 94, 1, 1, .94],
  [-112, 141, 91, 2, 1, .78],
  [-117, 139, 91, 0, 1],
  [-143, 140, 91, 0, 1, .93],
  [-148, 137, 87, 0, 1, .71],
]
const overshirt: Cut[] = [
  [271, 83, 63, -4, 58, .87],
  [252, 134, 78, -3, 77],
  [238, 194, 91, -5, 91],
  [208, 203, 101, -4, 92],
  [139, 201, 114, 0, 81],
  [60, 194, 114, 0, 66],
  [0, 187, 108, 0, 55],
  [-96, 177, 103, 1, 51],
  [-156, 179, 108, 1, 50, .95],
  [-203, 188, 115, 1, 58],
  [-253, 198, 121, -3, 72, .97],
  [-268, 196, 119, -3, 74],
  [-271, 193, 116, -3, 75, .7],
]

// Stitch lines follow the section edges, so they stay flush as the waist
// twists. Offset their surface a millimetre along the radial direction.
function seam(row: V[], dy: number, rise = 1.4): V[] {
  return row.map(([x, y, z]) => {
    const k = 1 + rise / Math.hypot(x, z)
    return [x * k, y + dy, z * k]
  })
}

function ribs(f: Forge, a: V[], b: V[]) {
  function pair(row: V[], i: number, u: number): V[] {
    const [x, y, z] = row[i], [x1, y1, z1] = row[i + 1]
    return [u, u + .046].map(v =>
      [(x + (x1 - x) * v) * 1.008, y + (y1 - y) * v, (z + (z1 - z) * v) * 1.008])
  }
  for (let i = 0; i < a.length - 1; i++) {
    for (let j = 0; j < 4; j++) {
      const u = (j + .45) / 4
      f.surface([pair(a, i, u), pair(b, i, u)], [rib])
    }
  }
}

function brooch(f: Forge) {
  const at = (x: number, y: number, z = 0): V => [111 + x, 115 + y, 88 - x * .52 - y * .15 + z]
  for (let i = 0; i < 5; i++) {
    const a = i * Math.PI * .4
    const point = (r: number, t: number) => at(r * Math.sin(a + t), r * Math.cos(a + t))
    f.fan([point(2, 0), point(12, -.53), point(17, -.24), point(17, .24), point(12, .53)],
      at(11 * Math.sin(a), 11 * Math.cos(a), 2.6), i % 2 ? ivory : petal)
  }
  f.ball(at(0, 0, 3), [6, 6, 5], brass, 7)
}

function jacket(f: Forge, p: Palette, man: boolean) {
  const cut = man ? overshirt : cardigan
  const bind = (s: number) => f.joint('chest', s, 'spine', ([, y]) => (62 - y) / 218)

  // The neck is weighted to the moving neck pivot at the top, to the
  // collar at its base. The hidden top overlaps the underside of the jaw.
  f.joint('neck', 1, 'chest', ([, y]) => (25 - y) / 47)
  const w = man ? 48 : 42
  f.shell([[73, w, w, 0, 2], [38, w, w + 1], [14, w + 2, w + 2], [-16, w + 16, w + 15]],
    [p.skin], 14, 1)

  for (const s of [1, -1]) {
    // The longer shirt settles onto the pelvis below the floating ribs.
    // Switch bone pairs on a row that is entirely weighted to the spine.
    const split = man ? 8 : cut.length - 1
    function panel(start: number, end: number, lower: boolean) {
      const shift = lower ? 180 : 0
      if (lower) f.joint('spine', s, 'root', ([, y]) => (24 - y) / 112)
      else bind(s)
      const rows = cut.slice(start, end + 1)
      const section = rows.map(([y, rw, rd, z, gap]) => {
        const front = (x: number, off = 0): V =>
          [x, y + shift, z + Math.sqrt(1 - (x / rw) ** 2) * rd + off]
        const edge = Math.min(gap + (man ? 18 : 12), rw - 1)
        const startAngle = Math.asin(edge / rw)
        return {
          inset: [front(0, -6), front(gap / 2, -6), front(gap, -6)],
          fold: [front(gap, -6), front(gap, 4)],
          band: [front(gap, 4), front(edge, 3)],
          lap: [front(edge, 3), front(edge, 0)],
          outer: Array.from({ length: 11 }, (_, i): V => {
            const a = startAngle + (Math.PI - startAngle) * i / 10
            return [rw * Math.sin(a), y + shift, z + rd * Math.cos(a)]
          }),
        }
      })
      const shades = rows.map(r => r[5] ?? 1)
      const cloth = rows.slice(1).map((_, i) => {
        if (man) return start + i >= 11 ? p.seam : p.jacket
        return start + i >= 10 ? p.seam : p.jacket
      })
      f.surface(section.map(r => r.inset), [ivory], false, 1, shades)
      f.surface(section.map(r => r.fold), [p.shadow])
      f.surface(section.map(r => r.band), [man ? p.seam : p.edge], false, 0, shades)
      f.surface(section.map(r => r.lap), [p.seam])
      f.surface(section.map(r => r.outer), cloth, false, 1, shades)
      if (!man) {
        ribs(f, section[11].outer, section[12].outer)
      } else if (!lower) {
        const yoke = section[4].outer.slice(4)
        f.surface([seam(yoke, 5), seam(yoke, 1), seam(yoke, -1)], [p.seam, p.edge], false, 1)
      }
    }
    panel(0, split, false)
    if (man) panel(split, cut.length - 1, true)
    bind(s)
    if (man) {
      // Two facing collar leaves, a patch pocket with a saddle-leather tab.
      f.panel([[49, 274, 56], [86, 264, 51], [144, 221, 83], [111, 174, 103], [62, 231, 89]],
        [94, 230, 94], p.jacket, p.edge, .11)
      if (s === 1) {
        f.surface([
          [[103, 121, 100], [137, 121, 88], [166, 121, 68]],
          [[102, 49, 100], [133, 40, 89], [160, 49, 68]],
        ], [p.seam], false, 1)
        f.surface([
          [[101, 118, 103], [136, 118, 92], [167, 118, 70]],
          [[100, 96, 103], [135, 90, 93], [166, 96, 71]],
        ], [p.jacket], false, 1)
        f.fan([[106, 87, 102], [107, 75, 102], [125, 75, 97], [125, 87, 97]],
          [116, 81, 101], leather)
        f.ball([134, 101, 94], [5, 5, 3], brass, 7)
      }
    } else {
      f.panel([[5, 208, 95], [45, 252, 65], [79, 241, 63], [66, 176, 99]],
        [48, 217, 91], pearl, oatmeal, .12)
      f.sweep([[45, 203, 88, 1.8], [24, 156, 101, 1.8], [0, 137, 104, 1.8]], [brass], 5, 1)
      f.surface([
        [[56, -51, 89], [87, -41, 78], [110, -28, 64]],
        [[56, -54, 89], [87, -44, 78], [110, -31, 64]],
        [[56, -65, 89], [87, -55, 78], [110, -42, 64]],
      ], [p.shadow, p.edge], false, 1)
      if (s === 1) brooch(f)
    }
  }

  bind(1)
  f.shell([[273, w + 6, w + 7, 0, 0, 8], [265, w + 17, w + 18, 0, 0, 10],
    [249, w + 32, w + 32, 0, -3, 15]], [oatmeal, ivory], 16, .95)
  if (man) {
    f.sweep([[-11, 144, -117, 3.3], [-7, 126, -121, 3.3], [7, 126, -121, 3.3],
      [11, 144, -117, 3.3]], [p.seam], 5, 1)
    f.shell([[280, 68, 63, 0, -15, 19], [269, 83, 72, 0, -17, 19],
      [248, 96, 81, 0, -12, 19]], [p.edge, p.jacket], 16)
    for (const [x, y, z] of [[-92, 144, 107], [-76, 60, 111], [-62, -30, 106], [-60, -121, 105]]) {
      f.ball([x, y, z], [5, 5, 3], glint, 7)
    }
  } else {
    f.ball([0, 129, 106], [9, 11, 4], brass, 8)
    f.ball([0, 129, 109], [6, 8, 3], pearl, 8)
    for (const [y, z] of [[5, 102], [-58, 97], [-122, 95]]) {
      f.ball([0, y, z], [10, 10, 5], brass, 8)
      f.ball([0, y + 1, z + 3], [7, 7, 3], glint, 8)
    }
  }
}

function sleeve(f: Forge, p: Palette, side: Side, man: boolean) {
  const s = sign(side)
  const add = man ? 7 : -2
  const arm = `upperArm${side}` as const
  const forearm = `forearm${side}` as const
  // The underarm gusset carries a smaller share of the arm rotation than
  // the sleeve, keeping the shoulder rounded during both hugs and reaches.
  f.joint('chest', s, arm, ([x, y]) => Math.min(.42, (246 - y) / 248 + (x - 138) / 640))
  f.shell([[242 + add, 21, 29, 164], [234 + add, 46, 42, 167],
    [205, 69 + add, 54 + add, 174], [164, 50, 49, 173], [139, 20, 26, 163]],
  [p.jacket], 12, 1)
  f.joint(arm, s, 'chest', ([x, y]) => (y + 50 - x * 1.12) / 194)
  f.shell([
    [44 + add, 22, 28, -21], [36 + add, 41, 45, -16], [17 + add, 55 + add, 60 + add, -10],
    [-8, 62 + add, 65 + add, man ? -3 : -9], [-54, 59 + add, 61 + add, man ? -2 : -8, 0, 0, -5],
    [-59, 60 + add, 62 + add, man ? -2 : -8, 0, 0, -5], [-125, 56 + add, 58 + add, man ? 0 : -4],
    [-192, 52 + add, 56 + add],
  ], [p.jacket, p.jacket, p.jacket, p.jacket, p.seam, p.jacket], 12, .98)
  // Give the elbow the fullness of gathered fabric on the outer bend.
  f.joint(arm, s, forearm, ([, y, z]) => (-y - 236 + .23 * z) / 127)
  const sleeveRows: Parameters<Forge['shell']>[0] = [
    [-192, 52 + add, 56 + add], [-239, 51 + add, 54 + add, 0, -1, -4, 6],
    [-258, 53 + add, 55 + add, 1, -2, -5, -5], [-272, 51 + add, 53 + add, 0, -1, -4, -2],
    [-305, 55 + add, 59 + add, 0, -4], [-341, 57 + add, 58 + add, 0, -1, 6, 4],
    [-357, 56 + add, 56 + add, 1, 0, 8, -3], [-379, 56 + add, 57 + add, 1],
  ]
  const sleeveDyes = Array<typeof p.jacket>(sleeveRows.length - 1).fill(p.jacket)
  if (man) sleeveRows.push([-391, 52 + add, 52 + add, 1])
  else {
    sleeveRows.push([-448, 52, 54, -1, 3, 6, -5], [-467, 55, 55, 0, 1, -3, -4],
      [-493, 49, 51, 1, 0, -4, 7], [-502, 44, 45, 0, 0, -4, 6], [-509, 39, 41],
      [-517, 38, 40], [-521, 38, 40], [-535, 37, 39], [-540, 35, 37])
    sleeveDyes.push(p.jacket, p.jacket, p.jacket, p.seam, p.shadow, p.seam, p.edge, p.seam, p.shadow)
  }
  f.shell(sleeveRows, sleeveDyes, 12, .98)
  f.joint(forearm, s)
  if (man) {
    f.shell([[-81, 61, 61], [-87, 66, 66, 1, 0, 5], [-110, 64, 64, 0, 0, 5],
      [-112, 63, 63, 0, 0, 5], [-119, 58, 59, 0, 0, 5]], [p.seam, p.edge, p.jacket, p.seam], 12)
    f.shell([[-108, 47, 48], [-136, 43, 46], [-196, 34, 38], [-244, 29, 32], [-264, 29, 31],
      [-275, 26, 28], [-285, 18, 19], [-291, 7, 8]],
      [p.skin], 12, 1)
    if (side === 'L') {
      f.shell([[-213, 35, 39], [-237, 34, 38]], [leather], 12)
      f.ball([34, -225, 0], [9, 20, 20], brass, 10)
      f.ball([38, -225, 0], [7, 17, 17], ink, 10)
      f.sweep([[46, -215, -6, 1.5], [46, -225, 0, 1.5], [46, -225, 11, 1.5]], [glint], 5, 1)
    }
  } else {
    f.shell([[-227, 30, 32], [-245, 27, 30], [-264, 27, 29], [-275, 24, 26], [-284, 16, 18],
      [-289, 7, 8]], [p.skin], 12, 1)
    if (side === 'R') {
      // Leave the left wrist clear for the working watch in R004.
      f.shell([[-247, 30, 33], [-249, 31, 34], [-254, 31, 34], [-256, 30, 33]],
        [glint, brass, leather], 12)
      f.ball([29, -252, 4], [5, 6, 6], pearl, 7)
    }
  }
}

function belt(f: Forge, p: Palette) {
  f.joint('root', 1, 'spine', ([, y]) => (y - 12) / 135)
  f.shell([[132, 141, 90], [127, 142, 91], [101, 148, 94], [97, 147, 94]],
    [p.dart, leather, p.dart], 16, .86)
  f.panel([[-25, 131, 94], [-25, 99, 97], [25, 99, 97], [25, 131, 94]],
    [0, 115, 99], leather, glint, .24)
  f.sweep([[-22, 115, 99, 2.2], [3, 115, 100, 2.2]], [glint], 5, 1)
  for (const s of [1, -1]) {
    f.joint('root', s, 'spine', ([, y]) => (y - 12) / 135)
    f.surface([[[75, 136, 82], [88, 136, 77]], [[77, 95, 86], [91, 95, 81]]], [p.pressed])
    f.surface([[[68, 125, -83], [56, 125, -87]], [[71, 95, -86], [57, 95, -90]]], [p.pressed])
  }
}

function trouser(f: Forge, p: Palette, side: Side, man: boolean) {
  const s = sign(side)
  const thigh = `thigh${side}` as const, shin = `shin${side}` as const
  const add = man ? 4 : 0
  // The two top panels share a centre seam. Below the fork each follows
  // its own leg without a separate rigid pelvis overlapping the thighs.
  const arc = (t: number, power: number) => Math.sign(t) * Math.pow(Math.abs(t), power)
  const section = (y: number, rx: number, rz: number, z: number, split = 0, x = rx / 2): V[] =>
    Array.from({ length: 17 }, (_, i): V => {
      const a = Math.PI * i / 16
      const b = 2 * a - Math.PI / 2
      return [
        (1 - split) * rx * arc(Math.sin(a), .86) + split * (x + rx * .5 * arc(Math.sin(b), .94)),
        y,
        z + rz * ((1 - split) * arc(Math.cos(a), .86) + split * arc(Math.cos(b), .94)),
      ]
    })
  const w = man ? 12 : 0
  const belt = section(12, 175 + w, 107, -4)
  f.joint('root', s, 'spine', ([, y]) => (y - 12) / 135)
  f.surface([
    section(167, 131 + w, 82, 0), section(137, 138 + w, 86, 0),
    section(109, 142 + w, 89, 0), section(58, 161 + w, 100, -2), belt,
  ], [p.pants], false, 1)
  f.joint('root', s, thigh, ([x, y]) => (12 - y) / 211 * Math.min(1, x / 78 + Math.max(0, -y - 106) / 87))
  f.surface([
    belt, section(-34, 182 + w, 110, -5, .12), section(-79, 186 + w, 111, -4, .41),
    section(-105, 186 + w, 105, -2, 1), section(-180, 174 + 2 * add, 95, 2, 1, 93),
    section(-256, 156 + 2 * add, 86, 3, 1, 96), section(-329, 140 + 2 * add, 78, 3, 1, 99),
  ], [p.pants], false, 1)
  const welt = belt.slice(12, 16)
  f.surface([seam(welt, 1, 2), seam(welt, -4, 3), seam(welt, -11, 4)],
    [p.dart, p.pressed], false, 1)
  const [bx, by, bz] = welt[2]
  f.ball([bx, by - 15, bz - 6], [4, 4, 2], man ? leather : p.dart, 6)
  f.surface([
    [[111 + w, 45, 82], [115 + w, 45, 80]],
    [[159 + w, -17, 61], [162 + w, -15, 59]],
    [[180 + w, -68, 33], [182 + w, -68, 29]],
  ], [p.dart])
  f.surface([
    [[90, -105, 103], [94, -105, 104], [99, -105, 103]],
    [[89, -181, 97], [93, -181, 100], [98, -181, 97]],
    [[96, -325, 81], [99, -325, 83], [103, -325, 81]],
  ], [p.pressed])
  f.joint(thigh, s, shin, ([, y, z]) => (-y - 356 - .28 * z) / 157)
  f.shell([
    [-329, 70 + add, 78, -4, 3], [-391, 66 + add, 70, -2, 0, -3, 4],
    [-413, 67 + add, 70, -1, 1, -7, -6], [-437, 65 + add, 70, 0, 1],
    [-466, 64 + add, 68, 0, 0, 6, 7], [-484, 66 + add, 69, 1, -5, 6, -3],
    [-524, 65 + add, 70, 1, -8], [-554, 64 + add, 70, 1, -9],
  ], [p.pants], 16, .94)
  f.joint(shin, s)
  const h = man ? -370 : -353
  f.shell([
    [-114, 64 + add, 70, 1, -9], [-168, 63 + add, 70, 0, -11], [-261, 58 + add, 65, -1, -6],
    [h + 33, 53 + add, 60, 0, -1, -3, 4], [h + 27, 55 + add, 62, 0, -1],
    [h + 24, 56 + add, 63, 0, -1], [h + 1, 55 + add, 62, 0, -1], [h - 2, 53 + add, 60, 0, -1],
  ], [p.pants, p.pants, p.pants, p.dart, p.pressed, p.pressed, p.dart], 16, .94)
  f.joint(shin, s, `foot${side}`, ([, y]) => (-y - 374) / 80)
  f.shell([[h + 15, 37, 38], [-389, 34, 37], [-423, 34, 36], [-458, 36, 37]],
    [oatmeal, ivory, oatmeal], 12, 1)
}

function sneaker(f: Forge, p: Palette, side: Side) {
  f.joint(`foot${side}`, sign(side))
  // The heel and ball mirror the rig's contact probes. A small toe spring
  // clears the stage through the roll-off as the other foot takes weight.
  const plan = [[-6, 172], [29, 165], [49, 146], [56, 116], [55, 69], [49, 15], [47, -37],
    [34, -64], [0, -72], [-36, -64], [-47, -37], [-46, 15], [-54, 69], [-57, 121], [-48, 151], [-31, 167]]
  const rim = (y: number, k: number, up: number) => plan.map(([x, z]): V =>
    [x * k, y + up * Math.max(0, (z - 128) / 44), z])
  const floor = rim(-80, .94, 12)
  const lip = rim(-42, .96, 10)
  f.surface([
    lip.map(([x, y, z]): V => [x * .75, y + 4, 45 + (z - 45) * .8]),
    lip, rim(-47, 1, 11), rim(-55, 1, 11), rim(-58, 1, 11), rim(-70, 1, 11),
    rim(-76, .99, 11), floor,
  ], [ivory, oatmeal, ivory, p.trim, ivory, rubber, sole], true, 1)
  f.fan(floor, [0, -80, 49], sole, [0, -1, 0])
  f.shell([[35, 41, 48, 0, -5, 19], [25, 47, 55, 0, -6, 18], [6, 48, 68, 0, 1, 13],
    [-19, 50, 101, -1, 33, 8], [-36, 51, 113, -2, 48, 3], [-53, 52, 115, -2, 49]],
  [p.trim, ivory, ivory, oatmeal, ivory], 16, .68)
  f.shell([[18, 24, 25, 0, 40, 12], [4, 29, 34, 0, 47, 17], [-16, 34, 38, -1, 72, 12],
    [-27, 34, 34, -1, 89, 14]], [oatmeal], 10, .6)
  for (let i = 0; i < 4; i++) {
    const y = 8 - 9 * i, z = 54 + 14 * i
    f.sweep([[-30, y - 5, z, 3], [0, y + 4, z + 6, 3], [30, y - 5, z, 3]], [pearl], 5, 1)
  }
  f.surface([
    [[47, 7, 32], [47, 10, 6], [48, 13, -27]],
    [[50, -6, 42], [51, -14, 17], [46, -3, -43]],
    [[51, -29, 71], [52, -32, 29], [48, -26, -20]],
    [[52, -45, 85], [53, -46, 53], [52, -44, 21]],
  ], [oatmeal, p.trim, ivory], false, 1)
  // Match the perimeter of the curved counter instead of placing a flat
  // patch through the heel. The two arcs sit just proud of the canvas.
  const heel = (y: number, w: number, d: number, x: number, z: number): V[] =>
    [5, 6, 7, 8, 9, 10, 11].map(i => {
      const angle = i * Math.PI / 8
      const power = (a: number) => Math.sign(a) * Math.abs(a) ** .68
      return [x + (w + .8) * power(Math.sin(angle)), y, z + (d + 1.2) * power(Math.cos(angle))]
    })
  f.surface([heel(6, 48, 68, 0, 1), heel(-19, 50, 101, -1, 33)], [p.trim], false, 1)
  f.surface([[[8, 20, -65], [-8, 20, -65]], [[8, 4, -70], [-8, 4, -70]],
    [[8, -14, -71], [-8, -14, -71]]], [oatmeal, ivory])
}

/** Both adults keep the canonical nineteen-joint skeleton in the viewer
 * and on export. Face and hand shape keys are added by the cast builder. */
export function body(f: Forge, partner: boolean): void {
  const p = partner ? peacock : rose
  jacket(f, p, partner)
  if (!partner) belt(f, p)
  for (const side of sides) {
    sleeve(f, p, side, partner)
    trouser(f, p, side, partner)
    sneaker(f, p, side)
  }
}

/** Forge creases transverse rows by default. Average adjacent cloth normals
 * at coincident vertices, preserving folded-back edges and flat heel caps.
 * This runs only while building the shared bind-pose geometry. */
export function softenBody(geometry: BufferGeometry, threshold = .62): void {
  const points = geometry.getAttribute('position')
  const normals = geometry.getAttribute('normal')
  const clusters = new Map<string, number[]>()
  const key = (v: number) => Math.round(v * 100_000)
  for (let i = 0; i < points.count; i++) {
    const id = key(points.getX(i)) + ',' + key(points.getY(i)) + ',' + key(points.getZ(i))
    const group = clusters.get(id)
    if (group) group.push(i)
    else clusters.set(id, [i])
  }
  const sum = new Vector3()
  for (const group of clusters.values()) {
    if (group.length < 2) continue
    const source = group.map(i => new Vector3().fromBufferAttribute(normals, i))
    group.forEach((i, k) => {
      sum.set(0, 0, 0)
      for (const n of source) if (n.dot(source[k]) > threshold) sum.add(n)
      if (sum.lengthSq() > 0) {
        sum.normalize()
        normals.setXYZ(i, sum.x, sum.y, sum.z)
      }
    })
  }
  normals.needsUpdate = true
}
