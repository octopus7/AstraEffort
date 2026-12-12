import * as T from 'three'
import assert from 'node:assert/strict'
import {makeTrain} from './src/train.js'
import {zone,rollingStock} from './src/patina.js'
import {Prairie} from './src/scene.js'
import {at,engineOffset,length,point,height} from './src/line.js'
import {zoomLimit} from './src/trackside.js'

const train=makeTrain(),engine=train.cars[0]
train.update(0,0,'grain',12,7,1)
engine.updateMatrixWorld(true)
const body=engine.children.find(m=>m.material===rollingStock)
const {position:p,normal:n,surface:s}=body.geometry.attributes
const bolts=new Set(),supports=new Set()
let flange=0,polished=0,wet=0,maxError=0
for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i),y=p.getY(i),part=s.getW(i),kind=s.getZ(i)
  if(part===zone.STACK&&y<3.31){
    if(s.getZ(i)!==1)continue
    const ring=Math.hypot((x-1.88)/.762,z)
    if(Math.abs(ring-.511)<1e-4){
      const lift=y-2.37-Math.sqrt(.813**2-z*z)
      maxError=Math.max(maxError,Math.min(Math.abs(lift-.007),Math.abs(lift-.041)))
      flange++
    }
    if(Math.abs(ring-.459)<.007&&Math.abs(y-2.451-Math.sqrt(.813**2-z*z))<.03&&x>1.5){
      bolts.add((Math.round(Math.atan2((x-1.88)/.762,z)*7/Math.PI-.5)+14)%14)
    }
  }
  if(part!==zone.FEED)continue
  if(kind===3&&y>2.57)polished++
  if(kind===5&&y<2.1)wet++
  if(kind===4&&y>2.56&&y<2.75&&Math.abs(z)>.83){
    for(const u of [-1.32,-.06,1.26,2.386])if(Math.abs(u-x)<.074)supports.add(Math.sign(z)+'/'+u)
  }
}
assert(maxError<1e-5&&flange===98)
assert.equal(bolts.size,14)
assert.equal(supports.size,8)
assert(polished>40&&wet>150)
console.log({flange,maxError,bolts:bolts.size,supports:supports.size,polished,wet})

// Use the real follow control and projection on representative curves and grades.
// Box extremes include all of the pilot, running gear, roof, smokestack and whistle.
const box=new T.Box3().setFromObject(engine,true)
const sizes=[[320,700],[360,800],[390,844],[412,915],[375,667],[540,720],[768,1024],[820,860],[720,720],[1024,768]]
let tests=0,largest=0,minMargin=1
const testPoint=new T.Vector3()
for(const [w,h] of sizes){
  const aspect=w/h,minimum=zoomLimit(aspect,true)
  const camera=new T.PerspectiveCamera(aspect<1?46:36,aspect,.33,900)
  const dest={dist:minimum},view={x:0,y:0,z:0,dist:47,tilt:0,yaw:0,fit:0}
  const freight={s:0,capacity:12},world={following:true,coupling:1,camera,dest,view,freight}
  for(let j=0;j<12;j++){
    freight.s=j*length/12
    const loco=world.loco=at(freight.s+engineOffset)
    for(const t of [.265,.51,.822,1.4])for(let a=0;a<48;a++){
      dest.tilt=t
      world.orbit=a*Math.PI/24
      Prairie.prototype.cameraTarget.call(world,1)
      const {x,y,z,yaw,tilt}=view,dist=view.dist+view.fit,d=dist*Math.cos(tilt)
      camera.position.set(x+Math.sin(yaw)*d,y+dist*Math.sin(tilt),z+Math.cos(yaw)*d)
      camera.position.y=Math.max(camera.position.y,height(camera.position.x,camera.position.z)+2.65)
      camera.lookAt(x,y,z)
      camera.updateMatrixWorld(true)
      for(const side of [box.min.x,box.max.x])for(const lateral of [box.min.z,box.max.z]){
        const q=point(loco,side,lateral)
        for(const vertical of [box.min.y,box.max.y]){
          testPoint.set(q.x,vertical+.045,q.z).project(camera)
          const edge=Math.max(Math.abs(testPoint.x),Math.abs(testPoint.y))
          largest=Math.max(largest,edge)
          minMargin=Math.min(minMargin,1-edge)
          assert(edge<1,[w,h,j,t,a,edge].join(' / '))
        }
      }
      tests++
    }
  }
}
console.log({tests,largest,minMargin,bounds:[box.min.toArray(),box.max.toArray()]})
