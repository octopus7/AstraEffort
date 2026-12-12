// An isolated WebGL measurement of the shipping plume material. Only the
// light, depth map or view changes. This test produces no game screenshots.
import {chromium} from 'playwright-core'
import {build} from 'esbuild'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
function measure(){
  const renderer=new T.WebGLRenderer(),gl=renderer.getContext()
  const stage=new T.Scene(),cast=shadowPass(renderer,stage)
  const car=new T.Vector4(100,100,1,0)
  const dust=dustTrail(tex,car),cloud=dust.group,geo=cloud.geometry
  const body=depthSurface(320)
  carLight.bodyDepth.value=body.depthTexture
  carLight.bodyMatrix.value.makeScale(.17,.17,.17)
  const bodyVisible=t=>{
    renderer.setRenderTarget(body)
    gl.depthMask(true);gl.clearDepth(t);gl.clear(gl.DEPTH_BUFFER_BIT);gl.clearDepth(1)
    renderer.setRenderTarget(null)
  }
  bodyVisible(1)
  geo.instanceCount=1
  geo.attributes.centre.setXYZ(0,0,.7,0)
  geo.attributes.style.setXYZW(0,3,.48,1.7,.12)
  geo.attributes.bed.setXYZ(0,0,0,.7)
  const cam=new T.PerspectiveCamera(32,1,.1,80)
  const stageLight=new T.Vector3(...sunlight)
  const target=new T.WebGLRenderTarget(96,96)
  const data=new Uint8Array(32*32*4)
  renderer.setClearColor(0,0)
  function sample(side=1){
    cam.position.set(-side*stageLight.x,0,-side*stageLight.z).normalize().multiplyScalar(6)
    cam.position.y=.7
    cam.lookAt(0,.7,0)
    renderer.setRenderTarget(target);renderer.render(cloud,cam)
    renderer.readRenderTargetPixels(target,32,32,32,32,data)
    renderer.setRenderTarget(null)
    const sum=[0,0,0,0]
    for(let i=0;i<data.length;i++)sum[i%4]+=data[i]/1024
    return sum.map(v=>+v.toFixed(2))
  }
  cast(0,[])
  const backlit=sample(),frontlit=sample(-1)
  bodyVisible(0)
  const chassis=sample()
  bodyVisible(1)
  const wall=new T.Mesh(new T.PlaneGeometry(200,200),new T.MeshBasicMaterial())
  wall.position.copy(stageLight).multiplyScalar(20)
  wall.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),stageLight)
  wall.layers.set(2)
  stage.add(wall)
  cast(32,[])
  const shade=sample()
  car.set(-.73,-2.35,1,0)
  const idle=sample()
  cloud.material.uniforms.tail.value.y=1
  const brake=sample()
  cloud.material.uniforms.tail.value.y=0
  motor.y=1
  const boost=sample()
  motor.y=0
  car.set(100,100,1,0)
  clusterLight({p:[4,0,0],h:6,zone:1,shards:[{apex:[4,6,0]}]})
  const ore=sample()
  // Exercise depth ordering across pool wrap in repeated fixed timesteps.
  const c=carState(),ride=createRide()
  const keys={up:1,down:0,left:0,right:0,hand:0}
  const pebbles=gravel(dust.stones)
  let pairs=0,visible=0,highest=0,chipFrames=0
  for(let t=0;t<720;t++){
    keys.right=keys.hand=+(t>=425&&t<=499)
    drive(c,keys,1/120)
    ride.sample(c,1/120);dust.sample(c,ride,1/120)
    if(t%3)continue
    const {x,y,z,a}=ride.path
    cam.position.set(x-7.5*Math.sin(a),y+3,z+7.5*Math.cos(a))
    cam.lookAt(x,y+.55,z)
    dust.update(c,cam);pebbles.update(c.s,cam)
    const rolls=pebbles.mesh.geometry.attributes.roll
    for(let i=0;i<pebbles.mesh.geometry.instanceCount;i++)if(rolls.getX(i)!==0){chipFrames++;break}
    let last=-Infinity
    for(let j=0;j<geo.instanceCount;j++){
      const eye=new T.Vector3().fromBufferAttribute(geo.attributes.centre,j).applyMatrix4(cam.matrixWorldInverse)
      if(eye.z<last-.0001||eye.z>=-1.7199)throw Error('Invalid view order')
      if(j)pairs++
      last=eye.z;visible++
    }
    highest=Math.max(highest,geo.instanceCount)
  }
  dust.update(carState(),cam)
  pebbles.update(0,cam)
  let residual=0
  for(let i=0;i<pebbles.mesh.geometry.instanceCount;i++)
    if(pebbles.mesh.geometry.attributes.roll.getX(i))residual++
  const clear=!geo.instanceCount&&!residual&&dust.stones.every(p=>p.life<=0)
  return {backlit,frontlit,chassis,shade,idle,brake,boost,ore,pairs,visible,highest,chipFrames,clear,gl:gl.getError()}
}
const source=`
import * as T from 'three'
import {dustTrail} from './src/dust.js'
import {tex} from './src/shaders.js'
import {sunlight} from './src/daylight.js'
import {motor} from './src/boost.js'
import {clusterLight} from './src/ore.js'
import {carLight} from './src/contact.js'
import {shadowPass,depthSurface} from './src/solar.js'
import {gravel} from './src/gravel.js'
import {carState,drive} from './src/physics.js'
import {createRide} from './src/ride.js'
window.measure=${measure.toString()}
`
const {outputFiles}=await build({stdin:{contents:source,resolveDir:process.cwd()},bundle:true,write:false,minify:true})
const errors=[],browser=await chromium.launch({channel:'chrome',headless:true})
try{
  const page=await browser.newPage()
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  page.on('pageerror',e=>errors.push(e.message))
  await page.addScriptTag({content:outputFiles[0].text})
  const r=await page.evaluate(()=>measure())
  Object.assign(r,{browser:browser.version(),utc:new Date().toISOString(),errors})
  console.log(r)
  writeFileSync('review/round-'+(process.argv[2]||'current')+'/dust-light.json',JSON.stringify(r,null,2))
  assert.deepEqual(errors,[])
  assert.equal(r.gl,0)
  assert(r.backlit[1]>r.frontlit[1]+10&&r.chassis[0]<r.frontlit[0]&&r.shade[0]<r.frontlit[0])
  assert(r.boost[2]>r.idle[2]+10&&r.brake[0]>r.idle[0]+5&&r.ore[2]>r.shade[2]+10)
  for(const k of ['frontlit','chassis','shade','idle','brake','boost','ore'])assert.equal(r[k][3],r.backlit[3])
  assert(r.pairs>500&&r.clear&&r.chipFrames>100)
}finally{await browser.close()}
