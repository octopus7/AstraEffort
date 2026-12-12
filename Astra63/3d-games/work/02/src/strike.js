import * as T from 'three'
import {group,Parts,canvas} from './geometry.js'
import {warningSkin,barbSkin} from './warning.js'
import {rootTime,clamp} from './combat.js'

// One world-space marker per arena. Its outer edge is the damage radius.
// Draw after the floor and test depth against the marine and every creature.
function paint(c){
  c.translate(192,192)
  const g=c.createRadialGradient(0,0,0,0,0,192)
  for(const [k,ink] of [[0,'#ff842796'],[.31,'#eb12375e'],[.7,'#ed003552'],
    [.84,'#ff144584'],[.95,'#fa132ebf'],[1,'#ff4b37fa']])g.addColorStop(k,ink)
  c.fillStyle=g;c.beginPath();c.arc(0,0,192,0,Math.PI*2);c.fill()
  function rim(r,w,col){
    c.beginPath();c.arc(0,0,r,0,Math.PI*2)
    c.lineWidth=w;c.strokeStyle=col;c.stroke()
  }
  rim(187,7,'#6b061f');rim(189,4,'#fff2aa');rim(161,2,'#ff4d48')
  rim(28,4,'#ffb45a');rim(13,8,'#ffc481')
  for(let j=0;j<48;j++){
    c.rotate(Math.PI/24)
    c.fillStyle=j%3?'#ff9786':'#ffda81'
    c.fillRect(-2,181,4,j%3?-7:-15)
    if(j%4)continue
    c.beginPath();c.moveTo(-17,126);c.lineTo(0,147);c.lineTo(17,126)
    c.lineWidth=11;c.strokeStyle='#771535';c.stroke()
    c.lineWidth=6;c.strokeStyle='#ffdf85';c.stroke()
    c.fillStyle='#ff615081';c.fillRect(-1,36,2,82)
  }
}
function jaws(parent){
  const root=group(parent),p=new Parts(root)
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8,x=Math.sin(a),z=Math.cos(a)
    const at=(r,y)=>[r*x,y,r*z]
    const h=i%2?.45:.76
    p.rock(0x59143b,...at(.865,-.025),.43,.27,.39)
    p.link('spire',0xc02451,at(.87,0),at(.83,h*.56),.33)
    p.fang('+#ff5b46',at(.873,.01),at(.72,h*.86),.24)
    p.fang('+#ffe392',at(.8,h*.54),at(.59,h),.114)
  }
  p.finish(false)
  return root
}
export function strikes(scene,index){
  const root=group(scene)
  if(index===3)barbSkin(scene,root,false)
  function layer(geometry,props,y,order){
    const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({transparent:true,depthWrite:false,fog:false,...props}))
    mesh.position.y=y;mesh.renderOrder=order
    root.add(mesh)
    return mesh
  }
  const seal=layer(new T.PlaneGeometry(2,2).rotateX(-Math.PI/2),{map:index===3?warningSkin(false):canvas(384,384,paint)},.066,2)
  const sweep=layer(new T.RingGeometry(.963,1,72).rotateX(-Math.PI/2),{color:0xffdf79},.08,3)
  const teeth=index===3&&jaws(root)
  const glow=canvas(256,96,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h)
    for(const [a,col] of [[0,'#ff234100'],[.53,'#ff321f23'],[.94,'#ff593894'],[1,'#fffdee']])g.addColorStop(a,col)
    c.fillStyle=g;c.fillRect(0,0,w,h)
    for(let i=0;i<32;i++){
      const y=23+(17*i)%58
      c.fillStyle='#ffae7655';c.fillRect(8*i,y,2,h-y)
    }
  })
  const flare=layer(new T.CylinderGeometry(.91,1,1,64,1,true),{
    map:glow,blending:T.AdditiveBlending,side:T.DoubleSide
  },0,4)
  flare.material.forceSinglePass=true
  let last,start
  root.visible=false
  return {
    impact(s,t){last=s;start=t},
    update(run){
      const active=run.strikes[0],s=active||last
      const age=active?0:run.time-start
      root.visible=!!s&&age<.58
      if(!root.visible)return
      root.position.set(s.x,0,s.z);root.scale.setScalar(s.radius)
      const t=active?clamp(1-s.t/rootTime,0,1):1
      const fade=1-age/.58,wave=Math.sin(run.time*15)
      seal.rotation.y=t*.39
      seal.material.opacity=active?.82+.16*t+.08*wave:fade*fade
      if(index===3&&active)seal.material.opacity=.95+.05*wave
      sweep.scale.setScalar(active?1-.96*t:Math.min(1,.13+age*3.3))
      sweep.material.opacity=active?1:fade
      const height=active?.095+.19*t*t:fade*fade*(index===4?2.45:.85)
      flare.scale.y=height;flare.position.y=.021+height*.5
      flare.material.opacity=active?.34+.32*t:fade
      if(teeth){
        teeth.rotation.y=t*.39
        teeth.scale.y=active?.035+.183*t*t:Math.max(.001,Math.min(.24+age*7,1,fade*1.85))
        teeth.position.y=active?-.063*(1-t):-.13*(1-fade)
      }
    }
  }
}
