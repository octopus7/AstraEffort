import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export const view = [.52,1.06,1]

// Top-mounted tank manway. 600 mm clear bore, lower flange seats at y = 0.
export function createProp(){
  const root=new THREE.Group(), pi=Math.PI, turn=pi*2
  const material=(name,color,metalness,roughness)=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness})
  const collar=material('Petrol green collar',0x285a5d,.44,.47)
  const steel=material('Blued iron',0x3a4c56,.65,.49)
  const rim=material('Exposed steel faces',0x83908e,.72,.37)
  const seal=material('Tarred fibre gasket',0x241d19,.16,.8)
  const oxide=material('Oxblood hinge castings',0x81372b,.47,.47)
  const red=material('Vermilion raised cover',0xb64832,.34,.49)
  const lip=material('Worn red enamel',0xc45b3b,.46,.44)
  const bronze=material('Oiled bronze',0x96602e,.63,.44)
  const brass=material('Cast brass',0xd69a49,.69,.35)
  const bright=material('Rubbed brass',0xf1c173,.72,.32)
  const cream=material('Old ivory lining',0xf6ddaa,.31,.46)
  const black=material('Darkened iron pins',0x2b3438,.64,.48)

  // Fine concentric brush marks and minute rust freckles on the crown.
  function brushedCoat(){
    if(typeof document==='undefined')return null
    const c=document.createElement('canvas'),d=c.getContext('2d')
    c.width=c.height=768
    d.fillStyle='#fffefd';d.fillRect(0,0,768,768);d.translate(384,384)
    let seed=199
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
    for(let j=0;j<2300;j++){
      let a=random()*turn,r=random()*378
      d.beginPath()
      d.strokeStyle='rgba(98,62,48,'+(.015+random()*.073)+')'
      d.lineWidth=.5+random()*2.6
      d.arc(0,0,r,a,a+.025+random()*.85);d.stroke()
    }
    for(let j=0;j<430;j++){
      const a=random()*turn
      const r=[352,318,284,269,213,169,358*random()][j%7]
      let x=r*Math.cos(a),y=r*Math.sin(a)
      for(let t=0;t<16;t++){
        const off=(random()-.5)*12
        d.fillStyle=random()>.22?'rgba(70,42,23,.28)':'rgba(242,202,146,.43)'
        d.fillRect(x+off*Math.cos(a)+random()*6,y+off*Math.sin(a)+random()*6,random()*2.8,random()*1.7)
      }
    }
    const tex=new THREE.CanvasTexture(c)
    tex.colorSpace=THREE.SRGBColorSpace
    return tex
  }
  red.map=brushedCoat()
  function add(g,m,x=0,y=0,z=0,parent=root){
    const o=new THREE.Mesh(g,m)
    o.position.set(x,y,z);parent.add(o)
    return o
  }
  function section(m,p,n=80){
    const g=new THREE.LatheGeometry(p.map(([r,y])=>new THREE.Vector2(r,y)),n)
    if(m.map){
      const pos=g.attributes.position,uv=g.attributes.uv
      for(let j=0;j<pos.count;j++)uv.setXY(j,.5+pos.getX(j)/.768,.5+pos.getZ(j)/.768)
    }
    add(g,m)
  }
  const cyl=(m,r,h,x,y,z,parent=root,n=16,top=r)=>add(new THREE.CylinderGeometry(top,r,h,n),m,x,y,z,parent)
  const axle=(m,r,w,x,y,z,p,n=20)=>{
    const a=cyl(m,r,w,x,y,z,p,n)
    a.rotation.z=-pi/2; return a
  }
  const box=(m,w,h,d,x,y,z,p,b=.004)=>add(new RoundedBoxGeometry(w,h,d,1,b),m,x,y,z,p)
  const bead=(m,r,t,y,n=72)=>add(new THREE.TorusGeometry(r,t,6,n),m,0,y,0).rotation.x=pi/2
  function tab(m,outline,w,x,p=root,b=.004){
    const s=new THREE.Shape(outline.map(([z,y])=>new THREE.Vector2(-z,y)))
    s.closePath()
    const g=new THREE.ExtrudeGeometry(s,{depth:w-b*2,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:1,curveSegments:1})
    g.rotateY(pi/2)
    return add(g,m,x-w/2+b,0,0,p)
  }
  function rotate(a){
    const p=new THREE.Group()
    p.rotation.y=a;root.add(p);return p
  }
  function cap(m,r,h,x,y,z,p=root){
    const g=new THREE.LatheGeometry([[r*.88,0],[r,h*.14],[r,h*.8],[r*.83,h],[0,h]].map(t=>new THREE.Vector2(...t)),6)
    add(g,m,x,y,z,p)
  }
  // Open neck beneath the cover, with a flared seat, broad foot and turned edges.
  section(collar,[[.30,0],[.449,0],[.46,.009],[.46,.037],[.451,.045],[.359,.045],[.349,.054],[.337,.076],[.337,.134],[.345,.146],[.37,.151],[.374,.158],[.374,.177],[.368,.182],[.3,.182],[.3,0]])
  section(rim,[[.46,.013],[.462,.015],[.462,.024],[.46,.026]])
  bead(steel,.344,.007,.064)
  bead(rim,.341,.005,.133)
  for(let k=0;k<18;k++){
    const p=rotate(turn*(k+.5)/18)
    cyl(steel,.027,.008,0,.049,.413,p,12)
    cap(rim,.020,.019,0,.052,.413,p)
    cyl(black,.010,.009,0,.073,.413,p,10)
  }
  section(seal,[[.299,.179],[.366,.179],[.37,.184],[.37,.195],[.367,.2],[.299,.2],[.299,.179]])
  section(steel,[[.299,.172],[.299,.161],[.323,.141],[.323,.074],[.299,.061],[.299,.006]])

  // Stamped lid and two-colour rolled rim.
  section(oxide,[[0,.196],[.363,.196],[.376,.201],[.377,.216],[.37,.223],[.296,.228],[0,.228]])
  section(red,[[.372,.213],[.372,.225],[.363,.232],[.327,.232],[.31,.236],[.299,.246],[.286,.252],[.269,.253],[.244,.261],[.201,.27],[.148,.275],[.071,.277],[0,.277]])
  bead(lip,.366,.006,.228)
  section(cream,[[.302,.245],[.299,.248],[.289,.2528],[.286,.2529]])
  bead(oxide,.268,.005,.254)
  bead(lip,.258,.004,.258)
  // Cast knuckle on the rear. Two lugs on the cap straddle a bronze sleeve.
  const hy=.203,hz=-.397
  tab(collar,[[-.325,.089],[-.346,.079],[-.387,.106],[-.426,.176],[-.422,.219],[-.382,.233],[-.338,.169]],.099,0)
  axle(steel,.051,.116,0,hy,hz,root,24)
  axle(bronze,.025,.344,0,hy,hz,root,20)
  for(const s of [-1,1]){
    const x=s*.107
    axle(brass,.046,.014,s*.065,hy,hz)
    axle(oxide,.048,.075,x,hy,hz)
    // Tapered strap curves from the hinge to the dome.
    tab(oxide,[[-.40,.225],[-.388,.18],[-.354,.213],[-.242,.247],[-.246,.272],[-.296,.269],[-.355,.25]],.066,x)
    box(lip,.071,.019,.094,x,.264,-.264,root,.008).rotation.x=-.165
    cyl(brass,.018,.014,x,.277,-.245,root,12)
    cyl(brass,.015,.012,x,.272,-.295,root,12)
    axle(rim,.036,.009,s*.149,hy,hz)
    axle(brass,.03,.024,s*.164,hy,hz,root,8)
    axle(bright,.013,.006,s*.177,hy,hz)
  }

  // Five slotted clevises with bronze butterfly nuts on hinged steel eyebolts.
  const wingProfile=[[.013,0],[.032,.001],[.052,.017],[.055,.031],[.049,.04],[.038,.04],[.019,.022],[.014,.019]]
  for(const deg of [0,56,113,-113,-56]){
    const p=rotate(deg*pi/180)
    for(const sign of [-1,1]){
      tab(steel,[[.326,.084],[.353,.081],[.413,.096],[.424,.118],[.414,.14],[.367,.156],[.331,.143]],.024,.031*sign,p,.003)
      axle(bronze,.019,.01,sign*.048,.118,.402,p,10)
      tab(oxide,[[.322,.212],[.327,.238],[.37,.252],[.419,.252],[.426,.244],[.426,.216],[.41,.207]],.027,.031*sign,p,.003)
    }
    axle(rim,.023,.036,0,.118,.402,p,16)
    cyl(rim,.014,.192,0,.217,.402,p,12)
    cyl(bronze,.039,.01,0,.261,.402,p,16)
    cyl(brass,.025,.03,0,.28,.402,p,16,.021)
    cyl(black,.0145,.022,0,.303,.402,p,12)
    for(let i=0;i<3;i++)
      cyl(rim,.015,.0025,0,.296+i*.006,.402,p,12)
    for(const sign of [-1,1]){
      const s=new THREE.Shape(wingProfile.map(([x,y])=>new THREE.Vector2(sign*x,y)))
      s.closePath()
      const shape=new THREE.ExtrudeGeometry(s,{depth:.01,bevelThickness:.003,bevelSize:.003,bevelSegments:1})
      add(shape,brass,0,.27,.397,p)
    }
  }
  // A forged D handle with a burnished central grip and pinned saddle feet.
  for(const sign of [-1,1]){
    const x=sign*.145
    box(oxide,.08,.02,.134,x,.276,0,root,.009)
    box(steel,.067,.019,.118,x,.29,0,root,.008)
    for(const tail of [-1,1])cap(brass,.012,.011,x,.299,.04*tail)
    cyl(bronze,.024,.023,x,.308,0,root,16)
    cyl(brass,.019,.05,x,.336,0,root,16)
    const curve=new THREE.CatmullRomCurve3([[x,.35,0],[x,.375,0],[sign*.132,.392,0],[sign*.117,.396,0],[sign*.09,.396,0]].map(t=>new THREE.Vector3(...t)))
    add(new THREE.TubeGeometry(curve,10,.019,12,false),brass)
    axle(bright,.029,.018,sign*.094,.396,0,root,20)
    axle(bronze,.026,.012,sign*.079,.396,0,root,20)
  }
  axle(brass,.024,.154,0,.396,0,root,24)
  for(let i=-4;i<=4;i++)axle(bright,.0246,.003,i*.015,.396,0,root,20)

  const out=new THREE.Group(), bins=new Map()
  root.updateMatrixWorld(true)
  root.traverse(o=>{
    if(!o.isMesh)return
    const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
    g.applyMatrix4(o.matrixWorld)
    if(!bins.has(o.material))bins.set(o.material,[])
    bins.get(o.material).push(g)
  })
  for(const [m,bin] of bins)out.add(new THREE.Mesh(mergeGeometries(bin),m))
  out.name='Five-dog tank inspection hatch'
  return out
}
