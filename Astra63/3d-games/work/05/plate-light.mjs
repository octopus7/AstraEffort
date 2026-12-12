// Read original PNG samples in the footprint of the plate, projected by
// the game's own camera. The statistic describes only these two views.
import {readFileSync,writeFileSync} from 'node:fs'
import {strict as assert} from 'node:assert'
import {PNG} from './node_modules/playwright-core/lib/utilsBundle.js'
import {Prairie} from './src/scene.js'
import {at,height,engineOffset} from './src/line.js'
import * as T from 'three'

const previous=process.argv[2],current=process.argv[3],results={}
const linear=c=>c<=10?c/3294.6:((c/255+.055)/1.055)**2.4
const quantile=(a,q)=>a.sort((x,y)=>x-y)[Math.floor(a.length*q)]
for(const [shot,dx,dy] of [['left',417,-41],['receiver',392,-35]]){
  const entries=results[shot]=[]
  for(const file of [previous,current]){
    const path=file+'-'+shot+'.png'
    const {width:w,height:h,data}=PNG.sync.read(readFileSync(path))
    const camera=new T.PerspectiveCamera(36,w/h,.33,900)
    const view={x:0,y:0,z:0,tilt:0,yaw:0,dist:47,fit:0}
    const world={following:true,camera,view,freight:{s:0,capacity:12},loco:at(engineOffset),
      coupling:1,orbit:.43+dx*.006,dest:{tilt:.51+dy*.004,dist:10.65}}
    Prairie.prototype.cameraTarget.call(world,1)
    const {x,y,z,tilt,yaw,dist}=view,d=dist*Math.cos(tilt)
    camera.position.set(x+Math.sin(yaw)*d,y+dist*Math.sin(tilt),z+Math.cos(yaw)*d)
    camera.position.y=Math.max(camera.position.y,height(camera.position.x,camera.position.z)+2.65)
    camera.lookAt(x,y,z);camera.updateMatrixWorld(true)
    const loco=world.loco,matrix=new T.Matrix4().makeRotationY(loco.yaw).setPosition(loco.x,.045,loco.z)
    const inverse=matrix.clone().invert()
    const center=new T.Vector3(.856,2.333,-.874).applyMatrix4(matrix).project(camera)
    const u=Math.round((1+center.x)*w/2),v=Math.round((1-center.y)*h/2)
    const ray=new T.Raycaster(),q=new T.Vector3(),text=[],enamel=[]
    for(let j=v-32;j<=v+32;j++)for(let i=u-100;i<=u+100;i++){
      ray.setFromCamera(new T.Vector2((i+.5)/w*2-1,1-(j+.5)/h*2),camera)
      ray.ray.applyMatrix4(inverse)
      ray.ray.at((-.874-ray.ray.origin.z)/ray.ray.direction.z,q)
      if(Math.abs(q.x-.856)>.395)continue
      const y=Math.abs(q.y-2.333),o=4*(w*j+i)
      const luminance=.2126*linear(data[o])+.7152*linear(data[o+1])+.0722*linear(data[o+2])
      if(y<=.075)text.push(luminance)
      if(y>.094&&y<.108)enamel.push(luminance)
    }
    const bright=quantile(text,.9),dark=quantile(enamel,.5)
    assert(text.length>1400&&enamel.length>220&&bright>dark)
    entries.push({path,w,h,center:[u,v],textPixels:text.length,fieldPixels:enamel.length,
      letterP90:bright,fieldMedian:dark,ratio:(bright+.05)/(dark+.05)})
  }
}
console.log(results)
if(process.argv[4])writeFileSync(process.argv[4],JSON.stringify(results,null,2),{flag:'wx'})
