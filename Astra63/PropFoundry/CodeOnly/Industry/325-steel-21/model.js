import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js'

export const view = [.54,.5,1]

// One tank saddle. Repeat along the vessel axis Z. Its seat fits a 2.70 m
// diameter horizontal shell with centreline 2.66 m above the anchor plane.
export function createProp(){
  const pi=Math.PI, tau=pi*2, h=2.66, seat=1.35
  const root=new THREE.Group()
  const mat=(name,color,metalness=.47,roughness=.48)=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness})
  const web=mat('Sea green iron web',0x447873,.37,.55)
  const enamel=mat('Bottle green cast rim',0x285953,.4,.47)
  const light=mat('Rounded green edges',0x538880,.46,.4)
  const dark=mat('Blue black iron',0x2c3e46,.61)
  const steel=mat('Planed steel land',0x657779,.65,.4)
  const bright=mat('Worn bolt heads',0x9eaaa2,.68,.34)
  const oxide=mat('Dark red oxide undercoat',0x793528,.34)
  const red=mat('Vermilion saddle iron',0xb14f32,.39)
  const copper=mat('Annealed copper washers',0xb67842,.6,.36)
  const brass=mat('Worn bronze',0xd8a554,.66,.35)
  const tar=mat('Tarred fabric bearing pad',0x343335,.13,.82)

  // Wash traces following the flange, over the quieter pebbled cast surface.
  function ironSkin(){
    if(typeof document==='undefined')return null
    const c=document.createElement('canvas'),d=c.getContext('2d')
    c.width=1024;c.height=768
    d.fillStyle='#fffdfa'; d.fillRect(0,0,1024,768)
    let state=331
    const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
    for(let i=0;i<56000;i++){
      d.fillStyle='rgba(41,37,29,'+(.02+rand()*.14)+')'
      d.fillRect(rand()*1024,rand()*768,rand()*2,rand()*3)
    }
    for(let i=0;i<140;i++){
      const x=rand()*2.14-1.07
      const y=h-Math.sqrt(1.53**2-x*x)
      const len=rand()*.45
      const a=512+400*x,b=768-400*y
      const drip=d.createLinearGradient(a,b,a,b+len*400)
      drip.addColorStop(0,'rgba(107,64,36,'+(.14+rand()*.27)+')')
      drip.addColorStop(1,'rgba(75,43,29,0)')
      d.fillStyle=drip; d.fillRect(a,b,1+rand()*10,len*400)
    }
    const tex=new THREE.CanvasTexture(c)
    tex.colorSpace=THREE.SRGBColorSpace
    return tex
  }
  web.map=ironSkin()
  function add(geometry,material,x=0,y=0,z=0,parent=root){
    const o=new THREE.Mesh(geometry,material)
    o.position.set(x,y,z); parent.add(o); return o
  }
  const slab=(m,w,t,d,x,y,z,b=.01,p=root)=>add(new RoundedBoxGeometry(w,t,d,1,b),m,x,y,z,p)
  const disk=(m,r,t,x,y,z,n=24,p=root)=>{
    const c=add(new THREE.CylinderGeometry(r,r,t,n),m,x,y,z,p)
    c.rotation.x=pi/2;return c
  }
  const bead=(m,r,t,x,y,z,n=32,side=6)=>add(new THREE.TorusGeometry(r,t,side,n),m,x,y,z)
  const cyl=(m,r,t,x,y,z,n=16)=>add(new THREE.CylinderGeometry(r,r,t,n),m,x,y,z)
  function plate(shape,m,thickness,z=0,b=.009,n=14){
    const g=new THREE.ExtrudeGeometry(shape,{depth:thickness-2*b,bevelThickness:b,bevelSize:b,bevelSegments:2,curveSegments:n})
    if(m.map){
      const uv=g.attributes.uv,pos=g.attributes.position
      for(let i=0;i<pos.count;i++)uv.setXY(i,.5+pos.getX(i)/2.56,pos.getY(i)/1.92)
    }
    return add(toCreasedNormals(g,.48),m,0,0,z-thickness/2+b)
  }
  function strip(points,m,t,z=0,b=.007){
    const s=new THREE.Shape(points.map(([x,y])=>new THREE.Vector2(x,y)))
    s.closePath()
    return plate(s,m,t,z,b)
  }
  function flange(ri,ro,a,t,m,z=0,b=.004){
    const s=new THREE.Shape()
    s.absarc(0,h,ri,-pi/2-a,-pi/2+a,false)
    s.absarc(0,h,ro,-pi/2+a,-pi/2-a,true)
    s.closePath()
    return plate(s,m,t,z,b,24)
  }
  function stud(m,r,x,y,z,sign,n=8){
    const g=new THREE.LatheGeometry([[r,0],[r*.92,r*.42],[r*.62,r*.68],[0,r*.76]].map(a=>new THREE.Vector2(...a)),n)
    const o=add(g,m,x,y,z)
    o.rotation.x=sign*pi/2;return o
  }
  function head(m,r,x,y,z,sign){
    const g=new THREE.LatheGeometry([[r,0],[r,.6*r],[.83*r,.78*r],[0,.78*r]].map(a=>new THREE.Vector2(...a)),6)
    const o=add(g,m,x,y,z)
    o.rotation.x=sign*pi/2
  }

  // Broad tapered legs cast with an arched through-opening.
  const w=new THREE.Shape(),R=1.488,X=R*Math.sin(.813),Y=h-R*Math.cos(.813)
  w.absarc(0,h,R,-pi/2-.813,-pi/2+.813,false)
  w.bezierCurveTo(X-.028,Y-.185,.847,1.358,.872,1.094)
  w.lineTo(.988,.188);w.lineTo(.628,.188);w.lineTo(.516,.58)
  w.bezierCurveTo(.458,.79,.285,.843,0,.843)
  w.bezierCurveTo(-.285,.843,-.458,.79,-.516,.58)
  w.lineTo(-.628,.188);w.lineTo(-.988,.188);w.lineTo(-.872,1.094)
  w.bezierCurveTo(-.847,1.358,-X+.028,Y-.185,-X,Y)
  w.closePath()
  const holes=[[-.606,1.082,.125],[0,1.017,.063],[.606,1.082,.125]]
  for(const [x,y,r] of holes){
    const path=new THREE.Path()
    path.absarc(x,y,r,0,tau,false)
    w.holes.push(path)
  }
  plate(w,web,.137,0,.009,16)

  // Flanges smoothly follow both edges of the load bearing arch.
  const arch=new THREE.Shape()
  arch.moveTo(-.643,.185);arch.lineTo(-.536,.591)
  arch.bezierCurveTo(-.475,.812,-.275,.865,0,.865)
  arch.bezierCurveTo(.275,.865,.475,.812,.536,.591)
  arch.lineTo(.643,.185);arch.lineTo(.579,.185);arch.lineTo(.463,.565)
  arch.bezierCurveTo(.399,.755,.236,.788,0,.788)
  arch.bezierCurveTo(-.236,.788,-.399,.755,-.463,.565)
  arch.lineTo(-.579,.185);arch.closePath()
  plate(arch,enamel,.343,0,.012)
  for(const s of [-1,1]){
    const contour=new THREE.Shape()
    contour.moveTo(s*1.02,.202);contour.lineTo(s*.9,1.095)
    contour.bezierCurveTo(s*.882,1.289,s*1.115,1.544,s*1.134,1.66)
    contour.lineTo(s*1.031,1.596)
    contour.bezierCurveTo(s*1.003,1.449,s*.804,1.324,s*.824,1.078)
    contour.lineTo(s*.935,.202);contour.closePath()
    plate(contour,enamel,.365,0,.013)
    // Inset rib up the shin and double-row calf fasteners.
    strip([[s*.765,.211],[s*.611,.854],[s*.67,.908],[s*.846,.214]],light,.192)
    for(const face of [-1,1]){
      for(const j of [1.5,2.5,3.5]){
        const y=.314+.164*j
        stud(steel,.029,s*(.79-j*.041),y,face*.094,face)
      }
      stud(copper,.025,s*.326,.963,face*.067,face)
      stud(copper,.025,s*.327,1.09,face*.067,face)
    }
    // Flared plinth, transverse steel shear keys and four foundation studs.
    const x=.811*s
    slab(dark,.666,.084,.727,x,.042,0,.018)
    slab(steel,.656,.03,.708,x,.091,0,.011)
    slab(enamel,.49,.078,.478,x,.143,0,.018)
    slab(light,.489,.038,.469,x,.191,0,.011)
    slab(enamel,.454,.05,.442,x,.224,0,.011)
    for(const dx of [-1,1])for(const dz of [-1,1]){
      const xx=x+dx*.246,zz=dz*.274
      cyl(copper,.052,.014,xx,.112,zz)
      cyl(steel,.046,.043,xx,.14,zz,6)
      cyl(bright,.039,.01,xx,.166,zz,6)
      cyl(dark,.022,.024,xx,.178,zz,12)
    }
    for(const face of [-1,1]){
      // Web-facing triangular gusset on each foot.
      const brace=strip([[0,.208],[.213,.208],[.213,.244],[.115,.379],[.086,.484],[0,.484]],dark,.053)
      brace.rotation.y=-face*pi/2
      brace.position.x=s*.765+face*.0195
      brace.position.z=face*.046
    }
  }
  // Bored castings have raised rims and continuous inner iron sleeves.
  for(const [x,y,r] of holes){
    const sleeve=new THREE.Shape()
    sleeve.absarc(x,y,r+.026,0,tau,false)
    const bore=new THREE.Path()
    bore.absarc(x,y,r-.011,0,tau,true)
    sleeve.holes.push(bore)
    plate(sleeve,enamel,.188,0,.006,15)
    for(const side of [-1,1])bead(r<.09?copper:light,r+.009,.015,x,y,.094*side)
  }

  // Curved load spreader, rolled outer lips and replaceable friction lining.
  flange(1.455,1.532,.867,.406,dark)
  flange(1.394,1.489,.884,.55,red)
  flange(1.361,1.397,.873,.544,steel)
  flange(seat+.004,1.365,.853,.506,tar,0,.004)
  for(const side of [-1,1]){
    flange(1.414,1.482,.881,.027,oxide,side*.273,.003)
    for(let k=-8;k<=8;k++){
      const a=k*.103
      stud(k%4===0?brass:steel,.025,1.449*Math.sin(a),h-1.449*Math.cos(a),side*.286,side)
    }
  }
  // Strap eyes straddle each upturned end. Exposed pins take retaining bands.
  for(const s of [-1,1]){
    const x=s*1.17,y=1.791
    for(const face of [-1,1]){
      const z=face*.213
      const lug=new THREE.Shape()
      lug.moveTo(s*1.006,1.609);lug.lineTo(s*1.107,1.605);lug.lineTo(s*1.237,1.751)
      lug.bezierCurveTo(s*1.304,1.842,s*1.16,1.935,s*1.105,1.833)
      lug.lineTo(s*1.035,1.727);lug.closePath()
      plate(lug,red,.08,z,.01,8)
      disk(oxide,.07,.016,x,y,face*.256)
      disk(copper,.052,.023,x,y,face*.273)
      head(brass,.041,x,y,.283*face,face)
    }
    disk(steel,.042,.44,x,y,0)
    disk(dark,.052,.292,x,y,0)
    for(const face of [-1,1])disk(copper,.056,.022,x,y,.147*face)
  }

  const merged=new THREE.Group(), batches=new Map()
  root.updateMatrixWorld(true)
  root.traverse(o=>{
    if(!o.isMesh)return
    const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
    g.applyMatrix4(o.matrixWorld)
    if(!batches.has(o.material))batches.set(o.material,[])
    batches.get(o.material).push(g)
  })
  for(const [material,geos] of batches)merged.add(new THREE.Mesh(mergeGeometries(geos),material))
  merged.name='Cast tank support legs with curved bearing'
  return merged
}
