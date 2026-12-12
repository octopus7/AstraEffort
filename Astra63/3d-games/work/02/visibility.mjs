// Test obstruction by the marine mesh only. Record a ray to the nearest
// ground enemy's aim point on every fourth 60 Hz tick within six metres.
import * as T from 'three'
import {Run} from './src/combat.js'
import {marine} from './src/actors.js'
import {frameCamera,poseMarine} from './src/camera.js'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const scene=new T.Scene()
scene.userData.palette=[new T.MeshBasicMaterial(),new T.MeshBasicMaterial()]
const hero=marine(scene)
function baseline(camera,run){
  const p=run.player,portrait=camera.aspect<1
  camera.position.set(p.x+(portrait?.92:1.43),portrait?4.3:3.23,p.z+(portrait?6.5:4.64))
  camera.lookAt(p.x*.83,portrait?.17:.52,p.z-11.3)
  camera.updateMatrixWorld()
}
function sample(w,h,frame,move) {
  const camera=new T.PerspectiveCamera(w<h?70:55,w/h,.1,220),ray=new T.Raycaster()
  const run=new Run(0),p=run.player
  run.fovSlope=camera.aspect*Math.tan(camera.fov*Math.PI/360)
  let visible=0,hidden=0,outside=0
  for(let i=0;i<450;i++){
    run.tick(1/60,{x:move&&i>195?(i<290?1:-1):0,z:0})
    frame(camera,run,1/60)
    if(i%4)continue
    const distance=e=>Math.hypot(e.x-p.x,e.z-p.z)
    const e=run.enemies.filter(e=>!e.air).sort((a,b)=>distance(a)-distance(b))[0]
    if(!e||distance(e)>6)continue
    const center=new T.Vector3(e.x,e.y,e.z)
    const ndc=center.clone().project(camera)
    if(Math.abs(ndc.x)>1||Math.abs(ndc.y)>1){outside++;continue}
    poseMarine(hero,run,center,4/60)
    ray.setFromCamera(ndc,camera)
    ray.far=center.distanceTo(camera.position)
    if(ray.intersectObject(hero.root,true).length)hidden++
    else visible++
  }
  return {visible,hidden,outside}
}
const all=[]
for(const [w,h] of [[1280,720],[960,720],[390,844],[844,390]])for(const moving of [false,true]){
  const before=sample(w,h,baseline,moving),after=sample(w,h,frameCamera,moving)
  const tests=before.visible+before.hidden+before.outside
  all.push({size:w+'x'+h,moving,tests,before:before.hidden,after:after.hidden,offBefore:before.outside,offAfter:after.outside})
}
console.table(all)
if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify(all,null,2)+'\n')
assert(all.every(row=>row.after<row.before&&row.offAfter===0))
