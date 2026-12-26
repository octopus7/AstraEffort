import * as THREE from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Cast wall plaque. Drawn in millimetres around the centre of the pattern.
// Finished size 400 x 240 mm, mounting face z=0, lower edge y=0.
export const view=[.318,.199,1]
export function createProp(){
  const root=new THREE.Group()
  root.name='Cast iron house number | 38'
  const buckets=new Map(),pi=Math.PI,signs=[-1,1]
  function enamel(){
    if(typeof document==='undefined')return null
    const c=document.createElement('canvas'); c.width=1024;c.height=640
    const ctx=c.getContext('2d')
    let state=140272
    const rand=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296)
    ctx.fillStyle='#e1e5e2';ctx.fillRect(0,0,1024,640)
    for(let i=0;i<280;i++){
      const x=rand()*1024,y=rand()*640,r=20+rand()*110
      const g=ctx.createRadialGradient(x,y,0,x,y,r)
      g.addColorStop(0,rand()>.5?'rgba(76,86,67,.065)':'rgba(255,238,215,.16)')
      g.addColorStop(1,'rgba(142,166,137,0)')
      ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)
    }
    for(let i=0;i<36000;i++){
      ctx.fillStyle=rand()<.52?'rgba(46,55,45,.17)':'rgba(255,249,216,.59)'
      ctx.fillRect(rand()*1024,rand()*640,rand()*2,rand()*2)
    }
    for(let i=0;i<700;i++){
      ctx.fillStyle=rand()<.48?'rgba(95,71,38,.37)':'rgba(251,232,197,.47)'
      const x=rand()*1024,y=rand()*640,r=rand()
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+r*4,y-r);ctx.lineTo(x+3*r,y+2*r)
      ctx.lineTo(x+r,y+2.5*r);ctx.closePath();ctx.fill()
    }
    const t=new THREE.CanvasTexture(c)
    t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4
    t.colorSpace=THREE.SRGBColorSpace;return t
  }
  const cast=enamel()
  const metal=(name,color,metalness,roughness)=>new THREE.MeshStandardMaterial({
    name,color,metalness,roughness,map:cast,bumpMap:cast,bumpScale:.00018
  })
  const iron=metal('Graphite cast iron',0x303b3e,.53,.56)
  const black=metal('Recessed black japan',0x152729,.29,.57)
  const body=metal('Deep petrol enamel',0x175355,.23,.36)
  const edge=metal('Rubbed teal moulding',0x2f7471,.3,.36)
  const gold=metal('Ochre bronze leaf',0xcd934b,.6,.36)
  const light=metal('Burnished brass highlights',0xf4cb79,.54,.32)
  const base=metal('Aged bronze relief shoulders',0x8c5a32,.54,.46)
  const ivory=metal('Warm ivory vitreous enamel',0xfff2cf,.08,.33)
  const steel=metal('Slotted phosphor bronze screws',0xc79255,.58,.37)
  function add(m,geo,cylindrical=false){
    if(!buckets.has(m))buckets.set(m,[])
    const g=geo.index?geo.toNonIndexed():geo
    const {position,normal}=g.attributes
    if(!normal)g.computeVertexNormals()
    if(!cylindrical){
      const coords=[]
      for(let i=0;i<position.count;i++){
        const n=g.attributes.normal,x=position.getX(i),y=position.getY(i),z=position.getZ(i)
        const side=Math.abs(n.getZ(i))<.5
        coords.push(.5+(side&&Math.abs(n.getX(i))>.65?z:x)/402,.5+(side&&Math.abs(n.getY(i))>.65?z:y)/248)
      }
      g.setAttribute('uv',new THREE.Float32BufferAttribute(coords,2))
    }
    g.translate(0,120,0);g.scale(.001,.001,.001)
    buckets.get(m).push(g)
  }
  function relief(m,outline,x,y,z,h,bevel,rotation=0,segments=6){
    const g=new THREE.ExtrudeGeometry(outline,{
      depth:h,curveSegments:segments,bevelEnabled:bevel>0,
      bevelSize:bevel,bevelThickness:bevel*.8,bevelSegments:1
    })
    g.rotateZ(rotation);g.translate(x,y,z);add(m,g)
  }
  function disk(m,x,y,z,r,h,n=24){
    const g=new THREE.CylinderGeometry(r,r,h,n)
    g.rotateX(pi/2);g.translate(x,y,z+h/2);add(m,g,true)
  }
  function boss(m,x,y,z,r,d,n=12){
    const g=new THREE.SphereGeometry(r,n,6)
    g.scale(1,1,d/r);g.translate(x,y,z);add(m,g,true)
  }
  // Sweep the cove and raised beads around a double-arched cartouche.
  const arc=new THREE.Path()
  arc.moveTo(0,120)
  arc.bezierCurveTo(62,120,74,94,110,94)
  arc.lineTo(159,94)
  arc.quadraticCurveTo(165,94,167,87)
  arc.bezierCurveTo(170,73,177,67,192,64)
  arc.quadraticCurveTo(200,62,200,54)
  arc.lineTo(200,0)
  const q=arc.getPoints(7)
  const contour=[
    ...q,
    ...q.slice(0,-1).reverse().map(p=>new THREE.Vector2(p.x,-p.y)),
    ...q.slice(1).map(p=>new THREE.Vector2(-p.x,-p.y)),
    ...q.slice(1,-1).reverse().map(p=>new THREE.Vector2(-p.x,p.y))
  ]
  const n=contour.length
  // Translate the tight, ogee corners instead of shrinking their radii.
  const offsets=contour.map(p=>new THREE.Vector2(
    -Math.sign(p.x)*Math.min(1,Math.abs(p.x)/110),-Math.sign(p.y)
  ))
  const rim=(t)=>contour.map((p,i)=>p.clone().addScaledVector(offsets[i],t))
  function ribbon(m,a,z,b,h){
    const pts=[],p=rim(a),r=rim(b)
    for(let i=0;i<n;i++){
      const k=(i+1)%n
      pts.push(p[i].x,p[i].y,z,r[i].x,r[i].y,h,r[k].x,r[k].y,h,
        p[i].x,p[i].y,z,r[k].x,r[k].y,h,p[k].x,p[k].y,z)
    }
    const g=new THREE.BufferGeometry()
    g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3))
    add(m,g)
  }
  const moulding=[
    [14,2.4,iron],[11,0,iron],[1.8,0,iron],[0,1.8,iron],
    [0,9.7,iron],[1.35,11.2,edge],[3,12,body],
    [4.6,14.3,gold],[6.3,14.9,light],[8,14.1,gold],[9.7,11.3,base],
    [12.4,11.3,black],[14.5,12.5,edge],[16.1,12.5,gold],[17,11.3,base],
    [19,10.5,body]
  ]
  for(let i=1;i<moulding.length;i++){
    const [a,z]=moulding[i-1],[b,h,m]=moulding[i]
    ribbon(m,a,z,b,h)
  }
  function field(m,t,h,rear){
    const s=new THREE.Shape(rim(t))
    for(const sign of signs){
      const hole=new THREE.Path()
      hole.absarc(157*sign,0,5.1,0,pi*2,false)
      s.holes.push(hole)
    }
    const geo=new THREE.ShapeGeometry(s,12)
    if(rear)geo.rotateY(pi)
    geo.translate(0,0,h);add(m,geo)
  }
  field(body,19,10.5,false);field(iron,14,2.4,true)

  // Cast-in figure patterns. The 8 has unequal counters and a diagonal
  // crossing. The 3 has two round terminals and a small beak at the waist.
  const three=new THREE.Shape()
  three.moveTo(-39,35)
  three.bezierCurveTo(-39,53,-23,66,-1,66)
  three.bezierCurveTo(20,66,39,55,39,37)
  three.bezierCurveTo(39,22,32,13,17,7)
  three.bezierCurveTo(36,4,45,-9,45,-25)
  three.bezierCurveTo(45,-49,24,-66,-4,-66)
  three.bezierCurveTo(-27,-66,-43,-55,-43,-38)
  three.bezierCurveTo(-43,-29,-37,-23,-29,-23)
  three.bezierCurveTo(-21,-23,-15,-29,-15,-36)
  three.bezierCurveTo(-15,-42,-19,-47,-25,-49)
  three.bezierCurveTo(-23,-55,-15,-58,-6,-58)
  three.bezierCurveTo(9,-58,20,-46,20,-26)
  three.bezierCurveTo(20,-5,7,0,-13,-1)
  three.lineTo(-13,9)
  three.bezierCurveTo(1,8,15,14,15,36)
  three.bezierCurveTo(15,51,8,57,-3,57)
  three.bezierCurveTo(-12,57,-20,55,-23,50)
  three.bezierCurveTo(-16,49,-12,43,-12,36)
  three.bezierCurveTo(-12,29,-18,24,-25,24)
  three.bezierCurveTo(-33,24,-39,28,-39,35)
  three.closePath()
  const eight=new THREE.Shape()
  eight.moveTo(-40,35)
  eight.bezierCurveTo(-40,52,-26,66,0,66)
  eight.bezierCurveTo(23,66,39,54,39,36)
  eight.bezierCurveTo(39,22,30,13,17,7)
  eight.bezierCurveTo(36,-1,45,-10,45,-27)
  eight.bezierCurveTo(45,-50,25,-66,0,-66)
  eight.bezierCurveTo(-28,-66,-45,-52,-45,-32)
  eight.bezierCurveTo(-45,-17,-35,-6,-19,2)
  eight.bezierCurveTo(-32,9,-40,20,-40,35)
  eight.closePath()
  const top=new THREE.Path(),lower=new THREE.Path()
  top.moveTo(-19,40)
  top.bezierCurveTo(-19,51,-11,58,1,58)
  top.bezierCurveTo(15,58,24,48,24,36)
  top.bezierCurveTo(24,26,19,18,9,12)
  top.bezierCurveTo(-7,20,-19,28,-19,40)
  lower.moveTo(-11,-4)
  lower.bezierCurveTo(-24,-10,-28,-21,-28,-31)
  lower.bezierCurveTo(-28,-48,-17,-57,-1,-57)
  lower.bezierCurveTo(14,-57,23,-48,23,-36)
  lower.bezierCurveTo(23,-24,13,-16,-11,-4)
  eight.holes.push(top,lower)
  for(const [shape,x] of [[three,-56],[eight,56]]){
    relief(black,shape,x,-.8,11.1,1,3.2,0,8)
    relief(base,shape,x,0,12.65,2.4,2.25,0,8)
    relief(ivory,shape,x,0,16.04,2.3,1.15,0,9)
  }

  function leaf(w,l){
    const s=new THREE.Shape()
    s.moveTo(0,0)
    s.bezierCurveTo(-w*.14,l*.26,-w,l*.57,0,l)
    s.bezierCurveTo(w,l*.57,w*.14,l*.26,0,0)
    return s
  }
  for(const s of signs){
    // Pressed palmettes, miniature drop finials and stamped lozenges.
    for(let j=-2;j<=2;j++){
      const theta=j*.526+(s<0?pi:0)
      const w=j===0?9:7
      relief(gold,leaf(w,19-Math.abs(j)*.8),-Math.sin(theta)*5,s*75+Math.cos(theta)*5,10.65,1.4,.45,theta)
    }
    boss(light,0,s*75,11,3.3,2.4)
    for(const u of signs){
      for(let j=0;j<3;j++)boss(gold,(29+j*7.5)*u,(80-1.5*j)*s,11,2.25-j*.32,1.6,8)
      const motif=new THREE.Shape()
      motif.moveTo(0,0);motif.lineTo(-3.5,9);motif.lineTo(0,26)
      motif.lineTo(3.5,9);motif.closePath()
      relief(gold,motif,s*157,u*25,10.84,1.6,.49,u===1?0:pi)
      boss(light,s*157,u*57,11,2.3,1.65)
      relief(edge,leaf(6,27),s*139,u*21,10.86,1.25,.58,(u===1?0:pi)+s*u*.42)
    }

    // Through fasteners with cast mounting bosses, bronze washers,
    // a visible recessed screwdriver slot and a flush rear shank.
    const x=157*s
    disk(black,x,0,10.3,20.5,1.2,32)
    disk(edge,x,0,11.5,18.4,1.9,32)
    disk(gold,x,0,13.4,15.6,1.6,32)
    disk(base,x,0,15,13,1.1,24)
    disk(black,x,0,16.1,10.45,1.9,28)
    disk(steel,x,0,.19,4.95,16.4)
    disk(black,x,0,.13,8.9,2.27)
    disk(steel,x,0,.09,5.4,.82,8)
    const h=new THREE.Shape()
    h.moveTo(-9.7,1.9)
    h.bezierCurveTo(-8.81,6.45,-5.2,9.88,0,9.88)
    h.bezierCurveTo(5.2,9.88,8.81,6.45,9.7,1.9)
    h.closePath()
    for(const t of signs)relief(steel,h,x,0,18,1.6,.74,(s===1?-.695:.43)+(t===1?0:pi))
  }
  for(const [m,gs] of buckets){
    const geometry=mergeGeometries(gs)
    geometry.computeBoundingSphere()
    const mesh=new THREE.Mesh(geometry,m)
    mesh.name=m.name
    root.add(mesh)
  }
  return root
}
