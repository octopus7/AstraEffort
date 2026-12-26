import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export const view = [.58, .255, 1]

export function createProp() {
  const chest = new THREE.Group()
  chest.name = 'Oak wardrobe with fan crest'
  const pi=Math.PI
  const vec=(...a)=>new THREE.Vector3(...a)
  // Quartered oak. The field veneers and the mouldings share grain scale.
  function grain(){
    if(typeof document==='undefined')return null
    const canvas=document.createElement('canvas')
    const W=512,H=1024
    canvas.width=W; canvas.height=H
    const ctx=canvas.getContext('2d')
    const tex=ctx.createImageData(W,H), data=tex.data
    let seed=123
    function rand(){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0
      return seed/4294967296
    }
    const noise=Array.from({length:512},()=>rand()-.5)
    for(let y=0;y<H;y++){
      const v=y/H*2*pi
      for(let x=0;x<W;x++){
        const u=x/W*2*pi
        const curl = .105*Math.sin(4*u+1.7*Math.cos(v))+.062*Math.cos(6*u+v)+.1*Math.sin(2*v+u)
        const wave = u+.024*Math.sin(v+2*u)+.017*Math.sin(6*u-v)+.052*curl
        const rays = Math.sin(22*wave+7*curl)
        const pore = (Math.cos(93*wave+4*curl)*.5+.5)**10
        const val = 221+8*Math.sin(6*wave)+7*Math.cos(3*wave+v)+9*rays-14*(rays*.5+.5)**14-13*pore+noise[Math.floor(wave*W/(2*pi)+W)%W]*13+rand()*10
        const i=4*(x+W*y)
        data[i]=val+12;data[i+1]=val;data[i+2]=val-6;data[i+3]=255
      }
    }
    ctx.putImageData(tex,0,0)
    for(let i=0;i<460;i++){
      ctx.fillStyle=i%4?'rgba(255,240,212,.21)':'rgba(110,60,26,.19)'
      ctx.beginPath();ctx.ellipse(rand()*W,rand()*H,1+rand()*5,.4+rand()*.9,rand()*.5-.25,0,pi*2);ctx.fill()
    }
    const map=new THREE.CanvasTexture(canvas)
    map.colorSpace=THREE.SRGBColorSpace
    map.wrapS=map.wrapT=THREE.RepeatWrapping
    return map
  }
  const oakGrain=grain()
  function wood(name,color,roughness=.51){
    return new THREE.MeshStandardMaterial({name,color,map:oakGrain,roughness})
  }
  const dark=wood('Fumed oak shadow lines',0x62331e)
  const oiled=wood('Oil finished oak frame',0xae6333)
  const figured=wood('Quarter sawn panel veneer',0xc48548,.47)
  const burnished=wood('Rubbed oak beads',0xd69750,.45)
  const rail=wood('Heartwood rails',0x985027)
  const inner=wood('Waxed drawer oak',0xb16e42,.62)
  const metal=(name,color,metalness=.7,roughness=.37)=>new THREE.MeshStandardMaterial({name,color,metalness,roughness})
  const brass=metal('Burnished brass hardware',0xe2ae56,.78,.29)
  const bronze=metal('Recessed antique brass',0x92511c,.57,.44)
  const black=metal('Dark lock interiors',0x281c15,.25,.68)
  let piece=0
  function set(parent,g,m,x=0,y=0,z=0,axis='y'){
    const mesh=new THREE.Mesh(g,m)
    if(m.map){
      const pos=g.attributes.position,uv=[]
      const phase=piece++*.1361
      for(let i=0;i<pos.count;i++){
        const a=pos.getX(i), b=pos.getY(i), c=pos.getZ(i)
        const normal=g.attributes.normal
        const onEnd = Math.abs(normal.getX(i))>.93
        const onTop = Math.abs(normal.getY(i))>.93
        const [u,v]=axis==='x'?(onEnd?[b,c]:[b+c,a+.06*c]):(onTop?[a,c]:[a+c,b+.04*c])
        uv.push(u/.47+phase,v/1.61+phase*.63)
      }
      g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
    }
    mesh.position.set(x,y,z);parent.add(mesh)
    return mesh
  }
  function block(x,y,z,w,h,d,m,r=.004,axis='y',parent=chest){
    const g=r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d)
    return set(parent,g,m,x,y,z,axis)
  }
  function tube(points,r,m,n=12,segments=7){
    const curve=new THREE.CatmullRomCurve3(points.map(a=>vec(...a)))
    return set(chest,new THREE.TubeGeometry(curve,n,r,segments),m)
  }
  function ell(x,y,z,rx,ry,rz,m,detail=10){
    const e=set(chest,new THREE.SphereGeometry(1,detail,Math.ceil(detail*.65)),m,x,y,z)
    e.scale.set(rx,ry,rz);return e
  }
  function turned(x,y,z,outline,m){
    const g=new THREE.LatheGeometry(outline.map(([h,r])=>new THREE.Vector2(r,h)),16)
    g.normalizeNormals()
    return set(chest,g,m,x,y,z)
  }
  for(const side of [-1,1]){
    for(const end of [-1,1]){
      const x=side*.533,z=end*.226
      turned(x,0,z,[[0,0],[0,.049],[.009,.054],[.021,.054],[.032,.044],[.041,.048],[.054,.065],[.071,.072],[.089,.068],[.106,.055],[.121,.051],[.126,.064]],rail)
      turned(x,0,z,[[.025,.045],[.029,.051],[.033,.051],[.036,.043]],burnished)
      block(x,.13,z,.143,.039,.134,oiled,.006)
    }
  }
  // Plinth, drawer carcass, shoulder and cornice, with fine contrasting fillets.
  const courses=[
    [.141,.034,1.29,.624,rail],[.166,.02,1.306,.632,burnished],
    [.189,.033,1.272,.607,oiled],[.209,.013,1.244,.584,dark],
    [.333,.244,1.223,.565,rail],[.452,.019,1.25,.593,dark],
    [.468,.021,1.276,.606,burnished],[.484,.016,1.253,.599,rail],
    [1.844,.022,1.246,.584,dark],[1.865,.024,1.276,.618,burnished],
    [1.905,.062,1.257,.602,oiled],[1.946,.027,1.31,.632,rail],
    [1.972,.028,1.358,.667,burnished],[1.994,.021,1.34,.655,rail]
  ]
  for(const [y,h,w,d,m] of courses) block(0,y,0,w,h,d,m,Math.min(.007,h*.32),'x')
  // Bevelled field panels with an ogee moulding, cove and raised centre.
  function panel(parent,x,y,z,w,h,bow,scale=1,base=figured){
    const rings=[
      [0,0,dark],[0,.007,dark],[.008,.018,rail],[.014,.022,burnished],
      [.019,.018,oiled],[.022,.009,rail],[.03,.006,dark],[.034,.012,burnished],
      [.041,.013,oiled],[.048,.008,rail],[.064,.022,base]
    ]
    const count=bow?14:1
    function ring([delta,depth]){
      const d=delta*scale, r=w*.5-d
      const pts=[[-r,d,depth],[r,d,depth]]
      for(let j=0;j<=count;j++){
        const t=1-2*j/count
        pts.push([r*t,h-d-bow*t*t,depth])
      }
      return pts
    }
    const sections=rings.map(ring)
    function face(p,indices,m){
      const g=new THREE.BufferGeometry()
      g.setAttribute('position',new THREE.Float32BufferAttribute(p.flat(),3))
      g.setIndex(indices);g.computeVertexNormals()
      set(parent,g,m,x,y,z)
    }
    for(let k=1;k<sections.length;k++){
      const a=sections[k-1],b=sections[k],idx=[],p=[]
      for(let i=0;i<a.length;i++){
        const j=(i+1)%a.length,offset=p.length
        p.push(a[i],a[j],b[j],b[i])
        idx.push(offset,offset+1,offset+2,offset,offset+2,offset+3)
      }
      face(p,idx,rings[k][2])
    }
    const p=sections.at(-1),idx=[]
    for(let i=1;i<p.length-1;i++)idx.push(0,i,i+1)
    face(p,idx,base)
  }
  // Solid outer stiles, tongue-and-groove back, door gap, and bottom.
  block(0,1.16,.219,1.12,1.355,.039,dark,0)
  block(0,.498,0,1.186,.025,.514,inner,.003,'x')
  for(let i=0;i<9;i++)block((i-4)*.126,1.156,-.263,.125,1.344,.029,i%3===2?oiled:inner,.0025)
  for(const y of [.54,1.15,1.796])block(0,y,-.287,1.126,.067,.027,rail,.005,'x')
  for(const s of [-1,1]){
    block(s*.57,1.164,-.003,.077,1.347,.54,oiled,.005)
    const side=new THREE.Group()
    chest.add(side);side.position.set(s*.605,0,-.009);side.rotation.y=s*pi/2
    panel(side,0,.546,0,.448,.36,0,.84,inner)
    panel(side,0,.947,0,.448,.838,0,.84,inner)
    // Full-length face pilasters with reed moulding and square capitals.
    const x=s*.559
    block(x,1.16,.268,.105,1.342,.062,rail,.006)
    for(const h of [.559,1.771]){
      block(x,h,.294,.105,.129,.045,oiled,.005)
      block(x,h+(h<1?.072:-.072),.297,.111,.022,.049,burnished,.004,'x')
      block(x,h+(h<1?.091:-.091),.295,.102,.016,.043,dark,.004,'x')
      const diamond=block(x,h,.318,.056,.056,.01,rail,.003)
      diamond.rotation.z=pi/4
      ell(x,h,.326,.013,.013,.007,burnished,8)
    }
    for(let j=-1;j<=1;j++){
      const xx=x+.023*j
      block(xx,1.166,.302,.018,1.024,.015,dark,.007)
      block(xx+.002,1.166,.308,.011,1.02,.01,oiled,.005)
    }
    const cx=.253*s
    block(cx,1.162,.265,.495,1.335,.051,oiled,.006)
    for(const [y,h] of [[.532,.072],[.922,.054],[1.777,.093]]){
      block(cx,y,.291,.375,h,.004,oiled,.001,'x')
    }
    panel(chest,cx,.557,.292,.396,.336,0,.76)
    panel(chest,cx,.949,.292,.396,.846,.073,.95)
    for(const y of [.668,1.636]){
      const barrel=set(chest,new THREE.CylinderGeometry(.009,.009,.087,10),bronze,s*.504,y,.312)
      for(const e of [-1,1])ell(barrel.position.x,y+.043*e,.312,.011,.01,.011,brass,8)
    }
    // Long oval escutcheon, working clearance under the bow handle.
    const px=s*.053
    ell(px,1.124,.306,.029,.103,.012,bronze,16)
    ell(px,1.124,.311,.024,.096,.011,brass,16)
    for(const e of [-1,1]) ell(px,1.124+.064*e,.325,.014,.014,.011,bronze)
    tube([[-.064,.317],[-.064,.344],[-.046,.365],[0,.369],[.046,.365],[.064,.344],[.064,.317]].map(([dy,z])=>[px,1.124+dy,z]),.0085,brass,18,9)
  }
  block(0,1.162,.297,.022,1.329,.021,rail,.005)
  block(0,1.162,.31,.009,1.319,.008,burnished,.003)
  function key(x,y,z){
    ell(x,y,z,.018,.03,.005,brass,12)
    ell(x,y+.005,z+.005,.005,.005,.002,black,8)
    block(x,y-.003,z+.006,.006,.013,.003,black,.001)
  }
  key(.053,.985,.296)
  block(0,.33,.287,1.079,.217,.025,dark,.003,'x')
  block(0,.33,.301,1.067,.205,.031,oiled,.005,'x')
  block(0,.33,.318,.992,.146,.015,rail,.005,'x')
  block(0,.33,.327,.96,.119,.015,figured,.006,'x')
  key(0,.33,.336)
  for(const s of [-1,1]){
    const x=s*.31
    for(const e of [-1,1]){
      ell(x+e*.066,.351,.336,.026,.024,.008,bronze,12)
      ell(x+e*.066,.351,.348,.015,.014,.015,brass)
    }
    tube([[-.066,.351,.349],[-.069,.32,.373],[-.042,.298,.382],[0,.295,.385],[.042,.298,.382],[.069,.32,.373],[.066,.351,.349]].map(([a,y,z])=>[a+x,y,z]),.009,brass,20,9)
  }
  // Carved swan-backed upstand with an applied shell fan, also finished behind.
  const arch=[[-.61,1.999],[-.603,2.028],[-.515,2.03],[-.388,2.045],[-.291,2.085],[-.168,2.145],[0,2.176],[.168,2.145],[.291,2.085],[.388,2.045],[.515,2.03],[.603,2.028],[.61,1.999]]
  const curve=new THREE.CatmullRomCurve3(arch.map(([x,y])=>vec(x,y,0)))
  const crest=new THREE.Shape(curve.getPoints(48).map(p=>new THREE.Vector2(p.x,p.y)))
  crest.closePath()
  set(chest,new THREE.ExtrudeGeometry(crest,{depth:.053,bevelEnabled:true,bevelSegments:2,bevelSize:.005,bevelThickness:.004}),oiled,0,0,.207,'x')
  for(const [z,m] of [[.264,burnished],[.204,rail]])tube(arch.map(([x,y])=>[x,y-.001,z]),.01,m,44,8)
  for(let j=-4;j<=4;j++){
    const a=j*.315,r=.128+.032*Math.abs(Math.sin(a))
    const leaf=ell(.5*r*Math.sin(a),2.011+.5*r*Math.cos(a),.27,.015,r*.5,.016,j%2?figured:burnished)
    leaf.rotation.z=-a
  }
  ell(0,2.021,.281,.054,.037,.017,rail,14)
  ell(0,2.021,.29,.04,.027,.014,burnished,12)
  return chest
}
