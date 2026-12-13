import * as THREE from 'three'
import { roadX, roadYaw } from './core.js'
import { car, poles, poleOffset } from './props.js'

const clamp=THREE.MathUtils.clamp
const damp=THREE.MathUtils.damp

function streetPoint(s,offset){
  return new THREE.Vector2(roadX(s)+offset*Math.cos(roadYaw(s)),-s-offset*Math.sin(roadYaw(s)))
}
const posts=poles.map(p=>streetPoint(p.s,p.side*poleOffset))
const center=streetPoint(car.s,car.offset)
const carAngle=roadYaw(car.s)+.065
const origin=new THREE.Vector2()

function collide(pos) {
  pos.y=clamp(pos.y,-46.5,12)
  const s=-pos.y
  const width=1.655/Math.cos(roadYaw(s))
  const right=s>11.5&&s<13.3 ? 1.46 : width
  pos.x=clamp(pos.x,roadX(s)-width,roadX(s)+right)
  for(const pole of posts){
    if(pos.distanceToSquared(pole)<.46**2) pos.sub(pole).setLength(.46).add(pole)
  }
  const local=pos.clone().sub(center).rotateAround(origin,carAngle)
  const x=car.width*.5+.33, z=car.length*.5+.32
  if(Math.abs(local.x)<x && Math.abs(local.y)<z) {
    if(x-Math.abs(local.x)<z-Math.abs(local.y)) local.x=local.x>0?x:-x
    else local.y=local.y>0?z:-z
    pos.copy(local.rotateAround(origin,-carAngle).add(center))
  }
}

export function walker(canvas,camera) {
  const keys=new Set(), pos=new THREE.Vector2(), velocity=pos.clone(), input=pos.clone(), stick=pos.clone()
  const pointers=new Map()
  const hint=document.querySelector('#help')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  let yaw, pitch, targetY, targetP, stride=0, moving=0, bob=!reduced, blink, roll=0
  function reset() {
    pos.set(-.28,4.88)
    velocity.set(0,0)
    yaw=targetY=-.025
    pitch=targetP=.01
    stride=moving=roll=0
  }
  reset()
  function hide(){hint.classList.add('hidden')}
  function show() {
    clearTimeout(blink)
    hint.classList.remove('hidden')
    blink=setTimeout(hide,6200)
  }
  function look(x,y) {
    targetY-=x*.00255
    targetP=clamp(targetP-y*.0024,-1.43,1.43)
  }
  canvas.addEventListener('pointerdown',e=>{
    hide()
    if(document.pointerLockElement) return
    canvas.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,move:e.pointerType==='touch'&&e.clientX<innerWidth*.42})
  })
  canvas.addEventListener('pointermove',e=>{
    if(document.pointerLockElement===canvas){look(e.movementX,e.movementY);return}
    const p=pointers.get(e.pointerId)
    if(!p)return
    if(p.move) stick.set(e.clientX-p.x,e.clientY-p.y).multiplyScalar(.014).clampLength(0,1)
    else {
      look(e.clientX-p.x,e.clientY-p.y)
      p.x=e.clientX; p.y=e.clientY
    }
  })
  function end(e) {
    if(pointers.get(e.pointerId)?.move) stick.set(0,0)
    pointers.delete(e.pointerId)
  }
  for(const ev of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(ev,end)
  canvas.addEventListener('dblclick',()=>canvas.requestPointerLock?.()?.catch(()=>show()))
  document.addEventListener('contextmenu',e=>e.preventDefault())
  window.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return
    if(e.code.startsWith('Arrow'))e.preventDefault()
    if(e.repeat)return
    keys.add(e.code)
    if(e.code==='KeyH') {
      if(hint.classList.contains('hidden'))show()
      else hide()
      return
    }
    hide()
    if(e.code==='KeyR')reset()
    if(e.code==='KeyB')bob=!bob
    if(e.code==='KeyF') {
      if(document.fullscreenElement)document.exitFullscreen()
      else document.documentElement.requestFullscreen?.()?.catch(()=>{})
    }
  })
  window.addEventListener('keyup',e=>keys.delete(e.code))
  window.addEventListener('blur',()=>{keys.clear(); pointers.clear(); stick.set(0,0);velocity.set(0,0)})
  const key=k=>keys.has(k)?1:0
  function tick(dt,t) {
    targetY+=dt*(key('ArrowLeft')-key('ArrowRight'))*1.28
    targetP=clamp(targetP+dt*(key('ArrowUp')-key('ArrowDown'))*.96,-1.43,1.43)
    yaw=damp(yaw,targetY,24,dt)
    pitch=damp(pitch,targetP,24,dt)
    input.set(key('KeyD')-key('KeyA'),key('KeyS')-key('KeyW')).add(stick)
    input.clampLength(0,1).rotateAround(origin,-yaw)
    input.multiplyScalar(keys.has('ShiftLeft')||keys.has('ShiftRight') ? 3.26 : 1.57)
    velocity.lerp(input,1-Math.exp(-dt*11.2))
    const x=pos.x,z=pos.y
    pos.addScaledVector(velocity,dt)
    collide(pos)
    const step=Math.hypot(pos.x-x,pos.y-z)
    stride+=step*4.31
    moving=damp(moving,Math.min(1.34,step/Math.max(dt,.001)/1.57),9,dt)
    const amount=bob?moving:0
    const breathe=bob?.0024*Math.sin(t*1.64):0
    const sway=amount*Math.sin(stride)*.025
    camera.position.set(pos.x+Math.cos(yaw)*sway,1.58+breathe+amount*(Math.sin(stride*2)*.022+Math.cos(stride)*.005),pos.y-Math.sin(yaw)*sway)
    roll=damp(roll,clamp((targetY-yaw)*.13,-.022,.022),8,dt)
    camera.rotation.set(pitch+amount*Math.cos(stride*2+.12)*.0035+breathe*.29,
      yaw+.003*Math.sin(stride+.18)*amount,amount*Math.sin(stride)*.0065+(bob?roll:0),'YXZ')
    camera.updateMatrixWorld()
  }
  return {tick,show}
}
