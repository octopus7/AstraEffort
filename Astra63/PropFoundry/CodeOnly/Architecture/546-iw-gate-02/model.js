import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

const { PI, cos, sin } = Math
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1], signs=[-1,1]
const vector = p => new THREE.Vector3(...p)
const finish = (name,color,roughness=.54,metalness=.12) =>
  new THREE.MeshStandardMaterial({name,color,roughness,metalness})

// Work in the local space of one functional part. Keep an indexed batch per finish.
function workshop(name) {
  const root = new THREE.Group()
  root.name=name
  const batches=new Map()
  function add(m,g,p,q) {
    if(q) g.applyQuaternion(q.isQuaternion?q:new THREE.Quaternion().setFromEuler(new THREE.Euler(...q)))
    if(p) g.translate(...p)
    const {position,normal,uv}=g.attributes
    if(!batches.has(m)) batches.set(m,{positions:[],normals:[],coords:[],indices:[]})
    const {positions,normals,coords,indices}=batches.get(m)
    const base=positions.length/3
    for(let i=0;i<position.count;i++) {
      positions.push(position.getX(i),position.getY(i),position.getZ(i))
      normals.push(normal.getX(i),normal.getY(i),normal.getZ(i))
      coords.push(uv.getX(i),uv.getY(i))
    }
    if(g.index) for(const index of g.index.array) indices.push(base+index)
    else for(let i=0;i<position.count;i++) indices.push(base+i)
    g.dispose()
  }
  function assemble() {
    for(const [m,{positions,normals,coords,indices}] of batches) {
      const g=new THREE.BufferGeometry()
      g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3))
      g.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3))
      g.setAttribute('uv',new THREE.Float32BufferAttribute(coords,2))
      g.setIndex(indices)
      const mesh=new THREE.Mesh(g,m)
      mesh.name=m.name
      root.add(mesh)
    }
    return root
  }
  function box(m,p,size,edge=0,q) {
    const g=edge?new RoundedBoxGeometry(...size,1,edge):new THREE.BoxGeometry(...size)
    add(m,g,p,q)
  }
  function hub(m,p,r,h,axis=Y,n=12,top=r) {
    const q = new THREE.Quaternion().setFromUnitVectors(vector(Y),vector(axis).normalize())
    add(m,new THREE.CylinderGeometry(top,r,h,n),p,q)
  }
  function bar(m,a,b,r,n=7,top=r) {
    const p=vector(a),d=vector(b).sub(p)
    hub(m,p.addScaledVector(d,.5).toArray(),r,d.length(),d.toArray(),n,top)
  }
  function profile(m,vertices,depth,at,rotation) {
    const shape=new THREE.Shape(vertices.map(v=>new THREE.Vector2(...v)))
    const g=new THREE.ExtrudeGeometry(shape,{bevelEnabled:false,depth})
    g.translate(0,0,-depth*.5)
    add(m,g,at,rotation)
  }
  return {assemble,box,hub,bar,profile,add}
}

export const view=[.54,.285,1]

// Fit in a 1.60 x 2.625 m rough opening in a 0.35 m wall. Origin = sill centre.
// +Z faces the street. The stops leave 1.20 m clear between jambs and 2.30 m
// below the flat head. Architraves and the lintel drip project beyond the wall.
export function createProp() {
  const {assemble,box,hub,bar,profile}=workshop('Flat lintel and empty factory door frame')
  const enamel=finish('Dark teal frame enamel',0x255052,.4,.26)
  const lip=finish('Rubbed teal on the mouldings',0x36716e,.4,.28)
  const green=finish('Recessed blue green panels',0x1e4044,.48,.26)
  const shadow=finish('Dark seams and bolt sockets',0x172e30,.65,.2)
  const cast=finish('Exposed cast iron',0x445153,.48,.52)
  const brass=finish('Old brass hinges and fasteners',0xb4793c,.41,.6)
  const wear=finish('Brass high points',0xe2b567,.33,.61)
  const bronze=finish('Oxidized bronze weather strips',0x866039,.45,.52)
  const granite=finish('Warm granite door shoes',0x998f80,.84,0)
  const stone=finish('Sawn sandstone grey lintel',0xb4a791,.78,0)
  const cap=finish('Pale rubbed stone arris',0xc6bba1,.78,0)
  const joint=finish('Dark bedding mortar',0x726859,.86,0)
  const primer=finish('Oxide showing through enamel',0x925839,.62,.25)

  function bolt(x,y,z,t,r=.014) {
    hub(cast,[x,y,z],r*1.4,.006,Z,12)
    hub(brass,[x,y,z+t*.007],r,.012,Z,6)
    hub(wear,[x,y,z+t*.014],r*.56,.003,Z,8)
  }
  function cornerBoss(x,y,t) {
    box(green,[x,y,.219*t],[.139,.139,.032],.009)
    box(lip,[x,y,.234*t],[.11,.11,.014],.005)
    box(enamel,[x,y,.242*t],[.081,.081,.019],.007,[0,0,PI/4])
    bolt(x,y,t*.254,t,.022)
  }
  // The rebate and cover mouldings are swept sections, not painted outlines.
  function upright(s,t) {
    const trim=[[.603,.169],[.603,.196],[.609,.209],[.616,.212],[.629,.212],
      [.636,.205],[.639,.195],[.644,.191],[.665,.191],[.668,.186],[.744,.186],
      [.749,.192],[.774,.192],[.78,.199],[.788,.214],[.803,.214],[.813,.208],
      [.815,.177],[.795,.177],[.795,.169]]
    profile(enamel,trim.map(([x,z])=>[s*x,-t*z]),1.792,[0,1.256,0],[-PI/2,0,0])
    box(lip,[s*.621,1.256,t*.212],[.011,1.781,.006],.002)
    box(lip,[s*.795,1.256,t*.214],[.012,1.781,.005],.002)
    box(green,[s*.706,1.256,t*.187],[.073,1.773,.006],.003)
    // Long pressed centre rib with mitred ends.
    const dart=[[-.028,.455],[0,.406],[.028,.455],[.028,2.068],[0,2.113],[-.028,2.068]]
    profile(lip,dart,.01,[s*.706,0,t*.193])
    const inset=[[-.019,.461],[0,.428],[.019,.461],[.019,2.063],[0,2.091],[-.019,2.063]]
    profile(enamel,inset,.009,[s*.706,0,t*.197])
    box(bronze,[s*.651,1.256,t*.194],[.009,1.765,.009],.002)
    for(const y of [.484,2.042]) bolt(s*.706,y,t*.203,t,.011)
    for(const y of [.722,1.758]) {
      box(bronze,[s*.795,y,t*.215],[.023,.03,.006],.003)
      hub(wear,[s*.795,y,t*.22],.006,.004,Z,7)
    }
  }

  for(const s of signs){
    // Splayed granite plinth, with chamfered top, sill bedding and iron shoe.
    box(granite,[s*.7,.137,0],[.196,.274,.35],.008)
    for(const t of signs) {
      box(granite,[s*.713,.039,t*.196],[.22,.078,.109],.008)
      box(joint,[s*.706,.079,t*.192],[.201,.01,.086])
      box(stone,[s*.706,.153,t*.192],[.206,.139,.089],.007)
      box(cap,[s*.708,.231,t*.194],[.213,.034,.102],.007)
      box(cast,[s*.703,.296,t*.195],[.192,.129,.073],.012)
      box(enamel,[s*.703,.298,t*.229],[.171,.086,.019],.006)
      box(green,[s*.703,.29,t*.24],[.138,.045,.009],.005)
      for(const dx of [-.048,.048]) bolt(s*.703+dx,.294,t*.246,t,.012)
      box(brass,[s*.704,.353,t*.205],[.208,.019,.067],.004)
      box(lip,[s*.703,.377,t*.199],[.211,.034,.056],.006)
    }

    // Full-depth timber lining and an interrupted door stop.
    box(enamel,[s*.71,1.286,0],[.18,2.054,.35],.005)
    box(green,[s*.618,1.286,-.034],[.028,2.046,.276],.005)
    box(lip,[s*.61,1.277,.073],[.02,2.046,.036],.004)
    box(bronze,[s*.617,1.276,.096],[.019,2.045,.011],.002)
    for(const t of signs){
      upright(s,t)
      // Collar plates spread the lintel loads over the jambs.
      box(cast,[s*.705,2.18,t*.197],[.192,.068,.066],.007)
      box(lip,[s*.708,2.157,t*.201],[.211,.025,.065],.005)
      box(brass,[s*.708,2.19,t*.2],[.212,.019,.07],.004)
      box(enamel,[s*.703,2.259,t*.193],[.208,.112,.072],.007)
      for(const dx of [-.054,.054]) bolt(s*.703+dx,2.253,t*.23,t,.011)
    }
  }

  // Flat lintel. The steel channel supports a flush stone header and a drip lip.
  box(enamel,[0,2.382,0],[1.6,.156,.35],.006)
  box(green,[0,2.312,-.036],[1.261,.024,.278],.005)
  box(lip,[0,2.314,.072],[1.235,.027,.038],.004)
  box(bronze,[0,2.316,.096],[1.234,.02,.012],.003)
  box(joint,[0,2.466,0],[1.584,.018,.343],.004)
  box(granite,[0,2.548,0],[1.6,.154,.35],.009)
  for(const t of signs){
    box(enamel,[0,2.384,t*.189],[1.626,.168,.064],.007)
    box(lip,[0,2.317,t*.216],[1.631,.027,.045],.007)
    box(bronze,[0,2.332,t*.223],[1.258,.009,.018],.003)
    box(green,[0,2.386,t*.223],[1.324,.094,.008],.004)
    box(enamel,[0,2.387,t*.229],[1.205,.069,.014],.005)
    box(brass,[0,2.448,t*.221],[1.641,.014,.027],.004)
    for(const s of signs){
      cornerBoss(s*.708,2.382,t)
      for(const x of [.272,.544]) bolt(s*x,2.387,t*.238,t,.013)
    }
    box(lip,[0,2.386,t*.237],[.154,.068,.023],.008)
    for(const x of [-.05,.05]) bolt(x,2.385,t*.249,t,.01)
    box(granite,[0,2.486,t*.197],[1.681,.054,.095],.007)
    box(stone,[0,2.547,t*.2],[1.674,.094,.082],.009)
    box(cap,[0,2.607,t*.212],[1.704,.036,.104],.007)
    box(joint,[0,2.511,t*.242],[1.63,.009,.003])
  }

  // A hinged leaf can be attached on the left. The hanging eyes and both
  // lock mortises are on the lining so neither intrudes into the clear span.
  for(const y of [.559,1.194,2.017]){
    box(bronze,[-.621,y,.138],[.018,.156,.071],.004)
    box(brass,[-.617,y,.178],[.021,.141,.037],.004)
    hub(brass,[-.619,y,.199],.019,.113,Y,12)
    hub(wear,[-.619,y+.055,.199],.019,.016,Y,12)
    hub(shadow,[-.619,y+.064,.199],.01,.003,Y,10)
    for(const dy of [-.049,.049]) hub(wear,[-.61,y+dy,.131],.007,.005,X,8)
  }
  box(brass,[.616,1.085,.137],[.025,.244,.076],.005)
  for(const y of [1.048,1.132]) box(shadow,[.603,y,.134],[.005,.049,.026],.002)
  for(const y of [.984,1.184]) hub(wear,[.603,y,.134],.008,.006,X,8)

  // Broken edges of paint at boot height, kept to the exposed corners.
  for(const [x,y,len] of [[-.795,.423,.042],[.621,.687,.071],[-.621,.802,.032],[.794,.538,.032],[-.796,1.546,.047]]){
    const z=Math.abs(x)>.72?.218:.216
    profile(primer,[[-.003,0],[.004,.007],[.003,len],[-.002,len*.79]],.002,[x,y,z])
  }
  return assemble()
}
