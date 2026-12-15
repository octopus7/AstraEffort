// Original two-stem score for WARFARE. The parts below are in sixteenth notes,
// not seconds. A single audio-clock transport keeps both mixes sample-aligned.
// No recorded assets, DOM, network access, or scheduling on the game loop.

// Bass, then a close upper voicing. All five charts share D major's pitch set.
const chords = {
  D: [38,50,57,61,66], D9:[38,50,57,64,66], DF:[30,50,57,62,66],
  A: [33,52,57,61,64], A9:[33,52,57,59,64], AC:[37,52,57,61,64],
  B: [35,50,54,57,62], B9:[35,50,54,61,62], BA:[33,50,54,59,62],
  G: [31,50,54,59,62], G9:[31,50,57,59,62],
  E: [40,50,55,59,62], E9:[40,50,55,59,66], F:[30,49,52,57,61]
};

// Each melody is eight bars of [onset, MIDI note, length] triples. The reply
// progression trades the lead for short exchanges between the two sides.
const themes = {
  menu: {
    bpm:98, swing:.044, lead:'horn', keys:'keys',
    verse:'D9 AC G B9 E9 DF G9 A', reply:'B BA G D E F G A9',
    kick:[0,6,10], rim:[4,12], pattern:[0,3,6,10,12,15],
    melody:[
      [0,66,2.4, 3,69,2.8, 7,76,6, 14,74,2],
      [0,73,6, 8,69,2, 11,64,3],
      [1,66,2, 4,71,4.5, 10,69,2.5, 13,66,2.8],
      [0,62,9],
      [0,64,1.8, 3,67,3, 7,74,3.5, 11,76,4.5],
      [0,78,7, 9,76,1.5, 11,74,3.8],
      [0,71,4, 5,74,2.8, 9,69,5],
      [0,64,5, 7,61,2, 10,64,3]
    ]
  },
  coast: {
    bpm:96, swing:.102, lead:'keys', keys:'wood',
    verse:'G9 DF E9 A9 D9 B G A', reply:'D9 D9 G9 G B AC E9 A9',
    kick:[0,7,10], rim:[4,12], pattern:[0,3,5,8,11,14],
    melody:[
      [1,74,2.8, 5,71,2.3, 8,69,5],
      [2,66,2.5, 6,69,2.2, 9,76,4, 14,74,1.9],
      [0,71,5, 8,67,2.2, 11,66,3],
      [3,64,5.5],
      [0,66,3, 4,69,2.5, 7,76,4, 12,78,2.4],
      [1,74,3.5, 6,71,6],
      [0,67,1.6, 2,69,2.4, 5,71,3.2, 10,74,4.4],
      [2,73,3, 6,69,5]
    ]
  },
  grove: {
    bpm:88, swing:.13, lead:'flute', keys:'wood',
    verse:'E9 B D G E F G9 A9', reply:'G DF E B9 G A9 E E9',
    kick:[0,8,11], rim:[6,14], pattern:[0,3,6,8,11,14],
    melody:[
      [0,67,3.8, 5,66,1.4, 7,64,5],
      [1,62,2, 4,66,3.3, 10,71,3.4],
      [0,69,8, 11,66,1.8, 14,62,2],
      [0,59,5.4],
      [2,64,3.4, 6,67,2.5, 10,71,5.5],
      [0,73,4, 5,69,4.3, 11,66,3],
      [0,67,3.5, 6,62,2.8, 10,59,4.4],
      [0,64,7]
    ]
  },
  mesa: {
    bpm:106, swing:.029, lead:'pluck', keys:'pluck',
    verse:'B BA G F B9 DF E9 F', reply:'E G B B9 E G A F',
    kick:[0,3,9,14], rim:[4,12], pattern:[0,2,5,7,10,13],
    melody:[
      [0,59,3.5, 6,66,2.4, 9,69,1.6, 11,71,2.2],
      [2,66,4.3, 8,62,3.5],
      [1,59,3.2, 5,62,1.7, 8,66,4.2, 14,67,1.4],
      [0,64,2, 3,61,4.6],
      [0,62,3.6, 5,66,2.4, 8,73,2.3, 12,71,2],
      [3,69,2.5, 8,66,3, 13,62,2],
      [0,64,4, 6,67,3.6, 11,71,2.4],
      [0,69,3.2, 4,64,2.4, 8,61,4]
    ]
  },
  highland: {
    bpm:92, swing:.018, lead:'horn', keys:'glass',
    verse:'B9 G D9 A E9 G9 B A9', reply:'E9 G DF A9 B9 BA G E9',
    kick:[0,6,11], rim:[8], pattern:[0,4,7,10,14],
    melody:[
      [0,66,5.6, 7,74,6],
      [0,71,6.5, 9,67,2.4, 12,66,3],
      [0,64,5.2, 7,66,1.5, 9,69,6],
      [0,61,8],
      [0,59,3.2, 5,64,2, 8,71,5.4],
      [0,74,6, 7,76,3.5, 12,74,2.5],
      [0,69,3.4, 5,66,5, 11,62,3.6],
      [0,64,9]
    ]
  }
};

// Hand-paced sections: melody, response, interlude, breathing room, reprise.
// Ornamentation changes on subsequent passes; the first motif is identifiable
// immediately, while a long session has stretches without a foreground voice.
const sections = [
  {tune:true,  pulse:.74, detail:.58},
  {reply:true, pulse:.96, detail:.84},
  {reply:true, pulse:.52, detail:.31},
  {            pulse:.28, detail:.44},
  {tune:true,  pulse:.85, detail:.60},
  {reply:true, pulse:1,   detail:.76},
  {tune:true,  pulse:1,   detail:.77},
  {reply:true, pulse:.32, detail:.19}
];
const patternNotes = [[2,4,3,1,4,2],[1,3,2,4,2,3],[3,2,4,1,3,4],[2,1,3,4,3,2]];
const TAU = 2*Math.PI;
const overlap = 128;
const clamp = v => Math.max(0,Math.min(1,v));
const midi = note => 440*2**((note-69)/12);

function seeded(seed) {
  let n=seed|0;
  return () => {
    n ^= n << 13; n ^= n >>> 17; n ^= n << 5;
    return (n>>>0)/4294967296;
  };
}

// Share the same cooperative job runner for cold instrument preparation
// and normal playback. Infinity is the synchronous/offline path.
function batch(jobs) {
  let i=0;
  return deadline=>{
    while(i<jobs.length) {
      jobs[i++]();
      if(deadline!==Infinity && performance.now()>=deadline)break;
    }
    return i===jobs.length;
  };
}

// The oscillator tables and one-shots are synthesized once per controller.
// Each table is band-limited to a few partials; no sawtooth edges at high notes.
const tableSize=8192;
const mask=tableSize-1;
function instruments(rate) {
  const jobs=[];
  const sin=Float32Array.from({length:tableSize},(_,i)=>Math.sin(TAU*i/tableSize));
  const wave = partials => {
    const samples=new Float32Array(tableSize);
    jobs.push(()=>{
      for(let k=0;k<partials.length;k++){
        const level=partials[k];
        for(let i=0;i<tableSize;i++)samples[i]+=level*sin[(i*(k+1))&mask];
      }
    });
    return samples;
  };
  const velvet=wave([.755,.245,.123,.093,.062,.053,.044,.027,.015]);
  const reed=wave([.64,.32,.238,.131,.086,.062,.036,.024,.017]);
  const low=wave([.78,.296,.161,.118,.083,.041,.023]);
  const tine=wave([.9,.139,.041,.051]);
  const string=wave([.72,.294,.261,.184,.123,.082,.062,.036,.025]);
  const bow=wave([0,.122,.202,.305,.217,.131,.084,.062,.044]);
  // Attack and release in seconds, decay time of the partials, pitch offset,
  // body, shimmer and its frequency ratio, width, fractional pitch drift.
  const tones={
    pad:   [.48,1.12,2.4, .013,velvet, .10,2.001,.82,.0037],
    horn:  [.078,.335,.77,-.017,reed,   .08,3.009,.31,.0023],
    flute: [.065,.33,.73,-.022,tine,   .12,2.018,.38,.0016],
    bass:  [.011,.10,.19, .042,low,    .12,2.017,.02,.0006],
    keys:  [.007,.31,.62, .006,tine,   .19,3.014,.31,.0019],
    pluck: [.004,.21,.31, .013,string, .16,4.014,.27,.0021],
    wood:  [.005,.17,.19, .021,sin,    .31,4.035,.28,.0017],
    glass: [.015,.53,.89, .003,sin,    .19,3.008,.42,.0015]
  };
  const random=seeded(0x4d616b65);
  const hit=(time,make)=>{
    const out=new Float32Array(Math.ceil(time*rate));
    jobs.push(()=>{
      let slow=0,fast=0;
      for(let i=0;i<out.length;i++){
        const t=i/rate, white=random()*2-1;
        fast+=.72*(white-fast);
        slow+=.124*(white-slow);
        out[i]=make(t,white-fast,fast-slow,slow)*Math.min(1,t*2400,(out.length-i)/74);
      }
    });
    return out;
  };
  const breath=hit(.69,(t,h,b,l)=> b*.39+l*1.25);
  const drums={
    kick:hit(.48,(t,h,b)=> Math.sin(TAU*(50*t+2.37*(1-Math.exp(-t*38))))*Math.exp(-t*11)
      + .37*(b+h)*Math.exp(-t*200)),
    cross:hit(.22,(t,h,b)=> (.41*Math.sin(TAU*418*t)+.29*Math.sin(TAU*713*t)+b)*Math.exp(-t*33)
      + 1.31*h*Math.exp(-t*21)),
    snare:hit(.32,(t,h,b)=> .62*Math.sin(TAU*(183*t+.41*(1-Math.exp(-t*43))))*Math.exp(-28*t)
      + (b*.71+h*1.12)*Math.exp(-t*17)),
    tom:hit(.5,(t,h,b)=> (.87*Math.sin(TAU*(98*t+.84*(1-Math.exp(-t*40))))+
      .23*Math.sin(TAU*143*t))*Math.exp(-t*10)+.63*b*Math.exp(-t*110)),
    tick:hit(.135,(t,h,b)=> (2.97*h+.26*b)*Math.exp(-t*54)),
    brush:hit(.38,(t,h,b)=> (2.28*h+.36*b)*Math.exp(-t*15)*Math.min(1,t*104)),
    wash:hit(2.6,(t,h,b,l)=> (.17*h+.24*b+1.66*l)*Math.sin(Math.PI*t/2.6)**2)
  };
  return {sin,tones,drums,bow,breath,prepare:batch(jobs)};
}

// Each stem carries releases across the bar line. The mix sends feed a stereo
// dotted delay and a short, damped four-line room, also continuous across bars.
function stem(n,rate,wet) {
  const data=Array.from({length:4},()=>new Float32Array(n+Math.ceil(rate*1.8)));
  const [left,right,sendL,sendR]=data;
  const tail=[new Float32Array(overlap),new Float32Array(overlap)];
  const echoL=new Float32Array(Math.round(n*3/16)), echoR=new Float32Array(Math.round(n/8));
  const [a,b,c,d]=[.0437,.0591,.0727,.0899].map(t=>new Float32Array(Math.round(rate*t)|1));
  let ia=0,ib=0,ic=0,id=0,il=0,ir=0;
  let p=0,q=0,r=0,s=0,dl=0,dr=0;
  function finish(buffer,level){
    const L=buffer.getChannelData(0), R=buffer.getChannelData(1);
    L.set(tail[0]); R.set(tail[1]);
    for(let i=0;i<n;i++) {
      const u=sendL[i],v=sendR[i];
      dl+=.4*(echoL[il]-dl); dr+=.4*(echoR[ir]-dr);
      echoL[il]=u+.27*dr; echoR[ir]=v+.29*dl;
      p+=.56*(a[ia]-p); q+=.56*(b[ib]-q); r+=.56*(c[ic]-r); s+=.56*(d[id]-s);
      a[ia]=u+.18*dr+.331*(p+q+r+s);
      b[ib]=v+.18*dl+.331*(p-q+r-s);
      c[ic]=.331*(p+q-r-s); d[id]=.331*(p-q-r+s);
      if(++ia===a.length)ia=0;
      if(++ib===b.length)ib=0;
      if(++ic===c.length)ic=0;
      if(++id===d.length)id=0;
      if(++il===echoL.length)il=0;
      if(++ir===echoR.length)ir=0;
      L[i+overlap]=level*(left[i]+wet*(.21*(p+r)+.235*dr));
      R[i+overlap]=level*(right[i]+wet*(.21*(q+s)+.265*dl));
    }
    // A complementary overlap protects against resampler edge clicks when
    // the output rate is different from the synthesis rate.
    for(let i=0;i<overlap;i++){
      const f=i/overlap;
      tail[0][i]=f*L[n+i]; tail[1][i]=f*R[n+i];
      L[n+i]*=1-f; R[n+i]*=1-f;
    }
    for(const channel of data)channel.copyWithin(0,n).fill(0,channel.length-n);
  }
  return {left,right,sendL,sendR,finish};
}

function player(stem,bank,n,rate,swing,random) {
  const {left,right,sendL,sendR}=stem;
  const {sin,tones,drums,bow,breath}=bank;
  const step=n/16;
  const offset=beat=>Math.round((beat+(beat%2===1?swing:0))*step);
  function hit(kind,beat,volume,pan=0,send=.08) {
    const snd=drums[kind];
    const sl=volume*Math.sqrt(.5-.5*pan), sr=volume*Math.sqrt(.5+.5*pan);
    const j=offset(beat);
    for(let i=0;i<snd.length && j+i<left.length;i++){
      const l=snd[i]*sl,r=snd[i]*sr;
      left[j+i]+=l; right[j+i]+=r;
      sendL[j+i]+=l*send; sendR[j+i]+=r*send;
    }
  }
  function note(kind,beat,pitch,length,volume,pan=0,send=.34) {
    const [atk,rel,decay,bend,wave,shine,ratio,width,spread]=tones[kind];
    const j=offset(beat);
    const hold=Math.round(step*length), release=Math.round(rate*rel);
    const stop=Math.min(hold+release,left.length-j);
    const attack=Math.min(hold*.89,rate*atk);
    const sl=volume*Math.sqrt(.5-.5*pan),sr=volume*Math.sqrt(.5+.5*pan);
    const speed=midi(pitch)*tableSize/rate;
    const fade=Math.exp(-1/(decay*rate)), slide=Math.exp(-36/rate);
    const choir=kind==='pad', picked=kind==='keys'||kind==='wood'||kind==='pluck'||kind==='glass';
    const intensity=kind==='keys' ? .048:kind==='wood' ? .013:kind==='glass' ? .029:.024;
    const vibrato=kind==='horn' || kind==='flute';
    const lfo=(4.32+.58*random())*tableSize/rate;
    const attackNoise=kind==='flute' ? .236:kind==='horn' ? .108:kind==='pluck' ? .36:.072;
    const pitchEase=kind==='flute' ? .006:.0043;
    const bowGain=choir ? .181:kind==='flute' ? .083:.201;
    const bowVariation=choir ? .127:kind==='flute' ? .044:.111;
    const sustained=kind==='pad' ? .72:vibrato ? .79:kind==='bass' ? .71:.052;
    let phase=kind==='pad'?random()*tableSize:0;
    let secondary=phase+(kind==='pad'?741:50);
    let decayEnv=1, drifter=bend;
    for(let i=0;i<stop;i++){
      let envelope=1;
      if(i<attack)envelope=i/attack;
      else if(i>=hold)envelope=1-(i-hold)/release;
      envelope*=envelope*(3-2*envelope)*(sustained+(1-sustained)*decayEnv);
      const warble=sin[(i*lfo)&mask];
      const detune=vibrato?pitchEase*(1-decayEnv)*warble:0;
      const core=picked?phase+intensity*tableSize*decayEnv*decayEnv*sin[(phase*2.007)&mask]:phase;
      const base=wave[core&mask];
      const wide=wave[secondary&mask];
      let mid=.66*base+.34*wide+shine*decayEnv*sin[(phase*ratio)&mask];
      let side=(base-wide)*width*.28;
      if(choir||vibrato) {
        const swell=sin[(i*lfo*.109)&mask];
        const overtone=bow[(phase*.9982)&mask]*(bowGain+bowVariation*(choir?swell:warble));
        mid+=overtone;
        side+=width*overtone*.53;
      }
      if(i<breath.length&&(vibrato||picked)){
        mid+=attackNoise*breath[i]*(vibrato?decayEnv:drifter/bend);
      }
      const l=envelope*sl*(mid-side),r=envelope*sr*(mid+side);
      left[j+i]+=l; right[j+i]+=r;
      sendL[j+i]+=l*send; sendR[j+i]+=r*send;
      phase+=speed*(1+drifter+detune);
      secondary+=speed*(1+drifter+spread+detune);
      decayEnv*=fade;
      drifter*=slide;
    }
  }
  return {hit,note};
}

function arrange(name,theme,bar,chord,next,part,bed,drive,random) {
  const menu=name==='menu', warm=name==='coast', wood=name==='grove';
  const dry=name==='mesa', high=name==='highland';
  const measure=bar%8, section=Math.floor(bar/8)%sections.length;
  const pass=Math.floor(bar/64);
  const first=bar<2, ending=measure===7;
  const thin=section===3 || section===7;
  const pulse=part.pulse*(first&&!menu ? .66:1);
  const {note,hit}=bed;

  // Long upper voices breathe across the bar line, with a short gap left
  // around the downbeat for the bass and kick.
  const pan=[0,-.46,.28,-.26,.57];
  for(let i=1;i<=4;i++) {
    const pedal=next.includes(chord[i]);
    const duration=pedal?14.9:13.2;
    if(thin && (i===3 || (i===1&&measure>=4))) continue;
    const gain=(i<3 ? .071:.056)*(high?1.09:dry ? .88:1);
    note('pad',i*.11,chord[i],duration,gain,pan[i],.51);
  }
  if (bar===0 || (ending&&section%2===1)) hit('wash',0,.021,.15,.92);
  const bass=chord[0];
  const rootLength=thin||high?11.75:warm?5.2:dry?4.2:7.8;
  if(!thin || measure!==7)note('bass',0,bass,rootLength,thin ? .104:.142,0,.017);
  if(!thin && !high) {
    const offbeat=warm?7:dry?6:8;
    // On A/C# move to A itself, instead of outlining an unintended G#.
    const up=measure%2===1 && !ending;
    const answer=chord===chords.AC ? 45 : bass+7;
    note('bass',offbeat,up?answer:bass,dry?2.2:4.8,.104,0,.027);
    if (dry) note('bass',10,bass+12,1.4,.087,0,.024);
  }
  if(ending || measure%4===1)note('bass',14,next[0]+12,1.36,.077,0,.05);

  // A picked accompaniment leaves holes in the foreground motif. The two
  // response passages have different registers and alternate left and right.
  const order=patternNotes[(measure+section+pass)%patternNotes.length];
  for(let i=0;i<theme.pattern.length;i++) {
    const at=theme.pattern[i];
    if (random()>part.detail && !(i===0&&measure%2===0))continue;
    const pitch=chord[order[i]]+((high||warm)&&i%2===1?12:0);
    const level=(i%2===0 ? .061:.043)*(part.tune ? .83:1);
    note(theme.keys,at,pitch,high?3.2:2.2,level,i%2===0?-.39:.44,dry ? .26:.56);
  }
  if (part.tune) {
    const phrase=theme.melody[measure];
    const lead=section===4?(dry?'keys':menu?'flute':high?'keys':'glass'):theme.lead;
    const level=(menu ? .127:dry ? .108:.097)*(section===4 ? .8:1);
    for(let k=0;k<phrase.length;k+=3){
      const at=phrase[k],pitch=phrase[k+1],length=phrase[k+2];
      const strength=level*(k===0?1:.77+.2*random());
      note(lead,at,pitch,length,strength,-.072,.53);
      if(menu&&k===0)note('keys',at,pitch,2.7,.052,.28,.65);
      if(section===6&&length>3.5)note('horn',at+.07,pitch-12,length*.87,.061,.2,.36);
    }
  } else if(!thin&&section!==2) {
    const rhythm=measure%2===0?[2,9,13]:[1,6];
    const color=section===5?'flute':'keys';
    for(let k=0;k<rhythm.length;k++) {
      const p=chord[order[k]]+(measure%2===0?12:0);
      note(color,rhythm[k],p,k===0?4.1:2.4,.073-k*.011,measure%2===0?-.21:.25,.61);
    }
  } else if (measure===1||measure===4||measure===6) {
    note('glass',3,chord[3]+12,4,.046,.5,.87);
    note('keys',10,chord[1]+12,3.1,.051,-.3,.74);
  }

  // Distinctive local textures: a soft fanfare, the coast's offbeat chord
  // splashes, a forest cross-stick, dry low drums and glass over the highlands.
  if(!thin){
    if(menu&&(measure===0||measure===4)) {
      for(let i=1;i<=3;i++)note('keys',i*.145,chord[i],5,.057,-.38+i*.21,.79);
      hit('tom',.045,.091,-.37,.49);
    } else if(warm) {
      const accent=measure%2?3:6;
      for(let i=2;i<=4;i++)note('keys',accent+.086*i,chord[i],1.54,.056,.29,.58);
      if(measure%2===0)note('wood',13,chord[3]+12,1.9,.038,-.42,.61);
    } else if(wood){
      hit('cross',3,.047,-.39,.31);
      hit('cross',11.07,.058,.31,.37);
      if(measure%2===0)note('wood',10,chord[2]+12,2.6,.061,-.46,.63);
    } else if(dry) {
      hit('tom',3,.109,-.37,.24);
      hit('tom',9,.078,.23,.28);
      if(measure%2===0)note('pluck',10.04,chord[1]+12,3.8,.08,-.38,.44);
    } else if(high && measure%2===0) {
      note('glass',.67,chord[2]+12,5,.048,-.51,.89);
      note('glass',6.13,chord[3]+12,3.6,.032,.53,.93);
    }
  } else if(measure===7) {
    hit('wash',0,.041,-.25,.95);
  }

  // Humanized kit and occasional turnarounds. Rim and hats stay soft, so
  // short game cues can occupy the midrange without fighting the groove.
  if(!thin||measure%2===0)hit('kick',0,.18*(.4+.6*pulse),0,.022);
  if (!thin) {
    for(const at of theme.kick.slice(1)){
      if(measure%2||at>=8)hit('kick',at,.117*pulse,0,.018);
    }
    for(const at of theme.rim) {
      hit(menu||dry?'snare':'cross',at,(dry ? .108:.09)*pulse,.13,.28);
      if (wood)hit('tom',at+.06,.046*pulse,-.31,.36);
    }
    for(let at=2;at<16;at+=2) {
      if(random()<.17)continue;
      const open=at%4===2;
      hit(open&&at===14?'brush':'tick',at,(open ? .039:.024)*pulse,.34,.18);
      if ((wood||warm)&&open)hit('tick',at+1,.024*pulse,-.33,.22);
    }
    if(ending || measure===3) {
      hit('tom',12.08,.074,-.22,.45);
      hit('tom',14.95,.052,.35,.39);
    }
  }

  // The tension stem always runs underneath. Raising it brings in the low
  // ostinato, rolling accents and wider sustained response on the same beat.
  const figure=(measure%4===3||ending)?[0,3,7,10,12,15]:dry?[0,2,5,8,10,13]:[0,3,6,8,11,14];
  for(let i=0;i<figure.length;i++) {
    const at=figure[i], pitch=i%3===0?bass+12:chord[i%2===0?2:1];
    drive.note('pluck',at,pitch,i%3===0?2.6:1.65,i%3===0 ? .141:.108,i%2 ? .21:-.19,.25);
    if(i%2===1)drive.hit('tick',at,.049,-.28,.19);
    if(i===0||i===3)drive.note('pluck',at+.035,chord[2]+12,1.62,.068,.38,.34);
  }
  drive.hit('kick',0,.077,0,.02);
  drive.hit('kick',8,.142,0,.036);
  drive.hit('snare',4,.109,-.1,.32);
  drive.hit('snare',12,.133,.1,.32);
  drive.hit('brush',14,.069,.36,.35);
  for(const at of ending?[6,9,12,14,15]:[6,11]) {
    drive.hit('tom',at,.128,at%2 ? .39:-.34,.3);
  }
  if (measure%4<3){
    drive.note('horn',2,chord[2],7,.094,-.22,.46);
    drive.note('horn',8,chord[3],5.4,.086,.32,.52);
  } else {
    drive.hit('wash',0,.031,-.2,.71);
  }
}

function createScore(name,rate,bank) {
  const theme=themes[name];
  const grids=[theme.verse,theme.reply].map(chart=>chart.split(' ').map(key=>chords[key]));
  const n=Math.round(240*rate/theme.bpm);
  const main=stem(n,rate,name==='highland'?1.41:name==='mesa' ? .76:1.14);
  const extra=stem(n,rate,.87);
  const random=seeded(719959+theme.bpm);
  const performanceSeed=seeded(268839+theme.bpm);
  const bed=player(main,bank,n,rate,theme.swing,performanceSeed);
  const drive=player(extra,bank,n,rate,theme.swing,performanceSeed);
  let bar=0;
  const section=i=>sections[Math.floor(i/8)%sections.length];
  const harmony=i=>grids[section(i).reply?1:0][i%8];
  // Queue complete voices, then render a few at a time. Scheduling stays well
  // ahead of the sound card without a long periodic task on the render thread.
  function prepare(base,accent){
    const jobs=[];
    const queue=track=>({
      note(...args){ jobs.push(()=>track.note(...args)); },
      hit(...args){ jobs.push(()=>track.hit(...args)); }
    });
    arrange(name,theme,bar,harmony(bar),harmony(bar+1),section(bar),queue(bed),queue(drive),random);
    jobs.push(()=>main.finish(base,name==='menu'?1.028:.884),()=>extra.finish(accent,.96));
    bar++;
    return batch(jobs);
  }
  return {frames:n+overlap,duration:n/rate,prepare};
}

export function createMusic(audioContext,outputNode) {
  const ctx=audioContext;
  const rate=ctx?.sampleRate===44100||ctx?.sampleRate===88200?22050:24000;
  // Offline contexts need their first buffer queued synchronously.
  const realtime=Number.isFinite(ctx?.baseLatency) && !ctx?.startRendering;
  let bank=null, active=null, fading=null, disposed=false, serial=0;
  // Yield a real task between render slices, without the timer nesting clamp.
  const tasks=realtime&&typeof MessageChannel!=='undefined'?new MessageChannel():null;
  if(tasks)tasks.port1.onmessage=({data})=>{ if(active?.id===data)pump(active); };
  function defer(song) {
    if(tasks)tasks.port2.postMessage(song.id);
    else song.timer=setTimeout(()=>pump(song),0);
  }

  function release(song) {
    if(!song)return;
    clearTimeout(song.timer);
    for(const source of song.sources){
      source.onended=null;
      if(ctx.state!=='closed')source.stop();
      source.disconnect();
    }
    song.sources.clear();
    song.master.disconnect();
    song.accent.disconnect();
    if(fading===song)fading=null;
    if(active===song)active=null;
  }

  function stop(){
    if(!active)return;
    const song=active;
    active=null;
    clearTimeout(song.timer);
    release(fading);
    if(ctx.state!=='running'||!song.sources.size){
      release(song);
      return;
    }
    fading=song;
    song.score=song.batch=null;
    const now=ctx.currentTime;
    const fader=song.master.gain;
    if(fader.cancelAndHoldAtTime)fader.cancelAndHoldAtTime(now);
    else fader.cancelScheduledValues?.(now);
    fader.setTargetAtTime(0,now,.089);
    for(const src of song.sources)src.stop(now+.55);
  }

  function schedule(song,buffer,bus,time) {
    const src=ctx.createBufferSource();
    src.buffer=buffer;
    src.connect(bus);
    song.sources.add(src);
    src.onended=()=>{
      song.sources.delete(src);
      src.disconnect();
      if(song===fading&&!song.sources.size)release(song);
    };
    src.start(time);
  }

  function pump(song) {
    if(song!==active)return;
    if(ctx.state==='closed'){ release(song); return; }
    const lead=1.48;
    if(song.nextAt-ctx.currentTime<lead+.01) {
      const left=song.nextAt-ctx.currentTime;
      const urgent=song.nextAt>0 && left<.38;
      const budget=realtime&&!urgent?performance.now()+3.1:Infinity;
      if(!song.batch) {
        bank??=instruments(rate);
        song.score??=createScore(song.name,rate,bank);
        const {frames,prepare}=song.score;
        const a=ctx.createBuffer(2,frames,rate), b=ctx.createBuffer(2,frames,rate);
        song.batch={a,b,fill:prepare(a,b)};
      }
      const {a,b,fill}=song.batch;
      if(!bank.prepare(budget)||!fill(budget)) {
        defer(song);
        return;
      }
      song.batch=null;
      // After a background-tab stall, continue from the next musical bar.
      // Never enqueue a burst of notes to catch up with an old timer.
      const at=Math.max(ctx.currentTime+.026,song.nextAt);
      if(!song.nextAt)song.master.gain.setTargetAtTime(1,at,song.crossfade ? .194:.032);
      schedule(song,a,song.master,at);
      schedule(song,b,song.accent,at);
      song.nextAt=at+song.score.duration;
    }
    // Suspended contexts hold their clock still. Avoid waking repeatedly
    // if the last visible frame happened a few milliseconds before a refill.
    const resting=ctx.state==='suspended'||ctx.state==='interrupted';
    const delay=Math.max(resting ? .55:.042,song.nextAt-ctx.currentTime-lead);
    song.timer=setTimeout(()=>pump(song),Math.round(delay*1000));
  }

  function play(theme='menu') {
    if(disposed||!ctx?.createBuffer||!outputNode||ctx.state==='closed')return;
    const name=Object.hasOwn(themes,theme)?theme:'menu';
    if(active?.name===name)return;
    stop();
    const master=ctx.createGain(),accent=ctx.createGain();
    master.connect(outputNode);
    accent.connect(master);
    accent.gain.value=0;
    master.gain.value=0;
    const song={id:++serial,name,score:null,batch:null,master,accent,intensity:0,
      nextAt:0,sources:new Set(),timer:null,crossfade:!!fading};
    active=song;
    if(realtime)defer(song);
    else pump(song);
  }
  function tension(value) {
    if(!active||ctx.state==='closed')return;
    const target=Number.isFinite(value)?clamp(value):0;
    const delta=target-active.intensity;
    if(delta===0||(target>0&&target<1&&Math.abs(delta)<.015))return;
    active.intensity=target;
    active.accent.gain.setTargetAtTime(target,ctx.currentTime,delta>0 ? .24:.84);
  }
  function dispose(){
    if(disposed)return;
    disposed=true;
    tasks?.port1.close();
    tasks?.port2.close();
    release(active);
    release(fading);
    bank=null;
  }
  return {play,tension,stop,dispose};
}
