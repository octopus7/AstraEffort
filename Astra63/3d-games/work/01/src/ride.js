import {road,clamp} from './physics.js'
import {groundY,onGround} from './surface.js'

export const axle=1.445,track=1.041,radius=.48
export function createRide(){
  const feet=Array.from({length:4},()=>[0,0,0])
  let cx,cz,cs,sn,s0,d0,forward,lateral
  let speed=0,lift=0,heave=0,sink=0,pitch=0,nod=0
  const ride={feet,point,sample,base:0,spin:0,rear:0}
  function point(x,z,out){
    const s=s0-x*lateral-z*forward,d=d0+x*forward-z*lateral
    out[0]=cx+cs*x-sn*z
    out[2]=cz+sn*x+cs*z
    out[1]=groundY(out[0],out[2],s,d)??onGround(s,d)[1]
    return out
  }
  function sample(c,dt,offset=0){
    const path=road(c.s,c.x),yaw=c.yaw+offset
    ride.path=path;ride.angle=path.a+yaw
    cx=path.x;cz=path.z;cs=Math.cos(ride.angle);sn=Math.sin(ride.angle)
    s0=c.s;d0=c.x;forward=Math.cos(yaw);lateral=Math.sin(yaw)
    for(let i=0;i<4;i++)point(i<2?-track:track,i%2?axle:-axle,feet[i])
    const fl=feet[0][1],rl=feet[1][1],fr=feet[2][1],rr=feet[3][1]
    const base=(fl+rl+fr+rr)*.25
    const grade=Math.atan2(fl+fr-rl-rr,4*axle)
    const bank=Math.atan2(fr+rr-fl-rl,4*track)
    if(!dt){
      speed=lift=heave=sink=pitch=nod=ride.spin=ride.rear=0
    }else{
      // A damped spring absorbs changes in vertical speed at crests. Pitch
      // responds to actual acceleration, including boost and brake release.
      const vertical=(base-ride.base)/dt
      const acceleration=clamp((c.v-speed)/dt,-27,20)
      const rough=(Math.sin(c.s*2.41)*.011+Math.sin(c.s*.78)*.012)*(1+c.off*1.8)
      sink+=.48*(lift-vertical)+dt*(420*(rough-heave)-25*sink)
      heave=clamp(heave+sink*dt,-.041,.065)
      nod+=dt*(235*(.00124*acceleration-pitch)-20*nod)
      pitch+=nod*dt
      lift=vertical;speed=c.v
      const turn=c.v*dt/radius
      ride.spin-=turn
      ride.rear-=turn*(1-c.drift*.94)
    }
    ride.base=base;ride.pitch=grade+pitch;ride.roll=bank+c.roll*.79;ride.heave=heave
  }
  return ride
}
