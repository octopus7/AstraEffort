import {rng} from './physics'

// One normalized tachometer drives both the shift lights and the exhaust.
// Short first gear, progressively smaller drops, long overdrive for boosts.
export function rpm(k,gear,gas){
  const base=gear===1?.16+.26*gas:.54+(gear-2)*.048
  return Math.min(1,base+(1-base)*(k-32*(gear-1))/(gear===6?64:32))
}
export function synth(){
  let ctx,out,live,engine,bass,throat,volume,road,skid,jet,wind
  let on=true,mode='home',last=1,cut=0,full=false,hit=false
  const ramp=(param,value,time=.034)=>param.setTargetAtTime(value,ctx.currentTime,time)
  function bus(to,value=0){
    const g=ctx.createGain()
    g.gain.value=value;g.connect(to)
    return g
  }
  function motor(partials,node){
    const v=ctx.createOscillator()
    v.setPeriodicWave(ctx.createPeriodicWave(new Float32Array(partials.length),Float32Array.from(partials)))
    v.frequency.value=35;v.connect(node);v.start()
    return v.frequency
  }
  function unlock(){
    if(!window.AudioContext)return
    if(!ctx){
      ctx=new AudioContext()
      out=bus(ctx.destination)
      live=bus(out)
      volume=bus(live)
      throat=ctx.createBiquadFilter()
      throat.frequency.value=350;throat.connect(volume)
      engine=motor([0,.6,1,.23,.48,.11,.3,.18,.12,.04,.11,.07,.08],throat)
      bass=motor([0,.54,.22,1,.11,.42,.23,.1],bus(throat,.43))

      // A single loop feeds four resonances. Grains give the tyres a dry,
      // slightly uneven texture even at a steady ground speed.
      const noise=ctx.createBufferSource(),rand=rng(323)
      noise.buffer=ctx.createBuffer(1,44100,22050)
      const samples=noise.buffer.getChannelData(0)
      let grit=0
      for(let i=0;i<samples.length;i++){
        grit=rand()<.009?1:grit*.984
        samples[i]=(rand()*2-1)*(.48+.52*grit)
      }
      noise.loop=true;noise.start()
      function band(q){
        const f=ctx.createBiquadFilter(),level=bus(live)
        f.type='bandpass';f.Q.value=q
        noise.connect(f);f.connect(level)
        return (hz,gain)=>{
          ramp(f.frequency,hz,.043)
          ramp(level.gain,gain)
        }
      }
      road=band(.8);skid=band(3.8);jet=band(1.1);wind=band(.52)
    }
    if(ctx.state==='suspended')ctx.resume()
  }
  function state(next){
    mode=next
    if(next==='count'){last=1;cut=0;hit=full=false}
    if(!ctx)return
    ramp(out.gain,on&&next!=='pause'?.34:0,.012)
    ramp(live.gain,next==='count'||next==='run'?1:0,.018)
  }
  function note(f,end=f,level=.28,duration=.26){
    if(!ctx||!on)return
    const wave=ctx.createOscillator(),g=bus(out),t=ctx.currentTime
    wave.frequency.value=f
    wave.frequency.exponentialRampToValueAtTime(end,t+duration*.64)
    wave.connect(g)
    g.gain.linearRampToValueAtTime(level,t+.004)
    g.gain.exponentialRampToValueAtTime(.0001,t+duration)
    wave.start(t);wave.stop(t+duration)
    wave.onended=()=>g.disconnect()
  }
  function tick(c,gear,rev,gas){
    if(!ctx)return
    if(gear>last&&gas)cut=c.t+.093
    if(c.charge===1&&!full)note(980,1560,.22,.19)
    if(c.hit&&!hit)note(133,35,.57,.28)
    last=gear;full=c.charge===1;hit=c.hit>0
    const power=gas*(c.t<cut?.18:1),speed=Math.min(1,c.v/50)
    const spin=14+rev*87+1.45*Math.sin(c.t*33)+c.drift*6
    ramp(engine,spin,.044);ramp(bass,spin*.497,.061)
    ramp(throat.frequency,290+rev*420+power*790)
    ramp(volume.gain,.24+.17*rev+.23*power,.018)
    const slip=Math.max(c.drift,c.brake*.48,Math.abs(c.vx)*.022)
    road(540+1150*speed+510*c.off,Math.sqrt(speed)*(.34+.69*c.off+.27*slip))
    skid(1170+slip*560+180*Math.sin(c.t*26),.96*slip*Math.min(1,c.v/12))
    wind(160+230*speed,.38*speed*speed+.66*c.off*speed+2.4*c.hit)
    jet(560+2850*c.boost,1.07*c.surge)
  }
  return {unlock,tick,note,state,toggle(){
    unlock();on=!on
    if(ctx)ramp(out.gain,on&&mode!=='pause'?.34:0,.012)
    return on
  }}
}
