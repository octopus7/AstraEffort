import * as THREE from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

export const view=[.449,.215,1]

// Sill origin, +Z street. The 1.20 x 2.30 m jamb opening fits a single 1.184 m leaf.
// The rebated liner fits a 1.42 x 2.42 m rough aperture in a 0.25 m wall.
// Outside hinges open towards +Z about a pin 0.612 m left of the sill centre.
export function setState(root,active){
  const leaf=root.getObjectByName('Outward opening plank leaf')
  if(leaf)leaf.rotation.y=active?-1.667:0
}

// Eight longitudinal cuts from one oak log. The growth lines separate at the knots,
// and short checks and dark end grain collect at the foot of each board.
function oakAtlas(){
  if(typeof document==='undefined')return null
  const canvas=document.createElement('canvas')
  canvas.width=1024;canvas.height=1536
  const ctx=canvas.getContext('2d')
  let state=739104
  const random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296)
  for(let i=0;i<8;i++){
    ctx.save();ctx.translate(i*128,0);ctx.beginPath();ctx.rect(0,0,128,1536);ctx.clip()
    ctx.fillStyle=['#b96834','#b26531','#c6773b','#c3783c','#ad5c31','#bf7038','#b6652e','#ab592f'][i]
    ctx.fillRect(0,0,128,1536)
    const fade=ctx.createLinearGradient(0,0,0,1536)
    fade.addColorStop(0,'rgba(71,31,17,.36)');fade.addColorStop(.066,'rgba(94,37,12,.01)')
    fade.addColorStop(.42,'rgba(247,170,76,.13)');fade.addColorStop(.81,'rgba(74,41,22,.03)')
    fade.addColorStop(1,'rgba(49,28,22,.57)');ctx.fillStyle=fade;ctx.fillRect(0,0,128,1536)
    const knots=Array.from({length:2+i%3},(_,j)=>[18+random()*87,90+((j*469+174*i+random()*256)%1340),3+random()*6])
    const fiber=(x,y)=>{
      let out=x+1.9*Math.cos(y*.017+x*.061)+3.1*Math.sin(y*.009+i)+4*Math.sin(x*.067+y*.002)
      for(const [cx,cy,r] of knots){
        const u=(x-cx)/r,v=(y-cy)/(r*5.6)
        out+=1.84*r*Math.sin(.88*u)*Math.exp(-.16*u*u-v*v)
      }
      return out
    }
    for(let j=0;j<290;j++){
      const x=random()*132-2,y=random()*1600-180,L=26+random()*632
      ctx.beginPath()
      for(let t=0;t<L;t+=6)ctx.lineTo(fiber(x,y+t)+random()*.62,y+t)
      ctx.lineWidth=.37+random()**3*3.5
      ctx.strokeStyle=random()<.44?'rgba(255,200,113,.19)':'rgba(96,38,19,.17)'
      ctx.stroke()
    }
    for(const [x,y,r] of knots){
      for(let j=4;j>0;j--){
        ctx.beginPath();ctx.ellipse(x,y,r*j*.33,r*(j*1.14),.056,0,Math.PI*2)
        ctx.strokeStyle='rgba(83,34,18,.34)';ctx.lineWidth=1.67;ctx.stroke()
      }
      ctx.fillStyle='rgba(88,40,23,.52)';ctx.beginPath();ctx.ellipse(x,y,r*.6,r*1.41,.05,0,Math.PI*2);ctx.fill()
    }
    for(let j=0;j<10;j++){
      const x=4+random()*119,y=j%2?1536:0,d=(j%2?-1:1)*(26+random()*134)
      ctx.beginPath();ctx.moveTo(x-1.2,y);ctx.lineTo(x+1,y+.58*d)
      ctx.lineTo(x+random()*5,y+d);ctx.lineTo(x+2,y+.55*d);ctx.lineTo(x+2,y)
      ctx.fillStyle='rgba(61,34,20,.43)';ctx.fill()
    }
    ctx.restore()
  }
  const map=new THREE.CanvasTexture(canvas)
  map.name='Eight sawn oak boards with knots and end checks'
  map.colorSpace=THREE.SRGBColorSpace
  map.anisotropy=4
  return map
}

export function createProp(){
  const root=new THREE.Group(),frame=new THREE.Group(),leaf=new THREE.Group()
  root.name='Single plank door and ironbound casing'
  frame.name='Rebated casing and fixed pintles'
  leaf.name='Outward opening plank leaf'
  leaf.position.set(-.612,0,.166)
  root.add(frame,leaf)
  const PI=Math.PI,S=[-1,1],V=THREE.Vector3,batches=new Map([[frame,new Map()],[leaf,new Map()]])
  const paint=(name,color,metalness=.16,roughness=.5,extra={})=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,...extra})
  const map=oakAtlas()
  const oak=paint('Honey oak boards',map?0xfff6de:0xc3793b,.035,.6,{map})
  const aged=paint('Smoked oak ledges',map?0xd2b193:0x95522c,.04,.61,{map})
  const joint=paint('Dark tongue and groove',0x4c2c25,.05)
  const pine=paint('Bottle green frame paint',0x255052),rim=paint('Teal moulding faces',0x34756c)
  const inset=paint('Recessed blue green paint',0x1d3b42),edge=paint('Worn frame arrises',0x539284)
  const iron=paint('Blued iron straps',0x374552,.57,.38),shadow=paint('Forged steel rebates',0x212f39,.54)
  const zinc=paint('Polished iron edges',0x77878d,.65,.3), bronze=paint('Old bronze',0x955931,.57)
  const brass=paint('Hand polished brass',0xd89845,.72,.285),gold=paint('Burnished rivet crowns',0xf1b95a,.58,.32)
  const stone=paint('Grey granite sill',0x998f80,.09,.71)
  let part=frame
  const Y=new V(0,1,0)
  function put(m,g,p,rot=[0,0,0]){
    if(g.index)g=g.toNonIndexed()
    const q=rot.isQuaternion?rot:new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot,'YXZ'))
    g.applyQuaternion(q).translate(...p).translate(-part.position.x,0,-part.position.z)
    const bucket=batches.get(part)
    if(!bucket.has(m))bucket.set(m,[])
    bucket.get(m).push(g)
  }
  function block(m,x,y,z,w,h,d,r=0,rot){
    put(m,r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),[x,y,z],rot)
  }
  function plank(m,index,x,y,z,w,h,d,a=0){
    const g=new RoundedBoxGeometry(w,h,d,2,.0054),uv=g.attributes.uv
    for(let i=0;i<uv.count;i++)uv.setXY(i,(index+.019+.962*uv.getX(i))/8,.004+.992*uv.getY(i))
    put(m,g,[x,y,z],[0,0,a])
  }
  function pin(m,a,b,r,t=r,n=12){
    const v=new V(...a),w=new V(...b),u=w.clone().sub(v)
    put(m,new THREE.CylinderGeometry(t,r,u.length(),n),v.add(w).multiplyScalar(.5).toArray(),
      new THREE.Quaternion().setFromUnitVectors(Y,u.normalize()))
  }
  function disk(m,x,y,z,d,r,t=r,n=14){pin(m,[x,y,z],[x,y,z+d],r,t,n)}
  function stud(x,y,z,sign=1,r=.013){
    disk(shadow,x,y,z-.0012*sign,.005*sign,r*1.31,r*1.26,10)
    disk(brass,x,y,z+.003*sign,.009*sign,r,r*.81,8)
    disk(gold,x,y,z+.011*sign,.002*sign,r*.71,r*.6,8)
  }
  function cut(m,x,y,z,points,depth,bevel=.002){
    const shape=new THREE.Shape(points.map(([a,b])=>new THREE.Vector2(a,b)))
    const g=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelSize:bevel,bevelThickness:bevel,bevelSegments:1})
    put(m,g,[x,y,z])
  }
  function ring(m,x,y,z,r,t,rot=[0,0,0]){
    put(m,new THREE.TorusGeometry(r,t,9,28),[x,y,z],rot)
  }
  // Plain warm stone threshold falls flush with the interior floor.
  block(stone,0,-.037,0,1.422,.074,.353,.011)
  block(zinc,0,-.008,.118,1.204,.016,.072,.005)
  for(const s of S){
    const x=s*.655
    block(pine,x,1.15,0,.11,2.3,.247,.005)
    block(inset,s*.609,1.149,-.081,.032,2.298,.083,.004)
    block(rim,s*.683,1.175,.143,.16,2.35,.045,.007)
    block(pine,s*.675,1.208,.168,.117,2.181,.027,.005)
    block(edge,s*.742,1.205,.178,.012,2.165,.013)
    block(rim,s*.676,1.203,.186,.06,2.178,.019,.005)
    block(rim,s*.679,1.169,-.146,.154,2.338,.052,.008)
    block(inset,s*.718,1.162,-.171,.014,2.117,.017)
    block(iron,s*.689,.115,.131,.171,.23,.146,.013)
    block(zinc,s*.689,.235,.141,.177,.032,.122,.005)
    block(bronze,s*.687,.256,.156,.171,.018,.09,.004)
    for(const y of [.062,.172])stud(.69*s,y,.204,1,.016)
    for(const y of [.255,1.126,2.096])stud(.673*s,y,-.171,-1)
    block(inset,s*.685,2.26,.143,.182,.142,.099,.01)
    block(rim,s*.685,2.27,.19,.147,.112,.067,.008)
    block(bronze,s*.685,2.284,.233,.057,.057,.02,.006,[0,0,PI/4])
    stud(s*.685,2.284,.241)
    block(iron,s*.646,1.133,0,.106,.336,.26,.004)
    for(const y of [1.004,1.245]){
      disk(iron,.674*s,y,.185,.019,.024,.022)
      stud(.674*s,y,.202)
    }
  }
  block(pine,0,2.36,0,1.42,.12,.249,.005)
  block(rim,0,2.366,-.144,1.509,.135,.046,.009)
  block(inset,0,2.367,.149,1.529,.137,.091,.009)
  block(rim,0,2.368,.196,1.542,.063,.036,.006)
  block(gold,0,2.342,.222,1.523,.009,.009)
  block(pine,0,2.438,.156,1.597,.059,.191,.01)
  block(iron,0,2.482,.154,1.646,.035,.258,.006,[-.147,0,0])
  block(zinc,0,2.454,.281,1.647,.028,.019,.005)
  for(let j=-3;j<=3;j++)stud(j*.225,2.37,.214,1,.01)
  const hinge=(m,a,b,r,n=16)=>pin(m,[-.612,a,.166],[-.612,b,.166],r,r,n)
  for(const y of [.356,1.928]){
    block(shadow,-.686,y,.199,.162,.177,.027,.008)
    block(iron,-.695,y,.214,.121,.141,.019,.006)
    block(iron,-.655,y,.163,.089,.149,.06,.008)
    for(const a of S)stud(-.702,y+a*.041,.224)
    hinge(iron,y-.134,y+.134,.013)
    for(const s of S){
      const v=y+s*.094
      hinge(iron,v-.032,v+.032,.037)
      hinge(brass,v-.023,v+.023,.039)
      hinge(zinc,y+s*.129-.009,y+s*.129+.009,.027)
    }
  }
  part=leaf
  block(joint,0,1.145,.059,1.179,2.248,.034)
  for(let j=0;j<7;j++){
    const x=(j-3)*.169
    plank(oak,j,x,1.15,.059+.0015*Math.cos(j*2),.164,2.268,.067)
    if(j<6){
      block(joint,x+.0845,1.15,.08,.006,2.261,.008)
      block(joint,x+.0845,1.15,.037,.006,2.261,.01)
    }
  }
  // Ledged and braced interior face. The diagonal bears on the lower hinge-side rail.
  for(const y of [.356,1.928]){
    plank(aged,y<1?1:6,0,y,-.003,.174,1.161,.061,PI/2)
    block(iron,0,y-.081,-.023,1.155,.015,.028,.003)
    for(let i=-3;i<=3;i++){
      disk(shadow,.168*i,y,-.032,-.008,.021,.02,10)
      disk(zinc,.168*i,y,-.04,-.013,.014,.014,6)
    }
  }
  const braceShape=new THREE.Shape([[-.555,.443],[-.384,.443],[.555,1.841],[.384,1.841]].map(p=>new THREE.Vector2(...p)))
  const brace=new THREE.ExtrudeGeometry(braceShape,{depth:.052,bevelEnabled:true,bevelSize:.002,bevelThickness:.002,bevelSegments:1})
  const bp=brace.attributes.position,bu=brace.attributes.uv
  for(let i=0;i<bp.count;i++){
    const u=bp.getX(i)-.939*(bp.getY(i)-1.142)/1.398
    bu.setXY(i,(7.5+u*5.29+bp.getZ(i)*.21)/8,(bp.getY(i)-.424+bp.getZ(i)*.09)/1.444)
  }
  put(aged,brace,[0,0,-.03])
  for(let i=-2;i<=2;i++){
    const x=.194*i,y=1.142+.274*i
    disk(iron,x,y,-.032,-.006,.018)
    disk(zinc,x,y,-.037,-.009,.011,.01,6)
  }
  // Tapered forged strap hinges with riveted spear ends.
  const profile=[[0,.059],[.103,.058],[.126,.074],[.153,.074],[.18,.048],[.458,.031],
      [.58,.027],[.61,.049],[.678,.019],[.714,0]]
  const strap=[...profile,...profile.slice(0,-1).reverse().map(([x,y])=>[x,-y])]
  for(const y of [.356,1.928]){
    hinge(iron,y-.06,y+.06,.038)
    for(const s of S)hinge(gold,y+s*.052-.006,y+s*.052+.006,.039)
    block(iron,-.569,y,.137,.102,.106,.063,.011)
    cut(shadow,-.574,y,.091,strap,.018,.004)
    cut(iron,-.574,y,.11,strap.map(([x,q])=>[x*.983,q*.851]),.01,.002)
    block(zinc,-.236,y+.025,.123,.264,.006,.004,.001,[0,0,-.071])
    for(const p of [.067,.236,.414,.59])stud(-.574+p,y,.121,1,p===.067?.02:.014)
    block(brass,-.431,y,.128,.049,.049,.012,.004,[0,0,PI/4])
  }
  // Narrow rain bar and metal boot strip, leaving the boards exposed above.
  plank(aged,3,0,.161,.115,.072,1.17,.065,PI/2)
  block(iron,0,.077,.103,1.169,.108,.027,.006)
  block(zinc,0,.126,.117,1.164,.013,.015,.003)
  for(let j=-3;j<=3;j++)stud(.168*j,.078,.117,1,.012)
  // Wrought escutcheon, loose brass ring pull, and a matching rim lock inside.
  const plate=[[0,.216],[.067,.16],[.058,.12],[.078,.088],[.066,.007],[.048,-.041],
    [.058,-.16],[0,-.223],[-.058,-.16],[-.048,-.041],[-.066,.007],[-.078,.088],[-.058,.12],[-.067,.16]]
  cut(shadow,.429,1.136,.093,plate,.018,.003)
  cut(iron,.429,1.136,.112,plate.map(([x,y])=>[.865*x,.931*y]),.01)
  for(const y of [.955,1.293])stud(.429,y,.123,1,.011)
  disk(bronze,.429,1.204,.121,.019,.063,.058)
  disk(brass,.429,1.204,.139,.016,.048,.038)
  disk(iron,.429,1.204,.152,.042,.025,.023)
  pin(brass,[.389,1.204,.19],[.469,1.204,.19],.024)
  ring(brass,.429,1.124,.184,.084,.015,[.081,0,0])
  pin(gold,[.4,1.039,.178],[.458,1.039,.178],.02)
  disk(brass,.429,1.004,.122,.009,.032)
  disk(shadow,.429,1.014,.132,.004,.01)
  cut(shadow,.429,1.009,.132,[[-.004,0],[.004,0],[.01,-.024],[-.01,-.024]],.003,.001)
  block(iron,.478,1.122,-.019,.228,.234,.099,.012)
  block(inset,.478,1.122,-.074,.199,.203,.019,.007)
  for(const s of S)for(const t of S)stud(.477+s*.082,1.122+t*.081,-.083,-1,.009)
  disk(bronze,.433,1.145,-.086,-.036,.051,.036)
  disk(brass,.433,1.145,-.119,-.052,.021)
  pin(brass,[.429,1.145,-.165],[.32,1.145,-.165],.017,.024)
  pin(joint,[.339,1.145,-.165],[.225,1.145,-.165],.027,.027)
  disk(gold,.225,1.145,-.184,.035,.026)
  for(const [parent,byMaterial] of batches)for(const [m,gs] of byMaterial){
    const mesh=new THREE.Mesh(mergeGeometries(gs),m)
    mesh.name=m.name
    parent.add(mesh)
  }
  setState(root,false)
  return root
}
