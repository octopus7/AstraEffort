import {CanvasTexture,RepeatWrapping} from 'three'
import {rng} from './geometry.js'

// A small linear mask shared by every frond. R is the recess, G the
// light-catching lip and B the glossy cap of each bead of rain.
export function frond(){
  const r=rng(8759),c=document.createElement('canvas')
  c.width=384;c.height=192
  const ctx=c.getContext('2d')
  ctx.fillStyle='#000';ctx.fillRect(0,0,384,192)
  ctx.lineCap=ctx.lineJoin='round'
  function rib(w){
    ctx.lineWidth=w*2.4;ctx.strokeStyle='#bc0000';ctx.stroke()
    ctx.lineWidth=w;ctx.strokeStyle='#00fa00';ctx.stroke()
  }
  for(const k of [-1,1]){
    ctx.save();ctx.translate(0,96);ctx.scale(1,k)
    for(let i=0;i<10;i++){
      const x=-28+38*i+8*r(),bend=54+44*r()
      for(let j=1;j<6;j++){
        const t=j/7,y=t*93,a=x+bend*t*(1.33-.33*t)
        ctx.beginPath();ctx.moveTo(a,y);ctx.quadraticCurveTo(a+13,y+1,a+29,y+11+8*r());rib(.8)
      }
      ctx.beginPath();ctx.moveTo(x,0)
      ctx.bezierCurveTo(x+bend*.46,30,x+bend*.83,63,x+bend,97)
      rib(2.8-.12*i)
    }
    ctx.restore()
  }
  ctx.beginPath();ctx.moveTo(0,96);ctx.lineTo(381,96);rib(4)
  for(let j=0;j<49;j++){
    const x=47+268*r(),y=22+148*r(),a=1.2+5.8*r()**4
    const spot=(dx,dy,s,color)=>{
      ctx.fillStyle=color;ctx.beginPath();ctx.arc(x+a*dx,y+a*dy,a*s,0,6.284);ctx.fill()
    }
    spot(.13,-.14,1.15,'#cf0000')
    spot(0,0,.96,'#550030')
    spot(.14,-.2,.68,'#001b73')
    spot(-.36,.41,.39,'#0036ff')
  }
  const tex=new CanvasTexture(c)
  tex.anisotropy=2
  return tex
}

// One small linear mask wraps every pod. Red stores the depth of a vessel,
// green the thin illuminated lip and blue the fluid caught in the membrane.
export function membrane(){
  const r=rng(18177),c=document.createElement('canvas')
  c.width=512;c.height=256
  const ctx=c.getContext('2d')
  ctx.fillStyle='#000';ctx.fillRect(0,0,512,256)
  ctx.lineJoin=ctx.lineCap='round'
  ctx.globalCompositeOperation='lighter'
  function stroke(path,w){
    for(const x of [-512,0,512]){
      ctx.save();ctx.translate(x,0)
      ctx.lineWidth=w*2.6;ctx.strokeStyle='#360000';ctx.stroke(path)
      ctx.lineWidth=w;ctx.strokeStyle='#c20000';ctx.stroke(path)
      ctx.translate(w*.53,0)
      ctx.lineWidth=Math.max(.85,w*.32);ctx.strokeStyle='#00bb00';ctx.stroke(path)
      ctx.restore()
    }
  }
  function branch(x,y,angle,length,w,n){
    let a=angle
    for(let i=0;i<6;i++){
      const to=angle+(r()-.5)*1.38,L=length/6
      const X=x+Math.cos(to)*L,Y=y+Math.sin(to)*L
      const path=new Path2D()
      path.moveTo(x,y);path.quadraticCurveTo(x+Math.cos(a)*.58*L,y+Math.sin(a)*.58*L,X,Y)
      const d=w*(1-.135*i)
      stroke(path,d)
      if(n&&(i===1||i===3||i===4))branch(X,Y,to+(i===3?1:-1)*(.63+.32*r()),length*(.32+.16*r()),d*.66,n-1)
      a=to;x=X;y=Y
    }
  }
  for(let i=0;i<11;i++){
    branch(i*47,260,-1.56+(r()-.5)*.49,140+r()*115,3+r()*5,2)
    branch(i*47+29,-4,1.57+(r()-.5)*.84,56+r()*75,1.1+r()*3,2)
  }
  for(let i=0;i<310;i++){
    const x=5+r()*502,y=30+r()*180,s=.54+r()**3*3.3
    ctx.beginPath();ctx.ellipse(x,y,s,s*(1+r()*.39),0,0,6.284)
    ctx.strokeStyle='#000067';ctx.lineWidth=1;ctx.stroke()
    ctx.beginPath();ctx.arc(x-.24*s,y-.41*s,s*.46,0,6.284)
    ctx.fillStyle='#000097';ctx.fill()
  }
  const tex=new CanvasTexture(c)
  tex.wrapS=RepeatWrapping
  return tex
}
