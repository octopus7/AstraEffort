import * as T from 'three'
import { forward, sole } from './motion.js'
import { terrain } from './terrain.js'

export class FootReport {
  constructor() {
    this.slip=0
    this.sink=0
    this.previous=new Map()
    this.samples=0
  }
  sample(w) {
    for (const f of w.feet) {
      if (f.air) this.previous.delete(f.side)
      else {
        const pivot=f.pitch>0?sole[0][0]:sole[sole.length-1][0]
        const hit=new T.Vector3(0,0,-pivot).applyQuaternion(f.rotation).add(f.origin)
        const prev=this.previous.get(f.side)
        if (prev?.pivot===pivot) {
          this.slip=Math.max(this.slip,Math.hypot(hit.x-prev.hit.x,hit.z-prev.hit.z))
          this.samples++
        } else {
          this.previous.set(f.side,{hit,pivot})
        }
      }
      for(const [d,width] of sole) for(const x of [-width,width]) {
        const p=new T.Vector3(x,0,-d).applyQuaternion(f.rotation).add(f.origin)
        this.sink=Math.max(this.sink,terrain(p.x,p.z)-p.y)
      }
    }
  }
}

// A live orthographic map of the same street and the actual building lots.
export function drawMap(canvas,w,cameraYaw,obstacles) {
  const g=canvas.getContext('2d')
  g.clearRect(0,0,340,340)
  g.save()
  g.translate(170,170)
  function ring(r,c){
    g.fillStyle=c;g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.fill()
  }
  ring(166,'rgba(17,25,27,.81)');ring(157,'#e6e2d0');ring(155,'#526459')
  g.save()
  g.clip();g.rotate(-cameraYaw)
  g.scale(3.15,3.15)
  g.translate(-w.p.x,-w.p.z)
  function rect(c,x,y,width,height){g.fillStyle=c;g.fillRect(x,y,width,height)}
  rect('#526459',-140,-140,280,280)
  for(let i=-5;i<6;i++)for (const s of [-1,1]){
    const z=22*i
    rect('#636e5c',s*22-14,z-10.65,28,21.3)
    rect('#97a088',s*22-6,z-8.5,12,17)
    rect('#7f8c76',s*13-3,z+s*5.1-2.8,6,5.6)
    rect('#b6b8a5',s*7.6-.63,z-11,1.26,22)
  }
  for(const o of obstacles){
    if(!o.r||Math.abs(o.x)>25||o.r<.16)continue
    g.fillStyle='#3e5348';g.beginPath();g.arc(o.x,o.z,1.75,0,2*Math.PI);g.fill()
  }
  for(const [c,size] of [['#364239',5.5],['#eee7cf',4.9]]) {
    for(const x of [-44,0,44]) rect(c,x-size,-180,size*2,360)
    for(const z of [-60,60]) rect(c,-180,z-size,360,size*2)
  }
  rect('#c4bfae',-.18,-180,.36,360)
  g.restore()
  g.save()
  g.rotate(w.yaw-cameraYaw)
  g.beginPath()
  g.moveTo(0,-26);g.lineTo(17,17);g.lineTo(0,9);g.lineTo(-17,17);g.closePath()
  g.lineWidth=6;g.strokeStyle='#2d302c';g.lineJoin='round';g.stroke()
  g.fillStyle='#ffb34b';g.fill()
  g.restore()
  g.translate(-136*Math.sin(cameraYaw),-136*Math.cos(cameraYaw))
  ring(22,'#1f2728')
  g.fillStyle='#fff';g.font='bold 24px Arial';g.textAlign='center';g.fillText('N',0,8)
  g.restore()
}

export function overlay(scene) {
  const g=new T.Group()
  scene.add(g)
  const path=new T.BufferGeometry(),buffer=new T.BufferAttribute(new Float32Array(150),3)
  path.setAttribute('position',buffer)
  const line=new T.LineSegments(path,new T.LineBasicMaterial({color:0xffdd79,depthTest:false,depthWrite:false,transparent:true}))
  line.renderOrder=10;line.frustumCulled=false
  g.add(line)
  const ball=new T.SphereGeometry(.027,10,8)
  const dots=[]
  for(let i=0;i<13;i++) {
    const m=new T.Mesh(ball,new T.MeshBasicMaterial({color:i<=6?0xffb552:0x75f5f7,depthTest:false,depthWrite:false,transparent:true}))
    m.renderOrder=11;dots.push(m);g.add(m)
  }
  return (w,on)=>{
    g.visible=on
    if(!on)return
    let idx=0
    const add=(a,b)=>{for (const p of [a,b])buffer.setXYZ(idx++,p.x,p.y,p.z)}
    dots[0].position.copy(w.pelvis)
    add(w.pelvis,new T.Vector3(w.pelvis.x,w.baseY,w.pelvis.z))
    w.feet.forEach((f,i)=>{
      const points=[f.hip,f.knee,f.ankle,f.contact]
      points.forEach((p,j)=>{
        add(j?points[j-1]:w.pelvis,p)
        dots[1+6*i+j].position.copy(p)
      })
      const target=f.air?.to??w.landing(f,w.stepIn+w.interval*.8).p
      dots[5+6*i].position.copy(target)
      dots[6+6*i].position.copy(f.p)
      add(target,target.clone().addScaledVector(forward(f.air?.a??f.a),.18))
    })
    path.setDrawRange(0,idx);buffer.needsUpdate=true
  }
}
