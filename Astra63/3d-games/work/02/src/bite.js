import * as T from 'three'
import {canvas} from './geometry.js'
import {biteTime,inBite} from './combat.js'

// Single shared decal. The scene depth buffer keeps it underneath the fighters.
function paint(c,w,h){
  const fill=c.createLinearGradient(0,0,w,0)
  for(const [x,ink] of [[0,'#ff443dcc'],[.13,'#ff1b4875'],[.5,'#ff0a3659'],[.87,'#ff1b4875'],[1,'#ff443dcc']])fill.addColorStop(x,ink)
  c.fillStyle=fill;c.fillRect(0,0,w,h)
  c.strokeStyle='#ffb66e';c.lineWidth=4
  c.strokeRect(2,2,w-4,h-4)
  c.strokeStyle='#ff4540';c.lineWidth=3
  c.strokeRect(6,6,w-12,h-12)
  for(const side of [1,-1]){
    c.save()
    if(side===-1){c.translate(w,0);c.scale(-1,1)}
    for(let y=15;y<h;y+=29){
      c.beginPath();c.moveTo(9,y);c.lineTo(21,y+12)
      c.strokeStyle='#ffcc95';c.lineWidth=6;c.stroke()
    }
    for(let y=58;y<h-38;y+=66){
      c.beginPath();c.moveTo(44,y);c.lineTo(w/2+1,y+28)
      c.strokeStyle='#ff7152';c.lineWidth=15;c.stroke()
      c.strokeStyle='#ffe6b9';c.lineWidth=4;c.stroke()
    }
    c.restore()
  }
}
export function biteMarkers(scene){
  const pool=[]
  const plane=new T.PlaneGeometry(),map=canvas(192,288,paint)
  return (enemies,p)=>{
    let count=0
    for(const e of enemies){
      const b=e.bite
      if(!b)continue
      if(!pool[count]){
        const decal=new T.Mesh(plane,new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}))
        decal.rotation.x=-Math.PI/2
        decal.renderOrder=1
        scene.add(decal)
        pool.push(decal)
      }
      const m=pool[count++]
      m.visible=true
      m.position.set(b.x,.066,b.z+b.length/2)
      m.scale.set(2*b.half,b.length,1)
      m.material.opacity=inBite(p,b)?1-.32*e.warn/biteTime:.36
    }
    for(let j=count;j<pool.length;j++)pool[j].visible=false
  }
}
