import * as T from 'three'
import {Run,frameStep,meleeCue,inLane,inStrike,gateCue} from './combat.js'
import {biteMarkers} from './bite.js'
import {impacts} from './impact.js'
import {frameCamera,poseMarine,beginDash} from './camera.js'
import {marine,creature,poseCreature} from './actors.js'
import {v,dispose} from './geometry.js'
import {contacts} from './contact.js'
import {landscape} from './maps.js'
import {floorLight} from './surface.js'
import {illuminate} from './lighting.js'
import {drawHUD} from './hud.js'
import {fireGesture,cooldowns} from './thumb.js'
import {sight,priority} from './target.js'
import {wisps} from './wisp.js'
import {volleyRisk} from './volley.js'

const $=id=>document.getElementById(id)
let renderer
window.Xeno=({level,touch,audio,done,halt,failed})=>{
  const canvas=$('world'), overlay=$('overlay'), ctx=overlay.getContext('2d')
  if(!renderer){
    renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
    renderer.shadowMap.enabled=true
    renderer.shadowMap.type=T.PCFSoftShadowMap
    canvas.addEventListener('webglcontextlost',ev=>{ev.preventDefault();failed(Error('WebGL context lost'))})
  }
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(55,1,.1,220)
  scene.userData.palette=[new T.MeshStandardMaterial({vertexColors:true,roughness:.73,metalness:.14}),new T.MeshBasicMaterial({vertexColors:true})]
  const map=landscape(scene,level)
  const ground=floorLight(scene,level)
  const hero=marine(scene)
  const enemies=new Map(), pool=[]
  const shade=contacts(scene,level)
  const effects=[],pick=v(),markBites=biteMarkers(scene),impact=impacts(scene)
  const run=new Run(level,event),p=run.player
  let width=0,height=0,scale=1,dpr=1,last=0,frame=0,running=false,finished=false
  let hint='',until=0,hurt=0,kick=0,shot
  let aimX=0,aimY=0,mx=0,my=0,auto=false,target=null,hasMouse=false,visible
  const keys=new Set(), pressed=new Set(),stick={x:0,z:0,owner:null}
  let firing=null,pressX=0,pressY=0
  const fire=$('fire'),dash=$('dodge'),pulse=$('nova')
  const thumb=fireGesture(fire,dash,pulse,key=>pressed.add(key))
  function layout(){
    const prev=width
    width=innerWidth;height=innerHeight
    dpr=Math.min(devicePixelRatio||1,1.65,Math.sqrt(2450000/(width*height)))
    renderer.setPixelRatio(dpr)
    renderer.setSize(width,height,false)
    overlay.width=Math.floor(width*devicePixelRatio);overlay.height=Math.floor(height*devicePixelRatio)
    ctx.setTransform(overlay.width/width,0,0,overlay.height/height,0,0)
    camera.aspect=width/height
    // Measure after rotation or resize, never during the camera follow loop.
    camera.userData.room=touch&&width>height?(width*.5-pad.getBoundingClientRect().right)/height:1
    camera.userData.padTop=touch&&height>width?(Math.min(pad.getBoundingClientRect().top,pulse.getBoundingClientRect().top)-6)/height:0
    camera.fov=camera.aspect<1?70:55
    camera.updateProjectionMatrix()
    scale=height/(2*Math.tan(camera.fov*Math.PI/360))
    run.fovSlope=.5*width/scale
    visible=sight(width,height,touch?[pad,dash,pulse,fire]:[])
    if(!prev||!hasMouse){mx=width*.5;my=height*.46}
  }
  function project(x,y,z){
    pick.set(x,y,z).applyMatrix4(camera.matrixWorldInverse)
    const ratio=scale/Math.max(.08,-pick.z)
    return {x:width/2+pick.x*ratio,y:height/2-pick.y*ratio,r:ratio}
  }
  const loc=camera.position,aimPoint=v()
  function aimAt(o,result){
    if(o){
      if(auto)return result.copy(o)
      // Undo the screen projection at the creature's depth. Keep shots
      // inside its body, even near the edge of the generous pick radius.
      const s=o.screen,x=(aimX-s.x)/s.r,y=(s.y-aimY)/s.r
      const d=Math.max(1,Math.hypot(x,1.4*y)/(.68*o.size))
      return result.set(x/d,y/d,0).applyQuaternion(camera.quaternion).add(o)
    }
    result.set(2*aimX/width-1,1-2*aimY/height,.8).unproject(camera).sub(loc).normalize()
    return result.multiplyScalar((p.z-14-loc.z)/Math.min(-.12,result.z)).add(loc)
  }
  function follow(dt=0){
    frameCamera(camera,run,dt,kick)
    map.dome.position.copy(camera.position)
  }
  function acquire(x=mx,y=my){
    target=null
    let best=Infinity
    for(const e of run.enemies){
      const s=e.screen=project(e.x,e.y,e.z)
      const rr=s.r*e.radius
      const score=auto?priority(e,p,s,visible):Math.hypot(s.x-x,s.y-y)/(rr+9)
      if((auto||score<1.31)&&score<best){target=e;best=score}
    }
    aimX=auto?(target?.screen.x??width*.5):x
    aimY=auto?(target?.screen.y??height*.46):y
  }
  function message(str,len){hint=str;until=run.time+len}
  function particles(x,y,z,count,color,force){
    for(let i=0;i<count;i++){
      const t=.15+Math.random()*.46
      effects.push({kind:'spark',x,y,z,vx:(Math.random()-.5)*force,vy:Math.random()*force*.85,vz:(Math.random()-.5)*force,t,max:t,color})
    }
  }
  function event(type,o,value,source){
    audio(type)
    switch(type){
      case 'fire':{
        shot={m:v(),end:aimAt(o,v()),t:.096,fresh:true,foe:o}
        kick=Math.max(kick,.036);break
      }
      case 'hit':{
        const at=value==='shot'?aimAt(o,aimPoint):o
        if(value==='shot'){
          // Keep the impact in world space when the cursor or camera moves.
          const kill=o.hp<=0,life=kill?.27:.116
          effects.push({kind:'contact',x:at.x,y:at.y,z:at.z,t:life,max:life,kill})
        }
        particles(at.x,at.y,at.z,5,'#ffca45',4.7);break
      }
      case 'kill':{
        const pulse=source==='pulse',total=pulse&&effects.find(f=>f.pulse&&f.t===f.max)
        if(total){total.count++;total.amount+=value}
        else{
          const life=pulse?1.28:.84
          effects.push({kind:'score',x:o.x,y:o.y+.49,z:o.z,t:life,max:life,amount:value,multi:run.multiplier,count:1,pulse})
        }
        impact.shatter(o,pulse)
        particles(o.x,o.y,o.z,13,'#ff58a1',8)
        particles(o.x,o.y,o.z,8,'#ffdb80',10)
        kick=Math.max(kick,o.boss?.35:.11);break
      }
      case 'hurt':hurt=.58;kick=.35;break
      case 'wave':message(level===4&&o===3?'Find the green gap':'Wave 0'+o+(value?'   /   +'+value+' health':''),1.65);break
      case 'clear':
        if(run.wave<run.mission.waves.length-1)message('Wave clear',1.93)
        else if(level===0)message('Shuttle departing',1.21)
        else if(level===1)message('Relay reclaimed',1.56)
        else if(level===2)message('Gate opening',1.13)
        else if(level===3)message('Hive link severed',1.3)
        else message('Shelter unlocked',2.2)
        break
      case 'jammed':message('Lock broken',.95);break
      case 'dispersed':message('Spores dispersed',.88);break
      case 'landed':
        audio('strike')
        for(let i=0;i<3;i++){
          const x=o.x+(i%2?.53:-.53),z=o.z-i*4.4
          particles(x,.26,z,19,'#ff7641',9)
          impact.shatter({x,y:.62,z,id:i,size:1,kind:'r'})
        }
        if(!value)message('Spores dodged',.67)
        break
      case 'broken':message('Wall broken',.85);break
      case 'safe':message('Wall cleared',.68);break
      case 'pulse':impact.pulse(p);kick=.18;particles(p.x,1,p.z,25,'#65fbff',16);break
      case 'dash':beginDash(camera,p);particles(p.x,.33,p.z,19,'#61eeff',7);break
      case 'ram':
        impact.guard(p)
        particles(o.x,o.y,o.z+.8,16,'#70fcff',8)
        particles(o.x,o.y,o.z+.8,8,'#fff5b3',10)
        break
      case 'strike':map.impact?.(o,run.time);particles(o.x,.2,o.z,34,'#ff494c',12);break
    }
  }
  function pose(dt,first){
    map.update?.(run,camera)
    impact.update(dt)
    poseMarine(hero,run,shot?.fresh?shot.end:aimAt(target,aimPoint),dt)
    if(shot){
      // Keep one complete frame even at low refresh rates.
      if(shot.fresh)hero.muzzle.getWorldPosition(shot.m)
      shot.t-=shot.fresh?Math.min(.033,dt):dt
      shot.fresh=false
      if(shot.t<=0)shot=null
    }
    impact.trace(shot,camera)
    ground(run,shot,camera)
    for(const [e,a] of enemies){
      if(!run.enemies.includes(e)){a.root.visible=false;pool.push(a);enemies.delete(e)}
    }
    for(const e of run.enemies){
      let a=enemies.get(e)
      if(!a){
        const reuse=pool.findIndex(obj=>obj.kind===e.kind)
        if(reuse>=0)a=pool.splice(reuse,1)[0]
        else{a=creature(scene,e.kind);a.kind=e.kind}
        enemies.set(e,a)
        a.root.visible=true
      }
      poseCreature(a,e,p,dt,run.time)
      illuminate(a.skin,e,p,first,shot)
    }
    shade(hero,enemies,camera.position,camera.userData.dash)
    if(dt>0)for(let i=effects.length-1;i>=0;i--){
      const f=effects[i]
      if((f.t-=dt)<=0){effects.splice(i,1);continue}
      if(f.kind==='spark'){
        f.x+=f.vx*dt;f.y+=f.vy*dt;f.z+=f.vz*dt;f.vy-=19*dt
      }
    }
  }
  function paint(dt){
    const melee=meleeCue(run)
    pose(dt,melee?.foe)
    markBites(run.enemies,p)
    renderer.render(scene,camera)
    const danger=run.spores&&inLane(p.x,run.spores)||!!melee
    const area=run.strikes[0]
    const incoming=wisps(run)
    const trapped=area&&inStrike(p,area)
    const volley=level===3&&volleyRisk(run,trapped||danger||incoming?.urgent)
    const gate=gateCue(run)
    const missed=gate&&!gate.inside&&!gate.onTrack
    const avoid=!!(danger||incoming?.urgent||volley?.threat&&!volley.stop)
    const dashThreat=avoid||!!trapped||!!missed
    const pulseThreat=avoid||!!(level===1&&trapped||missed&&gate.pulse)
    if(touch){
      const tips=$('touch').classList
      cooldowns(dash,pulse,p)
      tips.toggle('teach',!level&&run.time<6&&!run.wait)
      tips.toggle('dashReady',dashThreat&&p.dash<=0)
      tips.toggle('pulseReady',pulseThreat&&p.pulse<=0)
    }
    drawHUD({ctx,run,width,height,touch,project,aimX,aimY,target,hurt,hint:!gate&&run.time<until?hint:'',effects,auto,danger,melee,area,trapped,incoming,pulseThreat,dashThreat,volley,gate})
  }
  function loop(now){
    if(!running)return
    try{
      const elapsed=Math.min(.067,(now-last)/1000)
      last=now
      if(innerWidth!==width||innerHeight!==height){
        const turned=touch&&(width>height)!==(innerWidth>innerHeight)
        const engaged=stick.owner!==null||thumb.active()||firing!==null
        if(turned){hasMouse=false;auto=true}
        layout()
        if(turned&&engaged){
          // Reframe the frozen scene before showing the pause panel. A
          // captured pointer now lies over a different part of the screen.
          follow();acquire();paint(0);halt('rotate');return
        }
      }
      const input={
        x:Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'))+stick.x,
        z:Number(keys.has('KeyS')||keys.has('ArrowDown'))-Number(keys.has('KeyW')||keys.has('ArrowUp'))+stick.z,
        dash:pressed.has('Space'),pulse:pressed.has('KeyE'),reload:pressed.has('KeyR')
      }
      const trigger=keys.has('KeyF')||thumb.active()||pressed.has('KeyF')
      auto=trigger||!hasMouse
      // A quick click and a move can arrive before one animation frame.
      // Only the initial shot uses the press. Held fire and the next HUD
      // frame continue to track the live cursor.
      const click=pressed.has('Mouse')
      if(click&&!auto)acquire(pressX,pressY)
      else acquire()
      input.shoot=firing!==null||click||trigger&&!!target
      const dt=frameStep(run,input,elapsed)
      kick=Math.max(0,kick-dt*1.84);hurt-=dt
      run.tick(dt,input,target)
      pressed.clear()
      follow(dt);acquire();paint(dt)
      if(run.outcome){
        finished=true;stop();done(run);return
      }
      frame=requestAnimationFrame(loop)
    }catch(e){stop();failed(e)}
  }
  const events=new AbortController()
  function on(el,key,fn){el.addEventListener(key,fn,{signal:events.signal})}
  // Gameplay uses pointer events. A compatibility tap released after victory
  // must not click a newly revealed menu item under the player's thumb.
  for(const el of [canvas,$('touch')]){
    el.addEventListener('touchstart',e=>{if(running&&e.cancelable)e.preventDefault()},
      {signal:events.signal,passive:false})
  }
  on(document,'keydown',e=>{
    if(!running||e.ctrlKey||e.altKey||e.metaKey||e.repeat&&!keys.has(e.code))return
    if(['KeyW','KeyA','KeyS','KeyD','KeyE','KeyR','KeyF','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code)){
      e.preventDefault()
      keys.add(e.code)
      if(!e.repeat) pressed.add(e.code)
    }
  })
  on(document,'keyup',e=>keys.delete(e.code))
  function aim(e){if(running){mx=e.clientX;my=e.clientY;hasMouse=true}}
  on(canvas,'pointermove',e=>{if(firing===e.pointerId||firing===null&&e.pointerType!=='touch')aim(e)})
  on(canvas,'pointerdown',e=>{
    if(!running||e.button!==0||firing!==null)return
    canvas.setPointerCapture(e.pointerId)
    aim(e);firing=e.pointerId
    if(!pressed.has('Mouse')){pressX=mx;pressY=my;pressed.add('Mouse')}
  })
  on(canvas,'contextmenu',e=>e.preventDefault())
  const pad=$('stick')
  function movePad(e){
    const rect=pad.getBoundingClientRect(),r=rect.width/2
    const x=e.clientX-rect.left-r,y=e.clientY-rect.top-r,l=Math.max(Math.hypot(x,y),r*.55)
    stick.x=x/l;stick.z=y/l
    pad.firstElementChild.style.transform='translate('+stick.x*r*.54+'px,'+stick.z*r*.54+'px)'
  }
  function releasePad(){stick.owner=null;stick.x=stick.z=0;pad.firstElementChild.style.transform=''}
  on(pad,'pointerdown',e=>{
    if(!running||stick.owner!==null)return
    pad.setPointerCapture(e.pointerId);stick.owner=e.pointerId;movePad(e)
  })
  on(pad,'pointermove',e=>{if(stick.owner===e.pointerId)movePad(e)})
  on(fire,'pointerdown',e=>{if(running)thumb.start(e.pointerId)})
  on(fire,'pointermove',e=>{
    if(thumb.active())thumb.slide(e.pointerId,document.elementFromPoint(e.clientX,e.clientY))
  })
  for(const name of ['pointerup','pointercancel','lostpointercapture']){
    on(canvas,name,e=>{if(firing===e.pointerId)firing=null})
    on(pad,name,e=>{if(stick.owner===e.pointerId)releasePad()})
    on(fire,name,e=>thumb.release(e.pointerId))
  }
  on(dash,'pointerdown',()=>{if(running)pressed.add('Space')})
  on(pulse,'pointerdown',()=>{if(running)pressed.add('KeyE')})
  function stop(){
    cancelAnimationFrame(frame)
    running=false
    keys.clear();pressed.clear();releasePad()
    firing=null;thumb.release()
  }
  function destroy(){
    stop()
    events.abort()
    scene.traverse(o=>{if(o.shadow)o.shadow.dispose()})
    dispose(scene)
    scene.clear()
    renderer.renderLists.dispose()
    ctx.clearRect(0,0,width,height)
  }
  function start(){
    if(finished||running)return
    layout();follow();acquire();paint(0)
    running=true;last=performance.now();frame=requestAnimationFrame(loop)
  }
  function status(){
    return [(run.wave+1)+' / '+run.mission.waves.length,run.kills+' / '+run.total,p.hp,p.ammo]
  }
  return {start,stop,destroy,status}
}
