import {dist,rules,clamp} from './rules.js';
const panKeys=new Set(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyA','KeyD','KeyW','KeyS']);
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const center=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2});
function span(p,q){return {left:Math.min(p.x,q.x),right:Math.max(p.x,q.x),top:Math.min(p.y,q.y),bottom:Math.max(p.y,q.y)};}

export class Controls {
  constructor(session) {
    this.s=session;
    this.canvas=session.canvas;
    this.keys=new Set();
    this.pointers=new Map();
    this.hover=null;this.xy=null;this.inside=false;this.dirty=true;
    this.abort=new AbortController();
    const on=(target,name,fn)=>target.addEventListener(name,fn,{signal:this.abort.signal,passive:false});
    on(document.getElementById('game'),'pointerdown',e=>{this.s.touched=e.pointerType==='touch';});
    on(this.canvas,'pointerdown',e=>this.down(e));
    on(this.canvas,'pointermove',e=>this.move(e));
    on(this.canvas,'pointerup',e=>this.up(e));
    on(this.canvas,'pointercancel',()=>this.reset());
    on(this.canvas,'pointerleave',()=>{if(!this.downAt){this.inside=false;this.hover=null;this.dirty=true;}});
    on(this.canvas,'wheel',e=>{
      e.preventDefault();
      this.s.tracking=null;
      if(!this.s.paused)this.s.rig.zoom(Math.exp(clamp(e.deltaY*(e.deltaMode?0.029:.0015),-.38,.38)),e.clientX,e.clientY);
    });
    on(this.canvas,'contextmenu',e=>e.preventDefault());
    on(document.getElementById('bottomCenter'),'contextmenu',e=>{
      e.preventDefault();
      if(this.s.paused||this.s.cancel())return;
      const p=this.s.rig.ground(e.clientX,e.clientY);
      const hit=this.hit(e.clientX,e.clientY);
      this.s.command(p.x,p.z,hit?.id,null,e.shiftKey);
    });
    on(this.canvas,'auxclick',e=>e.preventDefault());
    on(window,'pointermove',e=>{
      this.edge=e.pointerType==='mouse'&&e.target===this.canvas?{x:e.clientX,y:e.clientY}:null;
    });
  }
  pos(e) {return {x:e.clientX,y:e.clientY};}
  mark(e) {
    this.xy=this.pos(e);this.inside=true;this.dirty=true;
    this.s.touched=e.pointerType==='touch';
  }
  down(e) {
    const s=this.s;
    if(s.paused||e.button>2)return;
    e.preventDefault();
    this.canvas.focus({preventScroll:true});
    this.canvas.setPointerCapture(e.pointerId);
    this.mark(e);
    this.pointers.set(e.pointerId,this.xy);
    if(this.pointers.size>1) {
      const [p,q]=this.pointers.values();
      this.pinch={size:distance(p,q),mid:center(p,q)};
      this.downAt=null;this.box=null;
      return;
    }
    this.downAt={...this.xy,button:e.button,time:performance.now(),id:e.pointerId,shift:e.shiftKey};
    this.drag=null;
    this.last=this.xy;
    if(e.button===1)this.drag='pan';
  }
  move(e) {
    if(this.s.paused)return;
    this.mark(e);
    if(!this.pointers.has(e.pointerId))return;
    this.pointers.set(e.pointerId,this.xy);
    if(this.pinch&&this.pointers.size>1) {
      this.s.tracking=null;
      const [p,q]=this.pointers.values();
      const size=distance(p,q),mid=center(p,q);
      this.s.rig.pan(this.pinch.mid.x-mid.x,this.pinch.mid.y-mid.y);
      if(size>8&&this.pinch.size>8)this.s.rig.zoom(this.pinch.size/size,mid.x,mid.y);
      this.pinch={size,mid};
      return;
    }
    const down=this.downAt;
    if(!down||e.pointerId!==down.id)return;
    if(!this.drag && distance(down,this.xy)>(this.s.touched?9:5)) {
      if(down.button===0 && (!this.s.touched||performance.now()-down.time>390)&&!this.s.placing)this.drag='box';
      else if(this.s.placing&&down.button===0)this.drag='place';
      else this.drag='pan';
    }
    if(this.drag==='pan'){
      this.s.tracking=null;
      this.s.rig.pan(this.last.x-this.xy.x,this.last.y-this.xy.y);
      this.canvas.dataset.cursor='pan';
    }
    if(this.drag==='box')this.box=span(down,this.xy);
    this.last=this.xy;
  }
  up(e) {
    if(!this.pointers.has(e.pointerId))return;
    this.mark(e);
    this.pointers.delete(e.pointerId);
    if(this.pointers.size<2)this.pinch=null;
    const down=this.downAt;
    if(!down||this.s.paused||e.pointerId!==down.id)return;
    this.downAt=null;
    this.refreshPointer();
    if(this.drag==='box')this.marquee(this.box,e.shiftKey||down.shift);
    else if(this.drag!=='pan'&&(!this.drag||this.drag==='place'))this.click(down,e);
    this.box=null;this.drag=null;this.dirty=true;
    if(e.pointerType==='touch') {
      this.hover=null;this.inside=false;this.xy=null;
    }
  }
  marquee(rect,append) {
    if(!rect)return;
    const ids=[];
    for(const e of this.s.sim.mine()) {
      if(e.building)continue;
      const p=this.s.rig.project(e.x,e.z,(e.air?2:0)+.95);
      const slack=7;
      if(p.x>=rect.left-slack&&p.y>=rect.top-slack&&p.x<=rect.right+slack&&p.y<=rect.bottom+slack)ids.push(e.id);
    }
    if(ids.length)this.s.select(ids,append);
    else if(!append)this.s.select([]);
  }
  hit(x,y) {
    const {world,sim,rig}=this.s;
    const marker=this.s.overlay.targetRect;
    if(marker&&x>=marker.left&&x<=marker.right&&y>=marker.top&&y<=marker.bottom)return marker.hit;
    const id=world.pick(x,y);
    if(id!=null)return sim.get(id)||sim.veins.find(v=>v.id===id)||sim.sites.find(s=>s.id===id)||null;
    // Generous screen-space tolerance for small infantry and raised target signs.
    let pick=null,best=this.s.touched?25:11;
    for(const e of sim.entities) {
      if(!e.visible||e.building)continue;
      const p=rig.project(e.x,e.z,e.air?2.5:.9);
      const d=distance(p,{x,y});
      if(d<best){pick=e;best=d;}
    }
    if(pick)return pick;
    const ground=rig.ground(x,y);
    for(const s of sim.sites) {
      if(s.captured||s.kind==='wreck')continue;
      if(!s.target&&!sim.fog[sim.cell(s.x,s.z)])continue;
      const p=rig.project(s.x,s.z,s.kind==='cache'?3.75:3.05);
      if(dist(ground,s)<2.25||distance(p,{x,y})<24)return s;
    }
    if(sim.stage===0&&!sim.mine(sim.mission.facility).length) {
      const p=sim.map.suggested,def=rules[sim.mission.facility];
      if(Math.abs(ground.x-p.x)<def.w*.5&&Math.abs(ground.z-p.z)<def.d*.5)return {...p,socket:true,kind:def.id};
    }
    return null;
  }
  click(down,e) {
    const s=this.s,p=this.xy,ground=s.rig.ground(p.x,p.y);
    const hit=this.hit(p.x,p.y);
    const id=hit?.id;
    if(down.button===2) {
      if(!s.cancel()) {
        const point=hit?.offscreen||id<0?hit:ground;
        s.command(point.x,point.z,id,null,down.shift||e.shiftKey);
      }
      return;
    }
    if(down.button!==0)return;
    if(s.placing) {
      if(s.touched) {
        s.setPreview(ground.x,ground.z);s.refresh();
        if(!s.preview.valid)s.warn(s.preview.reason);
      } else s.construct(ground.x,ground.z,e.shiftKey);
      return;
    }
    if(s.mode){s.command(ground.x,ground.z,id,null,down.shift||e.shiftKey);return;}
    if(hit?.offscreen){s.focus(s.sim.focus);return;}
    if(hit?.socket){s.chooseBuilding(hit.kind);return;}
    if(id>0&&!hit.team) {
      if(this.prevClick && performance.now()-this.prevClick.time<340 && this.prevClick.id===id&&!hit.building) {
        const same=s.sim.mine(hit.kind).filter(e=>{
          const pt=s.rig.project(e.x,e.z);
          return pt.x>=0&&pt.y>=0&&pt.x<=s.world.width&&pt.y<=s.world.height;
        });
        s.select(same.map(e=>e.id));
      } else s.select([id],down.shift||e.shiftKey);
      this.prevClick={time:performance.now(),id};
    } else if(s.selected.size && (s.touched || id!=null) && !s.active()?.building) {
      s.command(ground.x,ground.z,id);
    } else if(s.touched&&s.active()?.building) s.command(ground.x,ground.z,id);
    else if(hit&&id<0) {
      if(hit.amount && s.sim.mine('harvester').length) {
        s.select(s.sim.mine('harvester').map(e=>e.id));
        s.command(hit.x,hit.z,id);
      } else if(hit.kind==='relay'||hit.kind==='cache')s.hud.notice('전투 부대 선택 후 이곳에 이동 명령을 내리세요.','ready');
    } else if(!down.shift)s.select([]);
  }
  refreshPointer(){this.dirty=true;}
  hoverNow(){
    const {rig,world,sim}=this.s;
    if(this.oldX!==rig.x || this.oldZ!==rig.z || this.oldH!==rig.height)this.dirty=true;
    this.oldX=rig.x;this.oldZ=rig.z;this.oldH=rig.height;
    if(!this.inside || !this.xy || this.drag==='pan'||this.drag==='box'||this.pinch){this.hover=null;return;}
    if(this.s.placing) {
      if(this.dirty){
        const p=rig.ground(this.xy.x,this.xy.y);
        this.s.setPreview(p.x,p.z);this.dirty=false;
      }
      this.hover=null;
      return;
    }
    if(!this.dirty&&this.nextHover>this.s.clock)return;
    this.dirty=false;
    this.nextHover=this.s.clock+.12;
    const {x,y}=this.xy;
    if(x<0||x>world.width||y<0||y>world.height)return;
    this.hover=this.hit(x,y);
    const h=this.hover;
    this.canvas.dataset.cursor=this.s.mode?'target':!h?'':h.socket?'build':h.team===1?'attack':h.id<0?'target':'select';
  }
  update(dt) {
    if(!dt||this.s.paused)return;
    let dx=0,dy=0;
    if(this.keys.has('ArrowLeft')||this.keys.has('KeyA'))dx--;
    if(this.keys.has('ArrowRight')||this.keys.has('KeyD'))dx++;
    if(this.keys.has('ArrowUp')||this.keys.has('KeyW'))dy--;
    if(this.keys.has('ArrowDown')||this.keys.has('KeyS'))dy++;
    if(this.edge&&this.s.prefs.edge&&this.drag!=='pan') {
      if(this.edge.x<10)dx--;if(this.edge.x>this.s.world.width-10)dx++;
      if(this.edge.y<10)dy--;if(this.edge.y>this.s.world.height-10)dy++;
    }
    if(dx||dy) {
      this.s.tracking=null;
      const speed=dt*Math.max(550,this.s.world.height*.93)/Math.hypot(dx,dy);
      this.s.rig.pan(dx*speed,dy*speed);
    }
  }
  key(e) {
    const s=this.s;
    if(s.paused||e.metaKey||e.altKey)return;
    if(/^Digit[1-9]$/.test(e.code)){
      e.preventDefault();if(e.repeat)return;
      const n=e.code.at(-1);
      if(e.ctrlKey) {
        if(s.selected.size){
          s.groups.set(n,[...s.selected]);
          s.hud.notice(n+'번 부대 등록','ready');
        }
      } else {
        const list=s.groups.get(n)?.filter(id=>s.sim.get(id))||[];
        if(list.length) {
          s.cancel();s.select(list,e.shiftKey);
          if(this.prevGroup?.n===n&&performance.now()-this.prevGroup.t<380)s.center();
          this.prevGroup={n,t:performance.now()};
        }
      }
      return;
    }
    if(e.ctrlKey)return;
    if(panKeys.has(e.code)){e.preventDefault();this.keys.add(e.code);return;}
    if(e.repeat)return;
    switch(e.code){
      case 'Escape':
        if(!s.cancel())s.pause();
        break;
      case 'Space':s.pause();break;
      case 'KeyH':case 'Home':s.focus(s.sim.map.home);break;
      case 'KeyQ':s.army();break;
      case 'KeyF':s.focus(s.sim.focus||s.sim.map.home);break;
      case 'KeyC':s.frameSelection();break;
      case 'Enter':case 'NumpadEnter':
        if(!s.placing)return;
        s.action('finish-placement');break;
      case 'KeyR':if(s.placing)s.action('rotate');break;
      case 'KeyB':s.cancel();s.tab='build';s.closed=false;s.refresh();break;
      case 'KeyT':s.cancel();s.tab='train';s.closed=false;s.hud.filter=null;s.refresh();break;
      case 'KeyM':case 'KeyX':case 'KeyP':
        if(s.selected.size&&!s.active()?.building)s.action('order',{dataset:{mode:{KeyM:'move',KeyX:'attackMove',KeyP:'patrol'}[e.code]}});
        break;
      case 'KeyZ':if(s.selected.size&&!s.active()?.building)s.command(0,0,null,'stop');break;
      case 'KeyG':if(s.selected.size&&!s.active()?.building)s.command(0,0,null,'hold');break;
      case 'Equal':case 'NumpadAdd':s.action('zoomIn');break;
      case 'Minus':case 'NumpadSubtract':s.action('zoomOut');break;
      default:return;
    }
    e.preventDefault();
  }
  reset(){this.pointers.clear();this.keys.clear();this.hover=this.drag=this.pinch=this.box=this.edge=this.xy=this.downAt=null;this.inside=false;this.dirty=true;}
  dispose(){this.reset();this.abort.abort();}
}
