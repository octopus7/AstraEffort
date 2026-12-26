import * as THREE from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// 토끼 우리 • raised hutch, 1.85 x 0.87 m at the posts. Ridge runs along X.
// The feet sit at y = 0, the clean-out tray and doors face +Z.
export const view=[.5,.31,1]

const vec = (x,y,z) => new THREE.Vector3(x,y,z)
const col = hex => new THREE.Color(hex)
const {sin, cos, PI, abs, min, max, exp, sqrt} = Math
const tau = 2*PI
const clamp = t => max(0,min(1,t))
const mix = (a,b,t) => a+(b-a)*t
const lerp = (a,b,t) => a.map((v,i) => mix(v,b[i],t))

// Emit each finish as one mesh. Vertex paint is evaluated in the part's own space.
function atelier(seed) {
  const group = new THREE.Group()
  const batches = new Map()
  const rand = () => ((seed = Math.imul(seed,1664525)+1013904223 >>> 0) / 4294967296)
  function finish(name, roughness=.85, metalness=0, double=false) {
    const mat = new THREE.MeshStandardMaterial({name,roughness,metalness,vertexColors:true,
      side:double ? THREE.DoubleSide : THREE.FrontSide})
    batches.set(mat,[])
    return mat
  }
  function emit(mat,g,paint,center,rotation) {
    const a = g.attributes.position, colors = []
    if (paint) {
      const sample = (typeof paint === 'function') ? paint : () => col(paint)
      for(let i=0;i<a.count;i++) colors.push(...sample(a.getX(i),a.getY(i),a.getZ(i),i).toArray())
      g.setAttribute('color', new THREE.Float32BufferAttribute(colors,3))
    }
    if (!g.attributes.normal) g.computeVertexNormals()
    if (rotation) {
      if(rotation.isQuaternion) g.applyQuaternion(rotation)
      else g.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(...rotation)))
    }
    if (center) g.translate(...center)
    batches.get(mat).push(g.index ? g.toNonIndexed() : g)
  }
  function grid(mat,n,m,sample,loop=false,flip=false) {
    const p=[], c=[], uv=[], idx=[]
    const stride=loop?n:n+1
    for(let j=0;j<=m;j++) for(let i=0;i<stride;i++) {
      const [pos, tint] = sample(i/n,j/m,i,j)
      p.push(...pos); c.push(...tint.toArray()); uv.push(i/n,j/m)
      if(j<m && i<n) {
        const a=j*stride+i, b=j*stride+(i+1)%stride
        if (flip) idx.push(a,a+stride,b,b,a+stride,b+stride)
        else idx.push(a,b,a+stride,b,b+stride,a+stride)
      }
    }
    const g=new THREE.BufferGeometry()
    for(const [name,v,size] of [['position',p,3],['color',c,3],['uv',uv,2]])
      g.setAttribute(name,new THREE.Float32BufferAttribute(v,size))
    g.setIndex(idx)
    emit(mat,g)
  }
  function post(mat,paint,start,end,r1,r2=r1,n=8) {
    const dir = vec(...end).sub(vec(...start))
    const g=new THREE.CylinderGeometry(r2,r1,dir.length(),n)
    emit(mat,g,paint,lerp(start,end,.5),new THREE.Quaternion().setFromUnitVectors(vec(0,1,0),dir.normalize()))
  }
  function box(mat,paint,center,size,r,rot,segments=1) {
    emit(mat,new RoundedBoxGeometry(...size,segments,r),paint,center,rot)
  }
  function done() {
    for (const [mat,parts] of batches) if (parts.length) {
      const mesh = new THREE.Mesh(mergeGeometries(parts),mat)
      mesh.name = mat.name
      group.add(mesh)
    }
    return group
  }
  return {rand,finish,emit,grid,post,box,done,group}
}

export function createProp() {
  const {rand,finish,emit,grid,post,box,done,group}=atelier(5340)
  group.name='토끼 우리'
  const spruce=finish('Stained spruce | planed and worn',.82)
  const green=finish('Sage milk paint on the nesting box',.87)
  const trim=finish('Cut fibres, resin streaks and knots',.88,0,true)
  const iron=finish('Wire and blackened strap iron',.54,.52)
  const brass=finish('Lathe turnings and brass fittings',.41,.57)
  const tile=finish('Scalloped roof | iron red fired clay',.8)
  const straw=finish('Dry meadow hay',.93,0,true)
  const food=finish('Fresh carrots and greens',.72,0,true)
  const oak='#92512a', honey='#b7753d', bark='#62311b', dark='#502e20', blue='#407669'
  const steel='#3c4041', bronze='#c88b42'
  function tint(hex,strength=.1) {
    return col(hex).multiplyScalar(1+(rand()-.5)*strength*2)
  }
  function transform(center,euler) {
    const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(...euler))
    const p=vec(...center)
    return (x,y,z)=>vec(x,y,z).applyQuaternion(q).add(p).toArray()
  }
  // Chamfered boards, with end grain and optional long, feathered sap streaks.
  // Width is measured down the grain. Rolled into Y for the posts.
  const up=[0,0,PI/2], end=[0,-PI/2,0]
  function board(center,w,h,d,tone=oak,rot=[0,0,0],streak=0,m=spruce) {
    const at=transform(center,rot), c=tint(tone,.13)
    const b=min(.009,w*.13,h*.19,d*.19)
    const sect=[[-h/2+b,d/2],[h/2-b,d/2],[h/2,d/2-b],[h/2,-d/2+b],[h/2-b,-d/2],
      [-h/2+b,-d/2],[-h/2,-d/2+b],[-h/2,d/2-b]]
    const rings=[-w/2,-w/2+b,w/2-b,w/2]
    const vertex=(i,j)=>{
      const [y,z]=sect[i], f=(j===0||j===3)?.62:0
      return at(rings[j],y*(1-2*f*b/h),z*(1-2*f*b/d))
    }
    grid(m,8,3,(u,v,i,j)=>{
      const f=(j===0 || j===3?.87:1)+.125*sect[i][0]/h+.055*cos(i*21+j)
      return [vertex(i,j),c.clone().multiplyScalar(f)]
    },true,true)
    for (const j of [0,3]) {
      const p=[],uv=[]
      for(let k=1;k<7;k++) for(const i of j?[0,k+1,k]:[0,k,k+1]) {
        p.push(...vertex(i,j));uv.push(.5+sect[i][0]/h,.5+sect[i][1]/d)
      }
      const g=new THREE.BufferGeometry()
      g.setAttribute('position',new THREE.Float32BufferAttribute(p,3))
      g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
      emit(m,g,()=>c.clone().multiplyScalar(.79))
    }
    for (let k=0;k<streak;k++) {
      const y=(rand()-.5)*(h-b*2)*.8, start=(rand()-.96)*w*.42
      const span=min(.43*w-start,w*(.16+rand()*.62)), width=min(h*.075,.002+rand()*.0032)
      const shadow=rand()<.53?.56:1.49, a=rand()*6
      grid(trim,6,1,(u,v)=>{
        const t=sin(u*PI)
        const dy=.0018*sin(6*u+a)+width*(v-.5)*(.05+t)
        return [at(start+span*u,y+dy,d*.5+.0007),c.clone().multiplyScalar(shadow)]
      })
    }
    return at
  }
  function nail(x,y,z,s=1,r=.011,mat=iron,tone=steel) {
    post(mat,tone,[x,y,z-s*.004],[x,y,z+s*.004],r,r*.81,7)
  }
  function knob(x,y,z,r=.016) {
    nail(x,y,z,1,r*1.4,iron,steel)
    post(brass,bronze,[x,y,z],[x,y,z+.02],r*.66,r,9)
    post(brass,'#eeb765',[x,y,z+.019],[x,y,z+.027],r,r*.82,9)
  }
  function knot(at,x,y,z,r) {
    for(const g of [1,.49]) grid(trim,15,1,(t,v)=>{
      const a=t*tau,f=r*(g+.16*v)
      return [at(x+cos(a)*f*2.7+sin(a)*f*.6,y+sin(a)*f,z+.001),col('#724528').multiplyScalar(.98+.27*v)]
    },true)
  }

  // Runners, legs and braces. The projecting lower drawer can be pulled forward.
  for(const side of [-1,1]) {
    for(const s of [-1,1]) {
      const x=side*.872,z=s*.392
      const leg=board([x,.535,z],1.07,.084,.079,oak,up,4)
      board([x,.047,z],.094,.09,.088,bark,up)
      const angle=side*.74
      board([x-side*.114,.236,z],.294,.054,.059,honey,[0,0,-angle],2)
      nail(x,.362,s*.431,s)
      nail(x,1,s*.431,s)
      if(s>0) knot(leg,-.34,0,.0395,.0071)
    }
    board([0,.323,side*.371],1.696,.077,.074,bark,[0,0,0],3)
    board([0,1.033,side*.399],1.828,.081,.085,oak,[0,0,0],4)
    board([side*.864,.355,0],.79,.12,.07,oak,[0,side*PI/2,0],2)
    board([side*.861,1.019,0],.815,.082,.074,honey,[0,side*PI/2,0],2)
    for(const x of [-.876,.876,-.205]) nail(x,1.035,side*.442,side)
  }
  board([0,.387,0],1.697,.061,.788,dark)
  const drawer=board([0,.393,.412],1.664,.078,.064,honey,[0,0,0],6)
  knot(drawer,-.62,-.003,.032,.009)
  for(const x of [-.44,.44]) {
    for (const s of [-1,1]) nail(x+s*.059,.393,.446,1,.016)
    const curve=new THREE.CatmullRomCurve3([vec(x-.057,.393,.442),vec(x-.052,.393,.48),
      vec(x,.393,.488),vec(x+.052,.393,.48),vec(x+.057,.393,.442)])
    emit(iron,new THREE.TubeGeometry(curve,10,.008,6,false),steel)
  }

  // Closed rear and left sleeping bay with a low door into the wire run.
  for(let j=0;j<6;j++) {
    board([-.03,.469+j*.098,-.376],1.746,.097,.051,j%3===0?'#88512f':oak,[0,PI,0],3)
    board([-.868,.47+j*.098,0],.761,.096,.046,j%2?'#37695f':blue,[0,-PI/2,0],2,green)
  }
  for(let k=0;k<5;k++) board([-.66+.332*k,.712,-.418],.576,.042,.039,bark,up)
  board([-.185,.721,.39],.604,.087,.078,oak,up,3)
  for(const [z,w] of [[-.233,.253],[.233,.253]])
    board([-.2,.706,z],.577,w,.035,bark,[0,PI/2,PI/2])
  board([-.2,.92,0],.54,.162,.041,bark,end)
  board([-.2,.439,0],.78,.046,.048,honey,end)
  board([.84,.709,0],.576,.037,.036,bark,up)

  // A real rabbit-head vent, cut through a single painted front.
  const face=new THREE.Shape()
  face.moveTo(-.286,-.264);face.lineTo(.286,-.264);face.lineTo(.286,.264)
  face.lineTo(-.286,.264);face.closePath()
  const ear=new THREE.Path()
  ear.moveTo(0,-.168)
  ear.bezierCurveTo(-.148,-.168,-.188,-.046,-.081,.021)
  ear.bezierCurveTo(-.112,.075,-.155,.206,-.096,.203)
  ear.bezierCurveTo(-.055,.209,-.018,.119,-.018,.043)
  ear.quadraticCurveTo(0,.046,.026,.043)
  ear.bezierCurveTo(.047,.154,.093,.212,.133,.189)
  ear.bezierCurveTo(.166,.165,.108,.065,.073,.02)
  ear.bezierCurveTo(.187,-.046,.13,-.168,0,-.168)
  ear.closePath()
  face.holes.push(ear)
  const door=new THREE.ExtrudeGeometry(face,{depth:.043,bevelThickness:.006,bevelSize:.006,
    bevelSegments:1,curveSegments:9})
  emit(green,door,(x,y,z)=>col('#447568').lerp(col('#699581'),clamp(.5+y*1.5+.08*sin(x*34+y*11)))
    .multiplyScalar(z<.045?.65:1),[-.533,.712,.359])
  const rim=ear.getSpacedPoints(73).map(p=>vec(p.x-.533,p.y+.712,.406))
  rim.pop()
  emit(spruce,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rim,true),82,.008,5,true),'#d4a35d')
  // The vent has a removable screen tucked into the inner rails.
  const felt=finish('Dark linen flyscreen',.98)
  for(const x of [-.702,-.364]) board([x,.73,.335],.454,.023,.048,bark,up)
  emit(felt,new THREE.BoxGeometry(.35,.422,.009,8,8,1),
    (x,y,z)=>col('#211b19').lerp(col('#423429'),clamp(.45-y*2.7+.067*cos(46*x))),
    [-.533,.73,.328])
  for(const x of [-.796,-.271]) board([x,.712,.414],.547,.057,.042,honey,up,2)
  for(const y of [.467,.957]) board([-.534,y,.418],.489,.058,.047,honey,[0,0,0],2)
  for(const sx of [-1,1]) {
    for(let k=0;k<7;k++) {
      const x=-.533+sx*(.161+.064*rand()), y=.5+rand()*.33
      const h=rand()*.108+.033, c=col(rand()>.5?'#7da590':'#466f62')
      grid(trim,5,1,(u,v)=>[[x+.0013*sin(u*6)+(v-.5)*.004*(.1+sin(u*PI)),y+h*u,.4087],c])
    }
  }
  for(const y of [.558,.86]) {
    board([-.809,y,.442],.134,.032,.015,steel,[0,0,0],0,iron)
    post(iron,steel,[-.828,y-.033,.448],[-.828,y+.033,.448],.013)
    for(const x of [-.773,-.859]) nail(x,y,.45,1,.0064,brass,bronze)
  }
  board([-.222,.707,.445],.163,.034,.018,steel,[0,0,-.12],0,iron)
  knob(-.256,.71,.457)
  nail(-.167,.698,.457,1,.01,brass,bronze)

  // Diamond wire runs are clipped to their wooden window openings.
  function meshWindow(cx,cy,z,w,h,rot) {
    const at=transform([cx,cy,z],rot)
    const step=.094
    for(const side of [-1,1]) {
      for(let j=-13;j<=13;j++) {
        const b=j*step, left=max(-w/2,-h/2-b), right=min(w/2,h/2-b)
        if(left+.006>=right) continue
        const a=at(left,side*(left+b),side*.0029)
        const e=at(right,side*(right+b),side*.0029)
        const dir=vec(...e).sub(vec(...a))
        emit(iron,new THREE.CylinderGeometry(.0039,.0039,dir.length(),5,1,true),
          '#525657',lerp(a,e,.5),new THREE.Quaternion().setFromUnitVectors(vec(0,1,0),dir.normalize()))
      }
    }
  }
  meshWindow(.343,.711,.4,.945,.526,[0,0,0])
  meshWindow(.866,.709,0,.732,.571,[0,PI/2,0])
  for(const x of [-.108,.799]) board([x,.711,.419],.54,.061,.051,honey,up,2)
  for(const y of [.466,.955]) board([.346,y,.423],.862,.056,.052,honey,[0,0,0],3)
  for(const y of [.514,.905]) {
    board([.82,y,.452],.15,.039,.014,steel,[0,0,0],0,iron)
    post(iron,steel,[.83,y-.034,.461],[.83,y+.034,.461],.013)
    for(const x of [.776,.869]) nail(x,y,.46,1,.007,brass,bronze)
  }
  for(const y of [.45,.967]) board([.876,y,0],.724,.051,.047,honey,[0,PI/2,0],3)

  // Hay bedding, including broken strands peeping out from the tray.
  const hay=['#bf8635','#d3a548','#e4b557','#9e7031','#e9c067']
  board([.316,.44,-.008],1.006,.043,.694,'#9f682d',[0,0,0],0,straw)
  for(let j=0;j<285;j++) {
    const x=rand()*.88-.11,z=rand()*.588-.295
    const d=rand()*tau, len=.041+rand()*.087,r=.004+rand()*.007
    const h=.037+rand()**3*.086
    const c=col(hay[j%hay.length])
    grid(straw,3,1,(u,v)=>{
      const y=.454+h*u-.013*u*u, s=(.5-v)*r*(1.03-u)
      const a=d+.18*u
      return [[x+cos(a)*u*len+sin(a)*s,y,z+sin(a)*u*len-cos(a)*s],c.clone().multiplyScalar(.6+.43*u)]
    })
  }

  // A little hanging produce manger on the gate.
  for(const side of [-1,1]) {
    board([.392+side*.188,.555,.493],.168,.144,.024,bark,[0,PI/2,0],3)
    board([.392+side*.127,.55,.584],.151,.034,.019,oak,up,1)
    for(const y of [.514,.584]) nail(.392+side*.127,y,.595,1,.008)
  }
  board([.392,.491,.5],.376,.027,.171,dark)
  for(let k=0;k<2;k++) board([.392,.514+k*.07,.573],.404,.063,.021,honey,[0,0,0],2)
  board([.392,.618,.574],.417,.021,.031,bark)
  for(let j=0;j<3;j++) {
    const x=.272+j*.118, y=.645+(.5-j%2)*.026, z=.514-j*.008
    const a=(1-j)*.56+.11
    const at=transform([x,y,z],[0,0,a])
    const flesh=['#dc6226','#ea7b28','#c4571b'][j]
    const rad=[.006,.029,.046,.043,.026,.002],high=[-.166,-.095,-.033,-.007,.005,.008]
    grid(food,11,5,(u,v,i,k)=>{
      const w=rad[k]*(1+.064*sin(u*4*PI))
      return [at(w*sin(u*tau),high[k],w*cos(tau*u)),col(flesh).multiplyScalar(.66+.48*v+.09*sin(i*2))]
    },true)
    for(let k=0;k<7;k++) {
      const theta=k*2.4, len=.048+rand()*.093, reach=.017+rand()*.059
      const c=col(k%2?'#659333':'#3f752e')
      grid(food,5,2,(u,v)=>{
        const dx=(v-.5)*(.001+.047*sin(u*PI)**.68)*(u>.35&&u<.45?.6:1)
        const w=reach*u**1.5
        return [at(cos(theta)*w+sin(theta)*dx,-.004+len*u-.5*abs(dx),sin(theta)*w-cos(theta)*dx),
          c.clone().multiplyScalar(.62+.64*u+.17*v)]
      })
    }
  }

  // Gables, purlins and broad overhanging bargeboards.
  const pitch=.48, ridge=1.318
  board([0,ridge-.022,0],2,.084,.086,bark)
  for(const s of [-1,1]) {
    const triangle=new THREE.Shape()
    triangle.moveTo(-.435,1.053);triangle.lineTo(.435,1.053)
    triangle.lineTo(0,1.053+.435*Math.tan(pitch));triangle.closePath()
    emit(green,new THREE.ExtrudeGeometry(triangle,{depth:.044,bevelThickness:.004,
      bevelSize:.004,bevelSegments:1}),blue,[s*.846,0,0],[0,s*PI/2,0])
    board([s*.898,1.148,0],.202,.061,.031,honey,[0,s*PI/2,PI/2],1)
    for(const side of [-1,1]) {
      board([s*.962,ridge-.157,side*.273],.658,.082,.075,honey,
        [0,s*PI/2,s*side*pitch],3)
      post(iron,steel,[s*.994,1.064,side*.451],[s*1.006,1.064,side*.451],.012,.01,7)
    }
    board([0,1.028,s*.524],1.901,.085,.076,bark,[0,s===1?0:PI,0],5)
    board([0,1.184,s*.268],1.924,.042,.624,dark,[s*pitch,0,0])
  }

  // Each clay shingle has a rounded drip nose, a darker underside and a lighter
  // burnished edge. Three staggered courses cover the wooden roof.
  const clay=['#9d3f2a','#a4412b','#b85230','#8a392d','#b84f2d','#993c2a']
  function shingle(x,s,row,width) {
    const c=col(clay[Math.floor(rand()*clay.length)])
    const reach=.64-.195*row+(rand()-.5)*.018
    const len=row===2?.262:.254
    const tip=.036+rand()*.012
    const at=transform([x,ridge,0],[s*pitch,0,0])
    const points=[[-.465,0],[.465,0],[.489,.016],[.489,len-tip],
      [.427,len-tip*.45],[.21,len-tip*.1],[0,len],[-.21,len-tip*.1],
      [-.427,len-tip*.45],[-.489,len-tip],[-.489,.016]]
    const pos=(i,j)=>{
      const [a,b]=points[i],f=j===0||j===3?.955:1
      const z=reach-len+(b-len*.5)*f+len*.5
      return at(a*width*f,.015+[0,.006,.027,.034][j]+row*.01+.109*b,s*z)
    }
    for(let k=0;k<2;k++) {
      const dx=(rand()-.5)*width*.73, start=.077+rand()*.061
      const length=.032+rand()*.052
      const light=c.clone().multiplyScalar(k?.92:1.19)
      grid(trim,4,1,(u,v)=>{
        const b=start+length*u
        const px=dx+.0016*sin(k*5+u*3)+(v-.5)*.006*(.05+sin(u*PI))
        return [at(px,.05+row*.01+.109*b,s*(reach-len+(b-len*.5)*.955+len*.5)),light]
      })
    }
    grid(tile,11,3,(u,v,i,j)=>[pos(i,j),c.clone().multiplyScalar([.46,.55,.87,1.14][j])],true,s>0)
    for(const j of [0,3]) {
      const p=[],uv=[]
      for(let k=1;k<10;k++) for(const id of (j===3)===(s===1)?[0,k+1,k]:[0,k,k+1]) {
        p.push(...pos(id,j));uv.push(.5+points[id][0],points[id][1]/len)
      }
      const g=new THREE.BufferGeometry()
      g.setAttribute('position',new THREE.Float32BufferAttribute(p,3))
      g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
      emit(tile,g,(a,y,z)=>c.clone().multiplyScalar(j===0?.47:.76+.33*clamp((abs(z)-reach*.88+.21)/.22)))
    }
  }
  for(const s of [-1,1]) for(let r=0;r<3;r++) {
    const count=r===1?11:10
    for(let i=0;i<count;i++) {
      const slim=r===1 && (i===0 || i===10)
      const x=.204*(i-(count-1)*.5)+(slim?(i===0?.051:-.051):0)
      shingle(x,s,r,slim?.102:.204)
    }
  }
  board([0,ridge+.026,0],2.03,.022,.172,'#793523',[0,0,0],0,tile)
  for(let i=0;i<10;i++) {
    const x=(i-4.5)*.204
    const g=new THREE.CylinderGeometry(.087,.101,.22,11,3,false,0,PI)
    const c=tint('#9d4129',.09)
    emit(tile,g,(x,y,z)=>c.clone().multiplyScalar(.92+.22*y/.11+.08*cos(z*71)),
      [x,ridge+.035,0],[0,0,PI/2])
  }
  return done()
}
