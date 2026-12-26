import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export const view=[.42,.23,1]

export function createProp(){
  const root=new THREE.Group(), batches=new Map(), pi=Math.PI
  const material=(name,color,r=.58,m=0)=>Object.assign(new THREE.MeshStandardMaterial({color,roughness:r,metalness:m}),{name})
  const walnut=material('Oiled walnut',0x804632), dark=material('Walnut end grain',0x532f25)
  const oak=material('Quarter sawn oak',0xad6134,.49), honey=material('Rubbed oak edge',0xc78046,.44)
  const ink=material('Dark drawer interiors',0x302626), baize=material('Blotter felt',0x26595a,.98)
  const pine=material('Brunswick green lacquer',0x174c4b,.44), high=material('Faded green enamel',0x32706b,.51)
  const brass=material('Polished brass',0xeebb61,.3,.73), old=material('Aged brass',0xa26832,.43,.53)
  const red=material('Sealing wax',0xbe3627,.38,.12), linen=material('Woven red ribbon',0xa93527,.79)
  const papers=[material('Ivory stationery',0xf2dfb8,.89),material('Buff paper',0xd3aa72,.94),material('Blue tissue',0x90adb2,.91)]
  const fold=material('Envelope creases',0x916345,.89)
  let frame=new THREE.Matrix4()
  function at(x,y,z,rot,build){
    const original=frame
    frame=frame.clone().multiply(new THREE.Matrix4().makeRotationY(rot).setPosition(x,y,z))
    build()
    frame=original
  }
  function add(m,g,x=0,y=0,z=0,ax=0,ay=0,az=0){
    const local=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(ax,ay,az)).setPosition(x,y,z)
    g.applyMatrix4(frame.clone().multiply(local))
    if(!batches.has(m))batches.set(m,[])
    g.deleteAttribute('uv')
    batches.get(m).push(g.index?g.toNonIndexed():g)
  }
  const box=(m,x,y,z,w,h,d,b=0,a=0)=>add(m,b?new RoundedBoxGeometry(w,h,d,1,b):new THREE.BoxGeometry(w,h,d),x,y,z,0,0,a)
  function turned(m,x,y,z,profile,n=14,angle=0){
    const shape=profile.map(([r,h])=>new THREE.Vector2(r,h))
    add(m,new THREE.LatheGeometry(shape,n),x,y,z,angle)
  }
  function rod(m,r,p,q,n=8) {
    const a=new THREE.Vector3(...p),b=new THREE.Vector3(...q),v=b.clone().sub(a)
    const g=new THREE.CylinderGeometry(r,r,v.length(),n)
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize()))
    add(m,g,...a.lerp(b,.5).toArray())
  }
  function round(m,x,y,z,r,t,n=16){
    add(m,new THREE.CylinderGeometry(r,r,t,n),x,y,z,pi/2)
  }
  function panel(w,h,x,y,z){
    box(dark,x,y,z,w,h,.026)
    box(oak,x,y,z+.014,w-.048,h-.045,.036,.011)
    box(walnut,x,y,z+.025,w-.089,h-.085,.031,.012)
    box(pine,x,y,z+.035,w-.116,h-.113,.024,.006)
    box(high,x,y,z+.039,w-.168,h-.163,.034,.013)
  }
  function drawer(w,h,x,y,z,m=oak,handle=true){
    box(ink,x,y,z,w,h,.041)
    box(m,x,y,z+.021,w-.011,h-.012,.043,.008)
    box(walnut,x,y,z+.039,w-.068,h-.056,.024,.006)
    if(!handle)return
    box(old,x,y,z+.054,.116,.059,.018,.008)
    box(dark,x,y-.006,z+.06,.076,.028,.012)
    box(brass,x,y+.008,z+.074,.087,.019,.041,.006)
  }
  // Twin banks of working drawers leave room at the clerk's stool.
  box(pine,0,.489,.241,2.052,.879,.103,.009)
  box(dark,0,.052,.203,2.113,.104,.237,.012)
  box(walnut,0,.141,.257,2.128,.088,.194,.011)
  box(honey,0,.189,.304,2.11,.021,.107,.007)
  box(walnut,0,.853,.256,2.086,.087,.17)
  box(old,0,.82,.34,2.095,.017,.028)
  panel(.764,.598,0,.503,.294)
  for(const s of [-1,1]){
    box(dark,.721*s,.051,-.079,.637,.102,.551,.014)
    box(walnut,.721*s,.502,-.04,.601,.821,.611,.014)
    box(oak,.72*s,.141,-.039,.657,.076,.662,.011)
    panel(.437,.598,.726*s,.503,.294)
    at(.718*s,0,-.34,pi,()=>{
      for(let k=0;k<3;k++)drawer(.521,.214,0,.292+.221*k,0,k===1?oak:walnut)
    })
    at(1.021*s,0,-.027,s*pi/2,()=>panel(.552,.59,0,.501,0))
    for(const x of [.452,.995]){
      box(oak,s*x,.51,.323,.094,.711,.083,.011)
      box(honey,s*x,.51,.362,.046,.51,.019,.008)
      for(const y of [.211,.786])box(walnut,s*x,y,.34,.119,.069,.102,.01)
    }
    for(const y of [.324,.734])round(brass,.452*s,y,.374,.014,.012,8)
    for(const x of [.263,.201,.139]) {
      const h=.279-(.263-x)*.65
      box(old,s*x,.505,.355,.008,h,.009)
    }
    for(const x of [.465,.971]) {
      const points=[[.315,.704],[.342,.704],[.369,.773],[.439,.846],[.464,.892],[.315,.892]]
      const sh=new THREE.Shape(points.map(([z,y])=>new THREE.Vector2(-z,y)))
      add(walnut,new THREE.ExtrudeGeometry(sh,{depth:.086,bevelSize:.006,bevelThickness:.005,bevelSegments:1}),s*x-.043,0,0,0,pi/2)
    }
  }
  box(old,0,.51,.358,.108,.108,.023,.009,pi/4)
  box(pine,0,.51,.374,.068,.068,.018,.006,pi/4)
  round(brass,0,.51,.39,.019,.013)
  for(const [m,y,w,h,d] of [[dark,.885,2.16,.056,.785],[oak,.924,2.19,.037,.854],[old,.947,2.23,.013,.873],[walnut,.982,2.257,.065,.903]]){
    box(m,0,y,.011,w,h,d,Math.min(h*.32,.013))
  }
  box(old,0,1.016,.189,.821,.006,.493,.002)
  box(baize,0,1.02,.189,.803,.006,.474,.002)

  function bundle(count,band,color=0) {
    const t=.014
    for(let j=0;j<count;j++){
      const angle=.026*((j*7)%5-2)
      at(.003*((j*3)%5-2),t*(j+.5),0,angle,()=>{
        box(papers[j===count-1?0:(j+color)%3],0,0,0,.224,t-.0007,.145)
      })
    }
    const y=count*t
    for(const s of [-1,1])rod(fold,.0019,[s*.105,y+.001,-.067],[0,y+.001,.014],5)
    if(band){
      box(linen,0,y/2,0,.019,y+.007,.162)
      box(linen,0,y/2,0,.241,y+.004,.017)
    }
    add(red,new THREE.CylinderGeometry(.018,.018,.007,10),0,y+.006,.011)
  }
  at(-.724,1.0145,.28,-.173,()=>bundle(6,true))
  at(.013,1.023,.297,.27,()=>bundle(1,false))
  // Plunger, skirt and walnut foot of the service bell.
  at(.618,1.0145,.294,0,()=>{
    turned(dark,0,0,0,[[0,0],[.098,0],[.101,.008],[.099,.021],[.093,.028],[.071,.031],[0,.031]],24)
    turned(brass,0,0,0,[[.07,.032],[.086,.032],[.093,.039],[.084,.047],[.082,.062],[.076,.078],[.064,.093],[.046,.105],[.022,.113],[.008,.114]],24)
    turned(old,0,0,0,[[.008,.108],[.008,.134],[.023,.138],[.023,.144],[.014,.149],[0,.15]],16)
  })
  // Rubber cancellation stamp and ink pad on the clerk's side.
  at(-.667,1.0145,-.308,.08,()=>{
    box(pine,0,.017,0,.192,.034,.121,.009)
    box(ink,0,.033,0,.173,.009,.105)
    box(walnut,0,.053,0,.108,.035,.068,.009)
    turned(oak,0,.07,0,[[.033,0],[.033,.012],[.013,.022],[.012,.06],[.027,.079],[.03,.091],[.025,.102],[0,.11]],12)
  })

  function arch(m,r0,r1,cy,z,d){
    const pts=[]
    for(let i=0;i<=24;i++)pts.push(new THREE.Vector2(r1*Math.cos(i*pi/24),cy+r1*Math.sin(i*pi/24)))
    for(let i=24;i>=0;i--)pts.push(new THREE.Vector2(r0*Math.cos(i*pi/24),cy+r0*Math.sin(i*pi/24)))
    add(m,new THREE.ExtrudeGeometry(new THREE.Shape(pts),{depth:d,bevelEnabled:false}),0,0,z)
  }

  for(const s of [-1,1]){
    // Sorting pigeonholes set between turned posts, open towards the clerk.
    const x=.73*s
    box(dark,x,1.593,.081,.399,1.105,.045)
    for(const side of [-1,1])box(walnut,x+.181*side,1.594,-.046,.031,1.111,.234)
    for(let i=0;i<=4;i++){
      const y=1.037+i*.273
      box(oak,x,y,-.047,.38,.029,.23)
      if(i===4)continue
      at(x,y+.014,-.073,.008*s,()=>bundle((i*3+(s+2)*2)%7+2,i%2===0))
      at(x,y+.14,.108,0,()=>drawer(.347,.249,0,0,0,(i+(s===1?1:0))%3?oak:honey,false))
      box(pine,x,y+.161,.159,.258,.135,.016,.008)
      box(old,x,y+.183,.176,.135,.063,.018,.006)
      box(papers[(i+1)%2],x,y+.183,.188,.106,.036,.007)
      box(old,x,y+.111,.171,.094,.041,.035)
      box(brass,x,y+.116,.194,.099,.018,.041,.005)
    }
    for(const u of [.489,.979]){
      const x=u*s
      box(dark,x,1.596,-.016,.091,1.155,.227,.008)
      box(oak,x,1.596,.104,.122,1.152,.147,.011)
      box(walnut,x,1.585,.179,.092,.904,.025,.01)
      box(honey,x,1.588,.196,.04,.751,.012,.005)
      for(const [y,w,h,m] of [[1.063,.16,.099,walnut],[1.132,.143,.039,honey],[1.16,.132,.022,brass],[2.034,.131,.029,brass],[2.069,.15,.04,honey],[2.126,.173,.074,walnut]]){
        box(m,x,y,.079,w,h,.284,.006)
      }
    }
  }
  // A real open wicket. Bars are trimmed to the outer edge of its arched frame.
  const cy=1.331
  for(const s of [-1,1]){
    box(pine,.378*s,(cy+1.021)/2,.012,.105,cy-1.021,.103,.012)
    box(brass,.344*s,(cy+1.021)/2,.065,.021,cy-1.021,.017)
    box(old,.41*s,(cy+1.021)/2,.066,.012,cy-1.021,.016)
    box(walnut,.386*s,1.06,.022,.128,.073,.148,.009)
  }
  arch(pine,.326,.429,cy,-.039,.105)
  arch(brass,.334,.355,cy,.067,.013)
  arch(old,.404,.416,cy,.067,.013)
  arch(old,.334,.349,cy,-.048,.01)
  for(let i=-6;i<=6;i++){
    const x=.067*i
    const y=cy+Math.sqrt(.426**2-x**2)
    rod(old,.013,[x,y,.009],[x,2.14,.009],9)
    for(const h of [y+.037,2.041])turned(brass,x,h,.009,[[.012,-.026],[.023,-.009],[.023,.009],[.012,.026]],8)
  }
  for(const y of [1.827,2.064])box(brass,0,y,.009,.921,.019,.031)
  for(let i=-2;i<=2;i++){
    box(old,i*.134,1.948,.023,.089,.089,.028,.005,pi/4)
    box(pine,i*.134,1.948,.041,.061,.061,.016,.003,pi/4)
    round(brass,i*.134,1.948,.054,.015,.018,8)
  }
  box(walnut,0,2.173,.001,2.14,.112,.38,.014)
  box(honey,0,2.221,.002,2.201,.05,.418,.011)
  box(pine,0,2.297,0,2.147,.108,.368,.014)
  for(const s of [-1,1])for(let i=0;i<6;i++)box(old,s*(.51+i*.091),2.286,.192,.029,.083,.039,.004)
  box(oak,0,2.372,.01,2.239,.058,.433,.013)
  box(walnut,0,2.416,.011,2.304,.062,.471,.017)
  // Scroll-cut pediment, with a sealed letter carved into the centre.
  function crest(m,scale,z,d){
    const shape=new THREE.Shape()
    shape.moveTo(-.583,0)
    shape.bezierCurveTo(-.275,.02,-.32,.302,0,.302)
    shape.bezierCurveTo(.32,.302,.275,.02,.583,0)
    shape.lineTo(.583,-.065)
    shape.lineTo(-.583,-.065)
    shape.closePath()
    const g=new THREE.ExtrudeGeometry(shape,{depth:d,curveSegments:10,bevelThickness:.009,bevelSize:.011,bevelSegments:1})
    g.scale(scale,scale,1)
    add(m,g,0,2.358,z)
  }
  crest(walnut,1,-.145,.404)
  crest(honey,.91,.257,.024)
  crest(pine,.823,.283,.022)
  box(brass,0,2.443,.321,.302,.178,.028,.012)
  for(const s of [-1,1]){
    rod(dark,.007,[s*.139,2.516,.338],[0,2.414,.338],6)
    rod(old,.005,[s*.14,2.37,.338],[s*.035,2.44,.338],6)
    turned(oak,s*.992,2.445,0,[[.063,0],[.063,.018],[.034,.033],[.035,.053],[.057,.064],[.069,.089],[.063,.124],[.041,.149],[0,.166]])
    turned(brass,s*.992,2.445,0,[[.04,.033],[.043,.036],[.043,.05],[.031,.056]])
  }
  round(red,0,2.421,.35,.033,.017)
  for(const [m,parts] of batches)root.add(new THREE.Mesh(mergeGeometries(parts),m))
  const bounds=new THREE.Box3().setFromObject(root,true)
  const mid=bounds.getCenter(new THREE.Vector3())
  for(const child of root.children)child.geometry.translate(-mid.x,-bounds.min.y,-mid.z)
  return root
}
