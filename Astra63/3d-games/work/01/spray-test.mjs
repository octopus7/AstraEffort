import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
import {carState,drive} from './src/physics.js'
import {createRide} from './src/ride.js'
import {wheelSpray} from './src/spray.js'
import {groundY} from './src/surface.js'

const spray=wheelSpray(),dt=1/120
const active=p=>p.life>0
const count=()=>({stones:spray.stones.filter(active).length,puffs:spray.puffs.filter(active).length})
const stats={utc:new Date().toISOString(),trials:[],checkedBounces:0,maximumBounceError:0,maxStones:0,maxClouds:0}
function trial(variant,frameTicks){
  const c=carState(),ride=createRide()
  const keys={left:0,right:0,up:1,down:0,hand:0}
  spray.clear();ride.sample(c,0)
  assert.deepEqual(count(),{stones:0,puffs:0})
  let particles,apex
  for(let frame=0;frame<1080;frame+=frameTicks){
    for(let step=0;step<frameTicks;step++){
      const i=frame+step
      keys.right=+(i>=425&&i<497)
      keys.hand=+(keys.right&&variant==='drift')
      keys.down=+(i>=620);keys.up=1-keys.down
      drive(c,keys,dt);ride.sample(c,dt);spray.sample(c,ride,dt)
      const n=count()
      stats.maxStones=Math.max(stats.maxStones,n.stones)
      stats.maxClouds=Math.max(stats.maxClouds,n.puffs)
      if(i===484){
        apex=n
        particles=JSON.stringify([...spray.stones,...spray.puffs].filter(active))
      }
      for(const p of spray.stones){
        if(p.life<=0)continue
        assert([p.x,p.y,p.z,p.angle,p.size].every(Number.isFinite))
        if(p.landed&&p.vy>0){
          const floor=groundY(p.x,p.z,p.s,p.d)
          assert(Number.isFinite(floor))
          const margin=p.y-p.size*.32-floor
          assert(margin>=-1e-6)
          if(Math.abs(margin)<1e-6){
            stats.checkedBounces++
            stats.maximumBounceError=Math.max(stats.maximumBounceError,Math.abs(margin))
          }
        }
      }
    }
  }
  assert.equal(c.v,0)
  assert.deepEqual(count(),{stones:0,puffs:0})
  stats.trials.push({variant,renderHz:120/frameTicks,apex,stopped:count()})
  return particles
}
const initial=trial('normal',2)
const drift=trial('drift',1)
for(const frames of [2,4,12])assert.equal(trial('drift',frames),drift)
assert.equal(trial('normal',2),initial)
assert(stats.trials[1].apex.stones>stats.trials[0].apex.stones)
assert(stats.trials[1].apex.puffs>stats.trials[0].apex.puffs)
assert(stats.checkedBounces>0)
stats.identicalFixedStepState=true
const dir='review/round-'+(process.argv[2]||'current')
mkdirSync(dir,{recursive:true})
writeFileSync(dir+'/spray.json',JSON.stringify(stats,null,2))
console.log(stats,stats.trials[0].apex,stats.trials[1].apex)
