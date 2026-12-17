import * as THREE from 'three'
import {Forms,V} from './form.js'
import {buildShell,chimney} from './masonry.js'
import {frame,door,windowFrame} from './joinery.js'
import {profile,roof} from './roof.js'
import {garden} from './garden.js'
import {shadeCorners} from './occlusion.js'
import {paintedSurface} from './paint.js'
import {layOutPigments} from './mapping.js'

export function createCottage({renderer,scene,camera,target,atlas}){
  const g=new Forms()
  buildShell(g,profile)
  frame(g)
  roof(g)
  door(g)
  windowFrame(g)
  chimney(g)
  garden(g)
  const geometry=g.geometry()
  // Keep the high end of the curved ridge inside the orbit framing.
  const pos=geometry.attributes.position
  for(let i=0;i<pos.count;i++){
    const y=pos.getY(i)
    pos.setY(i,y-Math.max(0,y-806)*.187)
  }
  geometry.computeVertexNormals()
  layOutPigments(geometry)
  shadeCorners(geometry)
  const cottage=new THREE.Mesh(geometry,paintedSurface(atlas))
  cottage.scale.setScalar(.01)
  cottage.castShadow=true
  cottage.receiveShadow=true
  scene.add(cottage)
  scene.background=new THREE.Color(0xded2ca)
  const sun=new THREE.DirectionalLight(0xffe7b5,1)
  sun.target.position.set(0,3.7,0)
  sun.position.copy(sun.target.position).addScaledVector(V(.37,.86,.49),19)
  sun.castShadow=true
  Object.assign(sun.shadow.camera,{left:-8.7,right:8.7,bottom:-10,top:9,near:.2,far:35})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.set(2048,2048)
  sun.shadow.bias=-.00028
  sun.shadow.normalBias=.017
  scene.add(sun,sun.target)
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=THREE.PCFSoftShadowMap
  target.set(0,4.02,0)
  camera.position.copy(target).addScaledVector(V(.40,Math.tan(.161),Math.sqrt(.84)),24)
  return {size:12.75}
}
