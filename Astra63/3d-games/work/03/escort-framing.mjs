import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {unpack} from './src/save.js'
import {deck,manifest} from './src/airship.js'
import {Mesh} from './src/draw.js'
// Observe the real model transforms, indexed in their draw order for a full crew.
// Probe the centers of heads, not the animated sparkles, tails and wing tips.
const frames=[],m=new Mesh(8192),frame=m.frame.bind(m)
m.frame=(...args)=>{frames.push(args);frame(...args)}
const s=unpack(JSON.stringify(JSON.parse(readFileSync('evidence/032/voyage.json')).blue[0]))
assert.equal(s.friends[0].bird.name,'Pip')
const points=[
  ['Pip',2,0,.04,.33],['Sunny',4,0,.04,.33],['Fox',7,0,1.11,.45],
  ['Pebble',9,0,-.53,1.67],['Calf',11,2.83,.06,1.94],['Traveler',13,0,1.35,.08]
]
const sizes=[[1280,720],[390,844],[320,568],[568,320],[844,390],[768,1024],[768,768],[1024,768],[1920,1080],[1920,800]]
const starts=[.25,.84,1.66,3.61],r=manifest(s)
const log={sizes,starts,ports:r.list.length,times:26,first:3.5,last:5,shots:0,points:0,minMargin:1,closestPair:Infinity,errors:[]}
for(const [width,height] of sizes)for(const depart of starts)for(let i=0;i<r.list.length;i++){
  r.index=i;r.depart=depart;r.rally=depart+3
  for(let n=0;n<26;n++){
    frames.length=m.count=0
    const time=depart+3.5+.06*n
    const cam=deck(m,s,{time,ship:r},width/height),other=[]
    assert.equal(frames.length,14)
    log.shots++
    for(const [name,index,lx,ly,lz] of points){
      const [x,y,z,a,k]=frames[index],c=Math.cos(a),b=Math.sin(a)
      const q=cam.project(x+k*(lx*c-lz*b),y+k*ly,z+k*(lz*c+lx*b))
      const margin=Math.min(q.x,1-q.x,q.y,1-q.y)
      log.minMargin=Math.min(log.minMargin,margin)
      if(margin<.03||q.depth<=0)log.errors.push({width,height,i,n,name,q})
      for(const p of other)log.closestPair=Math.min(log.closestPair,Math.hypot(width*(q.x-p.x),height*(q.y-p.y)))
      other.push(q);log.points++
    }
  }
}
console.log(log.shots,log.points,log.minMargin,log.closestPair,log.errors.length)
writeFileSync('.cache/evidence/escort-framing.json',JSON.stringify(log,null,2)+'\n')
assert.equal(log.errors.length,0)
assert.ok(log.closestPair>5)
