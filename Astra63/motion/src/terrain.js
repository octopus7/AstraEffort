import { MathUtils as M } from 'three'

export const lots = [-44, -22, 0, 22, 44]
export const spawn = { x: .61, z: 5.95 }
export const laneEnd = 62

// All queries use metres. Drive cuts follow the garage of each mirrored lot.
export function terrain(x, z) {
  const u = Math.abs(x)
  if (u <= 4.9 || Math.abs(z) >= 55) return 0
  const local = (z - Math.round(z / 22) * 22) * Math.sign(x)
  const drive = Math.abs(local - 5.1) < 2.8
  if (u < 5.05) return (u - 4.9) / .15 * (drive ? .012 : .14)
  if (drive) return .012 + .138 * Math.min(1, (u - 5.05) / 1.65)
  if (u >= 6.7 && (u <= 8.4 || Math.abs(local + 2) <= .7)) return .15
  return .14
}

export function constrain(p, obstacles, radius = .31) {
  p.x = M.clamp(p.x, -11.6, 11.6)
  p.z = M.clamp(p.z, -laneEnd, laneEnd)
  for (const o of obstacles) {
    const round = o.r !== undefined
    const dx = p.x - (round ? o.x : M.clamp(p.x, o.minX, o.maxX))
    const dz = p.z - (round ? o.z : M.clamp(p.z, o.minZ, o.maxZ))
    const r = (round ? o.r : 0) + radius
    if (dx*dx + dz*dz >= r*r) continue
    const d = Math.hypot(dx, dz)
    if (d < 1e-7) continue
    p.x += dx * (r/d - 1)
    p.z += dz * (r/d - 1)
  }
  return p
}
