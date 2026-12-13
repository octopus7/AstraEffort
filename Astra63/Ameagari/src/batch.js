import * as THREE from 'three'
import { clearCaches, rand } from './core.js'

// Bake the thousands of small static primitives into indexed draws by material.
// Retain metre-scale texture coordinates and the original per-leaf colours.
export function batch(root,scene) {
  root.updateMatrixWorld(true)
  const draws = new Map()
  const random = rand(781)
  root.traverse(m => {
    if (!m.isMesh) return
    const key = m.material.uuid
    if (!draws.has(key)) draws.set(key,[])
    draws.get(key).push(m)
  })
  const norm = new THREE.Matrix3(), tmp = new THREE.Vector3()
  for (const meshes of draws.values()) {
    const mat = meshes[0].material
    let count = 0, length = 0
    for (const m of meshes) {
      const geo = m.geometry
      count += geo.attributes.position.count
      length += geo.index ? geo.index.count : geo.attributes.position.count
    }
    const pos = new Float32Array(count*3), normals = new Float32Array(count*3)
    const uv = new Float32Array(count*2)
    const col = mat.vertexColors ? new Float32Array(count*3).fill(1) : null
    const indices = count > 65535 ? new Uint32Array(length) : new Uint16Array(length)
    let base = 0, k = 0
    for (const m of meshes) {
      const geo = m.geometry, a = geo.attributes
      norm.getNormalMatrix(m.matrixWorld)
      const shift = mat.map?.wrapS === THREE.RepeatWrapping && geo.type==='BoxGeometry'
      const du = shift ? random()*3 : 0, dv = shift ? random()*3 : 0
      const n = a.position.count
      for(let i=0; i<n; i++) {
        const j = i+base
        tmp.fromBufferAttribute(a.position,i).applyMatrix4(m.matrixWorld).toArray(pos,j*3)
        if(a.normal) tmp.fromBufferAttribute(a.normal,i).applyNormalMatrix(norm).toArray(normals,j*3)
        if(a.uv) {
          uv[j*2] = a.uv.getX(i)+du
          uv[j*2+1] = a.uv.getY(i)+dv
        }
        if(col && a.color) tmp.fromBufferAttribute(a.color,i).toArray(col,j*3)
      }
      const ix = geo.index?.array
      if(ix) for(let i=0;i<ix.length;i++) indices[k++]=ix[i]+base
      else for(let i=0;i<n;i++) indices[k++]=i+base
      base += n
    }
    const geo = new THREE.BufferGeometry()
    geo.setIndex(new THREE.BufferAttribute(indices,1))
    geo.setAttribute('position',new THREE.BufferAttribute(pos,3))
    geo.setAttribute('normal',new THREE.BufferAttribute(normals,3))
    geo.setAttribute('uv',new THREE.BufferAttribute(uv,2))
    if(col) geo.setAttribute('color',new THREE.BufferAttribute(col,3))
    const m = new THREE.Mesh(geo,mat)
    m.matrixAutoUpdate = false
    m.renderOrder = meshes[0].renderOrder
    scene.add(m)
  }
  root.clear()
  clearCaches()
}
