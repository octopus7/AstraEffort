import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export const view = [.46,.375,1]

// A waterfront branch, with a sorting entrance and a clock visible along both streets.
export function createProp() {
  const prop = new THREE.Group()
  const pi = Math.PI
  const mat = (name,color,roughness=.74,metalness=.02) =>
    Object.assign(new THREE.MeshStandardMaterial({color,roughness,metalness}),{name})
  const mortar=mat('Lime mortar with brick dust',0xbd8066)
  const bricks=['b15238','b95c41','a94934','c06146','a9533e','ad5139','9c4430'].map((v,i)=>mat('Fired clay batch '+(i+1),'#'+v))
  const sand=mat('Honey limestone',0xe6cc9e), cream=mat('Cut stone highlights',0xf2deba)
  const stone=mat('Sandstone returns',0xbe9b74), ash=mat('Grey granite steps',0x978979)
  const dark=mat('Deep window reveal',0x253640), shadow=mat('Cove shadows',0x714638)
  const metal=mat('Blued cast iron',0x354951,.5,.48), slates=mat('Blue slate',0x3d5363)
  const seam=mat('Weathered lead flashing',0x657a83,.58,.28)
  const copper=mat('Salt green copper',0x387c77,.49,.35), patina=mat('Raised folded copper',0x66a196,.46,.35)
  const green=mat('Painted spruce',0x16494a,.47), trim=mat('Sash edges',0x37706a,.48)
  const glass=mat('Sky in cylinder glass',0x76989c,.24,.29), glass2=mat('Smoked lower lights',0x416876,.24,.24)
  const gold=mat('Oiled brass',0xeab456,.32,.63), bronze=mat('Bronze mouldings',0x995b28,.43,.54)
  const red=mat('Vermilion postal enamel',0xc43623,.39,.15), wine=mat('Oxide red enamel',0x812b23,.41,.16)
  const lamp=mat('Warmed opal glass',0xffd387,.38), clock=mat('Clock face porcelain',0xffebbb,.36)
  let rand=317
  const random=()=>((rand=Math.imul(rand,1664525)+1013904223>>>0)/4294967296)
  const geom=new Map()
  let frame=new THREE.Matrix4()
  function at(x,y,z,yaw,fn) {
    const before=frame
    frame=frame.clone().multiply(new THREE.Matrix4().makeRotationY(yaw).setPosition(x,y,z))
    fn()
    frame=before
  }
  function put(g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0){
    g.applyMatrix4(frame.clone().multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz)).setPosition(x,y,z)))
    if(!geom.has(m)) geom.set(m,[])
    g.deleteAttribute('uv')
    geom.get(m).push(g.index?g.toNonIndexed():g)
  }
  function box(m,w,h,d,x,y,z,r=0,a=0){
    put(r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),m,x,y,z,0,0,a)
  }
  function cyl(m,r,h,x,y,z,t=r,n=16,flat=false) {
    put(new THREE.CylinderGeometry(t,r,h,n),m,x,y,z,flat?pi/2:0)
  }
  function rod(m,r,a,b,n=6) {
    const p=new THREE.Vector3(...a), q=new THREE.Vector3(...b), axis=q.clone().sub(p)
    const g=new THREE.CylinderGeometry(r,r,axis.length(),n)
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),axis.normalize()))
    put(g,m,...p.lerp(q,.5).toArray())
  }
  function disk(m,r,d,y,z,n=40){cyl(m,r,d,0,y,z,r,n,true)}
  function piece(m,points,z,d,r=0){
    const shape=new THREE.Shape(points.map(v=>new THREE.Vector2(...v)))
    put(new THREE.ExtrudeGeometry(shape,{depth:d,bevelEnabled:!!r,bevelThickness:r,bevelSize:r,bevelSegments:1}),m,0,0,z)
  }
  function arc(m,cy,r0,r1,z,d,a=0,b=pi,n=22){
    const points=[]
    for(let k=0;k<=n;k++){const t=a+(b-a)*k/n; points.push([r1*Math.cos(t),cy+r1*Math.sin(t)])}
    for(let k=n;k>=0;k--){const t=a+(b-a)*k/n; points.push([r0*Math.cos(t),cy+r0*Math.sin(t)])}
    piece(m,points,z,d)
  }
  // Stretcher bond with small variations in the burn and projection of individual bricks.
  function brickFace(w,lo,hi,open=[]){
    const cx=Math.round(w/.33),cy=Math.round((hi-lo)/.14)
    const verts=bricks.map(()=>[]), dx=w/cx,dy=(hi-lo)/cy
    for(let j=0;j<cy;j++) for(let k=0;k<cx+(j%2);k++){
      const x0=Math.max(0,k-(j%2)/2)*dx-w/2+.006,x1=Math.min(cx,k+1-(j%2)/2)*dx-w/2-.006
      const y0=lo+j*dy+.006,y1=y0+dy-.012
      if(open.some(([x,b,t,r])=>x0>x-r && x1<x+r && y0>b && y1<t)) continue
      const v=verts[Math.floor(random()*verts.length)],h=.011+.008*random()
      const points=(b,z)=>[[x0+b,y0+b,z],[x1-b,y0+b,z],[x1-b,y1-b,z],[x0+b,y1-b,z]]
      const a=points(0,-.001),b=points(.005,h)
      const quad=(A,B,C,D)=>v.push(...A,...B,...C,...A,...C,...D)
      quad(...b)
      for(let i=0;i<4;i++){const n=(i+1)%4;quad(a[i],a[n],b[n],b[i])}
    }
    verts.forEach((arr,i)=>{
      if(!arr.length)return
      const g=new THREE.BufferGeometry()
      g.setAttribute('position',new THREE.Float32BufferAttribute(arr,3));g.computeVertexNormals()
      put(g,bricks[i])
    })
  }
  function wall(w,d,lo,hi,front=[],sides=[],back=[],tower=false) {
    box(mortar,w,hi-lo,d,0,(lo+hi)/2,0)
    at(0,0,d/2,0,()=>brickFace(w,lo,hi,front))
    at(0,0,-d/2,pi,()=>brickFace(w,tower?5.44:lo,hi,back))
    for(const s of [-1,1])at(s*w/2,0,0,s*pi/2,()=>brickFace(d,lo,hi,sides))
  }
  // Eight-sided, softly clipped corners on the roof folds.
  function roof(m,z,rows,edging=null){
    let prev
    const vertices=[]
    for(const [y,x,d,c] of rows){
      const ring=[[x-c,y,z+d],[x,y,z+d-c],[x,y,z-d+c],[x-c,y,z-d],[-x+c,y,z-d],[-x,y,z-d+c],[-x,y,z+d-c],[-x+c,y,z+d]]
      if(prev) for(let i=0;i<8;i++){
        const n=(i+1)%8
        vertices.push(...prev[i],...prev[n],...ring[n],...prev[i],...ring[n],...ring[i])
        if(edging)rod(edging,.024,prev[i],ring[i])
      }
      prev=ring
    }
    for(let i=0;i<8;i++)vertices.push(...prev[i],...prev[(i+1)%8],0,prev[0][1],z)
    const g=new THREE.BufferGeometry()
    g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));g.computeVertexNormals()
    put(g,m)
  }
  function cornice(w,d,y){
    for(const [inc,h,off,m] of [[.14,.12,0,stone],[.25,.09,.10,cream],[.2,.13,.20,shadow],[.43,.14,.32,sand],[.50,.075,.42,metal]])
      box(m,w+inc,h,d+inc,0,y+off,0,.018)
    for(const s of [-1,1]){
      const nx=Math.floor(w/.33),nz=Math.floor(d/.33)
      for(let i=0;i<nx;i++) box(cream,.15,.125,.10,w*((i+.5)/nx-.5),y+.20,s*(d/2+.125))
      for(let i=0;i<nz;i++) box(cream,.10,.125,.15,s*(w/2+.125),y+.20,d*((i+.5)/nz-.5))
    }
  }
  function plinth(w,d){
    box(ash,w+.22,.49,d+.22,0,.245,0,.025)
    box(stone,w+.12,.27,d+.12,0,.61,0)
    box(sand,w+.26,.11,d+.26,0,.78,0,.017)
    box(shadow,w+.08,.065,d+.08,0,.86,0)
  }
  function window(door=false){
    const r=door?.91:.786,cy=2.76,b=door?.36:1.22,h=cy-b
    box(dark,2*r+.11,h,.11,0,b+h/2,.060)
    disk(dark,r+.05,.10,cy,.06,36)
    disk(glass,r-.062,.05,cy,.113,36)
    arc(green,cy,r-.098,r+.04,.095,.102)
    for(let k=1;k<6;k++){
      const a=k*pi/6
      rod(green,.027,[0,cy,.168],[(r-.07)*Math.cos(a),cy+(r-.07)*Math.sin(a),.168])
    }
    disk(gold,.116,.04,cy,.185,12)
    arc(cream,cy,r+.15,r+.305,.048,.088)
    for(let i=0;i<11;i++){
      const key=i===5
      arc(key?cream:i%2?sand:stone,cy,r+.04-(key?.08:0),r+.24+(key?.14:0),.036,key?.265:.18,(i+.016)*pi/11,(i+.984)*pi/11,3)
    }
    for(const s of [-1,1]){
      box(sand,.196,h,.19,s*(r+.14),b+h/2,.123)
      box(green,.116,h,.14,s*(r-.026),b+h/2,.135)
      box(cream,.35,.14,.33,s*(r+.143),cy-.02,.151,.015)
      box(stone,.26,.13,.24,s*(r+.14),cy-.15,.143)
      if(door){
        const x=s*r*.47
        box(green,.85,h,.089,x,b+h/2,.15)
        box(trim,.686,.78,.07,x,1.04,.19,.022)
        box(green,.578,.658,.055,x,1.04,.218,.024)
        box(bronze,.748,.15,.062,x,.476,.207,.013)
        box(trim,.68,1.03,.063,x,2.09,.189,.02)
        box(glass2,.576,.917,.047,x,2.09,.214)
        box(green,.044,.918,.058,x,2.09,.24)
        box(green,.59,.043,.058,x,2.12,.24)
        box(bronze,.105,.42,.045,s*.104,1.418,.239,.014)
        rod(gold,.03,[s*.104,1.304,.323],[s*.104,1.562,.323],10)
        for(const y of [1.304,1.562])cyl(gold,.038,.08,s*.104,y,.283,.038,10,true)
      }
    }
    if(!door){
      box(glass2,2*r-.16,h-.08,.062,0,b+h/2,.111)
      box(glass,2*r-.16,.72,.054,0,cy-.4,.124)
      for(let i=-1;i<=1;i++)box(green,i===0?.076:.046,h,.063,i*.353,b+h/2,.169)
      for(const y of [b+.052,b+h/2])box(green,2*r,.082,.095,0,y,.176)
      box(stone,2*r+.32,.155,.225,0,b-.158,.11)
      box(cream,2*r+.62,.178,.392,0,b-.036,.144,.027)
      for(const s of [-1,1])box(sand,.195,.22,.256,s*.743,b-.218,.139,.015)
    }
    box(trim,2*r,.11,.135,0,cy,.163)
  }
  // Lanterns and delivery aperture are fixture-scale parts of the masonry.
  function lantern(){
    box(metal,.146,.43,.10,0,0,.104,.028)
    rod(metal,.035,[0,-.105,.12],[0,-.105,.48])
    rod(metal,.022,[0,-.213,.14],[0,-.106,.376])
    cyl(metal,.116,.126,0,-.045,.466,.063,8)
    cyl(lamp,.103,.31,0,.158,.466,.163,8)
    cyl(green,.205,.132,0,.373,.466,.045,8)
    cyl(gold,.047,.107,0,.452,.466,.012,8)
    for(let i=0;i<4;i++){
      const t=(i+.5)*pi/2
      rod(metal,.014,[.108*Math.cos(t),0,.466+.108*Math.sin(t)],[.164*Math.cos(t),.315,.466+.164*Math.sin(t)])
    }
  }
  function letter(){
    box(wine,.568,.94,.208,0,1.468,.138,.048)
    box(red,.493,.831,.16,0,1.49,.209,.036)
    box(red,.584,.092,.344,0,1.968,.172,.027)
    box(dark,.351,.092,.055,0,1.745,.283,.014)
    box(gold,.409,.039,.099,0,1.803,.316,.012)
    box(cream,.229,.146,.034,0,1.506,.286,.012)
    disk(bronze,.047,.03,1.232,.30,10)
  }
  function dial(){
    disk(stone,.869,.12,0,.064,48)
    disk(cream,.814,.147,0,.092,48)
    disk(metal,.756,.185,0,.124,48)
    disk(gold,.687,.102,0,.178,48)
    disk(clock,.636,.078,0,.20,48)
    for(let i=0;i<12;i++){
      const a=pi*i/6
      box(dark,i%3===0?.065:.044,.124,.03,-.534*Math.sin(a),.534*Math.cos(a),.249,0,a)
    }
    for(const [a,h] of [[1.04,.364],[-.932,.472]]){
      box(dark,.059,h+.112,.042,-(h-.112)/2*Math.sin(a),(h-.112)/2*Math.cos(a),.274,0,a)
    }
    disk(bronze,.084,.044,0,.314,12)
  }

  const F=2.66, T=3.5
  at(0,0,-.54,0,()=>{
    const side=[-1.49,1.49].map(x=>[x,1.22,2.77,.8])
    wall(10.6,6.4,.78,4.51,[[0,0,4.6,1.61],...[-3.49,3.49].map(x=>[x,1.22,2.77,.8])],side,[-3.68,-1.34,1.34,3.68].map(x=>[x,1.22,2.77,.8]))
    plinth(10.6,6.4)
    cornice(10.6,6.4,4.39)
    for(const s of [-1,1]) for(const t of [-1,1]){
      for(let k=0;k<11;k++){
        const w=k%2?.298:.436
        box(k%2?stone:sand,w,.302,.075,s*(5.336-w/2),1.045+k*.315,t*3.224)
        box(k%2?stone:sand,.075,.302,w,s*5.324,1.045+k*.315,t*(3.236-w/2))
      }
    }
    for(const s of [-1,1]){
      at(3.49*s,0,3.20,0,()=>window())
      at(5.30*s,0,0,s*pi/2,()=>{
        for(const x of [-1.49,1.49]) at(x,0,0,0,()=>window())
      })
    }
    for(const x of [-3.68,-1.34,1.34,3.68])at(x,0,-3.20,pi,()=>window(x===-1.34))
    for(const s of [-1,1]){
      cyl(copper,.068,4.58,s*4.858,2.503,-3.336)
      for(const y of [.905,2.85,4.23]) cyl(metal,.092,.074,s*4.858,y,-3.336)
    }
    for(let k=0;k<3;k++)box(ash,2.38,.12*(k+1),.785-k*.19,-1.34,.06*(k+1),-3.58+k*.095,.017)
    roof(slates,0,[[4.828,5.53,3.43,.042],[6.223,2.25,.15,.046]],seam)
    box(metal,4.62,.12,.365,0,6.219,0,.048)
    for(const s of [-1,1]) {
      for(let i=-10;i<=10;i++){
        const x=.494*i, t=Math.min(1,(5.49-Math.abs(x))/3.29)
        rod(seam,.014,[x,4.832,3.42*s],[x,4.838+1.39*t,s*(3.42-3.27*t)])
      }
      for(let i=-5;i<=5;i++){
        const z=.553*i,t=Math.min(1,(3.385-Math.abs(z))/3.29)
        rod(seam,.014,[s*5.52,4.832,z],[s*(5.52-3.28*t),4.838+1.39*t,z])
      }
      at(s*3.84,0,-1.063,0,()=>{
        wall(.82,.634,5.167,6.745)
        box(metal,1.007,.117,.799,0,5.65,0,.02)
        box(shadow,.92,.128,.721,0,6.64,0,.012)
        box(sand,1.02,.164,.809,0,6.777,0,.02)
        for(const x of [-.209,.209]){
          cyl(bricks[2],.17,.283,x,6.944,0,.138)
          cyl(bricks[3],.175,.088,x,7.086,0)
          cyl(dark,.119,.021,x,7.125,0)
        }
      })
    }
  })
  at(0,0,2.12,0,()=>{
    wall(3.24,2.76,.65,6.685,[[0,.69,2.75,.924]],[],[],true)
    plinth(3.24,2.76)
    cornice(3.24,2.76,6.60)
    for(const s of [-1,1]){
      box(stone,.227,3.59,.145,s*1.525,2.58,1.415)
      box(sand,.165,3.63,.124,s*1.552,2.58,1.485)
      for(let k=0;k<6;k++)box(k%2?sand:cream,.254,.294,.207,s*1.526,4.902+.309*k,1.37)
    }
    for(const [add,y,h,m] of [[.27,4.015,.111,cream],[.148,4.341,.55,wine],[.325,4.676,.136,sand],[.396,4.764,.052,copper]])
      box(m,3.24+add,h,2.76+add,0,y,0,.017)
    for(const s of [-1,1])at(s*1.62,5.681,0,s*pi/2,dial)
    at(0,5.681,1.38,0,dial)
    roof(copper,0,[[7.05,1.893,1.646,.135],[7.17,1.685,1.457,.163],[7.43,1.444,1.242,.206],[8.183,1.102,.978,.283],[8.46,.868,.785,.246],[8.571,.585,.55,.15]],patina)
    for(const s of [-1,1]){
      for(const f of [-.48,0,.48]){
        const a=[[7.05,1.893,1.646],[7.17,1.685,1.457],[7.43,1.444,1.242],[8.183,1.102,.978],[8.46,.868,.785],[8.57,.585,.55]]
        for(let i=1;i<a.length;i++){
          const p=a[i-1],q=a[i]
          rod(patina,.021,[f*p[1],p[0],s*p[2]],[f*q[1],q[0],s*q[2]])
          rod(patina,.021,[s*p[1],p[0],f*p[2]],[s*q[1],q[0],f*q[2]])
        }
      }
    }
    box(green,1.21,.112,1.167,0,8.61,0,.039)
    box(patina,1.35,.086,1.248,0,8.69,0,.032)
    cyl(copper,.489,.221,0,8.813,0,.174,8)
    cyl(gold,.089,.657,0,9.066,0,.022)
    put(new THREE.SphereGeometry(.147,14,8),gold,0,9.067,0)
  })
  at(0,0,T,0,()=>{
    window(true)
    for(const s of [-1,1])at(1.298*s,2.211,0,0,lantern)
    const cy=4.354
    box(bronze,.79,.447,.057,0,cy,.116,.025)
    box(gold,.701,.378,.066,0,cy,.159,.016)
    for(const s of [-1,1]){
      rod(wine,.023,[0,cy-.059,.203],[s*.333,cy+.172,.203])
      rod(bronze,.015,[s*.084,cy,.202],[s*.329,cy-.165,.202])
      for(let j=0;j<3;j++) box(gold,.84-j*.15,.051,.048,s*(.899-j*.053),cy+.118-j*.108,.114,.012)
    }
    for(let i=0;i<3;i++)box(i===2?sand:ash,2.84-i*.164,.12*(i+1),.904-i*.25,0,.06*(i+1),.421-i*.125,.02)
  })
  at(2.027,0,F,0,letter)
  for(const [m,parts] of geom) prop.add(new THREE.Mesh(mergeGeometries(parts),m))
  const bounds=new THREE.Box3().setFromObject(prop,true)
  const mid=bounds.getCenter(new THREE.Vector3())
  for(const child of prop.children)child.geometry.translate(-mid.x,-bounds.min.y,-mid.z)
  return prop
}
