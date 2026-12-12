// Each local route is a small visibility graph. Its corners are deliberately
// farther from the walls than the physical player radius, allowing for turns.
import {obstacles,blocks,pads,baseAt,inside,dist,heading,islands,floorAt,cos,sin,gate,stops} from './game.js'

const maps=[]
function build(i){
  const o=islands[i]
  const barriers=[
    // Pass around the entrance until the player explicitly approaches the gate.
    ...i===4?[{...gate,w:1.62,d:1.62,goal:gate}]:[],
    ...obstacles.filter(b=>b.i===i),
    ...blocks.filter(b=>b.i===i&&b.y>o.y+.57),
    ...pads.filter(b=>b.id===i).map(p=>({x:p.x,z:p.z,w:1.82,d:1.82,pad:p}))
  ]
  const nodes=[]
  const blocked=(x,z)=>baseAt(x,z)!==i||barriers.some(b=>inside(x,z,b,.30))
  for(const b of barriers){
    if(b.pad)for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
      const x=b.x+dx*1.24,z=b.z+dz*1.24
      if(!blocked(x,z))nodes.push({x,z})
    }
    for(const u of [-1,1])for(const v of [-1,1]){
      const x=b.x+u*(b.w/2+.50),z=b.z+v*(b.d/2+.50)
      if(!blocked(x,z))nodes.push({x,z})
    }
  }
  function visible(a,b){
    // A traveler can step down from a high shrine, but cannot walk up it.
    const n=Math.ceil(dist(a,b)*7)
    const near=barriers.filter(q=>q.pad!==b&&q.goal!==b&&!inside(a.x,a.z,q,.30))
    // If we start inside the extra safety margin, permit a retreat or a
    // parallel walk along the edge, but never a shortcut through the wall.
    const touching=barriers.filter(q=>q.pad!==b&&q.goal!==b&&inside(a.x,a.z,q,.30)&&(q.pad||!inside(a.x,a.z,q,.129)))
    for(let j=1;j<=n;j++){
      const x=a.x+(b.x-a.x)*j/n,z=a.z+(b.z-a.z)*j/n
      if(baseAt(x,z)!==i||near.some(q=>inside(x,z,q,.30))||touching.some(q=>q.pad?Math.hypot(x-q.x,z-q.z)<1.17:inside(x,z,q,.219)))return false
    }
    return true
  }
  const edges=nodes.map(a=>nodes.map(b=>a!==b&&visible(a,b)?dist(a,b):Infinity))
  const paths=new Map()
  for(const target of [...o.coins,...pads.filter(p=>p.id===i),...stops[i],...i===4?[gate]:[]]){
    const cost=nodes.map(n=>visible(n,target)?dist(n,target):Infinity)
    const next=nodes.map(()=>target),done=new Set()
    while(true){
      let k=-1
      for(const [j,d] of cost.entries())if(!done.has(j)&&d<(cost[k]??Infinity))k=j
      if(k<0)break
      done.add(k)
      for(let j=0;j<nodes.length;j++){
        const d=cost[k]+edges[j][k]
        if(cost[j]>d){cost[j]=d;next[j]=nodes[k]}
      }
    }
    const steps=nodes.map((p,j)=>{
      const points=[p]
      while(p!==target){p=next[nodes.indexOf(p)];points.push(p)}
      return {points,cost:cost[j]}
    })
    paths.set(target,steps)
  }
  return {visible,paths}
}
export function walkPath(s,c){
  if(c===gate&&(s.found.size!==3||s.island!==4))return null
  if(s.follow?.target===c)return s.follow.steps
  const i=c.island??c.id,map=maps[i]??=build(i)
  if(map.visible(s,c))return [c]
  let best=Infinity,steps=null
  for(const p of map.paths.get(c)){
    const d=p.cost+dist(s,p.points[0])
    if(d<best&&map.visible(s,p.points[0])){best=d;steps=p.points}
  }
  return steps
}
export function lineUp(s,c){
  const steps=walkPath(s,c)
  s.lookPad=c.to!=null
  s.turnTo=heading(s,s.lookPad||c===gate?c:steps?.[0]||c)
  s.autoTurn=.88
  if(s.ground&&steps)s.follow={steps:steps.slice(),target:c,time:0}
}
export function followTrail(s,input,dt){
  const f=s.follow
  if(!f)return
  const entering=f.target===gate
  if((entering?s.found.size!==3:!s.hunt&&!s.visit&&f.target.to==null)||s.flight||s.island!==(f.target.island??f.target.id)||input.jump||input.x||input.y||s.y<islands[s.island].y-.1){
    s.follow=null;s.autoTurn=0
    return
  }
  f.time+=dt
  if(f.time<.23)return
  if(f.steps.length>1&&dist(s,f.steps[0])<.19)f.steps.shift()
  // Track the labeled destination while the traveler rounds a corner.
  const steer=heading(s,f.steps[0])
  s.turnTo=s.lookPad||entering?heading(s,f.target):steer
  s.autoTurn=.14
  return steer
}

// A chain of small gold links hovers above the walkable surface. Animate
// their brightness along actual travel distance, including the bends.
export function trail(m,s,steps,t){
  const pad=steps[steps.length-1].to!=null,entering=steps[steps.length-1]===gate
  const wide=pad||entering
  let a=s,total=0
  for(const b of steps){
    const d=dist(a,b),yaw=heading(a,b)
    for(let j=wide?.39:.22;j<d-.07;j+=wide?.68:.39){
      const x=a.x+sin(yaw)*j,z=a.z-cos(yaw)*j
      const y=floorAt(x,z)+.235
      const pulse=.5+.5*cos((j+total)*2.7-t*7)
      const w=.127+pulse*.047
      m.frame(x,y+.046*pulse,z,yaw)
      if(entering){
        m.box(0,0,0,.4,.068,.4,0xb9631a,.785,0,0,1)
        m.box(0,.043,0,.342,.065,.342,0xffca32,.785,0,0,1)
        m.box(0,.087,0,w,.044,w,pulse>.62?0xffffe3:0x1f707f,.785,0,0,1)
        continue
      }
      if(pad){
        if(b.to!=null&&d-j<1.15)continue
        if(s.island===0&&b.to===1&&Math.abs(x)<.54){
          // The first three coins occupy the middle of this path.
          for(const side of [-1,1]){
            m.box(side*.71,-.1,0,.186,.034,.186,0x8d5a21,.785,0,0,1)
            m.box(side*.71,-.072,0,.149,.036,.149,pulse>.5?0xffffd6:0xffbc32,.785,0,0,1)
          }
          continue
        }
        for(const side of [-1,1]){
          m.box(side*.116,0,0,.41,.065,.193,0x9c5318,side*.69,0,0,1)
          m.box(side*.116,.054,0,.37,.058,.138,pulse>.67?0xfffee0:0xffcf2d,side*.69,0,0,1)
        }
        continue
      }
      m.box(0,0,0,w+.05,.049,w+.05,0xca7018,.785,0,0,1)
      m.box(0,.037,0,w,.038,w,pulse>.76?0xffffe4:0xffe53c,.785,0,0,1)
    }
    if(b!==gate&&b.coin==null&&b.to==null){
      m.frame(b.x,floorAt(b.x,b.z)+.51+.07*sin(5*t),b.z,t*1.8)
      m.box(0,0,0,.272,.272,.271,0xffb418,0,.785,0,1)
      m.box(0,0,0,.196,.196,.315,0xfffbd1,0,.785,0,1)
    }
    total+=d;a=b
  }
  return total
}
