import type { Mesh } from 'three'
import { equipBow } from './bow'
import type { Rig } from './rig'
import type { V, Weapon } from './types'
import { Batch, finishes, type Point } from './weapons/forge'
import { lantern, lanternLight } from './weapons/lantern'

type Side = 'L' | 'R'
type Item = Exclude<Weapon, 'none' | 'bow' | 'rifle' | 'pistol' | import('./types').SurvivorGun>
const tip: Record<Item, number> = {
  sword: 1, axe: .91, spear: 1.42, staff: 1.2, daggers: .42, shield: .18,
  greatsword: 1.31, hammer: 1.02, lantern: 0,
}

function held(weapon: Weapon, side: Side): Item | undefined {
  if (weapon === 'none' || weapon === 'bow' || weapon === 'rifle' || weapon === 'pistol' ||
      weapon === 'shotgun' || weapon === 'revolver' || weapon === 'longrifle') return
  if (side === 'R') return weapon === 'shield' ? 'sword' : weapon
  if (weapon === 'daggers' || weapon === 'shield') return weapon
}

/** Distance from this hand to the effect anchor along its local +Z. */
export function reach(weapon: Weapon, side: Side): number {
  const item = held(weapon, side)
  return item ? tip[item] : 0
}

const gold = 0xedb55d, honey = 0xb97431, glint = 0xffe4a0
const steel = 0xe1eeef, shade = 0x88a8c5, silver = 0xf5ffff
const ink = 0x1b2442, blue = 0x344465, teal = 0x0b858b, deep = 0x10465b
const ice = 0x7efbff, pool = 0x1dc9dc
const prism = [0xdaffff, ice, 0x138daf, pool]
const facets = [pool, 0xbaffff, 0x2cedfa, 0x138daa, pool, ice, 0xf3ffff, 0x24cddf]
const paint = finishes([gold, honey, glint], [ink, deep, 0x5b3940, 0xcb4535, 0x853044],
  [...prism, ...facets, ...lanternLight])

function diamond([x, y]: Point, [w, h]: Point): Point[] {
  return [[x - w, y], [x, y + h], [x + w, y], [x, y - h]]
}

function reflect(points: Point[], sign: number): Point[] {
  return points.map(([z, y]) => [z, y * sign])
}

/** Narrow raised gold bands catch the light at miniature gallery sizes. */
function cuff(body: Batch, z: number, r: number, width: number) {
  const a = width / 2
  body.turn([
    [z - a, r * .70, honey], [z - a * .65, r, gold],
    [z + a * .55, r, glint], [z + a, r * .7, honey],
  ])
}

function grip(body: Batch, start: number, end: number, r: number, wraps: number) {
  body.turn([[start, 0, blue], [start, r, ink], [end, r, blue], [end, 0, blue]])
  // A continuous spiral threads under the ferrules at both ends.
  const steps = wraps * 10
  const seam = (i: number, offset: number): V => {
    const theta = i * Math.PI / 5, z = start + .0025 + (end - start - .005) * i / steps
    return [(r + .0007) * Math.cos(theta), (r + .0007) * Math.sin(theta), z + offset]
  }
  for (let i = 0; i < steps; i++) {
    body.quad(seam(i, -.0025), seam(i + 1, -.0025), seam(i + 1, .0025), seam(i, .0025), deep)
  }
  cuff(body, start, r * 1.28, .017)
  cuff(body, end, r * 1.28, .017)
}

function jewel(body: Batch, lit: Batch, center: Point, size: Point, seat: number, peak: number) {
  const [w, h] = size
  body.plate(diamond(center, size), -seat, seat, glint, honey)
  body.plate(diamond(center, [w * .83, h * .83]), -seat - .001, seat + .001, deep)
  lit.stone(center, [w * .65, h * .65], seat + .001, peak, prism)
}

type Section = [z: number, offsetY: number, halfWidth: number, thickness: number]

/** A cut down the middle of the blade separates its luminous core, dark
 * fuller, broad steel flats and honed bevels. Allow a curved centerline. */
function blade(body: Batch, lit: Batch, sections: Section[], broad = false) {
  const bevels: Point[] = broad
    ? [[0, 1], [.18, 1], [.26, .96], [.34, .87], [.74, .53], [1, 0]]
    : [[0, 1], [.09, 1], [.22, .93], [.72, .56], [1, 0]]
  for (const x of [-1, 1]) for (const y of [-1, 1]) {
    const profiles = sections.map(([z, offset, w, d]) => bevels.map(
      ([width, depth]): V => [x * d * depth, offset + y * w * width, z]))
    const flat = y > 0 ? steel : shade
    const colors = broad ? [deep, ice, blue, flat, silver] : [ice, deep, flat, silver]
    for (let i = 1; i < profiles.length; i++) {
      const a = profiles[i - 1], b = profiles[i]
      for (let k = 0; k < colors.length; k++) {
        const batch = colors[k] === ice ? lit : body
        batch.quad(a[k], a[k + 1], b[k + 1], b[k], colors[k], x * y < 0)
      }
    }
  }
}

function shortHilt(body: Batch, lit: Batch, small: boolean) {
  // The compact counterweight clears the vambrace in a reverse dagger grip.
  const z = small ? -.096 : -.15, scale = small ? .72 : 1
  const r = small ? .022 : .032
  grip(body, z + .048 * scale, small ? .069 : .085, small ? .017 : .019, 7)
  body.turn([
    [z, 0, glint], [z + .019 * scale, r, gold], [z + .029 * scale, r, deep],
    [z + .046 * scale, .018, honey], [z + .053 * scale, .018, honey],
  ], 8)
  lit.turn([[z + .02 * scale, r + .0006, ice], [z + .026 * scale, r + .0006, ice]], 8)
}

function sword(body: Batch, lit: Batch) {
  shortHilt(body, lit, false)
  blade(body, lit, [
    [.111, 0, .034, .016], [.188, 0, .064, .021], [.255, 0, .048, .018],
    [.682, 0, .045, .016], [.807, 0, .039, .014], [tip.sword, 0, 0, 0],
  ])
  // Two swept wings with a second, shorter feather beside the ricasso.
  for (const sign of [-1, 1]) {
    const quillon = reflect([
      [.078, 0], [.086, .062], [.105, .116], [.165, .152],
      [.141, .09], [.153, .075], [.195, .091], [.159, .035], [.147, 0],
    ], sign)
    body.plate(quillon, -.025, .025, gold, honey)
    body.plate(reflect([[.095, .04], [.112, .108], [.15, .135], [.126, .084]], sign),
      -.026, .026, glint)
    body.plate(reflect([[.104, .029], [.138, .062], [.176, .078], [.15, .042]], sign),
      -.026, .026, teal)
  }
  jewel(body, lit, [.134, 0], [.065, .054], .032, .044)
}

function dagger(body: Batch, lit: Batch) {
  shortHilt(body, lit, true)
  blade(body, lit, [
    [.086, 0, .026, .015], [.132, -.008, .045, .016],
    [.212, -.015, .037, .014], [.327, -.01, .023, .01], [tip.daggers, 0, 0, 0],
  ])
  body.plate([
    [.066, .007], [.045, .066], [.079, .058], [.126, .016],
    [.139, -.049], [.179, -.077], [.117, -.071], [.079, -.038],
  ], -.02, .02, gold, honey)
  body.plate([[.084, -.028], [.122, -.061], [.159, -.071], [.127, -.05]],
    -.021, .021, glint)
  jewel(body, lit, [.095, 0], [.035, .034], .024, .033)
}

function greatsword(body: Batch, lit: Batch) {
  grip(body, -.269, .098, .021, 13)
  cuff(body, -.085, .025, .012)
  body.turn([
    [-.34, 0, glint], [-.315, .036, gold], [-.292, .036, deep],
    [-.274, .021, honey], [-.264, .021, honey],
  ], 8)
  jewel(body, lit, [-.303, 0], [.027, .039], .037, .046)
  blade(body, lit, [
    [.165, 0, .042, .028], [.268, 0, .084, .032], [.336, 0, .066, .031],
    [.407, 0, .083, .03], [.429, 0, .075, .029], [.881, 0, .07, .023],
    [1.025, 0, .066, .02], [1.158, 0, .045, .015], [tip.greatsword, 0, 0, 0],
  ], true)
  // A broad forked guard curls back toward the second hand. Its long gold
  // tongues frame the narrow waist at the base of the double-fullered blade.
  for (const s of [-1, 1]) {
    body.plate(reflect([
      [.098, 0], [.118, .072], [.148, .129], [.124, .191], [.186, .172],
      [.224, .117], [.214, .092], [.284, .116], [.238, .051], [.195, 0],
    ], s), -.032, .032, gold, honey)
    body.plate(reflect([
      [.126, .049], [.165, .133], [.141, .176], [.179, .158],
      [.208, .114], [.187, .066],
    ], s), -.033, .033, deep)
    body.plate(reflect([[.15, .07], [.174, .127], [.17, .151], [.197, .11]],
      s), -.034, .034, teal)
    body.plate(reflect([[.164, .039], [.213, .086], [.27, .107], [.224, .066]],
      s), -.035, .035, glint)
    body.plate(reflect([
      [.18, .011], [.205, .054], [.269, .069], [.351, .036], [.287, .044], [.229, .021],
    ], s), -.034, .034, gold, honey)
    lit.plate(diamond([.179, s * .115], [.012, .025]), -.035, .035, ice)
  }
  jewel(body, lit, [.179, 0], [.086, .075], .043, .055)
  body.plate(diamond([.314, 0], [.053, .016]), -.033, .033, glint)
  lit.plate(diamond([.315, 0], [.032, .009]), -.034, .034, pool)
}

function spear(body: Batch, lit: Batch) {
  body.turn([
    [-.54, 0, glint], [-.47, .024, gold], [-.451, .024, deep], [-.435, .019, blue],
    [.843, .019, deep], [.92, .032, gold], [.989, .029, gold],
  ])
  grip(body, -.115, .125, .02, 8)
  grip(body, .232, .565, .02, 10)
  for (const z of [-.42, -.17, .18, .625, .845, .914]) cuff(body, z, .025, .018)
  blade(body, lit, [
    [.968, 0, .026, .015], [1.075, 0, .06, .02],
    [1.203, 0, .034, .014], [tip.spear, 0, 0, 0],
  ])
  for (const sign of [-1, 1]) {
    body.plate(reflect([
      [.893, 0], [.971, .076], [1.056, .09], [1.003, .051], [.982, 0],
    ], sign), -.02, .02, gold, honey)
    body.plate(reflect([[.927, .025], [.975, .067], [1.032, .082], [.994, .056]], sign),
      -.021, .021, teal)
  }
  jewel(body, lit, [.973, 0], [.063, .041], .035, .045)
  // A forked, vermilion pennon tied just below the socket.
  body.plate([
    [.887, -.018], [.87, -.065], [.832, -.085], [.759, -.071],
    [.687, -.103], [.72, -.064], [.666, -.061], [.746, -.035], [.824, -.046], [.851, -.018],
  ], -.006, .006, 0xcb4535, 0x853044)
  body.plate([[.867, -.048], [.834, -.073], [.75, -.055], [.826, -.059]],
    -.007, .007, 0xff9051)
  cuff(body, .877, .031, .026)
}

function axe(body: Batch, lit: Batch) {
  body.turn([
    [-.25, 0, glint], [-.216, .033, gold], [-.196, .033, deep],
    [-.18, .021, blue], [.646, .021, deep], [.671, .036, honey],
    [.825, .036, gold], [.844, .03, shade], [tip.axe, 0, steel],
  ])
  grip(body, -.158, .15, .022, 10)
  grip(body, .293, .498, .022, 7)
  for (const z of [.56, .619, .671, .826]) cuff(body, z, z < .65 ? .029 : .043, .027)

  // A swept poll balances the long beard on the -Y side.
  body.plate([
    [.669, .008], [.681, .06], [.727, .109], [.8, .155],
    [.783, .097], [.79, .047], [.828, .012],
  ], -.028, .028, gold, honey)
  body.plate([[.687, .03], [.713, .079], [.784, .137], [.763, .076], [.775, .037]],
    -.029, .029, deep)

  // Each row gives Z, cutting edge Y and the shoulder of the honed bevel.
  const edge: V[] = [
    [.50, -.24, -.24], [.575, -.242, -.213], [.645, -.255, -.207],
    [.73, -.26, -.209], [.819, -.248, -.197], [.877, -.218, -.188],
    [tip.axe, -.19, -.19],
  ]
  const face: Point[] = [
    [.50, -.24], [.59, -.172], [.65, -.112], [.675, -.062],
    [.684, -.008], [.802, .009], [.83, -.04], [.845, -.094],
    [.88, -.15], [tip.axe, -.19],
  ]
  for (let i = edge.length - 2; i > 0; i--) face.push([edge[i][0], edge[i][2]])
  body.plate(face, -.025, .025, shade, steel)
  for (const s of [-1, 1]) for (let i = 1; i < edge.length; i++) {
    const [z0, y0, inner0] = edge[i - 1], [z1, y1, inner1] = edge[i]
    body.quad([0, y0, z0], [s * .025, inner0, z0],
      [s * .025, inner1, z1], [0, y1, z1], silver, s < 0)
  }
  body.plate([
    [.552, -.209], [.646, -.134], [.694, -.042], [.69, -.014],
    [.795, 0], [.83, -.11], [.876, -.179], [.805, -.177],
    [.722, -.192], [.642, -.188],
  ], -.026, .026, gold)
  body.plate([
    [.603, -.188], [.679, -.116], [.711, -.039], [.783, -.024],
    [.823, -.121], [.854, -.167], [.796, -.16], [.721, -.177], [.656, -.174],
  ], -.027, .027, deep)
  body.plate([[.677, -.15], [.741, -.119], [.804, -.145], [.74, -.166]],
    -.028, .028, teal)
  lit.plate([[.682, -.153], [.742, -.133], [.802, -.149], [.741, -.146]],
    -.029, .029, ice)
  jewel(body, lit, [.747, -.026], [.072, .104], .043, .055)
}

function hammer(body: Batch, lit: Batch) {
  body.turn([
    [-.39, 0, shade], [-.371, .039, gold], [-.348, .039, deep],
    [-.32, .023, blue], [.548, .023, deep], [.61, .032, teal],
    [.68, .055, honey], [.71, .055, gold], [.752, .038, blue],
    [.948, .042, honey], [.984, .046, gold], [tip.hammer, 0, gold],
  ])
  grip(body, -.306, .114, .024, 13)
  grip(body, .211, .521, .024, 9)
  for (const z of [-.09, .165, .569, .635]) cuff(body, z, z < .55 ? .029 : .041, .022)
  lit.turn([[-.363, .04, pool], [-.353, .04, pool]])

  // Octagonal sections run outwards along both halves of the transverse
  // head. Each striking face has a raised steel lip around its recessed die.
  const center = .85
  const oct: Point[] = [
    [-.67, 1], [.67, 1], [1, .67], [1, -.67], [.67, -1], [-.67, -1], [-1, -.67], [-1, .67],
  ]
  type Layer = [y: number, radiusX: number, radiusZ: number, color: number]
  const head: Layer[] = [
    [0, .098, .112, blue], [.072, .098, .112, honey], [.082, .108, .119, gold],
    [.094, .108, .119, glint], [.107, .092, .103, ink], [.118, .092, .103, pool],
    [.128, .092, .103, deep], [.141, .092, .103, honey], [.163, .121, .134, gold],
    [.172, .128, .14, honey], [.18, .128, .14, shade], [.19, .132, .14, steel],
    [.212, .132, .14, silver], [.23, .115, .12, shade], [.23, .085, .09, deep],
    [.227, .076, .079, blue], [.227, 0, 0, blue],
  ]
  for (const s of [-1, 1]) {
    const point = ([x, z]: Point, [y, rx, rz]: Layer): V => [x * rx, y * s, center + z * rz]
    for (let k = 1; k < head.length; k++) {
      const a = head[k - 1], b = head[k], batch = a[3] === pool ? lit : body
      for (let i = 0; i < oct.length; i++) {
        const p = oct[i], q = oct[(i + 1) % oct.length]
        batch.quad(point(p, a), point(q, a), point(q, b), point(p, b), a[3], s < 0)
      }
    }
  }
  const die: Point[] = [[0, center + .071], [.023, center + .025], [.067, center],
    [.023, center - .025], [0, center - .071], [-.023, center - .025], [-.067, center], [-.023, center + .025]]
  body.plate(die, -.228, .228, glint, undefined, 'impact')
  lit.plate(diamond([0, center], [.028, .042]), -.229, .229, ice, undefined, 'impact')

  // Eight rays around the socket and a luminous, four-facet central stone.
  const star: Point[] = []
  for (let i = 0; i < 16; i++) {
    const angle = i * Math.PI / 8
    const radius = i % 2 ? .077 : i % 4 ? .111 : .138
    star.push([center + Math.cos(angle) * radius, Math.sin(angle) * radius])
  }
  body.plate(star, -.111, .111, gold, honey)
  const medallion = (r: number): Point[] => oct.map(([x, z]) => [center + z * r, x * r])
  body.plate(medallion(.073), -.115, .115, deep, honey)
  body.plate(medallion(.06), -.119, .119, teal, glint)
  jewel(body, lit, [center, 0], [.059, .076], .121, .132)
}

function staff(body: Batch, lit: Batch) {
  body.turn([
    [-.58, 0, gold], [-.58, .013, honey], [-.544, .028, gold],
    [-.513, .028, deep], [-.493, .019, blue], [.545, .019, deep],
    [.646, .025, teal], [.79, .022, gold], [.868, .043, deep], [.93, .03, deep],
  ])
  grip(body, -.139, .163, .021, 9)
  for (const z of [-.489, -.412, .518, .598, .76, .817]) cuff(body, z, .028, .021)
  lit.turn([[-.536, .0285, pool], [-.522, .0285, pool]])
  lit.turn([[.544, .0203, ice], [.557, .0203, ice]])

  // Two crescent arms leave a window around a suspended, many-faceted shard.
  for (const sign of [-1, 1]) {
    body.plate(reflect([
      [.832, 0], [.906, .078], [.978, .129], [1.059, .145],
      [1.117, .132], [1.176, .069], [1.102, .105], [1.052, .104],
      [.987, .082], [.958, .037], [.956, 0],
    ], sign), -.021, .021, gold, honey)
    body.plate(reflect([
      [.878, .031], [.974, .115], [1.046, .138], [1.106, .127],
      [1.148, .094], [1.097, .116], [1.055, .118], [.975, .085],
    ], sign), -.022, .022, teal)
    body.plate(reflect([[.918, .06], [.934, .117], [.99, .142], [.965, .108]], sign),
      -.013, .013, glint, honey)
    jewel(body, lit, [1.06, sign * .122], [.026, .02], .024, .034)
  }
  jewel(body, lit, [.905, 0], [.062, .053], .045, .058)

  for (let i = 0; i < 8; i++) {
    const corner = (j: number, z: number, r: number): V =>
      [Math.cos(j * Math.PI / 4) * r, Math.sin(j * Math.PI / 4) * r, z]
    const a = corner(i, 1.045, .058), b = corner(i + 1, 1.045, .058)
    const c = corner(i, 1.093, .052), d = corner(i + 1, 1.093, .052)
    lit.tri([0, 0, .98], b, a, facets[(i + 3) % 8])
    lit.quad(a, b, d, c, facets[i])
    lit.tri(c, d, [0, 0, tip.staff], facets[(i + 1) % 8])
  }
  body.turn([
    [1.052, .054, honey], [1.056, .061, gold], [1.064, .061, glint], [1.068, .053, glint],
  ], 8)
}

function shield(body: Batch, lit: Batch) {
  // The handle runs through the closed left fist, with straps on the reverse.
  body.turn([
    [-.073, 0, honey], [-.073, .021, gold], [-.063, .024, deep], [-.055, .018, ink],
    [.047, .018, honey], [.06, .047, gold], [.069, .049, gold],
  ])
  for (const s of [-1, 1]) {
    body.plate([[s * .089, -.164], [s * .125, -.127], [s * .125, .19], [s * .089, .209]],
      .049, .07, 0x5b3940, honey, 'shield')
    for (const y of [-.109, .164]) {
      const x = s * .107
      body.plate([[x - .021, y - .006], [x + .021, y - .006],
        [x + .021, y + .006], [x - .021, y + .006]], .045, .057, honey, gold, 'shield')
      body.plate(diamond([x, y], [.012, .016]), .041, .05, glint, gold, 'shield')
      body.plate(diamond([x, y], [.006, .009]), .039, .042, ink, honey, 'shield')
    }
  }
  body.plate(diamond([0, 0], [.073, .116]), .058, .066, honey, gold, 'shield')
  body.plate(diamond([0, 0], [.061, .1]), .055, .06, deep, gold, 'shield')

  const half: Point[] = [
    [0, .36], [.077, .312], [.19, .282], [.252, .252], [.27, .147],
    [.25, .022], [.211, -.105], [.143, -.211], [0, -.36],
  ]
  const outline = half.concat(half.slice(1, -1).reverse().map(([x, y]): Point => [-x, y])).reverse()
  const scaled = (s: number): Point[] => outline.map(([x, y]) => [x * s, y * s])
  body.plate(scaled(.855), .063, .106, ink, deep, 'shield')
  // Continuous wrapped rim with a recessed dark line just inside the gilding.
  const rim: V[] = [
    [.855, .063, honey], [.878, .063, gold], [.897, .064, deep],
    [.971, .069, honey], [1, .072, honey], [1, .095, gold],
    [.97, .108, glint], [.913, .108, honey], [.899, .102, ink],
    [.868, .103, gold], [.855, .106, gold],
  ]
  const at = ([x, y]: Point, [s, z]: V): V => [x * s, y * s, z]
  for (let k = 1; k < rim.length; k++) {
    const a = rim[k - 1], b = rim[k]
    for (let i = 0; i < outline.length; i++) {
      const p = outline[i], q = outline[(i + 1) % outline.length]
      body.quad(at(p, a), at(q, a), at(q, b), at(p, b), a[2])
    }
  }

  // Paired feather motifs form a rising sun around the raised crystal boss.
  const enamel = (p: Point[], z: number, color: number) => body.plate(p, z, z, color, undefined, 'shield')
  for (const s of [-1, 1]) {
    const wing = (ps: Point[]) => ps.map(([x, y]): Point => [s * x, y])
    enamel(wing([[.008, .257], [.177, .21], [.22, .106], [.177, -.052],
      [.018, -.233], [.048, -.034]]), .107, deep)
    enamel(wing([[.017, .188], [.202, .199], [.145, .118], [.083, .095],
      [.052, .021]]), .109, gold)
    enamel(wing([[.05, .164], [.184, .19], [.141, .143], [.072, .118]]), .11, glint)
    enamel(wing([[.056, .036], [.195, .121], [.151, .047], [.064, -.024]]), .109, steel)
    enamel(wing([[.04, -.094], [.179, .004], [.128, -.076], [.043, -.161]]), .109, teal)
    enamel(wing([[.004, -.196], [.148, -.08], [.083, -.182], [0, -.269]]), .109, gold)
    for (const [x, y] of [half[3], half[5], half[7]]) {
      body.stone([s * x * .941, y * .941], [.009, .009], .108, .116, [glint, gold, honey, gold], 'shield')
    }
  }
  enamel(diamond([0, .136], [.044, .152]), .111, glint)
  enamel(diamond([0, .166], [.019, .086]), .112, teal)
  body.plate(diamond([0, 0], [.102, .169]), .106, .12, gold, honey, 'shield')
  body.plate(diamond([0, 0], [.081, .14]), .119, .126, deep, glint, 'shield')
  lit.stone([0, 0], [.062, .112], .126, tip.shield, prism, 'shield')
}

const makers = { sword, axe, staff, spear, daggers: dagger, shield, greatsword, hammer, lantern }
const templates = new Map<Item, Mesh>()

/** Only the transforms are cloned per hand. Geometry and materials live once
 * across the entire gallery, at one opaque draw per equipped item. */
function instance(item: Item) {
  let model = templates.get(item)
  if (!model) {
    const body = new Batch(), lit = new Batch()
    makers[item](body, lit)
    model = body.mesh(item, lit, paint)
    templates.set(item, model)
  }
  return model.clone()
}

export function equip(rig: Rig, weapon: Weapon): void {
  if (weapon === 'bow') return equipBow(rig)
  for (const side of ['L', 'R'] as const) {
    const item = held(weapon, side)
    if (item) rig.bones[side === 'L' ? 'gripL' : 'gripR'].add(instance(item))
  }
}
