// Ray-test real Viridia vegetation at the two movement extremes, toward
// the helmet, chest and a nearby target in each of three approach lanes.
import {Scene,PerspectiveCamera,Raycaster,Vector3,MeshBasicMaterial} from 'three'
import {rainforest} from './src/rainforest.js'
import {frameCamera} from './src/camera.js'
import {Run} from './src/combat.js'
import {writeFileSync} from 'node:fs'
const scene=new Scene()
scene.userData.palette=[new MeshBasicMaterial(),new MeshBasicMaterial()]
rainforest(scene)
scene.updateMatrixWorld(true)
const ray=new Raycaster(),results=[]
for(const [width,height] of [[1280,720],[390,844],[844,390]]){
  for(const x of [-7.6,7.6]){
    const camera=new PerspectiveCamera(width<height?70:55,width/height,.1,220)
    const row={width,height,x,rays:0,blocked:0,points:[]}
    const run=new Run(2)
    for(let z=-6;z<6;z+=1.4)for(const range of [3.1,8.7]){
      Object.assign(run.player,{x,z})
      run.enemies=[{x,z:z-range,size:1}]
      frameCamera(camera,run,4)
      for(const [dx,y,d] of [[0,2.2,0],[0,1.12,0],[-2.2,1,range],[0,1,range],[2.2,1,range]]){
        const focus=new Vector3(x+dx,y,z-d)
        const dir=focus.clone().sub(camera.position)
        ray.far=dir.length()-.01
        ray.set(camera.position,dir.normalize())
        const hits=ray.intersectObject(scene,true)
        row.rays++
        if(hits.length){
          row.blocked++
          row.points.push(hits[0].point.toArray().map(f=>+f.toFixed(2)))
        }
      }
    }
    results.push(row)
  }
}
console.table(results.map(({points,...rest})=>rest))
writeFileSync(process.argv[2],JSON.stringify(results,null,2)+'\n')
