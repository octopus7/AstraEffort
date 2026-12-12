import * as THREE from 'three'
import {lampGlass} from './lamps.js'
import {makeDrawgear} from './drawgear.js'
import {compressor} from './compressor.js'
import * as plate from './express.js'
import {zone,rollingStock,goodsFinish,cargoFinish,cabGlass} from './patina.js'
import {at,route,length,seed} from './line.js'
import {number} from './numeral.js'
import {castSpoke,balance,plugRadius,tyre,recordRings,wheelIndex} from './casting.js'
import {valveMotion,trunnionX,trunnionY,spindleY,throwLength,block,lever,lap,radiusRod,union,eccentricRod,returnLength} from './valves.js'

const black=0x19212a, iron=0x303942, blue=0x243848, smoke=0x465362, steel=0xa2adb0,
      gold=0xedab47, cream=0xffdf91, red=0xbf3521, ruby=0xe54422, wine=0x77271d,
      sides=[-1,1], pi=Math.PI
const X=new THREE.Vector3(1,0,0), Y=new THREE.Vector3(0,1,0), Z=new THREE.Vector3(0,0,1)
const copper=0xb66836,brass=0xf1bc61,rim=0xc0c8cc,gun=0x4b555f,lead=0x58656b,soot=0x0e151c
const cube=new THREE.BoxGeometry()
const shapes=new Map()
const paint=new THREE.MeshStandardMaterial({vertexColors:true})
// Keep the brass and enamel in the same draw, with independent physical finishes.
paint.onBeforeCompile=shader=>{
  shader.vertexShader='attribute vec2 surface; varying vec2 vFinish;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvFinish=surface;')
  shader.fragmentShader='varying vec2 vFinish;\n'+shader.fragmentShader
    .replace('#include <metalnessmap_fragment>','float metalnessFactor=vFinish.y;')
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=vFinish.x;')
}
const finishes=new Map()
for(const [r,m,colors] of [[.33,.41,[steel,rim,gold,brass,cream,copper]],[.45,.27,[iron,smoke,gun,lead,black]],[.36,.14,[blue,red,wine,ruby]]])
  for(const color of colors)finishes.set(color,[r,m])
const matte=[.84,.025]
const coachPane=0x517885,tailGlass=0x9e1306,silver=0xdce1e5
const metals=new Map()
for(const [kind,r,m,colors] of [
  [1,.46,.57,[black,iron,gun,smoke,lead]],
  [2,.335,.21,[blue,red,wine,ruby,0x285679,0x39779b]],
  [3,.31,.81,[gold,brass]],
  [4,.32,.74,[steel,rim]],
  [5,.34,.73,[copper]],
  [6,.207,.13,[coachPane]],
  [7,.205,.15,[tailGlass]],
  [8,.195,.87,[silver]]
])for(const color of colors)metals.set(color,[r,m,kind])
const v=new THREE.Vector3(),normal=new THREE.Vector3(),rgb=new THREE.Color()
const rotate=axis=>axis===Y?null:new THREE.Quaternion().setFromUnitVectors(Y,axis)
function rounded(w,h,d,r){
  const id=[w,h,d,r].join('/')
  if(!shapes.has(id)){
    const g=new THREE.BoxGeometry(1,1,1,3,3,3),{position:p,normal:n}=g.attributes
    for(let i=0;i<p.count;i++){
      v.fromBufferAttribute(p,i)
      const x=Math.sign(v.x),y=Math.sign(v.y),z=Math.sign(v.z)
      normal.set(Math.abs(v.x)>.45?x:0,Math.abs(v.y)>.45?y:0,Math.abs(v.z)>.45?z:0).normalize()
      n.setXYZ(i,normal.x,normal.y,normal.z)
      p.setXYZ(i,x*(w/2-r)+r*normal.x,y*(h/2-r)+r*normal.y,z*(d/2-r)+r*normal.z)
    }
    shapes.set(id,g)
  }
  return shapes.get(id)
}
export {iron,gun,brass,lead,copper,steel,soot,X,Y,Z}
export class Parts {
  constructor(area=0){this.area=area}
  p=[]; c=[]; n=[]; i=[]; surface=[]
  put(g,color,x,y,z,w=1,h=1,d=1,q){
    const {position:a,normal:b}=g.attributes,offset=this.p.length/3
    if(this.rings)recordRings(this.rings,g,offset)
    rgb.setHex(color)
    const [rough,metal,kind=0]=(this.area?metals:finishes).get(color)||matte
    for(let i=0;i<a.count;i++){
      v.fromBufferAttribute(a,i)
      v.set(v.x*w,v.y*h,v.z*d)
      normal.fromBufferAttribute(b,i)
      normal.set(normal.x/w,normal.y/h,normal.z/d).normalize()
      if(q){v.applyQuaternion(q);normal.applyQuaternion(q)}
      this.p.push(v.x+x,v.y+y,v.z+z)
      this.n.push(normal.x,normal.y,normal.z)
      this.c.push(rgb.r,rgb.g,rgb.b)
      this.surface.push(rough,metal)
      if(this.area)this.surface.push(kind,this.area)
    }
    const index=g.index?.array
    if(index)for(let i=0;i<index.length;i++)this.i.push(offset+index[i])
    else for(let i=0;i<a.count;i++)this.i.push(offset+i)
  }
  box(c,x,y,z,w,h,d,tilt=0,axis=Z){
    this.put(cube,c,x,y,z,w,h,d,tilt && new THREE.Quaternion().setFromAxisAngle(axis,tilt))
  }
  bevel(c,x,y,z,w,h,d,r,tilt=0,axis=Z){
    this.put(rounded(w,h,d,Math.min(r,Math.min(w,h,d)*.49)),c,x,y,z,1,1,1,tilt && new THREE.Quaternion().setFromAxisAngle(axis,tilt))
  }
  beam(c,x,y,z,u,v,w,b,d=b){
    const dir=new THREE.Vector3(u-x,v-y,w-z), len=dir.length()
    this.put(cube,c,(x+u)/2,(y+v)/2,(z+w)/2,len,b,d,new THREE.Quaternion().setFromUnitVectors(X,dir.normalize()))
  }
  drum(c,x,y,z,r,len,axis=Y,n=16,top=1){
    const id=n+'/'+top
    if(!shapes.has(id))shapes.set(id,new THREE.CylinderGeometry(top,1,1,n))
    this.put(shapes.get(id),c,x,y,z,r,len,r,rotate(axis))
  }
  rod(c,x,y,z,u,v,w,r,n=10){
    const dir=new THREE.Vector3(u-x,v-y,w-z),len=dir.length()
    this.drum(c,(x+u)/2,(y+v)/2,(z+w)/2,r,len,dir.normalize(),n)
  }
  pipe(c,points,r){
    const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)))
    this.put(new THREE.TubeGeometry(curve,points.length*3,r,8,false),c,0,0,0)
  }
  // Axial station and radius pairs. Contiguous bevels keep the curvature
  // smooth while separate profiles give mating surfaces a sharp boundary.
  lathe(c,x,y,z,axis,n,profile){
    const id='l'+n+'/'+profile.join('/')
    if(!shapes.has(id))shapes.set(id,new THREE.LatheGeometry(profile.map(([t,r])=>new THREE.Vector2(r,t)),n))
    this.put(shapes.get(id),c,x,y,z,1,1,1,rotate(axis))
  }
  band(c,x,y,z,axis,r,len,drop=.036,n=40){
    const h=len/2,e=Math.min(.012,h*.44,drop*.4)
    this.lathe(c,x,y,z,axis,n,[[-h,r-drop],[-h,r-e],[e-h,r],[h-e,r],[h,r-e],[h,r-drop]])
  }
  ring(c,z,r,inner,w,edge,n=44){
    const a=w/2,e=edge
    this.lathe(c,0,0,z,Z,n,[[-a+e,inner],[-a,inner+e],[-a,r-e],[-a+e,r],[a-e,r],[a,r-e],[a,inner+e],[a-e,inner],[-a+e,inner]])
  }
  geometry(){
    if(!this.g){
      const g=this.g=new THREE.BufferGeometry()
      for(const [name,data,size] of [['position',this.p,3],['normal',this.n,3],['color',this.c,3],['surface',this.surface,this.area?4:2]])
        g.setAttribute(name,new THREE.Float32BufferAttribute(data,size))
      g.setIndex(this.i)
    }
    return this.g
  }
  mesh(parent,x=0,y=0,z=0,material=this.area?rollingStock:paint){
    const mesh=new THREE.Mesh(this.geometry(),material)
    mesh.position.set(x,y,z)
    mesh.castShadow=mesh.receiveShadow=true
    parent.add(mesh)
    return mesh
  }
}

// Painted transfers use the same embedded serif type as the station signs.
function lettering(car,text,x,y,z,w,h){
  if(typeof document==='undefined')return
  const canvas=document.createElement('canvas')
  canvas.width=text==='5'?128:512;canvas.height=128
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='#ffe19c';ctx.font='800 108px Besley';ctx.textAlign='center'
  ctx.fillText(text,canvas.width/2,105,canvas.width*.94)
  const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4
  const m=new THREE.MeshLambertMaterial({map,alphaTest:.31,alphaToCoverage:true}),g=new THREE.PlaneGeometry(w,h)
  for(const s of sides){
    const face=new THREE.Mesh(g,m)
    face.rotation.y=s<0?pi:0;face.position.set(x,y,z*s);car.add(face)
  }
}

const lite=new THREE.PlaneGeometry()
function pane(glass,x,y,z,w,h,angle){
  glass.put(lite,coachPane,x,y,z,w,h,1,new THREE.Quaternion().setFromAxisAngle(Y,angle))
}

function cabBack(b,glass){
  // Leave the way in from the tender open. Recess the firebox and fittings
  // so the framing masks different parts of the backhead as the view turns.
  b.bevel(iron,-3.084,1.708,0,1.185,.068,1.093,.011)
  b.bevel(black,-2.372,2.42,0,1.574,1.582,1.036,.129)
  b.bevel(iron,-1.579,3.124,0,.103,.976,1.09,.023)
  b.bevel(gun,-3.159,2.323,0,.142,1.116,.93,.066)
  b.drum(black,-3.228,2.176,0,.358,.115,X,32)
  b.band(lead,-3.285,2.176,0,X,.346,.048,.045,32)
  b.drum(iron,-3.303,2.176,0,.286,.051,X,28)
  b.rod(steel,-3.349,2.19,-.191,-3.349,2.19,.227,.036)
  b.bevel(wine,-3.609,3.557,0,.097,.163,2.131,.017)
  b.rod(brass,-3.661,3.578,-1.019,-3.661,3.578,1.019,.018)
  for(const s of sides){
    const z=.782*s
    for(const d of sides){
      b.bevel(red,-3.6,3.081,z+d*.246,.1,.867,.087,.014)
      b.bevel(wine,-3.628,3.081+d*.378,z,.082,.079,.513,.013)
    }
    pane(glass,-3.62,3.081,z,.433,.701,-pi/2)
    b.box(wine,-3.653,3.181,z,.028,.035,.425)
    b.bevel(gold,-3.642,2.706,z,.104,.038,.509,.009)
    b.bevel(red,-3.619,2.633,s*.483,.096,1.883,.073,.014)
    b.bevel(wine,-3.615,2.141,z,.061,.836,.498,.021)
    for(let j=-1;j<=1;j++)b.bevel(red,-3.652,2.152,z+.144*j,.024,.752,.139,.008)
    // Bent, socketed grab rails and the upper sash drip rail.
    b.pipe(brass,[[-3.643,1.815,s*.515],[-3.715,1.857,s*.515],[-3.728,1.944,s*.515],[-3.728,2.942,s*.515],[-3.714,3.012,s*.515],[-3.651,3.041,s*.515]],.024)
    for(const h of [1.816,3.04])b.drum(iron,-3.66,h,s*.515,.053,.062,X,10)
    b.bevel(iron,-3.652,3.466,z,.165,.042,.539,.012)
    b.rod(copper,-3.269,2.386,.365*s,-3.269,3.17,.365*s,.033)
    b.rod(brass,-3.268,3.157,.374*s,-3.268,3.157,.173*s,.031)
    b.drum(brass,-3.294,3.147,.164*s,.119,.081,X,24)
    b.drum(0xebce92,-3.337,3.147,.164*s,.092,.01,X,20)
    b.rod(black,-3.347,3.127,.164*s,-3.347,3.199,s*.214,.011,8)
    b.drum(brass,-3.545,1.143,.894*s,.084,.142,X,14)
  }
  b.rod(gun,-3.261,2.814,-.367,-3.261,2.814,.367,.034)
  b.put(new THREE.TorusGeometry(.127,.019,7,24).rotateY(pi/2),ruby,-3.389,2.828,0)
  b.drum(brass,-3.324,2.828,0,.045,.199,X,12)
  for(const a of [-.72,.72])b.box(copper,-3.39,2.828,0,.025,.254,.019,a,X)
}

// A pipe-fed gauge, handwheel, lamp and polished control lever are visible
// through the partly raised centre sash and turn in parallax behind the glass.
function instruments(b,s){
  b.area=zone.CONTROLS
  const x=-2.228,y=3.034
  b.pipe(copper,[[-3.128,2.755,.461*s],[-3.07,2.78,.551*s],[x-.106,2.78,.551*s],[x,2.804,.551*s],[x,2.991,.551*s]],.032)
  b.drum(iron,x,y,.525*s,.151,.154,Z,28)
  b.band(brass,x,y,.596*s,Z,.15,.055,.039,32)
  b.drum(0xedd9ae,x,y,.615*s,.116,.014,Z,32)
  for(let i=-4;i<=4;i++){
    const a=i*.526,dx=Math.sin(a),dy=Math.cos(a)
    b.box(iron,x+.092*dx,y+.092*dy,s*.624,.009,i%2?.014:.027,.006,-a)
  }
  b.rod(black,x+.024,y-.029,.629*s,x-.052,y+.069,.629*s,.009,8)
  b.drum(brass,x,y,.634*s,.019,.019,Z,12)
  b.rod(copper,-2.564,2.629,.605*s,-2.564,2.927,.605*s,.043)
  b.drum(brass,-2.564,2.914,.671*s,.069,.199,Z,16)
  b.put(new THREE.TorusGeometry(.122,.017,7,28),ruby,-2.564,2.914,.763*s)
  for(const a of [-1.08,0,1.08])b.box(red,-2.564,2.914,.762*s,.233,.023,.024,a)
  b.drum(gold,-2.564,2.914,.789*s,.039,.032,Z,6)
  b.rod(steel,-2.776,2.551,.73*s,-2.93,2.988,.73*s,.024)
  b.rod(lead,-2.93,2.988,.73*s,-2.93,2.988,.91*s,.038,16)
  b.drum(brass,-2.93,2.988,.91*s,.04,.027,Z,12)
  b.drum(copper,-2.77,3.496,.691*s,.031,.289,Y)
  b.drum(iron,-2.77,3.391,.691*s,.112,.062,Y,20,.49)
  b.lathe(0xffdf9c,-2.77,3.329,.691*s,Y,20,[[-.088,0],[-.077,.052],[-.043,.079],[.024,.064],[.065,.048]])
  b.drum(brass,-2.77,3.252,.691*s,.062,.026,Y,16)
}

function cabRoof(b){
  coachRoof(b,-2.598,4.053,2.48,1.3,.265,[-.702,.702],2.093,1.111,true)
  b.bevel(black,-2.63,4.064,0,.872,.158,.957,.028)
  for(const s of sides){
    for(let i=0;i<3;i++)b.bevel(gun,-2.63,4.023+i*.052,.489*s,.801,.022,.131,.009,.35*s,X)
    b.bevel(black,-2.598,3.723,1.272*s,2.472,.108,.1,.027)
    b.rod(brass,-3.83,3.709,1.319*s,-1.366,3.709,1.319*s,.02)
    for(const x of [-3.649,-3.3,-1.896,-1.547]){
      b.bevel(gun,x,3.744,1.319*s,.04,.113,.037,.011)
      b.drum(brass,x,3.757,1.343*s,.021,.02,Z,10)
    }
    b.rod(gun,-3.093,4.204,.441*s,-2.167,4.204,.441*s,.019)
    for(const dx of [-.326,.326]){
      b.bevel(black,-2.63+dx,4.212,.349*s,.075,.03,.222,.012)
      b.drum(lead,-2.63+dx,4.236,.317*s,.021,.026,Y,10)
      b.drum(steel,-2.63+dx,4.215,.449*s,.033,.119,X,16)
    }
  }
  b.bevel(smoke,-2.63,4.169,0,.972,.079,1.124,.029)
}

function cabSide(b,glass,s){
  b.area=zone.CAB
  b.bevel(red,-2.594,2.125,.795*s,2.04,1.015,.616,.035)
  b.bevel(gold,-2.594,2.633,.805*s,2.089,.062,.657,.013)
  b.bevel(wine,-2.593,2.68,s*1.12,2.077,.065,.124,.018)
  b.bevel(red,-2.594,3.593,0.79*s,2.09,.188,.643,.019)
  // End windows face the smokebox. End posts continue into the side sashes.
  pane(glass,-1.565,3.102,.797*s,.465,.806,pi/2)
  for(const z of [.55,1.04])b.bevel(red,-1.56,3.114,z*s,.092,.912,.066,.014)
  for(const y of [2.674,3.531])b.bevel(wine,-1.56,y,.794*s,.113,.082,.538,.014)
  b.rod(iron,-1.531,3.135,.57*s,-1.531,3.135,1.03*s,.018)
  for(const x of [-3.577,-2.922,-2.266,-1.611]){
    b.bevel(red,x,3.123,1.074*s,.102,.948,.183,.02)
    b.bevel(wine,x,3.12,1.166*s,.054,.761,.016,.006)
    for(const y of [2.769,3.463])b.drum(brass,x,y,1.18*s,.016,.024,Z,10)
  }
  for(const x of [-3.249,-2.594,-1.939]){
    const raised=x===-2.594,h=raised?3.274:2.726
    for(const d of sides)b.bevel(wine,x+d*.258,3.113,1.096*s,.049,.824,.071,.011)
    for(const y of [h,3.49])b.bevel(red,x,y,1.106*s,.548,.055,.076,.012)
    pane(glass,x,(h+3.49)/2,1.082*s,.484,3.463-h,s>0?0:pi)
    if(!raised)b.bevel(wine,x,3.195,1.124*s,.506,.031,.041,.009)
    b.bevel(brass,x,h+.013,1.148*s,.159,.034,.029,.009)
    b.rod(copper,x-.28,3.499,1.148*s,x+.28,3.499,1.148*s,.016)
  }
  // Riveted steel framing, worn crimson panels and gilded lining.
  for(const d of sides){
    const x=-2.594+d*.945
    b.bevel(wine,x,2.131,1.107*s,.109,.932,.055,.013)
    for(let i=0;i<5;i++)b.drum(copper,x,1.779+i*.187,1.137*s,.023,.026,Z,12,.81)
    b.bevel(gold,-2.594+d*.855,2.14,1.114*s,.023,.749,.022,.006)
    for(const y of [1.821,2.461]){
      const end=-2.594+d*.802
      b.drum(brass,end,y,1.12*s,.032,.026,Z,12)
      b.drum(iron,end,y,1.135*s,.016,.019,Z,6)
    }
  }
  for(const y of [1.764,2.516])b.bevel(gold,-2.594,y,1.114*s,1.73,.024,.021,.006)
  b.put(number,brass,-2.594,2.14,s*1.099,1.023,1,1,s>0?null:new THREE.Quaternion().setFromAxisAngle(Y,pi))
  instruments(b,s)
}

// The handhold returns into the corner post. The lower socket sits further
// inboard than the window frame. Both are clear of the projecting sill.
function cabSteps(b,s){
  b.area=zone.STEP
  const x=-3.568
  const grip=[[1.91,1.158],[1.91,1.229],[1.934,1.289],[1.99,1.312],[2.11,1.312],
    [3.232,1.312],[3.366,1.312],[3.426,1.288],[3.45,1.23],[3.45,1.193]]
  const path=new THREE.CatmullRomCurve3(grip.map(([y,z])=>new THREE.Vector3(x,y,s*z)))
  b.put(new THREE.TubeGeometry(path,44,.035,14),brass,0,0,0)
  for(const [h,z] of [[1.91,1.133],[3.45,1.17]]){
    b.drum(iron,x,h,s*z,.077,.068,Z,20)
    b.band(copper,x,h,s*(z+.034),Z,.068,.034,.038,20)
    b.drum(brass,x,h,s*(z+.054),.048,.041,Z,16)
  }
  // A pair of raked steel straps carries three open grates. Each successive
  // tread projects a little farther out from the wheel than the one above.
  for(const end of sides){
    const u=-3.346+end*.204
    b.bevel(iron,u,1.151,1.052*s,.066,.83,.077,.012,-.11*s,X)
    b.bevel(gun,u,1.482,1.024*s,.111,.132,.139,.015)
    b.drum(steel,u,1.464,1.1*s,.034,.03,Z,6)
  }
  for(let j=0;j<3;j++){
    const h=1.364-.29*j,z=1.018+j*.032
    b.bevel(iron,-3.346,h,z*s,.46,.073,.062,.012)
    b.bevel(gun,-3.346,h,(z+.246)*s,.466,.074,.064,.012)
    b.rod(steel,-3.554,h+.027,(z+.273)*s,-3.138,h+.027,(z+.273)*s,.017,12)
    for(const end of sides){
      const u=-3.346+end*.204
      b.bevel(iron,u,h,(z+.121)*s,.064,.072,.23,.013)
      b.drum(brass,u,h-.004,(z+.282)*s,.021,.022,Z,12)
    }
    for(let i=-2;i<=2;i++)b.bevel(lead,-3.346+i*.067,h+.021,(z+.123)*s,.036,.047,.235,.009)
  }
}

// Stay bolts in the fixed ring, swinging dogs on the seal, two straps on a common pin.
function smokebox(b){
  b.area=zone.FRONT
  const h=2.37
  b.lathe(gun,0,h,0,X,56,[[2.689,.812],[2.74,.83],[2.777,.807],[2.79,.76],[2.79,.646],[2.804,.625],[2.81,.567]])
  b.drum(iron,2.79,h,0,.695,.07,X,52)
  b.lathe(black,0,h,0,X,56,[[2.796,.61],[2.854,.613],[2.871,.59],[2.883,.545],[2.926,.38],[2.944,.175],[2.946,0]])
  b.band(lead,2.84,h,0,X,.621,.044,.039,52)
  b.band(steel,2.872,h,0,X,.584,.017,.019,52)
  for(let i=0;i<24;i++){
    const a=i*pi/12,c=Math.cos(a),s=Math.sin(a)
    b.drum(lead,2.794,h+.752*c,.752*s,.028,.038,X,10,.83)
    if(i%3||i===18||i===12)continue
    const y=h+.663*c,z=.663*s
    b.drum(iron,2.843,y,z,.066,.119,X,14)
    b.bevel(gun,2.909,h+.61*c,.61*s,.086,.22,.089,.024,a,X)
    b.drum(lead,2.959,y,z,.059,.032,X,14)
    b.drum(steel,2.99,y,z,.044,.056,X,6,.89)
    b.drum(iron,3.022,y,z,.024,.017,X,10)
  }
  b.drum(steel,2.952,h,-.641,.043,.841,Y,16)
  for(const s of sides){
    const y=h+.254*s
    b.bevel(gun,2.943,y,-.381,.098,.087,.54,.028)
    b.bevel(iron,2.855,y+s*.104,-.651,.198,.107,.11,.027)
    b.drum(lead,2.952,y+s*.105,-.641,.077,.095,Y,16)
    b.drum(gun,2.952,y,-.641,.072,.114,Y,16)
    b.band(brass,2.952,y+s*.05,-.641,Y,.075,.025,.024,16)
    b.drum(iron,2.952,h+s*.411,-.641,.057,.043,Y,12)
    for(const z of [-.165,-.464])b.drum(steel,2.998,y,z,.028,.041,X,10,.8)
  }
  // Cast plaque. The raised numeral reads left to right when looking along -X.
  b.drum(iron,2.943,h,0,.268,.111,X,40)
  b.drum(wine,3.005,h,0,.235,.049,X,40)
  b.lathe(brass,0,h,0,X,40,[[2.969,.259],[2.993,.271],[3.024,.266],[3.049,.246],[3.049,.225],[3.019,.21]])
  b.put(number,brass,3.027,h,0,.528,.51,.78,new THREE.Quaternion().setFromAxisAngle(Y,pi/2))
}

function headlamp(b){
  b.area=zone.LANTERN
  const h=3.55
  b.bevel(gun,2.631,3.184,0,.648,.109,.826,.032)
  b.bevel(black,2.575,h,0,.51,.715,.73,.071)
  for(const s of sides){
    b.bevel(gun,2.571,h,s*.361,.342,.487,.041,.018)
    b.bevel(blue,2.571,h,s*.379,.303,.448,.023,.011)
    for(const y of [3.38,3.72])b.drum(brass,2.476,y,s*.398,.023,.024,Z,10)
    b.drum(lead,2.915,h,s*.362,.034,.251,Y,14)
    for(const y of [3.496,3.604])b.drum(brass,2.915,y,s*.362,.044,.038,Y,14)
  }
  b.bevel(brass,2.589,3.896,0,.611,.055,.817,.025)
  b.bevel(iron,2.589,3.931,0,.568,.049,.76,.021)
  b.lathe(gun,2.584,0,0,Y,26,[[3.93,.245],[3.963,.225],[3.988,.147],[4.022,.137],[4.084,.137],[4.084,0]])
  b.band(brass,2.584,4.019,0,Y,.154,.032,.03,26)
  b.lathe(black,2.584,0,0,Y,26,[[4.067,.113],[4.088,.194],[4.114,.192],[4.139,.137],[4.149,0]])
  b.lathe(iron,0,h,0,X,48,[[2.789,.341],[2.855,.372],[2.962,.377],[2.989,.349],[2.987,.27]])
  b.band(gold,2.903,h,0,X,.381,.026,.023,48)
  // Rolled lip and concave, silvered bowl. A separate convex cover carries the glint.
  b.lathe(brass,0,h,0,X,52,[[2.962,.35],[2.987,.366],[3.037,.366],[3.062,.354],[3.075,.331],[3.075,.31],[3.053,.297]])
  b.lathe(silver,0,h,0,X,52,[[3.047,.306],[3.018,.291],[2.968,.249],[2.912,.18],[2.877,.112],[2.855,.053],[2.853,0]])
  b.drum(brass,2.925,h,0,.052,.139,X,18)
  b.lathe(silver,0,h,0,X,24,[[2.987,.052],[3.002,.065],[3.038,.059],[3.06,.034],[3.063,0]])
  for(let i=0;i<8;i++){
    const a=pi*(i+.5)/4
    b.drum(steel,3.076,h+.336*Math.cos(a),.336*Math.sin(a),.015,.018,X,9)
  }
}

function pilot(b){
  b.area=zone.PILOT
  function bar(c,x,y,z,u,v,w,h,d,r){
    const dir=new THREE.Vector3(u-x,v-y,w-z)
    b.put(rounded(dir.length(),h,d,r),c,(x+u)/2,(y+v)/2,(z+w)/2,1,1,1,new THREE.Quaternion().setFromUnitVectors(X,dir.normalize()))
  }
  b.bevel(red,3.063,1.342,0,.258,.366,2.482,.037)
  b.bevel(iron,3.071,1.533,0,.306,.061,2.511,.019)
  for(const s of sides){
    for(const z of [.44,.741,1.06]){
      b.drum(wine,3.19,1.355,z*s,.074,.029,X,14)
      b.drum(steel,3.217,1.355,z*s,.047,.05,X,6,.9)
    }
    // Brace and toe irons meet at the centre of the wedge.
    bar(iron,2.919,.974,.805*s,3.536,.229,1.169*s,.099,.091,.014)
    bar(iron,4.249,.217,-.023*s,3.476,.217,1.241*s,.159,.154,.025)
    bar(lead,4.314,.213,0,3.54,.213,1.274*s,.089,.056,.016)
    bar(wine,3.67,.687,0,3.322,.687,1.086*s,.094,.101,.016)
    b.pipe(gun,[[3.176,1.43,1.17*s],[3.283,1.437,1.17*s],[3.313,1.49,1.17*s],[3.313,1.492,.82*s],[3.303,1.438,.744*s],[3.181,1.419,.744*s]],.025)
    b.drum(iron,3.206,1.432,1.175*s,.055,.051,X,12)
  }
  for(let i=-6;i<=6;i++){
    const z=.196*i,x=4.242-.116*Math.abs(i)
    bar(i===0||Math.abs(i)===6?wine:red,3.1,1.225,.148*i,x,.239,z,.111,.093,.015)
    b.drum(iron,x+.064,.228,z,.026,.055,X,10)
  }
  b.bevel(gun,3.215,1.265,0,.117,.403,.544,.042)
  for(const s of sides)for(const y of [1.141,1.381])b.drum(steel,3.283,y,.199*s,.037,.046,X,6)
  b.bevel(black,3.406,1.245,0,.462,.198,.222,.032)
  b.bevel(iron,3.654,1.245,0,.265,.226,.327,.044)
  b.bevel(lead,3.797,1.249,.074,.182,.229,.191,.054)
  b.drum(steel,3.739,1.248,.078,.048,.278,Y,14)
  b.bevel(gun,3.831,1.236,-.072,.14,.195,.141,.031)
  b.pipe(black,[[3.243,1.334,-.326],[3.393,1.224,-.382],[3.567,.969,-.445],[3.699,.864,-.644],[3.602,1.062,-.732],[3.354,1.44,-.837]],.034)
  b.drum(copper,3.254,1.33,-.324,.056,.112,X,12)
  b.area=zone.BODY
}

// A rolled receiver barrel with dished heads. Two saddle straps close on
// exposed draw bolts, clear of the feed line behind the condensate cock.
function receiver(b){
  const x=-.794,y=2.279,z=-1.052
  b.drum(black,x,y,z,.218,.796,X,48)
  for(const s of sides){
    const dir=s>0?X:new THREE.Vector3(-1,0,0),u=x+s*.29
    b.lathe(iron,x,y,z,dir,44,[[.395,.216],[.414,.217],[.45,.211],[.484,.196],
      [.514,.171],[.54,.137],[.557,.094],[.563,.051],[.564,0]])
    b.band(gun,x+s*.404,y,z,X,.226,.032,.014,44)
    b.lathe(gun,x,y,z,dir,24,[[.545,.082],[.561,.082],[.569,.073],[.574,.054],[.592,.052]])
    b.drum(brass,x+s*.61,y,z,.065,.056,X,8)
    b.drum(copper,x+s*.646,y,z,.047,.026,X,20)
    b.bevel(iron,u,y,-.81,.155,.287,.161,.024)
    b.band(soot,u,y,z,X,.225,.101,.012,40)
    b.lathe(lead,u,y,z,X,40,[[-.041,.22],[-.041,.232],[-.035,.237],[.035,.237],[.041,.232],[.041,.22]])
    b.band(brass,u,y,z,X,.241,.036,.01,40)
    for(const d of sides){
      b.bevel(gun,u,y+d*.042,z-.245,.108,.041,.087,.012)
      b.drum(d>0?brass:iron,u,y+d*.077,z-.26,.033,.032,Y,6)
    }
    b.drum(steel,u,y+.006,z-.26,.018,.204,Y,14)
  }
  // Lapped seam on the lower quarter, with pressed rivet heads.
  const axis=new THREE.Vector3(0,-.5,-Math.sqrt(.75))
  b.bevel(iron,x,y-.11,z+.22*axis.z,.785,.057,.013,.005,-pi/6,X)
  for(const j of [-5,-3,-2,-1,0,1,2,3,5])
    b.drum(lead,x+j*.072,y+.228*axis.y,z+.228*axis.z,.014,.015,axis,10,.78)
  // Cut-off union bends outboard of the existing copper feed, then
  // returns to the lower main through a tee. The rear line enters the cab.
  b.pipe(lead,[[x+.63,y,z],[-.083,y,z],[-.019,2.249,z],[.006,2.177,z],
    [.006,1.968,z],[.006,1.877,-1.033],[.006,1.779,-.964]],.031)
  b.drum(gun,.006,1.779,-.964,.072,.138,X,20)
  b.drum(brass,.006,2.072,z,.055,.066,Y,8)
  b.drum(gun,.006,2.126,z,.048,.048,Y,18)
  b.pipe(copper,[[x-.63,y,z],[-1.477,y,z],[-1.509,2.24,z],[-1.514,2.141,z],[-1.56,2.092,z],[-1.615,2.092,z]],.027)
  b.drum(gun,-1.569,2.092,z,.052,.061,X,14)
  // A short handled valve and a hollow outlet below the tank.
  const tap=z-.111
  b.drum(iron,x,2.087,tap,.065,.087,Y,20)
  b.drum(brass,x,2.036,tap,.053,.05,Y,8)
  b.lathe(brass,x,0,tap,Y,20,[[1.928,.034],[1.955,.035],[1.975,.05],[1.997,.053],[2.026,.039]])
  b.lathe(copper,x,0,tap,Y,20,[[1.876,.02],[1.844,.02],[1.844,.036],[1.854,.037],[1.87,.029],[1.949,.029]])
  b.drum(soot,x,1.882,tap,.025,.016,Y,16)
  b.drum(lead,x,1.989,tap-.055,.033,.089,Z,14)
  b.bevel(red,x+.056,2.012,tap-.103,.175,.037,.028,.011,.39)
  b.drum(brass,x,1.989,tap-.121,.027,.027,Z,6)
}

// The Express package carries a steam-driven brake pump on the right,
// a strapped receiver on the left and two cast brass nameplates.
function expressPackage(engine){
  const b=new Parts(zone.PRESS)
  for(const s of sides){
    const turn=s<0?new THREE.Quaternion().setFromAxisAngle(Y,pi):null
    b.put(plate.seat,iron,.856,2.333,0,1,1,1,turn)
    b.put(plate.rim,brass,.856,2.333,0,1,1,1,turn)
    b.bevel(wine,.856,2.333,.849*s,.97,.262,.026,.01)
    b.put(plate.stamp,brass,.856,2.333,.862*s,1,1,1,turn)
    for(const d of sides){
      const x=.856+.439*d
      b.drum(black,x,2.333,.865*s,.029,.018,Z,20)
      b.drum(brass,x,2.333,.878*s,.023,.019,Z,18)
      b.bevel(soot,x,2.333,.887*s,.033,.006,.004,.001,d*.76)
    }
    // Rolled edges tucked against the skirt, clear of the cab number.
    b.bevel(gold,-.28,1.663,1.125*s,6.622,.044,.04,.011)
    for(const x of [-3.38,-1.566,-.31,.87,2.331,2.847])b.drum(lead,x,1.651,s*1.149,.024,.032,Z,10)
  }
  const px=-.971,pz=1.077
  for(const y of [2.12,2.726]){
    b.bevel(black,px,y,.839,.381,.188,.256,.031)
    for(const dx of [-.144,.144])b.drum(steel,px+dx,y,.956,.031,.036,Z,8)
  }
  // Finned compressor, stuffing boxes and the steam cylinder above them.
  b.drum(iron,px,2.078,pz,.161,.404,Y,28)
  for(let i=0;i<6;i++)b.lathe(gun,px,1.941+i*.055,pz,Y,32,
    [[-.021,.159],[-.012,.19],[-.01,.201],[-.005,.205],[.006,.205],[.012,.199],[.02,.159]])
  for(const y of [1.876,2.258,2.543,2.911]){
    b.band(lead,px,y,pz,Y,.211,.056,.067,28)
    for(const s of sides)b.drum(steel,px+s*.143,y+.026,pz+.122,.019,.071,Y,6)
  }
  b.drum(black,px,2.725,pz,.184,.381,Y,32)
  b.drum(blue,px,2.726,pz,.187,.264,Y,32)
  for(const y of [2.606,2.844])b.band(brass,px,y,pz,Y,.198,.034,.022,32)
  // Bolted steam chest, drain and a small displacement lubricator.
  b.bevel(iron,px,2.726,pz+.184,.233,.25,.095,.026)
  b.bevel(wine,px,2.726,pz+.228,.204,.223,.034,.015)
  b.lathe(brass,px,2.726,pz+.245,Z,28,[[-.012,.072],[.007,.072],[.018,.061],[.02,.045],[.013,.038]])
  b.drum(black,px,2.726,pz+.254,.04,.018,Z,24)
  b.drum(steel,px,2.726,pz+.268,.025,.022,Z,6)
  for(const x of sides)for(const y of sides)b.drum(lead,px+x*.076,2.726+y*.085,pz+.247,.015,.023,Z,6)
  b.pipe(copper,[[px+.085,2.72,pz+.19],[px+.224,2.72,pz+.19],[px+.256,2.761,pz+.18],[px+.256,2.937,pz+.18]],.019)
  b.drum(lead,px+.256,2.85,pz+.18,.029,.073,Y,8)
  b.lathe(brass,px+.256,2.928,pz+.18,Y,24,[[-.046,.024],[-.021,.029],[-.01,.051],[0,.061],[.084,.061],[.095,.051],[.096,0]])
  b.band(copper,px+.256,3.003,pz+.18,Y,.067,.023,.013,24)
  b.drum(gun,px+.256,3.035,pz+.18,.033,.036,Y,8)
  // Fixed guides clear the moving yoke. The tie rods stand behind it.
  const mid=2.401
  for(const s of sides){
    b.drum(iron,px+s*.142,2.402,pz,.033,.295,Y,12)
    b.drum(brass,px,mid+s*.112,pz,.087,.044,Y,12)
    b.band(lead,px,mid+s*.095,pz,Y,.064,.02,.032,24)
    b.bevel(gun,px+.084,mid+s*.126,pz+.107,.091,.046,.116,.013)
    b.drum(brass,px+.09,mid+s*.115,pz+.113,.032,.047,Y,16)
    b.drum(gun,px+s*.14,2.722,pz+.134,.014,.401,Y,8)
    b.drum(lead,px,2.726+s*.207,pz,.156,.06,Y,24)
  }
  b.lathe(gun,px,2.937,pz,Y,24,[[0,.159],[.039,.146],[.064,.094],[.069,0]])
  b.drum(brass,px,3.031,pz,.083,.063,Y,8)
  b.pipe(copper,[[px,3.06,pz],[px,3.167,1.067],[px,3.242,.98],[px,3.331,.58],[px,3.353,.324]],.04)
  b.drum(brass,px,3.352,.39,.064,.086,Z,12)
  b.pipe(copper,[[px-.12,2.845,pz],[-1.28,2.844,1.07],[-1.34,2.759,1.067],[-1.341,2.231,1.064],[-1.403,2.14,1.05],[-1.602,2.14,.987]],.032)
  b.pipe(lead,[[px+.1,2.085,pz],[-.71,2.087,pz],[-.642,2.15,1.056],[-.589,2.395,.923],[-.518,2.464,.895],[-.218,2.463,.862],[-.179,2.346,.735]],.032)
  b.drum(gun,-.179,2.392,.789,.09,.079,Z,18)
  b.drum(brass,-.179,2.397,.839,.056,.042,Z,8)
  b.drum(copper,-.179,2.401,.872,.034,.053,Z,12)
  b.pipe(gun,[[px,1.896,pz],[px,1.813,pz],[-.86,1.771,pz],[.992,1.771,pz],[1.061,1.777,.948]],.034)
  for(const [x,y,z] of [[-1.34,2.426,1.067],[-.618,2.277,.983],[px,1.839,pz]])b.drum(brass,x,y,z,.054,.072,Y,8)
  receiver(b)
  const kit=b.mesh(engine)
  const moving=new Parts(zone.PUMP_ROD)
  moving.drum(rim,0,0,0,.034,.403,Y,24)
  moving.lathe(brass,0,0,0,Y,24,[[-.025,.033],[-.024,.054],[-.017,.065],[.017,.065],[.024,.054],[.025,.033]])
  moving.rod(lead,0,0,.034,.09,0,.113,.021,16)
  moving.drum(rim,.09,0,.113,.014,.421,Y,16)
  moving.band(brass,.09,0,.113,Y,.036,.051,.024,20)
  moving.drum(steel,.09,0,.148,.015,.02,Z,6)
  kit.pump=compressor(moving.mesh(kit,px,mid,pz))
  return kit
}

function topFittings(b){
  b.area=zone.FITTING
  // Cast saddles blend into the jacket. Separate rolls leave real gaps at the covers.
  for(const [x,r] of [[-1,.36],[-.04,.312]]){
    b.lathe(blue,x,0,0,Y,40,[[2.975,r*1.34],[3.065,r*1.309],[3.12,r*1.235],[3.161,r*1.111],[3.208,r*1.028],[3.261,r],[3.543,r]])
    b.lathe(blue,x,0,0,Y,40,[[3.546,r],[3.602,r*.996],[3.64,r*.963],[3.689,r*.857],[3.723,r*.712],[3.746,r*.532],[3.761,r*.237],[3.763,0]])
    b.band(black,x,3.56,0,Y,r+.019,.089,.032,36)
    for(const y of [3.264,3.582])b.band(brass,x,y,0,Y,r+.027,.041,.032,40)
    b.band(gun,x,3.225,0,Y,r+.021,.042,.042,36)
    for(let i=0;i<12;i++){
      const a=pi*(i+.5)/6,u=Math.cos(a),v=Math.sin(a)
      b.drum(lead,x+(r+.019)*u,3.549,(r+.019)*v,.017,.027,new THREE.Vector3(u,0,v),9,.79)
    }
  }
  b.drum(gun,-.04,3.756,0,.118,.057,Y,24)
  b.band(brass,-.04,3.788,0,Y,.124,.028,.038,24)
  b.drum(iron,-.04,3.804,0,.085,.048,Y,20)
  b.pipe(lead,[[-.116,3.812,0],[-.094,3.863,0],[.013,3.863,0],[.036,3.812,0]],.016)
  // Whistle valve, slotted mouth and rolled brass chime on the steam dome.
  b.drum(gun,-1,3.765,0,.154,.078,Y,24)
  b.band(brass,-1,3.815,0,Y,.132,.043,.038,24)
  b.drum(copper,-1,3.902,0,.067,.182,Y,18)
  b.drum(lead,-1.081,3.883,0,.059,.174,X,14)
  b.drum(steel,-1.157,3.883,0,.033,.15,Z,12)
  b.lathe(brass,-1,0,0,Y,30,[[3.93,.068],[3.953,.101],[3.991,.117],[4.008,.117],[4.008,.05]])
  b.drum(soot,-1,4.022,0,.072,.074,Y,20)
  b.lathe(brass,-1,0,0,Y,32,[[4.049,.09],[4.057,.114],[4.244,.114],[4.267,.106],[4.284,.078],[4.29,0]])
  b.band(gold,-1,4.235,0,Y,.124,.029,.026,32)
  b.drum(lead,-1,4.3,0,.038,.05,Y,8)
  // The bell swings fore and aft between the two bearing stands.
  for(const s of sides){
    const z=.287*s
    b.bevel(gun,.879,3.127,z,.416,.104,.149,.024)
    for(const t of sides){
      b.rod(iron,.879+.159*t,3.167,z,.879+.022*t,3.669,z,.037,12)
      b.drum(steel,.879+.159*t,3.178,z,.042,.048,Y,8)
    }
    b.drum(iron,.879,3.695,z,.083,.106,Z,18)
    b.drum(brass,.879,3.695,.347*s,.056,.057,Z,16)
    b.drum(lead,.879,3.695,.379*s,.032,.03,Z,8)
  }
}

// Match a single loading chime and the pair of station bells already in the soundtrack.
// The striker follows the swinging cup with a lag. All angles settle to zero when idle.
function signals(engine){
  const cup=new Parts(zone.BELL),striker=new Parts(zone.BELL),handle=new Parts(zone.BELL)
  cup.drum(lead,0,0,0,.038,.59,Z,16)
  cup.lathe(brass,0,0,0,Y,36,[[-.391,.193],[-.397,.212],[-.391,.228],[-.371,.228],[-.349,.203],[-.321,.184],[-.267,.16],[-.169,.132],[-.131,.117],[-.101,.087],[-.096,0]])
  cup.lathe(copper,0,0,0,Y,28,[[-.136,0],[-.148,.081],[-.18,.11],[-.274,.14],[-.33,.162],[-.391,.193]])
  cup.band(gold,0,-.311,0,Y,.188,.021,.023,32)
  cup.drum(iron,0,-.068,0,.055,.105,Y,18)
  cup.drum(brass,0,-.073,0,.074,.035,Y,18)
  striker.rod(gun,0,0,0,0,-.254,0,.019)
  striker.put(new THREE.SphereGeometry(.052,14,9),lead,0,-.25,0)
  const bell=cup.mesh(engine,.879,3.695),clapper=striker.mesh(bell,0,-.138)
  handle.bevel(iron,-.213,.028,0,.456,.038,.052,.013,-.13)
  handle.drum(gold,0,0,0,.046,.086,Z,12)
  handle.drum(copper,-.402,.052,0,.035,.083,Z,12)
  const lever=handle.mesh(engine,-1.157,3.883)
  lever.castShadow=clapper.castShadow=false
  let time=3,pair=false,open=3
  const swing=t=>t<0||t>2.23?0:Math.sin(t*11.28)*Math.exp(-t*2.21)*.613
  return {bell,clapper,lever,
    ring(arrival=false){pair=arrival;time=arrival?-.24:0},
    blow(){open=0},
    step(dt){
      if(dt<=0)return
      if(time<2.9){
        time+=dt
        const second=pair?time-.59:-1
        bell.rotation.z=swing(time)+swing(second)
        clapper.rotation.z=-.82*(swing(time-.073)+swing(second-.073))
      }
      if(open<1.21){
        open+=dt
        lever.rotation.z=.274*THREE.MathUtils.smoothstep(open,0,.094)*(1-THREE.MathUtils.smoothstep(open,.93,1.17))
      }
    }}
}

// The rod enters the gland on the axis of the steam cylinder. Leave room
// behind the gland for the complete crosshead stroke, even past dead centre.
function cylinder(b,s){
  b.area=zone.CYLINDER
  const h=.965,z=.975*s
  b.drum(blue,2.18,h,z,.293,.852,X,52)
  for(const end of [-1,1]){
    const x=2.18+end*.388
    b.band(gun,x,h,z,X,.316,.104,.031,36)
    b.band(brass,x-.013*end,h,z,X,.32,.046,.02,36)
    b.band(steel,x+.046*end,h,z,X,.309,.023,.027,36)
    b.drum(black,x+.054*end,h,z,.289,.042,X,36)
    for(let i=0;i<10;i++){
      const a=(i+.5)*pi/5
      b.drum(lead,x+.083*end,h+.231*Math.cos(a),z+.231*Math.sin(a),.026,.046,X,6)
    }
  }
  b.lathe(gun,0,h,z,X,32,[[2.623,.194],[2.658,.17],[2.669,.117],[2.699,.096],[2.704,0]])
  b.band(steel,2.659,h,z,X,.156,.027,.032,28)
  b.drum(iron,2.706,h,z,.064,.044,X,8)
  b.lathe(lead,0,h,z,X,28,[[1.653,.067],[1.653,.103],[1.681,.123],[1.725,.138],[1.752,.203]])
  b.band(brass,1.674,h,z,X,.12,.032,.031,28)
  // Steam chest, cover seam, oil feed and linked cylinder drain cocks.
  b.bevel(iron,2.181,1.295,z,.696,.253,.427,.05)
  b.bevel(lead,2.181,1.415,z,.755,.06,.459,.021)
  b.bevel(black,2.18,1.453,z,.722,.038,.441,.016)
  b.bevel(gun,2.176,1.312,1.187*s,.572,.097,.042,.016)
  for(const x of [1.932,2.177,2.421]){
    b.drum(steel,x,1.314,s*1.213,.023,.03,Z,6)
    b.drum(steel,x,1.458,s*1.154,.026,.048,Y,6)
  }
  // Land the oil line on a raised boss normal to the cylinder jacket.
  const axis=new THREE.Vector3(0,.37,s*Math.sqrt(1-.37**2))
  b.lathe(iron,2.11,h,z,axis,24,[[.277,.068],[.297,.074],[.307,.07],[.316,.052],[.329,.046]])
  b.lathe(brass,2.11,h,z,axis,24,[[.309,.053],[.316,.059],[.328,.059],[.332,.048],[.357,.046],[.366,.038],[.368,0]])
  b.drum(gun,2.11,h+.369*axis.y,z+.369*axis.z,.034,.027,axis,6)
  b.drum(steel,2.11,h+.385*axis.y,z+.385*axis.z,.017,.009,axis,12)
  b.pipe(copper,[[1.916,1.631,s*1.054],[1.885,1.534,1.141*s],[1.872,1.459,1.227*s],[1.89,1.314,1.251*s],[1.974,1.231,1.275*s],[2.067,1.209,1.292*s],[2.104,1.18,1.298*s],[2.11,1.104,1.3*s]],.021)
  b.drum(brass,1.877,1.405,s*1.241,.034,.067,Y,8)
  b.drum(brass,2.11,1.152,1.298*s,.034,.046,Y,8)
  // The rolled lap is thin enough to follow the underside of the casing.
  b.bevel(gun,2.18,.916,1.264*s,.672,.052,.016,.006,.168*s,X)
  for(const x of [1.935,2.098,2.262,2.425]){
    b.drum(lead,x,.916,s*1.278,.019,.018,Z,14,.81)
    b.bevel(iron,x,.916,s*1.287,.025,.005,.004,.001,.58*s)
  }
  b.drum(lead,2.18,.731,1.247*s,.014,.664,X,14)
  for(const x of [1.927,2.431]){
    b.drum(brass,x,.785,s*1.194,.049,.106,Z,14)
    b.bevel(brass,x+.02,.758,1.251*s,.096,.034,.021,.008,-.933)
    b.drum(lead,x,.785,s*1.255,.031,.045,Z,6)
    b.drum(steel,x+.04,.731,s*1.262,.018,.021,Z,12)
    b.drum(copper,x,.715,s*1.206,.026,.094,Y,12)
    b.band(brass,x,.689,s*1.206,Y,.033,.025,.013,16)
  }
  for(const dy of [-.147,.147]){
    b.bevel(gun,1.184,h+dy,.946*s,1.148,.067,.113,.012)
    b.bevel(steel,1.184,h+.84*dy,1.001*s,1.119,.02,.022,.007)
  }
  b.bevel(iron,.665,1.313,.953*s,.129,.437,.15,.017)
  b.drum(lead,.669,1.118,1.033*s,.046,.048,Z,8)
  // Trunnion bracket under the running board, with a feed to the journal.
  b.bevel(iron,trunnionX,1.466,1.026*s,.545,.063,.148,.015)
  for(const sign of sides){
    b.bevel(gun,trunnionX+.104*sign,1.368,1.04*s,.267,.064,.088,.014,.687*sign)
    b.drum(steel,trunnionX+.213*sign,1.462,s*1.104,.023,.025,Z,6)
  }
  b.drum(iron,trunnionX,trunnionY,1.043*s,.102,.127,Z,24)
  b.band(brass,trunnionX,trunnionY,1.097*s,Z,.099,.031,.025,22)
  b.pipe(copper,[[-.042,1.503,1.127*s],[-.031,1.398,1.134*s],[.137,1.365,s*1.12],[.199,1.332,s*1.095]],.014)
  // Packing gland behind the chest. The polished valve spindle enters here.
  b.lathe(gun,0,spindleY,1.105*s,X,24,[[1.591,.041],[1.591,.059],[1.61,.069],[1.693,.069],[1.726,.094],[1.85,.094]])
  b.band(brass,1.618,spindleY,1.105*s,X,.076,.036,.022,24)
  b.band(steel,1.751,spindleY,1.105*s,X,.101,.027,.021,24)
}

function motionWork(engine,rods){
  const b=new Parts(zone.VALVE),ranges=[]
  let start=0
  function end(len){
    ranges.push({start,end:b.p.length,len})
    start=b.p.length
  }
  for(const s of sides){
    const pin=(x,z,r,depth=.052)=>{
      b.drum(gun,x,0,(z-depth/2)*s,r,depth,Z,20)
      b.band(steel,x,0,z*s,Z,r*1.035,.018,.021,20)
      b.drum(brass,x,0,(z+.007)*s,.72*r,.023,Z,18)
      b.drum(iron,x,0,(z+.024)*s,.488*r,.023,Z,6)
      b.drum(rim,x,0,(z+.037)*s,.275*r,.012,Z,12)
    }
    const blade=(len,z,w,web=true)=>{
      b.bevel(steel,len/2,0,s*z,len,w,.046,.011)
      if(web)b.bevel(gun,len/2,0,s*(z+.023),len-.168,w*.39,.009,.004)
    }
    // Forged return crank on the main pin, quartered with the wheel.
    b.bevel(lead,returnLength/2,0,s*1.143,returnLength,.109,.056,.018)
    b.bevel(steel,returnLength/2,0,s*1.172,.245,.06,.014,.006)
    pin(0,1.177,.088,.074)
    b.drum(lead,returnLength,0,s*1.162,.063,.094,Z,20)
    end(returnLength)
    // The eccentric rod sweeps over the main pin once per turn.
    blade(eccentricRod,1.258,.072)
    pin(0,1.29,.077,.104)
    pin(eccentricRod,1.29,.066,.155)
    end(eccentricRod)
    // The two rails leave the expansion slot open around the bronze block.
    for(const edge of [-1,1]){
      const y=.058*edge
      b.pipe(gun,[[0,y*.63,1.134*s],[.097,y+.013,1.134*s],[.246,y+.026,1.134*s],[.397,y+.014,1.134*s],[throwLength,y*.63,1.134*s]],.024)
      b.pipe(steel,[[.043,y*.56,1.149*s],[.208,y*.65+.022,1.149*s],[.432,y*.56,1.149*s]],.009)
    }
    pin(0,1.167,.085,.076)
    b.bevel(brass,block,.014,1.137*s,.082,.11,.065,.012)
    b.drum(gun,throwLength,0,1.145*s,.061,.069,Z,20)
    end(throwLength)
    blade(radiusRod,1.198,.065)
    pin(0,1.227,.058,.068)
    b.drum(lead,radiusRod,0,1.215*s,.048,.065,Z,20)
    end(radiusRod)
    blade(lever,1.268,.081)
    pin(0,1.298,.059,.123)
    pin(lap,1.298,.049,.059)
    pin(lever,1.298,.062,.106)
    end(lever)
    blade(union,1.196,.062,false)
    pin(0,1.229,.055,.101)
    b.drum(lead,union,0,1.196*s,.054,.058,Z,18)
    end(union)
    b.drum(rim,.383,0,s*1.105,.035,.766,X,24)
    b.bevel(iron,.032,0,1.113*s,.161,.113,.118,.023)
    b.drum(lead,0,0,1.16*s,.057,.197,Z,20)
    b.band(brass,.126,0,1.105*s,X,.057,.041,.024,18)
    end(.766)
  }
  return valveMotion(engine,b,ranges,rods)
}

// Bend the mounting flange around the smokebox. The transformed normals
// follow the same cylindrical surface all the way down to the bolt seats.
function chimney(b){
  b.area=zone.STACK
  const x=1.88,r=.813
  const section=[[0,.267],[-.01,.489],[.007,.511],[.041,.511],[.056,.49],[.059,.437],[.051,.351],[.008,.265]]
  const flange=new THREE.LatheGeometry(section.map(([y,r])=>new THREE.Vector2(r,y)),48)
  const {position:p,normal:n}=flange.attributes
  for(let i=0;i<p.count;i++){
    const z=p.getZ(i),y=Math.sqrt(r*r-z*z)
    p.setY(i,p.getY(i)+y)
    normal.fromBufferAttribute(n,i)
    normal.z+=normal.y*z/y
    normal.normalize().toArray(n.array,i*3)
  }
  b.put(flange,gun,x,2.37,0,.762,1,1)
  for(let i=0;i<14;i++){
    const a=(i+.5)*pi/7,z=.459*Math.cos(a),h=Math.sqrt(r*r-z*z)
    const u=x+.349*Math.sin(a),dir=new THREE.Vector3(0,h,z).normalize()
    b.drum(iron,u,2.432+h,z,.039,.024,dir,12)
    b.drum(lead,u,2.451+h,z,.027,.034,dir,6,.906)
  }
  b.lathe(black,x,0,0,Y,48,[[3.021,.42],[3.096,.41],[3.173,.358],[3.232,.311],[3.295,.272],[3.36,.252],[3.55,.262],[3.877,.305],[3.96,.329],[4.06,.394],[4.134,.421],[4.186,.427],[4.21,.406],[4.222,.356],[4.202,.332],[4.101,.321],[3.948,.243],[3.722,.225]])
  b.band(iron,x,3.352,0,Y,.285,.079,.044,40)
  b.band(lead,x,3.363,0,Y,.289,.032,.021,40)
  b.band(gold,x,3.904,0,Y,.34,.052,.043,40)
  b.band(gun,x,4.148,0,Y,.442,.068,.036,48)
  b.band(lead,x,4.184,0,Y,.436,.023,.025,48)
  b.drum(soot,x,3.755,0,.23,.029,Y,32)
}

function jacketHardware(b,s){
  b.area=zone.FEED
  // Straight grab rail through bored cast sockets, with the end turned in
  // towards the front ring. Stanchions are normal to the boiler jacket.
  const dir=new THREE.Vector3(0,.28,.91*s).normalize()
  b.drum(brass,.429,2.65,.91*s,.034,4.012,X,16)
  b.pipe(brass,[[2.421,2.65,.91*s],[2.552,2.65,.91*s],[2.628,2.648,.891*s],[2.676,2.639,.842*s],[2.694,2.608,.743*s]],.034)
  b.drum(iron,2.693,2.615,.781*s,.064,.047,dir,16)
  b.drum(lead,-1.53,2.65,.91*s,.065,.073,X,16)
  for(const x of [-1.32,-.06,1.26,2.386]){
    const root=x>2?.813:.792
    b.lathe(gun,x,2.37,0,dir,16,[[root-.026,.087],[root+.016,.089],[root+.029,.079],[root+.042,.046],[.938,.029]])
    b.drum(brass,x,2.37+dir.y*(root+.039),dir.z*(root+.039),.059,.029,dir,8)
    b.lathe(iron,x,2.65,.91*s,X,16,[[-.068,.032],[-.061,.054],[-.034,.057],[-.02,.068],[.02,.068],[.034,.057],[.061,.054],[.068,.032]])
    for(const d of sides)b.drum(steel,x+.057*d,2.65,.91*s,.057,.018,X,14)
    b.drum(brass,x,2.653,.98*s,.023,.031,Z,8)
  }
  // The brass check valve has a stuffing box, separate inlet union and drain.
  const x=1.585,y=2.259,z=.922*s
  b.pipe(copper,[[-1.598,1.937,.911*s],[1.208,1.937,.911*s],[1.387,1.937,.911*s],[1.505,1.953,.918*s],[1.57,2.012,z],[x,2.116,z]],.043)
  b.drum(gun,x,y,.819*s,.148,.084,Z,24)
  b.band(lead,x,y,.856*s,Z,.152,.028,.024,24)
  b.drum(copper,x,y,.899*s,.087,.166,Z,20)
  b.lathe(brass,x,0,z,Y,22,[[2.059,.041],[2.078,.068],[2.132,.071],[2.15,.054],[2.173,.068],[2.202,.093],[2.243,.114],[2.292,.106],[2.333,.071],[2.362,.061],[2.378,.078],[2.41,.076],[2.422,.064],[2.43,0]])
  b.drum(lead,x,2.104,z,.087,.058,Y,8)
  b.drum(brass,x,2.432,z,.069,.046,Y,8)
  b.drum(iron,x,y,1.029*s,.071,.089,Z,18)
  b.drum(brass,x,y,1.059*s,.063,.063,Z,8)
  b.drum(steel,x,y,1.102*s,.027,.084,Z,12)
  b.put(new THREE.TorusGeometry(.133,.021,8,32),ruby,x,y,1.14*s)
  for(const a of [-1.045,0,1.045])b.bevel(red,x,y,1.139*s,.246,.021,.028,.007,a)
  b.drum(gold,x,y,1.155*s,.044,.064,Z,8)
  b.drum(steel,x,y,1.192*s,.021,.017,Z,10)
  b.rod(copper,1.666,2.23,z,1.735,2.159,z,.027)
  b.drum(brass,1.737,2.128,z,.044,.076,Y,8)
  b.drum(iron,1.737,2.072,z,.025,.06,Y,12)
  for(const u of [-1.275,-.327,.592,1.327]){
    b.drum(gun,u,1.779,.964*s,.073,.093,X,12)
    b.drum(brass,u,1.937,.911*s,.066,.094,X,8)
    for(const d of sides)b.drum(copper,u+.052*d,1.937,.911*s,.057,.021,X,14)
    b.bevel(iron,u,1.841,.917*s,.046,.149,.059,.008)
  }
  b.area=zone.BODY
}

// The plate has a flat relieved face and a curved seating surface against
// the barrel. The four raised numerals share the locomotive's brass finish.
function worksPlate(b){
  b.area=zone.PLATE
  const x=2.106,y=2.326
  const ellipse=(points,n=44)=>new THREE.LatheGeometry(points.map(([z,r])=>new THREE.Vector2(r,z)),n).rotateX(pi/2)
  const seat=ellipse([[0,1],[.022,1],[.024,.954],[.024,.832]])
  const lip=ellipse([[.015,.96],[.02,1],[.031,1],[.041,.977],[.044,.943],[.042,.878],[.034,.848],[.026,.84]])
  const field=ellipse([[.021,.856],[.031,.856],[.032,.809],[.032,0]])
  const zero=new THREE.TorusGeometry(1,.235,8,22)
  const p=seat.attributes.position
  for(let i=0;i<p.count;i++)if(p.getZ(i)<.001){
    const h=y+.198*p.getY(i)-2.37
    p.setZ(i,Math.sqrt(.813**2-h*h)-.817)
  }
  for(const s of sides){
    const turn=s<0?new THREE.Quaternion().setFromAxisAngle(Y,pi):null
    for(const [g,c] of [[seat,gun],[lip,brass],[field,soot]])b.put(g,c,x,y,.813*s,.334,.198,1,turn)
    for(const t of sides){
      b.drum(iron,x+.244*t,y,.847*s,.023,.012,Z,16)
      b.drum(gold,x+.244*t,y,.855*s,.017,.012,Z,10,.88)
    }
    const a=x-.15*s,d=x-.052*s,z=.849*s
    b.bevel(brass,a,y,z,.021,.139,.018,.004)
    b.bevel(brass,a-.014*s,y+.051,z,.041,.016,.018,.004,.53*s)
    b.bevel(brass,a,y-.063,z,.064,.014,.018,.004)
    b.put(zero,brass,d,y+.024,z,.034,.038,.037)
    b.pipe(brass,[[d+.034*s,y+.027,z],[d+.032*s,y-.01,z],[d+.018*s,y-.047,z],[d-.011*s,y-.063,z],[d-.03*s,y-.062,z]],.01)
    for(const offset of [.046,.145])b.put(zero,brass,x+s*offset,y,z,.034,.059,.037)
  }
}

function boilerShell(b){
  b.area=zone.JACKET
  // The painted sheets finish under the first smokebox hoop.
  b.drum(blue,-.349,2.37,0,.792,3.732,X,72)
  b.drum(black,2.11,2.37,0,.813,1.26,X,72)
  for(const x of [-1.4,-.57,.34,1.42,2.63]){
    const r=x>1.4?.833:.815
    b.band(soot,x,2.37,0,X,r-.01,.097,.028,60)
    b.lathe(brass,x,2.37,0,X,60,[[-.036,r-.018],[-.036,r],[-.032,r+.005],[-.025,r+.005],[-.021,r],
      [.021,r],[.025,r+.005],[.032,r+.005],[.036,r],[.036,r-.018]])
  }
  b.band(gun,1.529,2.37,0,X,.824,.096,.028,56)
  b.band(iron,2.545,2.37,0,X,.825,.082,.027,56)
  for(let i=0;i<24;i++){
    const a=(i+.5)*pi/12,u=Math.cos(a),v=Math.sin(a)
    b.drum(steel,1.531,2.37+u*.829,v*.829,.031,.028,new THREE.Vector3(0,u,v),12,.81)
    if(u<.88)b.drum(lead,2.546,2.37+u*.829,v*.829,.027,.029,new THREE.Vector3(0,u,v),12,.72)
  }
  // A lapped joint between the end rings, above the handrail.
  for(const s of sides){
    const axis=new THREE.Vector3(0,Math.sin(.63),s*Math.cos(.63))
    b.bevel(iron,2.038,2.37+.817*axis.y,.817*axis.z,.932,.085,.022,.006,-s*.63,X)
    for(let i=0;i<8;i++)b.lathe(lead,1.64+i*.114,2.37,0,axis,12,
      [[.822,.024],[.829,.026],[.839,.022],[.846,.013],[.848,.001]])
  }
  worksPlate(b)
}

function locomotive(b,glass){
  b.box(black,-.12,1.13,0,6.84,.49,1.08)
  b.bevel(iron,-3.453,.823,0,.329,.26,.461,.028)
  b.box(black,-3.441,1.023,0,.309,.592,1.16)
  b.box(wine,-.28,1.565,0,6.64,.145,2.21)
  b.bevel(iron,-.28,1.65,0,6.66,.085,2.24,.014)
  boilerShell(b)
  smokebox(b)
  chimney(b)
  topFittings(b)
  headlamp(b)

  b.area=zone.SERVICE
  cabBack(b,glass)
  cabRoof(b)
  b.area=zone.CAB
  b.bevel(red,-2.594,3.677,0,2.09,.224,2.24,.02)
  for(const s of sides){
    cabSide(b,glass,s)
    jacketHardware(b,s)
    for(let j=0;j<16;j++)b.drum(lead,j*.403-3.3,1.648,s*1.122,.021,.026,Z,8)
    b.rod(lead,-1.54,1.779,.964*s,2.522,1.779,.964*s,.053)
    b.pipe(lead,[[.073,3.384,.262*s],[.072,3.359,.352*s],[.093,3.264,.448*s],[.11,3.072,.593*s],[.159,2.812,.759*s],[.209,2.595,.841*s],[.321,2.104,.836*s],[.405,1.696,.844*s]],.025)
    b.box(cream,-.271,1.559,1.111*s,6.637,.043,.022)
    cylinder(b,s)
    cabSteps(b,s)
    b.area=zone.BODY
    b.rod(brass,2.408,1.72,s*1.054,2.692,2.414,s*.822,.029)
    b.drum(gun,2.692,2.414,s*.812,.069,.082,Z,14)
    b.drum(steel,2.692,2.414,s*.858,.039,.025,Z,10)
  }
  pilot(b)
}

function underframe(b,len){
  b.box(black,0,.817,0,len-.31,.325,1.361)
  b.bevel(iron,0,1.019,0,len,.171,2.234,.021)
  for(const s of sides){
    b.area=zone.JOINT
    const x=s*(len/2-.108)
    b.bevel(black,x,.805,0,.234,.269,.433,.032)
    b.drum(lead,x,.663,0,.082,.045,Y,16)
    b.drum(gun,x,.79,-.369*s,.076,.18,X,12)
    b.drum(copper,x+.052*s,.787,-.369*s,.085,.044,X,12)
    b.area=zone.FRAME
    b.box(gun,0,.967,1.122*s,len-.016,.037,.021)
    b.drum(iron,s*(len/2-.971),.905,0,.353,.181,Y,20)
  }
}

// A bed of fines under the broken coal keeps the flared sheet edges visible.
function bunkerLoad(b){
  const r=seed(951),base=new THREE.PlaneGeometry(2.973,1.86,24,13).rotateX(-pi/2)
  const surface=(x,z)=>2.835+.299*(1-(x/1.5)**4)*(1-(z/.966)**2)+.039*Math.sin(x*8+z*4)
  const p=base.attributes.position
  for(let i=0;i<p.count;i++)p.setY(i,surface(p.getX(i),p.getZ(i))+.065*(r()-.5))
  base.computeVertexNormals()
  b.put(base,0x191b24,-.34,0,0)
  const chip=brokenCoal()
  const axis=new THREE.Vector3(),q=new THREE.Quaternion()
  for(let i=0;i<18;i++)for(let j=0;j<10;j++){
    const x=(i-8.5)*.157+.099*(r()-.5),z=(j-4.5)*.17+.106*(r()-.5)
    const size=.064+r()*.095
    q.setFromAxisAngle(axis.set(r(),r(),r()).normalize(),r()*pi*2)
    b.put(chip,i%3===j%3?0x30313a:r()>.5?0x171a21:0x252833,x-.34,surface(x,z)+.027*r(),z,size*1.19,size*.86,size,q)
  }
}
function brokenCoal(){
  const chip=new THREE.IcosahedronGeometry(1,0),{position,normal:n}=chip.attributes
  const axis=new THREE.Vector3()
  for(let i=0;i<n.count;i++){
    axis.fromBufferAttribute(n,i).lerp(v.fromBufferAttribute(position,i),.52).normalize()
    n.setXYZ(i,axis.x,axis.y,axis.z)
  }
  return chip
}
function tender(b){
  underframe(b,4.19)
  b.bevel(blue,0,1.853,0,4.03,1.502,2.156,.063)
  for(const s of sides)for(let j=-7;j<=7;j++)for(const y of [1.15,2.54])b.drum(lead,j*.254,y,1.082*s,.032,.035,Z,10,.84)
  b.bevel(black,-.289,2.64,0,3.317,.158,2.191,.037)
  b.area=zone.BUNKER
  for(const s of sides){
    for(const y of [1.233,2.473])b.box(gold,0,y,1.086*s,3.782,.037,.023)
    for(const x of [-1.871,1.871])b.box(gold,x,1.851,1.086*s,.038,1.249,.023)
    // Flared sheet-iron sides, folded lip, riveted foot and end ladders.
    b.bevel(blue,-.341,2.808,1.005*s,3.142,.383,.091,.016,.31*s,X)
    b.bevel(wine,-.341,2.989,1.068*s,3.227,.089,.144,.026)
    b.bevel(gun,-.336,2.681,1.065*s,3.202,.077,.079,.011)
    for(let j=0;j<6;j++){
      const x=j*.594-1.825
      b.bevel(iron,x,2.814,1.066*s,.081,.316,.044,.009,.31*s,X)
      for(const t of sides)b.drum(lead,x,2.817+.101*t,(1.092+.033*t)*s,.023,.025,Z,8)
    }
    for(const x of [-1.953,1.953]){
      b.bevel(iron,x,1.858,1.067*s,.076,1.433,.081,.014)
      for(let j=0;j<6;j++)b.drum(lead,x,1.228+.242*j,1.116*s,.022,.027,Z,8)
    }
    b.pipe(lead,[[-2.008,1.27,s*.741],[-2.122,1.325,s*.741],[-2.133,1.612,s*.741],[-2.133,2.398,s*.741],[-2.083,2.657,s*.741],[-1.903,2.712,s*.741]],.033)
    for(let j=0;j<3;j++)b.rod(gun,-2.1,1.304+.393*j,.414*s,-2.1,1.304+.393*j,.758*s,.027,8)
  }
  for(const x of [-1.888,1.211])b.bevel(iron,x,2.813,0,.077,.386,2.111,.016)
  b.drum(gun,1.626,2.673,0,.303,.15,Y,28)
  b.band(lead,1.626,2.752,0,Y,.319,.068,.032,32)
  b.drum(iron,1.626,2.777,0,.282,.073,Y,28)
  b.pipe(brass,[[1.626,2.793,-.13],[1.626,2.89,-.121],[1.626,2.911,0],[1.626,2.89,.121],[1.626,2.793,.13]],.021)
  b.area=zone.SERVICE
  for(const s of sides){
    // Injector feed and the shut-off at the front corner of the water tank.
    b.bevel(0x323741,1.629,2.609,.695*s,.741,.049,.691,.013)
    for(let k=-3;k<=3;k++)b.box(0x424651,1.631+.097*k,2.637,.695*s,.034,.018,.62)
    const z=1.126*s
    b.pipe(copper,[[.446,.924,s*.915],[.528,.952,z],[.64,1.026,z],[1.764,1.026,z],[1.924,1.055,z],[1.977,1.139,s*1.023],[1.982,1.143,s*.893]],.044)
    for(const x of [.701,1.237,1.719])b.band(gun,x,1.026,z,X,.066,.072,.029,14)
    b.drum(brass,2.013,1.143,s*.894,.093,.164,X,14)
    b.rod(brass,1.802,1.026,z,1.802,1.254,z,.034)
    b.drum(gun,1.802,1.251,z,.06,.13,Z,12)
    b.put(new THREE.TorusGeometry(.113,.019,7,24),ruby,1.802,1.252,s*1.211)
    for(const a of [-.86,.86])b.box(red,1.802,1.252,s*1.211,.223,.027,.021,a)
    b.drum(brass,1.802,1.252,1.222*s,.036,.042,Z,8)
    b.pipe(lead,[[1.973,1.459,z],[2.082,1.611,z],[2.084,2.591,z],[2.064,2.71,z],[1.94,2.76,z],[1.755,2.729,s*.966],[1.737,2.598,s*.925]],.029)
    for(const h of [1.469,2.526])b.rod(iron,1.961,h,s*1.045,2.076,h,z,.027)
  }
  b.area=zone.BUNKER
  bunkerLoad(b)
}

function wagon(b,alt,third=false){
  underframe(b,5.81)
  b.area=zone.GONDOLA
  b.box(0x894820,0,1.155,0,5.761,.135,2.204)
  const wood=third?[0x195b51,0x28735c,0x39836a]:alt?[0x9c4124,0xb9552e,0xc56236]:[0xb6632c,0xce7b39,0xdf9049]
  for(const s of sides){
    for(let i=0;i<4;i++){
      b.bevel(wood[(i+1)%3],0,1.323+i*.253,1.047*s,5.734,.242,.122,.014)
      b.box(wood[i%3],2.809*s,1.323+i*.253,0,.121,.242,1.987)
    }
    for(let i=-3;i<=3;i++){
      const x=i*.922
      b.bevel(iron,x,1.64,1.129*s,.158,1.168,.068,.011)
      for(const d of sides)b.box(third?gold:gun,x+.067*d,1.673,1.17*s,.023,1.107,.04)
      b.bevel(gun,x,1.141,1.151*s,.227,.221,.081,.016)
      for(const h of [1.133,1.322,1.573,1.829,2.079]){
        b.drum(h<1.2?lead:steel,x,h,(h<1.2?1.203:1.177)*s,.035,.034,Z,8,.85)
      }
    }
    b.bevel(black,0,2.226,1.064*s,5.811,.102,.206,.018)
    b.box(iron,2.808*s,2.226,0,.167,.102,2.064)
    for(const e of sides){
      b.box(iron,2.876*s,1.676,e*.73,.077,1.15,.095)
      b.bevel(gun,.644*e,.732,s*.869,.077,.42,.096,.012)
      b.rod(iron,.644*e,.534,s*.869,1.306*e,.954,s*.869,.035)
      b.bevel(iron,e*2.795,2.184,s*1.113,.208,.173,.137,.016)
      b.drum(lead,e*2.795,2.169,1.193*s,.04,.039,Z,8)
    }
    b.rod(iron,-.678,.545,s*.869,.678,.545,s*.869,.031)
    b.drum(lead,0,.545,s*.869,.059,.277,X,8)
    // Handholds turn inwards to the corner posts at each end of the car.
    for(const y of [.753,1.273,1.692]){
      const x=-2.475*s
      b.rod(gun,x-.201,y,1.248*s,x+.201,y,1.248*s,.026)
      for(const t of sides)b.rod(gun,x+.191*t,y,1.247*s,x+.191*t,Math.max(y,1.013),1.095*s,.023)
    }
  }
  b.drum(gun,-2.933,1.736,.733,.033,1.723,Y,12)
  for(const y of [1.18,2.162])b.bevel(gun,-2.908,y,.733,.188,.072,.186,.016)
  b.drum(lead,-2.933,2.605,.733,.05,.093,Y,10)
  b.drum(brass,-2.933,2.66,.733,.036,.033,Y,6)
  b.put(new THREE.TorusGeometry(.178,.023,7,26),wine,-2.933,2.61,.733,1,1,1,rotate(Z))
  for(const a of [-.73,.73])b.box(iron,-2.933,2.61,.733,.341,.027,.026,a,Y)
}

// Rolled metal sheathing. Cross sections follow the entire camber of the roof,
// including the narrow standing seams and the short return below the eaves.
function coachRoof(b,x,crown,len,half,rise,seams,wallLength,wallHalf,engine=false){
  const radius=(half*half+rise*rise)/(2*rise),angle=Math.asin(half/radius)
  // Close the curved end wall beneath the sheet while leaving the overhang open.
  const cap=new THREE.BoxGeometry(wallLength,1,wallHalf*2,1,1,22),p=cap.attributes.position
  for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)>0?Math.sqrt((radius-.096)**2-p.getZ(i)**2)-radius:-.31)
  cap.computeVertexNormals()
  b.area=engine?zone.CAB:zone.CABIN
  b.put(cap,wine,x,crown,0)
  b.area=engine?zone.CANOPY:zone.ROOF
  function sheet(c,dx,w,t,h,n){
    const e=Math.min(.014,w*.24,t*.33),r=radius+h,a=w/2
    const profile=[[-a,r-t],[-a,r-e],[e-a,r],[a-e,r],[a,r-e],[a,r-t],[-a,r-t]]
    const arc=new THREE.LatheGeometry(profile.map(([u,v])=>new THREE.Vector2(v,u)),n,-pi/2-angle,2*angle)
    b.put(arc,c,x+dx,crown-radius,0,1,1,1,rotate(X))
  }
  sheet(iron,0,len,.135,0,32)
  for(const d of sides){
    b.rod(black,x-len/2,crown-rise-.021,d*half,x+len/2,crown-rise-.021,d*half,.041,12)
    sheet(black,d*(len/2-.021),.055,.157,.012,32)
  }
  for(const dx of seams)sheet(gun,dx,.044,.032,.026,24)
}
function upperWorks(b){
  coachRoof(b,0,3.621,5.08,1.324,.169,[-2.052,-1.55,.58,1.311,2.043],4.229,1.096)
  coachRoof(b,-.51,4.613,2.086,1.168,.13,[-.536,.52],1.769,.971)
  // A narrow running board leaves room for the chimney and its stays.
  for(const [x,l] of [[-2.038,.998],[1.469,2.041]]){
    for(const s of sides){
      b.box(iron,x+s*l*.31,3.656,0,.074,.073,.566)
      b.bevel(0x704636,x,3.711,s*.123,l,.061,.228,.008)
      for(const d of sides)b.drum(gun,x+d*l*.31,3.744,s*.128,.026,.012,Y,8)
    }
  }
  const x=1.584,z=.541
  b.lathe(black,x,0,z,Y,28,[[3.456,.276],[3.593,.285],[3.637,.248],[3.692,.162],[3.738,.145],[3.771,.133]])
  b.drum(gun,x,4.035,z,.117,.691,Y,26)
  for(const h of [3.751,4.269])b.band(iron,x,h,z,Y,.149,.065,.045,24)
  b.drum(soot,x,4.388,z,.151,.153,Y,24)
  b.lathe(lead,x,0,z,Y,28,[[4.45,.117],[4.456,.212],[4.481,.214],[4.557,.068],[4.566,0]])
  for(const d of sides){
    b.rod(iron,x,4.266,z,x+.436*d,3.585,z+.192,.016,8)
    b.drum(copper,x+d*.18,3.627,z,.024,.041,Y,8)
  }
}

function marker(b,s){
  const x=-2.323,y=2.744,z=1.059*s
  b.bevel(iron,-2.198,2.605,z,.166,.417,.132,.019)
  b.bevel(gun,x,2.482,z,.363,.086,.29,.014)
  b.drum(black,x,y,z,.153,.423,Y,22)
  for(const h of [2.551,2.924])b.band(lead,x,h,z,Y,.184,.066,.048,20)
  b.lathe(iron,x,0,z,Y,24,[[2.94,.187],[2.967,.199],[3.036,.109],[3.116,.1],[3.119,0]])
  b.drum(brass,x,3.109,z,.111,.049,Y,16,.89)
  b.put(new THREE.TorusGeometry(.064,.013,6,16),gun,x,3.177,z)
  for(const dir of [new THREE.Vector3(-1,0,0),new THREE.Vector3(0,0,s)]){
    b.drum(iron,x+dir.x*.115,y,z+dir.z*.115,.142,.117,dir,20)
    b.band(brass,x+dir.x*.179,y,z+dir.z*.179,dir,.139,.042,.036,24)
    b.lathe(tailGlass,x,y,z,dir,24,[[.159,.113],[.195,.115],[.214,.098],[.224,.066],[.229,0]])
  }
}

function porch(b,end){
  b.area=zone.PORCH
  const x=end*2.823
  for(let i=0;i<5;i++)b.box(i%2?0x825236:0x74442e,(2.223+.145*i)*end,1.235,0,.135,.066,2.248)
  b.bevel(iron,2.854*end,1.166,0,.113,.163,2.373,.015)
  b.bevel(lead,2.89*end,1.244,0,.054,.029,2.329,.009)
  for(const s of sides){
    b.bevel(iron,end*2.269,.82,s*1.146,.088,.802,.11,.013)
    for(const k of [0,1]){
      const z=s*(1.243-.137*k),h=.581+.327*k
      b.bevel(gun,end*2.57,h,z,.749,.074,.306,.019)
      b.rod(lead,end*2.214,h+.021,z+s*.142,end*2.935,h+.021,z+s*.142,.021,8)
      for(const d of sides)b.beam(iron,end*2.595+d*.293,h-.014,z,end*2.584+d*.293,1.169,s*.999,.05,.061)
    }
    b.pipe(brass,[[end*2.19,1.299,s*1.128],[end*2.244,1.414,s*1.181],[end*2.251,2.23,s*1.184],[end*2.229,2.328,s*1.168],[end*2.159,2.349,s*1.141]],.026)
    b.drum(iron,x,1.348,1.025*s,.069,.264,Y,12)
    for(const z of [.243,.746,1.079])b.drum(lead,2.923*end,1.166,z*s,.031,.038,X,8)
  }
  b.pipe(gun,[[x,1.281,-1.025],[x,2.009,-1.025],[x,2.143,-1.011],[x,2.163,-.866],[x,2.163,.866],[x,2.143,1.011],[x,2.009,1.025],[x,1.281,1.025]],.033)
  b.rod(iron,x,1.664,-1.014,x,1.664,1.014,.022)
  for(const s of sides)b.rod(iron,x,1.252,.294*s,x,2.164,.294*s,.023)
  // Brake staff, cast wheel and pinned clevis.
  const stem=end*2.701,z=.597
  b.drum(lead,stem,1.882,z,.036,1.336,Y,12)
  b.bevel(gun,stem,1.356,z,.207,.193,.189,.022)
  b.drum(brass,stem,2.528,z,.065,.099,Y,12)
  b.put(new THREE.TorusGeometry(.202,.023,7,28),wine,stem,2.51,z,1,1,1,rotate(Z))
  for(let i=0;i<3;i++)b.box(gun,stem,2.512,z,.386,.029,.027,i*pi/3,Y)
  b.drum(steel,stem,2.581,z,.036,.028,Y,6)
  if(end>0)return
  // Ladder hooks return into the roof. The outer grips are rubbed to a shine.
  for(const d of sides){
    const a=-.653+d*.218
    b.rod(gun,-2.913,1.228,a,-2.913,3.459,a,.027)
    b.pipe(lead,[[-2.913,3.408,a],[-2.913,3.693,a],[-2.856,3.812,a],[-2.696,3.849,a],[-2.494,3.813,a],[-2.36,3.642,a]],.027)
    b.rod(iron,-2.913,3.318,a,-2.18,3.318,a,.021)
  }
  for(let j=0;j<7;j++)b.rod(lead,-2.913,1.43+.316*j,-.881,-2.913,1.43+.316*j,-.425,.021,9)
  freeCoupler(b)
}

function freeCoupler(b){
  b.area=zone.JOINT
  b.bevel(iron,-3.081,.825,0,.362,.229,.362,.039)
  b.bevel(gun,-3.336,.818,-.09,.224,.231,.226,.047)
  b.drum(lead,-3.301,.838,-.084,.052,.27,Y,12)
  b.pipe(black,[[-2.874,.847,.357],[-3.044,.824,.361],[-3.189,.616,.406],[-3.198,.404,.501],[-3.112,.358,.625]],.041)
  b.band(copper,-3.109,.358,.624,Z,.057,.091,.023,14)
}

function linkModels(cars){
  // The two pin centres are at ±.5. The ribs and pivot ends extend into
  // the matching cast steel sockets on the underside of each vehicle.
  const bar=new Parts(zone.JOINT),pair=new Parts(zone.JOINT),last=new Parts(zone.JOINT)
  bar.bevel(iron,0,.807,0,1,.15,.242,.024)
  bar.bevel(lead,0,.807,0,.729,.033,.268,.012)
  for(const s of sides){
    bar.drum(gun,s*.5,.81,0,.139,.185,Y,20)
    bar.drum(steel,s*.5,.799,0,.072,.269,Y,16)
    bar.drum(brass,s*.5,.675,0,.086,.045,Y,8)
    pair.bevel(gun,s*.324,.808,0,.416,.153,.209,.019)
    pair.bevel(iron,s*.106,.817,-.067*s,.268,.225,.212,.039)
    pair.drum(lead,s*.061,.813,-.133*s,.094,.209,Y,16)
    pair.drum(steel,s*.061,.81,-.133*s,.043,.254,Y,12)
    pair.bevel(steel,-.018*s,.812,s*.055,.09,.126,.103,.017)
  }
  freeCoupler(last)
  const group=new THREE.Group()
  return makeDrawgear(cars,bar.mesh(group),pair.mesh(group),last.mesh(group),paint)
}

function caboose(b){
  const trim=0xf4cd84,umber=0x682820
  underframe(b,5.81)
  b.area=zone.CABIN
  b.bevel(wine,0,1.167,0,5.81,.136,2.305,.013)
  b.bevel(umber,0,2.292,0,4.245,2.157,2.206,.027)
  b.bevel(red,-.51,3.914,0,1.783,.914,1.958,.023)
  for(const s of sides){
    // Recessed glazing, sill, meeting rail and a thin rolled rain strip.
    for(let i=0;i<19;i++)b.bevel(red,(i-9)*.214,2.357,1.113*s,.207,1.923,.058,.008)
    b.bevel(trim,0,1.361,1.136*s,4.295,.107,.087,.011)
    b.bevel(trim,0,3.317,1.136*s,4.327,.088,.083,.013)
    b.box(wine,0,3.237,1.14*s,4.271,.082,.056)
    for(const d of sides){
      const x=1.391*d
      b.bevel(trim,2.041*d,2.361,1.135*s,.112,1.999,.089,.014)
      b.bevel(wine,x,2.557,1.155*s,.827,1.087,.082,.016)
      b.bevel(trim,x,2.566,1.201*s,.748,1.014,.071,.013)
      b.box(umber,x,2.58,1.237*s,.637,.917,.031)
      b.box(coachPane,x,2.58,1.258*s,.565,.847,.018)
      b.bevel(cream,x,2.118,1.23*s,.814,.058,.141,.011)
      b.bevel(gun,x,3.108,1.21*s,.844,.058,.201,.018)
      b.box(trim,x,2.582,1.278*s,.621,.043,.027)
      b.box(umber,x,2.578,1.279*s,.025,.841,.026)
      const u=-.51+d*.389
      b.bevel(trim,u,3.982,.988*s,.697,.68,.07,.013)
      b.box(umber,u,3.987,1.03*s,.618,.593,.046)
      b.box(coachPane,u,3.987,1.06*s,.568,.55,.029)
      b.box(wine,u,3.989,1.084*s,.029,.571,.021)
      b.bevel(gun,u,3.652,1.029*s,.711,.058,.177,.008)
    }
    // Circular enamel number board and raised brass rim.
    b.drum(wine,0,2.323,1.164*s,.59,.086,Z,40)
    b.band(brass,0,2.323,1.217*s,Z,.559,.047,.045,44)
    b.drum(umber,0,2.323,1.214*s,.518,.032,Z,40)
    for(const h of [1.557,3.109]){
      b.box(gold,0,h,1.152*s,1.67,.022,.021)
      b.box(gold,0,h,1.159*s,.108,.108,.022,pi/4)
    }
    for(const d of sides){
      b.box(red,2.128*s,2.318,d*.816,.05,2.019,.594)
      b.box(trim,2.155*s,2.35,d*1.077,.062,1.996,.091)
      b.box(cream,2.17*s,2.276,d*.441,.071,2.044,.068)
      const x=-.51+s*.907,z=d*.41
      b.bevel(trim,x,3.971,z,.052,.668,.731,.014)
      b.box(umber,x+.033*s,3.972,z,.036,.584,.661)
      b.box(coachPane,x+.06*s,3.972,z,.022,.534,.597)
      b.box(wine,x+.081*s,3.972,z,.026,.562,.031)
    }
    b.bevel(wine,2.143*s,2.27,0,.103,2.001,.802,.013)
    b.bevel(trim,2.202*s,2.688,0,.045,.874,.66,.014)
    b.box(coachPane,2.23*s,2.69,0,.021,.761,.555)
    b.box(umber,2.254*s,2.69,0,.034,.035,.585)
    b.box(umber,2.253*s,2.69,0,.034,.771,.029)
    b.bevel(umber,2.198*s,1.757,0,.05,.653,.647,.014)
    b.bevel(red,2.233*s,1.764,0,.049,.555,.549,.012)
    b.drum(brass,2.259*s,2.091,.302,.054,.099,X,12)
    for(const y of [1.499,2.166,3.072])b.bevel(iron,2.226*s,y,-.351,.058,.065,.221,.01)
    marker(b,s)
  }
  upperWorks(b)
  for(const d of sides)porch(b,d)
}

// Cloth is cut wide at the belly and gathered at the neck. Keep the drawstring
// and the folded lip offset from the centre of the load.
function grainSacks(b){
  const r=seed(3762),segments=20
  const outline=[[0,0],[.202,0],[.278,.04],[.302,.14],[.311,.49],[.305,.61],[.317,.67],
    [.311,.792],[.282,.851],[.225,.892],[.128,.921],[.077,.943],[.079,.958],
    [.14,.989],[.135,1],[.105,.997],[.061,.976],[0,.967]]
  for(const s of sides)for(const j of [-1,0,1]){
    const g=new THREE.LatheGeometry(outline.map(([radius,t])=>new THREE.Vector2(radius,t)),segments)
    const pos=g.attributes.position,k=outline.length,phase=2*pi*r()
    const dx=.232*(r()-.5),dz=.226*(r()-.5),h=1.58+.157*r()-.119*Math.abs(j)
    for(let i=0;i<pos.count;i++){
      const t=pos.getY(i),a=Math.floor(i/k)*2*pi/segments
      const pull=THREE.MathUtils.smoothstep(t,.77,.961),lip=Math.max(0,(t-.96)*25)
      const wrinkle=Math.sin(7*a+phase+3*t)+.63*Math.cos(4*a-2*t+phase)
      const hem=Math.cos(3*a+phase)+.26*wrinkle
      const radius=outline[i%k][0]*(1+(.02+.076*pull+.059*lip)*wrinkle)
      const height=t*h+.014*Math.sin(a*2+phase)*Math.sin(t*pi)+.026*lip*hem
      pos.setXYZ(i,radius*Math.sin(a)+dx*pull,height,radius*.952*Math.cos(a)+dz*pull)
    }
    g.computeVertexNormals()
    // Rejoin the normals at the cloth seam and cap the tucked mouth.
    const n=g.attributes.normal
    for(let i=0;i<k;i++){
      const end=i+segments*k
      v.fromBufferAttribute(n,i).add(normal.fromBufferAttribute(n,end)).normalize()
      for(const p of [i,end])n.setXYZ(p,v.x,v.y,v.z)
    }
    for(let i=0;i<=segments;i++){
      n.setXYZ(i*k,0,-1,0);n.setXYZ((i+1)*k-1,0,1,0)
    }
    const x=s*.329,z=j*.631
    b.put(g,r()>.48?0xe4bb73:0xf2d19a,x,1.23,z)
    b.drum(0x703b22,x+dx,1.23+h*.95,z+dz,.089,.05,Y,14)
    b.drum(0xb4773a,x+dx,1.23+h*.95,z+dz,.092,.014,Y,14)
  }
}

function coalLoad(b){
  const r=seed(8299),chip=brokenCoal(),axis=new THREE.Vector3(),q=new THREE.Quaternion()
  // A bed of coal fines fills the spaces between split, partly rounded pieces.
  const bed=new THREE.BoxGeometry(1.333,1,1.91,9,1,12),p=bed.attributes.position
  const top=(x,z)=>2.271+.388*(1-(z/.953)**2)+.062*Math.sin(x*9.38+z*2)
  for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)>0?top(p.getX(i),p.getZ(i)):1.23)
  bed.computeVertexNormals()
  b.put(bed,0x15151d,0,0,0)
  for(let i=0;i<9;i++)for(let j=0;j<12;j++){
    const x=(i-4)*.143+.062*(r()-.5),z=(j-5.5)*.148+.097*(r()-.5)
    const lump=Math.min(.073+.134*r(),.665-Math.abs(x),.95-Math.abs(z))
    q.setFromAxisAngle(axis.set(r(),r(),r()).normalize(),r()*pi*2)
    b.put(chip,[0x1d2029,0x373742,0x292a31,0x1c1b21][Math.floor(r()*4)],x,top(x,z)+.018*r(),z,lump,lump*(.57+.42*r()),lump*.83,q)
  }
}

// A continuous strap wraps the lid and both sides. The folded margins
// produce the two narrow highlights that run down each iron or brass strip.
function strap(){
  const profile=[[-.43,-1.16],[-.43,-.198],[-.445,-.121],[-.447,-.041],[-.442,-.002],
    [-.426,.021],[-.403,.029],[.403,.029],[.426,.021],[.442,-.002],[.447,-.041],
    [.445,-.121],[.43,-.198],[.43,-1.16]]
  const g=new THREE.PlaneGeometry(1,1,3,profile.length-1),p=g.attributes.position
  for(let i=0;i<p.count;i++){
    const [z,y]=profile[Math.floor(i/4)],x=[-.053,-.042,.042,.053][i%4]
    const e=Math.abs(x)>.048?.012:0
    p.setXYZ(i,x,y-e,z-e*Math.sign(z))
  }
  g.computeVertexNormals()
  return g
}

function trunks(b,mail){
  const wrap=strap(),trim=mail?brass:iron
  for(const s of sides){
    const z=.474*s,h=s>0?2.798:2.653,face=z+s*.422
    b.bevel(mail?0x285679:0x99552d,0,(1.23+h-.154)*.5,z,1.238,h-1.384,.838,.032)
    b.box(black,0,h-.158,z,1.235,.04,.844)
    b.bevel(mail?0x39779b:0x754532,0,h-.09,z,1.267,.154,.871,.028)
    if(mail){
      b.bevel(0xf8d493,0,h-.003,z,.617,.024,.412,.009)
      for(const d of sides)b.beam(wine,.307*d,h+.016,z-.186*s,0,h+.016,z+.063*s,.029,.039)
      b.drum(0xaf361d,0,h+.033,z+.064*s,.047,.016,Y,12)
    }else{
      for(let j=-2;j<=2;j++)b.box(j%2?0xc17c40:0xd49654,0,h-.013,z+j*.164,1.224,.044,.156)
      // Faded tool mark on the lid, visible through the hand rail at a distance.
      const stain=0x563422
      b.beam(stain,-.205,h+.012,z-.171,.205,h+.012,z+.171,.012,.058)
      for(const d of sides){
        const jaw=new THREE.TorusGeometry(.072,.025,5,16,pi*1.5)
        jaw.rotateX(pi/2).rotateY(-.693-(d>0?pi/4:1.25*pi))
        b.put(jaw,stain,.217*d,h+.013,z+.181*d,1,.27,1)
      }
      for(let i=0;i<3;i++)b.box(0x62331b,0,h-.34-.227*i,z,1.24,.015,.841)
    }
    for(const d of sides){
      const x=.477*d
      b.put(wrap,trim,x,h,z)
      for(const u of sides)b.drum(mail?copper:steel,x,h+.037,z+.338*u,.026,.018,Y,8,.73)
      for(const t of [.071,.262])b.drum(mail?copper:steel,x,h-t,z+s*(t<.1?.45:.435),.027,.026,Z,8)
      b.bevel(trim,.569*d,h-.176,z,.082,.091,.876,.011)
      b.box(black,x,h-.148,z+s*.441,.122,.031,.03)
      b.rod(gun,x-.06,h-.131,z-.439*s,x+.06,h-.131,z-.439*s,.032,10)
    }
    // Brass hasp, pin, keyhole and two mounting studs on the accessible face.
    b.bevel(trim,0,h-.171,face,.182,.237,.041,.016)
    b.rod(lead,-.081,h-.104,face+.02*s,.081,h-.104,face+.02*s,.029,10)
    b.bevel(brass,0,h-.207,face+.034*s,.114,.119,.031,.012)
    b.drum(black,0,h-.205,face+.051*s,.018,.017,Z,8)
    for(const x of [-.211,.211])b.drum(lead,x,h-.076,face+.01*s,.022,.026,Z,8)
  }
}

// Each slot keeps its tint and wear map when moving between the hoist and the car.
export const lotTones=Array.from({length:12},(_,i)=>{
  const t=(i*7%12)/11
  return new THREE.Color(.872+.214*t,.902+.188*t,.91+.19*t)
})
const models=new Map()
export function freightModel(kind){
  if(!models.has(kind)){
    const b=new Parts(goodsFinish[kind])
    if(kind==='grain')grainSacks(b)
    else if(kind==='coal')coalLoad(b)
    else trunks(b,kind==='mail')
    models.set(kind,b.mesh(new THREE.Group(),0,0,0,cargoFinish))
  }
  return models.get(kind)
}
function wheels(big,leading=false){
  const b=new Parts(big?zone.DRIVER:leading?zone.PILOT_WHEEL:zone.TRUCK)
  if(big||leading)b.rings=[]
  b.drum(iron,0,0,0,.105,1.369,Z)
  for(const s of sides){
    const axis=s>0?Z:new THREE.Vector3(0,0,-1)
    if(big||leading){
      const r=big?.756:.427,n=big?64:44
      b.lathe(rim,0,0,0,axis,n,tyre(r))
      b.band(gun,0,0,s*.715,Z,r-.047,.006,.008,n)
      const count=big?14:10
      for(let i=0;i<count;i++){
        const a=2*pi*i/count,h=big?0:.024
        b.put(castSpoke,big?ruby:red,h*Math.cos(a),h*Math.sin(a),s*.667,big?1:.5,big?1:.64,big?1:.71,
          new THREE.Quaternion().setFromAxisAngle(Z,a))
      }
    }
    if(big){
      b.lathe(red,0,0,0,axis,56,[[.604,.59],[.596,.618],[.596,.688],[.709,.688],[.719,.681],[.725,.66],[.725,.617],[.716,.599],[.694,.587],[.639,.586],[.604,.59]])
      b.band(ruby,0,0,.725*s,Z,.662,.013,.018,56)
      const phase=s*pi/4,angle=pi+phase
      b.put(balance,wine,0,0,.678*s,1,1,1,new THREE.Quaternion().setFromAxisAngle(Z,angle))
      for(const t of [-.72,-.36,0,.36,.72]){
        const x=plugRadius(t)*Math.cos(angle+t),y=plugRadius(t)*Math.sin(angle+t)
        b.drum(iron,x,y,.766*s,.033,.012,Z,16)
        b.drum(steel,x,y,.774*s,.022,.011,Z,14)
      }
      // Bell-shaped hub neck, recessed axle end and a pressed crankpin boss.
      b.lathe(red,0,0,0,axis,36,[[.563,.092],[.566,.166],[.582,.192],[.61,.201],[.7,.206],[.747,.196],[.765,.18],[.773,.148],[.773,.087]])
      b.band(ruby,0,0,.765*s,Z,.174,.021,.024,32)
      b.drum(iron,0,0,.776*s,.119,.039,Z,32)
      b.band(steel,0,0,.795*s,Z,.115,.015,.023,32)
      b.drum(brass,0,0,.801*s,.081,.022,Z,28)
      b.drum(gun,0,0,.814*s,.047,.016,Z,6)
      b.bevel(red,.144,.144*s,.724*s,.418,.203,.118,.05,phase)
      const u=.348/Math.SQRT2
      b.lathe(red,u,u*s,0,axis,24,[[.66,.046],[.673,.109],[.69,.129],[.76,.134],[.783,.129],[.794,.107],[.794,.067]])
      b.drum(gun,u,u*s,.8*s,.091,.038,Z,24)
      b.band(brass,u,u*s,.802*s,Z,.098,.014,.018,24)
    }else if(leading){
      b.ring(wine,.672*s,.369,.317,.094,.011,40)
      b.drum(red,0,0,.676*s,.133,.13,Z,24)
      b.band(ruby,0,0,.725*s,Z,.14,.031,.023,24)
    }else{
      b.drum(gun,0,0,.539*s,.459,.034,Z,32)
      b.drum(iron,0,0,.616*s,.399,.148,Z,32)
      b.band(steel,0,0,.628*s,Z,.427,.156,.062,32)
      b.drum(black,0,0,.689*s,.361,.034,Z,32)
      b.drum(gun,0,0,.721*s,.124,.091,Z,18)
      for(let i=0;i<4;i++)b.box(smoke,0,0,.716*s,.676,.043,.041,i*pi/4)
    }
  }
  return b
}

// A pair of arch bars bears on the journals. Twin helical springs support
// the centre bolster and leave a sightline through the frame to the wheels.
function truckModel(){
  const b=new Parts(zone.BOGIE)
  const curve=new THREE.CatmullRomCurve3(Array.from({length:33},(_,i)=>{
    const a=i*pi/4
    return new THREE.Vector3(.064*Math.cos(a),.298+i*.008,.064*Math.sin(a))
  }))
  const spring=new THREE.TubeGeometry(curve,36,.017,6)
  b.bevel(iron,0,.615,0,.358,.142,1.958,.022)
  b.drum(gun,0,.737,0,.219,.157,Y,16)
  for(const s of sides){
    const z=.9*s
    b.bevel(gun,0,.744,z,.479,.082,.161,.014)
    b.bevel(iron,0,.235,z,.511,.095,.181,.013)
    for(const d of sides){
      const x=d*.456
      b.put(spring,lead,.087*d,0,z)
      b.bevel(iron,d*.234,.48,z,.063,.504,.145,.009)
      b.beam(gun,d*.205,.739,z,d*.369,.62,z,.073,.149)
      b.beam(iron,d*.217,.245,z,d*.374,.298,z,.068,.14)
      for(const h of [.3,.62]){
        b.bevel(gun,d*.488,h,z,.369,.068,.153,.012)
        b.drum(steel,d*.619,h,.981*s,.027,.037,Z,6)
      }
      b.bevel(iron,x,.448,z,.277,.298,.191,.035)
      b.bevel(black,x,.436,1.01*s,.243,.229,.061,.027)
      b.drum(lead,x,.426,1.052*s,.103,.039,Z,18)
      b.drum(copper,x,.426,1.076*s,.055,.031,Z,8)
      b.drum(gun,x,.556,1.026*s,.037,.268,X,10)
      b.bevel(steel,x,.343,1.078*s,.073,.036,.05,.007)
    }
    for(const h of [.245,.607])b.box(smoke,0,h,.981*s,.391,.063,.031)
  }
  return b
}

const spindle=.456, wheelRadius=.427
const railA=new THREE.Vector3(),railB=new THREE.Vector3()
const railPoint=(s,v)=>route.getPointAt(THREE.MathUtils.euclideanModulo(s,length)/length,v)
const axleMatrix=new THREE.Matrix4(),spin=new THREE.Matrix4()
function mountTrucks(car,model,small,offset){
  const batch=(part,count)=>{
    const mesh=new THREE.InstancedMesh(part.geometry(),rollingStock,count)
    mesh.castShadow=mesh.receiveShadow=true
    mesh.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,.46,0),offset+1.5)
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    car.add(mesh)
    return mesh
  }
  const chassis=batch(model,2),axles=batch(small,4)
  // The car body and wheels cast the undercarriage silhouette. The fine
  // coils and bearing caps inside it only need to receive that shadow.
  chassis.castShadow=false
  const poses=sides.map(sign=>new THREE.Matrix4().makeTranslation(sign*offset,0,0))
  let last,travel,dirty=true
  function align(s,p){
    if(last===s)return
    last=s;dirty=true
    for(let i=0;i<2;i++){
      const pivot=s+sides[i]*offset
      railPoint(pivot-spindle,railA);railPoint(pivot+spindle,railB)
      const dx=(railB.x+railA.x)*.5-p.x,dz=(railB.z+railA.z)*.5-p.z
      const yaw=Math.atan2(railA.z-railB.z,railB.x-railA.x)-p.yaw
      poses[i].makeRotationY(yaw).setPosition(dx*p.dx+dz*p.dz,0,dz*p.dx-dx*p.dz)
    }
  }
  function roll(miles){
    if(!dirty&&travel===miles)return
    travel=miles
    for(let i=0;i<2;i++){
      if(dirty)chassis.setMatrixAt(i,poses[i])
      for(let j=0;j<2;j++){
        spin.makeRotationZ(-miles/wheelRadius+.43*(i*2+j)).setPosition(sides[j]*spindle,wheelRadius,0)
        axles.setMatrixAt(2*i+j,axleMatrix.multiplyMatrices(poses[i],spin))
      }
    }
    if(dirty)chassis.instanceMatrix.needsUpdate=true
    dirty=false;axles.instanceMatrix.needsUpdate=true
  }
  return {align,roll}
}

export function makeTrain(){
  const cars=['No. 5','Coal tender','Gondola A','Gondola B','Gondola C','Caboose'].map(name=>{
    const car=new THREE.Group()
    car.name=name
    return car
  })
  const glass=new Parts(),engine=cars[0], axles=[], rods=[], loads=new Map()
  const small=wheels(false),big=wheels(true),leading=wheels(false,true),model=truckModel(),trucks=[]
  const drivers=wheelIndex(big.geometry(),big.rings),pilots=wheelIndex(leading.geometry(),leading.rings)
  let distant=false
  function wheelDetail(radiusPx){
    if(distant?radiusPx<32:radiusPx>24)return
    distant=!distant
    drivers(distant)
    pilots(distant)
    return true
  }
  function place(i,s){
    const p=at(s),car=cars[i]
    car.position.set(p.x,.045,p.z);car.rotation.y=p.yaw
    trucks[i]?.align(s,p)
    return p
  }
  function axle(car,x,driver=false){
    const r=driver ? .756 : .427
    const mesh=(driver?big:leading).mesh(car,x,r)
    axles.push({mesh,r})
  }
  cars.forEach((car,i)=>{
    const b=new Parts(i===0?zone.BODY:i===1?zone.TENDER:zone.FRAME)
    if(i===0){
      locomotive(b,glass)
      for(const s of sides){
        b.area=zone.LEADING
        b.bevel(gun,2.304,.527,.807*s,1.217,.101,.105,.024)
        b.bevel(iron,2.304,.582,.807*s,.596,.09,.138,.022)
        for(const x of [1.831,2.777]){
          b.drum(iron,x,.427,.795*s,.122,.093,Z,24)
          b.band(steel,x,.427,.848*s,Z,.127,.048,.032,24)
          b.drum(gun,x,.427,.864*s,.094,.063,Z,24)
          b.drum(brass,x,.427,.904*s,.059,.04,Z,12)
          b.drum(lead,x,.427,.926*s,.034,.021,Z,6)
          b.bevel(iron,x,.574,.805*s,.112,.096,.136,.012)
          b.drum(copper,x,.627,.823*s,.039,.041,Y,10)
        }
      }
    }
    else{
      if(i===1)tender(b)
      else if(i===5)caboose(b)
      else wagon(b,i===3,i===4)
      trucks[i]=mountTrucks(car,model,small,(i===1?2.095:2.905)-.971)
    }
    b.mesh(car)
  })
  const windows=glass.mesh(engine,0,0,0,cabGlass())
  windows.castShadow=windows.receiveShadow=false
  windows.name='Cab windows'
  lettering(cars[1],'PRAIRIE',0,1.884,1.113,3.22,.89)
  lettering(cars[5],'5',0,2.323,1.237,.795,.896)
  for(const x of [-2.519,-.949,.621])axle(engine,x,true)
  axle(engine,1.831)
  axle(engine,2.777)
  for(const s of sides){
    const b=new Parts(zone.LINK), arm=new Parts(zone.ARM), shoe=new Parts(zone.SLIDE)
    b.bevel(rim,0,0,0,3.21,.117,.099,.021)
    for(const x of [-.785,.785]){
      b.bevel(iron,x,0,s*.05,1.208,.059,.022,.01)
      // A tapered milled web and the narrow shoulders of the bearing straps.
      for(const sign of sides){
        const u=x+sign*.599
        b.bevel(lead,u,0,s*.048,.064,.14,.045,.008)
        b.drum(steel,u,0,s*.075,.024,.023,Z,6)
      }
    }
    for(const x of [-1.57,0,1.57]){
      b.lathe(rim,x,0,0,Z,32,[[-.071,.08],[-.071,.134],[-.066,.143],[-.058,.146],
        [.058,.146],[.066,.143],[.071,.134],[.071,.08]])
      b.drum(gun,x,0,s*.061,.126,.05,Z,28)
      b.band(brass,x,0,s*.087,Z,.112,.029,.046,28)
      b.drum(iron,x,0,s*.108,.068,.044,Z,6)
      b.drum(steel,x,0,s*.134,.04,.022,Z,18)
      if(x){
        for(const sign of sides)b.drum(copper,x,sign*.088,s*.105,.013,.011,Z,12)
        b.bevel(iron,x,0,s*.146,.061,.011,.006,.002,.52*s)
      }
      b.lathe(gun,x,.14,0,Y,16,[[-.012,.051],[.016,.054],[.023,.048],[.03,.042],[.05,.042]])
      b.drum(brass,x,.19,0,.05,.028,Y,16,.87)
      b.drum(steel,x,.212,0,.029,.022,Y,6)
    }
    arm.bevel(rim,1.034,0,0,2.068,.143,.106,.023)
    arm.bevel(wine,1.034,0,s*.053,1.735,.059,.018,.007)
    arm.drum(gun,0,0,0,.141,.144,Z,24)
    arm.drum(brass,0,0,.077*s,.094,.031,Z,20)
    arm.drum(iron,0,0,.107*s,.063,.043,Z,6)
    arm.drum(steel,0,0,.134*s,.035,.022,Z,12)
    arm.bevel(lead,.196,0,.063*s,.071,.169,.042,.012)
    for(const y of [-.055,.055])arm.drum(steel,.209,y,s*.089,.018,.022,Z,8)
    shoe.drum(rim,.518,0,-.067*s,.052,1.036,X,24)
    shoe.bevel(gun,0,0,-.084*s,.32,.221,.148,.018)
    shoe.drum(lead,0,0,0,.136,.144,Z,24)
    shoe.band(steel,0,0,s*.066,Z,.143,.037,.033,24)
    shoe.drum(brass,0,0,.083*s,.104,.036,Z,24)
    shoe.drum(iron,0,0,.109*s,.069,.051,Z,6)
    shoe.drum(steel,0,0,.139*s,.034,.022,Z,14)
    shoe.bevel(gun,-.083,-.16,.075*s,.315,.07,.067,.014,1.103)
    shoe.drum(lead,-.142,-.284,.108*s,.052,.102,Z,18)
    rods.push({s,bar:b.mesh(engine),arm:arm.mesh(engine),piston:shoe.mesh(engine)})
  }
  const valves=motionWork(engine,rods)
  const stack=new THREE.Object3D()
  const express=expressPackage(engine),fittings=signals(engine)
  stack.position.set(1.88,4.255,0)
  const whistle=new THREE.Object3D()
  whistle.position.set(-1,4.315,0)
  engine.add(stack,whistle)
  const lens=new Parts()
  lens.lathe(0xffffff,0,0,0,X,52,[[0,.307],[.01,.29],[.028,.236],[.044,.172],[.054,.094],[.057,0]])
  const lamp=lens.mesh(engine,3.056,3.55,0,lampGlass())
  lamp.castShadow=lamp.receiveShadow=false
  const gear=linkModels(cars)
  let prev=null
  function update(t,mileage,cargo,amount,upgrades=0,crew=0){
    cars[4].visible=!!(upgrades&2)
    cars[5].visible=!!crew
    gear.update()
    express.visible=!!(upgrades&1)
    for(const truck of trucks)truck?.roll(mileage)
    for(const {mesh,r} of axles) mesh.rotation.z=-mileage/r
    for(const {bar,arm,piston,s} of rods){
      const a=-mileage/.756+s*pi/4
      const x=-.949+.348*Math.cos(a), y=.756+.348*Math.sin(a)
      bar.position.set(x,y,.881*s)
      arm.position.set(x,y,1.004*s)
      const rise=.965-y
      arm.rotation.z=Math.asin(rise/2.068)
      piston.position.set(x+Math.sqrt(2.068**2-rise*rise),.965,1.042*s)
    }
    valves(mileage)
    if(cargo && amount>0 && !loads.has(cargo)){
      const parcel=freightModel(cargo),pose=new THREE.Matrix4()
      loads.set(cargo,Array.from({length:3},(_,i)=>{
        const batch=new THREE.InstancedMesh(parcel.geometry,parcel.material,4)
        for(let j=0;j<4;j++){
          pose.makeTranslation(-2.01+1.34*j,0,0)
          batch.setMatrixAt(j,pose)
          batch.setColorAt(j,lotTones[i*4+j])
        }
        batch.computeBoundingSphere()
        batch.castShadow=batch.receiveShadow=true
        cars[2+i].add(batch)
        return batch
      }))
    }
    if(prev!==cargo && loads.has(prev))for(const mesh of loads.get(prev)) mesh.visible=false
    if(loads.has(cargo))loads.get(cargo).forEach((mesh,i)=>{
      mesh.count=THREE.MathUtils.clamp(amount-4*i,0,4)
      mesh.visible=mesh.count>0
    })
    prev=cargo
  }
  update(0,0,null,0)
  return {cars,update,place,stack,whistle,lamp,gear,express,fittings,wheelDetail}
}
