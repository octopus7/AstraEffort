import type { V } from '../types'
import type { Batch, Point } from './forge'

const gold = 0xedb55d, brass = 0xb97431, glint = 0xffe4a0
const ink = 0x1b2442, sea = 0x0b858b, deep = 0x10465b
export const lanternLight = [0xff853a, 0xffbb49, 0xffdd7e, 0xfff9cc]
const [ember, amber, flame, wick] = lanternLight

/** The handle passes through the fist on local Z. The cage hangs along -Y,
 * with the centre of its window 245 mm below the pivot. */
export function lantern(body: Batch, lit: Batch) {
  body.turn([
    [-.1, 0, glint], [-.091, .022, gold], [-.076, .022, brass], [-.066, .016, ink],
    [.066, .016, brass], [.076, .022, gold], [.091, .022, glint], [.1, 0, glint],
  ])
  for (const s of [-1, 1]) {
    const side = (ps: Point[]) => ps.map(([z, y]): Point => [s * z, y])
    body.plate(side([
      [.074, .008], [.098, -.004], [.113, -.046], [.108, -.092],
      [.085, -.151], [.066, -.139], [.091, -.088], [.097, -.047], [.081, -.014],
    ]), -.011, .011, gold, brass)
    body.plate(side([[.086, -.105], [.104, -.121], [.084, -.151], [.064, -.127]]),
      -.017, .017, glint, brass)
    lit.stone([s * .085, -.127], [.012, .016], .017, .024,
      [0xdaffff, 0x7efbff, 0x138daf, 0x1dc9dc])
  }

  // A stepped base, leaded panes and vented pagoda roof. The facets point
  // along the cardinal directions to keep the panes readable head-on.
  type Course = [height: number, radius: number, color: number]
  const courses: Course[] = [
    [-.405, 0, glint], [-.385, .024, gold], [-.378, .024, sea],
    [-.37, .02, brass], [-.356, .056, deep], [-.345, .094, gold],
    [-.335, .104, glint], [-.328, .104, brass], [-.32, .087, ember],
    [-.302, .087, amber], [-.273, .087, flame], [-.216, .087, amber],
    [-.187, .087, ember], [-.17, .087, brass], [-.164, .112, gold],
    [-.154, .112, glint], [-.147, .104, deep], [-.122, .058, sea],
    [-.117, .059, gold], [-.11, .047, ink], [-.095, .047, gold],
    [-.089, .05, glint], [-.078, .025, brass], [-.078, 0, gold],
  ]
  const step = Math.PI / 4
  for (let i = 0; i < 8; i++) {
    const angle = i * step
    const point = ([y, r]: Course, k: number): V =>
      [Math.cos(angle + k * step) * r, y, -Math.sin(angle + k * step) * r]
    for (let j = 1; j < courses.length; j++) {
      const a = courses[j - 1], b = courses[j]
      const batch = lanternLight.includes(a[2]) ? lit : body
      batch.quad(point(a, -.5), point(a, .5), point(b, .5), point(b, -.5), a[2])
    }
    const panel = (u: number, y: number, d = .0815): V =>
      [Math.cos(angle) * d - Math.sin(angle) * u, y, -Math.sin(angle) * d - Math.cos(angle) * u]
    for (const s of [-1, 1]) {
      // A chased brass post at each junction, with narrow triangular spandrels.
      body.quad(panel(s * .027, -.323), panel(s * .035, -.323, .086),
        panel(s * .035, -.167, .086), panel(s * .027, -.167), s > 0 ? gold : brass, s < 0)
      body.tri(panel(s * .027, -.215), panel(s * .027, -.17), panel(0, -.17), deep, s < 0)
      body.tri(panel(0, -.32), panel(s * .027, -.32), panel(s * .027, -.277), brass, s < 0)
    }
    lit.quad(panel(0, -.301), panel(.015, -.252), panel(0, -.195), panel(-.015, -.252), wick)
    body.tri(panel(-.012, -.17, .083), panel(0, -.197, .083), panel(.012, -.17, .083), gold)
    body.quad(panel(-.006, -.11, .044), panel(.006, -.11, .044),
      panel(.006, -.094, .044), panel(-.006, -.094, .044), brass)
  }
}
