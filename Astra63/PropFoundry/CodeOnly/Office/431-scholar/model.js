import * as THREE from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// 나무 독서대 | folding desktop book rest, 43 cm wide. Set Y=0 on the table.
export const view=[.72,.895,1]
const pi=Math.PI,tau=pi*2,V=(...a)=>new THREE.Vector3(...a)

function veneer() {
  if(typeof document==='undefined')return null
  const canvas=document.createElement('canvas')
  canvas.width=1024;canvas.height=768
  const ctx=canvas.getContext('2d')
  let seed=431
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const wash=ctx.createLinearGradient(0,0,0,768)
  wash.addColorStop(0,'#edcfb1')
  wash.addColorStop(.33,'#fff5e0')
  wash.addColorStop(.8,'#ffe5bb')
  wash.addColorStop(1,'#e7c6a3')
  ctx.fillStyle=wash;ctx.fillRect(0,0,1024,768)
  const knots=[[216,337,34,14],[843,117,30,9],[670,518,28,11],[92,679,13,5]]
  for(let i=0;i<670;i++){
    const x=rand()*1390-380,y=rand()*830-30,w=rand()**3*13+1,L=90+rand()*920
    const line=t=>{
      let d=0
      for(const [a,b,r,h] of knots){
        const dx=(t-a)/r,dy=(y-b)/h
        d+=Math.sign(y-b)*h*1.54*Math.exp(-.31*dx*dx-.20*dy*dy)
      }
      return y+d+9*Math.sin(t*.0089+y*.014)+3*Math.sin(t*.019-y*.036)+1.9*Math.cos(t*.028-y*.077)
    }
    ctx.fillStyle=['#c08b61','#92562e','#dca675','#fff7d9','#fff9e1','#af6d41'][i%6]
    ctx.globalAlpha=.08+.325*rand()
    ctx.beginPath()
    for(let j=0;j<=32;j++){
      const a=x+L*j/32
      ctx.lineTo(a,line(a))
    }
    for(let j=32;j>=0;j--){
      const a=x+L*j/32
      ctx.lineTo(a,line(a)+w*Math.sin(pi*j/32))
    }
    ctx.fill()
  }
  for(const [x,y,r,h] of knots){
    for(let j=3;j>=1;j--){
      ctx.beginPath()
      ctx.ellipse(x,y,r*j*.32,h*j*.32,-.05,0,tau)
      ctx.globalAlpha=.5
      ctx.fillStyle=['','#89502f','#cb8757','#f5c28d'][j]
      ctx.fill()
      ctx.strokeStyle='#ae6a42';ctx.lineWidth=1.5;ctx.stroke()
    }
  }
  const map=new THREE.CanvasTexture(canvas)
  map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4
  return map
}

function rounded(path,x,y,w,h,r){
  path.moveTo(x+r,y)
  path.lineTo(x+w-r,y);path.quadraticCurveTo(x+w,y,x+w,y+r)
  path.lineTo(x+w,y+h-r);path.quadraticCurveTo(x+w,y+h,x+w-r,y+h)
  path.lineTo(x+r,y+h);path.quadraticCurveTo(x,y+h,x,y+h-r)
  path.lineTo(x,y+r);path.quadraticCurveTo(x,y,x+r,y)
  path.closePath()
  return path
}

function frame(parent,p,axis){
  const obj=new THREE.Group();parent.add(obj)
  obj.position.copy(p)
  if(axis)obj.quaternion.setFromUnitVectors(V(0,1,0),axis.clone().normalize())
  return obj
}

function part(parent,m,geo,p=V()){
  const obj=new THREE.Mesh(geo,m)
  obj.position.copy(p);parent.add(obj)
  return obj
}

function routed(parent,m,path,start,thickness,bevel,vertical=false,variant=0){
  const g=new THREE.ExtrudeGeometry(path,{depth:thickness-2*bevel,bevelThickness:bevel,
    bevelSize:bevel,bevelSegments:2,curveSegments:10})
  g.translate(0,0,start+bevel)
  g.computeBoundingBox()
  const box=g.boundingBox,size=box.getSize(V())
  const {position:p,normal:n,uv}=g.attributes
  for(let j=0;j<p.count;j++){
    let u=(p.getX(j)-box.min.x)/size.x,v=(p.getY(j)-box.min.y)/size.y
    const t=(p.getZ(j)-box.min.z)/size.z
    if(Math.abs(n.getX(j))>.88)u=t*.26
    if(Math.abs(n.getY(j))>.88)v=t*.22
    if(vertical)[u,v]=[v,u]
    if(variant<0)v=1-v
    uv.setXY(j,u*.905+.025,v*.79+Math.abs(variant)*.18)
  }
  return part(parent,m,g)
}

function block(parent,m,p,size,r=.002){
  return part(parent,m,new RoundedBoxGeometry(...size,1,r),p)
}
function bar(parent,m,a,b,h,d,r=.002){
  const obj=block(parent,m,a.clone().lerp(b,.5),[a.distanceTo(b),h,d],r)
  obj.quaternion.setFromUnitVectors(V(1,0,0),b.clone().sub(a).normalize())
  return obj
}
function cylinder(parent,m,a,b,r,n=14){
  const obj=part(parent,m,new THREE.CylinderGeometry(r,r,a.distanceTo(b),n),a.clone().lerp(b,.5))
  obj.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize())
  return obj
}
function turned(parent,m,start,axis,profile,detail=16){
  const points=profile.map(([x,y])=>new THREE.Vector2(x,y))
  const obj=part(parent,m,new THREE.LatheGeometry(points,detail),start)
  obj.quaternion.setFromUnitVectors(V(0,1,0),axis.clone().normalize())
  return obj
}
function curl(parent,m,pts,r,steps=16){
  const curve=new THREE.CatmullRomCurve3(pts.map(p=>V(...p)))
  return part(parent,m,new THREE.TubeGeometry(curve,steps,r,8,false))
}

export function createProp(){
  const source=new THREE.Group(),grain=veneer()
  const finish=(name,color,roughness=.53,metalness=0,map=null)=>new THREE.MeshStandardMaterial({name,color,roughness,metalness,map})
  const walnut=finish('Dark oiled walnut',0x75401f,.56,0,grain)
  const cherry=finish('Waxed cherry',0xaa5c2b,.52,0,grain)
  const pear=finish('Bookmatched pearwood',0xc28b55,.61,0,grain)
  const maple=finish('Blond maple stringing',0xf5bd74,.59,0,grain)
  const groove=finish('Recessed joinery',0x4f2b1f,.72)
  const leather=finish('Deep green leather guards',0x254740,.78)
  const polish=finish('Polished brass edges',0xffcf76,.325,.62)
  const brass=finish('Brushed brass',0xdda44a,.39,.61)
  const bronze=finish('Oxidised brass',0x936032,.47,.57)
  function screw(parent,p,axis,r,roll=.35){
    const f=frame(parent,p,axis)
    turned(f,bronze,V(),V(0,1,0),[[0,-.0008],[r*1.18,-.0007],[r*1.19,.00025],[r,.00064],[0,.00063]],12)
    turned(f,polish,V(),V(0,1,0),[[r,.00038],[r*.93,.001],[r*.72,.00147],[0,.0016]],12)
    block(f,groove,V(0,.00155,0),[r*1.38,.00046,r*.226],.00019).rotation.y=roll
  }
  const hingeY=.032,hingeZ=.063
  const face=frame(source,V(0,hingeY,hingeZ))
  face.rotation.x=-.514
  const back=new THREE.Shape()
  back.moveTo(-.196,-.003)
  back.lineTo(.196,-.003)
  back.quadraticCurveTo(.212,-.003,.212,.014)
  back.lineTo(.212,.225)
  back.quadraticCurveTo(.212,.255,.181,.255)
  back.bezierCurveTo(.112,.255,.116,.292,.067,.292)
  back.lineTo(-.067,.292)
  back.bezierCurveTo(-.116,.292,-.112,.255,-.181,.255)
  back.quadraticCurveTo(-.212,.255,-.212,.225)
  back.lineTo(-.212,.014)
  back.quadraticCurveTo(-.212,-.003,-.196,-.003)
  back.closePath()
  back.holes.push(rounded(new THREE.Path(),-.066,.245,.132,.028,.0135))
  routed(face,walnut,back,-.013,.024,.0032)
  // A shallow rebate receives two mirrored leaves. The channel is the book's spine rest.
  const inset=(m,x,y,w,h,r,z,t,b,vertical=false,variation=0)=>
    routed(face,m,rounded(new THREE.Shape(),x,y,w,h,r),z,t,b,vertical,variation)
  inset(groove,-.189,.023,.378,.207,.016,.010,.002,.0006)
  inset(maple,-.187,.024,.374,.204,.014,.0116,.00125,.00038)
  inset(walnut,-.184,.027,.368,.198,.012,.0126,.0014,.00046)
  for(const s of [-1,1]){
    inset(pear,s>0?.0065:-.182,.029,.1755,.194,.0105,.0137,.0038,.0015,true,.45*s)
    for(const y of [.042,.217])screw(face,V(s*.20,y,.011),V(0,0,1),.0042,1.61*s+y*5)
    bar(face,cherry,V(.151*s,.031,-.015),V(.151*s,.219,-.015),.032,.013,.004)
    for(const h of [.05,.197])screw(face,V(.151*s,h,-.0215),V(0,0,-1),.0045)
  }
  // Dished-out shelf leaves a finger space between the two page blocks.
  const shelf=new THREE.Shape()
  shelf.moveTo(-.202,-.015)
  shelf.lineTo(-.202,-.059);shelf.quadraticCurveTo(-.202,-.075,-.186,-.075)
  shelf.lineTo(-.051,-.075)
  shelf.bezierCurveTo(-.025,-.075,-.034,-.045,0,-.045)
  shelf.bezierCurveTo(.034,-.045,.025,-.075,.051,-.075)
  shelf.lineTo(.186,-.075);shelf.quadraticCurveTo(.202,-.075,.202,-.059)
  shelf.lineTo(.202,-.015);shelf.lineTo(.192,-.008);shelf.lineTo(-.192,-.008);shelf.closePath()
  routed(face,cherry,shelf,.003,.022,.003).rotation.x=-pi/2
  for(const s of [-1,1]){
    const strip=rounded(new THREE.Shape(),s>0?.047:-.189,-.066,.142,.039,.007)
    routed(face,leather,strip,.0245,.0024,.0008).rotation.x=-pi/2
    bar(face,maple,V(s*.056,.012,.078),V(s*.185,.012,.078),.0023,.001,.00046)
    // Hinged wire leaf retainers with rolled leather pressure pads.
    const x=s*.148
    for(const q of [-1,1]){
      const bx=x+q*.018
      block(face,brass,V(bx,.017,.079),[.012,.019,.008],.002)
      screw(face,V(bx,.012,.083),V(0,0,1),.0031)
      cylinder(face,brass,V(bx-.006,.026,.083),V(bx+.006,.026,.083),.0058)
    }
    cylinder(face,bronze,V(x-.027,.026,.083),V(x+.027,.026,.083),.0039)
    for(const q of [-1,1])cylinder(face,polish,V(x+q*.024,.026,.083),V(x+q*.026,.026,.083),.0055)
    const wire=[]
    for(let j=0;j<=60;j++){
      const a=tau*j/10
      wire.push([x+s*(.009-j*.00030),.026+.005*Math.cos(a),.083+.005*Math.sin(a)])
    }
    curl(face,polish,wire,.00149,60)
    curl(face,brass,[[x-s*.009,.03,.083],[x-s*.014,.051,.087],[s*.118,.083,.08],
      [s*.103,.108,.052],[s*.087,.114,.028],[s*.075,.112,.024]],.00336,22)
    cylinder(face,polish,V(.069*s,.112,.024),V(.085*s,.112,.024),.0041)
    turned(face,leather,V(.085*s,.112,.024),V(-s,0,0),
      [[0,0],[.0045,0],[.006,.0015],[.0066,.004],[.0066,.022],[.0058,.025],[0,.027]])
    turned(face,polish,V(.085*s,.112,.024),V(-s,0,0),[[.006,.003],[.0068,.0034],[.0068,.006],[.006,.0064]])
  }
  // Folding base and two stepped angle racks, linked by a brass cross pin.
  for(const z of [-.126,.069]){
    block(source,walnut,V(0,.0125,z),[.356,.019,.032],.004)
    for(const s of [-1,1]){
      block(source,leather,V(s*.146,.0022,z),[.042,.0044,.031],.002)
    }
  }
  for(const s of [-1,1]){
    const x=s*.148
    const rack=new THREE.Shape()
    rack.moveTo(-.089,.005)
    rack.lineTo(.139,.005)
    rack.lineTo(.139,.019)
    for(let i=0;i<5;i++){
      const u=.131-i*.023
      rack.lineTo(u,.030)
      rack.lineTo(u-.005,.030)
      rack.lineTo(u-.007,.017)
      rack.lineTo(u-.013,.017)
    }
    rack.lineTo(.015,.022)
    rack.lineTo(-.035,.022)
    rack.lineTo(-.046,.041)
    rack.quadraticCurveTo(-.064,.056,-.081,.042)
    rack.lineTo(-.089,.031)
    rack.closePath()
    const rail=routed(source,cherry,rack,-.018,.036,.0017)
    rail.rotation.y=pi/2
    rail.position.x=x
    screw(source,V(x+s*.018,hingeY,hingeZ),V(s,0,0),.0088)
    const upper=V(x,.181,-.044), lower=V(x,.024,-.12)
    bar(source,walnut,upper,lower,.023,.017,.003)
    bar(source,cherry,upper.clone().setX(x+s*.006),lower.clone().setX(x+s*.006),.016,.013,.0026)
    cylinder(source,brass,V(x-.022,.181,-.044),V(x+.022,.181,-.044),.008)
    screw(source,V(x+s*.022,.181,-.044),V(s,0,0),.006)
    screw(source,V(x+s*.018,.025,-.120),V(s,0,0),.0048)
  }
  cylinder(source,bronze,V(-.164,hingeY,hingeZ),V(.164,hingeY,hingeZ),.0065)
  cylinder(source,brass,V(-.168,.024,-.12),V(.168,.024,-.12),.0054)
  const bins=new Map()
  source.updateMatrixWorld(true)
  source.traverse(o=>{
    if(!o.isMesh)return
    if(!bins.has(o.material))bins.set(o.material,[])
    const g=o.geometry.applyMatrix4(o.matrixWorld)
    bins.get(o.material).push(g.index?g.toNonIndexed():g)
  })
  const root=new THREE.Group()
  root.name='Folding reading stand'
  for(const [mat,list] of bins)part(root,mat,mergeGeometries(list)).name=mat.name
  return root
}
