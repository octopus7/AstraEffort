import * as THREE from 'three'

// 벽걸이 기름등. The mounting board sits flush against the wall at Z=-.274 m.
// Y=0 is the bottom of the reservoir. The lantern projects toward +Z.
export const view = [1.39,.417,1]

const {cos,sin,PI}=Math, tau=2*PI
const V=(x,y,z)=>new THREE.Vector3(x,y,z)
const X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1)
const color=c=>typeof c==='number'? new THREE.Color(c) : c.clone()
const move=(p,v,k)=>p.clone().addScaledVector(v,k)
const blend=(a,b,t)=>color(a).lerp(color(b),t)
const lerp=(a,b,t)=>a+(b-a)*t
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const centre=.134
const body=(x,y,z)=>V(x,y,z+centre)

function paint(root,name,metalness,roughness,extra={}) {
  const p=[],c=[],uv=[],f=[]
  function point(q,tint,u,v) {
    p.push(...q);c.push(...color(tint));uv.push(u,v)
    return p.length/3-1
  }
  function strip(a,b,closed=true) {
    for(let i=0;i<a.length-(closed?0:1);i++) {
      const j=(i+1)%a.length
      f.push(a[i],b[i],a[j],a[j],b[i],b[j])
    }
  }
  function cap(row,flip=false) {
    for(let i=1;i<row.length-1;i++) {
      if(flip)f.push(row[0],row[i+1],row[i])
      else f.push(row[0],row[i],row[i+1])
    }
  }
  function finish() {
    const g=new THREE.BufferGeometry()
    for(const [key,a,n] of [['position',p,3],['color',c,3],['uv',uv,2]])
      g.setAttribute(key,new THREE.Float32BufferAttribute(a,n))
    g.setIndex(f);g.computeVertexNormals()
    const mesh=new THREE.Mesh(g,new THREE.MeshStandardMaterial({
      name,roughness,metalness,vertexColors:true,side:THREE.DoubleSide,...extra
    }))
    mesh.name=name;root.add(mesh)
  }
  return {point,strip,cap,finish,tri:(a,b,d)=>f.push(a,b,d)}
}

// Turned parts can be oriented about any principal axis. A little tarnish
// collects under lips and the outward-facing edges are burnished bright.
function turn(m,profile,n=32,map=body,closed=true,from=0,to=tau) {
  let prev
  for(let j=0;j<profile.length;j++) {
    const [r,h,c]=profile[j]
    const row=seq(n+(closed?0:1),i=>{
      const a=lerp(from,to,i/n)
      const value=.975+.04*sin(3*a+h*28)+.025*sin(a*9-3*h)
      return m.point(map(r*cos(a),h,r*sin(a)),color(c).multiplyScalar(value),i/n,j/(profile.length-1))
    })
    if(prev)m.strip(prev,row,closed)
    if(closed&&(j===0||j===profile.length-1))m.cap(row,j!==0)
    prev=row
  }
}

function pipe(m,path,axis,radius,tint,n=8,flat=false) {
  let prev
  path.forEach((p,i)=>{
    const t=i/(path.length-1)
    const tangent=path[Math.min(path.length-1,i+1)].clone().sub(path[Math.max(0,i-1)]).normalize()
    const v=tangent.clone().cross(axis).normalize(),u=v.clone().cross(tangent).normalize()
    const r=typeof radius==='function'? radius(t) : radius
    const row=seq(n,j=>{
      const a=tau*j/n+PI/n
      let x=cos(a),y=sin(a)
      if(flat) {
        x=Math.sign(x)*Math.pow(Math.abs(x),.31)
        y=Math.sign(y)*Math.pow(Math.abs(y),.31)
      }
      const c=typeof tint==='function'? tint(t,j) : tint
      return m.point(move(move(p,u,r*x),v,r*y),c,j/n,t)
    })
    if(i===0||i===path.length-1)m.cap(row,i===0)
    if(prev)m.strip(prev,row)
    prev=row
  })
}

function bend(m,pts,axis,r,c,steps=14,n=8,flat=false) {
  const path=new THREE.CatmullRomCurve3(pts).getPoints(steps)
  pipe(m,path,axis,r,c,n,flat)
}

export function createProp() {
  const group=new THREE.Group()
  group.name='벽걸이 기름등'
  const brushes=[]
  const make=(...args)=>{const m=paint(group,...args);brushes.push(m);return m}
  const iron=make('Blackened wrought iron',.63,.5)
  const brass=make('Lamp brass • worn edges',.71,.36)
  const copper=make('Fire-darkened copper',.68,.43)
  const enamel=make('Deep teal stove enamel',.32,.308)
  const oak=make('Oiled oak bracket board',0,.782)
  const wick=make('Charcoal wick and pierced burner',.12,.87)
  const glass=make('Smoke-tinted blown chimney glass',.21,.164,{
    transparent:true,opacity:.222,side:THREE.FrontSide,depthWrite:false
  })
  const reflection=make('Pulled highlights in the glass',.13,.22,{
    transparent:true,opacity:.52,depthWrite:false,emissive:0x3b2304
  })
  const fire=make('Flame • honey and tangerine',0,.74,{emissive:0xff6708,emissiveIntensity:1.04})
  const core=make('Flame • warm white wick',0,.82,{emissive:0xffc34d,emissiveIntensity:1.17})
  const blue=0x236567,aqua=0x3a8984,patina=0x163f41
  const soot=0x232329,steel=0x3c4449,slate=0x606a6a
  const brown=0x624027,old=0xa26730,honey=0xdca252,gold=0xffda83
  const ox=0x773b21,rust=0xb96735,salmon=0xe4a36c

  // Waxed oak backing with a chamfered edge and a shallow stepped shoulder.
  const contour=[[-.039,.098],[.039,.098],[.069,.128],[.069,.171],
    [.083,.186],[.083,.633],[.068,.651],[.068,.708],[.038,.739],
    [-.038,.739],[-.068,.708],[-.068,.651],[-.083,.633],[-.083,.186],[-.069,.171],[-.069,.128]]
  function boardRow(z,k,shade) {
    return contour.map(([x,y])=>oak.point(V(k*x,lerp(.418,y,k*.218+.782),z),
      color(shade).multiplyScalar(.89+.106*cos(y*62)+x*1.3),x*5+.5,y))
  }
  const rear=boardRow(-.274,.96,0x623823),edge=boardRow(-.27,1,0x8f502b)
  const rim=boardRow(-.233,1,0x744127),face=boardRow(-.223,.89,0x975737)
  oak.strip(rear,edge);oak.strip(edge,rim);oak.strip(rim,face)
  for(const [i,j,k] of THREE.ShapeUtils.triangulateShape(contour.map(p=>new THREE.Vector2(...p)),[])) {
    oak.tri(face[i],face[j],face[k]);oak.tri(rear[k],rear[j],rear[i])
  }
  let seed=68280
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  for(let j=0;j<56;j++) {
    const x=(rand()-.5)*.124,y=.166+rand()*.339,len=.043+.109*rand()
    const width=.0005+rand()*.00162
    const tint=j%3?0x744327:0xb4703c
    let prev
    for(let i=0;i<=7;i++) {
      const t=i/7,u=x+sin(6*t+j*8)*.00125
      const row=[-1,1].map((s,k)=>oak.point(V(u+s*width*(.044+sin(PI*t)),y+t*len,-.22286),tint,k,t))
      if(prev)oak.strip(prev,row,false)
      prev=row
    }
  }
  for(const s of [-1,1])for(let j=0;j<8;j++) {
    const z=-.267+.0044*j,y=.213+.17*rand()
    const line=seq(9,k=>V(s*.08308,y+k*.027,z+.00071*sin(k*.61+j)))
    pipe(oak,line,X,.00057,j%2?0x764025:0x9c5c34,3)
  }
  const post=(y,z,x=0)=>(u,h,v)=>V(x+u,y+v,z+h)
  function screw(x,y,z,r) {
    turn(brass,[[r,0,brown],[r,.003,honey],[r*.84,.006,gold],[r*.68,.0064,honey]],12,post(y,z,x))
    const a=x*16+y*26
    pipe(iron,[-1,1].map(s=>V(x+s*r*.66*cos(a),y+s*r*.66*sin(a),z+.0064)),Z,.00105,soot,5)
  }
  for(const y of [.157,.683]) {
    turn(iron,[[.026,0,soot],[.026,.005,steel],[.022,.009,slate],[.015,.009,steel]],16,post(y,-.224))
    screw(0,y,-.215,.012)
  }
  for(const y of [.308,.612]) {
    turn(iron,[[.066,-.002,soot],[.065,.009,steel],[.06,.014,slate],[.052,.014,steel]],8,post(y,-.223))
    turn(brass,[[.036,.012,old],[.036,.022,honey],[.029,.025,old]],16,post(y,-.223))
    for(const side of [-1,1])screw(.047*side,y,-.21,.0078)
  }

  // Forged crook and scroll brace. The loop of the bail crosses the hook
  // at right angles, resting on its lowest inside surface.
  const plane=(y,z)=>V(0,y,z)
  const forge=(t,j)=>blend(steel,slate,(.5+.45*sin(t*17+j*3))*.57)
  bend(iron,[plane(.612,-.211),plane(.628,-.171),plane(.691,-.115),plane(.709,-.014),
    plane(.708,.105),plane(.69,.163),plane(.646,.165),plane(.628,.136),
    plane(.639,.109),plane(.66,.108)],X,t=>.0167-.00865*t,forge,32,8,true)
  bend(iron,[plane(.308,-.21),plane(.329,-.154),plane(.414,-.122),
    plane(.559,-.085),plane(.669,-.029),plane(.708,.024)],
    X,t=>.0146-.003*t,forge,17,8,true)
  bend(iron,[plane(.474,-.106),plane(.563,-.13),plane(.596,-.084),plane(.572,-.056),
    plane(.543,-.067),plane(.55,-.084)],X,t=>.011-.0057*t,steel,20)
  for(const z of [-.012,.011,.038]) {
    turn(brass,[[.017,-.006,brown],[.019,-.004,honey],[.019,.004,honey],[.017,.006,old]],
      12,post(.708,z))
  }
  turn(brass,[[.007,.653,old],[.011,.66,gold],[.008,.669,honey],[.004,.672,old]],12,
    (x,y,z)=>V(x,y,z+.108))

  // Spun brass foot, painted oil tank and rolled joining seam.
  turn(brass,[[.096,0,brown],[.11,.001,old],[.117,.006,honey],[.119,.011,gold],
    [.118,.017,old],[.109,.021,brown],[.108,.027,honey],[.113,.031,old]],40)
  turn(enamel,[[.11,.023,patina],[.122,.029,blue],[.132,.049,aqua],[.134,.077,blue],
    [.13,.098,aqua],[.118,.119,blue],[.096,.129,patina],[.074,.135,blue]],40)
  turn(copper,[[.133,.061,ox],[.137,.062,rust],[.138,.066,salmon],[.138,.071,rust],
    [.136,.074,ox],[.133,.075,ox]],40)
  turn(brass,[[.135,.063,old],[.139,.065,honey],[.139,.068,gold],[.135,.07,old]],40)
  turn(brass,[[.091,.122,brown],[.102,.13,honey],[.103,.137,gold],[.098,.142,old],
    [.085,.145,brown],[.078,.15,honey],[.066,.15,gold],[.062,.149,old]],36)
  // Painted flecks of old copper showing through the enamel at the rolled lip.
  for(let i=0;i<28;i++) {
    const a=tau*rand(),h=.075+rand()*.0026,w=.012+rand()*.042
    const at=(angle,v,r)=>body(r*cos(angle),v,r*sin(angle))
    const l=brass.point(at(a,h,.1344),old,0,0)
    const b=brass.point(at(a+w,h+.0004,.1346),honey,1,0)
    const t=brass.point(at(a+w*.34,h+.0006+rand()*.003,.1344),brown,.38,1)
    brass.tri(l,b,t)
  }
  // Knurled filler plug angled out from the tank shoulder.
  const plugOrigin=body(.074,.111,.076)
  const normal=V(.457,.763,.459).normalize(),u=V(1,0,-.995).normalize(),v=u.clone().cross(normal)
  const plug=(x,y,z)=>move(move(move(plugOrigin,u,x),normal,y),v,z)
  turn(copper,[[.025,-.009,ox],[.026,.006,rust],[.02,.012,ox],[.018,.018,brown]],20,plug)
  turn(brass,[[.021,.013,brown],[.022,.016,honey],[.022,.024,old],[.019,.028,gold],
    [.016,.028,honey]],20,plug)
  for(let i=0;i<20;i++) {
    const a=i*tau/20,x=.022*cos(a),z=.022*sin(a)
    pipe(brass,[plug(x,.016,z),plug(x,.024,z)],u,.00138,honey,4)
  }

  // Wick wheel, perforated gallery and cotton wick.
  turn(wick,[[.069,.146,soot],[.066,.171,brown],[.04,.188,soot],[.018,.196,soot],
    [.016,.213,0x3b2319]],32)
  for(let i=0;i<24;i++) {
    const a=tau*i/24
    turn(brass,[[.074,.147,old],[.073,.161,honey],[.06,.176,0xffac32],
      [.045,.183,old]],2,body,false,a,a+.165)
  }
  turn(brass,[[.074,.158,old],[.075,.161,gold],[.074,.164,old],[.055,.177,old],
    [.046,.183,honey],[.028,.19,gold],[.025,.19,old]],32)
  const spindle=(u,h,v)=>body(u+.039,v+.144,h)
  turn(brass,[[.007,.051,brown],[.006,.125,old],[.009,.127,honey],[.008,.139,brown]],12,spindle)
  turn(brass,[[.021,.128,brown],[.023,.131,honey],[.023,.14,old],[.02,.143,gold],
    [.014,.143,brown],[.011,.146,honey],[.006,.147,old]],20,spindle)
  for(let i=0;i<16;i++) {
    const a=tau*i/16
    pipe(brass,[spindle(.0228*cos(a),.131,.0228*sin(a)),spindle(.0228*cos(a),.14,.0228*sin(a))],Y,.0016,gold,4)
  }

  const chimney=[
    [.079,.144,0xf89027],[.085,.152,0xffb447],[.086,.177,0xffb446],[.095,.197,0xf8a642],
    [.104,.22,0xffcb72],[.107,.246,0xffedb0],[.102,.273,0xffe8ad],[.094,.298,0xffc878],
    [.075,.333,0xfcc877],[.065,.36,0xde985b],[.061,.401,0x996d52],[.061,.454,0x644838]
  ]
  turn(glass,chimney,40)
  for(const [angle,width,start,end] of [[.18,.093,3,9],[1.62,.076,3,10],[1.798,.028,4,8],
      [2.74,.11,4,9],[3.92,.045,3,8],[5.11,.067,5,10],[.254,.037,9,11]]) {
    let prev
    for(let i=start;i<=end;i++) {
      const [r,y]=chimney[i],t=(i-start)/(end-start)
      const a=angle+sin(t*4)*.055
      const row=[-1,1].map((sign,j)=>{
        const b=a+sign*width*(.035+sin(t*PI))
        return reflection.point(body((r+.0004)*cos(b),y,(r+.0004)*sin(b)),0xffefc8,j,t)
      })
      if(prev)reflection.strip(prev,row,false)
      prev=row
    }
  }

  function flame(m,profile) {
    let prev
    for(let i=0;i<profile.length;i++) {
      const [cx,h,r,c,lift=0]=profile[i]
      const row=seq(24,j=>{
        const a=tau*j/24,w=r*(1+.049*sin(a*3+h*43))
        const point=Math.pow(Math.max(0,cos(2*a-.96)),3)
        return m.point(body(cx+w*cos(a),h+lift*point,w*sin(a)-cx*.46),c,j/24,i/(profile.length-1))
      })
      if(prev)m.strip(prev,row)
      if(i===0||i===profile.length-1)m.cap(row,i!==0)
      prev=row
    }
  }
  const middle=[-.002,.251,.036,0xffdf4f,.032]
  flame(core,[[0,.204,.011,0xff9705],[.001,.226,.03,0xffe57c],middle])
  flame(fire,[middle,[-.005,.282,.031,0xff9610,.015],[.004,.31,.019,0xf95304],
    [.01,.332,.009,0xff5301],[-.007,.366,.00045,0xff5b00]])

  // Riveted side irons connect the tank to the chimney. Fine brass hoops
  // protect the swollen lower half of the glass without hiding the flame.
  for(const s of [-1,1]) {
    const P=(x,y)=>body(x*s,y,0)
    bend(iron,[P(.115,.09),P(.136,.119),P(.135,.262),P(.121,.355),P(.102,.427),
      P(.083,.454)],Z,t=>.0106-.0013*t,forge,20,8,true)
    const pin=(x,y,z)=>body(y*s,x+.374,z)
    turn(copper,[[.021,.101,ox],[.023,.117,rust],[.025,.124,salmon],[.02,.131,rust]],18,pin)
    turn(brass,[[.009,.12,old],[.01,.146,honey],[.014,.149,gold],[.011,.156,old],[.005,.158,gold]],14,pin)
    const basePin=(x,y,z)=>body(y*s,x+.116,z)
    turn(brass,[[.016,.13,old],[.015,.144,honey],[.011,.148,gold],[.005,.149,old]],14,basePin)
    const fasten=(x,y,z)=>body((x+.136)*s,y,z)
    turn(brass,[[.012,.21,old],[.013,.214,gold],[.013,.228,honey],[.012,.231,old]],12,fasten)
  }
  for(const [r,y] of [[.135,.221],[.119,.361]]) {
    const ring=seq(33,i=>body(r*cos(tau*i/32),y,r*.888*sin(tau*i/32)))
    pipe(brass,ring,Y,.0036,honey,6)
  }
  bend(iron,[body(-.14,.371,0),body(-.147,.455,0),body(-.138,.55,0),body(-.09,.612,0),
    body(0,.648,0),body(.09,.612,0),body(.138,.55,0),body(.147,.455,0),body(.14,.371,0)],
    Z,.0072,(t,j)=>blend(steel,slate,.39+.24*sin(j*2+t*15)),40)
  for(const s of [-1,1])
    turn(brass,[[.008,.411,old],[.01,.414,honey],[.01,.447,honey],[.008,.45,old]],12,
      (x,y,z)=>body(x+s*(.144+(y-.412)*.074),y,z))

  // The spun rain cap has a shadowed air gap behind the vent slots.
  turn(iron,[[.061,.43,soot],[.068,.434,steel],[.072,.443,slate],[.071,.448,soot],
    [.076,.46,steel],[.063,.483,soot],[.062,.501,soot]],32)
  turn(brass,[[.073,.435,old],[.075,.439,honey],[.075,.444,gold],[.072,.447,brown]],32)
  turn(enamel,[[.087,.447,patina],[.107,.45,blue],[.11,.456,aqua],[.107,.462,blue],
    [.085,.472,aqua],[.065,.486,blue],[.063,.491,patina]],36)
  turn(copper,[[.109,.45,ox],[.113,.453,rust],[.113,.458,salmon],[.109,.46,ox]],36)
  for(let i=0;i<16;i++) {
    const a=tau*i/16
    turn(copper,[[.066,.483,ox],[.067,.501,rust],[.068,.512,salmon]],
      2,body,false,a,a+.218)
  }
  turn(iron,[[.061,.484,soot],[.059,.514,brown]],32)
  turn(brass,[[.067,.508,brown],[.074,.511,honey],[.074,.516,gold],[.068,.52,old]],32)
  turn(enamel,[[.068,.516,blue],[.071,.52,aqua],[.065,.528,blue],[.043,.538,blue],[.02,.54,patina]],32)
  turn(brass,[[.019,.539,brown],[.018,.545,honey],[.014,.549,old],[.011,.555,gold],[.005,.557,honey]],16)
  for(const m of brushes)m.finish()
  return group
}
