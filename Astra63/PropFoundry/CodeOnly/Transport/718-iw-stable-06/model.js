import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export const view=[-.88,.665,1]

// Lift the ring away from the cheek of the block to thread a hitching rope.
export function setState(root,active){
  root.getObjectByName('Hitching ring').rotation.x=active?-1.17:0
}

// A single dressed block at the coach stop, with two approach treads and a broad landing.
export function createProp(){
  const root=new THREE.Group()
  root.name='Carriage mounting stone'
  const pi=Math.PI
  const family=(name)=>{
    const g=new THREE.Group()
    g.name=name;root.add(g)
    return g
  }
  const rock=family('Hewn mounting block')
  const fastening=family('Forged horseshoe wall staple')
  const swing=family('Hitching ring')
  const materials=(name,color,r=.76,m=.01)=>Object.assign(new THREE.MeshStandardMaterial({color,roughness:r,metalness:m}),{name})
  const granite=materials('Foot polished granite',0xb1a189,.84)
  const cheek=materials('Fretted granite sides',0xab987e,.93)
  const front=materials('Granite with iron staining',0xab987e,.91)
  const iron=materials('Blackened horseshoe iron',0x374549,.53,.66)
  const rust=materials('Old rust at the staple',0x673b29,.74,.22)
  const black=materials('Punch marks',0x262c2e,.75,.19)
  const bronze=materials('Worn bronze edging',0xa06c3e,.45,.58)
  const brass=materials('Burnished stud heads',0xe7b16a,.4,.69)
  const worn=materials('Iron polished by rope',0x677b7d,.4,.72)
  const forge=materials('Forged hitching ring',0x334649,.48,.56)
  let seed=240783
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)

  // Layered, seamlessly repeating mineral grain, with the finer flecks picked out by hand.
  if(typeof document!=='undefined'){
    const canvas=document.createElement('canvas')
    const W=768,H=384
    canvas.width=W;canvas.height=H
    const c=canvas.getContext('2d')
    const img=c.createImageData(W,H),a=img.data
    const bands=[[5,16],[10,11],[22,9],[42,6],[105,8],[210,6]].map(([n,size])=>({
      n,size,data:Array.from({length:n*n},()=>rand()-.5)
    }))
    const blend=(a,b,t)=>a+t*t*(3-2*t)*(b-a)
    for(let j=0;j<H;j++)for(let i=0;i<W;i++){
      let light=0
      for(const {n,size,data} of bands){
        const x=n*i/W,y=n*j/H
        const u=Math.floor(x),v=Math.floor(y)
        const k=(u+1)%n,nv=(v+1)%n
        const p=blend(data[u+n*v],data[k+n*v],x-u),q=blend(data[u+n*nv],data[k+n*nv],x-u)
        light+=blend(p,q,y-v)*size
      }
      const fleck=rand(),fine=(rand()-.5)*8
      const d=light+fine+(fleck<.025?-18:fleck>.984?23:0)
      const t=(j*W+i)*4
      a[t]=164+d;a[t+1]=151+d;a[t+2]=131+d*.8;a[t+3]=255
    }
    c.putImageData(img,0,0)
    for(let i=0;i<4000;i++){
      const x=rand()*W,y=rand()*H,w=rand()**4*4+.6
      c.fillStyle=i%3?'rgba(62,53,43,.18)':'rgba(255,248,209,.24)'
      c.beginPath();c.ellipse(x,y,w,w*(.25+rand()*.5),rand()*pi,0,pi*2);c.fill()
    }
    const map=new THREE.CanvasTexture(canvas)
    map.name='Small scale mineral grain';map.wrapS=map.wrapT=THREE.RepeatWrapping
    map.colorSpace=THREE.SRGBColorSpace
    const flank=document.createElement('canvas')
    flank.width=W;flank.height=H
    const b=flank.getContext('2d')
    b.drawImage(canvas,0,0)
    const damp=b.createLinearGradient(0,0,0,H)
    damp.addColorStop(0,'rgba(160,119,76,.11)');damp.addColorStop(.65,'rgba(103,85,72,.02)')
    damp.addColorStop(.86,'rgba(88,82,65,.25)');damp.addColorStop(.96,'rgba(61,62,51,.51)');damp.addColorStop(1,'rgba(58,54,41,.7)')
    b.fillStyle=damp;b.fillRect(0,0,W,H)
    for(let i=0;i<1800;i++){
      const x=rand()*W,y=H-rand()**2*55
      b.fillStyle=i%3?'rgba(68,63,51,.16)':'rgba(100,95,65,.18)'
      b.fillRect(x,y,.5+rand()*2,rand()*4)
    }
    // Light vertical tooling marks left by the bolster chisel.
    for(let row=0;row<3;row++)for(let i=0;i<64;i++){
      const x=i*12+rand()*4,y=H-124*(row+1)
      b.strokeStyle='rgba(246,217,168,.19)'
      b.lineWidth=1+rand()*1.45
      b.beginPath();b.moveTo(x,y+13);b.lineTo(x-1-rand()*2,y+17+rand()*9);b.stroke()
    }
    const sideMap=new THREE.CanvasTexture(flank)
    sideMap.colorSpace=THREE.SRGBColorSpace;sideMap.name='Damp lower edge and hand tooling'
    granite.map=map;granite.color.set(0xffffff);granite.bumpMap=map;granite.bumpScale=.002
    cheek.map=sideMap;cheek.color.set(0xffffff);cheek.bumpMap=sideMap;cheek.bumpScale=.0017
    // Rain carries a little oxide down the side below the fastening.
    const marked=document.createElement('canvas')
    marked.width=W;marked.height=H
    const f=marked.getContext('2d')
    f.drawImage(flank,0,0)
    const stain=f.createRadialGradient(594,175,5,594,174,98)
    stain.addColorStop(0,'rgba(92,46,22,.36)');stain.addColorStop(1,'rgba(83,47,25,0)')
    f.fillStyle=stain;f.fillRect(485,72,214,206)
    for(let i=0;i<48;i++){
      const x=593+(rand()-.5)*104,y=164-Math.abs(x-593)*.56,w=rand()*6+1,h=rand()*111+13
      const streak=f.createLinearGradient(0,y,0,y+h)
      streak.addColorStop(0,'rgba(118,64,24,.096)');streak.addColorStop(1,'rgba(125,63,24,0)')
      f.fillStyle=streak;f.fillRect(x,y,w,h)
    }
    const markedMap=new THREE.CanvasTexture(marked)
    markedMap.colorSpace=THREE.SRGBColorSpace;markedMap.name='Flank below the horseshoe'
    front.map=markedMap;front.color.set(0xffffff);front.bumpMap=sideMap;front.bumpScale=.0017
  }
  const layers=new Map()
  function add(parent,m,g,x=0,y=0,z=0,ax=0,ay=0,az=0){
    const T=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(ax,ay,az)).setPosition(x,y,z)
    g.applyMatrix4(T)
    if(!layers.has(parent))layers.set(parent,new Map())
    const bucket=layers.get(parent)
    if(!bucket.has(m))bucket.set(m,[])
    bucket.get(m).push(g.index?g.toNonIndexed():g)
  }
  function box(parent,m,x,y,z,w,h,d,r=0,ax=0,az=0){
    add(parent,m,r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),x,y,z,ax,0,az)
  }

  // Each cross-section rolls back at the corners. Tread channels run out before
  // reaching either side. The centre of the worn path dips below the stone edges.
  const steps=[-.6,-.277,.045,.6],rise=.185,depth=.34
  function section(z){
    const profile=[]
    const edge=Math.max(0,(Math.abs(z)-.306)/.034)
    const bevel=edge**3
    const tread=1-Math.min(1,(Math.abs(z)/depth)**2)
    const channels=Math.max(0,Math.min(1,(.271-Math.abs(z))/.04))
    function point(x,y,brightness=1){
      profile.push({p:[x,y,z],a:brightness})
    }
    point(-.578+.008*bevel,.011*bevel,.65)
    point(-.596+.016*bevel,.012+.006*bevel,.69)
    point(-.6+.016*bevel,.029+.006*bevel,.74)
    for(let k=0;k<3;k++){
      const start=steps[k],end=steps[k+1],h=(k+1)*rise
      const wear=.008*tread*(k===2?.75:1)
      const dx=bevel*.017+.004*tread
      const nick=(z>0&&k===1?.016:0)*Math.max(0,(z-.279)/.061)
      const rim=h-.0175*bevel-wear
      if(k)point(start+dx,h-rise+.019,.84)
      point(start+dx,h-.111,k===0?.89:.96)
      point(start+dx,h-.046-bevel*.005-nick,.99)
      point(start+.004+dx,rim-.025-nick,1.01)
      point(start+.014+dx,rim-.011-nick,1.08)
      point(start+.031+dx,rim-.002-nick*.5,1.13)
      point(start+.054+dx,rim,1.06)
      const count=k===2?5:3
      for(let i=0;i<count;i++){
        const x=start+.099+i*(k===2?.094:.083)
        const y=rim+.0019*Math.sin(i*5.2+k*1.99)-tread*.002
        const cut=(.0062+.0007*Math.cos(43*x))*channels
        point(x-.011,y,.98)
        point(x-.0034,y-cut,1-.48*channels)
        point(x+.0034,y-cut,1-.48*channels)
        point(x+.011,y,1.03)
      }
      if(k<2){
        point(end-.026,rim+.003,.95)
        point(end-.007+dx,rim+.008,.79)
      }else{
        point(.563-.006*bevel,rim,.99)
        point(.584-.014*bevel,rim-.004,1.09)
        point(.598-.019*bevel,rim-.019,1.03)
      }
    }
    point(.6-.017*bevel,.511,.93)
    point(.6-.017*bevel,.185,.88)
    point(.599-.017*bevel,.027,.69)
    point(.586-.014*bevel,.007+.007*bevel,.63)
    point(.559-.007*bevel,.011*bevel,.56)
    return profile
  }
  const zs=[.34,.337,.331,.32,.306,.287,.27,.251,.23,.205,.166,.13,.075,.028,0]
  const slices=[...zs,...zs.slice(0,-1).reverse().map(x=>-x)].map(section)
  const position=[],uv=[],color=[]
  const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
  const count=slices[0].length
  const lengths=[0]
  for(let i=0;i<count;i++)lengths.push(lengths[i]+distance(slices[0][i].p,slices[0][(i+1)%count].p))
  function strip(i,j){
    const {p,a}=slices[j][i%count]
    position.push(...p)
    uv.push(lengths[i]/1.2,(depth-p[2])/.66)
    const s=a*(1+.013*Math.sin(p[0]*66+p[2]*11))
    color.push(s,s,s)
  }
  for(let j=0;j+1<slices.length;j++)for(let i=0;i<count;i++){
    strip(i,j);strip(i+1,j);strip(i+1,j+1)
    strip(i,j);strip(i+1,j+1);strip(i,j+1)
  }
  const shell=new THREE.BufferGeometry()
  shell.setAttribute('position',new THREE.Float32BufferAttribute(position,3))
  shell.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
  shell.setAttribute('color',new THREE.Float32BufferAttribute(color,3))
  shell.computeVertexNormals()
  granite.vertexColors=true
  add(rock,granite,shell)
  for(const j of [0,slices.length-1]){
    const face=slices[j]
    const vertices=face.map(({p})=>new THREE.Vector2(p[0],p[1]))
    const facets=THREE.ShapeUtils.triangulateShape(vertices,[])
    const pts=[],coords=[]
    for(const f of facets)for(const i of j===0?f:f.reverse()){
      const p=face[i].p
      pts.push(...p)
      coords.push((p[0]+.6)/1.2,p[1]/.555)
    }
    const g=new THREE.BufferGeometry()
    g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3))
    g.setAttribute('uv',new THREE.Float32BufferAttribute(coords,2));g.computeVertexNormals()
    add(rock,j===0?front:cheek,g)
  }

  // Reclaimed shoe with square nail holes, peened fasteners and a sprung eye
  // at the toe. The ring has its own true hinge axis across X.
  const X=.328,Y=.386
  function shoe(m,w,z,d,b){
    const s=new THREE.Shape()
    const a=.092+w,l=.102+w,r=.094+w
    s.moveTo(-a,.099)
    s.bezierCurveTo(-l,.051,-.132-w,.005,-.105-w,-.053)
    s.bezierCurveTo(-.089-w,-r,.089+w,-r,.105+w,-.053)
    s.bezierCurveTo(.132+w,.005,l,.051,a,.099)
    s.lineTo(.063-w,.099)
    s.bezierCurveTo(.061-w,.049,.092-w,.016,.073-w,-.031)
    s.bezierCurveTo(.058-w,-.07+w,-.058+w,-.07+w,-.073+w,-.031)
    s.bezierCurveTo(-.092+w,.016,-.061+w,.049,-.063+w,.099)
    s.closePath()
    const g=new THREE.ExtrudeGeometry(s,{depth:d,curveSegments:12,bevelEnabled:true,bevelSegments:1,bevelSize:b,bevelThickness:b})
    const aUV=g.attributes.uv
    for(let i=0;i<aUV.count;i++)aUV.setXY(i,aUV.getX(i)*3+.45,aUV.getY(i)*3+.45)
    add(fastening,m,g,X,Y,z)
  }
  shoe(rust,.006,.339,.003,.0019)
  shoe(iron,.001,.343,.012,.003)
  shoe(bronze,-.005,.358,.002,.0013)
  for(const s of [-1,1]){
    box(fastening,iron,X+s*.078,Y+.096,.354,.04,.027,.031,.005,0,.115*s)
    for(const [x,y,a] of [[.085,.06,.23],[.095,.012,.12],[.092,-.033,-.31],[.062,-.063,-.88]]){
      box(fastening,black,X+s*x,Y+y,.361,.015,.021,.006,.002,0,s*a)
      box(fastening,brass,X+s*x,Y+y,.366,.0095,.013,.007,.0017,0,s*a)
    }
  }
  const pivotY=.304,pivotZ=.383
  box(fastening,iron,X,pivotY,.356,.062,.064,.034,.008)
  for(const s of [-1,1]){
    box(fastening,bronze,X+s*.028,pivotY,.376,.014,.04,.045,.005)
    add(fastening,brass,new THREE.CylinderGeometry(.012,.012,.009,8),X+s*.04,pivotY,pivotZ,0,0,pi/2)
  }
  swing.position.set(X,pivotY,pivotZ)
  add(swing,worn,new THREE.CylinderGeometry(.011,.011,.079,16),0,0,0,0,0,pi/2)
  box(swing,forge,0,-.016,0,.033,.045,.025,.006)
  add(swing,forge,new THREE.TorusGeometry(.076,.0115,10,40),0,-.107,0)
  add(swing,worn,new THREE.TorusGeometry(.076,.0118,10,10,pi*.4),0,-.107,0,0,0,pi*1.30)
  for(const s of [-1,1]){
    const a=-pi/2+.634*s
    add(swing,bronze,new THREE.CylinderGeometry(.0138,.0138,.009,14),.076*Math.cos(a),-.107+.076*Math.sin(a),0,0,0,a)
  }
  for(const [parent,batch] of layers)for(const [m,parts] of batch){
    const item=new THREE.Mesh(mergeGeometries(parts),m)
    item.name=parent.name+' / '+m.name;parent.add(item)
  }
  return root
}
