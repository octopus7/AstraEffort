import {art} from './plan.js'
import {assemble} from './kit.js'
import {globe} from './globe.js'
import {traveler,startPair} from './figures.js'
import {mosaic,thinker} from './stationArt.js'
import {flowers,horses,shell,stones} from './squareArt.js'
import {unity} from './unity.js'

export const models={globe,traveler,startPair,unity,mosaic,thinker,flowers,horses,shell,stones}
export function sculptures(scene,shade){
 for(const {id,x,z,yaw,w,d,scale=1,name,roof} of art){
  if(roof)continue
  const g=assemble(models[id])
  g.name=name
  g.position.set(x,.04,z);g.rotation.y=yaw;g.scale.setScalar(scale)
  g.userData.range=175
  const side=Math.abs(Math.sin(yaw))>.9
  shade(g,0,0,(side?d:w)*2.3/scale,(side?w:d)*2.6/scale)
  scene.add(g)
 }
}
