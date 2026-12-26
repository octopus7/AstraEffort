import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export const view=[.34,.303,1]

export function createProp() {
  const root=new THREE.Group(), batches=new Map()
  const PI=Math.PI, TAU=2*PI, {sin,cos}=Math
  const vec=p=>new THREE.Vector3(...p)
  const X=[1,0,0], Y=[0,1,0], Z=[0,0,1], sides=[-1,1]
  const mat=(name,color,roughness=.5,metalness=0,opts={})=>
    new THREE.MeshStandardMaterial({name,color,roughness,metalness,...opts})
  const orient=(up,axis)=>new THREE.Quaternion().setFromUnitVectors(vec(up),vec(axis).normalize())

  // Keep one indexed mesh per finish, with separate normals along hard edges.
  function part(m,g,p,q) {
    if(q) g.applyQuaternion(q.isQuaternion?q:new THREE.Quaternion().setFromEuler(new THREE.Euler(...q)))
    if(p) g.translate(...p)
    if(!batches.has(m)) batches.set(m,{pos:[],nor:[],idx:[]})
    const {pos,nor,idx}=batches.get(m), base=pos.length/3
    const a=g.attributes
    for(let i=0;i<a.position.array.length;i++){
      pos.push(a.position.array[i])
      nor.push(a.normal.array[i])
    }
    if(g.index) for(const i of g.index.array) idx.push(base+i)
    else for(let i=0;i<a.position.count;i++) idx.push(base+i)
    g.dispose()
  }
  function finish(){
    for(const [m,{pos,nor,idx}] of batches) {
      const g=new THREE.BufferGeometry()
      g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3))
      g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3))
      g.setIndex(idx)
      const mesh=new THREE.Mesh(g,m)
      mesh.name=m.name
      root.add(mesh)
    }
    return root
  }
  function box(m,p,d,b=0,q) {
    part(m,b?new RoundedBoxGeometry(...d,1,b):new THREE.BoxGeometry(...d),p,q)
  }
  function oval(m,p,d,n=12,l=8) {
    part(m,new THREE.SphereGeometry(1,n,l).scale(...d),p)
  }
  function cyl(m,p,r,h,v=Y,n=16,top=r){
    part(m,new THREE.CylinderGeometry(top,r,h,n),p,orient(Y,v))
  }
  function rod(m,a,b,r,n=8,t=r){
    const p=vec(a),u=vec(b).sub(p)
    cyl(m,p.addScaledVector(u,.5).toArray(),r,u.length(),u.toArray(),n,t)
  }
  function turn(m,p,v,profile,n=24){
    part(m,new THREE.LatheGeometry(profile.map(a=>new THREE.Vector2(...a)),n),p,orient(Y,v))
  }
  function ring(m,p,v,r,w,n=24,s=6){
    part(m,new THREE.TorusGeometry(r,w,s,n),p,orient(Z,v))
  }
  function pipe(m,pts,r,n=pts.length*2,s=6,closed=false){
    const curve=new THREE.CatmullRomCurve3(pts.map(vec),closed)
    part(m,new THREE.TubeGeometry(curve,n,r,s,closed))
  }
  // Flat castings drawn across the machine or in side elevation.
  function plate(m,pts,center,depth,bevel=0,side=false){
    const shape=new THREE.Shape(pts.map(a=>new THREE.Vector2(...a)))
    const g=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:!!bevel,bevelSize:bevel,bevelThickness:bevel,bevelSegments:1})
    g.translate(0,0,-depth/2)
    if(side) g.rotateY(-PI/2)
    part(m,g,side?[center,0,0]:[0,0,center])
  }

  root.name='Lever-operated petrol dispenser'
  const red=mat('Oxblood tank enamel',0xa53828,.35,.35)
  const poppy=mat('Polished vermilion pump housing',0xc64b31,.35,.31)
  const green=mat('Dark malachite ironwork',0x195152,.35,.43)
  const raised=mat('Painted raised relief',0x317065,.38,.35)
  const black=mat('Blackened steel',0x2d393d,.47,.53)
  const rust=mat('Worn iron edges',0x755442,.58,.47)
  const brass=mat('Burnished brass castings',0xda9b46,.28,.73)
  const bright=mat('Bright brass edging',0xfad584,.26,.66)
  const old=mat('Oxidized bronze unions',0x916031,.44,.66)
  const copper=mat('Exposed copper line',0xb07249,.4,.67)
  const dial=mat('Porcelain face',0xffedc6,.39,.08)
  const cream=mat('Warm cream coach lining',0xf1cf91,.48,.17)
  const ink=mat('Gauge graduations',0x293334,.65)
  const rubber=mat('Rubber hose jacket',0x302f32,.83)
  const amber=mat('Amber sight glass liquid',0xe49725,.21,.26)
  const glass=mat('Protective gauge glass',0x9dd4ca,.094,.17,{transparent:true,opacity:.19,depthWrite:false})
  const oak=mat('Dark varnished oak handle',0x824129,.42,.06)
  const oakLight=mat('Rubbed grip highlights',0xb9703b,.44,.1)

  // Anchored cast foot with a hollow rolled edge and radial reinforcing webs.
  cyl(black,[0,.023,0],.37,.046,Y,36)
  turn(green,[0,0,0],Y,[[.369,.027],[.381,.034],[.381,.051],[.367,.063],
    [.327,.065],[.305,.074],[.285,.105],[.275,.148],[.279,.18],[.302,.195],
    [.302,.212],[.291,.222],[.18,.222]],36)
  ring(rust,[0,.05,0],Y,.377,.004,36,5)
  ring(brass,[0,.204,0],Y,.302,.007,36)
  for(let i=0;i<8;i++){
    const a=i*PI/4+.196
    const x=sin(a),z=cos(a)
    box(raised,[.291*x,.119,.291*z],[.031,.127,.047],.011,[-.286*cos(a),a,-.286*sin(a)])
    cyl(black,[.336*x,.064,.336*z],.025,.01,Y,10)
    cyl(old,[.336*x,.078,.336*z],.018,.024,Y,6)
  }

  // Drawn steel reservoir, brass beadings and enamel access cover.
  turn(red,[0,0,0],Y,[[.22,.193],[.273,.199],[.282,.226],[.274,.241],[.271,.269],
    [.271,.792],[.278,.818],[.281,.84],[.271,.867],[.243,.88],[.12,.89]],40)
  for(const y of [.242,.806]){
    ring(poppy,[0,y,0],Y,.274,.009,40)
    ring(brass,[0,y+(y<.5?.014:-.014),0],Y,.272,.005,40)
  }
  for(let i=1;i<12;i++){
    if(i===1||i===11) continue
    const a=i*PI/6
    const x=sin(a),z=cos(a)
    rod(poppy,[.268*x,.28,.268*z],[.268*x,.776,.268*z],.012)
    for(const y of [.296,.759]) cyl(old,[.279*x,y,.279*z],.009,.008,[x,0,z],7)
  }
  const door=(w,lo,hi)=>{
    const path=[[-w,lo+.048],[-w+.058,lo],[w-.058,lo],[w,lo+.048]]
    for(let i=0;i<=12;i++) path.push([w*cos(i*PI/12),hi-.119+.119*sin(i*PI/12)])
    return path
  }
  plate(old,door(.174,.291,.756),.231,.057,.006)
  plate(brass,door(.167,.301,.745),.269,.023,.005)
  plate(green,door(.147,.319,.725),.285,.014,.006)
  for(const s of sides) for(const y of [.369,.603]){
    cyl(bright,[s*.135,y,.302],.011,.012,Z,8)
    box(black,[s*.135,y,.309],[.012,.002,.002],0,[0,0,.52*s])
  }
  // Raised fuel-drop medallion and three shallow cast louvers.
  cyl(raised,[0,.571,.301],.11,.015,Z,28)
  cyl(cream,[0,.571,.312],.099,.011,Z,28)
  ring(brass,[0,.571,.32],Z,.098,.006,28)
  plate(red,[[0,.649],[.026,.599],[.046,.563],[.048,.542],[.038,.521],
    [.019,.508],[0,.504],[-.021,.509],[-.039,.524],[-.048,.543],[-.045,.568],[-.024,.603]],.324,.006,.003)
  pipe(poppy,[[.006,.519,.334],[.025,.525,.334],[.037,.547,.334]],.004,6)
  for(let k=0;k<3;k++){
    box(black,[0,.369+.028*k,.299],[.163,.018,.012],.005)
    box(raised,[0,.376+.028*k,.309],[.167,.016,.02],.007,[.32,0,0])
  }
  // Hinged rear inspection hatch and plumbed tank drain.
  box(green,[0,.53,-.267],[.185,.401,.042],.019)
  box(raised,[0,.535,-.293],[.151,.367,.012],.006)
  for(const y of [.42,.65]){
    cyl(brass,[-.093,y,-.287],.014,.079,Y,10)
    box(old,[-.073,y,-.288],[.057,.031,.031],.004)
  }
  box(old,[.066,.532,-.303],[.059,.031,.016],.006)
  cyl(brass,[.08,.532,-.316],.021,.026,Z,8)
  cyl(old,[0,.248,-.287],.047,.109,Z,8)
  cyl(black,[0,.248,-.349],.029,.027,Z,6)

  // Flange and ogee shoulder under the reciprocating barrel.
  turn(green,[0,0,0],Y,[[.264,.826],[.3,.833],[.306,.841],[.306,.867],[.296,.882],
    [.276,.89],[.247,.917],[.215,.948],[.168,.964],[.147,.991],[.133,1.003]],36)
  ring(bright,[0,.84,0],Y,.303,.006,36)
  ring(raised,[0,.889,0],Y,.276,.007,32)
  for(let i=0;i<12;i++){
    const a=(i+.5)*PI/6
    cyl(old,[.286*sin(a),.888,.286*cos(a)],.014,.022,Y,6)
  }
  cyl(brass,[0,1.152,0],.141,.386,Y,28)
  turn(poppy,[0,0,0],Y,[[.149,.952],[.172,.97],[.173,.992],[.161,1.005],
    [.153,1.028],[.153,1.309],[.175,1.337],[.175,1.362],[.165,1.378],
    [.142,1.383],[.12,1.393],[.088,1.417],[.054,1.436]],28)
  for(const y of [1.011,1.325]) ring(brass,[0,y,0],Y,.157,.009,28)
  for(const y of [1.041,1.296]) ring(cream,[0,y,0],Y,.154,.004,28,5)
  for(let i=3;i<=9;i++){
    const a=TAU*i/12
    cyl(red,[.153*sin(a),1.172,.153*cos(a)],.013,.222,Y,8)
  }
  cyl(old,[0,1.421,0],.088,.055,Y,16)
  cyl(brass,[0,1.452,0],.072,.046,Y,8)
  cyl(black,[0,1.492,0],.044,.066,Y,14)
  cyl(bright,[0,1.523,0],.029,.091,Y,14)

  // Porcelain mechanical quantity indicator with raised graduations.
  const cy=1.201
  cyl(old,[0,cy,.143],.107,.155,Z)
  turn(green,[0,cy,0],Z,[[.083,.139],[.123,.153],[.155,.173],[.17,.19],
    [.172,.232],[.166,.247],[.142,.254],[.124,.238]],32)
  cyl(brass,[0,cy,.236],.169,.042,Z,36)
  cyl(black,[0,cy,.26],.151,.016,Z,36)
  cyl(dial,[0,cy,.269],.143,.012,Z,36)
  ring(bright,[0,cy,.258],Z,.162,.008,36)
  turn(old,[0,cy,0],Z,[[.15,.254],[.158,.268],[.155,.3],[.15,.313],
    [.143,.315],[.141,.309],[.142,.274],[.15,.254]],36)
  ring(bright,[0,cy,.311],Z,.148,.005,36)
  ring(brass,[0,cy,.277],Z,.089,.002,32,4)
  for(let i=0;i<=32;i++){
    const a=(i-16)*PI/21,r=i%4===0?.112:.122
    box(i<28?ink:red,[r*sin(a),cy+r*cos(a),.279],
      [i%4===0?.009:.004,i%4===0?.033:.016,.003],0,[0,0,-a])
  }
  plate(red,[[.021,cy+.009],[-.077,cy+.082],[-.008,cy-.018],[.036,cy-.043]],.283,.003,.001)
  cyl(old,[0,cy,.289],.026,.012,Z,16)
  cyl(bright,[0,cy,.299],.015,.009,Z,8)
  cyl(glass,[0,cy,.309],.146,.006,Z,36)
  for(const s of sides) cyl(old,[s*.058,cy-.086,.28],.006,.008,Z,7)

  // Side sight feed with guards, lower petcock and graduated brass spine.
  for(const y of [1.015,1.326]){
    cyl(brass,[-.194,y,.013],.033,.17,X,10)
    cyl(old,[-.263,y,.013],.049,.046,Y,10)
    cyl(brass,[-.263,y+(y<1.2?.03:-.03),.013],.054,.018,Y,12)
  }
  cyl(amber,[-.263,1.121,.013],.031,.155)
  cyl(glass,[-.263,1.17,.013],.039,.238)
  for(const k of sides) cyl(bright,[-.263+k*.042,1.17,.029],.006,.248,Y,7)
  box(brass,[-.22,1.169,.029],[.02,.249,.025],.002)
  for(let i=0;i<10;i++) box(black,[-.222,1.075+.021*i,.045],[i%3===0?.035:.017,.004,.004])
  cyl(brass,[-.263,.981,.013],.023,.049,Y,8)
  rod(old,[-.299,.963,.009],[-.229,.963,.009],.01)
  pipe(copper,[[-.263,1.348,.013],[-.263,1.362,-.083],[-.198,1.282,-.169],
    [-.115,1.043,-.193],[-.109,.928,-.17]],.016,16,8)

  // Ribbed cast lever. Rear clevis is fixed, the centre pin lifts the piston.
  const yAt=x=>1.574+.433*x
  for(const s of sides){
    const strut=[[.108,1.304],[.167,1.303],[.241,1.62],[.237,1.675],[.191,1.684],[.182,1.573]]
    plate(green,strut,s*.053,.029,.005)
    cyl(old,[.152,1.334,s*.077],.032,.034,Z,10)
  }
  const lever=[[-.705,yAt(-.705)-.023],[-.705,yAt(-.705)+.024],
    [-.041,1.608],[.053,1.638],[.197,1.699],[.237,1.695],[.252,1.659],
    [.223,1.634],[.04,1.551],[-.046,1.51]]
  plate(green,lever,0,.054,.008)
  for(const s of sides){
    const recess=[[-.628,yAt(-.628)],[-.09,1.552],[-.077,1.524],[-.627,yAt(-.627)-.011]]
    plate(raised,recess,.036*s,.007,.002)
    rod(brass,[-.638,yAt(-.638)-.003,.042*s],[-.083,1.537,.042*s],.006,7)
  }
  for(const [x,w] of [[0,.049],[.216,.046]]){
    const p=yAt(x)
    cyl(green,[x,p,0],w,.133,Z,16)
    cyl(brass,[x,p,0],w*.78,.151,Z,12)
    cyl(old,[x,p,0],w*.52,.179,Z,8)
  }
  const axis=vec([-1,-.433,0]).normalize().toArray(), stem=[-.679,yAt(-.679),0]
  turn(oak,stem,axis,[[.023,0],[.031,.019],[.033,.045],[.034,.07],
    [.038,.116],[.034,.184],[.043,.203],[.043,.229],[.03,.244],[0,.247]],20)
  cyl(brass,vec(stem).addScaledVector(vec(axis),.015).toArray(),.047,.049,axis,16)
  for(const t of [.05,.191,.214]){
    const p=vec(stem).addScaledVector(vec(axis),t)
    cyl(oakLight,p.toArray(),t>.2?.044:.036,.006,axis,16)
  }

  // Outlet union, reinforced hose and return hook.
  cyl(brass,[.206,1.246,-.022],.055,.18,X,12)
  cyl(old,[.282,1.246,-.022],.067,.077,X,8)
  cyl(bright,[.329,1.246,-.022],.047,.059,X,14)
  pipe(rubber,[[.334,1.246,-.022],[.464,1.244,-.022],[.626,1.135,-.072],
    [.714,.863,-.074],[.723,.451,-.008],[.657,.229,.134],[.551,.18,.217],
    [.431,.236,.263],[.396,.404,.26],[.442,.62,.236]],.031,44,10)
  for(const x of [.355,.376,.397]) cyl(black,[x,1.246,-.02],.038,.012,X,12)
  pipe(old,[[.238,.752,.076],[.321,.748,.175],[.415,.739,.224],[.493,.748,.211],[.511,.809,.2]],.015,14,7)
  cyl(old,[.279,.753,.094],.038,.075,[1,0,.46],10)
  // Brass stopcock, narrow tapered spout and lever guard.
  const a=[.429,.555,.243],b=[.459,.781,.222]
  rod(old,a,b,.037,12,.042)
  rod(black,[.435,.605,.239],[.453,.733,.226],.045,12)
  for(let i=0;i<5;i++) cyl(rubber,[.439+.003*i,.618+.024*i,.239-.002*i],.049,.009,[.136,1,-.09],12)
  cyl(brass,[.431,.575,.242],.048,.041,[.133,1,-.09],8)
  cyl(brass,[.458,.754,.223],.051,.048,[.133,1,-.09],8)
  cyl(brass,[.458,.814,.219],.058,.086,Z,16)
  cyl(old,[.458,.814,.271],.031,.042,Z,8)
  pipe(brass,[[.477,.837,.218],[.469,.921,.21],[.423,.973,.199],[.359,1.005,.171]],.03,12,10)
  rod(bright,[.41,.98,.193],[.315,1.026,.161],.03,12,.019)
  cyl(black,[.312,1.028,.16],.015,.006,[-1,.48,-.33],10)
  pipe(brass,[[.452,.597,.243],[.526,.603,.238],[.563,.674,.227],[.541,.792,.218],[.477,.817,.217]],.011,14)
  rod(black,[.482,.81,.249],[.522,.674,.244],.012,8,.018)
  return finish()
}
