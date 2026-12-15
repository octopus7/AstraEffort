import {PhotoView} from './photo.js';
import {DT,missions,rules,unitOrder,titleOf,clamp,dist} from './rules.js';
import {createMinimap} from './minimap.js';
import {Hud} from './hud.js';
import {Overlay} from './overlay.js';
import {Controls} from './controls.js';

const audioOnly=new Set(['victory','defeat','notice','objective']);
const silent=new Set(['dust','move','ping']);
export class Session {
  constructor({save,...options}) {
    Object.assign(this,options);
    this.store=save;
    this.canvas=this.world.canvas;
    this.selected=new Set();
    this.groups=new Map();
    this.speed=[1,1.5,2,3].includes(options.speed)?options.speed:1;
    this.placing=null;this.mode=null;this.preview=null;this.turns=0;
    this.tab='build';this.closed=false;this.fold=false;this.minimized=false;
    this.paused=false;this.disposed=false;this.touched=window.matchMedia('(pointer:coarse)').matches;
    this.simTime=this.sim.time;
    this.clock=0;this.delta=0;this.lastSave=0;this.miniAt=0;this.hudAt=0;
    this.hud=new Hud(this);
    this.overlay=new Overlay(this);
    this.control=new Controls(this);
    this.mini=createMinimap(document.getElementById('mini'),this.sim.map,
      (x,z)=>{this.tracking=null;this.rig.focus(x,z,true);this.control.refreshPointer();},
      (x,z,append)=>{
        const site=!this.mode&&this.sim.sites.find(p=>p.target&&!p.captured&&dist(p,{x,z})<6.75);
        return site?this.command(site.x,site.z,site.id,null,append):this.command(x,z,null,null,append);
      });
    this.refresh();
  }
  save(){
    const {x,z,height}=this.rig;
    return {sim:this.sim.snapshot(),camera:{x,z,height},speed:this.speed,
      groups:[...this.groups],selected:[...this.selected]};
  }
  restoreUi(payload) {
    if(!payload)return;
    const valid=id=>this.sim.get(id)?.team===0;
    const passengers=new Set(this.sim.mine().flatMap(e=>(e.passengers||[]).map(u=>u.id)));
    if(Array.isArray(payload.groups))for(const group of payload.groups){
      if(Array.isArray(group)&&Array.isArray(group[1]))this.groups.set(group[0],group[1].filter(id=>valid(id)||passengers.has(id)));
    }
    if(Array.isArray(payload.selected))this.select(payload.selected.filter(valid),false,false);
  }
  refresh(){this.hud.update(true);this.hudAt=this.clock+.1;}
  selection(){return Array.from(this.selected,id=>this.sim.get(id)).filter(Boolean);}
  active(){return this.sim.get(this.selected.values().next().value);}
  select(ids,append=false,sound=true) {
    if(!append)this.selected.clear();
    this.tracking=null;this.centerAt=-Infinity;
    for(const id of ids) {
      const entity=this.sim.get(id);
      if(!entity||entity.team)continue;
      if(append&&this.selected.has(id))this.selected.delete(id);
      else {
        if(entity.building || this.active()?.building)this.selected.clear();
        this.selected.add(id);
      }
    }
    this.mode=null;
    const cur=this.active();
    if(cur&&sound)this.audio.play('select',{kind:cur.kind});
    this.hud.resetSelection();
    this.refresh();
  }
  army(focus=false) {
    const fighters=this.sim.mine().filter(e=>!e.building&&rules[e.kind].damage);
    if(!fighters.length){this.warn('활동 중인 전투 부대가 없습니다.');return;}
    this.cancel();this.select(fighters.map(e=>e.id));
    if(focus)this.center(fighters);
  }
  center(list=this.selection()) {
    if(!list.length)return;
    let x=0,z=0;
    for(const p of list){x+=p.x;z+=p.z;}
    this.rig.focus(x/list.length,z/list.length);
  }
  frameSelection() {
    if(!this.selected.size)return;
    const current=performance.now();
    this.tracking=null;
    this.center();
    if(current-this.centerAt<420&&!this.active()?.building){
      this.tracking='squad';
      this.hud.notice('선택 부대 따라가기 · 화면을 움직이면 해제','ready');
    }
    this.centerAt=current;
  }
  focus(point,instant=false) {
    if(!point)return;
    this.tracking=point.contact||null;
    this.rig.focus(point.x,point.z,instant);
    this.sim.emit('ping',point);
  }
  togglePhoto() {
    if(this.photo){
      this.photo.dispose();this.photo=null;
      this.freeze(false);this.audio.pause(false);
      this.canvas.focus({preventScroll:true});this.draw(0);
    }else{
      this.cancel();this.freeze(true);this.audio.pause(true);
      this.photo=new PhotoView(this);
    }
  }
  continueOutpost() {
    this.tab='build';this.closed=false;this.fold=false;
    this.cancel();this.select([],false,false);
    this.focus(this.sim.map.home);
  }
  freeze(state) {
    this.paused=state;this.resetInput();this.hud.hideTip();
    if(state)this.audio.play('pause');
  }
  cancel() {
    const active=!!(this.placing||this.mode);
    this.placing=null;this.preview=null;this.mode=null;
    this.canvas.dataset.cursor='';
    this.hud.hideTip();
    if(active)this.refresh();
    return active;
  }
  warn(reason) {this.hud.notice(reason,'warning');this.audio.play('deny');}
  check(result) {if(!result?.ok){this.warn(result?.reason||'명령을 확인하세요.');return false;}return true;}
  setPreview(x,z) {
    if(!this.placing)return;
    const kind=this.placing;
    const suggested=this.sim.map.suggested;
    if(kind===this.sim.mission.facility && this.sim.stage===0&&!this.sim.mine(kind).length && dist({x,z},suggested)<=rules[kind].w*.48){
      if(this.sim.canPlace(kind,suggested.x,suggested.z,null,this.turns).ok){
        x=suggested.x;z=suggested.z;
      }
    }
    const test=this.sim.canPlace(kind,x,z,null,this.turns);
    this.preview={...test,valid:test.ok,anchorX:x,anchorZ:z};
    this.canvas.dataset.cursor=test.ok?'build':'forbid';
  }
  chooseBuilding(kind) {
    if(this.placing===kind){this.cancel();return;}
    const why=this.sim.reason(kind);
    if(why){this.warn(why);return;}
    this.select([],false,false);
    this.placing=kind;this.mode=null;this.turns=0;
    const target=this.sim.stage===0&&kind===this.sim.mission.facility?this.sim.map.suggested:this.rig.ground(this.world.width*.55,this.world.height*.5);
    const plot=this.sim.nearbySite(kind,target)||target;
    this.setPreview(plot.x,plot.z);
    const screen=this.rig.project(plot.x,plot.z);
    // Keep a visible plot still under the next tap, especially on phones.
    // For an offscreen touch target snap first so the finger lands on the new plot.
    const edgeX=Math.min(90,this.world.width*.18),edgeY=Math.min(90,this.world.height*.20);
    if(screen.x<edgeX||screen.y<edgeY||screen.x>this.world.width-edgeX||screen.y>this.world.height-edgeY)
      this.focus(plot,this.touched);
    if(this.touched && this.world.width<800)this.closed=true;
    this.hud.hideTip();this.refresh();
  }
  construct(x,z,repeat=false) {
    if(!this.placing)return;
    this.setPreview(x,z);
    const p=this.preview;
    const result=this.sim.place(p.kind,p.x,p.z,null,this.turns);
    if(!this.check(result))return;
    if(repeat&&!this.sim.reason(p.kind))this.setPreview(x,z);
    else {
      this.cancel();
      this.select([result.id],false,false);
    }
    this.refresh();
  }
  train(kind) {
    const result=this.sim.train(kind,this.active()?.id);
    if(!this.check(result))return;
    this.cancel();this.select([result.id],false,false);
    this.audio.play('order',{kind});
    this.refresh();
  }
  command(x,z,id=null,explicit=null,append=false) {
    if(this.placing){this.cancel();return false;}
    const units=this.selection();
    if(!units.length)return false;
    const own=units[0];
    if(own.building) {
      if(!unitOrder.some(k=>rules[k].producer===own.kind&&this.sim.unlocked(k))){
        this.warn('부대를 선택한 뒤 지시하세요.');return false;
      }
      this.sim.rally(own.id,x,z);this.audio.play('order');this.mode=null;this.refresh();return true;
    }
    let mode=explicit||this.mode||'move';
    const e=this.sim.get(id);
    const v=this.sim.veins.find(v=>v.id===id);
    const site=this.sim.sites.find(s=>s.id===id);
    if(!explicit&&!this.mode) {
      if(e?.team)mode='attack';
      else if(v?.amount&&units.some(u=>u.capacity))mode='harvest';
      else if(site && !site.captured && site.kind!=='wreck')mode='capture';
      else if(e&&!e.team && e.kind==='refinery'&&units.some(u=>u.cargo))mode='return';
      else if(e&&!e.team&&e.hp<e.maxHp&&units.some(u=>rules[u.kind].heal))mode='repair';
      else if(e&&!e.team&&!e.building&&!this.selected.has(id))mode='follow';
    } else if(mode==='attackMove'&&e?.team)mode='attack';
    if(e&&mode==='attack'){x=e.x;z=e.z;}
    const result=this.sim.order(this.selected,mode,x,z,id,append);
    if(!this.check(result))return false;
    this.audio.play('order',{kind:own.kind});
    if(this.tracking!=='squad')this.tracking=null;
    this.mode=null;this.refresh();
    return true;
  }
  action(action,button) {
    const sim=this.sim,cur=this.active(),data=button?.dataset||{};
    switch(action) {
      case 'speed':this.speed=({1:1.5,1.5:2,2:3,3:1})[this.speed];break;
      case 'goal':this.focus(sim.focus||sim.map.home);break;
      case 'goal-collapse':this.fold=!this.fold;break;
      case 'center-home':this.focus(sim.map.home);break;
      case 'armies':this.army(true);break;
      case 'toggle-dock':this.closed=!this.closed;break;
      case 'mini-toggle':this.minimized=!this.minimized;break;
      case 'tab':
        this.cancel();this.tab=data.tab;this.closed=false;break;
      case 'build':this.chooseBuilding(data.kind);return;
      case 'train':this.train(data.kind);return;
      case 'zoomIn':case 'zoomOut':this.rig.zoom(action==='zoomIn'?.8:1.25,this.world.width*.5,this.world.height*.5);break;
      case 'cancel':this.cancel();break;
      case 'cancelQueue':if(cur)this.check(sim.cancelTraining(cur.id,Number(data.slot)));break;
      case 'selectType':this.select(this.selection().filter(u=>u.kind===data.kind).map(u=>u.id));break;
      case 'focusSelection':this.frameSelection();break;
      case 'clearSelection':this.select([]);break;
      case 'deploy':if(cur) {
        const result=sim.place('hq',cur.x,cur.z,cur.id);
        if(this.check(result))this.select([result.id],false,false);
      }break;
      case 'research':this.check(sim.researchNext());break;
      case 'raid':this.store(false,true);this.check(sim.startRaid());break;
      case 'dispatch': {
        if(!this.selection().some(e=>!e.building&&rules[e.kind].damage))this.army();
        const p=sim.currentTarget||sim.focus;
        if(p){this.focus(p);this.command(p.x,p.z,p.id,p.id<0?'capture':'attackMove');}
        break;
      }
      case 'unload':case 'board':case 'fix':if(cur)this.check(sim[action](cur.id));break;
      case 'sell':if(cur) {
        if(cur.build===1&&!this.hud.confirmSale){
          this.hud.confirmSale=this.clock+3;
        } else if(this.check(sim.sell(cur.id)))this.select([]);
      }break;
      case 'trainMenu':this.cancel();this.tab='train';this.closed=false;this.hud.filter=cur?.kind;break;
      case 'allProduction':this.hud.filter=null;break;
      case 'order':{
        const mode=data.mode;
        if(mode==='stop'||mode==='hold')this.command(cur?.x,cur?.z,null,mode);
        else {this.mode=this.mode===mode?null:mode;this.canvas.dataset.cursor=this.mode?'target':'';}
        break;
      }
      case 'reward-build':
        if(sim.won&&sim.mapId<4){this.tab='build';this.closed=false;this.chooseBuilding(missions[sim.mapId+1].facility);}
        return;
      case 'quick-build':this.tab='build';this.closed=false;this.chooseBuilding(sim.mission.facility);return;
      case 'rotate':
        if(this.preview){
          this.turns=(this.turns+1)%4;
          this.setPreview(this.preview.anchorX,this.preview.anchorZ);
        }
        break;
      case 'finish-placement':if(this.preview)this.construct(this.preview.anchorX,this.preview.anchorZ);break;
      case 'point':this.focus({x:Number(data.x),z:Number(data.z)});break;
      case 'resume-ore': {
        const ids=sim.mine('harvester').filter(e=>e.order?.mode==='hold').map(e=>e.id);
        if(ids.length) {
          this.select(ids);this.command(0,0,null,'stop');this.center();
        }
        break;
      }
      case 'select-team':this.army();break;
      case 'undo-filter':this.hud.filter=null;break;
      case 'barracks': {
        const kind=sim.mission.facility;
        const producer=sim.mine(kind,true)[0];
        if(producer){
          this.cancel();this.select([producer.id]);this.tab='train';this.closed=false;this.hud.filter=kind;
        } else this.focus(sim.map.suggested);
        break;
      }
    }
    this.hud.hideTip();
    this.refresh();
  }
  events() {
    const sim=this.sim;
    for(const ev of sim.events) {
      const {type,x,z}=ev;
      if(type==='checkpoint'){this.store(false,true);continue;}
      if(type==='complete'&&ev.id&&this.active()?.id===ev.id&&this.tab==='build'&&!this.placing
          &&unitOrder.some(k=>rules[k].producer===ev.kind&&sim.unlocked(k))){
        this.tab='train';this.hud.filter=ev.kind;this.closed=false;this.refresh();
      }
      const system=audioOnly.has(type)||type==='move'||type==='ping';
      if(!system&&(!sim.canSee(x,z)&&!(ev.toX!=null&&sim.canSee(ev.toX,ev.toZ))))continue;
      if(!audioOnly.has(type))this.world.fx.emit(ev);
      if(type==='move'||type==='ping')this.mini.ping(x,z,type==='ping'?'#ffcb44':'#5bf6ec');
      if(!silent.has(type)) {
        const pos=this.rig.project(x||0,z||0),pan=pos.x/this.world.width*2-1;
        const ratio=Math.max(Math.abs(pan),Math.abs(pos.y/this.world.height*2-1));
        const gain=system?1:clamp(1.4-ratio*.58,.12,1);
        this.audio.play(type,{...ev,pan:system?0:clamp(pan,-1,1),gain});
      }
      if(type==='notice')this.hud.notice(ev.text,ev.sound,ev);
      if(type==='deposit')this.overlay.plus(ev);
      if(type==='victory'||type==='defeat')this.pending=type;
    }
    sim.events.length=0;
  }
  draw(dt) {
    if(this.disposed)return;
    if(this.photo){this.photo.tick(dt);return;}
    this.clock+=dt;
    if(this.paused)dt=0;
    if(dt>0)this.world.adapt(dt);
    if(this.tracking==='squad') {
      if(this.selected.size)this.center();
      else this.tracking=null;
    } else if(this.tracking){
      const target=this.sim.get(this.tracking);
      if(target&&(target.visible||this.sim.hasRadar))this.rig.focus(target.x,target.z);
      else this.tracking=null;
    }
    this.control.update(dt);this.rig.update(dt);
    this.delta+=dt*this.speed;
    let steps=0;
    while(this.delta>=DT&&steps<16&&!this.sim.lost) {
      this.world.remember();
      this.sim.tick(DT);
      this.delta-=DT;steps++;
    }
    this.delta=Math.min(this.delta,DT);
    this.simTime=this.sim.time+(this.sim.steps?this.delta-DT:0);
    this.events();
    for(const id of this.selected)if(!this.sim.get(id))this.selected.delete(id);
    this.control.hoverNow();
    if(this.placing&&this.preview && steps>0)this.setPreview(this.preview.anchorX,this.preview.anchorZ);
    this.world.draw(this.simTime,dt*this.speed,this.preview,this.sim.steps?this.delta/DT:1,null,
      this.selected.size===1?this.active():null);
    this.overlay.draw();
    if(this.clock>=this.miniAt||dt===0) {
      if(!this.minimized)this.mini.update(this.sim,this.rig.camera,this.selected);
      this.miniAt=this.clock+.06;
    }
    if(this.clock>=this.hudAt||dt===0) {
      this.hud.update();this.hudAt=this.clock+.09;
      this.audio.tension(this.sim.time<this.sim.tensionUntil?1:this.sim.entities.some(u=>u.visible&&u.team&&!u.building)?.47:0);
    }
    if(this.clock-this.lastSave>9){this.store();this.lastSave=this.clock;}
    if(this.pending){const event=this.pending;this.pending=null;this.outcome(event);}
  }
  key(e){this.control.key(e);}
  keyUp(e){this.control.keys.delete(e.code);this.photo?.keys.delete(e.code);}
  resetInput(){this.control.reset();this.photo?.keys.clear();this.photo?.points.clear();}
  resize() {
    this.world.resize(innerWidth,innerHeight);
    this.overlay.resize();this.refresh();this.draw(0);
  }
  dispose() {
    this.photo?.dispose();this.photo=null;
    this.disposed=true;this.control.dispose();this.mini.dispose();this.hud.dispose();this.overlay.clear();
    this.audio.tension(0);
  }
}

