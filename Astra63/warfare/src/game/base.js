import {rules, research, titleOf, dist, nearBox, clamp, snap} from './rules.js';

export const ok = data=>({ok:true,...data});
export const fail = reason=>({ok:false,reason});
const circleHits = (box,center,r)=>nearBox(center,box) < r-.0001;
const boxHits = (a,b)=>Math.abs(a.x-b.x) < (a.w+b.w)*.5-.0001 && Math.abs(a.z-b.z) < (a.d+b.d)*.5-.0001;

// Infrastructure, production and economy. Neither rendering nor audio is required to play a tick.
export class Base {
  get(id) { return this.entities.find(e=>e.id===id && e.hp>0); }
  mine(kind,ready=false) {
    return this.entities.filter(e=>!e.team && (!kind || e.kind===kind) && e.hp>0 && (!ready || e.build===1));
  }
  has(kind) { return this.entities.some(e=>!e.team && e.kind===kind && e.hp>0 && e.build===1); }
  get freeplay() { return this.won; }
  // Each secured outpost gets the next facility immediately, including on reload.
  get phase() { return this.mapId+(this.won?1:0); }
  emit(type,point={},extra={}) {
    if (this.events.length>450) this.events.splice(0,125);
    this.events.push({type,x:point.x,z:point.z,kind:point.kind,team:point.team,air:!!point.air,...extra});
  }
  notify(text,point={},sound='ready') { this.emit('notice',point,{text,sound}); }
  spawn(kind,x,z,team=0,yaw=0,build=1) {
    const spec=rules[kind];
    const e={id:this.nextId++,kind,team,x,z,yaw,hp:spec.hp*(.25+.75*build),maxHp:spec.hp,
      w:spec.w,d:spec.d,r:spec.r,speed:spec.speed||0,building:spec.building,air:!!spec.air,build,
      moving:false,active:false,status:build===1?'idle':'build',cargo:0,capacity:spec.capacity||0,
      visible:!team||this.canSee(x,z),queue:[],order:null,cd:0};
    if(spec.transport) e.passengers=[];
    if(team===1) e.origin={x,z};
    this.entities.push(e);
    this.dirty=true;
    return e;
  }
  syncStatic() {
    const solids=this.entities.filter(e=>e.building && e.hp>0 && e.kind!=='gate');
    const obstacles=[...this.veins,...this.sites.filter(s=>s.kind==='wreck').map(s=>({x:s.x,z:s.z,r:1.6}))];
    this.nav.sync(solids,obstacles);
    this.dirty=false;
  }
  recount() {
    let total=0,used=0,count=0,pending=0,limit=28,storage=0,radar=false;
    const auras=[];
    for(const e of this.entities) {
      if(e.team || e.hp<=0) continue;
      if(!e.building){count+=1+(e.passengers?.length||0); continue;}
      pending+=e.queue.length;
      if(e.build<1) continue;
      const spec=rules[e.kind];
      if(spec.power>0) total+=spec.power; else used-=spec.power;
      if(e.kind==='hq')limit+=6;
      if(e.kind==='barracks')limit+=6;
      if(e.kind==='factory')limit+=5;
      if(e.kind==='silo')storage++;
      if(e.kind==='radar')radar=true;
      if(e.kind==='orb')auras.push(e);
    }
    this.power={total,used,low:used>total};
    this.population={count,pending,limit:Math.min(64,limit)};
    this.bonus=Math.min(3,storage)*.2;
    this.hasRadar=radar&&used<=total;
    this.shields=used<=total ? auras : [];
  }
  buildZones() {
    return this.entities.filter(e=>!e.team && e.building && e.hp>0 && e.build===1 && rules[e.kind].zone)
      .map(e=>({x:e.x,z:e.z,r:rules[e.kind].zone}));
  }
  tileVacant(i,j) {
    const {w,h,tiles}=this.map;
    if(i<0||j<0||i>=w||j>=h || tiles[j*w+i]>2 || this.fog[j*w+i]!==2) return false;
    return !this.obstruction({x:i+.5,z:j+.5,w:1,d:1});
  }
  obstruction(box,ignore=null) {
    return this.entities.some(e=>e.id!==ignore && e.building && e.hp>0 && boxHits(e,box)) ||
      this.veins.some(v=>circleHits(box,v,v.r+.15)) ||
      this.sites.some(s=>circleHits(box,s,s.kind==='wreck'?1.6:1.18));
  }
  unlocked(kind) {
    const def=rules[kind];
    if(!def || this.phase<def.phase) return false;
    if(def.building) {
      const rank=research.indexOf(kind);
      return rank<0 || rank<this.tech;
    }
    return [def.requires,def.producer].every(id=>!id || this.unlocked(id));
  }
  reason(kind,ignorePrice=false) {
    const def=rules[kind];
    if(!def||kind==='hq')return '건설할 수 없습니다.';
    if(!this.unlocked(kind)) return '아직 열리지 않았습니다.';
    if(def.requires && !this.has(def.requires)) return titleOf(def.requires)+' 완공 필요';
    if(!def.building) {
      if(!this.has(def.producer)) return titleOf(def.producer)+' 완공 필요';
      if(this.population.count+this.population.pending>=this.population.limit) return '부대 한도에 도달했습니다.';
      if(!this.mine(def.producer,true).some(e=>e.queue.length<6))return '생산 대기열이 가득 찼습니다.';
    }
    if(!ignorePrice && this.credits < def.cost)return '크레딧 '+Math.ceil(def.cost-this.credits)+' 부족';
    return '';
  }
  canPlace(kind,x,z,rig=null,turns=0) {
    const def=rules[kind];
    if(!def?.building || !Number.isFinite(x+z))return fail('위치를 확인하세요.');
    const quarter=Number.isInteger(turns)?(turns%4+4)%4:0;
    const width=quarter%2?def.d:def.w,depth=quarter%2?def.w:def.d;
    const box={kind,x:snap(x,width),z:snap(z,depth),w:width,d:depth,yaw:quarter*Math.PI/2};
    const deny=reason=>({...box,ok:false,reason});
    if(!rig) {
      const why=this.reason(kind);
      if(why) return deny(why);
      if(!this.buildZones().some(p=>dist(p,box)<=p.r))return deny('기지의 건설 범위를 벗어났습니다.');
    }
    const {tiles,w,h}=this.map;
    for(let j=Math.floor(box.z-box.d/2);j<Math.ceil(box.z+box.d/2);++j){
      for(let i=Math.floor(box.x-box.w/2);i<Math.ceil(box.x+box.w/2);++i){
        if(i<0||j<0||i>=w||j>=h||tiles[j*w+i]>2)return deny('평평한 육지 위에 놓으세요.');
        if(this.fog[j*w+i]!==2)return deny('시야를 확보하세요.');
      }
    }
    if(this.obstruction(box))return deny('다른 시설이나 자원과 겹칩니다.');
    if(this.entities.some(e=>e.team && !e.air && e.visible && circleHits(box,e,e.r)))return deny('상대 부대와 겹칩니다.');
    return ok(box);
  }
  nearbySite(kind,center,turns=0,limit=14) {
    if(this.reason(kind))return null;
    const def=rules[kind];
    const original=this.canPlace(kind,center.x,center.z,null,turns);
    if(original.ok)return original;
    // Search outward only on a new selection. Manual pointer movement never
    // jumps from an illegal tile to a different plot.
    let best=null,score=Infinity;
    const yards=this.mine().filter(b=>b.building&&['hq','barracks','factory','refinery','hive'].includes(b.kind));
    const workers=this.entities.filter(e=>!e.building&&!e.team&&!e.air);
    const deposits=this.veins.filter(v=>v.discovered&&v.amount>0);
    const exits=[],corridors=[];
    // All candidate plots share the same exits and ore routes.
    for(const b of yards){
      exits.push({building:b,ahead:{x:b.x+Math.sin(b.yaw)*(b.w*.5+1.7),
        z:b.z+Math.cos(b.yaw)*(b.d*.5+1.7)}});
      if(b.kind!=='refinery'||!deposits.length)continue;
      const vein=deposits.reduce((p,v)=>dist(b,v)<dist(b,p)?v:p);
      const path=[];
      for(let t=.15;t<.96;t+=.12)path.push({x:b.x*(1-t)+vein.x*t,z:b.z*(1-t)+vein.z*t});
      corridors.push(path);
    }
    const seen=new Set();
    for(let radius=1;radius<=limit&&radius<score+1;radius++){
      const samples=Math.ceil(radius*3+8);
      for(let step=0;step<samples;step++){
        const angle=step*Math.PI*2/samples;
        const px=center.x+radius*Math.cos(angle),pz=center.z+radius*Math.sin(angle);
        const key=snap(px,turns%2?def.d:def.w)+','+snap(pz,turns%2?def.w:def.d);
        if(seen.has(key))continue;
        seen.add(key);
        const plot=this.canPlace(kind,px,pz,null,turns);
        if(!plot.ok)continue;
        let value=dist(center,plot);
        if(workers.some(e=>circleHits(plot,e,e.r+.6)))value+=3;
        for(const path of corridors)if(path.some(p=>nearBox(p,plot)<1.65))value+=4;
        const padded={...plot,w:plot.w+3,d:plot.d+3};
        for(const {building,ahead} of exits) {
          if(nearBox(ahead,plot)<1.6)value+=6;
          if(boxHits(padded,building))value+=1;
        }
        if(value<score){score=value;best=plot;}
      }
    }
    return best;
  }
  place(kind,x,z,rigId=null,turns=0) {
    if(this.lost)return fail('본부를 잃었습니다.');
    const rig=rigId?this.get(rigId):null;
    if(kind==='hq' && (!rig||rig.kind!=='rig'||rig.team||dist(rig,{x,z})>1))return fail('이동 건설차가 필요합니다.');
    if(rig && kind!=='hq')return fail('전개할 수 없습니다.');
    const result=this.canPlace(kind,x,z,rig,turns);
    if(!result.ok)return result;
    this.credits-=rules[kind].cost;
    if(rig) {
      this.entities.splice(this.entities.indexOf(rig),1);
      this.nav.clear(rig);
    }
    const site=this.spawn(kind,result.x,result.z,0,result.yaw,0);
    site.w=result.w;site.d=result.d;
    this.syncStatic();
    // Crews under the foundation step clear before the first piece unfolds.
    for(const u of this.entities) if(!u.building && !u.air && circleHits(site,u,u.r+.06)) {
      const p=this.nav.nearest(u.x,u.z,u.r);
      if(p){ u.x=p.x; u.z=p.z; this.nav.clear(u); }
    }
    this.emit('start',site,{size:site.r});
    this.recount();
    return ok({id:site.id});
  }
  train(kind,producerId=null) {
    const def=rules[kind];
    if(!def||def.building||this.lost)return fail('생산할 수 없습니다.');
    const why=this.reason(kind);
    if(why)return fail(why);
    const options=this.mine(def.producer,true).filter(e=>e.queue.length<6);
    const building=options.find(e=>e.id===producerId) || options.sort((a,b)=>a.queue.length-b.queue.length)[0];
    if(!building)return fail('사용 가능한 생산 시설이 없습니다.');
    this.credits-=def.cost;
    building.queue.push({kind,progress:0,duration:def.duration});
    this.recount();
    return ok({id:building.id});
  }
  cancelTraining(id,index) {
    const e=this.get(id);
    if(!e || e.team || !Number.isInteger(index)||!e.queue[index])return fail('대기열을 확인하세요.');
    this.credits+=rules[e.queue.splice(index,1)[0].kind].cost;
    this.recount();
    return ok();
  }
  sell(id) {
    const e=this.get(id);
    if(!e || !e.building || e.team || e.kind==='hq')return fail('이 건물은 판매할 수 없습니다.');
    const refund=e.queue.reduce((s,q)=>s+rules[q.kind].cost,0)+Math.round(rules[e.kind].cost*(e.build<1 ? 1 : .6*e.hp/e.maxHp));
    this.credits+=refund;
    this.emit('start',e,{size:e.r});
    this.entities.splice(this.entities.indexOf(e),1);
    this.syncStatic();this.recount();
    this.notify((e.build<1?'건설 취소':'건물 판매')+'  +'+refund,e,'click');
    return ok();
  }
  fix(id) {
    const e=this.get(id);
    if(!e || !e.building || e.team || e.build<1 || e.hp>=e.maxHp)return fail('손상된 건물을 선택하세요.');
    e.fixing=!e.fixing;
    return ok();
  }
  researchNext() {
    const kind=research[this.tech];
    if(this.phase!==5 || !kind || this.project)return fail('지금은 새 연구를 시작할 수 없습니다.');
    const cost=150+this.tech*25;
    if(this.credits<cost)return fail('크레딧이 부족합니다.');
    this.credits-=cost;
    this.project={kind,progress:0,duration:10};
    this.notify(titleOf(kind)+' 연구 시작',this.map.home,'click');
    return ok();
  }
  rally(id,x,z) {
    const e=this.get(id);
    if(!e?.building || e.team || !Number.isFinite(x+z))return fail('시설을 선택하세요.');
    e.rally={x:clamp(x,.5,this.map.w-.5),z:clamp(z,.5,this.map.h-.5)};
    this.emit('move',e.rally);
    return ok();
  }
  exitSpot(e,def) {
    const r=def.r;
    const dxFront=Math.round(Math.sin(e.yaw)),dzFront=Math.round(Math.cos(e.yaw));
    const first=this.nav.nearest(e.x+dxFront*(e.w*.5+r+.45),
      e.z+dzFront*(e.d*.5+r+.45),r,!!def.air);
    if(!first||def.air)return first;
    // The nearest clear point can be an enclosed pocket. Prefer an exit
    // connected to the rally point, a mine or the base's open road network.
    const goals=[];
    if(e.rally)goals.push({...e.rally,range:r+.4});
    if(def.capacity)for(const v of this.veins)if(v.amount>0)goals.push({...v,range:r+v.r+.65});
    if(!goals.length) {
      for(const p of this.map.approaches)goals.push({...p,range:3});
    }
    const usable=p=>p&&goals.some(g=>this.nav.reachable(p.x,p.z,g.x,g.z,r,g.range));
    if(usable(first))return first;
    const dx=e.w*.5+r+.35,dz=e.d*.5+r+.35;
    for(const [u,v] of [[-.7,1],[.7,1],[1,0],[-1,0],[0,-1],[-1,-1],[1,-1]]) {
      const p=this.nav.nearest(e.x+dx*u,e.z+dz*v,r);
      if(p&&dist(p,e)<=Math.hypot(dx,dz)+1&&usable(p))return p;
    }
    return first;
  }
  produce(e,q) {
    const spot=this.exitSpot(e,rules[q.kind]);
    if(!spot)return;
    e.queue.shift();
    const u=this.spawn(q.kind,spot.x,spot.z,0,e.yaw);
    if(e.rally) this.order([u.id],'move',e.rally.x,e.rally.z);
    this.trained[q.kind]=(this.trained[q.kind]||0)+1;
    this.notify(rules[q.kind].ko+' 배치 완료',u);
    this.emit('complete',u,{size:u.r});
    this.recount();
  }
  operate(e,dt) {
    const spec=rules[e.kind];
    if(e.build<1) {
      const next=Math.min(1,e.build+dt/spec.duration);
      e.hp=Math.min(e.maxHp,e.hp+e.maxHp*.75*(next-e.build));
      e.build=next;
      if(next>=1) {
        if(e.maxHp-e.hp<.000001)e.hp=e.maxHp;
        e.status='idle';
        this.built[e.kind]=(this.built[e.kind]||0)+1;
        this.emit('complete',e,{id:e.id,size:Math.min(2,e.r)});
        this.notify(spec.ko+' 완공',e,'unlock');
        this.recount();
      }
      return;
    }
    if(e.fixing) {
      if(this.credits>=1) {
        e.repairClock=(e.repairClock||0)+dt;
        if(e.repairClock>=.1) {
          this.credits--;
          e.repairClock-=.1;
          e.hp=Math.min(e.maxHp,e.hp+7);
          if(this.steps%10===0) this.emit('heal',e);
        }
      }
      if(e.hp>=e.maxHp||this.credits<1)e.fixing=false;
    }
    const short=!e.team && this.power.low && spec.power<0;
    e.active=!short;
    if(e.queue.length) {
      e.status='train';
      const q=e.queue[0];
      q.progress=Math.min(1,q.progress+dt/q.duration*(short?.4:1));
      if(q.progress>=1)this.produce(e,q);
    } else e.status='idle';
    if(!short && spec.heal && !e.team)this.heal(e,dt);
    if(!short && spec.damage)this.guard(e,dt);
  }
  economy(dt) {
    if(this.project){
      this.project.progress+=dt*(this.power.low?.5:1)/this.project.duration;
      if(this.project.progress>=1) {
        this.tech++;
        this.notify(titleOf(this.project.kind)+' 설계도 개방',this.map.home,'unlock');
        this.project=null;
      }
    }
    // A small field stipend keeps a depleted island playable after mining out.
    if(this.steps%20===0) {
      const needsRecovery=this.credits<600 && (!this.has('refinery') || !this.entities.some(e=>!e.team&&e.capacity) || this.veins.every(v=>v.amount===0));
      this.credits+=needsRecovery ? 10 : 2;
    }
  }
}

