import {createMap} from './maps.js';
import {isValidSave} from './validate-save.js';
import {Navigation} from './navigation.js';
import {Orders} from './orders.js';
import {ok,fail} from './base.js';
import {rules,missions,DT,dist,titleOf,clamp} from './rules.js';

const savedKeys = [
  'mapId','time','steps','credits','entities','sites','veins','nextId','deliveries',
  'earned','trained','built','lost','won','tech','project','wave','cleared','waveAt','assaults',
  'lastAlarm','lastBlocked','impacts','tensionUntil','recovery','checkpoint','stats','recon','drillActive'
];
function copy(value) { return JSON.parse(JSON.stringify(value)); }

export class Simulation extends Orders {
  constructor(mapId=1,snapshot=null) {
    super();
    if(!Number.isInteger(mapId)||!missions[mapId]) throw Error('알 수 없는 작전입니다.');
    this.mapId=mapId;
    this.mission=missions[mapId];
    const map=this.map=createMap(mapId);
    this.teamColor='#2354de';
    this.nav=new Navigation(map);
    this.fog=new Uint8Array(map.w*map.h);
    this.events=[];
    this.impacts=[];
    this.entities=[];
    this.nextId=1;
    this.sites=map.sites.map((s,i)=>({...s,id:-1000-i,captured:false,progress:0,team:-1}));
    this.veins=map.veins.map((v,i)=>({...v,id:-1-i,initial:v.amount}));
    this.steps=0;this.time=0;
    this.credits=this.mission.cash;
    this.deliveries=0;this.earned=0;this.trained={};this.built={};
    this.lost=false;this.won=false;this.tech=0;this.project=null;
    this.wave=0;this.cleared=0;this.waveAt=null;this.assaults=0;
    this.lastAlarm=-60;this.lastBlocked=-60;this.tensionUntil=0;
    this.recovery=0;this.checkpoint=0;this.drillActive=false;this.stats={lost:0,defeated:0};this.recon=false;
    if(snapshot) {
      if(!isValidSave(snapshot,map))throw Error('저장 파일을 읽을 수 없습니다.');
      const saved=copy(snapshot);
      for(const key of savedKeys) if(Object.hasOwn(saved,key))this[key]=saved[key];
      this.fog.set(saved.fog);
    } else {
      for(const p of map.spawns) {
        const e=this.spawn(p.kind,p.x,p.z,p.team,p.yaw||0);
        if(e.team && e.building){e.hp=e.maxHp=Math.round(e.hp*.48);}
      }
    }
    this.syncStatic();
    this.recount();
    this.updateFog();
    this.updateFocus();
  }
  snapshot() {
    const state={version:1};
    for(const k of savedKeys)state[k]=this[k];
    return {...copy(state),fog:Array.from(this.fog)};
  }
  cell(x,z) {
    const m=this.map;
    return x<0||z<0||x>=m.w||z>=m.h?-1:Math.floor(z)*m.w+Math.floor(x);
  }
  canSee(x,z) { return this.fog[this.cell(x,z)]===2; }
  updateFog() {
    const {w,h}=this.map,f=this.fog;
    if(this.hasRadar && !this.recon){
      this.recon=true;f.fill(1);
      this.emit('ping',this.map.home);
      for(const v of this.veins) v.discovered=true;
    } else for(let i=0;i<f.length;i++) if(f[i]===2)f[i]=1;
    function reveal(e,r) {
      const x=e.x-.5,z=e.z-.5;
      for(let j=Math.max(0,Math.ceil(z-r)); j<=Math.min(h-1,z+r); j++){
        const width=Math.sqrt(Math.max(0,r*r-(j-z)**2));
        f.fill(2,j*w+Math.max(0,Math.ceil(x-width)),j*w+Math.min(w,Math.floor(x+width)+1));
      }
    }
    for(const e of this.entities) if(!e.team && e.hp>0) {
      const range=e.build<1?4:(e.kind==='radar'&&!this.hasRadar)?10:rules[e.kind].vision;
      reveal(e,range);
    }
    for(const s of this.sites)if(s.captured&&s.kind==='relay')reveal(s,17);
    for(const e of this.entities)e.visible=!e.team||this.canSee(e.x,e.z);
    for(const v of this.veins)if(this.canSee(v.x,v.z))v.discovered=true;
  }
  objectives() {
    const id=this.mapId;
    const kind=this.mission.facility;
    const out=[{label:titleOf(kind)+' 건설',done:!!this.built[kind],kind}];
    const cap=this.sites.filter(s=>s.target&&s.captured).length;
    if(id===1)out.push({label:'첫 광석 운송',done:this.deliveries>0},{label:'해변 보급품 회수',done:cap>=1});
    if(id===2||id===3){
      const n=Object.entries(this.trained).reduce((n,[k,v])=>n+(rules[k].producer===kind?v:0),0);
      const total=id===2?1:2;
      out.push({label:id===2?'보병 2명 훈련':'차량 2대 생산',count:Math.min(2,n),total:2,done:n>=2},
        {label:id===2?'숲속 중계기 확보':'중계기 2곳 확보',count:cap,total,done:cap>=total});
    }
    if(id===4)out.push({label:'해협 방어',count:this.cleared,total:3,done:this.cleared>=3});
    return out;
  }
  get currentTarget() {
    return this.sites.find(s=>s.target&&!s.captured);
  }
  updateFocus() {
    const id=this.mapId,kind=this.mission.facility;
    this.stage=this.objectives().findIndex(a=>!a.done);
    if(this.stage===0) {
      const active=this.mine(kind)[0];
      const old=this.map.suggested;
      if(!active&&this.obstruction({...old,w:rules[kind].w,d:rules[kind].d})&&this.plotRetry!==this.nextId) {
        const vacant=this.nearbySite(kind,old,0,20);
        if(vacant)this.map.suggested={x:vacant.x,z:vacant.z};
        if(!this.reason(kind))this.plotRetry=this.nextId;
      }
      this.focus=active||this.map.suggested;
    }
    else if(this.stage===1 && id===1)this.focus=this.mine('harvester')[0]||this.mine('hq')[0];
    else if(this.stage===1 && id<4)this.focus=this.mine(kind)[0]||this.map.suggested;
    else if(id===4&&(!this.won||this.entities.some(e=>e.wave))) {
      // An active scan follows the closest contact. Without power the last known
      // entrance remains on the map until the wave comes into sight.
      const party=this.entities.filter(e=>e.wave&&e.hp>0);
      const threat=party.sort((a,b)=>dist(a,this.map.home)-dist(b,this.map.home))[0];
      this.focus=threat?(threat.visible||this.hasRadar?
        {x:threat.x,z:threat.z,contact:threat.id}:threat.origin):this.waveOrigin;
    } else this.focus=this.currentTarget||null;
  }
  updateSites(dt) {
    for(const s of this.sites) {
      if(s.captured||s.kind==='wreck')continue;
      let ally=false,engineer=false,opposed=false;
      for(const e of this.entities) {
        if(e.building || e.hp<=0 || dist(e,s)>(e.team?5.6:3.9))continue;
        if(e.team)opposed=true;
        else {ally=true; if(e.kind==='engineer')engineer=true;}
      }
      s.contested=ally&&opposed;
      s.progress=clamp(s.progress+dt*(ally?(opposed?0:engineer?.8:s.kind==='relay'?.3:.66):-.2),0,1);
      if(s.progress>=1) {
        s.captured=true;s.team=0;
        const reward=s.kind==='cache'?420:250;
        this.credits+=reward;
        this.emit('capture',s,{value:reward,size:1.45});
        this.notify((s.kind==='cache'?'보급품 회수':'중계기 확보')+'  +'+reward,s,'objective');
      }
    }
  }
  get waveOrigin() {return this.map.approaches[this.wave%this.map.approaches.length];}
  sendWave(n,extra=false) {
    const squads=[
      ['scout','scout','buggy'],
      ['buggy','scout','tank','scout'],
      ['tank','scout','buggy','scout','tank','buggy']
    ];
    const point=this.map.approaches[(n-1)%this.map.approaches.length];
    const kinds=extra?[...squads[2],...Array(Math.min(6,this.assaults)).fill('tank')]:squads[n-1];
    for(let i=0;i<kinds.length;i++) {
      const spec=rules[kinds[i]];
      const origin=!extra && n===3 && i%2?this.map.approaches[0]:point;
      const p=this.nav.nearest(origin.x+Math.cos(i*2.4)*Math.sqrt(i)*2,origin.z+Math.sin(i*2.4)*Math.sqrt(i)*2,spec.r);
      if(!p)continue;
      const e=this.spawn(kinds[i],p.x,p.z,1);
      e.wave=n;e.order={mode:'assault'};e.spawnTime=this.time;
    }
    this.waveAt=null;
    this.tensionUntil=this.time+20;
    this.emit('ping',point);
    if(!extra&&n===3)this.emit('ping',this.map.approaches[0]);
    this.notify((extra?'추가 방어 훈련':n+'차 접근')+' · 상대 부대가 이동합니다.',point,'warning');
  }
  startRaid() {
    if(!this.won || this.mapId!==4 || this.entities.some(e=>e.wave))return fail('아직 방어 훈련을 시작할 수 없습니다.');
    this.assaults++;
    this.drillActive=true;
    this.sendWave(this.assaults+3,true);
    return ok();
  }
  director(dt) {
    this.updateSites(dt);
    const id=this.mapId;
    if(this.lost)return;
    if(id===1 && !this.mine('scout').length && !this.won) {
      this.recovery+=dt;
      if(this.recovery>12) {
        const home=this.mine('hq')[0];
        if(home) {
          const p=this.nav.nearest(home.x,home.z+4,.55);
          if(p){this.spawn('scout',p.x,p.z);this.notify('본부에서 정찰 인력을 보냈습니다.',home);}
        }
        this.recovery=0;
      }
    }
    if(id===4 && this.built.radar) {
      const active=this.entities.some(e=>e.team&&e.wave);
      if(active && this.won)this.drillActive=true;
      if(!active && this.drillActive) {
        this.drillActive=false;
        this.credits+=600;
        this.notify('방어 훈련 완료  +600',this.map.home,'objective');
        this.emit('checkpoint',this.map.home);
      }
      if(!active && this.cleared<this.wave) {
        this.cleared=this.wave;
        this.credits+=350;
        this.notify(this.wave+'차 방어 성공  +350',this.map.home,'objective');
      }
      if(!active&&this.wave<3){
        if(this.waveAt===null) {
          this.waveAt=this.time+(this.wave===0?20:24);
          this.emit('ping',this.waveOrigin);
          if(this.wave===2)this.emit('ping',this.map.approaches[0]);
          this.emit('checkpoint',this.map.home);
        }
        if(this.time>=this.waveAt)this.sendWave(++this.wave);
      }
    }
    if(this.steps%4===0 || this.dirty) {
      const tasks=this.objectives(),n=tasks.filter(a=>a.done).length;
      if(n>this.checkpoint) {
        this.checkpoint=n;
        if(n===tasks.length) {
          this.won=true;
          this.emit('victory',this.map.home);
        } else this.emit('objective',this.map.home);
      }
      this.updateFocus();
    }
  }
  removeFallen() {
    let changed=false;
    for(let i=this.entities.length-1;i>=0;i--) {
      const e=this.entities[i];
      if(e.hp>0)continue;
      if(e.passengers?.length)this.unload(e.id);
      this.emit('destroy',e,{size:Math.min(2.4,e.r)});
      this.stats[e.team?'defeated':'lost']++;
      this.nav.clear(e);this.entities.splice(i,1);changed=true;
      if(e.building)this.dirty=true;
    }
    if(changed) {
      if(this.dirty)this.syncStatic();
      this.recount();
      if(!this.mine('hq').length && !this.lost){
        this.lost=true;this.emit('defeat',this.map.home);
      }
    }
  }
  tick(dt=DT) {
    if(this.lost)return;
    this.steps++;this.time=this.steps*DT;
    if(this.dirty)this.syncStatic();
    this.impactsDue();this.removeFallen();
    if(this.lost)return;
    this.economy(dt);
    // New entities enter the movement pass on the next tick.
    const units=[];
    for(let i=0,n=this.entities.length;i<n;i++) {
      const e=this.entities[i]; e.cd=Math.max(0,e.cd-dt);
      if(e.building)this.operate(e,dt);
      else {this.runUnit(e,dt);units.push(e);}
    }
    this.nav.resolve(units,dt);
    if(this.steps%3===0 || this.dirty)this.updateFog();
    this.director(dt);
    if(this.dirty)this.recount();
  }
}

