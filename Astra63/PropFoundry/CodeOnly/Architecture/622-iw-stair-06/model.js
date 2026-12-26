import * as THREE from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Indoor gallery guard. Place on the corridor edge at floor y=0.
// Flush rail ends at x=±2 m, +Z toward the hall, grip height 1.115 m.
// Cast footplates need a .18 m wide strip of sound flooring.
export const view=[.61,.48,1]

export function createProp(){
  const root=new THREE.Group()
  root.name='Cast gallery railing, four metre bay'
  const PI=Math.PI, V=(...p)=>new THREE.Vector3(...p)
  const material=(name,color,roughness,metalness=0)=>new THREE.MeshStandardMaterial({name,color,roughness,metalness})
  const green=material('Bottle green stove enamel',0x255355,.34,.36)
  const raised=material('Worn green iron arrises',0x447775,.36,.38)
  const deep=material('Recessed blue black cast iron',0x193538,.49,.42)
  const brass=material('Hand rubbed brass',0xdfac5b,.3,.72)
  const old=material('Recessed oxidized brass',0xa4692c,.48,.57)
  const oak=material('Waxed quartersawn oak hand grip',0xaf5d29,.39)
  const walnut=material('Dark stained oak return',0x71391f,.49)
  if(typeof document!=='undefined'){
    const c=document.createElement('canvas')
    c.width=1536;c.height=256
    const ctx=c.getContext('2d')
    ctx.fillStyle='#b96530';ctx.fillRect(0,0,c.width,c.height)
    let seed=2207
    const rand=()=>{ seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296 }
    for(let i=0;i<185;i++){
      const y=rand()*256
      ctx.beginPath()
      for(let k=0;k<=128;k++){
        const x=k/128
        const d=5*Math.sin(2*PI*x+y*.02)+1.9*Math.cos(8*PI*x+y*.09)+1.3*Math.sin(y*.7+x*8)
        ctx.lineTo(x*c.width,y+d)
      }
      ctx.lineWidth=.6+rand()*3
      ctx.strokeStyle=i%3?'#76251136':'#ffcd842e';ctx.stroke()
    }
    oak.color.set(0xffffff)
    oak.map=new THREE.CanvasTexture(c);oak.map.colorSpace=THREE.SRGBColorSpace
  }
  // Keep one draw call per finish, with the profile UVs intact.
  const batches=new Map()
  function place(g,m,x=0,y=0,z=0){
    if(g.index)g=g.toNonIndexed()
    g.translate(x,y,z)
    if(!batches.has(m))batches.set(m,[])
    batches.get(m).push(g)
  }
  function block(x,y,z,w,h,d,r,m){
    place(r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),m,x,y,z)
  }
  function turned(x,y,profile,m,n=10){
    const g=new THREE.LatheGeometry(profile.map(([h,r])=>new THREE.Vector2(r,h)),n)
    g.normalizeNormals()
    place(g,m,x,y)
  }
  function bar(x,y,z,h,r,m,n=8){
    place(new THREE.CylinderGeometry(r,r,h,n),m,x,y,z)
  }
  function rosette(x,y,z,r,d,m,segments=12){
    const g=new THREE.CylinderGeometry(r,r,d,segments)
    g.rotateX(PI*.5);place(g,m,x,y,z)
  }
  function scroll(points,r,m,segments=21,sides=7){
    const curve=new THREE.CatmullRomCurve3(points.map(a=>V(...a)))
    place(new THREE.TubeGeometry(curve,segments,r,sides),m)
  }
  // A swept bullnose with grip recess. All extrusions stay square at their ends.
  function moulding(contour,m){
    const p=[],uv=[],index=[]
    let sum=0
    const length=contour.map(([z,y],i)=>{
      if(i)sum+=Math.hypot(z-contour[i-1][0],y-contour[i-1][1])
      return sum
    })
    for(let i=0;i<contour.length;i++){
      const [z,y]=contour[i]
      for(const s of [-1,1]){
        p.push(s*2,y,z);uv.push((s+1)/2,length[i]/sum)
      }
      if(i){
        const k=2*i
        index.push(k-2,k-1,k,k,k-1,k+1)
      }
    }
    const g=new THREE.BufferGeometry()
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3))
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
    g.setIndex(index);g.computeVertexNormals()
    place(g,m)
    for(const s of [-1,1]){
      const cap=new THREE.ShapeGeometry(new THREE.Shape(contour.slice(0,-1).map(([z,y])=>new THREE.Vector2(-s*z,y))))
      cap.rotateY(s*PI/2)
      place(cap,walnut,2*s)
    }
  }
  moulding([[0,1.033],[.047,1.033],[.049,1.038],[.048,1.046],[.062,1.052],[.07,1.063],[.071,1.078],[.067,1.091],[.057,1.102],[.04,1.11],[.021,1.114],[0,1.115],[-.021,1.114],[-.04,1.11],[-.057,1.102],[-.067,1.091],[-.071,1.078],[-.07,1.063],[-.062,1.052],[-.048,1.046],[-.049,1.038],[-.047,1.033],[0,1.033]],oak)
  for(const [y,h,d,m] of [[1.022,.024,.103,walnut],[1.002,.021,.085,green],[.986,.014,.075,old],[.884,.025,.042,green],[.156,.048,.066,green],[.128,.012,.074,deep],[.184,.01,.073,raised]]){
    block(0,y,0,4,h,d,0,m)
  }
  const span=1.284
  for(let j=0;j<=3;j++){
    const x=span*(j-1.5)
    block(x,.014,0,.148,.028,.18,.006,deep)
    block(x,.047,0,.111,.043,.12,.006,green)
    block(x,.077,0,.102,.022,.113,.004,raised)
    for(const s of [-1,1])for(const f of [-1,1])bar(x+s*.052,.033,f*.072,.012,.011,old,6)
    turned(x,.083,[[0,.055],[.025,.052],[.03,.046],[.119,.046],[.133,.051],[.149,.047],[.155,.038],[.21,.032],[.59,.032],[.665,.037],[.686,.045],[.705,.049],[.81,.049],[.89,.043],[.92,.045]],green,14)
    for(const y of [.12,.223,.781,.867,.937]){
      turned(x,y,[[-.012,.043],[-.009,.053],[.007,.053],[.012,.045]],y===.12||y===.867?deep:old,12)
    }
    for(const y of [.264,.74]){
      turned(x,y,[[-.016,.034],[-.008,.04],[.006,.04],[.016,.034]],brass,12)
    }
    for(let k=0;k<8;k++){
      const a=k*PI/4
      bar(x+.031*Math.cos(a),.506,.031*Math.sin(a),.44,.005,raised,6)
    }
    block(x,.966,0,.11,.055,.106,.008,green)
    block(x,.992,0,.131,.022,.126,.005,raised)
    for(const f of [-1,1]){
      rosette(x,.961,f*.053,.016,.009,old)
      rosette(x,.961,f*.06,.01,.007,brass,8)
    }
  }
  for(let j=-1;j<=1;j++){
    const center=span*j
    // Paired straight pickets frame a pressed rosette and four bent scrolls.
    for(const sign of [-1,1])for(const gap of [.184,.334,.491]){
      const x=center+sign*gap
      turned(x,.18,[[0,.023],[.03,.022],[.043,.014],[.19,.013],[.216,.018],[.228,.016],[.246,.013],[.471,.013],[.492,.017],[.508,.017],[.523,.013],[.673,.014],[.696,.021],[.714,.015],[.802,.014]],green,8)
      turned(x,.922,[[-.03,.014],[-.013,.024],[0,.026],[.022,.014]],old,8)
      if(gap>.48)turned(x,.544,[[-.083,.013],[-.038,.023],[0,.028],[.041,.023],[.083,.013]],raised,8)
    }
    bar(center,.584,0,.8,.016,green)
    for(const s of [-1,1])for(const t of [-1,1]){
      const xy=[[.006,.034],[.066,.073],[.15,.172],[.174,.231],[.145,.282],[.086,.28],[.068,.245],[.085,.219],[.115,.226]]
      scroll(xy.map(([x,y])=>[center+x*s,.531+y*t,.002]),.013,green,20)
      rosette(center+.113*s,.531+.226*t,.002,.017,.031,old,8)
      const elbow=[[.335,.013],[.303,.062],[.247,.087],[.195,.071],[.182,.035],[.204,.015],[.229,.026]]
      scroll(elbow.map(([x,y])=>[center+x*s,.531+y*t,0]),.0095,green,14,6)
    }
    rosette(center,.531,0,.094,.044,deep,24)
    rosette(center,.531,0,.081,.05,old,24)
    for(const f of [-1,1]){
      const ring=new THREE.TorusGeometry(.078,.006,5,20)
      place(ring,brass,center,.531,f*.026)
      for(let k=0;k<8;k++){
        const a=k*PI/4
        const petal=new THREE.SphereGeometry(1,6,4)
        petal.scale(.013,.023,.009);petal.rotateZ(-a)
        place(petal,brass,center+.044*Math.sin(a),.531+.044*Math.cos(a),.025*f)
      }
      rosette(center,.531,.032*f,.027,.014,green)
      place(new THREE.SphereGeometry(.014,9,5),brass,center,.531,.039*f)
    }
  }
  for(const [m,items] of batches){
    const mesh=new THREE.Mesh(mergeGeometries(items),m)
    mesh.name=m.name
    root.add(mesh)
  }
  return root
}
