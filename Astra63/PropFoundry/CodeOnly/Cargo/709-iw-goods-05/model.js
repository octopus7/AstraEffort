import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export const view=[1.04,.56,1]

// Two-sided plate glass stillage. 2.52 m longitudinal runners, 1.46 m
// transverse skids. The removable straps and each pane have their own origins.
export function createProp(){
  const pi=Math.PI,V=THREE.Vector3,theta=.258
  const root=new THREE.Group()
  root.name='Oak A-frame for carrying plate glass'
  const group=(name,parent,x=0,y=0,z=0)=>{
    const g=new THREE.Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g
  }
  const mat=(name,color,metalness=.35,roughness=.54)=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness})
  const oak=mat('Honey oak trestles',0xcd884c,.07,.66)
  const elm=mat('Dark skids and stretchers',0x9c633e,.08,.67)
  const rail=mat('Oiled pine battens',0xdeb074,.07,.68)
  const teal=mat('Petrol green angle iron',0x275853,.47,.45)
  const cap=mat('Red lead end plates',0xad4a32,.38,.48)
  const metal=mat('Blued wrought iron',0x3d4b52,.64,.49)
  const steel=mat('Worn nickel pins',0x9ea99e,.73,.37)
  const brass=mat('Polished buckle brass',0xe5ac57,.67,.34)
  const bronze=mat('Cast bronze washers',0x996330,.58,.43)
  const strap=mat('Chestnut harness leather',0x854833,.13,.64)
  const hide=mat('Rubbed saddle leather edging',0xc8814a,.13,.61)
  const felt=mat('Wool felt packing',0x534f45,.04,.91)
  const wax=mat('Waxed linen seam',0xe3c48b,.05,.75)
  const dark=mat('Punched leather holes',0x311f1a,.11,.7)
  const green=mat('Cut green glass edge',0x347e74,.23,.22)
  const glint=mat('Polished bevel of glass',0x98ddcc,.28,.19)
  const glass=mat('Pale bottle glass',0x97e5df,.15,.16)
  glass.transparent=true;glass.opacity=.267;glass.depthWrite=false;glass.side=THREE.DoubleSide
  const face=mat('Window reflections',0xf7fffa,.18,.14)
  face.transparent=true;face.opacity=.84;face.depthWrite=false;face.side=THREE.DoubleSide

  let seed=1900709
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  function canvas(w,h,draw){
    if(typeof document==='undefined')return null
    const c=document.createElement('canvas')
    c.width=w;c.height=h
    draw(c.getContext('2d'),w,h)
    const t=new THREE.CanvasTexture(c)
    t.wrapS=t.wrapT=THREE.RepeatWrapping
    t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t
  }
  const fibres=canvas(768,256,(c,w,h)=>{
    c.fillStyle='#fffbef';c.fillRect(0,0,w,h)
    for(let k=0;k<1050;k++){
      const x=random()*w-125,y=random()*h,d=12+random()**3*495
      c.beginPath();c.moveTo(x,y)
      c.bezierCurveTo(x+d*.34,y+4*Math.sin(y),x+d*.7,y-5,x+d,y+1)
      c.lineWidth=.45+random()*1.65
      c.strokeStyle='rgba(117,49,16,'+(.06+.22*random())+')';c.stroke()
    }
    for(let k=0;k<14;k++){
      const x=w*random(),y=h*random()
      for(let i=0;i<3;i++){
        c.beginPath();c.ellipse(x,y,6+6*i,1+i*1.5,.06,0,2*pi)
        c.strokeStyle='rgba(89,48,32,.22)';c.stroke()
      }
    }
    for(let k=0;k<2400;k++){
      c.fillStyle='rgba(255,251,221,.45)'
      c.fillRect(random()*w,random()*h,random()*11,random())
    }
  })
  for(const m of [oak,elm,rail])m.map=fibres
  // Streaks of reflected sky break up the otherwise clear glazing.
  face.map=canvas(768,512,(c,w,h)=>{
    const g=c.createLinearGradient(0,-.2*h,w,.8*h)
    for(const [loc,a] of [[0,.28],[.19,.04],[.191,.39],[.22,.32],[.221,.06],[.248,.05],[.249,.29],[.38,.16],[.381,.035],[.56,.07],[.561,.24],[.574,.19],[.575,.04],[.735,.08],[.737,.22],[.87,.05],[1,.27]])
      g.addColorStop(loc,'rgba(230,255,255,'+a+')')
    c.fillStyle=g;c.fillRect(0,0,w,h)
    for(let k=0;k<25;k++){
      const x=random()*w
      c.fillStyle='rgba(255,255,255,.04)';c.fillRect(x,0,random()*4,h)
    }
  })
  if(!face.map)face.opacity=.08
  const frame=group('Fixed timber rack and ironwork',root),assemblies=[]

  function add(p,g,m,x=0,y=0,z=0){
    const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.name=m.name;p.add(o);return o
  }
  function block(p,m,w,h,d,x,y,z,b=.006){
    const g=b?new RoundedBoxGeometry(w,h,d,1,b):new THREE.BoxGeometry(w,h,d)
    if(m.map){
      const uv=g.attributes.uv,pos=g.attributes.position,n=g.attributes.normal
      const a=random(),v=random()
      const long=w>=h&&w>=d?0:h>d?1:2
      for(let i=0;i<pos.count;i++){
        const xyz=[pos.getX(i),pos.getY(i),pos.getZ(i)]
        const axis=[Math.abs(n.getX(i)),Math.abs(n.getY(i)),Math.abs(n.getZ(i))]
        const j=axis.indexOf(Math.max(...axis))
        const u=long===j?(long+1)%3:long
        uv.setXY(i,xyz[u]/2.4+a,xyz[3-u-j]/.65+v)
      }
    }
    return add(p,g,m,x,y,z)
  }
  function plank(p,m,a,b,t,d,r=.005){
    const v=new V(...b).sub(new V(...a))
    const o=block(p,m,v.length(),t,d,...new V(...a).addScaledVector(v,.5).toArray(),r)
    o.quaternion.setFromUnitVectors(new V(1,0,0),v.normalize())
    return o
  }
  function round(p,m,r,h,x,y,z,axis='y',n=16){
    const o=add(p,new THREE.CylinderGeometry(r,r,h,n),m,x,y,z)
    if(axis==='x')o.rotation.z=pi/2
    if(axis==='z')o.rotation.x=pi/2
    return o
  }
  function stud(p,x,y,z,axis='z',s=1){
    const offset=axis==='x'?[.011*s,0,0]:axis==='y'?[0,.011*s,0]:[0,0,.011*s]
    round(p,metal,.024,.009,x,y,z,axis,10)
    round(p,brass,.017,.017,x+offset[0],y+offset[1],z+offset[2],axis,6)
  }
  function gusset(points,p,m,x,t=.024){
    const sh=new THREE.Shape(points.map(([z,y])=>new THREE.Vector2(-z,y)))
    sh.closePath()
    const geo=new THREE.ExtrudeGeometry(sh,{depth:t-.006,bevelThickness:.003,bevelSize:.004,bevelSegments:1})
    geo.rotateY(pi/2)
    return add(p,geo,m,x-t/2+.003,0,0)
  }

  // Deep transverse sled feet with clipped noses, bolted longitudinal rails.
  for(const x of [-1.025,0,1.025]){
    gusset([[-.724,.095],[-.654,.006],[.654,.006],[.724,.095],[.724,.122],[-.724,.122]],frame,elm,x,.167)
    block(frame,metal,.176,.019,1.289,x,.0095,0,.004)
    for(const s of [-1,1]){
      block(frame,teal,.186,.075,.131,x,.104,s*.658,.006)
      round(frame,steel,.025,.014,x,.145,s*.674,'y',8)
    }
  }
  for(const s of [-1,1]){
    block(frame,oak,2.52,.157,.185,0,.201,s*.467,.013)
    block(frame,metal,2.49,.022,.178,0,.284,s*.467,.004)
    for(const x of [-1.024,0,1.024]){
      block(frame,teal,.149,.148,.029,x,.207,s*.56,.007)
      stud(frame,x,.203,s*.576,'z',s)
    }
    for(const end of [-1,1]){
      block(frame,cap,.147,.176,.203,end*1.184,.211,s*.467,.009)
      stud(frame,end*1.255,.213,s*.467,'x',end)
      stud(frame,end*1.182,.209,s*.568,'z',s)
    }
  }

  // The inclined local coordinate system follows each glass bed. Local +Z
  // always points away from the rack, local Y runs up its padded face.
  function bed(parent,s,name){
    const g=group(name,parent,0,.255,s*.46)
    g.rotation.order='YXZ';g.rotation.y=s===1?0:pi;g.rotation.x=-theta
    return g
  }
  for(const s of [1,-1]){
    const p=bed(frame,s,s===1?'Front trestles':'Rear trestles')
    for(const x of [-1.034,0,1.034]){
      block(p,oak,.138,1.674,.117,x,.834,0,.011)
      block(p,teal,.155,.205,.134,x,.14,0,.008)
      block(p,teal,.149,.168,.126,x,1.55,0,.007)
      stud(p,x,.179,.067)
      stud(p,x,1.512,.065)
    }
    for(const h of [.265,.858,1.43]){
      block(p,rail,2.324,.108,.065,0,h,.086,.008)
      block(p,felt,2.223,.091,.016,0,h,.122,.003)
      for(const end of [-1,1])stud(p,end*1.134,h,.117)
    }
    // Cross-bracing visible through the glass.
    for(const end of [-1,1]){
      plank(p,elm,[0,.314,-.001],[end*1.008,1.418,-.001],.077,.087,.006)
      block(p,teal,.231,.065,.112,end*.936,1.36,-.001,.006).rotation.z=end*.74
    }
    // Load shelf tipped back into the frame, felt-lined on both contact faces.
    block(p,teal,2.419,.084,.266,0,.003,.152,.011)
    for(const end of [-1,1])block(p,metal,.031,.108,.277,end*1.209,.013,.152,.007)
    block(p,rail,2.356,.031,.149,0,.047,.152,.006)
    block(p,felt,2.31,.014,.118,0,.067,.169,.002)
    block(p,teal,2.4,.151,.043,0,.04,.271,.007)
    block(p,metal,2.384,.023,.057,0,.115,.271,.004)
    for(const x of [-1.107,-.852,-.326,.326,.852,1.107])stud(p,x,.043,.293)
    for(const x of [-1.108,1.108]){
      block(p,cap,.088,.194,.159,x,.061,.216,.01)
      stud(p,x,.105,.295)
    }

    // Plates are individually removable at their own lower-edge pivots.
    const stack=bed(root,s,s===1?'Front glass load':'Rear glass load')
    for(let k=0;k<3;k++){
      const height=(s===1?1.48:1.401)-.064*k
      const width=2.137-.065*k
      const z=.141+.024*k
      const pane=group('Sheet '+(k+1),stack,0,.073,z)
      assemblies.push(pane)
      const body=add(pane,new THREE.PlaneGeometry(width-.007,height-.005),glass,0,height/2,0)
      body.renderOrder=2+k
      if(k===2){
        const sky=add(pane,new THREE.PlaneGeometry(width-.012,height-.01),face,0,height/2,.0061)
        sky.renderOrder=6
      }
      for(const side of [-1,1]){
        block(pane,green,.008,height,.012,side*(width-.008)/2,height/2,0,0)
        block(pane,glint,.004,height,.003,side*(width-.004)/2,height/2,.006,0)
      }
      block(pane,green,width,.009,.013,0,height-.0045,0,0)
      block(pane,glint,width,.003,.012,0,height,.001,0)
      block(pane,green,width,.009,.013,0,.0045,0,0)
    }
    // Two removable harnesses pass over cork saddles. Hinged buckle tongues
    // rotate at the transverse pins rather than around the rack's centre.
    for(const x of [-.665,.665]){
      const harnessBed=bed(root,s,'Belt anchors')
      const harness=group('Leather securing belt',harnessBed,x,1.688,.103)
      const p=group('Stitched strap and hardware',harness,0,-1.688,-.103)
      assemblies.push(p)
      block(p,strap,.077,1.48,.016,0,.85,.215,.004)
      for(const side of [-1,1]){
        block(p,hide,.006,1.48,.004,side*.033,.85,.223,0)
        for(let k=0;k<14;k++)block(p,wax,.0029,.055,.003,side*.026,.185+k*.098,.224,0)
      }
      block(p,felt,.122,.111,.022,0,.215,.201,.004)
      block(p,felt,.122,.137,.022,0,1.373,.201,.004)
      block(p,strap,.081,.188,.019,0,1.644,.162,.004).rotation.x=-.74
      block(p,strap,.078,.061,.018,0,1.733,.104,.003).rotation.x=.194
      block(p,strap,.08,.151,.019,0,.074,.259,.004).rotation.x=-.79
      block(p,metal,.153,.094,.041,0,.031,.308,.008)
      round(p,brass,.016,.146,0,.076,.324,'x',12)
      for(const d of [-1,1])round(p,steel,.014,.012,d*.052,.018,.329,'z',8)

      block(p,strap,.087,.405,.015,0,.752,.232,.004)
      block(p,bronze,.099,.026,.027,0,.924,.248,.004)
      for(let j=0;j<4;j++)round(p,dark,.007,.004,0,.893-.046*j,.241,'z',8)
      const y=.657,z=.259
      for(const d of [-1,1]){
        round(p,brass,.01,.145,d*.055,y,z,'y',10)
        round(p,brass,.01,.116,0,y+d*.065,z,'x',10)
      }
      round(p,bronze,.011,.13,0,y,z,'x',10)
      const tongue=group('Hinged buckle tongue',p,0,y,z)
      round(tongue,brass,.007,.077,0,.034,.01,'y',8)
      round(tongue,brass,.014,.026,0,0,0,'x',12)
    }
  }
  // A-shaped ends, through-pinned cross bars and red tapered crown plates.
  for(const sign of [-1,1]){
    const x=sign*1.034
    block(frame,elm,.108,.102,.661,x,.831,0,.009)
    block(frame,teal,.028,.095,.676,sign*1.109,.831,0,.006)
    for(const side of [-1,1]){
      stud(frame,sign*1.126,.83,side*.294,'x',sign)
      gusset([[side*.374,.245],[side*.531,.245],[side*.417,.558],[side*.33,.517]],frame,teal,sign*1.119)
      stud(frame,sign*1.133,.334,side*.428,'x',sign)
      stud(frame,sign*1.133,.487,side*.388,'x',sign)
    }
    gusset([[-.203,1.47],[-.106,1.885],[.106,1.885],[.203,1.47],[.118,1.47],[0,1.648],[-.118,1.47]],frame,cap,sign*1.117)
    for(const [y,z] of [[1.816,0],[1.535,.141],[1.535,-.141]])stud(frame,sign*1.131,y,z,'x',sign)
  }
  block(frame,teal,2.364,.133,.203,0,1.886,0,.01)
  block(frame,metal,2.385,.029,.212,0,1.959,0,.006)
  for(const x of [-.665,.665]){
    block(frame,strap,.083,.018,.242,x,1.978,0,.005)
    block(frame,brass,.106,.023,.056,x,1.998,0,.003)
  }
  for(const x of [-1.024,1.024]){
    block(frame,cap,.177,.046,.23,x,1.981,0,.009)
    block(frame,metal,.11,.05,.084,x,2.017,0,.008)
    add(frame,new THREE.TorusGeometry(.068,.017,8,22),steel,x,2.09,0)
    for(const s of [-1,1])round(frame,brass,.021,.017,x,2.012,s*.081,'y',8)
  }

  // Batch the fixed frame without flattening the load or buckle pivots.
  frame.updateWorldMatrix(true,true)
  const bins=new Map()
  frame.traverse(o=>{
    if(!o.isMesh)return
    const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
    g.applyMatrix4(o.matrixWorld)
    if(!bins.has(o.material))bins.set(o.material,[])
    bins.get(o.material).push(g)
  })
  frame.clear()
  for(const [m,gs] of bins)add(frame,mergeGeometries(gs),m)
  for(const unit of assemblies){
    const parts=new Map()
    for(const part of [...unit.children]){
      if(!part.isMesh||part.material.transparent)continue
      part.updateMatrix()
      const g=part.geometry.index?part.geometry.toNonIndexed():part.geometry.clone()
      g.applyMatrix4(part.matrix)
      if(!parts.has(part.material))parts.set(part.material,[])
      parts.get(part.material).push(g)
      unit.remove(part)
    }
    for(const [m,gs] of parts)add(unit,mergeGeometries(gs),m)
  }
  return root
}
