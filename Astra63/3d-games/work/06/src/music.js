// A 16-beat phrase lasts ten seconds at 96 bpm. Each additional self supplies
// a new part over the same four-bar progression. No external samples.
const pitches=[
  [50,57,62,65,69,76], [46,53,58,62,65,72],
  [48,55,60,64,67,74], [45,52,57,62,64,69],
  [53,60,65,69,72,79], [48,55,60,64,67,74],
  [46,53,58,62,65,72], [45,52,57,61,64,67]
]
export function soundscape(off) {
  let ctx,out,room,bus,muted=off,beat=0,next=0,paused=false
  function start() {
    if(muted) return
    try {
      if(!ctx) {
        ctx=new (window.AudioContext||window.webkitAudioContext)()
        out=ctx.createGain();out.gain.value=.63
        const comp=ctx.createDynamicsCompressor()
        out.connect(comp).connect(ctx.destination)
        const delay=ctx.createDelay(.8),gain=ctx.createGain(),filter=ctx.createBiquadFilter()
        room=ctx.createGain();room.gain.value=.24
        filter.frequency.value=2350;delay.delayTime.value=.46;gain.gain.value=.29
        room.connect(delay).connect(filter).connect(out)
        filter.connect(gain).connect(delay)
        restart()
      }
      if(ctx.state==='suspended') ctx.resume().catch(()=>{})
    } catch {ctx=undefined}
  }
  function restart() {
    if(!ctx) return
    const old=bus
    if(old) {
      old.gain.setTargetAtTime(.0001,ctx.currentTime,.07)
      setTimeout(()=>old.disconnect(),600)
    }
    bus=ctx.createGain();bus.connect(out);bus.connect(room)
    next=ctx.currentTime+.06;beat=0
  }
  function note(hz,time,hold,amp,wave='sine',attack=.012,to=bus) {
    if(!ctx || muted) return
    const src=ctx.createOscillator(),env=ctx.createGain()
    src.type=wave;src.frequency.value=hz
    env.gain.setValueAtTime(.0001,time)
    env.gain.exponentialRampToValueAtTime(amp,time+attack)
    env.gain.exponentialRampToValueAtTime(.0001,time+hold)
    src.connect(env).connect(to)
    src.start(time);src.stop(time+hold+.025)
  }
  const hz=n=>440*2**((n-69)/12)
  function chime(n,t,g=.12,d=2.15) {
    note(hz(n),t,d,g)
    note(hz(n)*2.002,t,d*.65,g*.36)
    note(hz(n)*4.19,t,d*.33,g*.088)
  }
  function strike(p,t){
    const tones=[.5,1,1.196,1.504,2,2.522,3.019,3.985,4.354,5.412]
    tones.forEach((f,i)=>note(p*f,t,7-.46*i,[.133,.19,.08,.12,.144,.092,.067,.068,.038,.02][i],'sine',.009,out))
  }
  function update(parts,final=false) {
    if(!ctx||muted||paused||ctx.state!=='running')return
    if(next<ctx.currentTime-.3) next=ctx.currentTime+.04
    while(next<ctx.currentTime+.2) {
      const t=Math.max(next,ctx.currentTime+.003),j=beat%8,k=Math.floor(beat/8)%8
      const chord=pitches[k]
      if(j===0) {
        // Warm pendulum bass and a soft detuned harmonium.
        for(const tone of [0,2,3]) {
          const root=hz(chord[tone]-12)
          note(root,t,4.1,.074,'sine',.4)
          note(root*.997,t,3.7,.024,'triangle',.28)
        }
      }
      if(j%2===0) note(j%4?710:845,t,.052,.027,'triangle',.003)
      const melody=[[4,-1,-1,3,-1,2,-1,-1],[3,-1,4,-1,-1,-1,2,1],[-1,3,4,-1,5,-1,-1,-1],[4,-1,-1,-1,2,-1,-1,-1]][k%4][j]
      if(melody>=0) chime(chord[melody]+(k===5?12:0),t,.073)
      if(parts>=1||final) {
        // Plucked strings
        const f=hz(chord[[1,2,3,2,4,2,3,2][j]])
        note(f,t,1.52,.047,'triangle',.005)
        note(2*f,t,.5,.011)
      }
      if((parts>=2||final) && [0,3,6].includes(j)) {
        // Bowed cello counterpoint
        const f=hz(chord[j===3?2:j===6?1:0]-12)
        note(f,t,1.85,.092,'triangle',.16)
        note(f*2.006,t,1.4,.023,'sine',.17)
      }
      if((parts>=3||final)&&j%4===2) chime(chord[j===2?3:4]+12,t,.051,2.6)
      next+=.3125;beat++
    }
  }
  function fx(type,data) {
    if(!ctx||muted) return
    const t=ctx.currentTime+.006
    switch(type) {
      case 'arm': case 'sync': case 'cancel': case 'undo': case 'saved':
        restart()
        for(let i=0;i<3;i++) note(hz(84+(type==='saved'?i*4-8:-i*5)),t+i*.046,.31,.067)
        break
      case 'on':chime(66+data*3,t,.092,.84);break
      case 'gear':[74,81,86].forEach((n,i)=>chime(n,t+i*.075,.15,1.55));break
      case 'ride': for(let i=0;i<6;i++) note(140+i*29,t+i*.11,.145,.049,'triangle');break
      case 'step': note(data===1?99:136,t+.035,.126,.074,'triangle',.005);break
      case 'win':
        if(data) {
          restart()
          for(const [time,h] of [[.24,220],[1.78,293.66],[3.25,329.62],[4.77,440]]) strike(h,t+time)
        } else [62,69,74,77,81].forEach((n,i)=>chime(n,t+.107*i,.14))
        break
      case 'tap': note(535,t,.112,.07);break
    }
  }
  return {start,update,fx,restart,toggle(value){
    muted=value
    if(!muted)start()
    if(ctx)out.gain.setTargetAtTime(muted?0:.63,ctx.currentTime,.02)
  },pause(value) {
    paused=value
    if(!ctx)return
    if(value)ctx.suspend().catch(()=>{})
    else start()
  }}
}
