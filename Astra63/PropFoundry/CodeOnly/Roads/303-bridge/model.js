import * as THREE from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// 둑길 나무계단 | centred on the lower ground plane. Climb from +Z towards -Z.
// Seven 320 mm goings and 180 mm rises. Entry Z=1.12, exit Z=-1.12 at Y=1.26.
// Timber width 1.62 m, posts 1.68 m apart on centre. Set into a 29.36 degree bank.
export const view=[.79,.62,1]
const V=(...a)=>new THREE.Vector3(...a),C=x=>new THREE.Color(x)
const PI=Math.PI, tau=2*PI, {sin,cos}=Math, lerp=THREE.MathUtils.lerp

function paint(w,h,fn) {
  if(typeof document==='undefined') return null
  const canvas=document.createElement('canvas')
  canvas.width=w; canvas.height=h
  fn(canvas.getContext('2d'),w,h)
  const tex=new THREE.CanvasTexture(canvas)
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping
  tex.anisotropy=4
  tex.colorSpace=THREE.SRGBColorSpace
  return tex
}

function boards(ctx,w,h) {
  let seed=303
  const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  ctx.fillStyle='#efd8ba'
  ctx.fillRect(0,0,w,h)
  const eyes=[[116,163,32,12],[723,66,41,18],[932,297,29,11],[351,402,23,13],[574,220,14,6],[101,348,19,8]]
  for(let i=0;i<470;i++) {
    const a=r()*w, b=r()*(h+64)-32, l=32+r()*670, width=r()**3*15+1
    const y=x=>{
      let d=0
      for(const [qx,qy,rx,ry] of eyes) {
        const dx=(x-qx)/rx,dy=(b-qy)/ry
        d+=Math.sign(dy)*ry*1.4*Math.exp(-.28*dx*dx-.26*dy*dy)
      }
      return b+d+3*sin(x*.019+b*.075)+2*cos(x*.045+b*.5)+6*sin(x*.009+b*.012)
    }
    ctx.globalAlpha=.14+.62*r()
    ctx.fillStyle=['#956744','#b48960','#fff9d5','#d8b990','#e7bc84','#ffebc3','#825138'][i%7]
    for(const dx of [0,-w]) {
      ctx.beginPath()
      for(let j=0;j<=26;j++)ctx.lineTo(a+l*j/26+dx,y(a+l*j/26+dx))
      for(let j=26;j>=0;j--)ctx.lineTo(a+l*j/26+dx,y(a+l*j/26+dx)+width*sin(PI*j/26))
      ctx.fill()
    }
  }
  for(const [x,y,rx,ry] of eyes) {
    for(let i=3;i>=1;i--) {
      ctx.beginPath()
      ctx.ellipse(x,y,rx*i/3,ry*i/3,-.08,0,tau)
      ctx.fillStyle=['','#6a4933','#997356','#e3b288'][i]
      ctx.strokeStyle='#815739';ctx.lineWidth=1.7
      ctx.globalAlpha=.61
      ctx.fill();ctx.stroke()
    }
  }
}

function bark(ctx,w,h) {
  ctx.fillStyle='#ecd1aa';ctx.fillRect(0,0,w,h)
  ctx.translate(w*.54,h*.39)
  for(let i=1;i<=16;i++){
    ctx.beginPath()
    for(let j=0;j<=68;j++) {
      const a=tau*j/68,r=i*14+2*sin(a*4+i*.51)+1.4*cos(a*7+3.2)
      ctx.lineTo(cos(a)*r*1.04,sin(a)*r)
    }
    ctx.strokeStyle=i%3?'#c89a73':'#b08055'
    ctx.lineWidth=i%2?2.8:1.4;ctx.stroke()
  }
  for(const a of [.33,1.63,3.66,4.79]) {
    ctx.beginPath()
    ctx.moveTo(cos(a)*61,sin(a)*61)
    ctx.lineTo(cos(a+.023)*146,sin(a+.023)*146)
    ctx.lineTo(cos(a-.024)*156,sin(a-.024)*156)
    ctx.fillStyle='#78553a';ctx.fill()
  }
}

function cords(ctx,w,h) {
  ctx.fillStyle='#c69f6a';ctx.fillRect(0,0,w,h)
  for(let i=-3;i<4;i++) {
    ctx.beginPath()
    ctx.moveTo(w*i,0);ctx.lineTo(w*(i+1),h)
    for(const [width,col] of [[.71,'#f7d49a'],[.44,'#fff2be'],[.17,'#fff6db']]) {
      ctx.lineWidth=width*w;ctx.strokeStyle=col;ctx.stroke()
    }
  }
}

function grid(w,h,fn,wrap=false) {
  const g=new THREE.BufferGeometry(),pos=[],uv=[],col=[],ix=[]
  for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
    const [p,c,u=i/w,v=j/h]=fn(i/w,j/h,i,j)
    pos.push(p.x,p.y,p.z);col.push(c.r,c.g,c.b);uv.push(u,v)
    if(j<h&&i<w){
      const a=j*(w+1)+i
      ix.push(a,a+1,a+w+1,a+1,a+w+2,a+w+1)
    }
  }
  for(const [key,data,n] of [['position',pos,3],['uv',uv,2],['color',col,3]])g.setAttribute(key,new THREE.Float32BufferAttribute(data,n))
  g.setIndex(ix);g.computeVertexNormals()
  if(wrap) {
    const attr=g.attributes.normal
    for(let j=0;j<=h;j++){
      const k=j*(w+1)
      const normal=V().fromBufferAttribute(attr,k).add(V().fromBufferAttribute(attr,k+w)).normalize()
      attr.setXYZ(k,normal.x,normal.y,normal.z);attr.setXYZ(k+w,normal.x,normal.y,normal.z)
    }
  }
  return g
}

export function createProp() {
  const root=new THREE.Group(),bins=new Map()
  root.name='Bank steps'
  const material=(name,roughness,map=null,metalness=0)=>new THREE.MeshStandardMaterial({name,map,metalness,roughness,vertexColors:true})
  const wood=material('Hand hewn red cedar',.86,paint(1024,512,boards))
  const end=material('Salt checked cut grain',.88,paint(256,256,bark))
  const hemp=material('Three ply hemp hawser',.84,paint(64,64,cords))
  const iron=material('Blue grey galvanised steel',.52,null,.44)
  const groove=material('Splits and recessed mortises',.91)
  const add=(m,g,c)=>{
    if(c) {
      const color=C(c),arr=[]
      for(let j=0;j<g.attributes.position.count;j++)arr.push(color.r,color.g,color.b)
      g.setAttribute('color',new THREE.Float32BufferAttribute(arr,3))
    }
    if(!bins.has(m))bins.set(m,[])
    bins.get(m).push(g.index?g.toNonIndexed():g)
  }
  const pin=(p,dir,r,col=0x516876)=>{
    const geo=new THREE.SphereGeometry(r,8,4)
    geo.scale(1,.42,1)
    geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),dir))
    add(iron,geo.translate(p.x,p.y,p.z),col)
  }
  const beam=(a,b,H,D,tone,index,wear=false)=>{
    const shift=sin(index*7.76),h=H*.5,d=D*.5,k=Math.min(.013,H*.15,D*.15)
    const dir=b.clone().sub(a),L=dir.length()
    const rotation=new THREE.Quaternion().setFromUnitVectors(V(1,0,0),dir.normalize())
    const outer=[[h,-d+k],[h,d-k],[h-k,d],[-h+k,d],[-h,d-k],[-h,-d+k],[-h+k,-d],[h-k,-d]]
    const at=(j,t)=>{
      const [y,z]=outer[j%8]
      const edge=(t===0||t===1)?k*.54:0
      return V(L*t+cos((j%8)*2.4+index)*edge*.8,y-Math.sign(y)*edge+.0023*sin(t*7+z*6+index),
        z-Math.sign(z)*edge+.003*cos(t*4+index)).applyQuaternion(rotation).add(a)
    }
    const samples=[0,k/L,.15,.34,.5,.72,.923,1-k/L,1]
    for(let j=0;j<8;j++){
      add(wood,grid(1,samples.length-1,(u,v,i,s)=>{
        const t=samples[s],fade=1-Math.pow(Math.abs(t-.5)*2,6)
        const tint=C(tone).multiplyScalar((.72+.28*fade)*[1.03,1.27,1,.82,.64,.76,.83,1][j])
        if(wear&&j===0)tint.lerp(C(0xfbd493),.17*fade)
        return [at(j+i,t),tint,t*L*.48+.441*shift,index*.28+.12*j+u*(j%2?.021:.22)]
      }))
    }
    for(const s of [0,1]){
      add(end,grid(8,1,(u,v,i)=>{
        const idx=s?i:8-i
        const p=at(idx,s),[y,z]=outer[idx%8]
        const ctr=V(L*s,.0023*sin(s*7+index),.003*cos(s*4+index)).applyQuaternion(rotation).add(a)
        return [p.lerp(ctr,v),C(tone).lerp(C(0xe4ad71),.28),.5+y*(1-v)/H,.5+z*(1-v)/D]
      }))
    }
  }
  // Cut both stringers from solid boards with a seat under every tread.
  for(const side of [-1,1]){
    const stringer=new THREE.Shape()
    stringer.moveTo(-1.099,.01)
    for(let j=0;j<7;j++){
      stringer.lineTo(-1.099+.32*j,.071+.18*j)
      stringer.lineTo(j===6?1.10:-1.099+.32*(j+1),.071+.18*j)
    }
    stringer.lineTo(1.10,.935)
    stringer.lineTo(-.52,.01);stringer.closePath()
    const geo=new THREE.ExtrudeGeometry(stringer,{depth:.165,bevelThickness:.009,bevelSize:.008,bevelSegments:1})
    const {uv,position:p}=geo.attributes,colors=[]
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i)
      uv.setXY(i,(x+y*.5625)*.31+(side+1)*.32,(y-x*.5625)*.93)
      const color=C(0x905337).multiplyScalar(.69+.29*THREE.MathUtils.smoothstep(y-x*.5625,.32,.60))
      colors.push(color.r,color.g,color.b)
    }
    geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3))
    add(wood,geo.rotateY(PI*.5).translate(side*.672-.0825,0,0))
  }
  const hues=[0xd18a51,0xc2804c,0xe2a263,0xc5783f,0xcf884f,0xc8854d,0xd69359]
  for(let i=0;i<7;i++){
    const y=.18*(i+1),z=.96-.32*i
    for(let j=0;j<2;j++){
      const k=i*2+j,cz=z+.079-j*.159,offset=.004*cos(k*19.1)
      beam(V(-.81+offset,y-.05,cz),V(.81+offset,y-.05,cz),.10,.151,hues[(k*3)%7],k,true)
      for(const s of [-1,1]) {
        const p=V(s*(.67+.022*sin(k*3.2)),y+.001,cz+.014*cos(k*5.1))
        pin(p,V(0,1,0),.017)
      }
      if(k%3!==1){
        const s=k%2?1:-1
        const len=.066+.018*(k%6)
        add(groove,grid(1,4,(u,t)=>{
          const x=s*(.8-len*t)
          const h=.0023*sin((x+.81)*7/1.62+k)
          const w=.007*(1-t*.96)
          return [V(x,y+h+.0008,cz+.011+(u-.5)*s*w+.007*cos(8*t+k)),C(0x7d4428)]
        }))
      }
    }
  }
  const ring=(x,y,z,rows,mat,tone,n=14,seed=0)=>{
    add(mat,grid(n,rows.length-1,(u,v,i,j)=>{
      const [offset,rad,shade]=rows[j],a=tau*u
      const wobble=mat===wood?.002*sin(3*a+seed)+.0015*sin(7*a+2*v):0
      return [V(x+(rad+wobble)*sin(a),y+offset,z+(rad+wobble)*cos(a)),
        C(tone).multiplyScalar(shade),offset*.63+.48*seed,u*.61]
    },true))
  }
  const sleeve=(x,y,z,h,r)=>{
    ring(x,y,z,[[-h*.5,r-.012,.58],[-h*.46,r-.003,.76],[-h*.36,r,1.07],[h*.36,r,1],
      [h*.46,r-.003,1.28],[h*.5,r-.012,.86]],iron,0x486371)
    pin(V(x+Math.sign(x)*r,y,z),V(Math.sign(x),0,0),Math.min(.019,h*.27),0x92a799)
    pin(V(x,y,z+r),V(0,0,1),Math.min(.019,h*.27),0x92a799)
  }
  const rope=(points,r,steps,tone=0xeac287)=>{
    const curve=new THREE.CatmullRomCurve3(points)
    const g=new THREE.TubeGeometry(curve,steps,r,9,false)
    const {uv}=g.attributes
    for(let j=0;j<uv.count;j++)uv.setXY(j,uv.getX(j)*curve.getLength()/(1.37*r),uv.getY(j)*3)
    add(hemp,g,tone)
  }
  // Pegged braces carry the high end when only the upper bank has settled.
  beam(V(-.845,.205,-.975),V(.845,.205,-.975),.137,.124,0x995632,33)
  beam(V(-.846,1.013,-.965),V(.846,1.013,-.965),.134,.138,0x94502e,35)
  beam(V(-.78,.211,-1.076),V(.78,1.016,-1.076),.114,.081,0x9d613a,37)
  for(const t of [.04,.96])pin(V(-.78+1.56*t,.211+.805*t,-1.117),V(0,0,-1),.023)
  for(const s of [-1,1]){
    const x=.84*s
    for(let j=0;j<3;j++){
      const z=.96-j*.96,y=.18+.54*j,H=y+.864
      const base=j===1?y-.273:0
      ring(x,base,z,[[0,.073,.46],[.015,.087,.63],[.092,.087,.76],[H-base-.82,.081,.87],
        [H-base-.455,.079,.88],[H-base-.146,.077,1.01],[H-base-.025,.079,1],[H-base-.008,.077,1.17],
        [H-base,.068,1.26]],wood,0xb57543,16,j*.8+s)
      add(end,grid(16,1,(u,t)=>[V(x+.068*(1-t)*sin(u*tau),H,z+.068*(1-t)*cos(u*tau)),
        C(0xdea867),.5+.48*(1-t)*sin(u*tau),.5+.48*(1-t)*cos(u*tau)],true))
      add(end,grid(16,1,(u,t)=>[V(x-.073*(1-t)*sin(u*tau),base,z+.073*(1-t)*cos(u*tau)),
        C(0x734528),.5+.48*(1-t)*sin(u*tau),.5+.48*(1-t)*cos(u*tau)],true))
      sleeve(x,y-.105,z,.095,.091)
      sleeve(x,H-.073,z,.050,.085)
      if(j===2)sleeve(x,.206,z,.085,.092)
      const upper=y+.684
      for(let i=0;i<3;i++){
        const coil=[]
        for(let k=0;k<=16;k++){
          const a=tau*k/16
          coil.push(V(x+.093*sin(a),upper+(i-1)*.038+.006*sin(a+i*.2),z+.093*cos(a)))
        }
        rope(coil,.020,18,i===1?0xeac692:0xd7af7e)
      }
      sleeve(x,y+.331,z,.056,.086)
      for(const side of [-1,1]) {
        if(j===0&&side===1||j===2&&side===-1)continue
        pin(V(x,y+.331,z+side*.087),V(0,0,side),.032,0x343e43)
      }
      if(j!==1){
        const tail=[V(x+.081*s,upper+.04,z),V(x+.115*s,upper+.026,z+.008),
          V(x+.117*s,upper-.045,z-.017),V(x+.09*s,upper-.095,z-.046),
          V(x+.138*s,upper-.166,z-.054)]
        rope(tail,.017,11,0xe0ae72)
        const last=tail[4]
        pin(last,V(.7*s,-1,.2).normalize(),.018,0x66513d)
      }
    }
    for(let j=0;j<2;j++) {
      for(const higher of [true,false]){
        const path=[]
        for(let k=0;k<=12;k++) {
          const t=k/12
          const y=.18+(j+t)*.54+(higher?.684:.331)-(higher?.101:.126)*4*t*(1-t)
          path.push(V(x,y,.96-j*.96-.071-.818*t))
        }
        rope(path,higher?.026:.018,18,higher?0xffd899:0xc89d63)
      }
    }
  }
  for(const [mat,parts] of bins) {
    const obj=new THREE.Mesh(mergeGeometries(parts),mat)
    obj.name=mat.name
    root.add(obj)
  }
  return root
}
