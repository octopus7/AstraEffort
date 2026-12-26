import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export const view=[1.18,.637,1]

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

  root.name='Open twin-seat road racer'
  const red=mat('Crimson racing enamel',0xb62f26,.276,.31)
  const wine=mat('Shadowed oxblood lacquer',0x74281e,.36,.29)
  const hot=mat('Vermilion rim paint',0xcc4930,.32,.34)
  const stripe=mat('Old ivory team stripe',0xffe3a3,.39,.21)
  const brass=mat('Hammered vintage brass',0xd7a04c,.31,.74)
  const bright=mat('Buffed brass edges',0xffce76,.26,.68)
  const copper=mat('Annealed copper tubing',0xc77a49,.42,.62)
  const pipeSteel=mat('Heat blued headers',0x8b8074,.39,.69)
  const steel=mat('Nickel spoke wire',0xb6bbc1,.32,.66)
  const axle=mat('Parkerized steel',0x46505a,.47,.58)
  const block=mat('Graphitic iron',0x2a2c2e,.58,.36)
  const voids=mat('Soot and recessed shadows',0x171d20,.84)
  const core=mat('Radiator honeycomb',0x554c3c,.55,.51)
  const grey=mat('Grey graphite tyre rubber',0x494746,.83)
  const sidewall=mat('Weathered rubber bead',0x68625c,.78)
  const seat=mat('Waxed coffee leather',0x4b3028,.63)
  const pad=mat('Chestnut seat padding',0x764632,.57)
  const laces=mat('Ochre leather piping',0xbf8746,.55)
  const belt=mat('Oiled hide straps',0x693923,.57)
  const ash=mat('Polished ash handgrips',0x99522b,.33)
  const palm=mat('Bronze fuel reservoir',0xba8750,.45,.52)

  // Low exposed frame and steering linkage.
  for(const s of sides){
    box(wine,[s*.372,.443,.047],[.078,.129,3.311],.014)
    for(const z of [-1.356,1.35]){
      const y=z>0?.397:.44
      for(let i=0;i<4;i++){
        const l=.444-.069*i
        pipe(axle,[-1,-.72,0,.72,1].map(t=>[s*.452,y-.071+.136*t*t+i*.019,z+l*t]),.015,9,5)
      }
      for(const t of sides){
        rod(wine,[s*.369,.43,z+t*.308],[s*.452,y+.057,z+t*.429],.029)
        cyl(brass,[s*.463,y+.056,z+t*.423],.03,.043,X,8)
        box(brass,[s*.452,y-.027,z+.088*t],[.066,.15,.014])
      }
    }
  }
  for(const z of [-1.447,-.678,.082,1.643]) box(block,[0,.44,z],[.721,.1,.093],.013)
  box(block,[0,.429,.789],[.534,.287,1.093],.072)
  cyl(axle,[0,.43,-.703],.063,1.248,Z,12)
  oval(block,[0,.42,-1.342],[.186,.148,.15])
  cyl(axle,[0,.44,-1.356],.058,1.461,X,12)
  cyl(axle,[0,.397,1.35],.042,1.419,X,12)
  cyl(brass,[0,.358,1.208],.014,1.288,X,8)
  for(const s of sides){
    rod(axle,[s*.589,.399,1.35],[s*.65,.358,1.205],.02)
    cyl(block,[s*.605,.397,1.35],.044,.177,Y,10)
    cyl(brass,[s*.605,.483,1.35],.036,.041,Y,8)
  }

  // Split rims with double rows of crossed tangential wire spokes.
  function tyre(p,v,r){
    turn(grey,p,v,[[r-.115,-.044],[r-.091,-.061],[r-.055,-.068],[r-.028,-.062],
      [r-.009,-.04],[r,-.017],[r,.017],[r-.009,.04],[r-.028,.062],[r-.055,.068],
      [r-.091,.061],[r-.115,.044],[r-.115,-.044]],32)
  }
  for(const s of sides) for(const z of [-1.356,1.35]){
    const r=z>0?.397:.44, x=.749, p=[s*x,r,z], v=[s,0,0]
    tyre(p,v,r)
    turn(red,p,v,[[r-.135,-.04],[r-.103,-.056],[r-.099,-.046],[r-.104,.043],
      [r-.105,.057],[r-.128,.052],[r-.142,.036],[r-.142,-.032],[r-.135,-.04]],32)
    ring(sidewall,[s*(x+.064),r,z],v,r-.075,.005,32,4)
    ring(bright,[s*(x+.055),r,z],v,r-.116,.005,32,5)
    for(let i=0;i<18;i++) for(const j of sides){
      const a=i*TAU/18
      const pt=(l,t,u)=>[s*(x+u),r+cos(t)*l,z+sin(t)*l]
      rod(steel,pt(.064,a-j*.409,j*.05),pt(r-.129,a+j*.078,j*.022),.005,5)
    }
    cyl(block,[s*.657,r,z],.119,.08,X,16)
    cyl(hot,p,.084,.145,X,16)
    cyl(brass,[s*.829,r,z],.065,.033,X,12)
    cyl(bright,[s*.85,r,z],.041,.031,X,8)
    const a=z>0?.53:1.375
    for(const k of sides){
      rod(brass,[s*.816,r,z],[s*.856,r+.095*k*cos(a),z+.095*k*sin(a)],.021,7,.011)
    }
  }

  // Barrel section bonnet. Each panel shares the exact same crown contour.
  function arch(w,lo,shoulder,h){
    const out=[[-w,lo],[w,lo]]
    for(let i=0;i<=14;i++) out.push([w*cos(i*PI/14),shoulder+h*sin(i*PI/14)])
    return out
  }
  function section(z,offset=0){
    const t=(z+.104)/1.744
    return arch(.437-.078*t+offset,.482,.893-.086*t,.205-.016*t+offset)
  }
  function skin(m,rows,inside=false){
    const pos=[], idx=[]
    const n=rows[0].length
    for(let j=0;j<rows.length;j++) {
      for(let i=0;i<n;i++){
        pos.push(...rows[j][i])
        if(j>0 && i>0){
          const d=j*n+i,b=d-n
          idx.push(b-1,b,d,d,d-1,b-1)
        }
      }
    }
    if(inside) idx.reverse()
    const g=new THREE.BufferGeometry()
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3))
    g.setIndex(idx)
    g.computeVertexNormals()
    part(m,g)
  }
  function shell(m,from,to,lift){
    const rows=[from,to].map(z=>section(z,lift).map(([x,y])=>[x,y,z]))
    skin(m,rows.map(row=>row.slice(1)))
    skin(m,rows.map(row=>row.slice(0,2)))
    skin(m,rows.map(row=>[row.at(-1),row[0]]))
  }
  shell(red,-.104,1.636,0)
  // Two enamel lanes carried across the rounded top of the engine cover.
  for(const s of sides){
    skin(stripe,[-.104,1.636].map(z=>{
      const row=section(z,.003)
      const c=row[9+s], d=row[9+s*2]
      const at=t=>[c[0]+(d[0]-c[0])*t,c[1]+(d[1]-c[1])*t,z]
      return s>0?[at(.11),at(.82)]:[at(.82),at(.11)]
    }))
  }
  rod(brass,[0,1.105,-.105],[0,1.001,1.639],.011,8)
  for(const z of [.075,1.284]){
    shell(belt,z-.032,z+.032,.009)
    for(const s of sides){
      const x=.437-.078*(z+.104)/1.744
      box(brass,[s*(x+.015),.781,z],[.028,.067,.09],.01)
      box(belt,[s*(x+.032),.793,z],[.016,.032,.05],.006)
      cyl(bright,[s*(x+.033),.583,z],.013,.022,X,7)
    }
  }

  // Big brass-framed radiator with painted crown and hand crank.
  plate(brass,arch(.366,.467,.809,.195),1.678,.097,.014)
  plate(hot,arch(.346,.486,.793,.193),1.74,.025,.005)
  plate(voids,arch(.305,.523,.777,.167),1.763,.014,.004)
  for(let j=-15;j<=15;j++){
    const x=.019*j,h=.241+.155*Math.sqrt(1-(x/.305)**2)
    box(core,[x,.528+h/2,1.775],[.009,h,.009])
  }
  for(let j=0;j<7;j++) box(block,[0,.547+.046*j,1.785],[j<6?.603:.563,.009,.009])
  for(const s of sides){
    box(brass,[s*.296,.653,1.788],[.013,.256,.012])
    for(let i=0;i<4;i++) cyl(bright,[s*.33,.531+i*.076,1.762],.01,.016,Z,7)
    rod(block,[s*.336,.496,1.636],[s*.375,.426,1.673],.046)
  }
  cyl(brass,[0,1.044,1.677],.047,.066,Y)
  cyl(bright,[0,1.084,1.677],.06,.023,Y,10)
  oval(stripe,[0,.938,1.782],[.074,.034,.012])
  oval(hot,[0,.94,1.794],[.039,.017,.009])
  cyl(brass,[0,.425,1.74],.064,.113,Z)
  pipe(axle,[[0,.425,1.753],[0,.425,1.837],[.145,.357,1.849],[.145,.357,1.922]],.016,11)
  cyl(ash,[.145,.357,1.922],.024,.093,Z,10)

  // Slotted cooling vents and a four-into-one external exhaust on the right.
  for(const s of sides){
    for(let j=0;j<17;j++){
      const z=.205+.058*j,x=.437-.078*(z+.104)/1.744
      const h=s>0?.118:.21
      box(wine,[s*(x+.003),.537+h/2,z],[.016,h,.035],.006,[.119,0,0])
      box(hot,[s*(x+.013),.541+h/2,z+.013],[.026,h,.023],.01,[.119,.193*s,0])
    }
    rod(stripe,[s*.439,.499,-.096],[s*.36,.499,1.627],.008)
    for(let j=0;j<7;j++){
      const z=.208+.168*j
      cyl(brass,[s*(.443-.078*(z+.104)/1.744),.855-.054*z,z],.009,.017,X,7)
    }
  }
  for(let j=0;j<4;j++){
    const z=.335+j*.217,x=.437-.078*(z+.104)/1.744,y=.823-.046*z
    cyl(brass,[x,y,z],.064,.059,X,12)
    pipe(pipeSteel,[[x+.022,y,z],[.521,y+.039,z],[.557,y+.014,z-.039],[.563,.671,z-.127],[.561,.591,z-.311]],.041,11,9)
  }
  cyl(pipeSteel,[.56,.603,.336],.056,.72,Z)
  for(const z of [.064,.675]) cyl(brass,[.56,.603,z],.059,.024,Z,12)
  oval(pipeSteel,[.56,.603,.693],[.055,.055,.027])
  pipe(pipeSteel,[[.56,.603,.126],[.561,.583,-.038],[.565,.464,-.283],
    [.567,.429,-.517],[.569,.417,-1.536],[.567,.422,-1.847]],.046,25,10)
  cyl(axle,[.567,.425,-.893],.067,.574,Z,14)
  for(const z of [-.646,-1.136]){
    cyl(brass,[.567,.425,z],.073,.04,Z,14)
    rod(block,[.566,.44,z],[.394,.428,z],.016)
  }
  cyl(voids,[.567,.421,-1.849],.037,.014,Z,12)
  ring(brass,[.569,.421,-1.845],Z,.044,.007,14)
  // Auxiliary oil feed opposite the exhaust.
  pipe(copper,[[-.513,.79,-.104],[-.526,.658,-.074],[-.516,.533,.208],
    [-.435,.513,1.311],[-.383,.647,1.493]],.019,18)
  cyl(brass,[-.484,.689,-.16],.065,.279,Y,14)
  cyl(bright,[-.484,.84,-.16],.077,.026,Y,14)
  rod(axle,[-.357,.497,.078],[-.654,.364,1.197],.016)

  // Open driver and mechanic stations with separate stitched bucket seats.
  box(wine,[0,.493,-.663],[1.028,.104,1.18],.028)
  box(ash,[0,.544,-.633],[.978,.053,1.06],.012)
  plate(red,arch(.489,.486,.888,.211),-.126,.126,.014)
  plate(ash,arch(.471,.57,.861,.192),-.201,.032,.009)
  for(const s of sides){
    const cut=[[-1.192,.498],[-1.205,.729],[-1.118,.8],[-.914,.736],[-.702,.612],[-.474,.608],[-.222,.84],[-.136,.859],[-.136,.498]]
    plate(red,cut,s*.493,.043,.01,true)
    pipe(stripe,cut.slice(1,-1).map(([z,y])=>[s*.525,y-.022,z]),.009,18)
    for(let j=0;j<8;j++) cyl(brass,[s*.531,.537,-1.078+j*.117],.011,.026,X,7)
    const x=s*.238, z=s>0?-.785:-.853
    box(seat,[x,.621,z],[.454,.132,.411],.058)
    box(pad,[x,.673,z],[.398,.081,.341],.035)
    box(seat,[x,.833,z-.209],[.471,.47,.124],.057,[-.174,0,0])
    for(let k=-2;k<=2;k++){
      box(pad,[x+k*.076,.849,z-.154],[.082,.35,.093],.039,[-.174,0,0])
    }
    for(const t of sides){
      const edge=x+t*.207
      const shape=[[z+.166,.626],[z+.133,.731],[z+.053,.767],[z-.094,.962],[z-.206,1.025],[z-.208,.622]]
      plate(seat,shape,edge,.05,.013,true)
    }
    const cord=[[-.21,.743,.133],[-.21,.786,.052],[-.21,.967,-.094],[-.207,1.032,-.192],[-.162,1.073,-.227],
      [0,1.073,-.23],[.162,1.073,-.227],[.207,1.032,-.192],[.21,.967,-.094],[.21,.786,.052],[.21,.743,.133]]
    pipe(laces,cord.map(([u,y,d])=>[x+u,y,z+d]),.0115,30)
  }
  for(const [x,y,r] of [[.231,.964,.068],[.063,.955,.056],[-.127,.939,.05],[-.291,.893,.049]]){
    cyl(brass,[x,y,-.228],r,.043,Z)
    cyl(stripe,[x,y,-.252],r*.8,.014,Z)
    rod(block,[x,y,-.262],[x-.388*r,y+.412*r,-.262],.005)
  }
  const wheel=[.232,1.058,-.475],v=[0,.659,-.752]
  rod(axle,[.232,.609,-.089],wheel,.022,10)
  ring(ash,wheel,v,.201,.019,32)
  ring(brass,wheel,v,.182,.006,26,5)
  for(let j=0;j<4;j++){
    const a=.416+j*PI/2
    rod(brass,wheel,[.232+.197*cos(a),1.058+.148*sin(a),-.475+.13*sin(a)],.013,7,.01)
  }
  cyl(brass,wheel,.043,.064,v,12)
  for(let j=0;j<2;j++){
    const z=-.28-.11*j
    rod(axle,[.548,.51,z],[.58,.866-.087*j,z-.08],.013)
    cyl(brass,[.545,.526,z],.031,.068,X,10)
    oval(ash,[.58,.868-.087*j,z-.081],[.023,.042,.023])
  }

  // Exposed fuel tank, spare tyre carrier and hand-buckled retaining straps.
  box(wine,[0,.487,-1.577],[.84,.084,1.002],.041)
  for(const s of sides) rod(axle,[s*.367,.406,-1.403],[s*.358,.467,-2.012],.025)
  cyl(palm,[0,.728,-1.399],.196,.931,X,24)
  for(const s of sides){
    cyl(brass,[s*.458,.728,-1.399],.201,.04,X,24)
    cyl(wine,[s*.482,.728,-1.399],.165,.021,X,24)
    ring(bright,[s*.494,.728,-1.399],X,.132,.009,24)
    cyl(brass,[s*.501,.728,-1.399],.05,.032,X,10)
    cyl(belt,[s*.293,.728,-1.399],.202,.057,X,20)
    rod(axle,[s*.357,.504,-1.973],[s*.291,.91,-1.845],.018)
    box(ash,[s*.236,.9,-1.679],[.083,.038,.665],.013)
  }
  cyl(brass,[0,.874,-1.836],.052,.177)
  cyl(bright,[0,.964,-1.836],.065,.038,Y,10)
  rod(copper,[0,.824,-1.407],[0,.817,-1.836],.039,12)
  tyre([0,.981,-1.648],Y,.406)
  for(const s of sides){
    const k=s*.21
    const path=[[-1.232,.714],[-1.228,.958],[-1.286,1.044],[-1.37,1.055],
      [-1.969,1.055],[-2.018,1.02],[-2.028,.94],[-2.06,.518]]
    for(let i=1;i<path.length;i++){
      const [z,y]=path[i-1],[zz,yy]=path[i]
      box(belt,[k,(y+yy)*.5,(z+zz)*.5],[.058,.015,Math.hypot(yy-y,zz-z)+.008],0,[-Math.atan2(yy-y,zz-z),0,0])
    }
    box(brass,[k,1.068,-1.781],[.079,.014,.063],.004)
    box(belt,[k,1.078,-1.781],[.046,.009,.037])
  }
  return finish()
}
