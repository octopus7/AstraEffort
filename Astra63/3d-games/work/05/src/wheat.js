import * as T from 'three'
import {seed} from './line.js'

export const breeze={value:0}
const r=seed(1309)
function heads(){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=256
  const ctx=canvas.getContext('2d')
  for(let i=0;i<69;i++){
    const x=r()*236+10,h=132+r()*88,lean=28*(r()-.5)
    ctx.save();ctx.translate(x,256);ctx.rotate(lean/168)
    ctx.strokeStyle=i%3?'#d0953d':'#9b7228';ctx.lineWidth=3
    ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-h);ctx.stroke()
    for(const d of [-1,1]){
      ctx.beginPath();ctx.moveTo(0,-.31*h);ctx.quadraticCurveTo(d*6,-.6*h,d*21,-.68*h)
      ctx.quadraticCurveTo(d*13,-.57*h,0,-.15*h);ctx.fillStyle=i%2?'#d19630':'#b48024';ctx.fill()
    }
    ctx.translate(0,-h+11);ctx.rotate(.12)
    for(let k=0;k<8;k++){
      const d=k%2?1:-1
      ctx.strokeStyle='#ffe39f';ctx.lineWidth=.85
      ctx.beginPath();ctx.moveTo(d*2,-k*3.4);ctx.lineTo(d*6,-k*3.4-21);ctx.stroke()
      ctx.beginPath();ctx.ellipse(2*d,-k*3.4,3.2,6,d*.49,0,Math.PI*2)
      ctx.fillStyle=k%2?'#ffdb7a':'#efb951';ctx.fill()
    }
    ctx.restore()
  }
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  return map
}
export function wheat(b,x,z,h,tint){
  if(x<19.6&&x>16&&z<0&&z>-9.3)return
  const g=b.wheat??={p:[],c:[],n:[],i:[],uv:[]}
  const i=g.p.length/3,a=r()*Math.PI,s=Math.sin(a)*.62,c=Math.cos(a)*.62
  for(const [u,v] of [[-1,0],[1,0],[1,1],[-1,1]]){
    g.p.push(x+s*u+v*.095,h*v,z+c*u)
    const shade=(v?1.02:.44)*tint
    g.c.push(shade,shade,shade)
    g.n.push(.21,.956,.19);g.uv.push(.5+u*.5,v)
  }
  g.i.push(i,i+1,i+2,i,i+2,i+3)
}
export function finishWheat(b,group){
  const data=b.wheat
  const g=new T.BufferGeometry()
  for(const [key,arr,n] of [['position',data.p,3],['normal',data.n,3],['color',data.c,3],['uv',data.uv,2]])g.setAttribute(key,new T.Float32BufferAttribute(arr,n))
  g.setIndex(data.i)
  const material=new T.MeshLambertMaterial({map:heads(),vertexColors:true,side:T.DoubleSide,alphaTest:.31,alphaToCoverage:true})
  material.onBeforeCompile=shader=>{
    shader.uniforms.breeze=breeze
    shader.vertexShader='uniform float breeze;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.x+=uv.y*uv.y*(.062*sin(breeze*1.57+position.x*.74+position.z*.36)+.036*cos(position.z*1.36-breeze*2.37));')
    shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal*=faceDirection;')
  }
  const mesh=new T.Mesh(g,material)
  mesh.receiveShadow=true
  group.add(mesh)
  b.wheat=null
}
