import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
const dir='review/round-'+(process.argv[2]||'031')
mkdirSync(dir,{recursive:true})
function inspect(){
  const car=makeCar(),body=car.root.children[0]
  const opaque=body.children.filter(o=>o.isMesh&&!o.material.transparent)
  car.root.updateMatrixWorld()
  const nozzles=opaque.find(o=>o.material.defines?.NOZZLE!==undefined)
  const ray=(x,y)=>new T.Raycaster(new T.Vector3(x,y,3),new T.Vector3(0,0,-1),.4,.97).intersectObjects(opaque,false)[0]
  const ports=[]
  for(const s of [-1,1]){
    const front=[]
    for(const dx of [-.122,-.092,-.062,-.031,0,.031,.062,.092,.122]){
      const hit=ray(s*(.733+dx),.452)
      front.push({x:dx,kind:hit.object===nozzles?'metal':hit.object.material.isMeshBasicMaterial?'light':'other',z:hit.point.z})
    }
    ports.push(front)
  }
  const fins=[],channels=[]
  for(let i=-2;i<=2;i++){
    const x=i*(.193+.102*.114)
    fins.push(ray(x,.359+.007*i*i).point.z)
    if(i<2)channels.push(ray(x+.102,.399).point.z)
  }
  const bottom=new Map(),v=new T.Vector3(),a=v.clone(),b=v.clone()
  let minArea=Infinity,normalError=0,triangles=0
  for(const o of opaque){
    const {position:p,normal:n}=o.geometry.attributes
    for(let i=0;i<p.count;i+=3){
      if(p.getZ(i)<2.02||p.getY(i)>.66)continue
      triangles++
      for(let j=i;j<i+3;j++){
        normalError=Math.max(normalError,Math.abs(v.fromBufferAttribute(n,j).length()-1))
        v.fromBufferAttribute(p,j)
        if(v.z>2.02&&v.y<.303)bottom.set(v.toArray().join(','),v.clone())
      }
      v.fromBufferAttribute(p,i)
      a.fromBufferAttribute(p,i+1).sub(v)
      b.fromBufferAttribute(p,i+2).sub(v)
      minArea=Math.min(minArea,a.cross(b).length()*.5)
    }
  }
  // Use the production body motion and the highest possible downward
  // engine tremor. Sample the actual lower vertices, not a bounding box.
  function course(slide){
    const ride=createRide(),c=carState(),keys={up:1,left:0,right:0,hand:0,down:0}
    const foot=[],clearance={min:Infinity,ticks:0,points:bottom.size,tests:0}
    ride.sample(c,0)
    for(let t=0;t<11000&&c.s<3200;t++){
      // Mirror pace-test's first 5 simulated ticks and 100ms input changes.
      if(t%12===5){
        const d=(road(c.s+3+c.v*.13).a-road(c.s-3+c.v*.13).a)*c.v*c.v*.39/6-1.8*c.x-.23*c.vx
        const f=(t-5)/12,opening=slide&&f<41
        keys.left=+(!opening&&d< -5)
        keys.right=+(opening?f>=35:d>5)
        keys.hand=+(opening&&f>=35)
      }
      drive(c,keys,1/120)
      ride.sample(c,1/120)
      car.update(c,ride,-Math.PI/58)
      body.updateMatrix()
      clearance.ticks++
      for(const pt of bottom.values()){
        v.copy(pt).applyMatrix4(body.matrix)
        ride.point(v.x,v.z,foot)
        const h=v.y+ride.base-foot[1]
        if(!Number.isFinite(h))throw Error('No ground at '+c.s)
        if(h<clearance.min)Object.assign(clearance,{min:h,station:c.s,vertex:pt.toArray()})
        clearance.tests++
      }
    }
    return {...clearance,finish:format(c.t),distance:c.s}
  }
  return {ports,fins,channels,triangles,minArea,normalError,normal:course(false),slide:course(true)}
}
const {outputFiles}=await build({stdin:{contents:`
import * as T from 'three'
import {makeCar} from './src/vehicle.js'
import {createRide} from './src/ride.js'
import {carState,road,drive,format} from './src/physics.js'
window.inspectCar=${inspect.toString()}`,resolveDir:process.cwd()},bundle:true,minify:true,write:false})
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
  const page=await browser.newPage()
  await page.addScriptTag({content:outputFiles[0].text})
  const data=await page.evaluate(()=>window.inspectCar())
  Object.assign(data,{utc:new Date().toISOString(),browser:browser.version()})
  console.log(JSON.stringify(data))
  assert(data.minArea>1e-10&&data.normalError<1e-5)
  assert(data.ports.every(t=>t.every((s,i)=>s.kind===(i%2?'metal':'light'))))
  assert(Math.min(...data.fins)-Math.max(...data.channels)>.075)
  for(const run of [data.normal,data.slide])assert(run.distance===3200&&run.points>15&&run.min>.04)
  assert.equal(data.normal.finish,'01:04.599')
  assert.equal(data.slide.finish,'01:04.090')
  writeFileSync(dir+'/diffuser.json',JSON.stringify(data,null,2))
}finally{await browser.close()}
