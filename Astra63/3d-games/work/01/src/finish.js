import * as T from 'three'
import {finish,lacquer} from './reflections'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'

// Batch stationary car parts per material, keeping wheels and chassis independent.
export function batch(group){
  const sets=new Map()
  for(const obj of [...group.children]){
    if(!obj.isMesh||obj.material.transparent||obj.userData.keep)continue
    obj.updateMatrix()
    if(!sets.has(obj.material))sets.set(obj.material,[])
    const g=obj.geometry.index?obj.geometry.toNonIndexed():obj.geometry
    if(obj.geometry.index)obj.geometry.dispose()
    if(!obj.material.map)g.deleteAttribute('uv')
    sets.get(obj.material).push(g.applyMatrix4(obj.matrix))
    group.remove(obj)
  }
  for(const [m,parts] of sets){
    group.add(new T.Mesh(mergeGeometries(parts),m))
    parts.forEach(g=>g.dispose())
  }
}
export function paint(w,h,draw){
  const canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=h
  draw(canvas.getContext('2d'),w,h)
  const texture=new T.CanvasTexture(canvas)
  texture.colorSpace=T.SRGBColorSpace
  texture.anisotropy=4
  return texture
}
export function sticker(w,h,draw,lit=false){
  const map=paint(w,h,draw)
  const Type=lit?T.MeshLambertMaterial:T.MeshBasicMaterial
  return new Type({map,side:T.DoubleSide,alphaTest:.18})
}
export function glowTexture(){
  return paint(128,128,g=>{
    let a=g.createRadialGradient(64,64,1,64,64,64)
    for(const [r,c] of [[0,1],[.15,.71],[.32,.35],[.6,.1],[1,0]])a.addColorStop(r,'rgba(255,255,255,'+c+')')
    g.fillStyle=a;g.fillRect(0,0,128,128)
  })
}
export function livery(){
  const door=lacquer(0xffffff,paint(768,512,()=>{}))
  const plate=sticker(512,136,(g,w,h)=>{
    g.fillStyle='#100d1a';g.fillRect(0,0,w,h)
    g.fillStyle='#fff3d8'
    g.textAlign='center';g.font='italic 1000 105px Arial';g.fillText('ORBIT',258,108)
    g.fillStyle='#daff32';g.fillRect(18,28,14,79);g.fillRect(476,28,14,79)
  })
  const vent=sticker(512,96,(g,w,h)=>{
    g.fillStyle='#120e1c';g.fillRect(0,0,w,h)
    g.strokeStyle='#4a4359';g.lineWidth=3
    for(let i=0;i<18;i++)for(let j=0;j<6;j++){
      g.beginPath()
      for(let k=0;k<6;k++){
        const a=k*Math.PI/3
        g.lineTo(i*30+(j%2)*15+10*Math.sin(a),j*18+10*Math.cos(a))
      }
      g.closePath();g.stroke()
    }
  })
  const rubber=finish(0xffffff,.84,0,0,paint(512,512,g=>{
    g.translate(256,256)
    g.fillStyle='#191721';g.beginPath();g.arc(0,0,251,0,Math.PI*2);g.fill()
    for(const [r,c,b] of [[232,'#100e16',4],[224,'#423c49',2],[180,'#10101b',11],[173,'#393442',3],[163,'#d79c47',3]]){
      g.strokeStyle=c;g.lineWidth=b;g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.stroke()
    }
    g.textAlign='center';g.fillStyle='#e3c990';g.font='italic 900 30px Arial'
    for(let f=0;f<2;f++){
      g.rotate(-.38)
      for(const letter of 'RALLY'){
        g.fillText(letter,0,-191);g.rotate(.12)
      }
      g.rotate(Math.PI-.22)
    }
  }))
  return {door,plate,vent,rubber}
}

