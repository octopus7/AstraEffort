import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export const view = [.39,.285,1]

// Shopfront fascia, 4 m bay on X, .943 m high, .292 m deep. Ends cut at +/-2 m, +Z faces the street.
// Bottom of the console drops is Y=0. The blank central field accepts a sign painter's artwork.
export function createProp(){
  const root=new THREE.Group()
  root.name='Shopfront lettering fascia'
  const group=name=>{const g=new THREE.Group();g.name=name;root.add(g);return g}
  const frame=group('Carcase and rear fixings'), trim=group('Cornice and sill'), field=group('Recessed sign panel'), ends=group('Carved end consoles')
  const buckets=new Map(), pi=Math.PI
  const mat=(name,color,roughness=.61,metalness=.04)=>Object.assign(new THREE.MeshStandardMaterial({color,roughness,metalness}),{name})
  const teal=mat('Shopfront teal paint',0x255052,.49), pine=mat('Bottle green mouldings',0x184145,.47)
  const clean=mat('Worn green arrises',0x437670,.48), dark=mat('Glazed recess shade',0x162f33,.68)
  const cream=mat('Old ivory paint',0xe9c890), back=mat('Walnut mounting rails',0x805036)
  const oak=mat('Oiled oak staves',0xaa6844), honey=mat('Exposed timber',0xc89057)
  const claret=mat('Oxblood lacquer',0x853627,.48), shadow=mat('Dark grain',0x50352a)
  const gold=mat('Gilded fillet',0xeab258,.38,.57), brass=mat('Aged brass',0xb57532,.42,.62)
  const bright=mat('Polished rosette edges',0xffcf76,.3,.65)
  const bronze=mat('Oxide in the casting',0x623e23,.54,.43), iron=mat('Forged mounting straps',0x39484c,.54,.54)
  const copper=mat('Copper weather cap',0x6d9181,.52,.46)
  const enamel=mat('Brushed teal lettering ground',0x255052,.48)
  // The lettering bed is one uninterrupted, independently UV-mapped surface.
  let seed=129
  const rng=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  if(typeof document!=='undefined'){
    const canvas=document.createElement('canvas')
    canvas.width=1536;canvas.height=256
    const c=canvas.getContext('2d')
    const wash=c.createLinearGradient(0,0,0,256)
    wash.addColorStop(0,'#1b393b');wash.addColorStop(.19,'#255052');wash.addColorStop(.75,'#2a5958');wash.addColorStop(1,'#214343')
    c.fillStyle=wash;c.fillRect(0,0,1536,256)
    for(let i=0;i<1900;i++){
      const x=rng()*1760-230,y=rng()*256,w=rng()*295+4
      c.strokeStyle=rng()<.55?'rgba(148,170,136,.08)':'rgba(13,33,36,.13)'
      c.lineWidth=.35+rng()*.8
      c.beginPath();c.moveTo(x,y)
      c.bezierCurveTo(x+w*.32,y-1.2*rng(),x+w*.6,y+1.2*rng(),x+w,y)
      c.stroke()
    }
    const map=new THREE.CanvasTexture(canvas)
    map.name='Horizontal brush grain';map.colorSpace=THREE.SRGBColorSpace
    enamel.color.set(0xffffff);enamel.map=map
  }
  function add(parent,m,g,x=0,y=0,z=0,ax=0,ay=0,az=0){
    const t=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(ax,ay,az)).setPosition(x,y,z)
    g.applyMatrix4(t)
    if(!buckets.has(parent))buckets.set(parent,new Map())
    const list=buckets.get(parent)
    if(!list.has(m))list.set(m,[])
    list.get(m).push(g.index?g.toNonIndexed():g)
  }
  const box=(p,m,x,y,z,w,h,d,r=0,ax=0,az=0)=>add(p,m,r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),x,y,z,ax,0,az)
  const disc=(p,m,x,y,z,r,h,t=r,n=24)=>add(p,m,new THREE.CylinderGeometry(t,r,h,n),x,y,z,pi/2)
  const torus=(p,m,x,y,z,r,t)=>add(p,m,new THREE.TorusGeometry(r,t,6,32),x,y,z)
  function screw(p,x,y,z,r,angle,face=1){
    disc(p,bronze,x,y,z,r*1.2,.007,r*1.2,12)
    disc(p,brass,x,y,z+.004*face,r,.006,r,12)
    box(p,shadow,x,y,z+.0073*face,1.47*r,.206*r,.001,0,0,angle)
  }
  function extrusion(p,m,s,d,b,x,y,z,ax=0,ay=0){
    const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:!!b,bevelThickness:b,bevelSize:b,bevelSegments:1,curveSegments:5})
    // Scale the outline UVs into local metre units, also on the returns.
    const a=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv
    for(let i=0;i<a.count;i++){
      const X=a.getX(i),Y=a.getY(i),Z=a.getZ(i)
      if(Math.abs(n.getZ(i))>.55)uv.setXY(i,X,Y)
      else if(Math.abs(n.getX(i))>.55)uv.setXY(i,Z,Y)
      else uv.setXY(i,X,Z)
    }
    add(p,m,g,x,y,z,ax,ay)
  }
  // Tongue and groove backing boards, with two pairs of keyhole straps for hanging.
  box(frame,shadow,0,.478,-.068,4,.699,.06)
  for(let i=0;i<6;i++){
    const y=.185+.117*i
    box(frame,i===1||i===4?oak:back,0,y,-.101,4,.113,.041,.0035)
    for(let j=0;j<13;j++){
      const x=rng()*3.48-1.74
      box(frame,j%5?back:honey,x,y+.095*(rng()-.5),-.1217,.02+rng()*.29,.001+rng()*.002,.0008)
    }
  }
  for(const x of [-1.764,-.75,.75,1.764]){
    box(frame,iron,x,.482,-.129,.074,.586,.019,.006)
    for(const y of [.219,.477,.736])screw(frame,x,y,-.139,.012,.34+x*y,-1)
    disc(frame,dark,x,.606,-.139,.021,.003)
    box(frame,dark,x,.627,-.14,.021,.046,.0032,.001)
    disc(frame,dark,x,.648,-.14,.0105,.003)
  }

  // Concave quadrant cuts leave room for small brass stops in the frame corners.
  function outline(w,h,r){
    const x=w/2,y=h/2,s=new THREE.Shape()
    s.moveTo(-x+r,-y);s.lineTo(x-r,-y)
    s.absarc(x,-y,r,pi,pi/2,true);s.lineTo(x,y-r)
    s.absarc(x,y,r,-pi/2,-pi,true);s.lineTo(-x+r,y)
    s.absarc(-x,y,r,0,-pi/2,true);s.lineTo(-x,-y+r)
    s.absarc(-x,-y,r,pi/2,0,true)
    s.closePath()
    return s
  }
  const cy=.459
  box(field,dark,0,cy,-.031,3.465,.571,.06,.005)
  box(field,enamel,0,cy,-.005,3.312,.53,.031)
  function border(m,w,h,r,t,z,d,b){
    const outer=outline(w,h,r)
    outer.holes.push(outline(w-2*t,h-2*t,r+t*.33))
    extrusion(field,m,outer,d,b,0,cy,z)
  }
  border(clean,3.345,.552,.069,.042,.009,.022,.003)
  border(gold,3.264,.473,.087,.011,.022,.012,.0018)
  border(dark,3.235,.444,.089,.011,.011,.006,.0015)
  border(gold,3.159,.376,.077,.0047,.0107,.0011,0)
  for(const s of [-1,1]){
    for(const v of [-1,1]){
      const x=s*1.585,y=cy+v*.196
      disc(field,brass,x,y,.032,.014,.009,.011,12)
    }
  }

  // Full-width stepped crown and weathering cap. Longitudinal cuts end at the bay planes.
  function rail(m,y,h,z0,z1,r=0){box(trim,m,0,y,(z0+z1)*.5,4,h,z1-z0,r)}
  rail(pine,.734,.071,-.093,.05,.006)
  rail(brass,.711,.014,.043,.071,.003)
  rail(gold,.733,.022,.043,.069,.005)
  rail(dark,.786,.068,-.05,.035)
  for(let i=0;i<31;i++){
    const x=(i-15)*.126
    box(trim,teal,x,.787,.046,.071,.069,.06,.004)
    box(trim,clean,x,.8,.079,.071,.029,.008,.002)
  }
  rail(teal,.84,.048,-.139,.116,.006)
  rail(cream,.866,.019,-.132,.125,.0035)
  rail(pine,.893,.045,-.143,.137,.007)
  box(trim,copper,0,.922,0,4,.018,.29,.004,.052)
  rail(copper,.904,.023,.131,.145,.004)
  for(const x of [-1.433,-.48,.48,1.433])box(trim,clean,x,.932,0,.018,.007,.288,.002,.052)
  rail(pine,.177,.051,-.115,.067,.006)
  rail(clean,.148,.02,-.096,.055,.003)
  rail(gold,.191,.012,.065,.076,.003)
  rail(teal,.126,.028,-.131,.023,.005)
  rail(dark,.114,.015,-.104,.009,.004)
  // Hand-worn flecks constrained to the long lower edge.
  for(let i=0;i<29;i++){
    box(trim,i%4?brass:honey,-1.56+rng()*3.12,.149+rng()*.005,.0552,.005+rng()*.026,.0012+rng()*.0023,.0008)
  }

  function rosette(x,y){
    disc(ends,bronze,x,y,.084,.127,.02,.125,36)
    disc(ends,claret,x,y,.099,.112,.013,.109,36)
    torus(ends,gold,x,y,.104,.113,.0078)
    torus(ends,brass,x,y,.108,.089,.0037)
    for(let i=0;i<10;i++){
      const a=i*2*pi/10, sn=Math.sin(a),cs=Math.cos(a)
      const lobe=new THREE.SphereGeometry(1,10,6)
      lobe.scale(.0155,.033,.013)
      add(ends,i%2?gold:bright,lobe,x-.053*sn,y+.053*cs,.111,0,0,a)
      box(ends,brass,x-.059*sn,y+.059*cs,.124,.0026,.027,.001,0,0,a)
    }
    disc(ends,bronze,x,y,.118,.035,.017,.031)
    disc(ends,gold,x,y,.128,.027,.016,.019,12)
    disc(ends,bright,x,y,.138,.014,.006,.012,8)
  }
  for(const s of [-1,1]){
    const x=1.801*s
    // The swept S shape is the end profile of the carved support.
    const side=new THREE.Shape()
    side.moveTo(.115,.01);side.lineTo(.115,.72);side.lineTo(-.077,.72)
    side.lineTo(-.077,.324)
    side.bezierCurveTo(-.071,.24,.033,.216,.014,.143)
    side.bezierCurveTo(-.006,.089,-.041,.061,.011,.01)
    side.closePath()
    extrusion(ends,pine,side,.286,.009,x-.143,0,0,0,pi/2)
    box(ends,teal,x,.447,.06,.303,.369,.047,.013)
    for(const side of [-1,1]){
      box(ends,clean,x+.145*side,.46,.083,.021,.427,.017,.005)
      box(ends,gold,x+.155*side,.46,.091,.0054,.405,.007,.002)
    }
    for(const [m,y,z,w,h,d] of [[pine,.045,-.033,.275,.09,.176],[brass,.085,-.029,.278,.017,.179],[clean,.227,.07,.297,.037,.071],[gold,.25,.084,.314,.012,.054],[pine,.663,.073,.328,.047,.056],[brass,.686,.076,.346,.014,.064],[teal,.709,.059,.359,.032,.121]]){
      box(ends,m,x,y,z,w,h,d,.005)
    }
    for(const v of [-1,0,1])box(ends,brass,x+v*.061,.196,.062,.011,.047,.012,.003,.44)
    for(const y of [.292,.612])for(const sign of [-1,1])screw(ends,x+sign*.109,y,.086,.009,.45*sign)
    rosette(x,.454)
  }
  for(const [parent,groups] of buckets)for(const [m,items] of groups){
    const mesh=new THREE.Mesh(mergeGeometries(items),m)
    mesh.name=parent.name+' / '+m.name
    parent.add(mesh)
  }
  const bounds=new THREE.Box3().setFromObject(root,true)
  const middle=bounds.getCenter(new THREE.Vector3())
  root.traverse(n=>{if(n.isMesh)n.geometry.translate(-middle.x,-bounds.min.y,-middle.z)})
  return root
}
