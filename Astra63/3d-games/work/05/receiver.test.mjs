import {strict as assert} from 'node:assert'
import * as T from 'three'
import {makeTrain} from './src/train.js'
import {zone,rollingStock} from './src/patina.js'

const train=makeTrain(),{express}=train
assert(!express.visible)
train.update(0,0,'grain',12,7,1)
assert(express.visible&&express.material===rollingStock)
const g=express.geometry,{position:p,normal:n,surface:s}=g.attributes
const receiver=i=>p.getZ(i)<0&&p.getX(i)<.16&&p.getY(i)>1.7
const near=(a,b)=>Math.abs(a-b)<1e-5
const unique=()=>new Set(),barrel=unique(),rivet=unique(),collars=unique(),bolts=unique()
const grips=[unique(),unique()],outlet=[unique(),unique()],caps=[unique(),unique()]
const angle=(a,b)=>Math.round(Math.atan2(a,b)*1e4)
let included=0
for(let i=0;i<p.count;i++){
  if(!receiver(i))continue
  included++
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),u=x+.794,v=y-2.279,w=z+1.052
  const side=Number(u>0),r=Math.hypot(v,w),kind=s.getZ(i)
  assert.equal(s.getW(i),zone.PRESS)
  if(near(Math.abs(u),.398)&&near(r,.218)&&Math.abs(n.getX(i))<.01){
    assert((n.getY(i)*v+n.getZ(i)*w)/r>.99999)
    barrel.add(angle(v,w))
  }
  if(kind===1&&near(Math.abs(u),.484)&&near(r,.196))caps[side].add(angle(v,w))
  if(kind===1&&near(r,.237)&&near(Math.abs(u),.325))grips[side].add(angle(v,w))
  if(kind===1&&Math.abs(r-.2355)<.0006&&Math.abs(v+.1178)<.013)rivet.add(Math.round(u/.072))
  if(kind===3&&Math.abs(Math.abs(u)-.61)<.03&&r<.066)collars.add(side)
  if(kind===4){
    const dist=Math.hypot(Math.abs(u)-.29,w+.26)
    assert(dist<.01801)
    if(near(dist,.018))bolts.add(side+'/'+Math.sign(v))
  }
  if(kind===5&&near(y,1.844)){
    const radius=Math.hypot(u,w+.111)
    assert(near(radius,.02)||near(radius,.036))
    outlet[Number(radius>.03)].add(angle(u,w+.111))
  }
}
assert.equal(barrel.size,48)
assert.equal(rivet.size,9)
assert.equal(collars.size,2)
assert.equal(bolts.size,4)
for(const set of grips)assert.equal(set.size,40)
for(const set of caps)assert.equal(set.size,44)
for(const set of outlet)assert.equal(set.size,20)

// The copper feed is straight throughout this span. Project every triangle
// onto its cross-section and measure against the full .043 radius envelope.
function clearance(mesh,include){
  const a=mesh.attributes.position,indices=mesh.index.array
  let gap=Infinity,triangles=0
  for(let t=0;t<indices.length;t+=3){
    const ids=indices.subarray(t,t+3)
    if(!include(ids[0]))continue
    assert(ids.every(include))
    triangles++
    const points=Array.from(ids,i=>[a.getY(i)-1.937,a.getZ(i)+.911])
    let signs=0
    for(let j=0;j<3;j++){
      const [y,z]=points[j],[h,k]=points[(j+1)%3],dy=h-y,dz=k-z
      signs+=Math.sign(y*k-z*h)
      const along=T.MathUtils.clamp(-(y*dy+z*dz)/(dy**2+dz**2||1),0,1)
      gap=Math.min(gap,Math.hypot(y+dy*along,z+dz*along)-.043)
    }
    if(Math.abs(signs)===3)gap=-.043
  }
  return {gap,triangles}
}
const oldPath=[[-.262,2.25,-.971],[-.115,2.25,-.971],[-.04,2.182,-.971],[-.033,1.778,-.971]]
const bend=new T.CatmullRomCurve3(oldPath.map(a=>new T.Vector3(...a)))
const before=clearance(new T.TubeGeometry(bend,12,.033,8,false),()=>true)
const after=clearance(g,receiver)
assert(before.gap<0)
assert(after.gap>.05)
console.log({included,barrel:barrel.size,caps:caps.map(c=>c.size),straps:grips.map(c=>c.size),boltEnds:bolts.size,rivets:rivet.size,unions:collars.size,drain:outlet.map(c=>c.size),before,after})
