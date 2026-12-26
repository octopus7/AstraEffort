import * as THREE from 'three'

// 포목상 원단 두루마리 — three bolts of figured cloth bound for market.
// Root is centered under the bundle. Selvedges at y=0; widths .84 to 1.15 m.
export const view=[.345,.51,1]
const {PI,sin,cos,abs,pow,max,min,exp,floor}=Math
const TAU=PI*2,V=(x,y,z)=>new THREE.Vector3(x,y,z),C=h=>new THREE.Color(h)
const sat=x=>max(0,min(1,x))
const white=C('#ffffff')

// Small repeat drawn from warp bands, lozenges and a two-color flower.
// A single repeat is tiled in U so fine stitches remain legible close up.
function brocade([base,deep,light,thread],style){
  const canvas=document.createElement('canvas')
  canvas.width=256;canvas.height=1024
  const g=canvas.getContext('2d')
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
  const poly=(c,...points)=>{
    g.fillStyle=c;g.beginPath()
    for(let i=0;i<points.length;i+=2)g.lineTo(points[i],points[i+1])
    g.closePath();g.fill()
  }
  const diamond=(x,y,w,h,c)=>poly(c,x-w,y,x,y-h,x+w,y,x,y+h)
  const stripe=(y,w,c)=>rect(0,y,256,w,c)
  const petals=(x,y,w,h,c,d)=>{
    for(const k of [-1,1]){
      diamond(x+w*.52*k,y,w*.49,h*.3,c)
      diamond(x,y+h*.52*k,w*.31,h*.49,c)
    }
    diamond(x,y,w*.26,h*.27,d)
  }
  stripe(0,1024,base)
  for(let q=0;q<2;q++){
    g.save()
    if(q){g.translate(0,1024);g.scale(1,-1)}
    stripe(0,13,deep);stripe(3,5,light)
    stripe(17,2,thread)
    stripe(35,93,deep);stripe(38,5,thread);stripe(48,2,light)
    stripe(113,2,light);stripe(120,5,thread)
    stripe(140,5,light);stripe(151,2,thread)
    for(let i=0;i<=4;i++){
      const x=i*64
      if(style===0){
        diamond(x,82,34,31,thread);diamond(x,82,26,24,base)
        petals(x,82,17,17,light,thread)
        diamond(x+32,59,7,6,light);diamond(x+32,105,7,6,light)
      }else if(style===1){
        diamond(x,82,34,25,thread);diamond(x,82,29,19,base)
        diamond(x,82,12,10,light);diamond(x+32,63,7,8,light)
        diamond(x+32,101,7,8,light)
      }else{
        diamond(x,82,34,29,light);diamond(x,82,30,23,deep)
        petals(x,82,21,18,thread,base)
        diamond(x+32,60,6,7,thread);diamond(x+32,103,6,7,thread)
      }
      for(let k=0;k<3;k++)rect(x+21*k,24,11,4,light)
    }
    g.restore()
  }
  g.globalAlpha=.55
  for(let j=0;j<9;j++){
    const y=195+j*79
    for(let i=-1;i<3;i++){
      const x=128*i+64*(j%2)
      if(style===0) {
        petals(x,y,13,11,light,thread)
        diamond(x+64,y,4,4,light)
      }else if(style===1){
        diamond(x,y,14,13,deep);diamond(x,y,10,9,base);diamond(x,y,5,4,thread)
      }else{
        diamond(x,y,4,7,light);diamond(x+64,y,4,7,light)
      }
    }
  }
  g.globalAlpha=.095
  for(let i=0;i<256;i+=4)rect(i,0,2,1024,i%8?deep:light)
  for(let i=0;i<1024;i+=4)stripe(i,2,i%8?light:deep)
  const map=new THREE.CanvasTexture(canvas)
  map.name='Woven figured selvage '+style
  map.wrapS=THREE.RepeatWrapping
  map.colorSpace=THREE.SRGBColorSpace
  map.anisotropy=4
  return map
}

function geometry(group,name,map=null,rough=.83){
  const p=[],colors=[],uv=[],idx=[]
  function patch(n,m,point,invert=false,closed=false){
    const k=p.length/3,w=closed?n:n+1
    for(let j=0;j<=m;j++)for(let i=0;i<w;i++){
      const u=i/n,v=j/m
      const [pt,c,U=u,W=v]=point(u,v,i,j)
      p.push(pt.x,pt.y,pt.z)
      colors.push(c.r,c.g,c.b)
      uv.push(U,W)
      if(j<m && i<n){
        const a=k+j*w+i,b=k+j*w+(i+1)%w
        if(invert)idx.push(a,a+w,b,a+w,b+w,b)
        else idx.push(a,b,a+w,a+w,b,b+w)
      }
    }
  }
  function finish(){
    const g=new THREE.BufferGeometry()
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3))
    g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3))
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
    g.setIndex(idx);g.computeVertexNormals()
    const mat=new THREE.MeshStandardMaterial({name,map,vertexColors:true,roughness:rough,side:THREE.DoubleSide})
    const m=new THREE.Mesh(g,mat)
    m.name=name; group.add(m)
  }
  return {patch,finish}
}

export function createProp(){
  const group=new THREE.Group()
  group.name='포목상 원단 두루마리'
  const ends=geometry(group,'Wound wool and silk • folded edges')
  const wood=geometry(group,'Beech • hollow winding spindles',null,.67)
  const rope=geometry(group,'Unbleached flax • twisted cord')
  const middle=.426
  const of=(x,z,r,a,y)=>V(x+sin(a)*r,y,z+cos(a)*r)
  const palette=[
    ['#126c71','#123e47','#70b8a1','#efc277'],
    ['#a13742','#5d2332','#e78260','#e2ad61'],
    ['#ce7323','#843a22','#ffbc51','#ffe29c']
  ]
  // The same helical function defines the sides, exposed coils and cut lips.
  function roll(id,x,z,H,angle){
    const colors=palette[id],map=brocade(colors,id)
    const cloth=geometry(group,['Peacock green silk','Madder red damask','Golden saffron linen'][id],map)
    const turns=6,core=.036,step=.021
    const seed=id*3.34+.3
    function warp(a,y){
      return .0029*sin(4*a+4.8*y+seed)+.0017*cos(9*a+3*y+seed)+.001*sin(13*a-5.2*y)+.0007*sin(16*a+14*y+seed)
    }
    function surface(u,t,offset=0,lift=0){
      const A=angle+(u-1)*TAU
      const y=t*(H+.004*sin(2*A+seed)+.002*cos(6*A+1.7)+.0025*sin(u*2.84)) + lift
      const crush=exp(-pow((y-middle)/.047,2))
      const roll=sat((u+5)/6)
      const a=A+(.052*sin(t*6.7+seed)+.046*t+.021*cos(t*15+seed))*roll
      const bevel=1-sat(min(t,1-t)*H/.005)
      const bump=warp(a,y)-.0048*crush+.0023*cos(67*(y-middle)+sin(5*a))*exp(-pow((y-middle)/.088,2))
      const edge=pow(sat((u-.903)/.097),1.8)
      const frill=.006+.018*pow(sat((middle-y)/middle),1.5)+.007*sat((y-middle)/H)
      const R=core+(u+5)*step+roll*(bump-.0023*bevel)+offset+edge*frill
      return of(x,z,R,a,y)
    }
    const heights=[0,.003,.007,.016,.04,.084,.14,.21,.29,middle/H-.068,middle/H-.034,middle/H-.015,
      middle/H,middle/H+.015,middle/H+.034,middle/H+.072,.61,.69,.77,.85,.902,.944,.98,.993,.998,1].sort((a,b)=>a-b)
    const shade=(u,t)=>{
      const a=angle+TAU*u,y=H*t
      const occlusion=1-.16*exp(-pow((y-middle)/.042,2))
      const edge=1-.25*exp(-pow(u/.022,2))+.18*exp(-pow((u-.99)/.014,2))
      const value=(.958+.046*cos(5*a+seed)+.071*sin(a*9+3*t))*(.78+.25*sat(y*7))
      return white.clone().multiplyScalar(occlusion*edge*value)
    }
    cloth.patch(56,heights.length-1,(u,v,i,j)=>{
      const t=heights[j]
      return [surface(u,t),shade(u,t),u*4,t]
    })
    // Fold the trailing edge back into the roll and give it a contrasting welt.
    const lip=[[0,0,1],[.002,-.002,1.18],[.004,-.006,1.04],[.004,-.009,.76],[.001,-.014,.55],[-.002,-.023,.47],[0,0,.35]]
    ends.patch(lip.length-1,heights.length-1,(s,v,i,j)=>{
      const [u,r,b]=lip[i],t=heights[j]
      const p=i===lip.length-1?surface(0,t):surface(1+u,t,r)
      return [p,C(i===2?colors[3]:colors[0]).multiplyScalar(b)]
    })
    // Spiral end grain in relief. Ridges, shadows and edges are modeled.
    const edgeColor=C(colors[0]).lerp(C(colors[2]),.29)
    const crest=C(colors[2]).lerp(C(colors[3]),.23)
    for(let top=0;top<2;top++){
      const layers=top?[[0,.0001,.62],[.16,.0021,1],[.56,.0023,.93],[.81,.0011,.83],[1,-.0028,.45]]:[[0,0,.68],[.47,0,1],[1,.0017,.47]]
      ends.patch((top?56:32)*turns,layers.length-1,(s,v,i,j)=>{
        const u=s*turns-5, [w,y,b]=layers[j]
        const p=surface(u,top,0,0)
        const inner=surface(u-1,top,0,0)
        if(u<-4){
          const a=angle+TAU*u
          inner.copy(of(x,z,core-.001,a,p.y))
        }
        p.lerp(inner,w)
        p.y+=y
        const c=(j===1?crest:edgeColor).clone().multiplyScalar(b*(1+.085*cos(u*4.2+seed)))
        return [p,c]
      },!top)
    }
    const rod=[[.0352,0,.55],[.036, .003,.82],[.0362,H+.003,.86],[.035,H+.009,1.1],[.032,H+.011,1.25],
      [.024,H+.011,1],[.0215,H+.008,.71],[.021,H-.003,.34],[.021,H-.066,.076],[.021,.035,.11],[.021,.005,.44],[.022,0,.65],[.0352,0,.55]]
    wood.patch(24,rod.length-1,(u,v,i,j)=>{
      const a=TAU*u, [r,y,b]=rod[j]
      return [of(x,z,r,a,y),C('#bc7740').multiplyScalar(b*(1+.14*sin(5*a)))]
    },false,true)
    cloth.finish()
  }
  const d=.159, dz=.1377
  roll(1,-d,-dz,1.137,.073)
  roll(2,d,-dz,.861,1.66)
  roll(0,0,dz,.988,.81)

  // Three tangent arcs and three straight spans cradle the bundle.
  const flax=C('#d5a660'),lit=C('#f2cd87'),umber=C('#86532c')
  function tube(points,radius,n,loop=false){
    const path=new THREE.CatmullRomCurve3(points,loop)
    const frames=path.computeFrenetFrames(n,loop)
    const centers=path.getSpacedPoints(n)
    const length=path.getLength()
    rope.patch(8,n,(u,t,i,j)=>{
      const phi=TAU*u, twist=cos(phi*3-TAU*t*length*26)
      const R=radius*(1+.061*twist)
      const point=centers[j].clone().addScaledVector(frames.normals[j],R*cos(phi)).addScaledVector(frames.binormals[j],R*sin(phi))
      const c=flax.clone().lerp(twist>0?lit:umber,abs(twist)*.57)
      return [point,c]
    },false,true)
  }
  const point=(a,h,x=0,z=dz)=>of(x,z,.1655,a,h)
  for(let winding=-1;winding<=1;winding++){
    const ctrl=[]
    for(const [x,z,start] of [[0,dz,-1],[d,-dz,1],[-d,-dz,3]]){
      for(let i=0;i<=12;i++){
        const a=(start+2*i/12)*PI/3
        const h=middle+.0193*winding+.005*cos(2*a+.13*winding)+.004*sin(a+.3*winding)
        ctrl.push(point(a,h,x,z))
      }
    }
    tube(ctrl,.0096,99,true)
  }
  function knot(radius,p,n){
    tube(p.map(([x,y,z])=>V(.037+x,middle+.004+y,.302+z)),radius,n)
  }
  knot(.011,[[-.039,.022,-.01],[-.028,.026,.017],[-.013,.018,.034],[.018,-.014,.031],[.027,-.023,.014],[.018,-.027,-.003]],20)
  knot(.011,[[.03,.018,-.018],[.031,.027,.011],[.012,.023,.041],[-.013,-.002,.046],[-.022,-.024,.029],[-.013,-.034,.011]],20)
  knot(.0082,[[-.015,-.011,.021],[-.031,-.037,.024],[-.056,-.069,.017],[-.062,-.113,.012],[-.057,-.158,.019]],17)
  knot(.0082,[[.007,-.018,.013],[.023,-.046,.018],[.026,-.094,.014],[.041,-.139,.004],[.048,-.181,-.003],[.043,-.212,.011]],22)
  for(const [x,y,z] of [[-.057,-.157,.019],[.043,-.211,.011]]){
    knot(.0107,[[x,y+.009,z-.002],[x,y+.003,z],[x,y-.002,z]],5)
    for(let k=0;k<5;k++){
      const a=k*TAU/5
      knot(.0037,[[x+.003*sin(a),y,z+.004*cos(a)],[x+.005*sin(a),y-.013,z+.007*cos(a)],[x+.014*sin(a),y-.032+.004*cos(a*2),z+.01*cos(a)]],4)
    }
  }
  ends.finish();wood.finish();rope.finish()
  return group
}
