import {createCoverage} from './coverage.js';
import * as T from 'three';
import factories from 'model-registry';
import {createTerrain} from './terrain.js';
import {createFoliage} from './foliage.js';
import {createProps} from './props.js';
import {createFleet} from './fleet.js';
import {createEffects} from './fx.js';
import {createShroud} from './shroud.js';
import {createPlacement} from './placement.js';
import {CameraRig} from './camera.js';
import {rules} from './rules.js';
import {DetailLighting} from './lighting.js';

// One renderer is shared across sessions. The level owns and releases its GPU objects.
export class World {
  constructor(canvas,{quality='auto',capture=false}={}) {
    this.canvas=canvas;
    this.r=new T.WebGLRenderer({canvas,powerPreference:'high-performance',antialias:true,
      preserveDrawingBuffer:capture,alpha:false});
    this.r.shadowMap.type=T.PCFShadowMap;
    this.r.shadowMap.autoUpdate=false;
    this.r.shadowMap.enabled=true;
    this.ray=new T.Raycaster();
    this.mouse=new T.Vector2();
    this.width=this.height=1;
    this.resolution=1;
    this.quality=quality;
    this.auto=1;
    this.prev=new Map();
    this.view=[];
    this.shadowTime=-1;
    this.frameCount=0;
    this.average=0;
    this.adaptAfter=0;
    this.items=[];
  }
  load(sim,width,height) {
    this.clear();
    this.sim=sim;
    const map=sim.map;
    this.cameraRig=new CameraRig(map,width,height);
    this.camera=this.cameraRig.camera;
    const scene=this.scene=new T.Scene();
    scene.background=new T.Color(0x177f9d);
    const hemi=new T.HemisphereLight(0xfff9f5,0xe1ceca,1.47);
    const key=this.key=new T.DirectionalLight(0xfff2e8,1.86);
    const rim=new T.DirectionalLight(0xe7efff,.82);
    const fill=new T.DirectionalLight(0xe3ebff,.45);
    rim.position.set(2,7,-10);
    fill.position.set(10,3,6);
    key.position.set(-32,60,28);
    scene.add(key,key.target,hemi,rim,fill);
    key.castShadow=true;
    key.shadow.bias=-.00023;
    key.shadow.normalBias=.034;
    key.shadow.radius=2;
    key.shadow.intensity=.82;
    this.shadowTime=-1;
    this.lastColor='';
    this.setQuality(this.quality);
    this.resize(width,height);
    this.terrain=createTerrain(scene,map);
    this.foliage=createFoliage(scene,map,this.terrain);
    this.props=createProps(scene,map);
    this.fleet=createFleet(scene,factories);
    this.fx=createEffects(scene);
    this.shroud=createShroud(scene,map);
    this.placement=createPlacement(scene,factories);
    this.coverage=createCoverage(scene);
    this.items=[this.terrain,this.foliage,this.props,this.fleet,this.fx,this.shroud,this.placement,this.coverage];
    this.socket=false;
    this.visual=Object.create(sim);
    this.visual.entities=this.view;
    this.prev.clear();
    return this.cameraRig;
  }
  setQuality(q) {
    this.quality=q;
    const low=q==='low', high=q==='high', dynamic=q==='auto';
    if(high)this.detail??=new DetailLighting();
    else if(this.detail){this.detail.dispose();this.detail=null;}
    const enabled=!low;
    const res=high?2048:dynamic&&this.auto<.75?1024:1536;
    if(this.key && this.key.shadow.mapSize.x!==res) {
      this.key.shadow.mapSize.setScalar(res);
      this.key.shadow.map?.dispose();
      this.key.shadow.map=null;
    }
    if(this.r.shadowMap.enabled!==enabled) {
      this.r.shadowMap.enabled=enabled;
      this.scene?.traverse(o=>{
        if(o.material)for(const m of [].concat(o.material)) m.needsUpdate=true;
      });
    }
    this.shadowTime=-1;
    this.resize(this.width,this.height);
  }
  resize(width,height) {
    this.width=Math.max(1,width);this.height=Math.max(1,height);
    this.cameraRig?.resize(this.width,this.height);
    const q=this.quality,max=q==='low'?.8:q==='medium'?1.12:q==='high'?1.75:1.35*this.auto;
    const ratio=this.resolution=Math.min(max,window.devicePixelRatio||1,Math.sqrt((q==='high'?4600000:2550000)/(this.width*this.height)));
    this.r.setSize(Math.round(this.width*ratio),Math.round(this.height*ratio),false);
  }
  adapt(seconds) {
    if(this.quality!=='auto'||seconds<=0||seconds>.6)return;
    const now=performance.now();
    this.average=this.average?this.average*.94+seconds*.06:seconds;
    if(++this.frameCount<70||now<this.adaptAfter)return;
    const before=this.auto;
    if(this.average>.035)this.auto=Math.max(.52,this.auto-.16);
    else if(this.average<.018)this.auto=Math.min(1,this.auto+.08);
    if(before!==this.auto) {
      this.setQuality('auto');
      this.adaptAfter=now+3500;
    }
  }
  pick(x,y) {
    this.mouse.set(x/this.width*2-1,1-y/this.height*2);
    this.ray.setFromCamera(this.mouse,this.camera);
    return this.fleet.pick(this.ray) ?? this.props.pick(this.ray);
  }
  remember() {
    this.prev.clear();
    for(const e of this.sim.entities)if(!e.building||e.build<1)this.prev.set(e.id,{x:e.x,z:e.z,build:e.build});
  }
  interpolate(alpha) {
    let i=0;
    for(const e of this.sim.entities) {
      const u=this.view[i]?.id===e.id?this.view[i]:{},p=this.prev.get(e.id);
      Object.assign(u,e);
      if(p && Math.abs(p.x-e.x)+Math.abs(p.z-e.z)<1.8){
        u.build=p.build+(e.build-p.build)*alpha;
        u.x=p.x+(e.x-p.x)*alpha;u.z=p.z+(e.z-p.z)*alpha;
      }
      this.view[i++]=u;
    }
    this.view.length=i;
  }
  light(seconds,rig=this.cameraRig) {
    if(!this.r.shadowMap.enabled)return;
    const radius=Math.ceil(Math.max(22,Math.min(95,rig.height*(.22+.54*this.width/this.height))));
    if(Math.abs(seconds-this.shadowTime)<1/24 && Math.hypot(rig.x-this.key.target.position.x,rig.z-this.key.target.position.z)<1 && this.shadowSize===radius)return;
    this.shadowTime=seconds;
    this.shadowSize=radius;
    const x=Math.round(rig.x),z=Math.round(rig.z);
    this.key.target.position.set(x,0,z);
    this.key.position.set(x-radius,1.9*radius,z+.86*radius);
    const cam=this.key.shadow.camera;
    Object.assign(cam,{left:-radius,right:radius,top:radius,bottom:-radius,near:.1,far:radius*5});
    cam.updateProjectionMatrix();
    this.r.shadowMap.needsUpdate=true;
  }
  draw(seconds,dt,placement=null,alpha=1,photo=null,selected=null) {
    const sim=this.sim,camera=photo?.camera||this.camera;
    if(!this.scene)return;
    this.light(seconds,photo||this.cameraRig);
    this.terrain.update(seconds);
    this.foliage.update(seconds);
    const kind=sim.mission.facility;
    const show=!photo && sim.stage===0 && !sim.mine(kind).length && (!placement||placement.kind===kind);
    if(show!==this.socket||(show&&this.socketPlace!==sim.map.suggested)) {
      if(show) {
        const {x,z}=sim.map.suggested;
        this.props.setSocket(x,z,rules[kind].w,rules[kind].d);
      } else this.props.hideSocket();
      this.socket=show;this.socketPlace=sim.map.suggested;
    }
    if(sim.teamColor!==this.lastColor||sim.enemyColor!==this.lastEnemy) {
      this.fx.setTeamColor(sim.teamColor,sim.enemyColor);
      this.lastEnemy=sim.enemyColor;
      this.lastColor=sim.teamColor;
    }
    this.props.update(sim,seconds);
    this.interpolate(alpha);
    this.fleet.update(this.visual,seconds,dt,camera);
    this.placement.update(sim,placement,seconds);
    this.coverage.update(sim,placement||selected,seconds);
    this.fx.update(seconds,dt);
    this.shroud.update(sim,seconds,dt,camera);
    if(this.detail)this.detail.draw(this.r,this.scene,camera);
    else this.r.render(this.scene,camera);
  }
  clear() {
    for(const part of this.items)part.dispose();
    this.items=[];
    this.key?.shadow.dispose();
    this.scene?.clear();
    this.scene=null;this.key=null;this.sim=null;this.visual=null;
    this.view.length=0;
    this.r.renderLists.dispose();
    this.detail?.dispose();this.detail=null;
  }
  dispose() {this.clear();this.r.dispose();}
}

