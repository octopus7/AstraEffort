// Seats are registered at the same local transforms that place their wooden slats.
export const seats=[]
export function benchPose(point,front,width){
  const [x,,z]=point,fx=front[0]-x,fz=front[2]-z,water=z< -23
  const dock=x>26
  const yaw=dock?Math.atan2(x-50.5,z+4):water?Math.atan2(x-.42,28.75):Math.atan2(-fx,-fz)
  seats.push({x,z,fx,fz,width,yaw,pitch:dock?.326:water?.267:.097,water,dock})
}
function nearby(p){
  for(let seat of seats){
    const {x,z,fx,fz,width}=seat
    const dx=p.x-x,dz=p.z-z,d=dx*fx+dz*fz,lateral=dx*fz-dz*fx
    if(d<.27||d>1.83||Math.abs(lateral)>width*.5+.281)continue
    const facing=dx*Math.sin(p.yaw)+dz*Math.cos(p.yaw)
    if(facing>-.25||d<.85)return seat
  }
}
const ease=u=>u*u*(3-2*u)
export class Rest {
  seated=false
  motion=null
  ready=false
  constructor(p,button,mobile,audio){
    this.p=p;this.button=button;this.text=button.querySelector('span')
    this.mobile=mobile;this.audio=audio
  }
  hint(state){
    if(this.state===state)return
    this.state=state
    if(state)this.text.textContent=state
    this.button.hidden=!state
  }
  toggle(){
    if(this.motion)return
    const p=this.p,seat=this.seated?this.seated:nearby(p)
    if(!seat)return
    const enter=!this.seated
    if(enter){
      this.anchor={...p,y:1.61}
      this.seated=seat
      this.ready=false
    }
    const target=enter?{x:seat.x+seat.fx*.078,y:1.186,z:seat.z+seat.fz*.078,yaw:seat.yaw,pitch:seat.pitch}
      :{...this.anchor,yaw:p.yaw,pitch:p.pitch}
    const angle=target.yaw-p.yaw
    this.motion={from:{...p},target,turn:Math.atan2(Math.sin(angle),Math.cos(angle)),time:0,enter}
    this.hint('')
    document.body.classList.toggle('resting',enter)
    this.audio.shift?.()
  }
  update(dt,moving,option){
    if(this.motion){
      const m=this.motion,p=this.p
      const u=Math.min(1,(m.time+=dt)/(m.enter?.785:.493)),v=ease(u)
      for(let k of ['x','y','z','pitch'])p[k]=m.from[k]+(m.target[k]-m.from[k])*v
      p.yaw=m.from.yaw+v*m.turn
      if(u>=1){
        this.motion=null
        if(!m.enter)this.seated=false
        this.hold=2.78
      }
      return true
    }
    if(this.seated){
      if(!moving)this.ready=true
      if(moving&&this.ready)this.toggle()
      else this.hint(this.mobile||(this.hold-=dt)>0?'Stand':'')
      return true
    }
    this.hint(option||(nearby(this.p)?'Sit':''))
    return false
  }
}
