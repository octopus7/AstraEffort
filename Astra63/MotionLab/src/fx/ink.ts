import {
  BufferGeometry, Color, DoubleSide, DynamicDrawUsage, InterleavedBuffer,
  InterleavedBufferAttribute, Mesh, ShaderMaterial, Vector3,
} from 'three'
import { fragmentShader, vertexShader } from './shaders'

/** All of a performer's effects share one material and a single indexed draw.
 * Coverage is a minimum opacity for dark surfaces. Luminous ones also include
 * the opacity required by the gallery's premultiplied canvas. */
const material = new ShaderMaterial({
  name: 'Arcana • luminous ink',
  vertexShader, fragmentShader,
  transparent: true, premultipliedAlpha: true, depthWrite: false,
  side: DoubleSide, toneMapped: false,
})
material.forceSinglePass = true

export const Shape = {
  Solid: 0, Stroke: 1, Glow: 2, Glint: 3, Cross: 4, Smoke: 5,
  Seal: 6, Ring: 7, Trail: 8, Flame: 9, Star: 10, Sun: 11, Wisp: 12, Silk: 13,
  Gate: 14, Eclipse: 15, Planet: 16, Clock: 17,
} as const

const STRIDE = 15
const INITIAL = 96 // quads, capacity doubles only for more demanding cues
export const PEARL = new Color('#fffae8')
export const ICE = new Color('#ebffff')
export const GOLD = new Color('#ffd180')
export const TAU = Math.PI * 2
export const sat = (x: number) => Math.max(0, Math.min(1, x))
export function smooth(a: number, b: number, t: number) {
  const x = sat((t - a) / (b - a))
  return x * x * (3 - 2 * x)
}

/** Stateless random values keep particles identical at a given timeline sample. */
export function noise(seed: number, i: number) {
  let z = Math.imul(seed + i, 0x9e3779b9)
  z = Math.imul(z ^ (z >>> 16), 0x7feb352d)
  z = Math.imul(z ^ (z >>> 15), 0x846ca68b)
  return ((z ^ (z >>> 16)) >>> 0) / 4294967296
}

function geometry(stream: InterleavedBuffer) {
  const g = new BufferGeometry()
  const count = stream.count / 4
  const indices: number[] = []
  for (let i = 0; i < count * 4; i += 4) indices.push(i, i+1, i+2, i, i+2, i+3)
  g.setIndex(indices)
  g.setAttribute('position', new InterleavedBufferAttribute(stream, 3, 0))
  g.setAttribute('uv',       new InterleavedBufferAttribute(stream, 2, 3))
  g.setAttribute('tint',     new InterleavedBufferAttribute(stream, 4, 5))
  g.setAttribute('details',  new InterleavedBufferAttribute(stream, 3, 9))
  g.setAttribute('extra',    new InterleavedBufferAttribute(stream, 3, 12))
  g.setDrawRange(0, 0)
  return g
}

export class Ink {
  private data = new Float32Array(INITIAL * 4 * STRIDE)
  private stream = new InterleavedBuffer(this.data, STRIDE).setUsage(DynamicDrawUsage)
  readonly mesh = new Mesh(geometry(this.stream), material)
  private floats = 0
  private readonly scratch: Vector3[] = []
  readonly curve: Vector3[] = []
  readonly widths: number[] = []
  readonly strengths: number[] = []
  private used = 0

  constructor() {
    this.mesh.name = 'Spellwork'
    this.mesh.frustumCulled = false
    this.mesh.renderOrder = 9
  }

  begin() {
    this.floats = 0
    this.used = 0
  }

  end() {
    this.mesh.visible = this.floats > 0
    if (this.data !== this.stream.array) {
      this.stream = new InterleavedBuffer(this.data, STRIDE).setUsage(DynamicDrawUsage)
      this.mesh.geometry.dispose()
      this.mesh.geometry = geometry(this.stream)
    }
    this.mesh.geometry.setDrawRange(0, this.floats / (STRIDE * 4) * 6)
    if (!this.floats) return
    this.stream.clearUpdateRanges()
    this.stream.addUpdateRange(0, this.floats)
    this.stream.needsUpdate = true
  }

  /** Temporary points have frame lifetime. */
  point(x = 0, y = 0, z = 0): Vector3 {
    const i = this.used++
    return (this.scratch[i] ??= new Vector3()).set(x, y, z)
  }

  offset(p: Vector3, dx: number, dy: number, dz: number) {
    return this.point(p.x + dx, p.y + dy, p.z + dz)
  }

  polar(p: Vector3, angle: number, radius: number, height: number) {
    return this.offset(p, Math.cos(angle) * radius, height, Math.sin(angle) * radius)
  }

  private vertex(p: Vector3, u: number, v: number, c: Color, a: number,
                 shape: number, param: number, cover: number, x = 0, y = 0, z = 0) {
    let n = this.floats
    if (n === this.data.length) {
      const next = new Float32Array(2 * n)
      next.set(this.data)
      this.data = next
    }
    const d = this.data
    d[n++] = p.x; d[n++] = p.y; d[n++] = p.z
    d[n++] = u; d[n++] = v
    d[n++] = c.r; d[n++] = c.g; d[n++] = c.b; d[n++] = a
    d[n++] = shape; d[n++] = param; d[n++] = cover
    d[n++] = x; d[n++] = y; d[n++] = z
    this.floats = n
  }

  sprite(p: Vector3, shape: number, radius: number, c: Color, opacity: number,
         phase = 0, cover = .20, height = radius, angle = 0) {
    if (opacity < .002 || radius < .0001) return
    const co = Math.cos(angle), si = Math.sin(angle)
    const x = co * radius, y = si * radius, a = -si * height, b = co * height
    this.vertex(p, -1,-1, c, opacity, shape, phase, cover, -x-a,-y-b)
    this.vertex(p,  1,-1, c, opacity, shape, phase, cover,  x-a, y-b)
    this.vertex(p,  1, 1, c, opacity, shape, phase, cover,  x+a, y+b)
    this.vertex(p, -1, 1, c, opacity, shape, phase, cover, -x+a,-y+b)
  }

  floor(p: Vector3, shape: number, radius: number, c: Color, opacity: number,
        phase = 0, cover = .22) {
    if (opacity < .002 || radius < .0001) return
    this.vertex(this.offset(p,-radius,0,-radius), -1,-1, c, opacity, shape, phase, cover)
    this.vertex(this.offset(p, radius,0,-radius),  1,-1, c, opacity, shape, phase, cover)
    this.vertex(this.offset(p, radius,0, radius),  1, 1, c, opacity, shape, phase, cover)
    this.vertex(this.offset(p,-radius,0, radius), -1, 1, c, opacity, shape, phase, cover)
  }

  vertical(p: Vector3, shape: number, radius: number, height: number, yaw: number,
           c: Color, opacity: number, phase = 0, cover = .22) {
    if (opacity < .002 || radius < .0001 || height < .0001) return
    const x = radius*Math.cos(yaw), z = -radius*Math.sin(yaw)
    this.vertex(this.offset(p,-x,-height,-z), -1,-1, c, opacity, shape, phase, cover)
    this.vertex(this.offset(p, x,-height, z),  1,-1, c, opacity, shape, phase, cover)
    this.vertex(this.offset(p, x, height, z),  1, 1, c, opacity, shape, phase, cover)
    this.vertex(this.offset(p,-x, height,-z), -1, 1, c, opacity, shape, phase, cover)
  }

  /** Extrusion in view space keeps even an edge-on filament legible. */
  line(a: Vector3, b: Vector3, width: number, c: Color, opacity: number,
       endWidth = width, endOpacity = opacity, cover = .18) {
    if (Math.max(opacity, endOpacity) < .002) return
    const x = b.x - a.x, y = b.y - a.y, z = b.z - a.z
    this.vertex(a,-1,-1, c, opacity,    Shape.Stroke, width,    cover, x,y,z)
    this.vertex(b, 1,-1, c, endOpacity, Shape.Stroke, endWidth, cover, x,y,z)
    this.vertex(b, 1, 1, c, endOpacity, Shape.Stroke, endWidth, cover, x,y,z)
    this.vertex(a,-1, 1, c, opacity,    Shape.Stroke, width,    cover, x,y,z)
  }

  facet(a: Vector3, b: Vector3, c: Vector3, color: Color, tip: Color, opacity: number, thin = false) {
    const shape = thin ? Shape.Silk : Shape.Solid
    this.vertex(a, 0,0, color, opacity, shape, 0, .90)
    this.vertex(b, 1,0, color, opacity, shape, 0, .90)
    this.vertex(c, 1,1, tip,   opacity, shape, 0, .90)
    this.vertex(c, 0,1, tip,   opacity, shape, 0, .90)
  }

  ribbon(base0: Vector3, tip0: Vector3, base1: Vector3, tip1: Vector3,
         u0: number, u1: number, c: Color, opacity: number) {
    this.vertex(base0, u0,0, c, opacity, Shape.Trail, 0, .25)
    this.vertex(base1, u1,0, c, opacity, Shape.Trail, 0, .25)
    this.vertex(tip1,  u1,1, c, opacity, Shape.Trail, 0, .25)
    this.vertex(tip0,  u0,1, c, opacity, Shape.Trail, 0, .25)
  }
}
