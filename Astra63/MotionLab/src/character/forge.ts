import {
  BufferGeometry, Color, DataTexture, Float32BufferAttribute, MeshStandardMaterial,
  SRGBColorSpace, Uint16BufferAttribute, Vector3,
} from 'three'
import { joints, type Joint, type V } from '../types'
import { createRig } from '../rig'

// The two one-row textures encode surface response, leaving the actual design
// in the vertex colours. Standard glTF materials preserve all finishes on export.
const finishes = [
  // roughness, metalness
  [224,   0], // twill
  [113,  36], // enamelled steel
  [ 94,  65], // chased gold
  [ 73,  26], // faceted stone
  [ 89,   8], // light
  [183,   8], // hide
  [145,  49], // blued steel
  [100,  29], // smoked glass
]

function paletteTexture(data: number[], label: string) {
  const texture = new DataTexture(new Uint8Array(data), finishes.length, 1)
  texture.name = label
  texture.needsUpdate = true
  return texture
}

const pbr = paletteTexture(finishes.flatMap(([r, m]) => [255, r, m, 255]), 'Warden finishes')

export function makeMaterial(crystal = 0x09747b, visor = 0x43faff) {
  const light = paletteTexture(finishes.flatMap((_, i) => {
    const c = i === 3 ? crystal : i === 4 ? visor : 0
    return [c >> 16, c >> 8 & 255, c & 255, 255]
  }), 'Warden light')
  light.colorSpace = SRGBColorSpace
  return new MeshStandardMaterial({
    name: 'Warden • gilt, enamel and twill',
    vertexColors: true, metalness: 1, roughness: 1, metalnessMap: pbr, roughnessMap: pbr,
    emissive: 0xffffff, emissiveMap: light,
  })
}

let nextDye = 0
function dye(hex: number, finish: number) {
  return { id: nextDye++, color: new Color(hex), u: (finish + .5) / finishes.length }
}
type Dye = ReturnType<typeof dye>

export const ink = dye(0x17203c, 0), blue = dye(0x334369, 0), fold = dye(0x242e52, 0)
export const sea = dye(0x098c90, 0), tide = dye(0x14b6ad, 0), deep = dye(0x075260, 0)
export const ivory = dye(0xe8efed, 1), silver = dye(0xb3c6d2, 1), sky = dye(0x819eb2, 1)
export const gold = dye(0xeead50, 2), glint = dye(0xffdc85, 2), brass = dye(0xa66432, 2)
export const jade = dye(0x0dbfc3, 3), spark = dye(0xa6ffff, 4)
export const hide = dye(0x493039, 5), russet = dye(0x98513a, 5), glove = dye(0x282336, 5)
export const iron = dye(0x334260, 6), edge = dye(0x516985, 6), dark = dye(0x172139, 6)
export const glass = dye(0x081631, 7)

const vector = (v: V) => new Vector3(...v)
const normal = (a: V, b: V, c: V) => vector(b).sub(vector(a)).cross(vector(c).sub(vector(a))).normalize()
const curve = (x: number, power: number) => Math.sign(x) * Math.pow(Math.abs(x), power)
const toward = (a: V, b: V, f: number): V => [
  a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f,
]

// Millimetres in joint space, top to bottom. Positive frontDrop points the
// lower edge of a band into a chevron. OuterDrop is measured on the mirrored side.
type Ring = [y: number, width: number, depth: number, x?: number, z?: number,
  frontDrop?: number, outerDrop?: number, shade?: number]
type Blend = (p: V) => number

/** Small bespoke armour lofting toolkit. All parts feed a single indexed skin. */
export class Forge {
  private rest = createRig()
  readonly inverse = joints.map(j => this.rest.bones[j].matrixWorld.clone().invert())
  private origin = new Vector3()
  private primary = 0
  private secondary = 0
  private blend?: Blend
  private mirror = 1
  private points: number[] = []
  private normals: number[] = []
  private colors: number[] = []
  private dyeIds: number[] = []
  private uv: number[] = []
  private bones: number[] = []
  private weights: number[] = []
  private indices: number[] = []

  joint(name: Joint, sign = 1, secondary?: Joint, blend?: Blend) {
    this.primary = joints.indexOf(name)
    this.secondary = secondary ? joints.indexOf(secondary) : 0
    this.blend = blend
    this.mirror = sign
    this.origin.setFromMatrixPosition(this.rest.bones[name].matrixWorld)
  }

  private vertex(p: V, n: Vector3, dye: Dye, shade = 1) {
    const index = this.points.length / 3
    const { x, y, z } = this.origin
    this.points.push(x + this.mirror * p[0] / 1000, y + p[1] / 1000, z + p[2] / 1000)
    this.normals.push(this.mirror * n.x, n.y, n.z)
    const { r, g, b } = dye.color
    this.colors.push(r * shade, g * shade, b * shade)
    this.dyeIds.push(dye.id)
    this.uv.push(dye.u, .5)
    const w = this.blend ? Math.min(1, Math.max(0, this.blend(p))) : 0
    this.bones.push(w < 1 ? this.primary : 0, w > 0 ? this.secondary : 0, 0, 0)
    this.weights.push(1 - w, w, 0, 0)
    return index
  }

  private tri(a: number, b: number, c: number) {
    if (this.mirror > 0) this.indices.push(a, b, c)
    else this.indices.push(a, c, b)
  }

  /** A row can be open, e.g. a ridged breastplate, or a closed cross-section. */
  surface(rows: V[][], dyes: Dye[], closed = false, smooth = 0, shades: number[] = []) {
    for (let y = 1; y < rows.length; y++) {
      const top = rows[y - 1], bottom = rows[y], count = top.length
      const dye = dyes[Math.min(y - 1, dyes.length - 1)]
      const normals = top.map((p, i) => {
        const j = (i + 1) % count
        const n = normal(p, bottom[i], bottom[j]).add(normal(p, bottom[j], top[j]))
        return n.normalize()
      })
      const first = closed ? 0 : 1, last = closed ? count : count - 1
      const u = shades[y - 1] ?? 1, v = shades[y] ?? 1
      if (closed && smooth === 1) {
        // Reuse the shared rim normals of rounded pieces. The axial creases
        // between adjoining plates remain sharp.
        const firstIndex = this.points.length / 3
        for (let i = 0; i < count; i++) {
          const n = normals[i].clone().add(normals[(i + count - 1) % count]).normalize()
          this.vertex(top[i], n, dye, u)
          this.vertex(bottom[i], n, dye, v)
          const a = firstIndex + 2 * i, d = firstIndex + 2 * ((i + 1) % count)
          this.tri(a, a + 1, d + 1)
          this.tri(d + 1, d, a)
        }
        continue
      }
      for (let i = 0; i < last; i++) {
        const j = (i + 1) % count
        const l = normals[i].clone(), r = normals[i].clone()
        if (i >= first) l.lerp(normals[(i + count - 1) % count], smooth * .5).normalize()
        if (closed || j < last) r.lerp(normals[j], smooth * .5).normalize()
        const a = this.vertex(top[i], l, dye, u), b = this.vertex(bottom[i], l, dye, v)
        const c = this.vertex(bottom[j], r, dye, v), d = this.vertex(top[j], r, dye, u)
        this.tri(a, b, c)
        this.tri(c, d, a)
      }
    }
  }

  /** Capped superellipse loft, with crease control around the circumference. */
  shell(rings: Ring[], dyes: Dye[], sides = 12, power = .88, smooth = 1) {
    const rows = rings.map(([y, w, d, x = 0, z = 0, front = 0, outer = 0]) =>
      Array.from({ length: sides }, (_, i): V => {
        const angle = i * Math.PI * 2 / sides
        const a = curve(Math.sin(angle), power), b = curve(Math.cos(angle), power)
        return [x + w * a, y - front * Math.max(0, b) ** 3 - outer * a, z + d * b]
      }),
    )
    this.surface(rows, dyes, true, smooth, rings.map(r => r[7] ?? 1))
    const cap = (i: number, dye: Dye, sign: number) => {
      const [y, , , x = 0, z = 0, drop] = rings[i]
      const shade = sign > 0 ? 1 : .64
      if (drop) this.fan(rows[i], [x, y, z], dye, [0, sign, 0], shade)
      else this.flatCap(rows[i], [x, y, z], dye, [0, sign, 0], shade)
    }
    cap(0, dyes[0], 1)
    cap(rows.length - 1, dyes[dyes.length - 1], -1)
  }

  // A planar cap has a single normal. Index its rim once and reuse the centre.
  private flatCap(outline: V[], focus: V, dye: Dye, facing: V, shade = 1) {
    const n = normal(focus, outline[0], outline[1])
    const reverse = n.dot(vector(facing)) < 0
    if (reverse) n.negate()
    const c = this.vertex(focus, n, dye, shade)
    const ids = outline.map(p => this.vertex(p, n, dye, shade))
    for (let i = 0; i < ids.length; i++) {
      const a = ids[i], b = ids[(i + 1) % ids.length]
      this.tri(c, reverse ? b : a, reverse ? a : b)
    }
  }

  ball([x, y, z]: V, [w, h, d]: V, dye: Dye, sides = 10) {
    this.shell([
      [y + h, w * .27, d * .27, x, z], [y + h * .62, w * .8, d * .8, x, z],
      [y, w, d, x, z], [y - h * .7, w * .74, d * .74, x, z],
      [y - h, w * .24, d * .24, x, z],
    ], [dye], sides, 1, 1)
  }

  /** Transport elliptical cross-sections around a curved horn or feather.
   * The first and last stations close with small planar caps. */
  sweep(path: [number, number, number, number, number?][], dyes: Dye[], sides = 8, smooth = .5) {
    const centers = path.map(([x, y, z]) => new Vector3(x, y, z))
    const last = path.length - 1
    const tangents = centers.map((_, i) =>
      centers[Math.max(i - 1, 0)].clone().sub(centers[Math.min(i + 1, last)]).normalize())
    const axis = Math.abs(tangents[0].z) < .96 ? new Vector3(0, 0, 1) : new Vector3(0, 1, 0)
    const rows = centers.map((center, i) => {
      const right = tangents[i].clone().cross(axis).normalize()
      axis.crossVectors(right, tangents[i]).normalize()
      const w = path[i][3], d = path[i][4] ?? w
      return Array.from({ length: sides }, (_, j) => {
        const a = j * Math.PI * 2 / sides
        return center.clone().addScaledVector(right, w * Math.sin(a)).addScaledVector(axis, d * Math.cos(a)).toArray() as V
      })
    })
    this.surface(rows, dyes, true, smooth)
    this.flatCap(rows[0], centers[0].toArray(), dyes[0], tangents[0].toArray())
    this.flatCap(rows[last], centers[last].toArray(), dyes[dyes.length - 1], tangents[last].negate().toArray())
  }

  /** Triangular facets on an arbitrarily oriented shield, jewel or ornament. */
  fan(outline: V[], focus: V, dye: Dye, facing: V = [0, 0, 1], shade = 1) {
    const look = vector(facing)
    for (let i = 0; i < outline.length; i++) {
      let a = outline[i], b = outline[(i + 1) % outline.length]
      const n = normal(focus, a, b)
      if (n.dot(look) < 0) {
        n.negate()
        const t = a
        a = b
        b = t
      }
      this.tri(this.vertex(focus, n, dye, shade), this.vertex(a, n, dye, shade), this.vertex(b, n, dye, shade))
    }
  }

  /** A turned metal lip surrounding a slightly raised panel. */
  panel(outline: V[], focus: V, face: Dye, rim: Dye, inset = .14, facing: V = [0, 0, 1]) {
    const look = vector(facing)
    const ring = normal(focus, outline[0], outline[1]).dot(look) < 0 ? outline.slice().reverse() : outline
    const inside = ring.map(p => toward(p, focus, inset))
    this.surface([inside, ring], [rim], true, 0)
    this.fan(inside, focus, face, facing)
  }

  /** Repeated four-point sunstone motif, in a frame aligned to the chosen axis. */
  gem([x, y, z]: V, w: number, h: number, side = false, glow = true, slope = 0) {
    const axis: V = side ? [1, 0, 0] : [0, 0, 1]
    const point = (u: number, v: number, t: number): V =>
      side ? [x + t, y + v, z - u] : [x + u, y + v, z + t - v * slope]
    const diamond = (scale: number, depth: number) => [
      point(0, h * scale, depth), point(-w * scale, 0, depth),
      point(0, -h * scale, depth), point(w * scale, 0, depth),
    ]
    this.surface([diamond(.62, 4), diamond(.68, 2), diamond(.91, 2), diamond(1, -3)],
      [gold, glint, brass], true)
    if (slope) {
      this.surface([diamond(1, -3), diamond(.74, -22)], [brass], true)
      this.fan(diamond(.74, -22), point(0, 0, -26), dark, [0, 0, -1])
    } else {
      this.fan(diamond(1, -3), point(0, 0, -12), brass, side ? [-1, 0, 0] : [0, 0, -1])
    }
    this.fan(diamond(.62, 4), point(0, 0, 4 + w * .29), jade, axis)
    if (glow) this.fan(diamond(.32, 4 + w * .19), point(0, 0, 5 + w * .31), spark, axis)
  }

  build() {
    const mesh = new BufferGeometry()
    mesh.name = 'Dawn Warden • articulated armour'
    mesh.setAttribute('position', new Float32BufferAttribute(this.points, 3))
    mesh.setAttribute('normal', new Float32BufferAttribute(this.normals, 3))
    mesh.setAttribute('color', new Float32BufferAttribute(this.colors, 3))
    mesh.setAttribute('uv', new Float32BufferAttribute(this.uv, 2))
    mesh.setAttribute('skinIndex', new Uint16BufferAttribute(this.bones, 4))
    mesh.setAttribute('skinWeight', new Float32BufferAttribute(this.weights, 4))
    mesh.setIndex(this.indices)
    mesh.computeBoundingBox()
    mesh.computeBoundingSphere()
    return mesh
  }

  dyes() { return Uint8Array.from(this.dyeIds) }
}
