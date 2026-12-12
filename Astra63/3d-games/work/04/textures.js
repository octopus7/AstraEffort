// Procedural mono textures. Prepare the short impulses once per context.
// Long beds have staggered loop lengths and no DC terms.
const rnd=Math.random, tau=Math.PI*2
const rand=(lo,hi)=>lo+(hi-lo)*rnd()
const white=()=>rnd()*2-1
function layer(c,seconds,fill,channels=1){
  const b=c.createBuffer(channels,Math.round(seconds*c.sampleRate),c.sampleRate)
  for(let i=0;i<channels;i++)fill(b.getChannelData(i),c.sampleRate,i)
  return b
}
function drop(dst,sr,start,freq,v,life,wet){
  const ofs=Math.round(start*sr),n=Math.floor(life*sr),rate=freq/sr
  let phase=0,lp=0
  for(let j=0;j<n;j++){
    const i=(j+ofs)%dst.length,t=j/n
    phase+=rate*(1+wet*t)
    lp+=.42*(white()-lp)
    dst[i]+=v*Math.min(j/9,1)*Math.exp(-6.1*t)*(1.03*lp+Math.sin(phase*tau)*(.21+.18*wet))
  }
}
export function showers(c,duration){
  return layer(c,duration,(d,sr)=>{
    // Diffuse impacts interspersed with fewer low, resonant drops.
    for(let i=0;i<duration*131;i++)
      drop(d,sr,rnd()*duration,rand(1550,6840),rand(.009,.067),rand(.011,.051),rand(.02,.34))
    for(let i=0;i<duration*9;i++)
      drop(d,sr,rnd()*duration,rand(673,2700),rand(.016,.091),rand(.027,.12),rand(.25,.96))
  })
}
export function kitchen(c){
  return layer(c,4.23,(d,sr)=>{
    for(let i=0;i<625;i++){
      const at=rnd()*4.23
      drop(d,sr,at,rand(2440,6511),rand(.014,.203)*(.8+.48*Math.sin(at*3)),rand(.006,.031),.08)
    }
  })
}
// A single pour is cached on the first visit. The cup resonance rises as it fills.
export function coffee(c){
  return layer(c,5.321,(d,sr)=>{
    for(let i=0;i<d.length;i++){
      const t=i/sr,p=tau*t
      const speed=p*87.6+.76*Math.sin(4.31*p)+.067*Math.sin(1.78*p)
      const amp=Math.max(0,Math.min(1,(t-.117)*11,(5.022-t)*14))
      d[i]=amp*(.011*Math.sin(speed)+.006*Math.sin(speed*2)+.004*Math.sin(speed*3)+.004*white())
    }
    for(let t=.679;t<5.21;t+=rand(.009,.041)){
      const full=(t-.679)/4.53
      drop(d,sr,t,rand(421,687)+421*full,rand(.043,.096),rand(.053,.127),.55)
    }
  })
}
// Bubbles arrive in small clusters as the stream hits the cup. Higher partials enter as it fills.
export function pour(c){
  return layer(c,3.12,(d,sr)=>{
    for(let t=.025;t<2.715;t+=rand(.004,.017)){
      const u=t/2.715,amp=rand(.029,.073)*Math.min(1,t*12,(2.715-t)*8)
      drop(d,sr,t,rand(415,1360)*(1+u*.57),amp,rand(.035,.099),rand(.36,1.24))
      if(rnd()<.17)drop(d,sr,t,rand(233,402)+u*208,amp*1.171,.107,1.07)
    }
    drop(d,sr,2.812,513,.109,.099,1.73)
    drop(d,sr,2.954,787,.081,.114,1.51)
  })
}
export function grain(c){
  return layer(c,3,(d,sr)=>{for(let i=0;i<d.length;i++)d[i]=white()})
}
export function reflection(c){
  return layer(c,.63,(d,sr,ch)=>{
    let soft=0
    for(let i=Math.floor(.019*sr);i<d.length;i++){
      soft+=.39*(white()-soft)
      d[i]=soft*Math.exp(-i/sr*10)
    }
    for(let t of [.025,.041,.073,.095])d[Math.round((t+ch*.004)*sr)]+=rand(2,3.1)
  },2)
}
function shoe(c,surface,variant){
  const iron=surface=='iron',wet=surface=='puddle',hard=surface=='tile'||iron,stone=surface=='stone',wood=surface=='wood'
  return layer(c,.43,(d,sr)=>{
    const toe=rand(.083,.126),skid=rand(.115,.171),power=rand(.86,1.18)
    let lo=0,mid=0,body=0,hi=0,air=0,lap=0,rough=0
    // Distinct heel, weight transfer and toe release, with filtered noise instead of a pitched click.
    for(let i=0;i<d.length;i++){
      const t=i/sr,v=white()
      lo+=.044*(v-lo);mid+=.167*(v-mid);body+=.078*(lo-body)
      hi+=.47*(v-hi);air+=.7*(v-air)
      const heel=Math.min(t*(stone?74:104),1)*Math.exp(-27*t)
      const weight=Math.max(0,t-toe),roll=Math.min(1,weight*86)*Math.exp(-34*weight)
      const scrape=Math.exp(-(((t-skid)/.058)**2))
      const impact=.77*heel+.68*roll
      d[i]=power*(impact*(1.21*body+.215*(mid-lo))+(heel*.042+scrape*.037)*(hi-mid)+.026*scrape*(air-hi))
      if(stone){
        // A rubber sole scrapes across gritty flagstones. The step then rolls onto the toe.
        lap+=.085*(mid-lap)
        rough+=.155*(v-rough)
        const grit=1+.321*Math.sin(t*182+variant)+.22*Math.sin(t*535+skid*91)
        const drag=Math.exp(-(((t-skid+.013)/.069)**2))*grit
        d[i]=power*((1.03*body+.163*(rough-lap))*(heel+.43*roll)+.114*drag*(rough-lap)+.022*scrape*(air-hi))
      }
      if(hard){
        // The rubber toe lands gradually. The tile rings briefly after the heel touches down.
        const load=Math.min(t*77,1)*Math.exp(-20*t)
        const sole=Math.min(weight*45,1)*Math.exp(-22*weight)
        const f=119+variant*8
        const tap=u=>Math.sin(tau*u*(f+58*Math.exp(-u*34)))*Math.exp(-31*u)*Math.min(1,240*u)
        const press=(load+.55*sole)*(.74*body+.072*(mid-lo))
        const drag=scrape*(.026*(mid-lo)+.009*(hi-mid))
        d[i]=power*(press+drag+.046*tap(t)+.021*tap(weight))
      }
    }
    if(iron){
      // A rubber sole damps the casting, then nudges the loose rim back onto its seat.
      for(let i=0;i<d.length;i++)d[i]*=.84
      for(const [delay,amp] of [[.004,1],[.046,.33],[toe,.47]]){
        const start=Math.floor(delay*sr)
        for(const [f,v,k] of [[141,.084,22],[309,.047,17],[502,.035,20],[929,.023,33],[1547,.019,39]]){
          const hz=(f+variant*1.19)*tau/sr
          for(let j=0;j<d.length-start;j++)d[start+j]+=Math.sin(j*hz)*amp*v*Math.min(j*610/sr,1)*Math.exp(-k*j/sr)
        }
      }
      for(let j=0;j<21;j++)drop(d,sr,rand(.024,.195),rand(1131,3418),.027,.057,.85)
    }else if(wood){
      // A short two-mode resonance under the sole, with a second tap as weight rolls forward.
      const f=[121,142,133,152,127][variant],h=f*2.36
      for(let j=0;j<d.length;j++){
        const t=j/sr,roll=Math.max(0,t-toe)
        const board=u=>(Math.sin(tau*f*u)*.049+Math.sin(tau*h*u)*.028)*Math.exp(-31*u)*Math.min(1,u*353)
        d[j]=d[j]*.62+board(t)+board(roll)*.56
      }
      for(let u of [.009,toe])drop(d,sr,u,rand(546,758),.049,.071,.014)
    }else if(stone){
      for(let j=0;j<9;j++)drop(d,sr,rand(.036,.201),rand(862,2410),rand(.009,.031),rand(.018,.061),.087)
    }else if(!hard){
      for(let j=0;j<(wet?55:13);j++){
        const time=rand(.015,wet?.238:.124)
        drop(d,sr,time,rand(790,4720),rand(.007,wet?.047:.023),rand(.013,.065),rand(.21,1.18))
      }
      if(wet){
        for(let j=0;j<4;j++)drop(d,sr,rand(.023,.18),rand(521,1301),rand(.033,.078),rand(.051,.126),rand(.8,1.98))
      }
    }else{
      const f=variant%2?827:909
      drop(d,sr,.012,f,.031,.11,.014)
      drop(d,sr,toe,f*1.54,.014,.078,.035)
    }
  })
}
// The toe lifts a thin sheet of water. Small beads land later than the heel slap.
export function release(c){
  return layer(c,.42,(d,sr)=>{
    for(let j=0;j<32;j++){
      const t=rand(.054,.195)
      drop(d,sr,t,rand(738,2913),rand(.013,.054),rand(.023,.083),rand(.31,.96))
    }
    for(let j=0;j<19;j++){
      const t=rand(.162,.356)
      drop(d,sr,t,rand(620,3073),rand(.014,.062),rand(.023,.063),rand(.46,1.41))
    }
    for(let t of [.064,.104,.198,.259])drop(d,sr,t,rand(375,681),.066,.095,1.51)
  })
}
export function footsteps(c){
  return Object.fromEntries(['puddle','street','tile','stone','wood','iron'].map(a=>[a,Array.from({length:5},(_,i)=>shoe(c,a,i))]))
}
// Fine spray over a hollow chamber, punctuated by clusters of trapped air.
export function runoff(c){
  return layer(c,3.71,(d,sr)=>{
    for(let i=0;i<1484;i++){
      const t=rnd()*3.71
      drop(d,sr,t,rand(1117,4733),rand(.006,.041),rand(.013,.095),rand(.18,.71))
    }
    for(let i=0;i<34;i++){
      const t=rnd()*3.71,f=rand(192,635)
      for(let j=0;j<5;j++)drop(d,sr,t+j*.027,f*rand(.77,1.19),rand(.016,.071),rand(.072,.21),rand(.43,1.72))
    }
  })
}
// A small voiced call with a rising nasal onset, an open vowel and a falling tail.
export function call(c){
  return layer(c,.632,(d,sr)=>{
    let phase=0,hiss=0
    for(let i=0;i<d.length;i++){
      const t=i/sr
      const f=491+224*Math.exp(-(((t-.193)/.116)**2))-197*t+14*Math.sin(t*43)
      phase+=tau*f/sr
      const shape=Math.exp(-(((t-.242)/.161)**2))
      const voice=Math.sin(phase+.42*Math.sin(phase))+.4*shape*Math.sin(2*phase)+.135*Math.sin(3*phase)+.095*Math.sin(5*phase)
      hiss+=.33*(white()-hiss)
      d[i]=(voice+.21*hiss)*Math.min(1,t*16,(.632-t)*9)*(.142+shape*.84)
    }
  })
}
// Two breaths per loop. The pulse train and all pitch modulation close on whole cycles.
export function purr(c){
  return layer(c,4,(d,sr)=>{
    let air=0
    for(let i=0;i<d.length;i++){
      const t=tau*i/sr,breath=Math.sin(.5*t)
      const a=24.5*t+1.86*breath+.086*Math.sin(3*t)+.09*Math.sin(7.25*t)
      const pulse=1/(1+5*(1-Math.cos(a)))
      air+=.19*(white()-air)
      const hum=.22*Math.sin(a*2)+.38*Math.sin(4*a)+.26*Math.sin(5*a+.73)+.16*Math.sin(7*a)
      d[i]=(.29+.71*Math.abs(breath))*(hum*(.52+pulse)+air*(.14+1.79*pulse))
    }
  })
}
export function electricPiano(c){
  // A single middle octave tine with independently decaying partials and slow beating.
  return layer(c,3.35,(d,sr)=>{
    for(let i=0;i<d.length;i++){
      const t=i/sr,phi=t*tau*261.626
      const bell=Math.sin(phi*2.997)*Math.exp(-t*6)*.27
      const core=.69*Math.sin(phi+bell)+.24*Math.sin(phi*1.0036)
      const overtone=.16*Math.sin(phi*2.004)*Math.exp(-t*3.4)+.081*Math.sin(phi*4.81)*Math.exp(-t*11)
      d[i]=(core+overtone)*Math.min(t*136,1)*Math.exp(-t*1.87)*Math.min(1,(3.35-t)*5)
    }
  })
}

