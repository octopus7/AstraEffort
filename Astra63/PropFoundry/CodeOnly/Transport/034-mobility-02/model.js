import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export const view=[1.13,.62,1]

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

  root.name='Brass-lamp touring motorcar'
  const enamel=mat('Bottle green coach lacquer',0x146152,.29,.22)
  const shade=mat('Deep green fender enamel',0x153c3e,.31,.34)
  const raised=mat('Freshly polished green louvers',0x237363,.34,.28)
  const brass=mat('Polished yellow brass',0xf2b956,.26,.72)
  const line=mat('Coach lining in ochre gold',0xffda8a,.32,.44)
  const bronze=mat('Tarnished brass mountings',0xa86a2a,.42,.64)
  const steel=mat('Blued spring steel',0x35434a,.45,.6)
  const iron=mat('Oiled dark chassis',0x212a30,.57,.36)
  const rubber=mat('Grey natural rubber',0xb6aa93,.84)
  const rim=mat('Blackened rim seat',0x323c41,.45,.44)
  const wood=mat('Honey ash wheel spokes',0xc37b38,.43)
  const walnut=mat('Varnished dashboard walnut',0x743923,.35)
  const hide=mat('Chestnut leather',0x85392b,.57)
  const cush=mat('Oxblood pleated upholstery',0x9b4934,.54)
  const welt=mat('Dark leather piping',0x522c28,.58)
  const canvas=mat('Faded tan folded roof',0xb79a68,.9)
  const white=mat('Ivory gauge face',0xede2bd,.4)
  const lens=mat('Fluted silvered lamp glass',0xffe9b4,.19,.23,{emissive:0x533d20})
  const glass=mat('Green edged windscreen glass',0xa1d5d1,.12,.18,
    {transparent:true,opacity:.27,depthWrite:false})
  const ruby=mat('Ruby tail lamp',0xbe3020,.24,.21)
  const radiator=mat('Recessed radiator core',0x182c2d,.68,.24)
  const fin=mat('Dark bronze radiator fins',0x67513a,.44,.53)

  // Ladder frame, crankcase and driveline.
  for(const s of sides) {
    box(iron,[s*.405,.455,0],[.073,.118,3.42],.012)
    for(const z of [-1.18,1.18]){
      for(let i=0;i<3;i++){
        const l=.445-.076*i, y=.339-.014*i
        pipe(steel,[-1,-.6,0,.6,1].map(t=>[s*.405,y+.104*t*t,z+l*t]),.017,8,5)
      }
      for(const t of sides) rod(bronze,[s*.43,.355,z+t*.054],[s*.43,.456,z+t*.054],.011)
    }
  }
  for(const z of [-1.63,-.39,.49,1.63]) box(steel,[0,.451,z],[.88,.086,.08],.011)
  for(const z of [-1.18,1.18]) cyl(steel,[0,.395,z],.046,1.44,X,12)
  oval(iron,[0,.397,-1.18],[.174,.128,.144])
  cyl(steel,[0,.391,-.24],.052,1.85,Z,10)
  box(iron,[0,.518,.87],[.48,.3,.87],.04)
  cyl(steel,[0,.328,1.06],.016,1.32,X,8)
  box(walnut,[0,.529,-.445],[1.085,.092,1.975],.022)

  // Narrow clincher tyres, varnished artillery wheels with brass hub retainers.
  for(const s of sides) for(const z of [-1.18,1.18]){
    const p=[s*.694,.395,z],axis=[s,0,0]
    turn(rubber,p,axis,[[.302,-.036],[.316,-.053],[.345,-.059],[.379,-.046],
      [.395,-.018],[.395,.018],[.379,.046],[.345,.059],[.316,.053],[.302,.036],[.302,-.036]],32)
    turn(rim,p,axis,[[.26,-.025],[.292,-.039],[.31,-.048],[.316,-.036],
      [.316,.036],[.309,.047],[.294,.041],[.26,.025],[.26,-.025]],32)
    ring(wood,p,X,.268,.022,32)
    ring(brass,[s*.736,.395,z],X,.303,.006,32,5)
    for(let i=0;i<12;i++){
      const a=i*PI/6
      const spoke=r=>[s*.695,.395+r*cos(a),z+r*sin(a)]
      rod(wood,spoke(.045),spoke(.269),.024,7,.013)
    }
    cyl(enamel,p,.088,.114,X,16)
    cyl(bronze,[s*.75,.395,z],.073,.021,X,16)
    cyl(brass,[s*.772,.395,z],.046,.037,X,8,.039)
    for(let k=0;k<6;k++){
      const a=k*PI/3
      cyl(line,[s*.764,.395+.06*cos(a),z+.06*sin(a)],.007,.011,X,6)
    }
  }

  // Swept mudguards and their rolled edges, continuous into the steps.
  for(const s of sides){
    for(const t of sides){
      const path=[[.522,.409],[.62,.419],[.672,.514],[.745,.716],[.865,.851],
        [1.02,.922],[1.21,.94],[1.391,.928],[1.566,.889],[1.705,.82],[1.72,.793]]
      const edge=new THREE.CatmullRomCurve3(path.map(([z,y])=>vec([0,y,t*z])))
      const yz=edge.getPoints(19).map(v=>[v.z,v.y])
      plate(shade,[...yz,...yz.slice().reverse().map(([z,y])=>[z,y-.025])],s*.687,.285,.007,true)
      pipe(raised,yz.map(([z,y])=>[s*.834,y,z]),.012,21)
      pipe(brass,yz.map(([z,y])=>[s*.836,y-.012,z]),.004,21,5)
      for(const z of [.963,1.436]){
        rod(steel,[s*.416,.502,t*1.156],[s*.653,.887,t*z],.017)
      }
    }
    box(shade,[s*.664,.39,0],[.337,.057,1.23],.016)
    box(bronze,[s*.83,.385,0],[.014,.029,1.22],.004)
    for(let i=0;i<5;i++) box(iron,[s*(.566+.05*i),.422,0],[.031,.018,1.12],.005)
    for(const z of [-.441,.359]) box(steel,[s*.61,.365,z],[.395,.049,.042])
  }

  // Rear body tub, doors, top coaming and luggage.
  box(enamel,[0,.618,-.461],[1.126,.162,1.943],.056)
  box(enamel,[0,.877,-1.376],[1.082,.142+.4,.146],.052)
  const sill=[[-1.41,.614],[-1.41,1.111],[-1.31,1.137],[-1.19,1.084],[-1.02,.972],
    [-.764,.922],[-.563,.94],[-.446,1.035],[-.343,1.033],[-.208,.894],[.197,.864],[.37,1.072],[.484,1.087],[.484,.61]]
  for(const s of sides){
    plate(enamel,sill,s*.523,.068,.013,true)
    pipe(welt,sill.slice(1,-1).map(([z,y])=>[s*.537,y+.004,z]),.023,35)
    pipe(line,sill.slice(1,-1).map(([z,y])=>[s*.57,y-.036,z]),.006,34,5)
    box(brass,[s*.563,.587,-.426],[.014,.019,1.82])
    for(const [a,b,h] of [[-.964,-.515,.925],[-.181,.208,.86]]){
      pipe(shade,[[a,h],[a,.683],[a+.03,.645],[b-.027,.645],[b,.683],[b,h-.01]].map(([z,y])=>[s*.571,y,z]),.008,20)
      for(const y of [.698,h-.064]) box(brass,[s*.582,y,b],[.025,.044,.03],.006)
      cyl(bronze,[s*.586,h-.081,a+.067],.029,.025,X,12)
      box(brass,[s*.61,h-.074,a+.104],[.025,.024,.112],.011)
    }
  }
  box(walnut,[0,.588,-1.611],[1.027,.068,.39],.019)
  box(hide,[0,.806,-1.616],[.963,.352,.334],.039)
  box(welt,[0,.934,-1.616],[.967,.028,.338],.01)
  box(cush,[0,.988,-1.616],[.975,.101,.343],.03)
  for(const s of sides){
    box(welt,[s*.32,.828,-1.788],[.06,.403,.014],.005)
    box(welt,[s*.32,1.041,-1.617],[.06,.018,.321],.005)
    box(brass,[s*.32,.919,-1.802],[.077,.084,.021],.009)
    cyl(bronze,[s*.538,.668,-1.533],.062,.096,Z)
    cyl(ruby,[s*.538,.668,-1.586],.048,.029,Z)
  }
  box(brass,[0,.933,-1.805],[.117,.053,.018],.004)
  // Two deep padded benches, with welt and individually rolled leather ribs.
  function bench(z,base){
    box(welt,[0,base-.082,z],[.935,.16,.42],.046)
    box(hide,[0,base,z],[.973,.133,.447],.055)
    box(hide,[0,base+.183,z-.218],[.981,.393,.135],.056,[-.15,0,0])
    for(let i=0;i<9;i++){
      const x=(i-4)*.099
      box(cush,[x,base+.18,z-.159],[.106,.323,.066],.033,[-.15,0,0])
    }
    pipe(welt,[[-.46,base+.27,z-.246],[-.425,base+.365,z-.236],[0,base+.369,z-.236],
      [.425,base+.365,z-.236],[.46,base+.27,z-.246]],.013,14)
  }
  bench(-1.039,.84)
  bench(-.166,.758)
  for(let i=0;i<3;i++) box(canvas,[0,1.164+i*.048,-1.371+i*.032],[1.053-i*.024,.084,.188],.04)
  for(const s of sides){
    for(let i=0;i<3;i++){
      rod(bronze,[s*.583,.948,-1.10],[s*.554,1.166+.044*i,-1.452+.035*i],.013)
    }
    cyl(brass,[s*.593,.948,-1.10],.036,.028,X)
    pipe(welt,[[s*.316,1.143,-1.47],[s*.316,1.24,-1.439],[s*.316,1.304,-1.375],[s*.316,1.301,-1.251],[s*.316,1.196,-1.237]],.022,12)
  }

  // Scuttle and raked, hinged windscreen.
  box(walnut,[0,.88,.443],[1.128,.534,.094],.034)
  box(brass,[0,1.145,.443],[1.118,.024,.093],.011)
  for(const [x,y,r] of [[.228,1.055,.061],[.063,1.059,.038],[-.079,1.059,.038]]){
    cyl(brass,[x,y,.391],r,.038,Z)
    cyl(white,[x,y,.369],r*.83,.011,Z)
    rod(iron,[x,y,.362],[x-.42*r,y+.4*r,.362],.004)
  }
  const wind=y=>.451-.146*(y-1.136)
  for(const s of sides){
    rod(brass,[s*.525,1.126,wind(1.126)],[s*.525,1.706,wind(1.706)],.018,10)
    cyl(bronze,[s*.529,1.349,wind(1.349)],.033,.056,X,10)
    rod(bronze,[s*.525,1.382,wind(1.382)],[s*.565,1.007,.224],.011)
  }
  for(const y of [1.17,1.349,1.693]) rod(brass,[-.524,y,wind(y)],[.524,y,wind(y)],.017,10)
  box(glass,[0,1.43,wind(1.43)],[1.035,.51,.009],0,[-.145,0,0])
  const wheel=[.229,1.217,.093], axis=[0,.72,-.694]
  rod(steel,[.229,.686,.511],wheel,.023,10)
  ring(walnut,wheel,axis,.189,.017,28)
  for(let i=0;i<4;i++){
    const a=(i+.5)*PI/2
    rod(brass,wheel,[.229+.188*cos(a),1.217+.131*sin(a),.093+.136*sin(a)],.009)
  }
  cyl(brass,wheel,.036,.07,axis,10)
  for(const z of [.146,.212]){
    rod(steel,[.62,.469,z],[.634,.947,z-.079],.015)
    oval(walnut,[.634,.949,z-.079],[.029,.046,.029])
  }

  // Arched engine cover, louvers, lid straps and filler.
  const arch=(w,y,h)=>[[-w,y],[w,y],[w,h-.087],[w-.035,h-.035],[w-.14,h-.008],
    [0,h],[-w+.14,h-.008],[-w+.035,h-.035],[-w,h-.087]]
  plate(enamel,arch(.397,.542,1.117),1.019,1.052,.018)
  for(const z of [.585,1.426]) plate(bronze,arch(.418,.544,1.139),z,.029,.003)
  cyl(brass,[0,1.139,1.026],.012,1.08,Z,8)
  for(const s of sides){
    for(let i=0;i<11;i++){
      const z=.698+i*.059
      box(shade,[s*.418,.832,z],[.018,.209,.035],.008,[.098,0,0])
      box(raised,[s*.433,.832,z+.008],[.033,.216,.024],.01,[.098,.24*s,0])
    }
    for(const z of [.59,1.43]) box(brass,[s*.427,.688,z],[.02,.085,.049],.009)
    box(line,[s*.418,.993,1.009],[.009,.011,1.023])
  }
  plate(brass,arch(.424,.533,1.153),1.604,.099,.017)
  plate(radiator,arch(.363,.594,1.088),1.674,.016,.009)
  for(let i=-15;i<=15;i++){
    const x=i*.022
    const h=.473-.04*Math.pow(Math.abs(i/15),5)
    box(fin,[x,.60+h/2,1.693],[.009,h,.009])
  }
  for(const y of [.658,1.008]) box(bronze,[0,y,1.701],[.719,.016,.01],.003)
  cyl(bronze,[0,1.18,1.606],.054,.043,Y)
  cyl(line,[0,1.207,1.606],.063,.022,Y,12)
  oval(brass,[0,1.072,1.711],[.051,.035,.009])
  oval(enamel,[0,1.072,1.72],[.036,.021,.007])
  pipe(steel,[[0,.457,1.697],[0,.457,1.761],[.137,.415,1.773],[.145,.415,1.862]],.016,10)
  cyl(walnut,[.145,.415,1.851],.022,.09,Z,10)

  // Carbide searchlamps with spun shells, crimped rims and vented crowns.
  rod(bronze,[-.655,.821,1.657],[.655,.821,1.657],.024,10)
  for(const s of sides){
    const x=s*.618
    rod(steel,[s*.406,.48,1.568],[x,.819,1.639],.026)
    cyl(brass,[x,.878,1.646],.042,.14)
    turn(brass,[x,1.078,1.659],Z,[[.001,-.193],[.068,-.176],[.127,-.12],[.16,-.048],[.164,.089],
      [.156,.108],[.137,.114],[.134,.083],[.108,.058],[.001,.053]],28)
    ring(bronze,[x,1.078,1.73],Z,.164,.008,28)
    ring(line,[x,1.078,1.764],Z,.155,.009,28)
    oval(lens,[x,1.078,1.747],[.141,.141,.032],20,10)
    cyl(iron,[x,1.252,1.629],.052,.059)
    cyl(brass,[x,1.284,1.629],.064,.018)
    oval(brass,[x,1.295,1.629],[.049,.017,.049])
    for(const k of sides) cyl(bronze,[x+k*.165,1.063,1.657],.026,.023,X,10)
    // Side lanterns flanking the walnut firewall.
    rod(bronze,[s*.443,1.01,.498],[s*.586,1.089,.52],.015)
    cyl(brass,[s*.573,1.066,.517],.075,.065,Y,8,.066)
    cyl(lens,[s*.573,1.148,.517],.062,.114,Y,8)
    cyl(brass,[s*.573,1.224,.517],.084,.049,Y,8,.036)
    cyl(iron,[s*.573,1.263,.517],.032,.036,Y,8)
  }
  // Bulb horn on the driver's side.
  pipe(brass,[[.636,1.123,.202],[.709,1.131,.244],[.716,1.065,.391],[.697,1.08,.517]],.021,14)
  oval(iron,[.63,1.125,.163],[.046,.045,.069])
  turn(brass,[.697,1.08,.52],Z,[[.018,-.044],[.025,.05],[.049,.107],[.088,.151],[.093,.153],[.077,.143],[.035,.081],[.012,0]],20)
  cyl(fin,[.697,1.08,.571],.023,.007,Z,12)
  return finish()
}
