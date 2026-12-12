import {strict as assert} from 'node:assert'
import * as T from 'three'
import './foundry.mjs'
import {stamp,seat,rim} from './src/express.js'
import {letters} from './src/letters.js'
import {makeTrain} from './src/train.js'
import {zone} from './src/patina.js'

const stats={}
for(const [name,g] of Object.entries({stamp,seat,rim})){
  const {position:p,normal:n}=g.attributes,ix=g.index.array
  let agreement=1,area=Infinity
  const a=new T.Vector3(),b=a.clone(),c=a.clone(),u=a.clone(),v=a.clone()
  for(let i=0;i<ix.length;i+=3){
    a.fromBufferAttribute(p,ix[i])
    b.fromBufferAttribute(p,ix[i+1])
    c.fromBufferAttribute(p,ix[i+2])
    const normal=b.sub(a).cross(c.sub(a))
    area=Math.min(area,normal.length()/2)
    u.fromBufferAttribute(n,ix[i])
    for(let j=1;j<3;j++)u.add(v.fromBufferAttribute(n,ix[i+j]))
    agreement=Math.min(agreement,normal.normalize().dot(u.normalize()))
    if(g===stamp)assert(normal.z>=-1e-6)
  }
  assert(area>1e-10&&agreement>.4)
  stats[name]={vertices:p.count,triangles:ix.length/3,agreement,minArea:area}
}

// Read the contour boundaries back from the relief. Test every layer for
// self-intersections, including the inner loops of P and R.
const pos=stamp.attributes.position
const side=(a,b,c)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x)
let offset=0,last=-Infinity,gap=Infinity,openings=0
for(const id of [0,1,2,3,0,4,4]){
  const bytes=Buffer.from(letters[id],'base64')
  const lengths=[...bytes.subarray(1,1+bytes[0])]
  openings+=lengths.length-1
  let lo=Infinity,hi=-Infinity
  for(let k=0;k<4;k++){
    let cursor=offset
    const edges=[]
    for(const size of lengths){
      const loop=Array.from({length:size},(_,i)=>new T.Vector3().fromBufferAttribute(pos,cursor+i*4+k))
      for(let j=0;j<size;j++){
        const a=loop[j],b=loop[(j+1)%size]
        lo=Math.min(lo,a.x);hi=Math.max(hi,a.x)
        for(const [c,d] of edges){
          if(b===c||a===d)continue
          assert(!(side(a,b,c)*side(a,b,d)<0&&side(c,d,a)*side(c,d,b)<0))
        }
        edges.push([a,b])
      }
      cursor+=size*4
    }
  }
  gap=Math.min(gap,lo-last)
  last=hi
  offset+=4*lengths.reduce((a,b)=>a+b)
}
assert.equal(offset,pos.count)
assert.equal(openings,2)
assert(gap>.009)

const train=makeTrain()
assert(!train.express.visible)
train.update(0,0,'grain',12,7,1)
assert(train.express.visible)
const {position:p,surface:s,normal:n}=train.express.geometry.attributes
const sides=[]
for(const sign of [-1,1]){
  let feet=0,faces=0,count=0,maxError=0,back=0
  const screws=new Set(),slots=new Set()
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)*sign
    if(x<.3||y<2.1||z<0)continue
    assert.equal(s.getW(i),zone.PRESS)
    if(z<.8){
      const depth=Math.sqrt(.792**2-(y-2.37)**2)-z
      assert(Math.abs(depth-.004)<1e-6)
      back++
    }
    if(Math.abs(x-.856)>.41||Math.abs(y-2.333)>.09){
      if(z>.887&&s.getZ(i)===3)screws.add(Math.sign(x-.856))
      if(z>.888&&s.getZ(i)===0)slots.add(Math.sign(x-.856))
      continue
    }
    if(s.getZ(i)!==3)continue
    maxError=Math.max(maxError,Math.abs((x-.856)*sign-pos.getX(count)),Math.abs(y-2.333-pos.getY(count)),Math.abs(z-.862-pos.getZ(count)))
    if(z<.862)feet++
    if(z>.8769){faces++;assert(n.getZ(i)*sign>.9999)}
    count++
  }
  assert.equal(count,pos.count)
  assert.equal(screws.size,2)
  assert.equal(slots.size,2)
  assert.equal(back,40)
  assert(maxError<1e-6&&faces===feet&&feet===pos.count/4)
  sides.push({sign,back,feet,faces,count,screws:screws.size,maxError})
}
console.log({stats,gap,openings,sides})
