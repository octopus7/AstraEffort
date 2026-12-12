import {sounds,walls} from './mesh.js'
import {WaterfrontSound} from './rail.js'
import {surfaceAt,obstruction,waterAt} from './street.js'
import {rainAt,gardenAt,coverAt,marketAt,clothAt,gust} from './weather.js'
import {grain,showers,kitchen,reflection,pour,footsteps,electricPiano,call,purr,coffee,runoff,release} from './textures.js'

const rand=(lo,hi)=>lo+(hi-lo)*Math.random()
const hz=m=>440*2**((m-69)/12)
const chords=[
  [38,53,60,64,69],[43,53,59,64,69],[36,52,59,62,67],[36,52,55,59,62],
  [41,52,57,60,67],[40,50,56,60,65],[45,55,60,64,71],[45,55,58,64,69]
]
const lead=[[76,74],[71,69],[67,64],[null,67],[69,72],[68,71],[76,79],[73,69]]
export class Ambience {
  muted=false
  paused=false
  zones=[]
  beats=[-10,-10,-10]
  count=0
  soles=[0,0]
  landings=[-100,-100]
  surface='street'
  start(){
    this.paused=false
    if(this.ctx){this.ctx.resume();this.apply();return}
    const c=this.ctx=new AudioContext()
    c.resume()
    const master=this.master=this.gain(c.destination,0)
    const guard=c.createDynamicsCompressor()
    guard.threshold.value=-8;guard.knee.value=6;guard.ratio.value=5
    guard.attack.value=.004;guard.release.value=.21;guard.connect(master)
    const city=this.city=this.gain(guard,1.04)
    const bus=this.locals=this.gain(city,1.1)
    const tail=c.createConvolver()
    tail.buffer=reflection(c)
    bus.connect(tail);tail.connect(this.gain(city,.226))
    this.noise=grain(c)
    this.shoes=footsteps(c)
    this.keys=electricPiano(c)
    this.sizzle=kitchen(c)
    this.left=this.pan(bus,-.21);this.right=this.pan(bus,.21)
    this.distant=this.gain(city,.89)
    const roof=this.roof=c.createBiquadFilter()
    roof.frequency.value=16400;roof.Q.value=-4;roof.connect(city)
    this.rain=this.gain(roof,.85)
    for(let side of [-1,1]){
      const channel=this.pan(this.rain,side*.74)
      this.hiss(channel,1745,.051,side>0?.89:1.06)
      this.hiss(channel,5600,.016,side>0?1.05:.94)
      this.hiss(channel,378,.081,side>0?.83:1.07)
      this.hiss(this.pan(this.distant,side*.47),112,.158,side>0?.74:.89)
      this.drops=showers(c,side>0?6.73:5.83)
      this.play(channel,this.drops,0,.37,1,true)
    }
    this.blocks=walls.filter(([x0,z0,x1,z1])=>(x1-x0>6&&z1-z0>2.21)||(z1-z0>6&&x1-x0>2.21))
    // All five vinyl windows tune into one stereo programme. Only nearby output paths open.
    const feed=()=>c.createGain(),left=feed(),right=feed()
    const route=(a,b)=>{const g=feed();g.connect(this.gain(left,a));g.connect(this.gain(right,b));return g}
    this.keysBus=route(.81,.24);this.leadBus=route(.265,.83);this.rhythm=route(.47,.52)
    this.eq=c.createAnalyser();this.eq.fftSize=1024;this.eq.smoothingTimeConstant=.57
    left.connect(this.eq);right.connect(this.eq)
    this.fft=new Uint8Array(512);this.bands=new Float32Array(16)
    const output=(type,id,x,y,z,r)=>{
      const pan=this.pan(bus,0),lp=c.createBiquadFilter()
      lp.frequency.value=4800;lp.Q.value=-4;lp.connect(pan)
      const node=this.gain(lp,0)
      return {type,id,x,y,z,r,node,pan,lp,next:0,level:0,serial:0,struck:-99}
    }
    const extras=[]
    for(const [type,x,y,z,r,yaw,id] of sounds){
      const a=output(type,id,x,y,z,r)
      this.zones.push(a)
      if(type==='music'){
        const b=a.second=output('musicR',id,x,y,z,r)
        extras.push(b)
        for(let s of [a,b]){
          const h=s===a?-.909:1.985
          s.offsetX=h*Math.cos(yaw)-.452*Math.sin(yaw)
          s.offsetZ=-h*Math.sin(yaw)-.452*Math.cos(yaw)
          s.r=14.16
        }
        left.connect(a.node);right.connect(b.node)
      }
    }
    // Preserve the indices of existing fixtures.
    this.zones.push(...extras)
    this.waterfront=new WaterfrontSound(this)
    this.next=c.currentTime;this.bar=0;this.dropAt=0
    this.apply()
  }
  gain(out,level){
    const g=this.ctx.createGain()
    g.gain.value=level;g.connect(out);return g
  }
  pan(out,side){
    const p=this.ctx.createStereoPanner()
    p.pan.value=side;p.connect(out);return p
  }
  play(out,buffer,t,volume=1,rate=1,loop=false){
    const c=this.ctx,src=c.createBufferSource()
    src.buffer=buffer;src.loop=loop;src.playbackRate.value=rate
    src.connect(this.gain(out,volume))
    src.start(Math.max(t,c.currentTime),loop?rand(0,buffer.duration):0)
    return src
  }
  hiss(out,f,v,rate=1){
    const b=this.ctx.createBiquadFilter()
    b.frequency.value=f;b.Q.value=-3;b.connect(out)
    return this.play(b,this.noise,0,v,rate,true)
  }
  burst(out,t,f,v,life,rate=1){
    const c=this.ctx,b=c.createBiquadFilter(),g=this.gain(out,0),src=c.createBufferSource()
    src.buffer=this.noise;src.playbackRate.value=rate
    b.type='bandpass';b.frequency.value=f;b.Q.value=.84
    g.gain.setValueAtTime(0,t)
    g.gain.linearRampToValueAtTime(v,t+.008)
    g.gain.exponentialRampToValueAtTime(.00001,t+life)
    src.connect(b);b.connect(g)
    src.start(t,rand(.01,1.5));src.stop(t+life+.02)
  }
  apply(){
    if(!this.ctx)return
    const v=this.muted||document.hidden?0:this.paused?.48:1.61
    this.master.gain.setTargetAtTime(v,this.ctx.currentTime,.036)
  }
  pause(){
    this.paused=true
    this.waterfront?.rest()
    this.apply()
  }
  tone(out,f,t,vol,d,fall=1,type='sine'){
    const c=this.ctx,o=c.createOscillator(),g=this.gain(out,0)
    o.type=type
    o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*fall,t+d)
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.005)
    g.gain.exponentialRampToValueAtTime(.00001,t+d)
    o.connect(g);o.start(t);o.stop(t+d+.03)
  }
  shift(level=1){
    if(!this.ctx)return
    const t=this.ctx.currentTime
    this.burst(this.locals,t+.025,1114,.129*level,.483)
    this.burst(this.locals,t+.183,361,.153*level,.367)
    this.tone(this.locals,168,t+.284,.018*level,.32,.71)
  }
  step(x,z,depth=0,now=this.ctx?.currentTime||0){
    const foot=++this.count%2
    this.surface=surfaceAt(x,z)
    const soak=this.surface==='puddle'
    const water=soak?.62+.38*waterAt(x,z):0
    // Each sole loses some water to the road, and the remainder slowly evaporates.
    const film=this.soles[foot]*Math.exp((this.landings[foot]-now)*.097)
    this.film=soak||film<.085?0:film
    this.spray=(water||this.film*.273)*(1-.29*depth)
    this.soles[foot]=water||this.film*.667
    this.landings[foot]=now
    if(!this.ctx)return
    const side=this.count%2?this.left:this.right
    const buf=this.shoes[this.surface]
    this.variant=((this.variant||0)+1+Math.floor(rand(0,4)))%5
    const strength=this.surface==='iron'?.697:this.surface==='stone'?.69:this.surface==='tile'?.517:this.surface==='puddle'?.766:.784
    this.play(side,buf[this.variant],this.ctx.currentTime,rand(.55,.776)*strength*(1-.48*depth),rand(.907,1.061))
    if(this.spray){
      this.beads??=release(this.ctx)
      const v=.537*this.spray+.133*this.film
      this.play(side,this.beads,this.ctx.currentTime,v*(1-.25*depth),rand(.88,1.12))
    }
  }
  pad(a,kind,wet){
    if(a.level<.001||this.paused)return
    const t=this.ctx.currentTime
    a.struck=t;a.serial++;a.surface=kind
    this.play(a.node,this.shoes[kind][a.serial%5],t,rand(.405,.457),rand(1.19,1.34))
    if(wet){
      this.beads??=release(this.ctx)
      this.play(a.node,this.beads,t,.371*wet,1.33)
    }
    // A small brass charm moves on the outer rib, out of time with the player's shoes.
    if(a.serial%5===2){
      this.tone(a.node,1836,t+.121,.0141,.394,.989)
      this.tone(a.node,2677,t+.168,.0092,.518,1.013)
      this.tone(a.node,1094,t+.129,.0069,.293,1.002)
    }
  }
  hardware(a,on){
    // Only nearby shops run continuous oscillators and looping sources.
    if(!on){a.rumble?.stop();a.rumble=null;a.loops.forEach(s=>s.stop());a.loops=null;return}
    const c=this.ctx
    a.loops=[]
    if(a.type==='fox'){
      a.loops.push(this.play(a.node,this.drops,0,.273,1.24,true))
    }else if(a.type==='clack'){
      this.runoff??=runoff(c)
      a.loops.push(this.play(a.node,this.runoff,0,.376,.755,true))
    }else if(a.type==='runoff'){
      this.runoff??=runoff(this.ctx)
      a.loops.push(this.play(a.node,this.runoff,0,.57,.793+.09*a.id,true),this.hiss(a.node,512,.069,.77))
    }else if(a.type==='awning'){
      a.loops.push(this.play(a.node,this.drops,0,.41,.576,true),this.hiss(a.node,989,.046,.7))
    }else if(a.type==='canopy'){
      // Reuse the rain grains at a slower rate to simulate impacts on the paper and roof.
      a.loops.push(this.hiss(a.node,1590,.047,.93),this.play(a.node,this.drops,0,.218,rand(.71,.98),true))
    }else if(a.type==='bubbles'){
      a.loops.push(this.hiss(a.node,845,.051,1.117),this.hiss(a.node,164,.112,.856))
    }else if(a.type=='surf'){
      a.loops.push(this.hiss(a.node,379,.143,.92),this.hiss(a.node,1244,.057,.679))
    }else if(a.type=='leaves'){
      const band=c.createBiquadFilter()
      band.type='bandpass';band.frequency.value=2844;band.Q.value=.69
      band.connect(a.node)
      a.loops.push(this.play(band,this.noise,0,.049,rand(.74,.92),true))
    }else if(a.type=='kitchen'||a.type==='noodles'){
      a.loops.push(this.hiss(a.node,4220,.047,rand(.8,1.26)),this.play(a.node,this.sizzle,0,.67,rand(.77,1.31),true))
    }else if(a.type=='vending'){
      a.loops.push(this.hiss(a.node,425,.094,rand(.82,1.22)))
      for(let f of (a.id?[98,198]:[116,234])){
        const hum=c.createOscillator()
        hum.frequency.value=f+rand(-1.5,1.5);hum.connect(this.gain(a.node,f>100?.009:.029))
        hum.start();a.loops.push(hum)
      }
    }
  }
  vend(id,flavor,t){
    const out=this.zones[id].node,fr=hz([76,79,69,81,74,64][flavor])
    this.burst(out,t,1163,.11,.083)
    this.tone(out,fr,t+.037,.036,.261,1,'triangle')
    this.tone(out,fr*1.5,t+.142,.032,.32,1,'triangle')
    this.burst(out,t+.24,472,.226,.651)
    this.tone(out,133,t+.25,.031,.623,1.45)
    for(const j of [.38,.49,.642,.739]){
      this.burst(out,t+j,850,.194,.164)
      this.tone(out,213,t+j,.066,.179,.68)
      this.tone(out,1875,t+j,.017,.109)
    }
    const hand=this.pan(this.locals,.32)
    this.burst(hand,t+1.861,2411,.092,.153)
    this.tone(hand,1981,t+1.889,.015,.164,1.24)
    this.burst(hand,t+1.952,4671,.194,.151)
    this.burst(hand,t+1.975,4811,.095,1.455)
    this.tone(hand,576,t+1.963,.026,.226,.614)
    for(let j=0;j<24;j++)this.tone(hand,rand(1140,3137),t+rand(1.99,2.83),rand(.001,.004),.083,1.47)
  }
  shop(a,t){
    const out=a.node
    a.serial++;a.struck=t
    if(a.type==='porthole'){
      // A metal tine followed by the much quieter click of its escapement.
      const f=hz([71,73,76,81,78,76,73,69,73,76,78,81,83,85][a.id])
      for(let [r,v,d] of [[1,.042,2.54],[2.015,.019,1.26],[4.07,.008,.437],[.5,.02,1.201]]){
        this.tone(out,f*r,t,v,d,1.002)
      }
      this.burst(out,t,2313,.078,.061)
      this.burst(out,t+.159,977,.046,.118)
      a.next=t+9.67
    }else if(a.type==='noodles'){
      // The chopsticks touch the bowl twice, gather noodles, then return to the broth.
      for(const [dt,v] of [[0,.032],[.183,.016],[4.31,.023]]){
        this.burst(out,t+dt,2383,v*3.77,.064)
        for(let [f,k,d] of [[817,1,.42],[1673,.47,.238],[2932,.24,.147]])this.tone(out,f,t+dt,v*k,d)
      }
      for(let dt of [.38,3.99])this.burst(out,t+dt,1409,.095,.5)
      for(let j=0;j<6;j++)this.tone(out,rand(627,1193),t+1.43+j*.301,rand(.005,.011),.079,1.8)
      a.next=t+rand(7.4,10.9)
    }else if(a.type==='kettle'){
      this.tea??=pour(this.ctx)
      for(const [dt,f,v] of [[0,832,.021],[.115,1381,.012],[4.38,761,.023],[4.505,1222,.009]]){
        this.burst(out,t+dt,1872,.111,.063)
        this.tone(out,f,t+dt,v,.583)
        this.tone(out,f*2.33,t+dt,v*.47,.259)
      }
      this.play(out,this.tea,t+1.014,.694)
      a.next=t+rand(12.7,19.1)
    }else if(a.type==='glass'){
      // Tiny inharmonic overtones decay before the glass stops swinging.
      const f=hz([79,86,83][a.id]),u=a.struck=t+[.291,.096,.688][a.id]
      this.burst(out,u,2751,.043,.054)
      for(const [r,v,d] of [[1,.034,3.377],[1.003,.016,2.417],[2.696,.014,1.151],[4.311,.008,.447]]){
        this.tone(out,r*f,u,v,d)
      }
      a.next=u+rand(5.11,10.37)
    }else if(a.type==='leaf'){
      const u=a.struck=t+Math.sqrt(1.356/4.905)
      const f=rand(259,396)
      this.burst(out,u,1363,.151,.084)
      this.tone(out,f,u,.039,.137,.625)
      this.tone(out,f*3.1,u+.009,.019,.099,1.53)
      this.burst(out,u+.025,3907,.078,.236)
      this.burst(out,u+.099,2136,.034,.161)
      a.next=u+rand(.64,1.651)/this.shower
    }else if(a.type==='drip'){
      // The fall begins after the bead forms. Both the mesh and the sound use the impact time.
      const u=a.struck=t+Math.sqrt(2*a.y/9.81)
      const f=rand(406,713),v=rand(.02,.028)
      this.burst(out,u,1653,.093,.089)
      this.tone(out,f,u,v,.122,1.77)
      this.tone(out,2.42*f,u+.013,v*.49,.079,1.28)
      this.burst(out,u+.055,3147,.052,.143)
      this.tone(out,f*1.34,u+.076,v*.28,.066,1.51)
      a.next=u+rand(.59,2.12)
    }else if(a.type==='bubbles'){
      const n=rand(3,7),f=rand(422,788)
      for(let j=0;j<n;j++){
        const moment=t+j*rand(.045,.087)
        this.tone(out,f*rand(.82,1.34),moment,rand(.014,.037),rand(.085,.212),rand(1.71,2.44))
        this.burst(out,moment,1331,.044,.112)
      }
      a.next=t+rand(.531,1.326)
    }else if(a.type==='canopy'){
      const n=rand(4,9)
      for(let j=0;j<n;j++){
        const moment=t+rand(0,.673),v=rand(.002,.009)
        this.tone(out,rand(315,629),moment,v,.193,.885)
        this.burst(out,moment,1340,v*4.7,.131)
      }
      a.next=t+rand(.616,.91)
    }else if(a.type==='wheel'){
      // A faint music box on the pier floats over the water in two alternating phrases.
      const notes=a.serial%2?[76,81,83,88,86,81,78]:[73,78,81,85,83,78,76]
      const at=[0,.434,.652,1.294,1.975,2.583,3.473]
      notes.forEach((m,i)=>{
        const f=hz(m),u=t+at[i],v=i%3?.014:.019
        this.tone(out,f,u,v,2.177,1.002)
        this.tone(out,f*2.006,u,.37*v,.923,.999)
        this.tone(out,f*.5,u,.74*v,2.937)
        this.tone(out,f*3.02,u,.19*v,.429,.996)
      })
      this.tone(out,hz(notes[1]-24),t,.026,4.838)
      a.next=t+rand(6.991,9.522)
    }else if(a.type==='surf'){
      this.burst(out,t,495,.183,2.4,.771)
      this.burst(out,t+.396,1630,.077,1.163,.973)
      for(let j=0;j<8;j++)this.tone(out,rand(481,1186),t+rand(.165,1.439),rand(.004,.013),rand(.052,.113),rand(1.2,1.8))
      a.next=t+rand(2.263,3.775)
    }else if(a.type=='bronze'){
      // Nearby pairs of partials beat slowly. The lower modes outlast the impact.
      this.burst(out,t,468,.083,.143)
      for(const [f,v,d] of [[184,.039,8.6],[185.13,.027,7.5],[372,.025,6.3],[499,.022,5.4],[789.67,.015,3.84],[1093,.011,1.81],[1940,.008,.51]]){
        this.tone(out,f,t,v,d)
      }
      a.next=t+rand(13.6,21.8)
    }else if(a.type==='clack'){
      // The lip empties first. The opposite end hits the stop and makes a smaller rebound.
      const end=t+1.42
      this.burst(out,t+.411,932,.154,1.415)
      this.burst(out,t+.538,1536,.143,1.241)
      for(let j=0;j<12;j++){
        const u=t+.423+j*.054
        this.tone(out,rand(505,1237),u,rand(.008,.023),.125,1.681)
        this.burst(out,u,rand(1436,2734),.034,.163)
      }
      for(const [u,v] of [[end,.075],[end+.174,.021]]){
        this.burst(out,u,1380,v*2.16,.161)
        this.tone(out,536,u,v,.584,.969)
        this.tone(out,1263,u,v*.519,.297,.983)
        this.tone(out,273,u,v*.438,.407,.948)
      }
      const b=this.zones[a.id]
      b.struck=end+.65;b.serial++
      for(let j=0;j<2;j++)for(let k=0;k<5;k++){
        const u=b.struck+.515*j+.048*k,v=.024+.019*Math.sin(k*.76)
        const f=(j?368:412)+32*Math.sin(.89*k)
        this.tone(b.node,f,u,v,.168,.86,'triangle')
        this.tone(b.node,f*2.04,u,v*.417,.12,.79)
        this.burst(b.node,u,961,.049,.141)
      }
      a.next=t+rand(5.827,8.117)
    }else if(a.type=='bamboo'){
      // Scattered hollow knocks and softer secondary impacts between the stalks.
      const f=rand(363,452)
      for(let [o,v] of [[0,.073],[.077,.035],[.337,.017]]){
        this.burst(out,t+o,948,v*2.35,.149)
        this.tone(out,f,t+o,v,.389,.94)
        this.tone(out,f*2.46,t+o,v*.66,.208,.99)
      }
      a.next=t+rand(3.38,6.47)
    }else if(a.type=='leaves'){
      const times=rand(2.6,4.46)
      for(let j=0;j<times;j++)this.burst(out,t+j*.228,rand(2276,3378),.024,.845,.79)
      a.next=t+rand(2.13,4.86)
    }else if(a.type==='espresso'){
      this.drink??=coffee(this.ctx)
      this.play(out,this.drink,t,1.31)
      this.burst(out,t,873,.159,.16)
      this.tone(out,271,t,.026,.192,.7)
      this.burst(out,t+5.03,1522,.109,.126)
      // Steam valve, rising whistle and the cup settling on the drip tray.
      this.burst(out,t+5.42,2071,.162,2.34,.846)
      this.burst(out,t+5.68,4160,.115,1.697,1.16)
      this.burst(out,t+6.18,2815,.107,1.319)
      this.tone(out,684,t+5.51,.011,3.428,2.23)
      for(let u of [7.61,7.761]){
        const v=u>7.7?.009:.021
        this.tone(out,1481,t+u,v,.477)
        this.tone(out,2849,t+u,v*.35,.296)
        this.burst(out,t+u,3100,v*3,.08)
      }
      a.next=t+rand(19.4,25.1)
    }else if(a.type=='kitchen'||a.type=='cafe'){
      const cafe=a.type=='cafe',f=cafe?rand(1480,2010):rand(463,905)
      const strike=rand(.019,.045)
      // Clink of ceramic or metal, a second lighter impact, and an occasional hiss.
      for(let i of [0,1]){
        const time=t+i*rand(.081,.21),v=strike*(i?.4:1)
        this.burst(out,time,3100,v*3.3,.095)
        this.tone(out,f,time,v,cafe?.78:.48)
        this.tone(out,f*1.62,time,v*.49,.31)
        this.tone(out,f*2.37,time,v*.24,.192)
      }
      if(a.serial%3==0)this.burst(out,t+.37,cafe?3430:2542,.124,.94)
      a.next=t+rand(2.4,6.7)
    }else if(a.type=='arcade'){
      const i=a.id,alt=a.serial%2
      this.beats[i]=t
      const seq=i===0?(alt?[45,52,57,64]:[48,55,60,67]):
        i===1?(alt?[76,79,83,88]:[81,79,76,83]):(alt?[72,76,81]:[71,74,79])
      seq.forEach((m,j)=>{
        const n=hz(m),u=t+j*(i===0?.141:i===1?.088:.166)
        if(i===2){
          this.tone(out,n*.78,u,.036,.236,1.87)
          this.tone(out,n*1.56,u,.01,.139,1.56)
        }else{
          this.tone(out,n,u,i?.027:.047,i?.31:.53,1.002,'triangle')
          this.tone(out,n*(i?.5:2),u,.014,.284,1.005,i?'sine':'square')
        }
      })
      a.next=t+rand(5.62,7.43)
    }else if(a.type=='chimes'){
      const f=hz([81,83,88,90][a.serial%4])
      this.tone(out,f,t,.033,3.83)
      this.tone(out,f*2.79,t,.019,1.24)
      this.tone(out,f*1.499,t+.22,.021,2.95)
      a.next=t+rand(2.8,9.4)
    }else a.next=Infinity
  }
  music(t,index){
    const out=this.rhythm,ch=chords[index]
    const key=(m,off,v,port=this.keysBus)=>this.play(port,this.keys,t+off,v,2**((m-60)/12)*rand(.9985,1.0015))
    for(let j=1;j<ch.length;j++)key(ch[j],j*.018,.054)
    key(ch[3],1.576,.031);key(ch[1],2.697,.019)
    lead[index].forEach((m,i)=>{if(m)key(m,.968+i*.796,.058,this.leadBus)})
    // A short finger attack helps the bass translate on small speakers.
    for(let [delay,n,amp] of [[0,0,.095],[1.554,7,.062],[2.76,index%2?3:5,.031]]){
      const f=hz(ch[0]+n),u=t+delay
      this.tone(out,f,u,amp,2.19,.988)
      this.tone(out,f*2.003,u,amp*.4,.72,.99)
      this.burst(out,u,656,.049,.094)
    }
    for(let j=0;j<4;j++){
      const beat=t+j*.774
      this.burst(this.leadBus,beat+.44,5840,.056,.178)
      if(j%2){
        this.burst(out,beat,2510,.089,.297)
        this.burst(this.keysBus,beat+.024,3417,.036,.551,.85)
      }else this.tone(out,84,beat,.057,.28,.52)
    }
    for(let j=0;j<12;j++)this.burst(j%2?this.keysBus:this.leadBus,t+rand(0,3.09),rand(1809,6537),rand(.009,.035),.026)
  }
  spectrum(){
    this.eq.getByteFrequencyData(this.fft)
    let lo=1
    for(let i=0;i<16;i++){
      let high=Math.max(lo+1,Math.round(1.44**(i+1)*.69)),peak=0
      while(lo<high)peak=Math.max(peak,this.fft[lo++])
      this.bands[i]=Math.max(this.bands[i]*.893,Math.min(1,Math.max(0,(peak-37+Math.min(18,i*1.3))/205)))
    }
  }
  update({x,z,yaw},elapsed){
    if(!this.ctx)return
    const c=this.ctx,t=c.currentTime,co=Math.cos(yaw),si=Math.sin(yaw)
    if(t<(this.last||0)+.036)return
    this.last=t
    this.railState=this.waterfront.update(x,z,yaw,elapsed,t)
    const under=coverAt(x,z),garden=gardenAt(z),shower=rainAt(elapsed)
    this.shower=shower
    const covered=marketAt(x,z),cloth=clothAt(x,z)
    this.roof.frequency.setTargetAtTime(14300*(1-covered)+913-11900*cloth-(x>26.9?under*11300:0),t,.142)
    this.rain.gain.setTargetAtTime(shower*(1-.48*under-.13*cloth)*(.964-.28*garden),t,.309)
    this.distant.gain.setTargetAtTime(.921-.345*garden-.379*covered,t,.494)
    if(t>this.dropAt){
      const d=this.pan(this.locals,rand(-.96,.96))
      const level=1-.76*covered-.83*cloth
      this.tone(d,rand(823,2170),t,(.005+.007*under)*level,rand(.052,.139),rand(1.6,3.9))
      this.burst(d,t,rand(1366,3582),.072*level,.107)
      this.dropAt=t+rand(.15,.9)/(shower+.067)
    }
    let cabinet,port,playing=false
    this.inArcade=false
    for(let a of this.zones){
      const dx=a.x+(a.offsetX||0)-x,dz=a.z+(a.offsetZ||0)-z,d=Math.hypot(dx,dz)+.01
      const near=d<a.r+.45
      if(a.loops&&d>a.r+1.61)this.hardware(a,false)
      if(!near&&!a.level)continue
      if(near&&!a.loops)this.hardware(a,true)
      const blocked=near&&obstruction(x,z,dx,dz,this.blocks)
      const drain=a.type==='runoff',silk=a.type==='silk'
      const gain=Math.max(0,1-d/a.r)**1.55*(blocked?.147:1)*(drain?shower:a.type==='canopy'?covered:a.type==='awning'?cloth*(a.x*x>0?shower:0):1)
      a.level=gain;a.blocked=blocked
      a.node.gain.setTargetAtTime(gain,t,.118)
      const range=silk?Math.hypot(d,1.96):d
      a.pan.pan.setTargetAtTime((dx*co-dz*si)/(drain?Math.hypot(d,.86):a.offsetX!=null?Math.hypot(d,.756):range)*.91,t,.069)
      a.lp.frequency.setTargetAtTime(blocked?563:5480-3440*(dx*si+dz*co)/range,t,.102)
      if(a.offsetX!=null){if(gain>.0002)playing=true;continue}
      if(drain||a.type==='fox'||a.type==='frog')continue
      if(a.type==='clack'){
        if(gain>.226&&t>=a.next)this.shop(a,t+.678)
        continue
      }
      if(silk){
        // A gust fills the two larger windsocks in succession, with a softer slap as each tail folds.
        const lift=gust(elapsed,a.id)
        if(gain>.076&&lift>.495&&t>=a.next&&!this.paused){
          a.struck=t;a.serial++;a.next=t+2.38
          const rate=rand(.934,1.055)+a.id*.271
          this.burst(a.node,t,382*rate,.268,.917,rate)
          this.burst(a.node,t+.093,1399*rate,.146,.758,rate)
          this.burst(a.node,t+.203,543*rate,.21,.294,rate)
          this.burst(a.node,t+.368,974*rate,.165,.35,rate)
          this.tone(a.node,232*rate,t+.211,.022,.156,.58)
          this.tone(a.node,861*rate,t+.372,.008,.134,.932)
        }
        continue
      }
      if(a.type==='porthole'){
        if(x>26.92&&gain>.237&&(!port||gain>port.level))port=a
        continue
      }
      if(a.type==='arcade'){
        if(gain>.001)this.inArcade=true
        if(gain>.082&&t>=a.next&&(!cabinet||gain>cabinet.level))cabinet=a
        continue
      }
      if(a.type==='tabby'){
        if(a.calm>0&&!a.rumble){
          a.purr??=this.gain(a.node,0)
          this.loop??=purr(c)
          a.rumble=this.play(a.purr,this.loop,t,1,1,true)
        }
        if(a.rumble){
          const f=a.purr.gain
          f.setTargetAtTime(a.calm*.083*Math.max(0,Math.min(1,2.73-d)),t,.116)
          if(!a.calm&&f.value<1e-5){a.rumble.stop();a.rumble=null}
        }
        if(d>5.11)a.greeted=false
        if(!a.greeted&&d<3.15&&!blocked&&t>=a.next){
          this.voice??=call(c)
          a.struck=t;a.serial++;a.greeted=true;a.next=t+19
          this.play(a.node,this.voice,t,.043,rand(.912,1.033))
        }
        const j=Math.floor((a.walk||0)/1.788)
        if(j!==a.jingle){
          if(j&&gain>.102){
            this.tone(a.node,2227,t,.0082,.456)
            this.tone(a.node,3451,t+.038,.006,.31)
          }
          a.jingle=j
        }
        continue
      }
      // One-shots should reach the listener while approaching the source, before the long decay.
      const threshold=a.type==='noodles'?.209:a.type==='glass'?.281:a.type==='kettle'?.223:a.type==='espresso'?.364:a.type==='wheel'?.288:a.type==='bronze'?.38:a.type==='bamboo'?.319:a.type==='chimes'?.241:.086
      if(gain>threshold&&t>=a.next)this.shop(a,t+rand(.145,.493))
    }
    // All cabinets share one quiet gap, so several notes never start together on approach.
    if(cabinet&&t>=(this.chipTime||0)){
      this.shop(cabinet,t+.052)
      this.chipTime=t+1.78
    }
    // A held position stays quiet even after the cooldown, including on the bench.
    if(port&&port!==this.lastPort&&t>=port.next&&t>=(this.tine||0)){
      this.shop(port,t+.053)
      this.tine=t+.52
    }
    this.lastPort=port
    if(playing){
      if(!this.onAir)this.next=t+.019
      if(t+.11>=this.next){
        const time=Math.max(t,this.next)
        this.music(time,(this.bar++)%chords.length)
        this.next=time+3.096
      }
      this.spectrum()
    }else if(this.onAir)this.bands.fill(0)
    this.onAir=playing
  }
}
