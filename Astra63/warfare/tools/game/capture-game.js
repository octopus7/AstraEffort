// Browser-side capture harness. All state changes come from game commands and
// fixed simulation steps. The camera and edits are directed for the preview.
import {Session} from '../../src/game/session.js';
import {Simulation} from '../../src/game/sim.js';
import {World} from '../../src/game/world.js';
import {rules,dist} from '../../src/game/rules.js';
import {opponentPaint} from '../../src/materials.js';
import {mainMenu,successPanel} from '../../src/game/menu.js';
import {createSounds} from '../../src/game/sounds.js';
import {instruments,createScore} from '../../src/game/music.js';

const $=id=>document.getElementById(id);
const world=new World($('playfield'),{quality:'high',capture:true});
const prefs={tips:true,muted:false,edge:false,teamColor:'#2354de'};
const cues=[];
let frameTime=0,ss,sim,order,acted,start,span,camA,camB;
const audio={tension(){},play(type,data){cues.push({type,data,t:frameTime});}};
const formations=s=>s.mine().filter(e=>!e.building&&rules[e.kind].damage);
function checked(result) {if(!result.ok)throw Error(result.reason);}
function dispatch(s) {
  const p=s.currentTarget;
  if(p)checked(s.order(formations(s).map(e=>e.id),'capture',p.x,p.z,p.id));
}
function respond(s){
  const home=s.map.home;
  const nearest=s.entities.filter(e=>e.team&&e.visible&&dist(e,home)<=27)
    .sort((a,b)=>dist(a,home)-dist(b,home))[0];
  const ready=formations(s).filter(e=>e.status!=='attack');
  if(nearest&&ready.length)checked(s.order(ready.map(e=>e.id),'attackMove',nearest.x,nearest.z,nearest.id));
}
function prime(id,t){
  const s=new Simulation(id);
  const {x,z}=s.map.suggested;
  if(t){
    checked(s.place(s.mission.facility,x,z));
    if(id===4)for(let n=0;n<4;n++)checked(s.train('tank'));
    for(let i=0;i<t*20;i++) {
      if(id===2||id===3){
        if(i===(id===2?125:165))for(let n=0;n<2;n++)checked(s.train(id===2?'scout':'tank'));
        if(i===(id===2?250:430))dispatch(s);
      }
      if(id===4&&i%40===0&&!s.won)respond(s);
      s.tick();
      if(s.lost)throw Error('Mission failed');
      s.events.length=0;
    }
  }
  s.teamColor=id===2?'#058c7a':prefs.teamColor;
  s.enemyColor=opponentPaint(s.teamColor,'auto');
  return s;
}
function win(event){
  if(event!=='victory')throw Error('Mission interrupted');
  $('popup').innerHTML=successPanel(sim);
  $('popup').hidden=false;
  ss.freeze(true);
}
window.enter=async ({id,from,begin,duration,a,b,mode,rate})=>{
  ss?.dispose();
  ss=null;
  world.clear();
  start=frameTime=begin;
  span=duration;camA=a;camB=b;
  acted=new Set();
  order=mode;
  $('popup').hidden=true;
  $('titleScreen').hidden=!!id;$('game').hidden=!id;
  if(!id) {
    $('titleScreen').innerHTML=mainMenu({last:0,unlocked:1,prefs,persistent:true});
    return;
  }
  sim=prime(id,from);
  const rig=world.load(sim,innerWidth,innerHeight);
  ss=new Session({sim,world,rig,prefs,audio,save(){},outcome:win,pause(){},toast(){},speed:rate||2});
  if(mode==='convoy'){
    ss.select([sim.mine('factory')[0].id],false,false);
    ss.action('trainMenu');
  }else if(mode==='battle'||mode==='defend')ss.army(false);
  if(mode==='research'&&!sim.won)throw Error('Defense unfinished');
  ss.draw(0);
  await document.fonts.ready;
};
const mix=(a,b,t)=>a+(b-a)*t;
const once=(name,at,t,fn)=>{
  if(t>=at&&!acted.has(name)){acted.add(name);fn();}
};
window.drawFrame=async (elapsed,dt)=>{
  frameTime=start+elapsed;
  if(!ss)return;
  const t=elapsed/span,q=t*t*(3-2*t);
  if(!ss.paused){
    ss.rig.restore({x:mix(camA[0],camB[0],q),z:mix(camA[1],camB[1],q),height:mix(camA[2],camB[2],q)});
    const {x,z}=sim.map.suggested;
    if(order==='build'){
      const lead=sim.mapId===1?1.3:sim.mapId===2?.45:.5;
      once('plan',sim.mapId===1?.55:0,elapsed,()=>{audio.play('click');ss.chooseBuilding(sim.mission.facility);});
      once('place',lead,elapsed,()=>{audio.play('click');ss.construct(x,z);});
      if(sim.mapId===2) {
        once('first',3.7,elapsed,()=>ss.train('scout'));
        once('second',4.05,elapsed,()=>ss.train('scout'));
      }
      if(sim.mapId===1){
        once('truck',5.2,elapsed,()=>ss.select([sim.mine('harvester')[0].id]));
        once('squad',9.65,elapsed,()=>ss.army(false));
      }
    }
    if(order==='convoy')once('go',1.45,elapsed,()=>{
      ss.army(false);
      const target=sim.currentTarget;
      ss.command(target.x,target.z,target.id);
    });
    if(order==='defend'){
      const sec=Math.floor(sim.time/2);
      once('wave'+sec,0,elapsed,()=>respond(sim));
    }
    if(order==='research'){
      once('research',.45,elapsed,()=>{audio.play('click');ss.action('research');});
      if(sim.unlocked('silo')){
        once('plan',3.9,elapsed,()=>{ss.chooseBuilding('silo');ss.setPreview(13.5,64);});
        once('expand',4.6,elapsed,()=>ss.construct(13.5,64));
      }
    }
  }
  ss.draw(dt);
  if([...document.images].some(el=>!el.complete)){
    await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})));
  }
};
window.summary=()=>ss?{id:sim.mapId,seconds:sim.time,stage:sim.stage,won:sim.won,trained:sim.trained,
  built:sim.built,tech:sim.tech,selected:ss.selection().map(o=>o.kind),cues:cues.length}:null;
window.mix=async duration=>{
  const rate=24000,n=duration*rate;
  const ctx=new OfflineAudioContext(2,n,rate);
  const limiter=ctx.createDynamicsCompressor();
  limiter.threshold.value=-8;limiter.ratio.value=5;limiter.attack.value=.005;limiter.release.value=.2;
  limiter.connect(ctx.destination);
  const bank=instruments(rate);
  const track=createScore('coast',rate,bank);
  const score=ctx.createGain(),effects=ctx.createGain();
  score.gain.value=.96;effects.gain.value=.69;score.connect(limiter);effects.connect(limiter);
  const drum=ctx.createGain();drum.gain.value=.14;
  drum.gain.setTargetAtTime(.42,11,.3);drum.gain.setTargetAtTime(.96,19,.33);
  drum.gain.setTargetAtTime(.3,52,1.2);drum.connect(score);
  score.gain.setTargetAtTime(0,duration-1.8,.45);
  for(let at=.015;at<duration;at+=track.duration){
    const main=ctx.createBuffer(2,track.frames,rate),accent=ctx.createBuffer(2,track.frames,rate);
    const render=track.prepare(main,accent);
    if(!bank.prepare(Infinity)||!render(Infinity))throw Error('Score did not render');
    for(const [buffer,dest] of [[main,score],[accent,drum]]){
      const src=ctx.createBufferSource();src.buffer=buffer;src.connect(dest);src.start(at);
    }
  }
  const sounds=createSounds(ctx,effects);
  const points=new Map();
  for(const cue of cues) {
    const k=Math.max(1,Math.round(cue.t*rate/128));
    if(k*128>=n-128)continue;
    if(!points.has(k))points.set(k,[]);
    points.get(k).push(cue);
  }
  const ready=[...points].map(([k,list])=>ctx.suspend(k*128/rate).then(()=>{
    for(const event of list)sounds.play(event.type,event.data);
    return ctx.resume();
  }));
  const buffer=await ctx.startRendering();
  await Promise.all(ready);
  const pcm=new Int16Array(n*2);
  for(let ch=0;ch<2;ch++) {
    const samples=buffer.getChannelData(ch);
    for(let i=0;i<n;i++)pcm[i*2+ch]=Math.max(-32767,Math.min(32767,Math.round(samples[i]*32760)));
  }
  const raw=new Uint8Array(pcm.buffer);
  let str='';
  for(let i=0;i<raw.length;i+=8192)str+=String.fromCharCode(...raw.subarray(i,i+8192));
  return btoa(str);
};
