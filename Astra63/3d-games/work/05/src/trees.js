import * as T from 'three'
import {seed} from './line.js'

const tau=Math.PI*2
const up=new T.Vector3(0,1,0),n=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),normal=new T.Vector3()
const colors=[0x5d8237,0x76953c,0x466e34,0x7a933f,0x879849,0x9da747,0x59803e]
const pines=[0x245946,0x355e45,0x36634c,0x326555]
let foliage
// Two small, deterministic cutouts for broadleaf sprays and hanging pine boughs.
function makeFoliage(){
  const c=document.createElement('canvas'),r=seed(2041)
  c.width=512;c.height=256
  const ctx=c.getContext('2d')
  function line(x,y,u,v,size){
    ctx.strokeStyle='#685438';ctx.lineWidth=size;ctx.beginPath()
    ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke()
  }
  function leaf(x,y,w,h,angle,t){
    const q=Math.floor(t)
    ctx.fillStyle='rgb('+q+','+q+','+Math.round(q*.92)+')'
    ctx.beginPath();ctx.ellipse(x,y,w,h,angle,0,tau);ctx.fill()
  }
  for(let j=0;j<28;j++){
    const angle=j*2.4,l=45+57*r(),x=128+Math.cos(angle)*l,y=126+Math.sin(angle)*l
    line(128,163,x,y,2.4)
    for(let k=0;k<36;k++){
      const a=r()*tau,d=51*Math.sqrt(r())
      const xx=x+Math.cos(a)*d,yy=y+Math.sin(a)*d
      if(Math.hypot(xx-128,yy-128)>111+r()*13)continue
      leaf(xx,yy,3.5+r()*4.5,5+r()*7,a,143+106*r())
    }
  }
  for(let i=0;i<158;i++)leaf(128+(r()-.5)*109,128+(r()-.5)*119,6+r()*4,7+r()*7,r()*tau,163+88*r())
  line(384,248,384,23,5)
  for(const sign of [-1,1])for(let j=0;j<16;j++){
    const t=j/16,y=225-190*t,dx=sign*(107-75*t)*(.8+r()*.22)
    line(384,y,384+dx,y-43,2.7)
    for(let k=0;k<66;k++){
      const u=r()
      leaf(384+u*dx+17*r()-8,y-46*u-27*r(),1.5+r()*4,9+r()*16,.57*sign+r()*.47,140+112*r())
    }
  }
  const map=new T.CanvasTexture(c)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const mat=new T.MeshLambertMaterial({map,vertexColors:true,alphaTest:.32,side:T.DoubleSide,alphaToCoverage:true})
  mat.shadowSide=T.FrontSide
  return mat
}
const corners=[[-1,-1],[1,-1],[1,1],[-1,1],[0,0]]
// A curved spray has a raised centre, four independent corner normals and
// an irradiance gradient. Its orientation is fixed in the tree, never the camera.
function spray(g,conifer,x,y,z,w,h,bow,c,intensity){
  const start=g.p.length/3
  for(const [u,v] of corners){
    const crown=u===0&&v===0?bow:0
    g.p.push(x+a.x*w*u+b.x*h*v+n.x*crown,y+a.y*w*u+b.y*h*v+n.y*crown,z+a.z*w*u+b.z*h*v+n.z*crown)
    normal.copy(n).addScaledVector(a,u*.58).addScaledVector(b,v*.54).addScaledVector(up,.35).normalize()
    g.n.push(normal.x,normal.y,normal.z)
    const t=(1.36+.21*v)*intensity
    g.c.push(c.r*t,c.g*t,c.b*t)
    g.uv.push((conifer?.75:.25)+.247*u,.5+.49*v)
  }
  for(let i=0;i<4;i++)g.i.push(start+i,start+(i+1)%4,start+4)
}
export function growTree(wood,x,y,z,s,pine,random,far=false){
  const g=wood.leaves??={p:[],n:[],c:[],i:[],uv:[]}
  // Keep the terrain generator's sequence independent of canopy detail.
  const index=random(),r=seed(Math.floor(random()*0xffffffff))
  for(let j=2;j<(pine?3:17);j++)random()
  const palette=pine?pines:colors,color=new T.Color(palette[Math.floor(index*palette.length)])
  const bark=pine?0x624330:0x65472c,phi=tau*r()
  const stem=(u,v,w,p,q,k,width)=>wood.rod(x+u*s,y+v*s,z+w*s,x+p*s,y+q*s,z+k*s,width*s,bark,width*.35*s,far?6:10)
  if(pine){
    stem(0,0,0,0,7.94,0,.27)
    const tiers=far?5:8
    for(let j=0;j<tiers;j++){
      const t=j/tiers,count=far?5:9-j%3
      for(let k=0;k<count;k++){
        const angle=phi+2.4*j+tau*(k+.19*r())/count
        const dx=Math.cos(angle),dz=Math.sin(angle),radius=(2.17-1.63*t)*(.8+r()*.25)
        const drop=.44+.6*t
        n.set(dx*drop,1,dz*drop).normalize()
        a.set(-dz,0,dx);b.crossVectors(n,a)
        const h=1.97+5.78*t+r()*.53
        spray(g,true,x+dx*radius*s*.49,y+h*s,z+dz*radius*s*.49,radius*.74*s,(radius*.82+.3)*s,.42*s,color,(.74+t*.59)*(.89+.22*r()))
      }
    }
    return
  }
  const tx=.26*Math.cos(phi),tz=.26*Math.sin(phi)
  stem(0,0,0,tx,5.71,tz,.31)
  const outer=far?4:6
  for(let j=0;j<=outer;j++){
    const crown=j===outer,angle=phi+tau*j/outer
    const d=crown?.36:1.21+.82*r(),dx=Math.cos(angle)*d,dz=Math.sin(angle)*d
    const h=crown?6.15:3.85+1.62*r(),radius=(crown?1.84:1.26+.64*r())*s
    if(!crown){
      stem(tx*.42,1.68+r()*.9,tz*.42,dx*.76,h-.87,dz*.76,.165)
      if(!far)stem(dx*.76,h-.87,dz*.76,dx*1.38,h+.05,dz*1.38,.078)
    }
    const count=far?7:14
    for(let k=0;k<count;k++){
      const u=1-(k+.5)*2/count,v=Math.sqrt(1-u*u),az=k*2.4+angle
      n.set(Math.cos(az)*v,u,Math.sin(az)*v)
      a.crossVectors(up,n).normalize();b.crossVectors(n,a)
      const twig=!far&&k%4===1
      const t=radius*((twig?.93:.52)+r()*.28),w=radius*(far?1.23:twig?.59:.91)*(.83+r()*.31)
      spray(g,false,x+dx*s+n.x*t,y+h*s+n.y*t,z+dz*s+n.z*t,w,w*.88,radius*.38,color,
        (crown?1.34:.93)*(.98+.34*u)*(.84+r()*.29))
    }
  }
}
export function finishTrees(b,parent){
  const data=b.leaves
  if(!data)return
  const g=new T.BufferGeometry()
  for(const [key,arr,n] of [['position',data.p,3],['normal',data.n,3],['color',data.c,3],['uv',data.uv,2]])g.setAttribute(key,new T.Float32BufferAttribute(arr,n))
  g.setIndex(data.i)
  const mesh=new T.Mesh(g,foliage??=makeFoliage())
  mesh.castShadow=mesh.receiveShadow=true
  parent.add(mesh)
  b.leaves=null
}
