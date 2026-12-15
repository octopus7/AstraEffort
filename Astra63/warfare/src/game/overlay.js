import {titleOf,clamp,rules} from './rules.js';

const lifts={hq:5.7,radar:5.2,refinery:5.1,power:3.35,barracks:4.3,factory:4.9,tower:6.5,orb:4.2,airfield:4.9,
  rig:4.5,scout:2.3,medic:2.2,engineer:2.2,shield:2.3,jet:4.5,vtol:3.95,dropship:5,drone:2.4,jetpack:2.75};
const TAU=Math.PI*2;
const white='#ffffff',mint='#60f5d2',yellow='#ffcd40',red='#ff6272';
const font=' "Noto Sans KR","Malgun Gothic",sans-serif';
const fill='#0a162ef0';
const elevation=e=>lifts[e.kind]||(e.building?4.8:3.35);

export class Overlay {
  constructor(s){
    this.s=s;
    this.canvas=document.getElementById('overlay');
    this.c=this.canvas.getContext('2d');
    this.popups=[];
    this.resize();
  }
  resize() {
    const ratio=this.ratio=Math.min(devicePixelRatio||1,2);
    this.w=this.s.world.width;this.h=this.s.world.height;
    this.canvas.width=this.w*ratio;this.canvas.height=this.h*ratio;
    this.c.setTransform(ratio,0,0,ratio,0,0);
  }
  clear() {this.c.clearRect(0,0,this.w,this.h);}
  plus(event) {this.popups.push({...event,t:this.s.clock});}
  panel(x,y,w,h,color,r=4) {
    const c=this.c;c.beginPath();c.roundRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h),r);
    c.fillStyle=color;c.fill();
  }
  ring(e,p,selected) {
    const c=this.c,team=e.team===1?red:mint,s=this.s;
    const radius=Math.max(12,(e.building?Math.max(e.w,e.d)*.65:e.r*1.21+.09)*this.scale);
    c.save();
    c.beginPath();
    if(e.building) {
      const a=e.w/2+.15,d=e.d/2+.15;
      for(const x of [-1,1])for(const z of [-1,1]){
        const u=s.rig.project(e.x+x*a*.6,e.z+z*d);
        const v=s.rig.project(e.x+x*a,e.z+z*d);
        const w=s.rig.project(e.x+x*a,e.z+z*d*.6);
        c.moveTo(u.x,u.y);c.lineTo(v.x,v.y);c.lineTo(w.x,w.y);
      }
    } else {
      for(let i=0;i<4;i++){
        const a=TAU*(i+.05)/4;
        c.moveTo(p.x+radius*Math.cos(a),p.y+radius*.735*Math.sin(a));
        c.ellipse(p.x,p.y,radius,radius*.735,0,a,a+1.414);
      }
    }
    c.lineJoin='round';
    c.lineWidth=selected?4.8:3.6;c.strokeStyle='#0923399e';c.stroke();
    c.lineWidth=selected?2.7:1.65;c.strokeStyle=selected?team:e.team?red:white;c.stroke();
    if(selected&&e.air) {
      const p2=s.rig.project(e.x,e.z,1.9);
      c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p2.x,p2.y);c.strokeStyle='#faffffd6';c.lineWidth=1;c.stroke();
    }
    if(selected&&e.rally) {
      const q=s.rig.project(e.rally.x,e.rally.z);
      c.setLineDash([6,5]);c.beginPath();c.moveTo(p.x,p.y);c.lineTo(q.x,q.y);
      c.strokeStyle=mint;c.lineWidth=2;c.stroke();c.setLineDash([]);
      c.fillStyle=fill;c.fillRect(q.x-1,q.y-23,3,23);
      c.beginPath();c.moveTo(q.x,q.y-23);c.lineTo(q.x+17,q.y-18);c.lineTo(q.x,q.y-12);c.closePath();
      c.fillStyle=mint;c.fill();c.lineWidth=1;c.strokeStyle=fill;c.stroke();
    }
    c.restore();
  }
  bar(x,y,w,pct,color,h=4) {
    const c=this.c;
    x=Math.round(x);y=Math.round(y);
    this.panel(x-w/2-2,y-2,w+4,h+4,'#0a182eeb',2);
    c.fillStyle='#2b3e51';c.fillRect(x-w/2,y,w,h);
    c.fillStyle=color;c.fillRect(x-w/2,y,Math.round(w*clamp(pct,0,1)),h);
    if(w>=52) {
      c.fillStyle='#0a193758';
      for(let i=1;i<5;i++)c.fillRect(Math.round(x-w/2+i*w/5),y,1,h);
    }
  }
  label(x,y,label,color=white,size=12,marker=false) {
    const c=this.c;
    c.font='750 '+size+'px'+font;
    const w=Math.ceil(c.measureText(label).width)+20,h=Math.round(size+13);
    x=clamp(x,w/2+4,this.w-w/2-4);
    this.panel(x-w/2,y-h,w,h,fill,6);
    if(marker) {
      c.beginPath();c.moveTo(x-5,y+3);c.lineTo(x+5,y+3);c.lineTo(x,y+9);c.closePath();c.fillStyle=color;c.fill();
    }
    c.fillStyle=color;c.fillText(label,Math.round(x),Math.round(y-h*.5-.5));
    if(marker)this.targetRect={left:x-w/2-6,right:x+w/2+6,top:y-h-5,bottom:y+12,hit:null};
    return h;
  }
  selectedPath(e,from) {
    if(e.building||!e.order)return;
    const c=this.c,s=this.s;
    const queued=e.waypoints?.length||0;
    if(queued&&s.selected.size>1&&e.id!==s.active()?.id)return;
    const jobs=queued?[e.order,...e.waypoints]:[e.order];
    c.save();
    let index=0;
    for(const job of jobs){
      index++;
      const target=job.mode==='harvest'?s.sim.veins.find(v=>v.id===job.id):
        ['attack','follow','repair','return'].includes(job.mode)?s.sim.get(job.id):null;
      const p=target&&(!target.team||target.visible)?target:job;
      if(!Number.isFinite(p.x+p.z))continue;
      const to=s.rig.project(p.x,p.z);
      if(!queued&&Math.hypot(to.x-from.x,to.y-from.y)<38)continue;
      const danger=job.mode==='attack'||job.mode==='attackMove';
      c.setLineDash([4,7]);c.lineDashOffset=-s.clock*15;
      c.strokeStyle=danger?'#ff6272ce':'#e6ffffb3';c.lineWidth=1.6;
      c.beginPath();c.moveTo(from.x,from.y);c.lineTo(to.x,to.y);c.stroke();
      if(queued){
        c.setLineDash([]);
        c.beginPath();c.arc(to.x,to.y,10,0,TAU);
        c.fillStyle=fill;c.fill();c.strokeStyle=danger?red:mint;c.stroke();
        c.font='800 12px'+font;c.fillStyle=white;c.fillText(index,to.x,to.y+.5);
      }
      from=to;
    }
    c.restore();
  }
  entity(e) {
    const s=this.s;
    const p=s.rig.project(e.x,e.z);
    if(p.x< -170||p.y< -160||p.x>this.w+160||p.y>this.h+260)return;
    const hover=s.control.hover?.id===e.id,selected=s.selected.has(e.id);
    const building=e.build<1;
    const busy=e.queue[0];
    if(selected&&(s.selected.size<=5||e.waypoints?.length))this.selectedPath(e,p);
    if(selected||hover)this.ring(e,p,selected);
    const damaged=e.hp<e.maxHp-.5 && !building;
    if(!selected&&!hover&&!damaged&&!e.team&&!building&&!busy&&!e.fixing)return;
    const scale=this.scale,width=e.building?clamp(e.w*scale*.51,57,104):clamp(e.r*scale*1.67,27,54);
    const top=s.rig.project(e.x,e.z,building?1+e.build*elevation(e):elevation(e));
    const y=Math.round(top.y-(e.building?scale*e.d*.23:5));
    const hp=e.hp/e.maxHp;
    if(building)this.bar(top.x,y,width,e.build,yellow,6);
    else {
      this.bar(top.x,y,width,hp,e.team?red:hp<.3?'#ff7a55':mint,e.building?5:4);
      if(busy)this.bar(top.x,y+7,width,busy.progress,'#ffcd40',3);
      if(e.capacity&&e.cargo)this.bar(top.x,y+6,width,e.cargo/e.capacity,yellow,3);
    }
    if(building)this.label(top.x,y-6,Math.floor(100*e.build)+'%',yellow,11);
    else if(hover&&!s.control.drag)this.label(top.x,y-7,(e.team?'상대 · ':'')+titleOf(e.kind),e.team?'#ff98a5':white,11);
    else if(e.fixing)this.label(top.x,y-6,'수리 중',mint,11);
  }
  objective() {
    const s=this.s,sim=s.sim;
    this.targetRect=null;
    if(!sim.focus||(sim.won&&!sim.drillActive)||s.placing)return;
    const socket=sim.stage===0&&sim.mine(sim.mission.facility).length===0;
    const capture=sim.stage===2;
    const point=sim.focus;
    const pos=s.rig.project(point.x,point.z,capture?4.6:0);
    const inside=pos.x>=60&&pos.x<=this.w-60&&pos.y>=72&&pos.y<=this.h-62;
    const yBob=Math.sin(s.clock*3.2)*2;
    if(inside && socket) {
      const name=titleOf(sim.mission.facility);
      this.label(pos.x,pos.y-12+yBob,name+' 부지',yellow,this.w<700?11:13,true);
      this.targetRect.hit={...point,socket:true,kind:sim.mission.facility};
    } else if(inside && capture&&!point.captured) {
      const label=point.contested?'주변의 상대 부대를 몰아내세요':point.kind==='cache'?'보급품':'중계기';
      this.label(pos.x,pos.y-8+yBob,label,point.contested?'#ffa0a6':yellow,12,true);
      this.targetRect.hit=point;
      const ground=s.rig.project(point.x,point.z);
      if(!sim.canSee(point.x,point.z)) {
        const c=this.c;
        c.save();c.strokeStyle=yellow;c.lineWidth=2.3;
        c.setLineDash([9,6]);c.lineDashOffset=-s.clock*9;
        c.beginPath();c.ellipse(ground.x,ground.y,1.55*this.scale,1.13*this.scale,0,0,TAU);
        c.fillStyle='#ffce351f';c.fill();c.stroke();c.restore();
      }
    } else if(inside&&sim.mapId===4&&sim.stage!==0&&(!sim.won||sim.drillActive)){
      const c=this.c,r=19+5*Math.sin(s.clock*4);
      c.save();c.strokeStyle='#ff4d6d';c.lineWidth=2;c.setLineDash([11,6]);
      c.beginPath();c.ellipse(pos.x,pos.y,r,r*.75,0,0,TAU);c.stroke();c.restore();
      if(!point.contact)this.label(pos.x,pos.y-25,'다음 접근로','#ffad97',12,true);
      if(this.targetRect)this.targetRect.hit=point;
    } else if(!inside && (capture||socket||sim.stage===1&&sim.mapId===4) && this.w>560) {
      const front=sim.mapId===4;
      const c=this.c,angle=Math.atan2(pos.y-this.h/2,pos.x-this.w/2);
      const dx=Math.cos(angle),dy=Math.sin(angle);
      const r=Math.min((this.w*.5-49)/Math.max(.001,Math.abs(dx)),(this.h*.5-96)/Math.max(.001,Math.abs(dy)));
      const x=this.w*.5+dx*r,y=this.h*.5+dy*r;
      this.targetRect={left:x-21,right:x+21,top:y-21,bottom:y+21,hit:{...point,offscreen:true}};
      c.save();c.translate(x,y);c.rotate(angle);
      c.beginPath();c.moveTo(18,0);c.lineTo(-5,-11);c.lineTo(0,0);c.lineTo(-5,11);c.closePath();
      c.lineWidth=4;c.strokeStyle=fill;c.stroke();c.fillStyle=front?red:yellow;c.fill();c.restore();
    }
  }
  draw() {
    const s=this.s,c=this.c;
    this.clear();this.scale=this.h/s.rig.height;
    c.textBaseline='middle';c.textAlign='center';
    for(const e of s.world.view)if(e.visible)this.entity(e);
    for(const site of s.sim.sites){
      if(site.captured||site.progress<=0)continue;
      const p=s.rig.project(site.x,site.z,4.35);this.bar(p.x,p.y,72,site.progress,site.contested?red:mint);
    }
    this.objective();
    const hover=s.control.hover;
    if(hover?.id<0&&!s.placing) {
      const v=hover.amount!==undefined;
      const pt=s.rig.project(hover.x,hover.z,v?3.4:5);
      if(v)this.label(pt.x,pt.y-9,'호박석  '+hover.amount.toLocaleString('ko-KR'),yellow);
      else if(hover.id!==s.sim.focus?.id)this.label(pt.x,pt.y-5,hover.kind==='relay'?'중계기':'보급품',mint);
    }
    for(let i=this.popups.length-1;i>=0;--i) {
      const p=this.popups[i],age=s.clock-p.t;
      if(age>1.6){this.popups.splice(i,1);continue;}
      const pos=s.rig.project(p.x,p.z,3.6);
      if(pos.x<20||pos.x>this.w-20||pos.y<10||pos.y>this.h+50)continue;
      c.globalAlpha=Math.min(1,(1.6-age)*3);
      this.label(pos.x,pos.y-10-age*26,'+'+p.value,yellow,14);c.globalAlpha=1;
    }
    const box=s.control.box;
    if(box){
      const {left,top,right,bottom}=box;
      c.fillStyle='#53fad326';c.fillRect(left,top,right-left,bottom-top);
      c.lineWidth=1.5;c.strokeStyle='#bcfff1';c.strokeRect(left+.5,top+.5,right-left,bottom-top);
    }
    if(s.preview && !s.preview.valid && this.w>670) {
      const p=s.rig.project(s.preview.x,s.preview.z);
      this.label(p.x,clamp(p.y+s.preview.d*this.scale*.49+40,95,this.h-12),s.preview.reason,'#ff939a');
    }
  }
}
