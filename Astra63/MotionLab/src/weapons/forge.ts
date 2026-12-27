import {
  BufferGeometry, Color, DataTexture, Float32BufferAttribute, Mesh,
  MeshStandardMaterial, ShapeUtils, SRGBColorSpace, Vector2,
} from 'three'
import type { V } from '../types'

// Side profiles use [forward Z, height Y], the shield [X, Y] and hammer caps [X, Z].
export type Point = [number, number]
type Plane = 'side' | 'shield' | 'impact'
type Ring = [z: number, radius: number, colorToNext: number]

/** Two tiny, nearest-sampled rows let a single standard glTF material carry
 * different surface finishes and the full range of crystal facet colours. */
export function finishes(gilt: number[], hide: number[], light: number[]) {
  const glow = Array.from(new Set(light))
  // Roughness, metalness, emitted sRGB. The first three are steel, gold, hide.
  const row = [[100, 72, 0], [91, 85, 0], [174, 8, 0], ...glow.map(c => [77, 20, c])]
  // Keep power-of-two texture dimensions for older glTF importers.
  const width = 2 ** Math.ceil(Math.log2(row.length))
  while (row.length < width) row.push(row[0])
  function texture(name: string, bytes: number[]) {
    const t = new DataTexture(new Uint8Array(bytes), row.length, 1)
    t.name = name
    t.needsUpdate = true
    return t
  }
  const pbr = texture('Weapon finishes', row.flatMap(([r, m]) => [255, r, m, 255]))
  const emissiveMap = texture('Crystal facets', row.flatMap(([, , c]) => [c >> 16, c >> 8 & 255, c & 255, 255]))
  emissiveMap.colorSpace = SRGBColorSpace
  const material = new MeshStandardMaterial({
    name: 'Gilt steel and crystal', vertexColors: true, roughness: 1, metalness: 1,
    roughnessMap: pbr, metalnessMap: pbr, emissive: 0xffffff, emissiveMap,
  })
  function u(hex: number, lit: boolean) {
    const index = lit ? glow.indexOf(hex) + 3 : gilt.includes(hex) ? 1 : hide.includes(hex) ? 2 : 0
    if (lit && index < 3) throw new Error('Missing weapon crystal finish')
    return (index + .5) / row.length
  }
  return { material, u }
}

function lift([u, v]: Point, depth: number, plane: Plane): V {
  if (plane === 'impact') return [u, depth, v]
  return plane === 'side' ? [depth, v, u] : [u, v, depth]
}

function same(a: V, b: V) {
  return a[0] === b[0] && a[1] === b[1] && a[2] === b[2]
}

/** Share the corners within each quad. Adjacent faces retain separate
 * vertices so the forged ridges and crystal facets stay sharp. */
export class Batch {
  private positions: number[] = []
  private tints: number[] = []
  private indices: number[] = []

  tri(a: V, b: V, c: V, hex: number, flip = false) {
    // A strip can taper all the way to a point.
    if (same(a, b) || same(a, c) || same(b, c)) return
    const i = this.tints.length
    this.positions.push(...a, ...(flip ? c : b), ...(flip ? b : c))
    this.tints.push(hex, hex, hex)
    this.indices.push(i, i + 1, i + 2)
  }

  quad(a: V, b: V, c: V, d: V, hex: number, flip = false) {
    if (same(a, c)) return
    if (same(a, b) || same(b, c)) return this.tri(c, d, a, hex, flip)
    if (same(c, d) || same(d, a)) return this.tri(a, b, c, hex, flip)
    const i = this.tints.length
    this.positions.push(...a, ...b, ...c, ...d)
    this.tints.push(hex, hex, hex, hex)
    if (flip) this.indices.push(i, i + 2, i + 1, i + 2, i, i + 3)
    else this.indices.push(i, i + 1, i + 2, i + 2, i + 3, i)
  }

  /** Surface of revolution along the grip axis. Each color extends to the
   * next ring. A repeated Z makes a flat shoulder or an end cap. */
  turn(rings: Ring[], segments = 10) {
    for (let j = 0; j < segments; j++) {
      const a = j * Math.PI * 2 / segments
      const b = (j + 1) * Math.PI * 2 / segments
      const at = ([z, r]: Ring, angle: number): V => [r * Math.cos(angle), r * Math.sin(angle), z]
      for (let i = 1; i < rings.length; i++) {
        const lo = rings[i - 1], hi = rings[i]
        this.quad(at(lo, a), at(lo, b), at(hi, b), at(hi, a), lo[2])
      }
    }
  }

  /** Arbitrary concave profile, with optional walls between the two faces.
   * Inlaid motifs can omit hidden walls when embedded in a larger plate. */
  plate(points: Point[], back: number, front: number, face: number, edge?: number, plane: Plane = 'side') {
    const contour = points.map(([x, y]) => new Vector2(x, y))
    if (ShapeUtils.isClockWise(contour)) contour.reverse()
    const a = contour.map(p => lift([p.x, p.y], back, plane))
    const b = contour.map(p => lift([p.x, p.y], front, plane))
    const reverse = plane !== 'shield'
    for (const [i, j, k] of ShapeUtils.triangulateShape(contour, [])) {
      this.tri(b[i], b[j], b[k], face, reverse)
      if (back !== front) this.tri(a[i], a[j], a[k], face, !reverse)
    }
    if (edge !== undefined) {
      for (let i = 0; i < a.length; i++) {
        const j = (i + 1) % a.length
        this.quad(a[i], a[j], b[j], b[i], edge, reverse)
      }
    }
  }

  /** A peaked stone with alternating facets. Side mounts have matching
   * stones on both faces so the ornament reads through a full swing. */
  stone(center: Point, radii: Point, seat: number, peak: number, colors: number[], plane: Plane = 'side') {
    const [x, y] = center, [w, h] = radii
    const corners: Point[] = [[x + w, y], [x, y + h], [x - w, y], [x, y - h]]
    for (const sign of plane === 'shield' ? [1] : [1, -1]) {
      const p = lift(center, peak * sign, plane)
      for (let i = 0; i < 4; i++) {
        this.tri(lift(corners[i], seat * sign, plane),
          lift(corners[(i + 1) % 4], seat * sign, plane), p, colors[i], plane !== 'shield' && sign > 0)
      }
    }
  }

  mesh(name: string, crystals: Batch, paint: ReturnType<typeof finishes>) {
    const geometry = new BufferGeometry()
    const colors: number[] = [], uv: number[] = []
    const color = new Color()
    for (const part of [this, crystals]) {
      const lit = part === crystals
      let previous = -1, u = 0
      for (const hex of part.tints) {
        if (previous !== hex) {
          previous = hex
          u = paint.u(hex, lit)
          color.setHex(hex).multiplyScalar(lit ? .055 : 1)
        }
        colors.push(color.r, color.g, color.b)
        uv.push(u, .5)
      }
    }
    geometry.setIndex(this.indices.concat(crystals.indices.map(i => this.tints.length + i)))
    geometry.setAttribute('position', new Float32BufferAttribute(this.positions.concat(crystals.positions), 3))
    geometry.setAttribute('color', new Float32BufferAttribute(colors, 3))
    geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2))
    geometry.computeVertexNormals()
    geometry.computeBoundingBox()
    geometry.computeBoundingSphere()
    const mesh = new Mesh(geometry, paint.material)
    mesh.name = name
    mesh.matrixAutoUpdate = false
    return mesh
  }
}
