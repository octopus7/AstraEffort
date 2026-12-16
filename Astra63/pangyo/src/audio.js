// Audio is opt-in. Create the context only from a user gesture (including iOS).
export function ambience(){
 let ctx,master,rain,noise,air
 function layer(filterHz,level,duration){
  const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),v=ctx.createGain()
  filter.frequency.value=filterHz;filter.Q.value=.27;source.buffer=noise;v.gain.value=level
  source.connect(filter).connect(v).connect(master)
  source.loop=!duration
  source.start()
  if(duration){
   v.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+duration)
   source.stop(ctx.currentTime+duration)
  }
  return v.gain
 }
 async function enable(){
  if(!ctx){
   ctx=new AudioContext()
   master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination)
   noise=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate)
   const n=noise.getChannelData(0)
   for(let i=0;i<n.length;i++)n[i]=Math.random()*2-1
   layer(390,.065);rain=layer(5200,0);air=layer(1280,0)
  }
  await ctx.resume()
 }
 return {enable,adjust(volume,amount){
  if(!master)return
  master.gain.setTargetAtTime(volume/100,ctx.currentTime,.045)
  rain.setTargetAtTime(amount*.04,ctx.currentTime,.14)
 },breeze(v){
  if(air&&Math.abs(air.value-.15*v)>.001)air.setTargetAtTime(.15*v,ctx.currentTime,.125)
 },shoot(){
  if(!master||master.gain.value<.01)return
  layer(7000,.24,.19);layer(1820,.18,.34)
 },fizz(){
  if(!master||master.gain.value<.01)return
  layer(3200,.33,.27);layer(8300,.12,.98)
 },step(){
  if(master&&master.gain.value>.01)layer(820,.235,.18)
 }}
}
