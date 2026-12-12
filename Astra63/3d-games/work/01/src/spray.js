import {clamp,rng} from './physics.js'
import {groundY} from './surface.js'

// Fixed pools and deterministic wheel emissions. The rear contacts already
// include local road height, bank and the sideways rotation of the chassis.
export function wheelSpray(){
  const pool=n=>Array.from({length:n},()=>({life:0}))
  const stones=pool(112),puffs=pool(72)
  let random,rock,cloud,grit,dust
  function clear(){
    for(const p of stones)p.life=0
    for(const p of puffs)p.life=0
    random=rng(337);rock=cloud=grit=dust=0
  }
  clear()
  function sample(c,ride,dt){
    const speed=clamp((c.v-1.5)/25,0,1)
    const slip=clamp(c.drift+.75*c.off+.46*c.surge+.43*Math.max(0,c.brake-c.drift)+Math.abs(c.vx)*.027,0,1.45)
    const load=speed*(.55+slip)
    const ca=Math.cos(ride.angle),sa=Math.sin(ride.angle)
    const cs=Math.cos(ride.path.a),sn=Math.sin(ride.path.a)
    // Drag and one short bounce on the actual road triangles. Once the car is
    // well past a stone we can retire it without another ground query.
    for(const p of stones){
      if(p.life<=0)continue
      p.life-=dt
      if(c.s-p.s>13){p.life=0;continue}
      p.x+=p.vx*dt;p.z+=p.vz*dt
      p.s+=(sn*p.vx-cs*p.vz)*dt
      p.d+=(cs*p.vx+sn*p.vz)*dt
      p.vx*=.979;p.vz*=.979;p.vy-=19*dt
      p.y+=p.vy*dt;p.angle+=p.spin*dt
      if(p.vy<0){
        const h=groundY(p.x,p.z,p.s,p.d)
        if(h!==undefined&&p.y<=h+p.size*.32){
          if(p.landed||p.vy>-.9){p.life=0;continue}
          p.y=h+p.size*.32;p.vy*=-.35;p.vx*=.57;p.vz*=.57;p.landed=true
        }
      }
    }
    for(const p of puffs){
      if(p.life<=0)continue
      p.life-=dt;p.x+=p.vx*dt;p.z+=p.vz*dt;p.y+=p.vy*dt
      p.s+=(sn*p.vx-cs*p.vz)*dt;p.d+=(cs*p.vx+sn*p.vz)*dt
      p.vx*=.978;p.vz*=.978;p.vy*=.985
      p.angle+=p.spin*dt
    }
    function emit(p,side,chip){
      const foot=ride.feet[side<0?1:3]
      const width=side*(chip?.12+random()*.18:.063+random()*.137)
      const back=.11+random()*.16
      p.x=foot[0]+ca*width-sa*back;p.z=foot[2]+sa*width+ca*back
      const outward=side*(2.7+random()*(chip?8:3))*(.6+load*.81)-c.tail*2+side*c.surge*(chip?1:5)
      const forward=chip?c.v*(.18+.33*random())-3:random()*2.8+c.v*.094-3.2
      p.vx=ca*outward+sn*forward;p.vz=sa*outward-cs*forward
      p.vy=chip?2.2+random()*(3.8+load*3.4)+forward*ride.path.grade:1.03+random()*(1.7+2.25*slip)+c.surge*1.15
      p.angle=random()*6.28
      const dx=p.x-ride.path.x,dz=p.z-ride.path.z
      p.s=c.s+sn*dx-cs*dz;p.d=c.x+cs*dx+sn*dz
      p.y=(groundY(p.x,p.z,p.s,p.d)??foot[1])+(chip?.06:.108)
      if(chip){
        p.size=(.023+.052*random()**2)*(.77+.28*load)
        p.spin=side*(9+random()*32);p.life=.74;p.landed=false
      }else{
        p.size=(.8+random()*.64)*(.73+load*.41)
        p.strength=(.185+.259*load)*(.77+.37*random())
        p.spin=side*(.5+random()*1.7);p.life=.45
      }
    }
    grit+=dt*c.v*speed*(.46+2.55*slip)
    dust+=dt*speed*(30+23*slip)
    while(grit>=1){
      grit--
      for(const k of [-1,1])emit(stones[rock++%stones.length],k,true)
    }
    while(dust>=1){
      dust--
      for(const k of [-1,1])emit(puffs[cloud++%puffs.length],k,false)
    }
  }
  return {stones,puffs,clear,sample}
}
