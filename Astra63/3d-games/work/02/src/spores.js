import * as T from 'three'
import {Parts,group,canvas,gradientTexture} from './geometry.js'
import {sporeTime} from './combat.js'

function stripe(c,w,h){
  const g=c.createLinearGradient(0,0,w,0)
  for(const [i,color] of [[0,'#ff293ee6'],[.16,'#ff153076'],[.5,'#e000393e'],[.84,'#ff153076'],[1,'#ff293ee6']])g.addColorStop(i,color)
  c.fillStyle=g;c.fillRect(0,0,w,h)
  for(const k of [1,-1]){
    c.save()
    if(k<0){c.translate(w,0);c.scale(-1,1)}
    c.fillStyle='#ffc179';c.fillRect(0,0,4,h)
    for(let j=0;j<16;j++){
      const y=j*h/16
      c.beginPath();c.moveTo(10,y+5);c.lineTo(26,y+23);c.lineTo(26,y+40);c.lineTo(10,y+22)
      c.fill()
    }
    for(let i=0;i<4;i++){
      const y=88+i*192
      for(const d of [0,21]){
        c.beginPath();c.moveTo(78+d,y-21);c.lineTo(56+d,y);c.lineTo(78+d,y+21)
        c.lineWidth=10;c.strokeStyle='#f84225';c.stroke()
        c.lineWidth=6;c.strokeStyle='#ffe8a0';c.stroke()
      }
    }
    c.restore()
  }
}
function seed(scene){
  const body=group(scene),p=new Parts(body)
  p.rock(0x511241,0,0,0,1.47,1.64,1.47)
  p.ball('+#ff5225',0,0,0,1.37,1.72,1.37)
  for(let i=0;i<7;i++){
    const a=i*Math.PI*2/7,pt=(r,y)=>[Math.sin(a)*r,y,Math.cos(a)*r]
    p.put('stone',i%2?0x9d3296:0x721677,...pt(.6,.01),.47,1.45,.47,.23,a)
    p.fang(0x581141,pt(.58,.19),pt(1.06,.88),.38)
    p.fang(0xffac73,pt(.88,.61),pt(1.1,.94),.16)
    p.ball('+#ffd682',...pt(.85,-.12),.14,.24,.14)
    p.fang(0x47204b,pt(.29,-.46),pt(.48,-1.01),.34)
  }
  p.finish()
  return body
}
export function sporeRain(scene){
  const root=group(scene)
  const ground=new T.Mesh(new T.PlaneGeometry(1,32),new T.MeshBasicMaterial({
    map:canvas(256,768,stripe),transparent:true,depthWrite:false
  }))
  ground.rotation.x=-Math.PI/2
  ground.position.set(0,.083,-9)
  ground.renderOrder=2;root.add(ground)
  const halo=new T.SpriteMaterial({map:gradientTexture([[0,'#ff9a37ff'],[.36,'#fa331eb0'],[1,'#fa248400']]),transparent:true,depthWrite:false,blending:T.AdditiveBlending})
  const pods=[]
  for(let i=0;i<3;i++){
    const anchor=group(root),core=i?pods[0].core.clone():seed(anchor)
    if(i)anchor.add(core)
    const glow=new T.Sprite(halo)
    glow.position.y=.12;glow.scale.set(3.6,3.6,1);anchor.add(glow)
    const p=new Parts(anchor)
    p.fang('+#ff4835',[0,.5,-.26],[0,3.55,-2.15],.64)
    p.fang('+#ffca5b',[0,.55,-.12],[0,2.83,-1.41],.51)
    p.fang('+#fff7c9',[0,.5,0],[0,2.17,-.86],.29)
    p.finish(false)
    const mark=group(root),m=new Parts(mark)
    m.put('rim','+#ffac46',0,0,0,2.75,2.75,.5,Math.PI/2)
    m.put('band','+#ff4141',0,0,0,2.42,2.42,.35,Math.PI/2)
    m.finish(false)
    pods.push({anchor,core,mark})
  }
  return run=>{
    const s=run.spores
    root.visible=!!s
    if(!s)return
    const u=s.t/sporeTime
    root.position.x=s.x
    ground.scale.x=s.half*2
    ground.material.opacity=.8+.17*Math.cos(run.time*16)
    for(const [i,{anchor,core,mark}] of pods.entries()){
      const side=i%2?1:-1
      const z=s.z-i*4.4,x=side*.53
      mark.position.set(x,.12,z)
      anchor.position.set(x+side*2.4*u,.96+(7.5+i*1.3)*u*(1.55-.55*u),z-7*u)
      core.rotation.set(u*.37,side*run.time*4,side*u*.41)
    }
  }
}
