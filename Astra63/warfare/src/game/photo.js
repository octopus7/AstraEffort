import {OrthographicCamera} from 'three';
import {clamp,pad2,DT} from './rules.js';
import {icon} from './icons.js';
import {smallButton} from './menu.js';

const panKeys=new Set(['KeyA','KeyD','KeyW','KeyS','KeyQ','KeyE','ArrowUp','ArrowDown','ArrowLeft','ArrowRight']);
const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const middle=(a,b)=>({x:(a.x+b.x)*.5,y:(a.y+b.y)*.5});

// The photo camera borrows the level's objects and lights. It never writes
// into the command camera, the simulation, the shroud grid or a saved view.
export class PhotoView {
  constructor(s){
    this.s=s;this.canvas=s.canvas;this.world=s.world;
    this.camera=new OrthographicCamera(-1,1,1,-1,.1,340);
    const e=s.selected.size===1?s.active():null;
    this.home=e?{x:e.x,z:e.z,height:e.building?14:10,focus:e.building?1.65:e.air?2.4:1.05}
      :{x:s.rig.x,z:s.rig.z,height:s.rig.height,focus:0};
    this.points=new Map();this.keys=new Set();
    this.shell=document.getElementById('game');
    this.shell.classList.add('photograph');
    const ui=this.ui=document.createElement('section');
    ui.id='photoUI';ui.setAttribute('aria-label','사진 모드');
    const help=s.touched?'한 손가락 회전 · 두 손가락 이동 및 확대':'드래그 회전 · 오른쪽 드래그 이동 · 휠 확대';
    ui.innerHTML=`<div class="photoRack">
      <div class="photoGuide"><b>사진 모드</b><span>${help}</span></div>
      ${smallButton('photoMinus','minus','축소')}${smallButton('photoPlus','plus','확대')}
      ${smallButton('photoReset','restart','시점 초기화 · R')}
      <button class="barBtn gold" data-action="photoSave" title="화면 표시 없이 저장 · Enter">${icon('download')}PNG 저장</button>
      ${smallButton('photoEnd','close','작전으로 돌아가기 · V / Esc')}</div>`;
    this.shell.append(ui);
    this.abort=new AbortController();
    const listen=(type,fn)=>this.canvas.addEventListener(type,e=>{
      e.preventDefault();e.stopImmediatePropagation();fn(e);
    },{capture:true,passive:false,signal:this.abort.signal});
    listen('pointerdown',e=>{
      if(e.button>2)return;
      this.canvas.focus({preventScroll:true});this.canvas.setPointerCapture(e.pointerId);
      this.points.set(e.pointerId,{x:e.clientX,y:e.clientY,pan:e.button!==0||e.shiftKey});
    });
    listen('pointermove',e=>this.move(e));
    for(const type of ['pointerup','pointercancel','lostpointercapture'])listen(type,e=>this.points.delete(e.pointerId));
    listen('wheel',e=>this.zoom(Math.exp(clamp(e.deltaY*(e.deltaMode?.03:.0014),-.42,.42))));
    this.reset();this.draw();
  }
  reset(){
    Object.assign(this,this.home);
    this.az=.33;this.tilt=.82;this.dirty=true;
  }
  zoom(factor){this.height=clamp(this.height*factor,7,68);this.dirty=true;}
  pan(dx,dy){
    const size=this.height/this.world.height,rx=dx*size,dz=dy*size/Math.sin(this.tilt);
    const c=Math.cos(this.az),s=Math.sin(this.az);
    this.x=clamp(this.x+c*rx+s*dz,0,this.s.sim.map.w);
    this.z=clamp(this.z-s*rx+c*dz,0,this.s.sim.map.h);
    this.dirty=true;
  }
  move(e){
    const old=this.points.get(e.pointerId);
    if(!old)return;
    const {clientX:x,clientY:y}=e;
    const other=[...this.points.values()].find(p=>p!==old);
    if(other){
      const next={x,y},a=middle(old,other),b=middle(next,other);
      this.pan(a.x-b.x,a.y-b.y);
      if(gap(next,other)>8&&gap(old,other)>8)this.zoom(gap(old,other)/gap(next,other));
    }else if(old.pan)this.pan(old.x-x,old.y-y);
    else {
      this.az-=(x-old.x)*.007;
      this.tilt=clamp(this.tilt+(y-old.y)*.005,.52,1.46);
      this.dirty=true;
    }
    old.x=x;old.y=y;
  }
  key(e){
    if(e.ctrlKey||e.altKey||e.metaKey)return;
    if(panKeys.has(e.code)){this.keys.add(e.code);e.preventDefault();return;}
    if(e.repeat)return;
    if((e.code==='Enter'||e.code==='Space')&&e.target.closest?.('button'))return;
    const action=({Escape:'photoEnd',KeyV:'photoEnd',KeyR:'photoReset',Enter:'photoSave',
      NumpadAdd:'photoPlus',Equal:'photoPlus',NumpadSubtract:'photoMinus',Minus:'photoMinus'})[e.code];
    if(action){e.preventDefault();this.action(action);}
  }
  action(action){
    switch(action){
      case 'photoSave':this.save();break;
      case 'photoEnd':this.s.togglePhoto();break;
      case 'photoReset':this.reset();break;
      case 'photoPlus':this.zoom(.82);break;
      case 'photoMinus':this.zoom(1/.82);break;
    }
  }
  tick(dt){
    const held=(a,b)=>Number(this.keys.has(a)||this.keys.has(b));
    const dx=held('KeyD','ArrowRight')-held('KeyA','ArrowLeft');
    const dy=held('KeyS','ArrowDown')-held('KeyW','ArrowUp');
    const spin=Number(this.keys.has('KeyE'))-Number(this.keys.has('KeyQ'));
    if(spin){this.az+=spin*1.8*dt;this.dirty=true;}
    if(dx||dy)this.pan(dx*520*dt,dy*520*dt);
    if(this.dirty||this.w!==this.world.width||this.h!==this.world.height||dt===0)this.draw();
  }
  draw(){
    this.w=this.world.width;this.h=this.world.height;
    this.dirty=false;
    const c=this.camera,top=this.height/2,right=top*this.w/this.h;
    c.left=-right;c.right=right;c.top=top;c.bottom=-top;
    c.rotation.set(-this.tilt,this.az,0,'YXZ');
    const run=154*Math.cos(this.tilt);
    c.position.set(this.x+run*Math.sin(this.az),this.focus+154*Math.sin(this.tilt),this.z+run*Math.cos(this.az));
    c.updateProjectionMatrix();c.updateMatrixWorld();
    const s=this.s;
    this.world.draw(s.simTime,0,null,s.sim.steps?s.delta/DT:1,this);
  }
  save(){
    const button=this.ui.querySelector('[data-action="photoSave"]');
    if(button.disabled)return;
    button.disabled=true;
    const long=Math.max(this.w,this.h),short=Math.min(this.w,this.h);
    const scale=Math.min(2560/long,1600/short);
    const id=this.s.sim.mapId,report=this.s.toast;
    try{
      this.world.r.setSize(Math.round(this.w*scale),Math.round(this.h*scale),false);
      this.draw();
      this.canvas.toBlob(blob=>{
        button.disabled=false;
        if(!blob){report('사진을 저장하지 못했습니다.');return;}
        const link=document.createElement('a');
        link.href=URL.createObjectURL(blob);link.download='Warfare-'+pad2(id)+'-'+Date.now()+'.png';
        document.body.append(link);link.click();link.remove();
        setTimeout(()=>URL.revokeObjectURL(link.href),15000);
      },'image/png');
    }catch{
      report('브라우저의 이미지 저장 기능을 확인하세요.');button.disabled=false;
    }finally{
      this.world.resize(this.w,this.h);this.dirty=true;
    }
  }
  dispose(){
    this.abort.abort();
    this.ui.remove();this.shell.classList.remove('photograph');
    this.world.shadowTime=-1;
  }
}
