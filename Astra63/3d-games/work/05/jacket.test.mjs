import assert from 'node:assert/strict'
import {makeTrain} from './src/train.js'
import {rollingStock,zone} from './src/patina.js'
const body=makeTrain().cars[0].children.find(m=>m.material===rollingStock)
const {position:p,normal:n,surface}=body.geometry.attributes
const lids=[-1.4,-.57,.34,1.42,2.63]
const bands=lids.map(()=>[new Set(),new Set()])
const fasteners=new Set(),sides=[]
for(const s of [-1,1]){
  const figures=[[],[],[],[]],crown=new Set(),bolts=new Set()
  let seat=0,error=0,plate=0
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)*s,part=surface.getW(i),metal=surface.getZ(i)
    if(z<0)continue
    if(part===zone.JACKET){
      const r=Math.hypot(y-2.37,z),a=Math.atan2(y-2.37,z)
      if(r>.8479&&Math.abs(a-.63)<.01&&metal===1){
        const j=Math.round((x-1.64)/.114)
        assert(j>=0&&j<8&&Math.abs(x-1.64-j*.114)<.0011)
        fasteners.add(s+'/'+j)
      }
      if(metal===3){
        const j=lids.findIndex(x0=>Math.abs(x0-x)<.037)
        assert(j>=0)
        if(Math.abs(r-(lids[j]>1.4?.838:.82))<1e-6)
          bands[j][Number(x>lids[j])].add(Math.round(Math.atan2(y-2.37,s*z)*1000))
      }
    }
    if(part!==zone.PLATE)continue
    plate++
    const u=(x-2.106)*s,v=y-2.326,rad=Math.hypot(u/.334,v/.198)
    assert(rad<=1.00001)
    if(z<.813){
      const fit=Math.sqrt(.813**2-(y-2.37)**2)-z
      error=Math.max(error,Math.abs(fit-.004))
      assert(Math.abs(rad-1)<1e-5&&fit>0)
      seat++
    }
    if(metal===3&&rad>.91&&z>.856)crown.add(Math.round(Math.atan2(u,v)*1000))
    if(metal===3&&Math.abs(Math.abs(u)-.244)<.018&&z>.86)bolts.add(Math.sign(u))
    // Include the feet below the enamel. The swept tail of the 9 has its
    // closing seam on opposite sides when its path reverses on the far plate.
    if(metal===3&&Math.abs(u)<.197&&Math.abs(v)<.08&&rad<.74&&z>.83){
      const j=Math.round((u+.15)/.098)
      assert(j>=0&&j<4)
      figures[j].push([u,v,z])
    }
    assert(Math.abs(Math.hypot(n.getX(i),n.getY(i),n.getZ(i))-1)<1e-5)
  }
  assert.equal(seat,45)
  assert.equal(bolts.size,2)
  assert(crown.size>=44&&error<1e-6)
  for(const figure of figures){
    assert(figure.length>80)
    assert(Math.max(...figure.map(x=>x[1]))>.066)
    assert(Math.min(...figure.map(x=>x[1]))<-.066)
    assert(Math.max(...figure.map(x=>x[2]))>=.857)
  }
  sides.push({side:s,plate,seat,error,figures:figures.map(f=>f.length)})
}
assert.deepEqual(sides[0].figures,sides[1].figures)
assert.equal(fasteners.size,16)
for(const band of bands)for(const edge of band)assert(edge.size>=60)
console.log({sides,rivets:fasteners.size,rolledEdges:bands.flat().map(e=>e.size)})
