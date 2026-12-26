import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export const view = [.43,.42,1]

// Riveted lamp-oil reservoir. Shell diameter 4.40 m, 3.62 m to the eaves.
export function createProp() {
  const pi = Math.PI, tau = 2*pi, V = THREE.Vector3
  const root = new THREE.Group()
  root.name='Riveted oil reservoir'
  const R=2.20, H=3.62
  const courses=[.10,.59,1.65,2.73,3.36,H]
  const offsets=[-.1,.26,-.1,.26,-.1]

  // Rain washes the upper coats, carrying oxide down from each lap joint.
  function weather(){
    if(typeof document==='undefined') return null
    const c=document.createElement('canvas')
    const w=c.width=2048,h=c.height=536,pen=c.getContext('2d')
    let state=1073
    const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
    pen.fillStyle='#fffefb'; pen.fillRect(0,0,w,h)
    for(let k=0;k<5;k++){
      const top=h*(1-courses[k+1]/H), end=h*(1-courses[k]/H)
      const shade=pen.createLinearGradient(0,top,0,end)
      for(const [s,a] of [[0,.31],[.05,.12],[.24,.025],[.80,.0],[.99,.1],[1,.32]])
        shade.addColorStop(s,'rgba(75,43,24,'+a+')')
      pen.fillStyle=shade;pen.fillRect(0,top,w,end-top)
      for(let i=-1;i<9;i++){
        const x=w*(i/8+offsets[k]/tau)
        pen.fillStyle='rgba(117,85,54,'+rand()*.065+')'
        pen.fillRect(x,top,w/8,end-top)
        pen.fillStyle='rgba(85,54,37,.12)'
        pen.fillRect(x-8,top,14,end-top)
      }
      for(let i=0;i<72;i++){
        const x=i*w/72
        for(let j=0;j<6;j++){
          let len=(end-top)*(.08+.92*rand()**3)
          let streak=pen.createLinearGradient(0,top,0,top+len)
          streak.addColorStop(0,'rgba(137,71,29,'+(.09+.29*rand())+')')
          streak.addColorStop(1,'rgba(113,69,40,0)')
          pen.fillStyle=streak
          pen.fillRect(x-5+rand()*9,top,1+rand()*5,len)
        }
      }
    }
    for(let i=0;i<43000;i++){
      pen.fillStyle='rgba(85,59,36,'+(.018+rand()*.088)+')'
      pen.fillRect(w*rand(),h*rand(),.4+rand()*2,1+rand()*3)
    }
    const t=new THREE.CanvasTexture(c)
    t.colorSpace=THREE.SRGBColorSpace; t.wrapS=THREE.RepeatWrapping
    t.anisotropy=4
    return t
  }
  const map=weather()
  const mat=(name,color,metalness=.35,roughness=.53,skin=false)=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,map:skin?map:null})
  const iron=mat('Gunmetal angle iron',0x394950,.70,.45)
  const edge=mat('Worn rim steel',0x74817e,.73,.36)
  const stud=mat('Hammered rivet crowns',0x85938b,.63,.43)
  const red=mat('Madder red enamel',0xb64429,.38,.4)
  const rust=mat('Red oxide foot casting',0x763f2d,.47)
  const dark=mat('Bituminous seal',0x222b2c,.31,.61)
  const brass=mat('Oxidised bronze',0xa27437,.68,.42)
  const gold=mat('Polished brass lips',0xe6ae55,.7,.33)
  const ochre=mat('Ochre painted handrails',0xd99a46,.42,.45)
  const enamel=mat('Warm porcelain enamel',0xf6e6b6,.22,.43)
  const amber=mat('Amber oil in sight glass',0xb95c14,.33,.21)
  const glass=mat('Opal glass',0x9bb5ae,.34,.17)
  const teal=mat('Petrol green castings',0x276366,.45,.4)
  const paint=[
    mat('Oxide red skirting',0x9b5036,.35,.55,true),
    mat('Bottle green shell',0x326e6b,.34,.51,true),
    mat('Sea green shell',0x3c8079,.32,.53,true),
    mat('Ivory stripe',0xf5dfa8,.26,.54,true),
    mat('Verdigris parapet',0x347069,.34,.51,true)]
  const roof=[mat('Sheet zinc',0x52686b,.56),mat('Sheet zinc with patina',0x486162,.5)]

  const mesh=(g,m,x,y,z,rx=0,ry=0,rz=0,p=root)=>{
    const a=new THREE.Mesh(g,m);a.position.set(x,y,z);a.rotation.set(rx,ry,rz);p.add(a);return a
  }
  function frame(angle,y=0,r=0,p=root){
    const f=new THREE.Group();f.rotation.y=angle
    f.position.set(Math.sin(angle)*r,y,Math.cos(angle)*r);p.add(f);return f
  }
  const cyl=(m,r,h,x,y,z,p=root,n=32,rot=0,top=r)=>
    mesh(new THREE.CylinderGeometry(top,r,h,n),m,x,y,z,rot,0,0,p)
  const disk=(m,r,h,x,y,z,p,n=36)=>cyl(m,r,h,x,y,z,p,n,pi/2)
  const box=(m,w,h,d,x,y,z,p,b=0)=>mesh(b?new RoundedBoxGeometry(w,h,d,1,b):new THREE.BoxGeometry(w,h,d),m,x,y,z,0,0,0,p)
  const ring=(m,r,t,x,y,z,p=root,flat=true,n=48)=>
    mesh(new THREE.TorusGeometry(r,t,5,n),m,x,y,z,flat?pi/2:0,0,0,p)
  function link(m,a,b,r,p=root,n=8){
    const d=new V(...b).sub(new V(...a)),mid=new V(...a).addScaledVector(d,.5)
    const c=cyl(m,r,d.length(),...mid.toArray(),p,n)
    c.quaternion.setFromUnitVectors(new V(0,1,0),d.normalize())
  }
  function pipe(m,r,pts,p=root,n=20,radial=10){
    const path=new THREE.CatmullRomCurve3(pts.map(t=>new V(...t)))
    mesh(new THREE.TubeGeometry(path,n,r,radial,false),m,0,0,0,0,0,0,p)
  }
  function turning(m,profile,p=root,n=64){
    mesh(new THREE.LatheGeometry(profile.map(a=>new THREE.Vector2(...a)),n),m,0,0,0,0,0,0,p)
  }
  function rivetShape(){
    const points=[], normals=[], indices=[]
    for(let j=0;j<2;j++)for(let i=0;i<5;i++){
      const x=Math.sin(tau*i/5),z=Math.cos(tau*i/5)
      points.push(x*(j?.66:1),j?.57:0,z*(j?.66:1))
      normals.push(x*(j?.6:.94),j?.8:.341,z*(j?.6:.94))
      const k=(i+1)%5
      if(j===0) indices.push(i,k,i+5,k,k+5,i+5,i+5,k+5,10)
    }
    points.push(0,.77,0);normals.push(0,1,0)
    const g=new THREE.BufferGeometry()
    g.setAttribute('position',new THREE.Float32BufferAttribute(points,3))
    g.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3))
    g.setIndex(indices);return g
  }
  const dome=rivetShape()
  function rivet(a,y,r,s,m=stud,p=root){
    const o=mesh(dome,m,r*Math.sin(a),y,r*Math.cos(a),0,0,0,p)
    o.rotation.set(pi/2,a,0,'YXZ');o.scale.setScalar(s)
  }

  // Foundation angle, staggered lap joints and rolled eaves.
  cyl(rust,2.32,.083,0,.0415,0,root,80)
  turning(iron,[[2.32,.053],[2.327,.094],[2.303,.12],[2.264,.12],[2.234,.156],[2.229,.224],[2.2,.228]])
  turning(edge,[[2.326,.066],[2.329,.085],[2.322,.1]])
  for(let j=0;j<5;j++){
    const h=courses[j+1]-courses[j], y=courses[j]+h*.5
    const g=new THREE.CylinderGeometry(R,R,h,96,1,true)
    const uv=g.getAttribute('uv')
    for(let k=0;k<uv.count;k++)uv.setY(k,(courses[j]+uv.getY(k)*h)/H)
    mesh(g,paint[j],0,y,0)
    for(let k=0;k<8;k++){
      const angle=offsets[j]+tau*k/8
      const q=frame(angle,y,R)
      box(j===0?rust:j===3?enamel:teal,.096,h-.025,.018,0,0,.001,q)
      const count=Math.round(h/.17)-1
      for(let v=1;v<=count;v++)rivet(angle,courses[j]+h*v/(count+1),R+.007,.025,j===3?brass:stud)
    }
  }
  for(let k=1;k<5;k++){
    const y=courses[k]
    turning(k===3||k===4?brass:iron,[[R-.004,y-.039],[R+.023,y-.027],[R+.023,y+.027],[R-.004,y+.04]])
    if(k>1)turning(k===2?edge:gold,[[R+.023,y+.006],[R+.027,y+.015],[R+.023,y+.026]])
    for(let j=0;j<72;j++)rivet(tau*j/72,y-.077,R-.003,.024,k===4?brass:stud)
  }
  for(let j=0;j<72;j++){
    rivet(tau*j/72,.178,2.229,.026)
    rivet(tau*j/72,3.49,R-.002,.025)
  }
  turning(iron,[[R,3.54],[R+.06,3.57],[2.32,3.59],[2.33,3.64],[2.29,3.68]])
  turning(brass,[[2.327,3.61],[2.336,3.62],[2.336,3.635],[2.326,3.646]])
  for(let j=0;j<16;j++){
    const sector=new THREE.CylinderGeometry(.22,2.32,.46,6,1,true,tau*j/16,tau/16)
    mesh(sector,roof[j%2],0,3.88,0)
    const p=frame(tau*j/16)
    link(edge,[0,3.649,2.318],[0,4.121,.216],.017,p,6)
  }
  // Breather with a rain hood and bronze screen.
  cyl(iron,.32,.095,0,4.117,0,root,36)
  cyl(teal,.227,.265,0,4.277,0)
  cyl(brass,.247,.052,0,4.41,0)
  cyl(dark,.206,.163,0,4.49,0)
  for(let j=0;j<12;j++)cyl(brass,.012,.15,.21*Math.sin(tau*j/12),4.49,.21*Math.cos(tau*j/12),root,6)
  cyl(iron,.348,.046,0,4.564,0)
  cyl(teal,.349,.147,0,4.66,0,root,36,0,.079)
  cyl(gold,.076,.039,0,4.747,0,root,20)
  ring(gold,.344,.014,0,4.577,0)

  // Raised inspection plate with a cast drop boss.
  const cap=frame(.175,1.73,2.12)
  disk(iron,.569,.19,0,0,.041,cap,56)
  disk(rust,.552,.04,0,0,.153,cap,56)
  disk(edge,.565,.055,0,0,.19,cap,56)
  disk(teal,.534,.049,0,0,.221,cap,56)
  ring(brass,.425,.023,0,0,.254,cap,false)
  disk(iron,.401,.024,0,0,.243,cap,48)
  disk(teal,.371,.026,0,0,.254,cap,48)
  for(let i=0;i<16;i++) disk(i%2?gold:brass,.036,.04,.484*Math.sin(tau*i/16),.484*Math.cos(tau*i/16),.266,cap,6)
  const drop=new THREE.Shape()
  drop.moveTo(0,.25)
  drop.bezierCurveTo(.029,.148,.162,.052,.162,-.08)
  drop.bezierCurveTo(.162,-.28,-.162,-.28,-.162,-.08)
  drop.bezierCurveTo(-.162,.042,-.044,.142,0,.25)
  mesh(new THREE.ExtrudeGeometry(drop,{depth:.013,bevelThickness:.011,bevelSize:.014,bevelSegments:2,curveSegments:8}),gold,0,-.006,.278,0,0,0,cap)
  pipe(enamel,.012,[[-.087,-.039,.304],[-.094,-.087,.304],[-.075,-.137,.304],[-.042,-.157,.304]],cap,9,6)

  // Oil draw-off valve: bolted neck, tapered valve body and threaded outlet.
  const valve=frame(.756,.615,2.14)
  disk(iron,.249,.174,0,0,.08,valve)
  disk(edge,.256,.04,0,0,.18,valve)
  for(let i=0;i<8;i++)disk(brass,.027,.036,.204*Math.sin(tau*i/8),.204*Math.cos(tau*i/8),.21,valve,6)
  disk(teal,.133,.42,0,0,.415,valve)
  mesh(new THREE.SphereGeometry(.175,16,10),brass,0,0,.465,0,0,0,valve)
  cyl(brass,.093,.24,0,.148,.465,valve,10)
  cyl(gold,.116,.042,0,.256,.465,valve,8)
  cyl(edge,.035,.143,0,.34,.465,valve,12)
  cyl(red,.058,.07,0,.426,.465,valve,10)
  ring(red,.225,.025,0,.431,.465,valve,true,32)
  for(let i=0;i<5;i++)link(red,[0,.425,.465],[.226*Math.sin(tau*i/5),.432,.465+.226*Math.cos(tau*i/5)],.017,valve)
  cyl(gold,.037,.034,0,.467,.465,valve,6)
  disk(iron,.155,.105,0,0,.643,valve,12)
  disk(brass,.118,.174,0,0,.762,valve)
  for(let j=0;j<4;j++)ring(gold,.117,.009,0,0,.728+.033*j,valve,false,24)
  disk(dark,.091,.014,0,0,.846,valve)
  ring(gold,.1,.014,0,0,.846,valve,false,32)

  // Sight level tube in a brass two-bar cage, with a ruled enamel backing.
  const level=frame(-.515,1.91,R+.032)
  box(iron,.29,2.57,.077,0,0,0,level,.022)
  box(enamel,.24,2.45,.019,0,0,.042,level)
  for(let k=0;k<=20;k++)
    box(k===5||k===15?red:iron,k%5?.056:.111,.014,.011,k%5?.085:.058,1.105-.11*k,.055,level)
  for(const side of [-1,1]){
    const yy=side*1.25
    disk(iron,.133,.1,0,yy,.067,level)
    disk(brass,.084,.129,0,yy,.166,level)
    cyl(gold,.088,.161,0,yy,.192,level,12)
    cyl(brass,.105,.045,0,side*1.16,.192,level)
    cyl(brass,.013,2.34,.084*side,0,.192,level,8)
  }
  cyl(glass,.054,.724,0,.8,.191,level,16)
  cyl(amber,.055,1.61,0,-.36,.191,level,16)
  cyl(gold,.065,.03,0,.438,.191,level,20)
  cyl(brass,.094,.053,0,-.04,.191,level,24)

  // Two hooked ladder stiles fixed on deep spacing cleats.
  const ladder=frame(1.372,0,R-.026)
  for(const s of [-1,1]){
    const x=s*.25
    cyl(ochre,.036,3.558,x,2.014,.235,ladder,10)
    pipe(ochre,.036,[[x,3.78,.235],[x,4.115,.235],[x,4.266,.111],[x,4.275,-.096],[x,4.144,-.228],[x,3.726,-.228]],ladder,18)
    cyl(iron,.063,.07,x,3.739,-.228,ladder,12)
    for(const y of [.399,1.418,2.522,3.451]){
      box(iron,.148,.151,.07,x,y,.026,ladder,.014)
      box(edge,.067,.064,.169,x,y,.131,ladder)
      cyl(brass,.053,.093,x,y,.236,ladder,10)
    }
  }
  for(let i=0;i<12;i++)link(edge,[-.255,.343+i*.3,.232],[.255,.343+i*.3,.232],.023,ladder,10)

  // Fill riser anchored to rear shell, oyster lid on roof.
  const riser=frame(-2.25,0,R)
  pipe(teal,.097,[[0,.46,.14],[0,1.7,.14],[0,3.39,.14],[0,3.77,.14],[0,3.977,.037],[0,4,-.27],[0,4,-.482],[0,3.956,-.57],[0,3.785,-.57]],riser,42,14)
  for(const y of [.44,.518,1.35,2.66,3.356]){
    cyl(iron,.142,.066,0,y,.14,riser,20)
    cyl(brass,.145,.018,0,y+.03,.14,riser,20)
    if(y>.6)box(iron,.21,.125,.117,0,y,.016,riser)
  }
  cyl(iron,.174,.108,0,3.816,-.57,riser,24)
  const lid=frame(-1.26,3.92,1.19)
  cyl(iron,.36,.253,0,0,0,lid)
  cyl(rust,.394,.048,0,.108,0,lid)
  cyl(teal,.394,.055,0,.162,0,lid)
  ring(edge,.317,.019,0,.191,0,lid,true,32)
  pipe(brass,.022,[[-.128,.178,0],[-.128,.263,0],[-.093,.288,0],[.094,.288,0],[.128,.263,0],[.128,.178,0]],lid,12,8)
  for(let i=0;i<10;i++)cyl(stud,.024,.029,.348*Math.sin(tau*i/10),.2,.348*Math.cos(tau*i/10),lid,6)

  // Keep draw calls proportional to the palette, including all hot-set rivets.
  root.updateMatrixWorld(true)
  const batches=new Map(),out=new THREE.Group()
  root.traverse(o=>{
    if(!o.isMesh) return
    const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
    g.applyMatrix4(o.matrixWorld)
    if(!o.material.map)g.deleteAttribute('uv')
    if(!batches.has(o.material))batches.set(o.material,[])
    batches.get(o.material).push(g)
  })
  for(const [m,list] of batches)out.add(new THREE.Mesh(mergeGeometries(list),m))
  out.name=root.name
  return out
}
