import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export const view=[.407,.46,1]

export function createProp(){
  // Hardware laid out in mm. +Z faces the street. The lining suits a 40 mm door.
  const result=new THREE.Group(), batches=new Map(), pi=Math.PI
  const mat=(name,color,metalness=.55,roughness=.42)=>Object.assign(new THREE.MeshStandardMaterial({color,metalness,roughness}),{name})
  const aged=mat('Aged cast bronze',0x915423,.68)
  const gold=mat('Hand burnished brass',0xe2a342,.73,.34)
  const gleam=mat('Rubbed brass edges',0xffcf72,.74,.27)
  const low=mat('Bronze in the recesses',0x5d3924,.45,.54)
  const enamel=mat('Bottle green fired enamel',0x135554,.23,.33)
  const teal=mat('Raised green ornament',0x377b72,.38)
  const throat=mat('Oxidised iron lining',0x29393b,.5,.54)
  const rim=mat('Rear blackened bronze',0x645039,.61,.57)
  const ink=mat('Recess shadows',0x302b24,.1,.74)
  const vellum=mat('Laid cream paper',0xd5c397,0,.92)
  const paper=mat('Envelope inside folds',0xb99a69,0,.91)
  const crease=mat('Envelope fold shadow',0x846447,0,.97)
  const wax=mat('Vermilion sealing wax',0xad241e,.09,.37)
  const seal=mat('High points of the seal',0xe65833,.12,.34)
  let frame=new THREE.Matrix4()
  function place(x,y,z,rx,ry,rz,fn){
    const prev=frame
    frame=frame.clone().multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')).setPosition(x,y,z))
    fn()
    frame=prev
  }
  function add(m,g,x=0,y=0,z=0,rx=0,ry=0,rz=0){
    const t=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz)).setPosition(x,y,z)
    g.applyMatrix4(frame.clone().multiply(t))
    g.deleteAttribute('uv')
    if(!batches.has(m))batches.set(m,[])
    batches.get(m).push(g.index?g.toNonIndexed():g)
  }
  function box(m,w,h,d,x,y,z,r=0,a=0) {
    add(m,r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),x,y,z,0,0,a)
  }
  function button(m,r,d,x,y,z,t=r,n=24){add(m,new THREE.CylinderGeometry(t,r,d,n),x,y,z,pi/2)}
  function molding(m,r,h,x,y,z,n=18){add(m,new THREE.CylinderGeometry(r,r,h,n),x,y,z,0,0,pi/2)}
  function ring(m,r,t,x,y,z,n=32){add(m,new THREE.TorusGeometry(r,t,7,n),x,y,z)}
  function rect(w,h,r,cx=0,cy=59){
    const x=cx-w/2,y=cy-h/2
    const s=new THREE.Shape()
    s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r)
    s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h)
    s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r)
    s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y)
    return s
  }
  function cast(m,s,z,d,b=0,hole=null,n=5){
    if(hole)s.holes.push(hole)
    const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:!!b,bevelSegments:1,bevelSize:b,bevelThickness:b,curveSegments:n})
    add(m,g,0,0,z)
  }
  function outline(inset){
    const t=1-inset/58
    const s=new THREE.Shape()
    const point=(x,y)=>[x*(1-inset/179),59+(y-59)*t]
    s.moveTo(...point(-173,59))
    for(const f of [1,-1]){
      const p=(x,y)=>point(x*f,f===1?y:118-y)
      s.bezierCurveTo(...p(-172,78),...p(-154,76),...p(-150,87))
      s.lineTo(...p(-150,93))
      s.quadraticCurveTo(...p(-135,94),...p(-135,105))
      s.lineTo(...p(-71,105))
      if(f===1){
        s.bezierCurveTo(...p(-36,105),...p(-39,134),...p(0,134))
        s.bezierCurveTo(...p(39,134),...p(36,105),...p(71,105))
      }else{
        s.bezierCurveTo(...p(-31,105),...p(-29,116),...p(0,116))
        s.bezierCurveTo(...p(29,116),...p(31,105),...p(71,105))
      }
      s.lineTo(...p(135,105))
      s.quadraticCurveTo(...p(135,94),...p(150,93))
      s.lineTo(...p(150,87))
      s.bezierCurveTo(...p(154,76),...p(172,78),...p(173,59))
    }
    s.closePath()
    return s
  }
  // A hollow four-sided sleeve carries through to the indoor escutcheon.
  cast(throat,rect(240,56,4),-40,44,0,rect(231,47,3))
  cast(rim,rect(287,74,12),-44,3.5,.8,rect(229,46,3))
  cast(aged,rect(248,63,7),-45.8,2,.8,rect(228,45,4))
  cast(ink,rect(289,75,12),-41,1,0,rect(233,47,3))
  cast(low,outline(0),1.5,3.5,1.5,rect(232,49,4),7)
  cast(gold,outline(2.5),5,3,1.2,rect(232,49,4),7)
  cast(aged,outline(5.5),8,1.9,.8,rect(232,49,4),7)
  cast(enamel,outline(7),9.5,1.9,.75,rect(232,49,4),7)
  // Flat and ogee returns around the throat, worn bright where the paper rubs.
  cast(low,rect(251,67,8),11.4,2,1.2,rect(230,47,3))
  cast(gold,rect(245,61,7),13.4,2.7,1,rect(229,46,3))
  cast(aged,rect(237,54,5),15.9,2.3,.7,rect(227,44.5,3))
  cast(gleam,rect(232,49,4),17.5,1.5,.5,rect(226,44,3))
  box(gold,233,7,14,0,33,20,2.1)
  molding(gleam,2,232,0,34,26)
  box(aged,212,3,8,0,28.5,18,1)

  function bolt(x,y,z,angle){
    place(x,y,z,0,0,angle,()=>{
      button(low,6.1,1.8,0,0,0)
      button(gold,5.15,2.9,0,0,1.15,4.23,18)
      box(ink,8.3,1.27,.46,0,0,2.68,.17)
    })
  }
  for(const s of [-1,1]){
    for(const y of [33,85])bolt(133*s,y,12.6,.48*s+(y-59)*.023)
    place(133*s,59,-44,0,pi,0,()=>bolt(0,0,0,s*.6))
    const x=145*s
    button(low,14.1,1.6,x,59,12.8)
    button(teal,12.2,2,x,59,14.1)
    ring(gold,13.1,1.21,x,59,14.6)
    for(let i=0;i<8;i++){
      const a=i*pi/4
      place(x-7.95*Math.sin(a),59+7.95*Math.cos(a),15,0,0,a,()=>{
        const g=new THREE.SphereGeometry(1,8,5)
        g.scale(1.88,3.54,1.62);add(gleam,g)
      })
    }
    button(gold,4.8,3,x,59,16,3.8,12)
    button(aged,2.5,.8,x,59,17.5,2.1,12)
    for(const [x,y,w] of [[71,95,76],[50,98.45,36],[40,102,16]])
      box(y===95?gold:teal,w,2.1,1.8,s*x,y,12.8,.61,s*-.03)
    for(const x of [49,74,99])box(aged,5,5,1.7,x*s,23.5,12.6,.68,pi/4)
  }
  // Recessed winged letter on the arched crown.
  box(low,46,25,2.4,0,107.1,12.7,1.1)
  box(gold,43,22,2.6,0,107.1,14.5,1.1)
  for(const s of [-1,1]) {
    box(low,23.64,1.93,.78,10.18*s,111.48,15.95,.32,.563*s)
    box(aged,19.41,1.45,.78,12.47*s,101.78,15.95,.31,-.54*s)
  }
  button(aged,3.27,1.2,0,105.9,16.5,2.79,10)
  box(teal,53,2,2,0,18.7,12.4,.88)
  for(const s of [-1,1])button(gold,2,1.8,32*s,19.7,12.6)
  // A segmented hinge and a swinging gravity flap inside the opening.
  box(low,229,8,8,0,84,17,1.1)
  molding(low,3.3,240,0,84,22)
  for(let k=0;k<7;k++){
    const x=(k-3)*33
    molding(k%2?gold:aged,4.36,32,x,84,22)
    for(const i of [-1,1])molding(gleam,4.56,1.3,x+i*14.33,84,22)
  }
  for(const s of [-1,1]){
    box(aged,7.8,14,9,118*s,83,20,1.7)
    molding(gold,5.1,3,s*122,84,22)
  }
  place(0,81,17,1.066,0,0,()=>{
    box(aged,222,43,3.2,0,-21,0,1.2)
    box(enamel,211,34,2,0,-21,1.7,.79)
    box(gold,208,3,1.8,0,-35.5,3,.8)
    for(const s of [-1,1])for(let j=0;j<3;j++)box(teal,72-7*j,2.2,1.2,64*s,-13-6*j,3,.43)
    molding(gold,2.5,219,0,-42,0)
  })

  // A single folded and sealed letter holds the flap ajar.
  place(-14,47.7,21,-1.282,-.093,0,()=>{
    box(paper,152,95,1.65,0,0,0,.65)
    const polygon=(m,coords,z,d)=>cast(m,new THREE.Shape(coords.map(p=>new THREE.Vector2(...p))),z,d)
    for(const s of [-1,1])polygon(vellum,[[75.6*s,47],[75.6*s,-47],[0,-1]],.77,.22)
    polygon(crease,[[-75.5,47],[75.5,47],[0,-7]],.86,.25)
    polygon(paper,[[-75.5,47],[75.5,47],[0,-5.6]],1,.3)
    polygon(crease,[[-75.5,-47],[75.5,-47],[0,10.6]],.91,.44)
    polygon(vellum,[[-75.5,-47],[75.5,-47],[0,7.6]],1.24,.42)
    button(wax,9.55,1.86,0,.41,2.38,8.68,12)
    ring(seal,6.51,.69,0,.4,3.27,18)
    for(let i=0;i<4;i++){
      const a=i*pi/2
      box(seal,2.31,2.31,.75,2.74*Math.sin(a),.4+2.74*Math.cos(a),3.35,.28,pi/4)
    }
  })
  for(const [m,parts] of batches)result.add(new THREE.Mesh(mergeGeometries(parts),m))
  const bounds=new THREE.Box3().setFromObject(result,true),center=bounds.getCenter(new THREE.Vector3())
  for(const mesh of result.children)mesh.geometry.translate(-center.x,-bounds.min.y,-center.z).scale(.001,.001,.001)
  return result
}
