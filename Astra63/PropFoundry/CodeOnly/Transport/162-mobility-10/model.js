import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export const view=[1.53,.69,1]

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
  // Faces are drawn either across the car (x,y), or in elevation (z,y).
  function plate(m,pts,center,depth,bevel=0,side=false){
    const shape=new THREE.Shape(pts.map(a=>new THREE.Vector2(...a)))
    const g=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:!!bevel,bevelSize:bevel,bevelThickness:bevel,bevelSegments:1})
    g.translate(0,0,-depth/2)
    if(side) g.rotateY(-PI/2)
    part(m,g,side?[center,0,0]:[0,0,center])
  }

  root.name='Chain-drive freight lorry'
  const blue=mat('Prussian blue carriage enamel',0x24546b,.36,.33)
  const deep=mat('Fender blue black',0x223842,.33,.5)
  const trim=mat('Blue painted iron fittings',0x326679,.43,.33)
  const frame=mat('Forged chassis rails',0x303438,.57,.4)
  const steel=mat('Worn cast iron',0x526062,.4,.56)
  const chain=mat('Oily chain steel',0x464949,.44,.7)
  const ochre=mat('Warm brass fastenings',0xd29951,.32,.65)
  const gold=mat('Polished yellow metal',0xf6c46c,.29,.62)
  const paint=mat('Oxblood red wheel enamel',0xa43e29,.41,.29)
  const edge=mat('Vermilion wheel rims',0xcd6041,.42,.26)
  const tyre=mat('Solid charcoal rubber',0x343436,.89)
  const dark=mat('Engine air intake shadows',0x1e272b,.86)
  const lamp=mat('Lamp reflector glass',0xffdfa3,.22,.22,{emissive:0x432808})
  const red=mat('Ruby tail lamp lens',0xb62718,.26,.22)
  const cream=mat('Buff pinstriping',0xffdda0,.48,.15)
  const top=mat('Weathered oatmeal duck cloth',0xccad78,.86)
  const topEdge=mat('Tanned awning seam',0x98744c,.76)
  const wood=mat('Dark oak cab trim',0x82512e,.52)
  const boards=[0xb77941,0xc88a4e,0xb67740,0xa56332].map((c,i)=>mat('Oil stained oak '+(i+1),c,.68))
  const pine=mat('Pale deal crate slats',0xd4a565,.71)
  const crate=mat('Shipping case end grain',0xb8864a,.72)
  const strap=mat('Tarred cargo webbing',0x6c3d25,.77)
  const seat=mat('Saddle leather',0x693e30,.53)
  const pad=mat('Rubbed saddle leather',0x86513b,.58)
  const tank=mat('Patinated fuel tank',0x60594a,.46,.5)

  // Twin pressed channel rails, layered springs and jackshaft.
  for(const s of sides){
    box(frame,[s*.453,.683,0],[.108,.189,4.583],.013)
    for(const h of [.59,.768]) box(steel,[s*.454,h,0],[.129,.017,4.58])
    for(const [z,y] of [[1.556,.43],[-1.419,.478]]){
      for(let j=0;j<4;j++){
        const r=.556-j*.077
        pipe(steel,[-1,-.72,0,.72,1].map(t=>[s*.459,y+.061+.118*t*t+j*.022,z+r*t]),.022,9,5)
      }
      for(const k of sides) {
        box(frame,[s*.454,y+.199,z+.538*k],[.072,.145,.086],.01)
        cyl(ochre,[s*.498,y+.163,z+.538*k],.022,.033,X,8)
        rod(ochre,[s*.497,y-.027,z+.067*k],[s*.497,y+.148,z+.067*k],.012)
      }
    }
  }
  for(const z of [-2.158,-1.42,-.64,.387,1.575,2.17]) box(frame,[0,.67,z],[.884,.12,.105])
  cyl(steel,[0,.43,1.556],.056,1.59,X,10)
  cyl(steel,[0,.478,-1.419],.08,1.66,X,12)
  box(frame,[0,.686,1.167],[.669,.437,1.329],.056)
  oval(frame,[0,.529,-.275],[.256,.164,.19])
  cyl(steel,[0,.546,-.276],.053,1.497,X)
  cyl(steel,[0,.414,1.405],.021,1.364,X)
  // Driven rear sprocket, return chains and a close fitting drip shield.
  for(const s of sides){
    const x=s*.612
    for(const [z,h,r] of [[-1.419,.478,.248],[-.276,.546,.132]]){
      cyl(frame,[x,h,z],r,.049,X,24)
      ring(ochre,[x+s*.023,h,z],X,r-.04,.012,20)
      cyl(steel,[x+s*.03,h,z],.073,.042,X,12)
    }
    const belt=[[x,.725,-1.419],[x,.715,-.96],[x,.68,-.27],[x,.63,-.163],[x,.543,-.142],
      [x,.444,-.19],[x,.411,-.276],[x,.319,-.869],[x,.23,-1.419],[x,.296,-1.603],[x,.475,-1.671],[x,.661,-1.594]]
    pipe(chain,belt,.024,37,6,true)
    for(let j=0;j<18;j++){
      cyl(steel,[x+s*.019,.411-.01*j,-.276-.063*j],.011,.021,X,6)
    }
    box(deep,[x,.754,-.83],[.155,.052,1.31],.016,[-.042,0,0])
  }

  // Cast spoke wheels. Twin bands of solid rubber on the driven axle.
  for(const s of sides) for(const rear of [false,true]){
    const r=rear?.478:.43,z=rear?-1.419:1.556,x=rear?.799:.789,w=rear?.12:.073
    const p=[s*x,r,z], axis=[s,0,0]
    for(const dist of (rear?[-.063,.063]:[0])){
      const a=w/(rear?2:1)
      turn(tyre,[s*(x+dist),r,z],axis,[[r-.088,-a],[r-.028,-a],[r-.006,-a+.013],[r,-a+.026],
        [r,a-.026],[r-.006,a-.013],[r-.028,a],[r-.088,a],[r-.088,-a]],32)
    }
    turn(paint,p,axis,[[r-.123,-w*.67],[r-.111,-w],[r-.086,-w-.003],[r-.08,-w],
      [r-.08,w],[r-.085,w+.009],[r-.118,w+.009],[r-.133,w*.66],[r-.133,-w*.68],[r-.123,-w*.67]],28)
    ring(edge,[s*(x+w+.009),r,z],X,r-.104,.011,28)
    ring(steel,[s*(x+w+.003),r,z],X,r-.079,.009,28)
    for(let i=0;i<10;i++){
      const a=i*TAU/10+.16
      const off=(d,k=0)=>[s*(x+k),r+cos(a)*d,z+sin(a)*d]
      rod(paint,off(.085),off(r-.124),rear?.048:.041,7,.026)
      cyl(ochre,off(r-.104,w+.022),.012,.017,X,6)
    }
    cyl(paint,p,.129,2*w+.042,X,16)
    cyl(frame,[s*(x+w+.032),r,z],.1,.044,X,14)
    cyl(ochre,[s*(x+w+.063),r,z],.057,.054,X,8)
    for(let i=0;i<6;i++) cyl(edge,[s*(x+w+.058),r+.08*cos(i*PI/3),z+.08*sin(i*PI/3)],.012,.027,X,6)
  }

  // Hardwood load deck and drop sides. Hinges and locking pins are outboard.
  for(const s of sides) box(wood,[s*.479,.833,-1.238],[.132,.127,2.395],.014)
  for(const z of [-2.318,-1.584,-.851,-.119]){
    box(steel,[0,.928,z],[1.854,.104,.093],.011)
    for(const s of sides){
      box(blue,[s*.893,1.316,z],[.062,.722,.069],.007)
      box(trim,[s*.902,1.035,z],[.073,.174,.102],.01)
      box(steel,[s*.903,1.667,z],[.07,.028,.078])
      for(const y of [1.118,1.331,1.546]) cyl(ochre,[s*.93,y,z],.016,.025,X,7)
      for(const h of [.998,1.061]) cyl(frame,[s*.947,h,z],.014,.017,X,7)
    }
  }
  for(let i=0;i<11;i++) box(boards[i%4],[(i-5)*.156,1.005,-1.217],[.152,.068,2.404],.005)
  for(const s of sides){
    box(blue,[s*.845,.987,-1.215],[.092,.121,2.421],.008)
    box(cream,[s*.894,.976,-1.215],[.006,.015,2.415])
    for(let i=0;i<3;i++){
      const y=1.125+i*.213
      box(boards[i],[s*.823,y,-1.215],[.069,.163,2.409],.009)
      box(boards[(i+1)%4],[0,y,-1.218+s*1.161],[1.572,.162,.076],.008)
    }
    box(wood,[s*.824,1.655,-1.215],[.087,.071,2.402],.008)
    for(const z of [-2.37,-.06]){
      if(s>0) box(wood,[0,1.655,z],[1.58,.07,.089],.01)
      for(const x of [.282,.751]){
        box(blue,[s*x,1.336,z+(z<-.5?-.063:.056)],[.058,.673,.046],.008)
      }
    }
    box(blue,[s*.551,.988,-2.426],[.104,.228,.054],.011)
    cyl(steel,[s*.544,1.036,-2.46],.032,.157,X,10)
    for(const x of [.282,.751]) for(let k=0;k<3;k++) cyl(ochre,[s*x,1.127+.213*k,-2.463],.016,.023,Z,6)
    box(frame,[s*.761,.86,-2.287],[.15,.115,.067],.019)
    cyl(red,[s*.761,.856,-2.339],.046,.046,Z)
  }
  box(wood,[0,.984,-2.377],[1.63,.104,.106],.01)

  // Two braced packing cases lashed to the bed, leaving the side gates readable.
  function packingCase(x,z,w,d,h){
    const high=1.04+h
    box(crate,[x,1.04+h/2,z],[w,h,d],.01)
    for(let j=0;j<5;j++){
      box(boards[(j+1)%3],[x+(j-2)*w/5,high,z],[w/5-.005,.022,d],.003)
    }
    for(const s of sides){
      for(const y of [1.092,high-.048]){
        box(pine,[x+s*(w*.5+.008),y,z],[.031,.086,d])
        box(pine,[x,y,z+s*(d*.5+.01)],[w,.086,.031])
      }
      box(pine,[x+s*(w*.5-.038),high+.019,z],[.075,.034,d])
      for(const k of sides) box(pine,[x+s*(w*.5+.009),1.04+h/2,z+k*(d*.5-.048)],[.031,h-.18,.09])
      const run=d-.212,rise=h-.186
      box(pine,[x+s*(w*.5+.011),1.04+h/2,z],[.036,.079,Math.hypot(run,rise)],0,[-Math.atan2(rise,run),0,0])
    }
  }
  packingCase(-.363,-.682,.661,.934,.894)
  packingCase(.353,-.682,.661,.934,.805)
  packingCase(0,-1.771,1.369,.932,.624)
  for(const [z,h] of [[-.694,1.98],[-1.746,1.709]]){
    const path=[[-.802,1.02],[-.759,h-.149],[-.69,h],[.001,h],[.65,h-(z> -1?.08:0)],[.732,h-.155],[.794,1.02]]
    for(let i=1;i<path.length;i++){
      const [x,y]=path[i-1], [xx,yy]=path[i]
      box(strap,[(x+xx)/2,(y+yy)/2,z],[Math.hypot(xx-x,yy-y)+.005,.02,.056],0,[0,0,Math.atan2(yy-y,xx-x)])
    }
  }

  // Open cab with waxed canvas roof over timber bows.
  box(blue,[0,.824,.569],[1.634,.139,1.138],.026)
  box(wood,[0,.901,.55],[1.58,.053,1.055],.01)
  box(blue,[0,1.194,.071],[1.596,.659,.095],.018)
  for(let j=0;j<5;j++) box(boards[(j+2)%4],[0,1.589+.132*j,.081],[1.477,.127,.054],.007)
  box(wood,[0,2.248,.083],[1.596,.166,.066],.015)
  for(const s of sides){
    box(blue,[s*.759,1.685,.094],[.087,1.59,.088],.009)
    box(wood,[s*.747,1.885,1.039],[.066,.97,.073],.009)
    box(blue,[s*.746,1.524,1.039],[.079,.291,.087],.007)
    for(const z of [.094,1.039]){
      box(ochre,[s*.751,2.297,z],[.092,.071,.097],.009)
    }
    box(wood,[s*.747,2.367,.577],[.083,.112,1.338],.012)
    plate(blue,[[.04,.891],[.521,.891],[.498,1.08],[.435,1.197],[.204,1.419],[.04,1.419]],s*.738,.099,.015,true)
    plate(blue,[[.869,.895],[1.103,.895],[1.103,1.396],[.995,1.396],[.898,1.076]],s*.748,.085,.011,true)
    pipe(cream,[[s*.799,1.357,.126],[s*.799,1.177,.347],[s*.799,1.051,.42],[s*.799,1.025,.193],[s*.799,1.04,.125],[s*.799,1.357,.126]],.007,18,5)
    box(cream,[s*.818,.823,.554],[.009,.022,1.071])
    rod(ochre,[s*.748,2.044,1.043],[s*.747,2.348,.792],.016,8)
    rod(ochre,[s*.751,2.067,.094],[s*.747,2.347,.333],.017,8)
  }
  const roof=(y,w)=>[[-w,y],[-w+.184,y+.059],[-.41,y+.092],[0,y+.116],[.41,y+.092],[w-.184,y+.059],[w,y]]
  const section=(y,w,h)=>[...roof(y,w),...roof(y-h,w).reverse()]
  plate(top,section(2.442,.929,.061),.617,1.448,.017)
  for(const z of [-.112,1.349]) {
    plate(blue,section(2.39,.928,.117),z,.044,.008)
    pipe(cream,roof(2.309,.915).map(([x,y])=>[x,y,z+(z>0?.033:-.033)]),.009,15)
    pipe(topEdge,roof(2.442,.928).map(([x,y])=>[x,y,z]),.015,15)
  }
  for(const s of sides){
    box(topEdge,[s*.931,2.381,.621],[.024,.051,1.476],.007)
    for(let k=0;k<8;k++) cyl(ochre,[s*.949,2.388,-.045+k*.19],.011,.017,X,6)
  }
  box(wood,[0,1.025,.313],[1.426,.275,.45],.03)
  box(seat,[0,1.173,.329],[1.411,.112,.436],.053)
  box(seat,[0,1.361,.18],[1.391,.316,.102],.049,[-.119,0,0])
  for(let j=0;j<10;j++) box(pad,[(j-4.5)*.129,1.354,.231],[.126,.278,.059],.028,[-.119,0,0])
  box(blue,[0,1.189,1.066],[1.551,.531,.124],.035)
  box(wood,[0,1.394,1.008],[1.448,.245,.071],.02)
  box(ochre,[0,1.519,1.015],[1.485,.022,.092],.007)
  for(const [x,r] of [[.286,.071],[.106,.039],[-.095,.039]]){
    cyl(ochre,[x,1.415,.956],r,.046,Z)
    cyl(cream,[x,1.415,.931],r*.77,.009,Z)
    rod(dark,[x,1.415,.924],[x+.021,1.439,.924],.006)
  }
  const wheel=[.266,1.568,.673]
  rod(steel,[.266,.927,.938],wheel,.033,10)
  ring(wood,wheel,[0,1,-.412],.211,.019,24)
  for(let i=0;i<4;i++){
    const a=(i+.5)*PI/2
    rod(ochre,wheel,[.266+.205*cos(a),1.568+.079*sin(a),.673+.19*sin(a)],.012)
  }
  cyl(ochre,wheel,.043,.091,[0,1,-.412],10)
  for(const x of [.706,.792]){
    rod(steel,[x,.842,.589],[x,1.285,.539],.015)
    oval(wood,[x,1.301,.537],[.024,.055,.025])
  }

  // Fuel reservoir, tool locker and steps tucked between the axles.
  for(const s of sides){
    if(s>0){
      cyl(tank,[s*.729,.678,.203],.151,.561,Z,18)
      for(const z of [.016,.401]) cyl(ochre,[s*.729,.678,z],.157,.038,Z,18)
    } else {
      box(wood,[s*.728,.651,.213],[.338,.247,.565],.021)
      box(deep,[s*.728,.757,.213],[.343,.049,.585],.011)
      box(ochre,[-.909,.703,.211],[.023,.095,.077],.009)
    }
    box(deep,[s*.801,.48,.457],[.391,.069,.922],.016)
    box(boards[0],[s*.817,.516,.428],[.345,.025,.807],.007)
    box(steel,[s*.66,.421,.387],[.506,.049,.075])
    for(let j=0;j<4;j++) box(steel,[s*(.72+j*.075),.531,.407],[.029,.013,.74])
    const shape=[[.822,.503],[.912,.523],[1.066,.921],[1.204,1.016],[1.896,1.016],[2.077,.94],[2.224,.827]]
    const bend=new THREE.CatmullRomCurve3(shape.map(([z,y])=>vec([0,y,z]))).getPoints(18).map(p=>[p.z,p.y])
    plate(deep,[...bend,...bend.slice().reverse().map(([z,y])=>[z,y-.038])],s*.78,.373,.009,true)
    pipe(trim,bend.map(([z,y])=>[s*.974,y-.025,z]),.013,22)
    for(const z of [1.264,1.851]) rod(steel,[s*.468,.726,1.547],[s*.758,.991,z],.024)
  }

  // Compact bonnet, horizontal cooling slots, exposed radiator and crank.
  const hood=[[-.498,.831],[.498,.831],[.498,1.342],[.404,1.451],[-.404,1.451],[-.498,1.342]]
  plate(blue,hood,1.571,.881,.022)
  for(const s of sides){
    for(let j=0;j<5;j++){
      const y=1.026+.063*j
      box(dark,[s*.525,y,1.589],[.021,.038,.518],.01)
      box(trim,[s*.55,y+.023,1.589],[.054,.024,.529],.009,[0,0,.26*s])
    }
    for(const z of [1.213,1.929]){
      box(frame,[s*.529,1.159,z],[.02,.364,.053],.005)
      box(ochre,[s*.548,1.082,z],[.03,.077,.075],.006)
    }
    box(cream,[s*.522,1.321,1.568],[.012,.012,.813])
    box(ochre,[s*.342,1.473,1.572],[.022,.014,.879])
    cyl(deep,[s*.661,1.514,1.147],.059,.195,Y,10)
    cyl(lamp,[s*.661,1.559,1.147],.064,.099,Y,8)
    cyl(ochre,[s*.661,1.632,1.147],.082,.051,Y,10,.038)
    rod(steel,[s*.655,1.452,1.15],[s*.655,1.388,1.08],.027)
  }
  plate(deep,hood,2.078,.116,.027)
  box(ochre,[0,1.443,2.072],[.84,.087,.176],.023)
  box(dark,[0,1.126,2.159],[.856,.532,.041],.018)
  for(let j=-14;j<=14;j++) box(steel,[j*.028,1.133,2.183],[.009,.492,.014])
  for(let j=0;j<4;j++) box(deep,[0,.927+j*.14,2.198],[.861,.031,.029],.007)
  for(const s of sides) {
    box(steel,[s*.437,1.127,2.171],[.041,.544,.072],.011)
    for(let j=0;j<3;j++) cyl(ochre,[s*.437,.921+.217*j,2.211],.014,.015,Z,7)
    cyl(steel,[s*.657,.947,2.061],.037,.329)
    cyl(deep,[s*.657,1.189,2.061],.124,.186,Z,18,.151)
    cyl(ochre,[s*.657,1.189,2.161],.151,.063,Z,20)
    cyl(lamp,[s*.657,1.189,2.199],.122,.021,Z,20)
    ring(gold,[s*.657,1.189,2.192],Z,.137,.009,20)
    cyl(frame,[s*.657,1.346,2.082],.033,.056,Y,10)
    box(frame,[s*.483,.701,2.148],[.397,.193,.127],.025)
    box(steel,[s*.655,.758,2.098],[.085,.11,.162],.019)
  }
  cyl(ochre,[0,1.517,2.065],.061,.08)
  cyl(gold,[0,1.57,2.065],.079,.03,Y,10)
  box(blue,[0,.686,2.264],[1.765,.168,.118],.021)
  for(const s of sides){
    box(steel,[s*.834,.686,2.264],[.086,.177,.127],.017)
    for(const x of [.396,.498]) cyl(ochre,[s*x,.686,2.333],.022,.032,Z,7)
  }
  pipe(steel,[[0,.689,2.267],[0,.689,2.391],[-.159,.589,2.413],[-.159,.589,2.494]],.019,10)
  cyl(wood,[-.159,.589,2.491],.029,.106,Z,10)
  return finish()
}
