import {Base, ok, fail} from './base.js';
import {rules, clamp, dist, nearBox, maxWaypoints} from './rules.js';

const face = (e,p)=>{e.yaw=Math.atan2(p.x-e.x,p.z-e.z);};
const reach = (a,b)=>b.building?nearBox(a,b):dist(a,b)-b.r;
const nearest = (a,list,accept)=> {
  let best=null,d=Infinity;
  for(const x of list) if(accept(x)) {
    const r=(a.x-x.x)**2+(a.z-x.z)**2;
    if(r<d){best=x; d=r;}
  }
  return best;
};
function restorative(source,target) {
  if(target.id===source.id||target.team!==source.team||target.hp<=0||target.build<1||target.hp>=target.maxHp)return false;
  const foot=rules[target.kind].foot;
  switch(source.kind) {
    case 'clinic': case 'medic': case 'ambulance': return !!foot;
    case 'repair':return !foot&&!target.building;
    case 'dozer':return target.building;
    default:return !foot;
  }
}

// Commands are serializable intentions. Navigation owns only short-lived paths.
export class Orders extends Base {
  assign(e,o) {
    this.nav.clear(e);
    if(!o&&e.waypoints?.length) {
      o=e.waypoints.shift();
      if(o.mode==='patrol'){o.backX=e.x;o.backZ=e.z;}
    }
    if(o?.mode==='harvest')e.ore=o.id;
    e.order=o;e.moving=false;e.stalled=0;e.lock=null;e.guardOrigin=null;
    e.status=o?.mode==='hold'?'hold':'idle';
  }
  order(ids,mode,x,z,targetId=null,append=false) {
    const units=[...new Set(ids)].map(id=>this.get(id)).filter(u=>u&&!u.team&&!u.building);
    if(!units.length || this.lost)return fail('이동할 부대를 선택하세요.');
    if(!['move','attackMove','attack','hold','stop','harvest','repair','capture','follow','patrol','return'].includes(mode))return fail('지원하지 않는 명령입니다.');
    if(!Number.isFinite(x+z)) { x=units[0].x;z=units[0].z; }
    const target=this.get(targetId);
    const site=this.sites.find(s=>s.id===targetId);
    const ore=this.veins.find(v=>v.id===targetId);
    const cx=units.reduce((s,e)=>s+e.x,0)/units.length;
    const cz=units.reduce((s,e)=>s+e.z,0)/units.length;
    const theta=Math.atan2(x-cx,z-cz),sn=Math.sin(theta),cs=Math.cos(theta);
    const cols=Math.ceil(Math.sqrt(units.length*1.35));
    const pitch=Math.max(1.4,...units.map(e=>e.r*1.9+.18));
    units.sort((a,b)=>((a.x-b.x)*cs-(a.z-b.z)*sn));
    let assigned=0,queued=0,full=false;
    for(let i=0;i<units.length;i++) {
      const e=units[i],s=rules[e.kind];
      if(mode==='stop'||mode==='hold') {
        if(e.waypoints)e.waypoints.length=0;
        this.assign(e,mode==='hold'?{mode}:null);
        e.skipAuto=mode==='stop'?this.time+2:0;
        if(mode==='stop')e.ore=null;
        assigned++;
        continue;
      }
      let job={mode,x,z,id:targetId};
      if(mode==='harvest') {
        if(!s.capacity || !ore || ore.amount<=0)continue;
        job={mode,id:ore.id};
      } else if(mode==='return') {
        if(!s.capacity||!e.cargo)continue;
        job={mode,id:target?.kind==='refinery'&&!target.team?target.id:null};
      } else if(mode==='capture') {
        if(!site||site.captured||site.kind==='wreck')continue;
        job={mode,x:site.x,z:site.z,id:site.id};
      } else if(mode==='attack') {
        if(!target||!target.team||!target.visible)continue;
        if(!s.damage)job={mode:'move',x:target.x,z:target.z};
      } else if(mode==='repair') {
        if(!s.heal || !target || !restorative(e,target))continue;
      } else if(mode==='follow') {
        if(!target||target.id===e.id||target.team)continue;
      } else {
        const row=Math.floor(i/cols);
        const lateral=(i%cols-(Math.min(cols,units.length-row*cols)-1)/2)*pitch;
        const forward=-(row-(Math.ceil(units.length/cols)-1)/2)*pitch;
        const px=clamp(x+lateral*cs+forward*sn,.2,this.map.w-.2);
        const pz=clamp(z-lateral*sn+forward*cs,.2,this.map.h-.2);
        const pt=this.nav.nearest(px,pz,e.r,e.air);
        if(!pt)continue;
        job.x=pt.x; job.z=pt.z;
        if(mode==='patrol'){ job.backX=e.x;job.backZ=e.z; }
      }
      if(append&&e.order&&e.order.mode!=='hold'){
        const route=e.waypoints??=[];
        if(route.length>=maxWaypoints){full=true;continue;}
        route.push(job);
        queued++;
      }else{
        if(e.waypoints)e.waypoints.length=0;
        e.skipAuto=0;
        this.assign(e,job);
      }
      assigned++;
    }
    if(!assigned&&full)return fail('예약한 명령이 가득 찼습니다.');
    if(!assigned)return fail(mode==='harvest'?'채집차를 선택하세요.':'이 대상에 명령을 내릴 수 없습니다.');
    if(!['hold','stop'].includes(mode))this.emit('move',{x,z},{kind:mode});
    return ok({count:assigned,queued});
  }
  board(id) {
    const vehicle=this.get(id),cap=rules[vehicle?.kind]?.transport;
    if(!cap || vehicle.team)return fail('수송 수단이 필요합니다.');
    const candidates=this.mine().filter(u=>rules[u.kind].foot&&!u.air&&dist(u,vehicle)<7).sort((a,b)=>dist(a,vehicle)-dist(b,vehicle));
    const riders=candidates.slice(0,cap-vehicle.passengers.length);
    if(!riders.length)return fail('근처에 탑승할 보병이 없습니다.');
    for(const u of riders) {
      if(u.waypoints)u.waypoints.length=0;
      this.assign(u,null);
      this.entities.splice(this.entities.indexOf(u),1);
      vehicle.passengers.push(u);
    }
    this.recount();
    return ok({count:riders.length});
  }
  unload(id) {
    const vehicle=this.entities.find(e=>e.id===id);
    if(!vehicle?.passengers?.length||vehicle.team)return fail('탑승한 보병이 없습니다.');
    let n=0;
    for(let i=vehicle.passengers.length-1;i>=0;i--) {
      const u=vehicle.passengers[i],theta=i*2.4;
      const spot=this.nav.nearest(vehicle.x+Math.cos(theta)*3,vehicle.z+Math.sin(theta)*3,u.r);
      if(!spot||dist(spot,vehicle)>6) continue;
      u.x=spot.x;u.z=spot.z;u.yaw=theta;
      this.entities.push(u);
      vehicle.passengers.splice(i,1);n++;
    }
    this.recount();
    return n?ok({count:n}):fail('가까운 평지로 이동하세요.');
  }
  walk(e,p,range,dt) {
    const ox=e.x,oz=e.z;
    const done=this.nav.move(e,p.x,p.z,range,dt);
    const moved=Math.hypot(e.x-ox,e.z-oz);
    e.moving=moved>.0001;
    if(e.moving) {
      e.stalled=0;
      if(e.visible&&!e.air&&e.r>.92&&(this.steps+e.id)%5===0) {
        this.emit('dust',e,{x:e.x-Math.sin(e.yaw)*e.r,z:e.z-Math.cos(e.yaw)*e.r,size:e.r*.7,yaw:e.yaw});
      }
    } else if(done===true) e.stalled=0;
    else e.stalled=(e.stalled||0)+dt;
    if(done==='blocked'||e.stalled>3) return 'blocked';
    return done;
  }
  collect(e,dt) {
    let task=e.order;
    const base=nearest(e,this.entities,t=>t.kind==='refinery'&&t.build===1&&t.hp>0&&t.team===e.team);
    if(!base && !task && !e.cargo) return;
    let v=this.veins.find(v=>v.id===e.ore&&v.amount>0);
    if(!v && task?.mode!=='return'){
      v=nearest(e,this.veins,v=>v.amount>0 && this.nav.reachable(e.x,e.z,v.x,v.z,e.r,e.r+v.r+.66));
      if(!v&&!e.cargo) {
        if(this.veins.some(v=>v.amount>0)&&(!e.lastWarn||this.time-e.lastWarn>18)) {
          this.notify('광맥까지 이동할 경로가 없습니다.',e,'warning');e.lastWarn=this.time;
        }
        this.assign(e,null);e.skipAuto=this.time+1.25;return;
      }
    }
    if(!task) {
      if(e.cargo>=e.capacity||(!v&&e.cargo))task=e.order={mode:'return'};
      else if(v)task=e.order={mode:'harvest',id:v.id};
      else return;
    }
    if(task.mode==='return') {
      const chosen=this.get(task.id);
      let depot=chosen?.kind==='refinery'&&chosen.build===1?chosen:base;
      if(depot && !task.id && this.mine('refinery',true).length>1){
        depot=nearest(e,this.entities,t=>t.kind==='refinery'&&t.build===1&&t.hp>0&&!t.team &&
          this.nav.reachable(e.x,e.z,t.x,t.z,e.r,e.r+t.w*.65+.46))||depot;
        task.id=depot.id;
      }
      e.status='return';
      if(!depot)return;
      const arrived=this.walk(e,depot,e.r+Math.max(depot.w,depot.d)*.65+.46,dt);
      if(arrived===true) {
        face(e,depot);
        if(e.cargo>0) {
          const value=Math.round(e.cargo*(1+this.bonus));
          this.credits+=value;this.earned+=value;this.deliveries++;
          this.emit('deposit',e,{value,size:1.2});
        }
        e.cargo=0;
        this.assign(e,null);
      } else if(arrived==='blocked') {
        this.assign(e,null);e.skipAuto=this.time+1;
        if(!e.lastWarn || this.time-e.lastWarn>12) {
          this.notify('정제소로 갈 길이 막혔습니다.',e,'warning');e.lastWarn=this.time;
        }
      }
      return;
    }
    if(!v||e.cargo>=e.capacity) {
      this.assign(e,e.cargo?{mode:'return'}:null);
      return;
    }
    e.ore=v.id;
    const arrived=this.walk(e,v,e.r+v.r+.66,dt);
    e.status='move';
    if(arrived===true) {
      e.status='work';e.active=true;
      face(e,v);
      const amount=Math.min(e.capacity-e.cargo,v.amount,Math.round(dt*60));
      e.cargo+=amount;v.amount-=amount;
      if(this.steps%7===0)this.emit('gather',e,{fromX:v.x,fromZ:v.z,toX:e.x,toZ:e.z});
      if(e.cargo>=e.capacity||v.amount<=0) {
        if(!v.amount)e.ore=null;
        this.assign(e,{mode:'return'});
      }
    } else if(arrived==='blocked') {
      e.ore=null;this.assign(e,null);e.skipAuto=this.time+.6;
    }
  }
  heal(e,dt) {
    const spec=rules[e.kind];
    const preferred=e.order?.mode==='repair'?this.get(e.order.id):null;
    let best=preferred && restorative(e,preferred)?preferred:null;
    if(!best)best=nearest(e,this.entities,t=>restorative(e,t)&&reach(e,t)<=spec.aura);
    if(!best || reach(e,best)>spec.aura+.1)return;
    best.hp=Math.min(best.maxHp,best.hp+spec.heal*dt);
    if(!e.building&&!e.moving){ e.status='repair';face(e,best);e.active=true; }
    if((this.steps+e.id)%12===0) this.emit('heal',best,{size:Math.min(1.4,best.r)});
  }
  guard(e,dt) {
    const spec=rules[e.kind],job=e.order;
    const direct=job?.mode==='attack';
    const pursuing=job&&['attackMove','capture','patrol','assault'].includes(job.mode);
    const leash=e.team&&!e.wave && !e.building && dist(e,e.origin)<7;
    if(!e.team&&!e.building&&!job&&!e.guardOrigin)e.guardOrigin={x:e.x,z:e.z};
    const defend=!e.team&&!job&&e.guardOrigin&&dist(e,e.guardOrigin)<3.8;
    const chase=!e.building && job?.mode!=='hold' && (pursuing||leash||defend);
    const sight=spec.range+(chase?(e.team?2.5:3.5):0);
    const eligible=t=>t && t.hp>0 && t.team!==e.team && (e.team||t.visible) && reach(e,t)<=sight;
    let target=direct?this.get(job.id):this.get(e.lock);
    if(direct && (!target||(!target.visible&&!e.team))) {
      this.assign(e,target?{mode:'attackMove',x:job.x,z:job.z}:null);
      return false;
    }
    if(!direct && !eligible(target)) {
      target=null;
      let nearestScore=Infinity;
      for(const t of this.entities) {
        if(!eligible(t))continue;
        const score=reach(e,t)+(t.building?3:0)-(rules[t.kind].damage?1.5:0);
        if(score<nearestScore){target=t;nearestScore=score;}
      }
    }
    if(!target) {e.lock=null;return false;}
    e.lock=target.id;
    e.status='attack';
    if(reach(e,target)>spec.range+.05) {
      const r=target.building?Math.min(target.w,target.d)*.5:target.r;
      const result=this.walk(e,target,spec.range+r-.1,dt);
      if(result==='blocked') {
        if(direct)this.assign(e,null);
        e.lock=null;
        return false;
      }
      return true;
    }
    if(!e.building)face(e,target);
    e.active=true;
    if(e.cd<=0) {
      const duration=clamp(dist(e,target)/39,.085,.35);
      this.emit('shot',e,{fromX:e.x,fromZ:e.z,toX:target.x,toZ:target.z,targetAir:target.air,
        duration,size:clamp(Math.sqrt(spec.damage/32),.5,2)});
      this.impacts.push({team:e.team,id:target.id,damage:spec.damage*(e.team?.72:1),at:this.time+duration});
      e.cd=spec.cooldown;
    }
    return true;
  }
  impactsDue() {
    for(let i=this.impacts.length-1;i>=0;i--) {
      const hit=this.impacts[i];
      if(hit.at>this.time)continue;
      this.impacts.splice(i,1);
      const target=this.get(hit.id);
      if(!target)continue;
      const shield=!target.team && this.shields.some(s=>s.hp>0&&dist(s,target)<=12);
      target.hp-=hit.damage*(shield?.65:1);
      target.lastHit=this.time;
      this.emit('hit',target,{size:Math.min(1.6,target.r),shield});
      if(!target.team && (target.building || this.time-this.lastAlarm>13)) {
        this.tensionUntil=this.time+8;
        if(this.time-this.lastAlarm>12) {
          this.lastAlarm=this.time;
          this.notify(target.building?'기지가 공격받고 있습니다.':'아군과 상대 부대가 접촉했습니다.',target,'warning');
        }
      }
    }
  }
  runUnit(e,dt) {
    const spec=rules[e.kind];
    let job=e.order;
    e.active=false;e.moving=false;e.status=job?.mode==='hold'?'hold':'idle';
    if(spec.damage && job?.mode!=='move' && this.guard(e,dt))return;
    job=e.order;
    if(spec.capacity && !e.team && (!job||job.mode==='harvest'||job.mode==='return') && !(e.skipAuto>this.time)) {
      this.collect(e,dt);return;
    }
    if(job && job.mode!=='hold') {
      let pt=job,radius=.32+e.r*.35;
      if(job.mode==='repair'||job.mode==='follow'){
        pt=this.get(job.id);
        if(!pt || (job.mode==='repair' && !restorative(e,pt))) {
          this.assign(e,null);pt=null;
        } else radius=pt.r+(job.mode==='repair'?spec.aura*.8:e.r+1.25);
      } else if(job.mode==='capture') {
        pt=this.sites.find(s=>s.id===job.id);
        if(!pt||pt.captured){ this.assign(e,null);pt=null; }
        else radius=2.15;
      } else if(job.mode==='assault') {
        pt=nearest(e,this.entities,t=>!t.team&&t.kind==='hq'&&t.hp>0)||this.map.home;
        radius=(pt.r||3)+e.r+1;
      }
      if(pt) {
        e.status='move';
        const arrived=this.walk(e,pt,radius,dt);
        if(arrived===true) {
          if(job.mode==='capture')e.status='capture';
          else if(e.waypoints?.length&&['patrol','follow'].includes(job.mode))this.assign(e,null);
          else if(job.mode==='patrol') {
            [job.x,job.backX]=[job.backX,job.x];[job.z,job.backZ]=[job.backZ,job.z];
          } else if(!['follow','repair','assault'].includes(job.mode))this.assign(e,null);
        } else if(arrived==='blocked') {
          if(job.mode==='assault') {
            const barrier=nearest(e,this.entities,t=>!t.team&&t.building&&t.hp>0);
            if(barrier)e.order={mode:'attack',id:barrier.id,x:barrier.x,z:barrier.z};
          } else {
            if(!e.team && dist(e,pt)>e.r*2.3 && this.time-this.lastBlocked>3) {
              this.notify('그곳까지 이동할 수 없습니다.',e,'deny');this.lastBlocked=this.time;
            }
            this.assign(e,null);
          }
        }
      }
    } else if(e.team&&!e.wave && dist(e,e.origin)>1) {
      e.status='move';this.walk(e,e.origin,.8,dt);
    }
    if(spec.heal&&!e.team)this.heal(e,dt);
    if(e.moving)e.active=true;
    if(e.team&&e.wave&&!e.order)e.order={mode:'assault'};
  }
}

