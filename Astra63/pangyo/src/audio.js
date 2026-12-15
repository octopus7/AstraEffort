export function audio(ctx){
 const gain=ctx.createGain();gain.gain.value=0;gain.connect(ctx.destination)
 const noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate)
 const n=noise.getChannelData(0)
 for(let i=0;i<n.length;i++)n[i]=Math.random()*2-1
 function rumble(cut,level,duration){
  const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),v=ctx.createGain()
  filter.frequency.value=cut;filter.Q.value=.27;src.buffer=noise;v.gain.value=level
  src.connect(filter).connect(v).connect(gain)
  src.loop=!duration
  src.start()
  if(duration){v.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+duration);src.stop(ctx.currentTime+duration)}
 }
 function tone(hz,end,vol,duration,delay=0,type='sine'){
  const t=ctx.currentTime+delay,osc=ctx.createOscillator(),amp=ctx.createGain()
  osc.type=type;osc.frequency.setValueAtTime(hz,t);osc.frequency.exponentialRampToValueAtTime(end,t+duration)
  amp.gain.setValueAtTime(0,t);amp.gain.linearRampToValueAtTime(vol,t+.012);amp.gain.exponentialRampToValueAtTime(.0001,t+duration)
  osc.connect(amp).connect(gain);osc.start(t);osc.stop(t+duration+.02)
 }
 rumble(550,.095);rumble(5700,.023)
 return {
  volume(v){gain.gain.setTargetAtTime(v/100,ctx.currentTime,.035)},
  play(id){
   if(id==='step'){rumble(970,.29,.19);tone(115,52,.078,.16)}
   if(id==='pulse'){tone(530,68,.16,.28,0,'triangle');rumble(5000,.11,.09)}
   if(id==='break'){rumble(1000,.7,.65);tone(160,24,.26,.5)}
   if(id==='confirm'){tone(659,659,.088,.49);tone(988,988,.077,.62,.154)}
   if(id==='alarm'){tone(415,370,.1,.5);tone(415,370,.08,.5,.24)}
   if(id==='hurt'){tone(87,35,.32,.4);rumble(1400,.44,.29)}
   if(id==='bus'){tone(293,293,.1,1.4);tone(370,370,.07,1.32);rumble(224,.47,6)}
  }
 }
}
