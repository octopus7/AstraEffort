import * as T from 'three'
import {group,canvas,Parts} from './geometry.js'
import {volleyTime} from './combat.js'

// The two curtains share a texture but stop at the same boundaries used by Run.
export function energyWall(scene){
  const root=group(scene)
  const mesh=(parent,map)=>{
    const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({
      map,transparent:true,depthWrite:false,fog:false,side:T.DoubleSide
    }))
    m.renderOrder=1
    parent.add(m);return m
  }
  const path=mesh(root,canvas(256,512,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,w,0)
    for(const [t,col] of [[0,'#c1ffef'],[.022,'#1bffad'],[.11,'#0cf4955e'],[.5,'#38ff9348'],[.89,'#0cf4955e'],[.978,'#1bffad'],[1,'#c1ffef']])g.addColorStop(t,col)
    c.fillStyle=g;c.fillRect(0,0,w,h)
    for(let j=0;j<4;j++){
      const y=93+j*128
      for(const k of [-1,1]){
        c.fillStyle='#003b46a0';c.fillRect(125+k*103,y-69,6,92)
        c.fillStyle='#abffeb';c.fillRect(127+k*103,y-69,2,65)
      }
      c.beginPath();c.moveTo(70,y);c.lineTo(128,y-39);c.lineTo(186,y)
      c.lineTo(186,y+17);c.lineTo(128,y-12);c.lineTo(70,y+17);c.closePath()
      c.fillStyle='#acffe3';c.fill()
      c.lineWidth=4;c.strokeStyle='#055553';c.stroke()
    }
  }))
  path.rotation.x=-Math.PI/2
  const signs=path.material.map
  signs.wrapT=T.RepeatWrapping
  const shield=canvas(768,128,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h)
    for(const [t,col] of [[0,'#ffe4bf'],[.035,'#ff0935'],[.36,'#ec123663'],[.68,'#ef002c8a'],[.96,'#ff003f'],[1,'#ffebba']])g.addColorStop(t,col)
    c.fillStyle=g;c.fillRect(0,0,w,h)
    c.strokeStyle='#ff7494ac';c.lineWidth=1.6
    for(let i=-1;i<19;i++)for(let j=-1;j<4;j++){
      const x=i*48+(j%2)*24,y=j*42
      c.beginPath()
      for(let n=0;n<7;n++){
        const a=n*Math.PI/3
        c.lineTo(x+27.7*Math.sin(a),y+27.7*Math.cos(a))
      }
      c.stroke()
      if((i+2*j)%5===0){c.fillStyle='#ff345539';c.fill()}
    }
    for(const y of [2,124]){
      c.fillStyle='#ffdac3';c.fillRect(0,y,w,2)
      c.fillStyle='#ff4364';c.fillRect(0,y===2?12:115,w,1.6)
    }
  })
  const curtains=[-1,1].map(k=>{
    const side=group(root),wall=mesh(side,shield)
    const p=new Parts(side)
    p.box(0x172341,k*.136,.5,0,.29,1,.18)
    p.box('+#8bfff0',k*.025,.5,.094,.063,1,.048)
    p.box('+#ff1341',k*.235,.5,.091,.115,1,.04)
    for(const y of [.07,.93]){
      p.plate(0x243955,k*.17,y,.084,.43,.157,.22)
      p.box('+#4dffc4',k*.15,y,.201,.26,.062,.026)
    }
    for(let j=0;j<2;j++)for(const s of [-1,1]){
      p.link('box','+#730e3a',[k*(.49+j*.52),.52,.09],[k*(.83+j*.52),.52+.167*s,.09],.16,.055)
      p.link('box','+#fff1be',[k*(.49+j*.52),.52,.15],[k*(.83+j*.52),.52+.167*s,.15],.083,.065)
    }
    p.finish(false)
    return {k,side,wall}
  })
  return run=>{
    const b=run.sweep
    root.visible=!!b
    if(!b)return
    const t=b.speed?1:1-run.enemies.find(e=>e.kind==='x').warn/volleyTime
    const end=run.player.z+1.96
    signs.repeat.y=(end-b.z)/9.7
    signs.offset.y=run.time*.28
    path.position.set(b.x,.052,(b.z+end)*.5)
    path.scale.set(b.half*2,end-b.z,1)
    for(const {k,side,wall} of curtains){
      const edge=b.x+k*b.half,width=11.3-k*edge
      side.position.set(edge,.044,b.z)
      side.scale.y=.5+1.36*t
      wall.position.set(k*width*.5,.5,0)
      wall.scale.x=width
      wall.material.opacity=.64+.22*t+.09*Math.cos(run.time*25)
    }
  }
}
