import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export const view=[.46,.225,1]

// House side infill. 4 m along X, 3 m rise, 250 mm total depth, including trim.
// Cut faces X = +/-2 m. Outside faces +Z. Stack on a 3 m grid to continue the drain.
export function createProp(){
  const group=new THREE.Group(), packets=new Map(), pi=Math.PI
  function mat(name,color,r=.79,m=0){
    return Object.assign(new THREE.MeshStandardMaterial({color,roughness:r,metalness:m}),{name})
  }
  const mortar=mat('Lime and sand joints',0xb7947a)
  const clay=mat('Clamp fired red stock brick',0xffffff,.91)
  const buff=mat('Ochre facing brick',0xffffff,.86)
  const slate=mat('Hard fired blue brick',0xffffff,.74)
  const base=mat('Grey sandstone',0x938573)
  const cap=mat('Dressed sandstone copings',0xd5b382)
  const edge=mat('Cream limestone arris',0xedd2a3)
  const shade=mat('Shadowed rebate',0x6a4032)
  const iron=mat('Painted iron downpipe',0x255255,.54,.38)
  const polished=mat('Worn iron collars',0x4c7472,.53,.4)
  const dark=mat('Aged iron',0x354248,.59,.47)
  const bolt=mat('Exposed bolt heads',0xab7953,.46,.52)
  const deep=mat('Louvre recess',0x202c32)
  const lime=mat('Limewashed plaster',0xead8b5,.93)
  const dado=mat('Green painted deal',0x41635a,.61)
  const panel=mat('Faded sage paint',0x648475,.66)
  const timber=mat('Oak rails',0x835238,.52)
  const wood=mat('Rubbed oak bead',0xb67649,.53)
  let seed=467
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  function add(m,g,x=0,y=0,z=0,rx=0,ry=0,rz=0){
    g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz)).setPosition(x,y,z))
    if(!packets.has(m))packets.set(m,[])
    g.deleteAttribute('uv')
    packets.get(m).push(g.index?g.toNonIndexed():g)
  }
  function box(m,x,y,z,w,h,d,b=0,rx=0,rz=0){
    add(m,b?new RoundedBoxGeometry(w,h,d,1,b):new THREE.BoxGeometry(w,h,d),x,y,z,rx,0,rz)
  }
  const boltHead=(x,y,z,r=.009)=>add(bolt,new THREE.CylinderGeometry(r,r,.009,6),x,y,z,pi/2)
  function course(m,y,h,z,d,w=4,x=0){
    box(m,x,y,z-d/2,w,h,d)
  }
  // Offset the facing from the core to retain the full brick relief at each joint.
  box(mortar,0,1.5,-.028,4,3,.111)
  const colors=new Map([
    [clay,[0xb75d41,0xb5583c,0xac5038,0xad543c,0xbf5f43,0xad4e35,0xb86048,0xa74b37]],
    [buff,[0xd79958,0xe7ae68,0xdca25d,0xe4b16a]],
    [slate,[0x655552,0x655757,0x6e5953,0x735c53,0x635557]]
  ])
  const stock=new Map()
  // Eight clipped corners per exposed face. The bevel blends into the mortar.
  function brick(m,x0,x1,y0,y1,z,weight=1) {
    if(!stock.has(m))stock.set(m,{pos:[],col:[]})
    const {pos,col}=stock.get(m)
    const palette=colors.get(m)
    const variation=new THREE.Color(palette[Math.floor(rand()*palette.length)]).multiplyScalar(weight*(.962+.09*rand()))
    function quad(a,b,c,d,tone){
      pos.push(...a,...b,...c,...a,...c,...d)
      for(let j=0;j<6;j++)col.push(variation.r*tone,variation.g*tone,variation.b*tone)
    }
    const cut=.004+.005*rand(), b=.002+.0018*rand()
    const ring=(i,w)=>{
      const l=x0+i,r=x1-i,u=y1-i,v=y0+i,c=cut-i*.22
      return [[l+c,v,w],[r-c,v,w],[r,v+c,w],[r,u-c,w],[r-c,u,w],[l+c,u,w],[l,u-c,w],[l,v+c,w]]
    }
    const a=ring(0,.026),f=ring(b,z)
    for(let k=0;k<8;k++){
      const i=(k+1)%8
      quad(a[k],a[i],f[i],f[k],k===0?.74:k===4?1.07:.91)
    }
    quad(f[0],f[1],f[2],f[7],.963)
    quad(f[7],f[2],f[3],f[6],1)
    quad(f[6],f[3],f[4],f[5],1.03)
  }
  // Three courses of engineering brick and a pair of cast subfloor grilles.
  for(let row=0;row<3;row++){
    for(let i=0;i<16+(row%2);i++){
      const x0=Math.max(-2,-2+i*.25-(row%2)*.125),x1=Math.min(2,-1.75+i*.25-(row%2)*.125)
      brick(slate,x0+.003,x1-.003,row*.1+.004,row*.1+.096,.042+rand()*.002,.76+row*.11)
    }
  }
  course(base,.03,.06,.047,.12)
  for(let j=0;j<8;j++){
    const x=(j-3.5)*.5
    if(j===7){
      for(const [l,r] of [[1.5025,1.54],[1.627,1.9975]]){
        box(cap,(l+r)*.5,.355,.03,r-l,.106,.071,.005)
        box(edge,(l+r)*.5,.417,.037,r-l,.026,.066,.005)
      }
      box(cap,1.5835,.365,.028,.087,.128,.033)
    }else{
      box(cap,x,.355,.03,.495,.106,.071,.005)
      box(edge,x,.417,.037,.496,.026,.066,.005)
    }
  }
  // Continuous running bond. The upper band is a four-brick lozenge repeat.
  const low=.43, spacing=.09
  for(let row=0;row<26;row++){
    const y=low+row*spacing,shift=row%2===0?.125:0
    for(let i=0;i<16+(shift?1:0);i++){
      const x0=Math.max(-2,-2+i*.25-shift),x1=Math.min(2,-1.75+i*.25-shift)
      const x=(x0+x1)*.5
      const dx=Math.abs(x-Math.round(x)), dy=Math.abs(row-22)
      let m=clay
      if((dy===2&&dx<.07)||(dy===1&&dx<.19)||(dy===0&&dx>.19&&dx<.32))m=buff
      if(dy===0&&dx<.07)m=slate
      const shadeFactor=1-.105*Math.exp(-row*.3)-.13*Math.max(0,(row-23)/3)-.098*Math.exp(-((x-1.585)**2)*17)
      const t=.0035+.0012*rand()
      brick(m,x0+t,x1-t,y+.0036,y+spacing-.0036,.033+rand()*.004,shadeFactor)
    }
  }
  for(const [m,v] of stock){
    const g=new THREE.BufferGeometry()
    g.setAttribute('position',new THREE.Float32BufferAttribute(v.pos,3))
    g.setAttribute('color',new THREE.Float32BufferAttribute(v.col,3))
    m.vertexColors=true
    g.computeVertexNormals()
    add(m,g)
  }

  // Projecting end piers protect the exposed ends of the softer stock brick.
  for(const s of [-1,1]){
    box(shade,s*1.897,1.54,.05,.195,2.56,.053)
    for(let j=0;j<13;j++){
      const y=.43+(j+.5)*.18
      const w=j%2?.174:.221
      box(j%2?cap:edge,(1.999-w*.5)*s,y,.062,w,.171,j%2?.097:.11,.008)
    }
    box(base,s*1.869,.151,.064,.26,.302,.116,.007)
    box(cap,s*1.869,.36,.067,.26,.124,.116,.009)
    box(edge,s*1.869,2.861,.067,.26,.163,.111,.008)
  }
  // Cornice segments and a narrow clearance for the stack.
  const pipeX=1.583
  function fascia(m,y,h,z,d){
    for(const [l,r] of [[-2,pipeX-.051],[pipeX+.051,2]]){
      course(m,y,h,z,d,r-l,(r+l)/2)
    }
    course(m,y,h,.043,.027,.102,pipeX)
  }
  fascia(shade,2.851,.16,.056,.053)
  fascia(cap,2.788,.037,.074,.058)
  for(let i=0;i<16;i++){
    if(i===14)continue
    box(cap,-1.875+.25*i,2.856,.066,.127,.105,.067,.006)
  }
  fascia(edge,2.924,.047,.105,.108)
  fascia(cap,2.972,.056,.125,.141)

  for(const s of [-1,1]){
    const x=1.132*s,y=.193
    box(dark,x,y,.055,.331,.167,.026,.009)
    box(iron,x,y,.066,.315,.148,.017,.007)
    box(deep,x,y,.077,.264,.115,.01,.004)
    for(let i=0;i<4;i++)box(polished,x,y-.041+.0265*i,.084,.259,.012,.019,0,.49)
    box(iron,x,y,.089,.012,.126,.009)
    for(const side of [-1,1])boltHead(x+side*.144,y,.077,.007)
  }
  // Cast wall anchors. A heavy central nut draws the radial flukes into the brick.
  function anchor(x,y){
    const pts=[]
    for(let i=0;i<12;i++){
      const a=pi*(i/6+.5),r=i%2?.062:.143
      pts.push(new THREE.Vector2(Math.cos(a)*r,Math.sin(a)*r))
    }
    add(dark,new THREE.ExtrudeGeometry(new THREE.Shape(pts),{depth:.011,bevelEnabled:true,bevelSize:.003,bevelThickness:.003,bevelSegments:1}),x,y,.039)
    for(let i=0;i<3;i++){
      const a=pi*i/3
      box(iron,x,y,.054,.012,.207,.009,.003,0,a)
    }
    add(polished,new THREE.CylinderGeometry(.043,.05,.022,16),x,y,.061,pi/2)
    add(dark,new THREE.CylinderGeometry(.031,.032,.024,6),x,y,.079,pi/2)
    boltHead(x,y,.093,.014)
  }
  for(const s of [-1,1])anchor(1.192*s,2.096)

  // Cast iron sockets and bolted saddles. Both ends of the tube are open.
  const pipeZ=.082
  const shaft=[[.026,0],[.031,0],[.031,.08],[.032,.811],[.031,1.7],[.032,2.52],[.031,3],[.026,3],[.026,0]]
  add(iron,new THREE.LatheGeometry(shaft.map(a=>new THREE.Vector2(...a)),20),pipeX,0,pipeZ)
  for(const y of [.542,1.537,2.627]){
    box(dark,pipeX,y,.046,.176,.057,.031,.007)
    for(const s of [-1,1]){
      box(iron,pipeX+s*.052,y,.064,.049,.029,.04,.005)
      boltHead(pipeX+s*.067,y,.087,.011)
    }
    const profile=[[.031,-.058],[.04,-.047],[.04,-.033],[.037,-.028],[.037,.027],[.043,.033],[.043,.046],[.032,.05]]
    add(polished,new THREE.LatheGeometry(profile.map(a=>new THREE.Vector2(...a)),20),pipeX,y,pipeZ)
    add(iron,new THREE.CylinderGeometry(.041,.041,.039,20),pipeX,y-.001,pipeZ)
  }

  // Interior finish terminates flush at the same cut planes.
  box(lime,0,1.5,-.088,4,3,.017)
  box(dado,0,.456,-.1,4,.912,.012)
  for(let k=0;k<8;k++){
    const x=-1.75+k*.5
    box(panel,x,.483,-.107,.441,.669,.015,.007)
    box(dado,x,.483,-.115,.389,.602,.008,.003)
  }
  for(const [m,y,h,z] of [[timber,.053,.106,-.124],[wood,.112,.02,-.125],[timber,.879,.07,-.118],[wood,.922,.027,-.125],[timber,2.954,.092,-.122],[wood,2.896,.024,-.117]]){
    box(m,0,y,(z-.094)/2,4,h,-.094-z)
  }
  for(const [m,list] of packets)group.add(new THREE.Mesh(mergeGeometries(list),m))
  return group
}
