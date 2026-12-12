// Ambient sound is synthesized locally and starts only on a user gesture.
export function soundscape(){
  let ac,master,noise,hum,street,next=0,stepAt=0,enabled=false
  function layer(type,hz,q,level,loops=true){
    const source=ac.createBufferSource(),tone=ac.createBiquadFilter(),amp=ac.createGain()
    source.buffer=noise;source.loop=loops
    tone.type=type;tone.frequency.value=hz;tone.Q.value=q
    amp.gain.value=level
    source.connect(tone).connect(amp).connect(master)
    source.start()
    return {source,tone,amp}
  }
  function prepare(){
    ac=new AudioContext()
    master=ac.createGain()
    master.gain.value=0
    master.connect(ac.destination)
    noise=ac.createBuffer(2,ac.sampleRate*7,ac.sampleRate)
    for(let c=0;c<2;c++){
      const a=noise.getChannelData(c)
      for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
    }
    street=layer('lowpass',391,.62,.113)
    layer('bandpass',1290,.42,.009)
    layer('lowpass',97,.87,.32)
    hum=ac.createGain()
    const compressor=ac.createOscillator()
    compressor.frequency.value=99.8
    hum.gain.value=.002
    compressor.connect(hum).connect(master)
    compressor.start()
  }
  function bell(t){
    for(const [j,hz] of [659.25,554.37,493.88,329.63].entries()){
      const at=t+j*.279
      for(const mul of [1,2.01,3.99]){
        const osc=ac.createOscillator(),gain=ac.createGain()
        osc.frequency.value=hz*mul
        gain.gain.setValueAtTime(0,at)
        gain.gain.linearRampToValueAtTime(.028/(mul*mul),at+.018)
        gain.gain.exponentialRampToValueAtTime(.00001,at+1.55)
        osc.connect(gain).connect(master)
        osc.start(at);osc.stop(at+1.65)
      }
    }
  }
  function update(view,speed) {
    if(!enabled)return
    const t=ac.currentTime
    const near=Math.max(0,1-Math.hypot(Math.abs(view.x)-1.4,view.z+.3)/5)
    hum.gain.setTargetAtTime(.001+near*.008,t,.1)
    street.tone.frequency.setTargetAtTime((view.level==='hall'?143:395)+89*Math.sin(t*.215)+50*Math.sin(t*.76),t,.4)
    if(t>next){bell(t+.24);next=t+68}
    if(speed>.6&&t>stepAt) {
      const step=layer('lowpass',view.level==='stairs'?990:595,.64,0,false)
      step.amp.gain.linearRampToValueAtTime(.103,t+.013)
      step.amp.gain.exponentialRampToValueAtTime(.00001,t+.158)
      step.source.stop(t+.18)
      stepAt=t+Math.max(.27,.798/speed)
    }
  }
  async function toggle(){
    if(!ac)prepare()
    if(!enabled){
      await ac.resume()
      master.gain.setTargetAtTime(.73,ac.currentTime,.14)
    }else{
      master.gain.setTargetAtTime(0,ac.currentTime,.048)
      setTimeout(()=>{if(!enabled)ac.suspend()},330)
    }
    enabled=!enabled
    return enabled
  }
  document.addEventListener('visibilitychange',()=>{
    if(!enabled)return
    if(document.hidden)ac.suspend()
    else ac.resume()
  })
  return {update,toggle}
}
