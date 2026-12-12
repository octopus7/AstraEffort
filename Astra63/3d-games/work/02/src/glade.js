import * as T from 'three'
import {canvas,rng,gradientTexture,Parts} from './geometry.js'
import {floor} from './surface.js'
import {forestBed} from './roots.js'

function moss(c,w,h){
  const r=rng(8831)
  function patch(color,x,y,a,b,angle){
    c.beginPath();c.ellipse(x,y,a,b,angle,0,2*Math.PI)
    c.fillStyle=color;c.fill()
  }
  c.fillStyle='#2d503e';c.fillRect(0,0,w,h)
  for(let i=0;i<7000;i++){
    const size=r()**2*76+4
    patch(i%2?'#6085424c':'#0e333a47',r()*w,r()*h,size,size*(.31+r()*.5),r()*3)
  }
  // Irregular old pavers, separated by moss-filled gaps.
  for(let j=0;j<23;j++){
    const y=30+j*91,x0=w*.5+Math.sin(j*.58)*28
    let x=x0-258-r()*46
    while(x<x0+240){
      const len=57+r()*112
      if(r()>.05){
        const dx=x+2+r()*4,dy=y+2+r()*5
        const ex=x+len-5,ey=y+87-r()*7
        const corners=[[dx,dy+21],[dx+7+r()*17,dy],[ex-17,dy-2+r()*7],[ex,dy+12],
          [ex-2,ey-9],[ex-r()*27-8,ey],[dx+14,ey-2],[dx,ey-17]]
        function slab(shift,color){
          c.beginPath();for(const [u,v] of corners)c.lineTo(u,v+shift)
          c.closePath();c.fillStyle=color;c.fill()
        }
        slab(-4,'#233f37');slab(2,'#798357')
        slab(0,['#495f4f','#526457','#556859','#435b53','#495d52'][Math.floor(r()*5)])
        if(r()<.56){
          c.strokeStyle='#2b463e94';c.lineWidth=1+r()*1.7
          c.beginPath();c.moveTo(dx+20,dy+1);c.lineTo(dx+25,dy+13)
          c.lineTo(dx+22,dy+17);c.lineTo(dx+len*.44,dy+34)
          c.stroke()
        }
        for(let i=0;i<13;i++){
          const u=r()<.5?dx:ex
          patch(i%3?'#456530b0':'#698b398e',u+(r()-.5)*10,dy+r()*(ey-dy),r()*19+3,r()*7+4,r()*4)
        }
      }
      x+=len
    }
  }
  for(let i=0;i<19500;i++){
    const a=r()**3*24,b=a*(r()*.54+.21)
    patch(i%3?'#192d3c13':'#ddd18316',r()*w,r()*h,.52+a,.5+b,r()*3)
  }
  // Soft canopy shadows and openings between the branches.
  for(let i=0;i<156;i++){
    const x=w/2+(r()-.5)*950,y=r()*h,a=43+r()*96
    const g=c.createRadialGradient(x,y,0,x,y,a)
    g.addColorStop(0,i%3?'#042b3f6b':'#dbd35047');g.addColorStop(1,'#172d3300')
    c.fillStyle=g;c.fillRect(x-a,y-a,a*2,a*2)
    if(i%3===0)for(let j=0;j<19;j++){
      patch('#fff08a36',x+(r()-.5)*a,y+(r()-.5)*a,6+r()*22,3+r()*9,r()*.84-.73)
    }
  }
  const litter=['#9e9e43','#bab548','#c88634','#88a639','#527e38','#808636']
  for(let i=0;i<1200;i++){
    const x=w*.5+(r()-.5)*904,y=r()*h
    if(Math.abs(x-w*.5)<196&&r()>.18)continue
    const length=2.4+r()*6.4,rot=r()*Math.PI*2
    patch('#1d372d',x+1,y-1,length+1,length*.47,rot)
    patch(litter[i%6],x,y,length,length*.4,rot)
  }
}
export function clearing(scene){
  // Spend the existing texels on the walkable clearing. The far edges of
  // the plane behind the trees use the clamped border.
  const paths=[]
  const tex=canvas(1792,1792,(c,w,h)=>{
    c.scale(2,64/52);c.translate(-448,-224)
    moss(c,w,h);forestBed(c,paths)
  })
  tex.repeat.set(2,64/52);tex.offset.set(-.5,-4/52)
  tex.anisotropy=4
  floor(scene,tex,64,64,-.008,-17,.91)
  const p=new Parts(scene),r=rng(1912)
  for(let i=0;i<310;i++){
    const x=(i%2?1:-1)*(r()**.32*10+1),z=9-47*r()
    const size=r()*.36+.11
    p.rock(i%2?0x36483b:0x526254,x,.002,z,size,size*.29,size*.72,.14,r()*2,.018)
  }
  p.finish(false)
  return paths
}

export function sunlight(scene){
  const tex=canvas(128,256,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,w,0)
    g.addColorStop(0,'#ffffff00');g.addColorStop(.16,'#ffffffb9');g.addColorStop(.59,'#ffffffeb');g.addColorStop(1,'#ffffff00')
    c.fillStyle=g;c.fillRect(0,0,w,h)
    const a=c.createLinearGradient(0,0,0,h)
    a.addColorStop(0,'#fff0');a.addColorStop(.31,'#ffff');a.addColorStop(.84,'#fffb');a.addColorStop(1,'#fff0')
    c.globalCompositeOperation='destination-in';c.fillStyle=a;c.fillRect(0,0,w,h)
  })
  const shafts=[]
  const geom=new T.PlaneGeometry(1,1)
  for(const [x,z,w] of [[-9,-20,2.6],[-5.9,-19,.88],[11,-13,3.51],[8,-13,.74],[15,-9,.53],[-16,-32,3.2],[6,-37,4.5]]){
    const m=new T.Mesh(geom,new T.MeshBasicMaterial({map:tex,transparent:true,color:0xffed9c,blending:T.AdditiveBlending,fog:false,depthWrite:false}))
    m.position.set(x,8,z);m.rotation.z=-.48
    m.scale.set(w,20,1);scene.add(m);shafts.push(m)
  }
  const r=rng(448),seeds=[]
  for(let i=0;i<154;i++)seeds.push((i%2?1:-1)*(3+r()*16),r()*10,r()*-39)
  const g=new T.BufferGeometry()
  const pos=new T.Float32BufferAttribute(seeds,3)
  g.setAttribute('position',pos)
  const dust=new T.Points(g,new T.PointsMaterial({
    size:.32,map:gradientTexture([[0,'#ffffda'],[.3,'#ffe362e8'],[1,'#fc9c1500']]),
    blending:T.AdditiveBlending,color:0xffec77,transparent:true,depthWrite:false,fog:false
  }))
  scene.add(dust)
  return t=>{
    for(const [i,m] of shafts.entries())m.material.opacity=.123+.039*Math.sin(t*.81+i*1.62)
    for(let j=0;j<pos.count;j++){
      pos.setXYZ(j,seeds[j*3]+Math.sin(j*1.21+t*.7)*.72,(seeds[j*3+1]+t*(.11+j%5*.07))%10,seeds[j*3+2]+Math.cos(t*.61+j)*.47)
    }
    pos.needsUpdate=true
  }
}
