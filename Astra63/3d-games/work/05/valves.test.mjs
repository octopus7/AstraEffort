import assert from 'node:assert/strict'
import {makeTrain} from './src/train.js'
import {solveValve,trunnionX,trunnionY,spindleY,throwLength,block,lever,lap,radiusRod,union,eccentricRod,returnLength} from './src/valves.js'
import {zone} from './src/patina.js'

const train=makeTrain(),engine=train.cars[0]
const mesh=engine.getObjectByName('Outside valve gear'),g=mesh.geometry
const {position:p,normal:n,uv,surface}=g.attributes
const rest=p.array.slice(),restNormals=n.array.slice(),finish=uv.array.slice()
const lengths=[returnLength,eccentricRod,throwLength,radiusRod,lever,union,.766]
const sides=[-1,1].map(s=>{
  const find=z=>engine.children.find(x=>x.position.z===s*z)
  return {s,bar:find(.881),piston:find(1.042),pose:new Float64Array(28)}
})
let worst=0,min=Infinity,max=-Infinity
function check(a,b){
  worst=Math.max(worst,Math.abs(a-b))
  assert(Math.abs(a-b)<1e-8)
}
function cycle(miles){
  train.update(1,miles,'grain',12,7,1)
  for(const side of sides){
    const q=side.pose
    solveValve(side,q)
    const theta=side.s*Math.PI/4-miles/.756
    const same=(i,len,x,y)=>{
      check(q[i]+len*q[i+2],x)
      check(q[i+1]+len*q[i+3],y)
    }
    for(let j=0;j<28;j+=4)check(Math.hypot(q[j+2],q[j+3]),1)
    check(q[0],-.949+.348*Math.cos(theta));check(q[1],.756+.348*Math.sin(theta))
    same(0,returnLength,q[4],q[5]);check(q[4],-.949+.129*Math.sin(theta));check(q[5],.756-.129*Math.cos(theta))
    check(q[8],trunnionX);check(q[9],trunnionY)
    same(4,eccentricRod,q[8]+throwLength*q[10],q[9]+throwLength*q[11])
    same(8,block,q[12],q[13])
    same(12,radiusRod,q[16]+lap*q[18],q[17]+lap*q[19])
    check(q[20],side.piston.position.x-.142);check(q[21],.681)
    same(20,union,q[16]+lever*q[18],q[17]+lever*q[19])
    same(16,0,q[24],q[25]);check(q[25],spindleY);check(q[26],1)
    min=Math.min(min,q[24]);max=Math.max(max,q[24])
    assert(q[24]+.15<1.591&&q[24]+.766>1.83&&q[24]+.766<2.529)
  }
}
cycle(0)
const restPose=sides.map(side=>side.pose.slice())
// Infer each vertex's rigid piece from its authored UVs and rest pose.
// Then check the submitted mesh, not only the linkage solver.
const bones=new Uint8Array(p.count)
let pinFace=0,rodBack=Infinity,main=0,web=0
for(let i=0;i<p.count;i++){
  const q=sides[+(p.getZ(i)>0)].pose
  assert.equal(surface.getW(i),zone.VALVE)
  let best=Infinity
  // Vertices at the shared spindle pin can describe either adjoining link.
  // Each side is packed in contiguous ranges in solveValve assembly order.
  const first=i&&p.getZ(i)*p.getZ(i-1)>0?bones[i-1]:0
  for(let j=first;j<7;j++){
    const x=lengths[j]*uv.getX(i),y=uv.getY(i),k=j*4
    const d=Math.hypot(q[k]+x*q[k+2]-y*q[k+3]-p.getX(i),q[k+1]+x*q[k+3]+y*q[k+2]-p.getY(i))
    if(d<best){best=d;bones[i]=j}
  }
  assert(best<3e-7)
  if(bones[i]===0&&uv.getX(i)<.46){pinFace=Math.max(pinFace,Math.abs(p.getZ(i)));main++}
}
// Only long triangles crossing the main pin radius, excluding the two end bearings.
for(let t=0;t<g.index.count;t+=3){
  const tri=[g.index.getX(t),g.index.getX(t+1),g.index.getX(t+2)]
  if(bones[tri[0]]!==1)continue
  const along=tri.map(j=>uv.getX(j)*eccentricRod)
  if(Math.min(...along)<returnLength&&Math.max(...along)>returnLength){
    rodBack=Math.min(rodBack,...tri.map(j=>Math.abs(p.getZ(j))))
    web++
  }
}
assert(main>0&&web>0)
assert(rodBack-pinFace>.012)
let meshError=0,checked=0,normalError=0
const samples=4096
for(let i=0;i<samples;i++){
  cycle(i/samples*2*Math.PI*.756)
  if(i%128!==0)continue
  for(let j=0;j<p.count;j++){
    const q=sides[+(p.getZ(j)>0)].pose,k=bones[j]*4
    const u=lengths[bones[j]]*uv.getX(j),v=uv.getY(j)
    const x=q[k]+u*q[k+2]-v*q[k+3],y=q[k+1]+u*q[k+3]+v*q[k+2]
    meshError=Math.max(meshError,Math.hypot(x-p.getX(j),y-p.getY(j)))
    const orig=restPose[+(p.getZ(j)>0)],a=restNormals[3*j],b=restNormals[3*j+1]
    const nx=a*orig[k+2]+b*orig[k+3],ny=b*orig[k+2]-a*orig[k+3]
    normalError=Math.max(normalError,Math.hypot(nx*q[k+2]-ny*q[k+3]-n.getX(j),ny*q[k+2]+nx*q[k+3]-n.getY(j)))
    assert(Math.hypot(x-.25,y-1,p.getZ(j))<g.boundingSphere.radius)
    checked++
  }
}
assert(meshError<5e-7&&normalError<4e-7)
assert(max-min>.189)
cycle(0);const version=p.version
cycle(0);assert.equal(p.version,version)
assert.deepEqual(p.array,rest);assert.deepEqual(n.array,restNormals);assert.deepEqual(uv.array,finish)
console.log({sides:2,poses:samples*2,min,max,worst,checked,meshError,normalError,main,web,clearance:rodBack-pinFace,vertices:p.count,triangles:g.index.count/3,bytesPerMove:p.array.byteLength+n.array.byteLength})
