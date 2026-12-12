import {strict as assert} from 'node:assert'
import {makeTrain} from './src/train.js'
import {rollingStock,zone} from './src/patina.js'

const train=makeTrain(),{express}=train,{pump}=express,{slider}=pump
assert.equal(slider.parent,express)
assert.equal(slider.material,rollingStock)
assert(!slider.castShadow&&slider.receiveShadow)
const {position:p,surface}=slider.geometry.attributes
let collar=0,shaft=0
for(let i=0;i<p.count;i++){
  assert.equal(surface.getW(i),zone.PUMP_ROD)
  // Non-axial parts pass between the two packing lips, never through them.
  if(Math.abs(p.getY(i))<.1)collar=Math.max(collar,Math.abs(p.getY(i)))
  else {
    shaft++
    assert(Math.hypot(p.getX(i),p.getZ(i))<.161)
    assert(Math.abs(p.getY(i))-.053>.14)
  }
}
assert(shaft>100)
const home=slider.position.y
const step=(dt,v=0)=>{pump.step(dt,v);return pump.hit}
assert(!express.visible)
for(let i=0;i<120;i++)assert.equal(step(.12),0)
assert.equal(slider.position.y,home)
const results=[]
for(const dt of [1/120,1/60,1/30,.25]){
  train.update(0,0,null,0,0)
  step(.01)
  train.update(0,0,null,0,1)
  let now=0,lo=Infinity,hi=-Infinity
  const beats=[]
  while(now<7){
    now+=dt
    const hit=step(dt),y=slider.position.y
    if(hit)beats.push([hit,now])
    lo=Math.min(lo,y);hi=Math.max(hi,y)
    assert.equal(step(0),0)
    assert.equal(slider.position.y,y)
    assert(y-collar>2.401-.085&&y+collar<2.401+.085)
  }
  assert.equal(beats.length,10)
  for(let i=0;i<beats.length;i++){
    assert.equal(beats[i][0],i%2+1)
    assert(Math.abs(beats[i][1]-(i+1)/2.26)<=dt+1e-7)
  }
  assert.equal(slider.position.y,home)
  assert(hi-lo>.099&&hi-lo<.10601)
  // A steady road speed should not turn the shaft. Braking should restart it.
  for(let i=0;i<Math.ceil(4/dt);i++)assert.equal(step(dt,18.75),0)
  const after=[]
  for(let i=0;i<Math.ceil(10/dt);i++){
    const hit=step(dt,18.75*Math.max(0,1-i*dt/3.1))
    if(hit)after.push(hit)
  }
  assert(after.length>=8&&after.length%2===0)
  assert.equal(slider.position.y,home)
  let idle=0
  for(let i=0;i<Math.ceil(36/dt);i++)if(step(dt))idle++
  assert(idle>=6)
  results.push({dt,stroke:hi-lo,hits:beats.length,braking:after.length,idle})
}
console.log({shaftVertices:shaft,minGap:.085-collar-.053,triangles:slider.geometry.index.count/3,results})
