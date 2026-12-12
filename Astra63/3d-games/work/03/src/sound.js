let ctx,bus,muted=false
export function startSound(){
  try {
    if(!ctx){
      ctx=new AudioContext()
      bus=ctx.createGain()
      bus.gain.value=muted?0:.36
      bus.connect(ctx.destination)
    }
    if(ctx.state==='suspended')ctx.resume().catch(()=>{})
  }catch{}
}
export function toggle(){
  muted=!muted;startSound()
  if(bus)bus.gain.setTargetAtTime(muted?0:.36,ctx.currentTime,.018)
  if(!muted)chime('coin')
  return !muted
}
function note(hz,delay,duration,volume,end){
  if(!ctx||muted)return
  const time=ctx.currentTime+delay,osc=ctx.createOscillator(),env=ctx.createGain()
  osc.type='sine';osc.frequency.setValueAtTime(hz,time)
  if(end)osc.frequency.exponentialRampToValueAtTime(end,time+duration*.61)
  env.gain.setValueAtTime(.0001,time)
  env.gain.exponentialRampToValueAtTime(volume,time+.012)
  env.gain.exponentialRampToValueAtTime(.0001,time+duration)
  osc.connect(env);env.connect(bus);osc.start(time);osc.stop(time+duration+.05)
}
const tunes={start:[392,523,659],coin:[987.77,1318],gem:[523,659,784,1046,1318],win:[523,659,784,1046,988,1175,1568,2093],land:[523,659],return:[392,330,294],locked:[196,147]}
export function chime(kind,id=1) {
  const root=kind==='gem'?[0,1,1.25,1.5][id]:1
  if(tunes[kind])tunes[kind].forEach((hz,i)=>note(hz*root,i*(kind==='coin'?.05:.114),kind==='coin'?.35:1.28,.28))
  if(kind==='opening'){
    for(const hz of [131,196,262])note(hz,0,1.85,.12,hz*1.51)
    for(const [j,hz] of [523,659,784,1046,1318,1568].entries())note(hz,.22+j*.133,1.4,.18)
  }
  if(kind==='jump')note(230,0,.32,.26,650)
  if(kind==='flock'){
    note(825,0,.294,.225,1480);note(1175,.154,.324,.18,1760)
    for(const [i,h] of [784,988,1175,1568,1976].entries())note(h,.33+i*.108,.76,.13)
  }
  if(kind==='depart'){
    for(const [j,hz] of [294,440].entries()){
      const at=j*.34
      note(hz*.916,at,.96,.36,hz)
      note(hz*1.86,at,.81,.13,hz*2)
      note(hz*.467,at,1.13,.27,hz*.5)
    }
    for(const [j,hz] of [587,740,880,1175].entries())note(hz,.91+j*.14,1.55,.19)
  }
  if(kind==='shell'){
    const h=[330,392,494,587,784][id]
    note(h*.63,0,.29,.29,h);note(h,.054,.67,.26);note(h*2,.083,.42,.11)
    if(id===4)for(const [i,f] of [987,784,1175,1318,1568].entries())note(f,.26+.156*i,1.32,.21)
  }
  if(kind==='whistle'){
    note(1090,0,.24,.19,1650);note(1620,.166,.29,.21,1210)
    note(1046,.9,.33,.22);note(1568,.97,.37,.17)
  }
  if(kind==='greet')for(const [i,hz] of [880,1175,1480,1760,1480,1175].entries())note(hz,.19+i*.14,.216,.174,hz*1.23)
  if(kind==='rescue'){
    note(370,0,.41,.15,220)
    note(220,.28,1.32,.41,554)
    note(440,.33,1.09,.12,1108)
    note(554,.97,.74,.22,659)
  }
  if(kind==='spin')for(const [i,hz] of [659,830,988,1318,1661].entries())note(hz,.08+i*.091,.7,.19)
  if(kind==='lantern'){
    const hz=[523,659,784,880,1046][(id-1)%5]
    note(hz*.5,0,.64,.13,hz)
    for(const k of [1,1.5,2])note(hz*k,.97+k*.07,.94,.17)
  }
  if(kind==='frog'){
    const hz=[392,494,587][id]
    note(hz*.71,0,.13,.32,hz)
    note(hz,.039,.63,.28)
    note(hz*2,.046,.29,.11)
  }
  if(kind==='bloom')for(const [j,hz] of [698,880,1046].entries())note(hz,j*.093,.91,.2)
  if(kind==='fox')for(const [j,hz] of [1175,1397,1760,1397,2093].entries())note(hz,.26+j*.123,1.39,.17)
  if(kind==='whale'){
    note(587,0,.68,.21,880);note(880,.16,.68,.13,1175)
    note(220,.43,1.68,.39,494);note(441,.47,1.2,.106,988)
    note(494,1.41,1.31,.31,277)
  }
  if(kind==='ring')for(const [j,hz] of [784,1175,1568,2093].entries())note(hz,j*.067,.61,.19)
  if(kind==='bell'){
    const hz=[523.25,659.26,784,1046.5][id]
    for(const [j,k] of [1,2.01,3.06,4.16].entries())note(hz*k,0,2.87-j*.52,.49/(j+1))
    note(hz*.5,.036,2.22,.25)
  }
  if(kind==='crown')for(const [j,hz] of [659,988,1318,1568,1976].entries())note(hz,.14+.098*j,.77,.19)
  if(kind==='friend'){
    const base=id===2?1175:988
    note(base,.1,.21,.17,base*1.38)
    note(base*1.23,.26,.2,.16,base*1.52)
    note(base,.41,.36,.16,base*1.89)
  }
  if(kind==='launch'){note(220,0,.88,.28,990);note(330,.16,.72,.21,1490)}
  if(kind==='touch'||kind==='step')note(126,0,.14,kind==='touch'?.26:.095,60)
  if(kind==='splash'){
    note(154,0,.16,.107,77)
    note(377,.028,.14,.087,732)
    note(562,.069,.112,.057,823)
  }
}
