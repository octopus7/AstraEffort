import * as THREE from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

export const view=[.92,.71,1]

// A removable gangway bridging two level roof parapets. X follows the crossing,
// roof bearing surfaces at y=0. Place the roof edges at x=-1.60 and +1.60.
// The walked width is 1.03 m, heel pin at x=-2.145. Raised state closes the way.
export function setState(root,active){
  const span=root.getObjectByName('Liftable planked span')
  if(span)span.rotation.z=active?1.39:0
}

function makeTimber(){
  if(typeof document==='undefined')return null
  const c=document.createElement('canvas')
  c.width=1536;c.height=1024
  const g=c.getContext('2d')
  let seed=47729
  const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  function stroke(points,color,width){
    g.strokeStyle=color;g.lineWidth=width;g.beginPath()
    for(const p of points)g.lineTo(...p)
    g.stroke()
  }
  for(let i=0;i<8;i++){
    const colors=['#915934','#cf9657','#ad6538','#b78b66','#805133','#427773','#a96232','#9f5b32']
    g.save();g.translate(0,i*128);g.beginPath();g.rect(0,0,1536,128);g.clip()
    g.fillStyle=colors[i];g.fillRect(0,0,1536,128)
    const stains=g.createLinearGradient(0,0,1536,0)
    stains.addColorStop(0,'rgba(49,33,22,.58)')
    stains.addColorStop(.093,'rgba(87,54,35,.16)')
    stains.addColorStop(.458,'rgba(255,211,133,.18)')
    stains.addColorStop(.805,'rgba(191,114,52,.09)')
    stains.addColorStop(1,'rgba(56,33,21,.51)')
    g.fillStyle=stains;g.fillRect(0,0,1536,128)
    const knots=Array.from({length:3},(_,j)=>[113+433*j+341*rnd(),21+83*rnd(),6+5*rnd()])
    for(let k=0;k<405;k++){
      const start=-130+rnd()*1710,base=rnd()*130,length=18+Math.pow(rnd(),1.6)*692
      const points=[]
      for(let j=0;j<=length;j+=8){
        const x=start+j
        let y=base+2*Math.sin(.017*x+base*.112)+3*Math.sin(.0043*x+i)+rnd()*.71
        for(const [u,v,r] of knots){
          const dx=(x-u)/(r*6),dy=(base-v)/r
          y+=r*1.78*Math.sin(.82*dy)*Math.exp(-dx*dx-.21*dy*dy)
        }
        points.push([x,y])
      }
      stroke(points,rnd()<.42?'rgba(255,225,150,.24)':'rgba(61,37,21,.22)',.44+2.9*rnd()**3)
    }
    for(const [x,y,r] of knots){
      for(let q=4;q>0;q--){
        g.beginPath();g.ellipse(x,y,r*(q*.82+.44),r*q*.327,.037,0,Math.PI*2)
        g.lineWidth=1.28;g.strokeStyle='rgba(66,35,19,.47)';g.stroke()
      }
      g.fillStyle='rgba(47,28,19,.55)';g.beginPath();g.ellipse(x,y,r*1.17,r*.57,.022,0,Math.PI*2);g.fill()
    }
    for(let k=0;k<40;k++){
      const x=k%2?0:1536,y=rnd()*128,d=(k%2?1:-1)*(19+rnd()**2*220)
      stroke([[x,y],[x+.33*d,y+2],[x+.62*d,y+1],[x+d,y+4]],'rgba(49,32,21,.48)',.6+2.18*rnd())
    }
    for(let k=0;k<112;k++){
      const x=rnd()*1536,y=rnd()<.48?rnd()*27:128-rnd()*27
      const l=2+rnd()**2*55
      stroke([[x,y],[x+l*.55,y+1.44],[x+l,y-.16]],'rgba(252,195,124,.53)',.6+rnd()*1.7)
    }
    for(let k=0;k<262;k++){
      const x=rnd()*1536,y=rnd()*128
      g.fillStyle='rgba(59,41,31,.24)'
      g.fillRect(x,y,.35+4*rnd(),.56+rnd()*1.83)
    }
    g.restore()
  }
  const texture=new THREE.CanvasTexture(c)
  texture.name='Reclaimed planks and flaking stringer paint'
  texture.colorSpace=THREE.SRGBColorSpace
  texture.anisotropy=4
  return texture
}

export function createProp(){
  const root=new THREE.Group(),fixed=new THREE.Group(),span=new THREE.Group()
  root.name='Roofers temporary footbridge'
  fixed.name='Roof plate and heel pin'
  span.name='Liftable planked span'
  const pivot=-2.145
  span.position.set(pivot,.138,0)
  root.add(fixed,span)
  const map=makeTimber()
  const m=(name,color,metalness=.11,roughness=.53,extra={})=>new THREE.MeshStandardMaterial({name,color,metalness,roughness,...extra})
  const pine=m('Walkworn softwood',map?0xfff9ed:0xc5884a,.03,.73,{map})
  const dark=m('Oiled bearer ends',map?0xc9b7a1:0x88512f,.06,.69,{map})
  const green=m('Reclaimed sea green bearers',map?0xebfff3:0x437670,.13,.62,{map})
  const iron=m('Tarred wrought iron',0x39434c,.54),black=m('Recessed mounting bolts',0x232e39,.45)
  const steel=m('Worn steel',0x879492,.61,.34),rust=m('Oxide red staple paint',0xac4732,.33)
  const ochre=m('Rust at fastenings',0x7f4630,.44),brass=m('Polished bronze cotters',0xd59242,.59)
  const rope=m('Weathered hemp',0xbf8849,.01,.83),hemp=m('Light twisted flax',0xedbc70,.01,.78),tar=m('Tarred twine',0x533a2b,.03,.8)
  const chalk=m('Weathered cream paint',0xf0d6a5,.09,.66)
  const V=THREE.Vector3,Y=new V(0,1,0),PI=Math.PI,S=[-1,1]
  const bins=new Map([[fixed,new Map()],[span,new Map()]])
  let parent=fixed
  function add(mat,g,p,rot=[0,0,0]){
    if(g.index)g=g.toNonIndexed()
    const q=rot.isQuaternion?rot:new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot,'YXZ'))
    g.applyQuaternion(q).translate(...p).translate(-parent.position.x,-parent.position.y,0)
    const batch=bins.get(parent)
    if(!batch.has(mat))batch.set(mat,[])
    batch.get(mat).push(g)
  }
  function box(mat,x,y,z,l,h,d,r=0,rot){
    add(mat,r?new RoundedBoxGeometry(l,h,d,1,r):new THREE.BoxGeometry(l,h,d),[x,y,z],rot)
  }
  function beam(mat,cut,x,y,z,l,h,d,rot=[0,0,0],radius=.007){
    const g=new RoundedBoxGeometry(l,h,d,1,radius)
    const uv=g.attributes.uv
    for(let i=0;i<uv.count;i++)uv.setXY(i,.006+.988*uv.getX(i),1-(cut+.037+.926*uv.getY(i))/8)
    add(mat,g,[x,y,z],rot)
  }
  function pin(mat,a,b,r,t=r,n=10){
    const p=new V(...a),q=new V(...b),u=q.clone().sub(p)
    add(mat,new THREE.CylinderGeometry(t,r,u.length(),n),p.add(q).multiplyScalar(.5).toArray(),new THREE.Quaternion().setFromUnitVectors(Y,u.normalize()))
  }
  function tube(mat,points,r,n=14,k=7){
    add(mat,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>new V(...p))),n,r,k),[0,0,0])
  }
  function ring(mat,x,y,z,r,t,rot=[0,0,0]){
    add(mat,new THREE.TorusGeometry(r,t,7,18),[x,y,z],rot)
  }
  function bolt(x,y,z,s=1,r=.017){
    pin(black,[x,y,z],[x,y,z+s*.006],r*1.26,r*1.25,9)
    pin(steel,[x,y,z+s*.004],[x,y,z+s*.018],r,r*.96,6)
  }
  function nail(x,y,z,r=.013){
    pin(ochre,[x,y-.003,z],[x,y+.001,z],r*1.27,r*1.31,9)
    pin(iron,[x,y+.001,z],[x,y+.006,z],r,r*.91,7)
  }
  // Bed plates stay attached to the starting parapet. The captive axle runs through both stringers.
  pin(iron,[pivot,.138,-.709],[pivot,.138,.709],.043,.043,14)
  for(const s of S){
    const z=s*.62
    box(iron,pivot,.024,z,.436,.048,.216,.012)
    for(const t of S){
      pin(black,[pivot+t*.161,.048,z],[pivot+t*.161,.062,z],.042)
      pin(steel,[pivot+t*.161,.058,z],[pivot+t*.161,.083,z],.032,.028,6)
    }
    box(rust,pivot,.097,z,.189,.127,.089,.014)
    pin(rust,[pivot,.138,z-.046],[pivot,.138,z+.046],.094,.094,16)
    pin(ochre,[pivot,.138,z+.044*s],[pivot,.138,z+.075*s],.067,.058,14)
    pin(steel,[pivot,.138,z+.073*s],[pivot,.138,z+.106*s],.044,.043,8)
    pin(brass,[pivot,.091,z+.095*s],[pivot,.189,z+.095*s],.009)
    ring(brass,pivot,.191,z+.095*s,.015,.005)
  }
  parent=span
  const supports=[-1.77,-.092,1.78]
  // Uneven crosspieces and scarf repairs under the boards.
  for(const [i,x] of supports.entries()){
    beam(dark,i===1?6:3,x,.043,-.026,1.203,.086,.153,[0,PI/2+i*.003,0])
    for(const s of S){
      box(iron,x,.048,s*.494-.026,.168,.092,.042,.009)
      box(iron,x,.132,s*.497,.107,.136,.021,.006)
      bolt(x,.137,s*.505,s)
    }
  }
  for(const s of S){
    const z=s*.431
    beam(green,5,-.046,.145,z,4.373,.122,.127)
    for(const x of [-2.027,2.007]){
      box(rust,x,.147,z,.073,.137,.14,.009)
      bolt(x,.145,s*.501,s,.016)
    }
    box(iron,pivot,.14,z,.157,.133,.154,.009)
    pin(steel,[pivot,.138,z-.091],[pivot,.138,z+.091],.067,.067,12)
  }
  beam(dark,4,0,.144,.003,4.144,.12,.107)
  beam(pine,7,.926,.127,.242,1.65,.065,.102,[0,-.179,0])
  // A chipped arris is part of the plank silhouette. Project each of the six face
  // directions into the selected cut of the wood atlas, including the bevel strips.
  function plank(j,z,a,b){
    const l=.117,t=.068
    const points=[[a+.018,-l],[a+.42,-l-.002],[-1.25+.32*j,-l+.001],[-1.21+.32*j,-l+.018],
      [-1.152+.32*j,-l+.003],[.388+j*.23,-l],[b-.143,-l+.002],[b-.032,-l],[b,-l+.031],[b-.008,-.033],
      [b-.11-j*.014,-.02],[b-.019,-.009],[b+.001,.088],[b-.023,l],[b-.559,l-.001],
      [.773-.39*j,l-.003],[.701-.39*j,l-.019],[.687-.39*j,l-.012],[.532-.39*j,l],
      [a+.191,l-.002],[a+.031,l],[a+.011,.083],[a+.027,.064],[a+.138,.058],[a+.034,.048],[a,-.077]]
    const shape=new THREE.Shape(points.map(([x,v])=>new THREE.Vector2(x,v)))
    const g=new THREE.ExtrudeGeometry(shape,{depth:t,bevelEnabled:true,bevelSize:.004,bevelThickness:.004,bevelSegments:1})
    const p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv
    for(let k=0;k<p.count;k++){
      const x=p.getX(k),y=p.getY(k),h=p.getZ(k),nx=Math.abs(n.getX(k)),ny=Math.abs(n.getY(k)),nz=Math.abs(n.getZ(k))
      const u=nx>Math.max(nz,ny)?.12+.61*(h+.005)/.08:(x-a+.034)/(b-a+.068)
      const v=ny>Math.max(nx,nz)?.5+.77*(h-.034)/.078:.5+y/.278
      uv.setXY(k,u,1-(j+.04+v*.92)/8)
    }
    const y=.207+j*.0014
    add(pine,g,[0,y,z],[-PI/2,0,0])
    for(const x of [-2.029,-1.77,-.092,1.78,2.048]){
      nail(x+.015*(j%3),y+t+.004,z+(x>0?-.047:.051),.014)
      if(Math.abs(x)>2)nail(x-.027,y+t+.004,z+(x>0?.05:-.058),.012)
    }
  }
  const ends=[[-2.193,2.194],[-2.214,2.29],[-2.174,2.234],[-2.203,2.266]]
  for(let j=0;j<4;j++)plank(j,(j-1.5)*.263,...ends[j])
  // Low rough-sawn footholds. A split at the landing has been patched with sheet metal.
  for(const [k,x] of [-1.515,-.804,-.172,.502,1.163,1.829].entries()){
    const angle=.023*Math.sin(k*2.4)
    beam(k%2?dark:pine,k%3?3:6,x,.299,.008,.966-.019*(k%2),.032,.067,[0,PI/2+angle,0],.005)
    for(const z of [-.398,-.125,.125,.398])nail(x+z*Math.tan(angle),.315,z,.011)
  }
  box(iron,1.535,.289,.402,.214,.011,.183,.005,[0,.088,0])
  for(const x of [1.461,1.61])for(const z of [.349,.461])nail(x,.295,z,.012)
  // A single rope rail keeps the other edge clear for parcels. Three squared spars
  // are bolted through the longer ends of the bearing timbers.
  const heights=[1.268,1.214,1.31],z=-.563
  for(const [i,x] of supports.entries()){
    const h=heights[i]
    beam(pine,i===1?3:6,x,(h+.082)/2,z,h-.082,.113,.11,[0,0,PI/2],.009)
    box(iron,x,.168,z,.128,.195,.126,.008)
    for(const y of [.122,.212])bolt(x,y,z+.063,1,.018)
    box(rust,x,h-.07,z,.119,.086,.117,.004)
    box(chalk,x,h-.108,z,.121,.017,.119,.003)
    for(const y of [h-.187,h-.55]){
      for(let j=0;j<3;j++){
        const yy=y+(j-1)*.026
        tube(j===1?hemp:rope,[[x-.065,yy,z+.034],[x-.052,yy-.005,z+.066],[x+.052,yy,z+.066],[x+.068,yy,z+.043],
          [x+.067,yy,z-.054],[x+.044,yy+.004,z-.067],[x-.049,yy,z-.067],[x-.068,yy+.006,z-.044],[x-.065,yy+.009,z+.04]],.016,13,6)
      }
      tube(tar,[[x-.041,y-.037,z+.073],[x-.016,y,z+.088],[x+.023,y+.037,z+.073]],.009,5)
    }
    if(i!==1){
      const dir=i===0?1:-1
      beam(dark,3,x+dir*.184,.479,z,.569,.069,.082,[0,0,-dir*.853])
      const shoe=x+.35*dir
      box(iron,shoe,.23,-.521,.149,.031,.197,.005)
      box(iron,shoe,.175,-.497,.147,.127,.023,.005)
      box(iron,shoe,.278,-.614,.152,.128,.022,.006)
      box(iron,shoe,.278,-.517,.152,.128,.021,.006)
      bolt(shoe,.164,-.509,-1,.016)
      bolt(shoe,.298,-.625,-1,.014)
      bolt(shoe,.298,-.507,1,.014)
      bolt(x,.665,z+.055,1,.013)
      tube(rope,[[x-dir*.042,h-.193,z+.053],[x-dir*.091,h-.138,z+.046],[x-dir*.155,h-.206,z+.036],
        [x-dir*.16,h-.39,z+.038],[x-dir*.126,h-.434,z+.081]],.018,10)
      pin(tar,[x-dir*.151,h-.408,z+.051],[x-dir*.135,h-.427,z+.074],.022)
    }
  }
  function hawser(a,b,h1,h2,sag,r){
    const point=u=>[a+u*(b-a),h1+(h2-h1)*u-4*sag*u*(1-u),z+.008*Math.sin(PI*u)]
    tube(rope,Array.from({length:12},(_,i)=>point(i/11)),r,19,8)
    const pts=[]
    for(let j=0;j<=110;j++){
      const u=j/110,v=point(u),angle=2*PI*19*u
      pts.push([v[0],v[1]+r*.815*Math.sin(angle),v[2]+r*.815*Math.cos(angle)])
    }
    tube(hemp,pts,r*.315,110,5)
  }
  for(let j=0;j<2;j++){
    for(const level of [.187,.55]){
      const top=level<.2
      hawser(supports[j]+.055,supports[j+1]-.055,heights[j]-level,heights[j+1]-level,top?.103:.154,top?.025:.019)
    }
  }
  // Two grab eyes for hauling the far end back over the parapet.
  for(const s of S){
    const x=1.954,z=.39*s
    box(iron,x,.292,z,.102,.024,.141,.009)
    for(const t of S)nail(x,.304,z+.051*t,.011)
    ring(steel,x,.347,z,.056,.012,[0,PI/2,0])
    pin(ochre,[x-.037,.317,z],[x+.037,.317,z],.023)
  }
  // A pair of tarred rope seizings retain the cracked ends of the decking.
  for(const x of [-1.898,2.128]){
    if(x>0)beam(dark,4,x,.145,0,.739,.116,.107,[0,PI/2,0])
    for(let i=0;i<3;i++){
      const a=x+(i-1)*.023
      tube(i===1?rope:tar,[[a,.21,.519],[a,.27,.514],[a,.294,.484],[a+.002,.294,.393],
        [a+.007,.293,0],[a+.011,.291,-.389],[a+.013,.291,-.469],
        [a+.013,.272,-.516],[a+.013,.208,-.521],[a+.013,.081,-.489],[a+.011,.072,-.393],
        [a+.001,.072,0],[a-.01,.071,.387],[a,.083,.483],[a,.126,.505],[a,.213,.52]],.012,38,6)
    }
    tube(rope,[[x-.039,.22,.519],[x-.015,.182,.531],[x+.023,.164,.531],[x+.037,.132,.513]],.014,7)
    tube(tar,[[x-.008,.184,.547],[x+.055,.16,.548],[x+.099,.082,.528],[x+.142,.088,.519]],.012,8)
  }
  for(const [owner,group] of bins)for(const [mat,parts] of group){
    const mesh=new THREE.Mesh(mergeGeometries(parts),mat)
    mesh.name=mat.name
    owner.add(mesh)
  }
  setState(root,false)
  return root
}
