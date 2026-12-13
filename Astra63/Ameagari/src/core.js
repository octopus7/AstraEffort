import * as THREE from 'three'
import { surface } from './surfaces.js'

// Meters, +Y up. Station s increases down the lane, toward -Z.
export function rand(seed) {
  let n = seed | 0
  return () => {
    n = (n + 0x6D2B79F5) | 0
    let m = Math.imul(n ^ n >>> 15, 1 | n)
    m ^= m + Math.imul(m ^ m >>> 7, 61 | m)
    return ((m ^ m >>> 14) >>> 0) / 4294967296
  }
}
export const roadX = s => .0054 * (Math.max(s - 12, 0) ** 2) - .005 * (Math.min(s + 6, 0) ** 2)
export const roadYaw = s => -Math.atan(.0108 * Math.max(s - 12, 0) - .010 * Math.min(s + 6, 0))
export const lots = []
for (const side of [-1,1]) {
  const r = rand(345+side)
  let begin = side < 0 ? -25.7 : -24.2
  for(let index = 0; index < 10; index++) {
    const length = 8.4 + r()*1.4
    const s = begin + length/2
    const width = length * (1/Math.cos(roadYaw(s)) - Math.sign(s)*side*.025) - .06
    const gate = (index===3 ? side : r()>.5 ? 1 : -1) * (1.45 + r()*1.15)
    lots.push({side,s,width,index,gate,depth:1.8+.85*r()})
    begin += length
  }
}
export function lotGroup(scene,lot) {
  const g = new THREE.Group()
  const a = roadYaw(lot.s)
  g.rotation.y = a - Math.PI*.5*lot.side
  g.position.set(roadX(lot.s)+2.65*lot.side*Math.cos(a),0,-lot.s-2.65*lot.side*Math.sin(a))
  scene.add(g)
  return g
}

const palette = new Map()
export function mat(type,color,roughness=.8,metalness=0) {
  const id=[type,color,roughness,metalness].join('/')
  if (!palette.has(id)) {
    const material = new THREE.MeshStandardMaterial({color, roughness, metalness,...surface(type)})
    material.name = id
    palette.set(id,material)
  }
  return palette.get(id)
}
export function lit(color,intensity=1) {
  const id = 'lit/'+color+'/'+intensity
  if (!palette.has(id)) palette.set(id,new THREE.MeshBasicMaterial({color:new THREE.Color(color).multiplyScalar(intensity)}))
  return palette.get(id)
}
export const sources = []
export function emit(group,p,color,intensity,radius,kind) {
  const pos = group.localToWorld(new THREE.Vector3(...p))
  sources.push({pos,color:new THREE.Color(color),intensity,radius,kind})
}

const boxes = new Map(), cylinders = new Map()
function mesh(g,m,geo,x,y,z,rx,ry,rz) {
  const obj = new THREE.Mesh(geo,m)
  obj.position.set(x,y,z)
  if (rx||ry||rz) obj.rotation.set(rx,ry,rz)
  g.add(obj)
  return obj
}
export function box(g,m,x,y,z,w,h,d,rx=0,ry=0,rz=0) {
  const key = w+' '+h+' '+d
  let geo = boxes.get(key)
  if(!geo) {
    geo = new THREE.BoxGeometry(w,h,d)
    const u = geo.attributes.uv
    for(let i=0;i<24;i++) {
      const alongX = i >= 8, top = i >= 8 && i < 16
      u.setXY(i,u.getX(i)*(alongX ? w : d),u.getY(i)*(top ? d : h))
    }
    boxes.set(key,geo)
  }
  return mesh(g,m,geo,x,y,z,rx,ry,rz)
}
export function cyl(g,m,x,y,z,rt,rb,h,n=12,rx=0,ry=0,rz=0) {
  const key = rt+' '+rb+' '+h+' '+n
  let geo = cylinders.get(key)
  if(!geo) {
    geo = new THREE.CylinderGeometry(rt,rb,h,n)
    const u = geo.attributes.uv
    for(let i=0;i<u.count;i++) {
      const cap = i>=2*(n+1)
      u.setXY(i,u.getX(i)*(rt+rb)*(cap ? 1 : Math.PI),u.getY(i)*(cap ? rt+rb : h))
    }
    cylinders.set(key,geo)
  }
  return mesh(g,m,geo,x,y,z,rx,ry,rz)
}
const up = new THREE.Vector3(0,1,0)
export function rod(g,m,a,b,r,n=8) {
  const d = new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2])
  const o = cyl(g,m,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,r,d.length(),n)
  o.quaternion.setFromUnitVectors(up,d.normalize())
  return o
}
export function clearCaches() {
  boxes.clear()
  cylinders.clear()
  palette.clear()
}
