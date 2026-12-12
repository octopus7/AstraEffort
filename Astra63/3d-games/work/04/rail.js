import {echoes} from './hanabi.js'
export const TRACK_Z=-38.9, PIER_Z=-28.42
export const carSpacing=13.8
export function trainAt(time){
  const pass=Math.floor((time+11)/22)
  const t=time-22*pass
  const dir=pass%2?-1:1
  return {x:t*10.1*dir,dir,pass,z:TRACK_Z}
}


// The night boat turns beyond both ends of the canal, crossing between trains.
export function ferryAt(time){
  const pass=Math.floor((time+12.5)/44),dir=pass%2?-1:1
  return {x:(time-9.5-44*pass)*3.65*dir,z:-35.5,dir}
}

// Shared train position drives pan, attenuation, expansion-joint beats, and pitch.
// The five near-field sources are silent outside the north side of the neighborhood.
export class WaterfrontSound {
  constructor(mix){
    this.mix=mix
    this.echoes=echoes(mix)
    this.nodes=[]
    this.joints=Array(5).fill(-1)
    this.shore=mix.gain(mix.locals,0)
    this.motor=mix.pan(mix.locals,0)
    this.ferry=mix.gain(this.motor,0)
    this.lap=0
    // Uncorrelated sections of the same bank, on either side of its nearest point.
    this.bank=[-1,1].map(s=>{
      const p=mix.pan(this.shore,0)
      mix.hiss(p,482,.115,1.17+.12*s)
      mix.hiss(p,2343,.039,.73-.07*s)
      return p
    })
    for(let i=-2;i<=2;i++){
      const pan=mix.pan(mix.locals,0),level=mix.gain(pan,0)
      const axle=mix.hiss(level,318,.252,1.1+i*.021)
      const whirr=mix.hiss(level,1504,.064,.78-i*.027)
      const note=mix.ctx.createOscillator()
      note.type='triangle'
      note.frequency.value=102
      note.connect(mix.gain(level,.035))
      note.start()
      const traction=mix.ctx.createOscillator()
      traction.type='triangle'
      traction.frequency.value=373
      traction.connect(mix.gain(level,.016))
      traction.start()
      this.nodes.push({pan,level,note,axle,whirr,traction})
    }
  }
  rest(){
    const t=this.mix.ctx.currentTime
    for(const output of [this.ferry,...this.nodes.map(n=>n.level)])output.gain.setTargetAtTime(0,t,.128)
  }
  update(x,z,yaw,time,t){
    const {mix,nodes}=this,{x:trainX,dir,pass}=trainAt(time)
    const dx=trainX-x,dz=TRACK_Z-z,side=Math.cos(yaw),fore=Math.sin(yaw)
    if(z< -8)for(const ring of this.echoes)ring(x,z,side,fore,time,t)
    const foam=Math.max(0,1-(z-PIER_Z)/13)
    if(foam||this.shore.gain.value>.00001)for(let i=0;i<2;i++)
      this.bank[i].pan.setTargetAtTime(.717*fore+(i?1:-1)*side*(.31+.249*foam),t,.094)
    this.shore.gain.setTargetAtTime(foam*(.58+.24*Math.sin(t*1.44)+.13*Math.sin(t*.78)),t,.17)
    let spread=0,weight=0
    for(let i=0;i<5;i++){
      const {pan,level,note,traction}=nodes[i]
      const carX=dx+dir*(i-2)*carSpacing
      const distance=Math.hypot(carX,dz,3.5)
      const vol=Math.max(0,1-(distance-10)/29)**2
      const field=(side*carX-fore*dz)/distance*.91
      spread+=field*vol;weight+=vol
      if(vol>0||level.gain.value>1e-5){
        pan.pan.setTargetAtTime(field,t,.054)
        level.gain.setTargetAtTime(vol*.84,t,.089)
        const ratio=1-dir*.031*carX/distance
        note.frequency.setTargetAtTime(102*ratio+(i%2)*.37,t,.076)
        traction.frequency.setTargetAtTime((371+i*.61)*ratio,t,.085)
        // A pair of wheelsets crosses a joint every 6.66 metres.
        const joint=Math.floor((trainX+(i-2)*dir*carSpacing)/6.66)
        if(joint!==this.joints[i]&&vol>.023){
          mix.burst(level,t+.001,208,.62,.243)
          mix.burst(level,t+.118,315,.52,.19)
          mix.tone(level,86,t,.062,.352,.58)
          mix.tone(level,122,t+.118,.051,.25,.69)
          mix.burst(level,t+.005,1343,.217,.16)
          mix.burst(level,t+.12,1093,.16,.159)
        }
        this.joints[i]=joint
      }
    }
    const boat=ferryAt(time),aft=boat.x-boat.dir*1.86-x,water=boat.z-z
    const radius=Math.hypot(aft,water),gain=Math.max(0,1-(radius-7)/17)**2*Math.min(foam*2.5,1)
    if(gain>0||this.engine){
      const bus=this.ferry
      if(!this.engine){
        this.engine=[mix.hiss(bus,617,.136,1.21),mix.hiss(bus,2193,.057,.757)]
        for(const [hz,v] of [[79,.04],[160,.02],[241,.009]]){
          const hum=mix.ctx.createOscillator()
          hum.frequency.value=hz
          hum.connect(mix.gain(bus,v))
          hum.start()
          this.engine.push(hum)
        }
      }
      const pan=.826*(aft*side-water*fore)/Math.hypot(radius,2.94)
      this.motor.pan.setTargetAtTime(pan,t,.064)
      bus.gain.setTargetAtTime(gain*(.768+.061*Math.sin(time*17.53)+.034*Math.cos(time*31)),t,.127)
      const pitch=1-.011*boat.dir*aft/radius+.006*Math.sin(time*2.61)
      for(let j=2;j<5;j++)this.engine[j].frequency.setTargetAtTime((81*(j-1)-2)*pitch,t,.053)
      if(gain>.022&&t>this.lap){
        const u=Math.random()
        mix.burst(bus,t+.01,416+u*346,.35,.537)
        mix.burst(bus,t+.176,2197,.092,.455)
        mix.tone(bus,325+u*235,t+.13,.014,.103,1.44)
        this.lap=t+.362+u*.417
      }
      if(!gain&&bus.gain.value<.00001){
        this.engine.forEach(s=>s.stop())
        this.engine=null
      }
    }
    return {pass,center:trainX,dir,power:weight,pan:spread/(weight+.0001),shore:foam,boat:boat.x,hull:gain}
  }
}

