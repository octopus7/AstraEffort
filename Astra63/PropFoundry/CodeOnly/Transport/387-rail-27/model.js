import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export const view = [.966,.494,1]
export function createProp() {
  const model = new THREE.Group(), buckets = new Map()
  const V = (x,y,z) => new THREE.Vector3(x,y,z), signs = [-1,1], pi = Math.PI
  let state = 9836
  const rand = () => ((state = (Math.imul(state,1664525)+1013904223)>>>0)/4294967296)
  const material = (name,color,metalness=.05,roughness=.7,map=null) =>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,map})
  function put(m,g,x=0,y=0,z=0,rx=0,ry=0,rz=0) {
    if(rx || ry || rz) g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz)))
    g.translate(x,y,z)
    if(!buckets.has(m)) buckets.set(m,[])
    buckets.get(m).push(g.index ? g.toNonIndexed() : g)
  }
  // Single-cut edge bevels leave full flat planes for the painted surfaces.
  function block(w,h,d,b) {
    if(!b) return new THREE.BoxGeometry(w,h,d)
    b=Math.min(b,w*.47,h*.47,d*.47)
    const r=[w/2,h/2,d/2], points=[], uvs=[]
    const p=(s,k)=>s.map((v,i)=>v*(r[i]-(i===k?0:b)))
    const face=(a,u,v,l)=>{
      const n=V(...u).sub(V(...a)).cross(V(...v).sub(V(...a)))
      const axis=[Math.abs(n.x),Math.abs(n.y),Math.abs(n.z)]
      const j=axis.indexOf(Math.max(...axis)), t=j===0?2:0, f=j===1?2:1
      const vs=l?[a,u,v,a,v,l]:[a,u,v]
      if(n.dot(V(...a))<0) vs.reverse()
      for(const pt of vs){points.push(...pt); uvs.push(pt[t]/(r[t]*2)+.5,pt[f]/(r[f]*2)+.5)}
    }
    for(let i=0;i<3;i++) for(const a of signs){
      const j=(i+1)%3,k=(i+2)%3
      const s=(y,z)=>{const t=[]; t[i]=a;t[j]=y;t[k]=z;return t}
      face(p(s(-1,-1),i),p(s(1,-1),i),p(s(1,1),i),p(s(-1,1),i))
      for(const u of signs){
        const m=s(u,-1), n=s(u,1)
        face(p(m,i),p(m,j),p(n,j),p(n,i))
      }
    }
    for(const x of signs)for(const y of signs)for(const z of signs){
      const s=[x,y,z];face(p(s,0),p(s,1),p(s,2))
    }
    const g=new THREE.BufferGeometry()
    g.setAttribute('position',new THREE.Float32BufferAttribute(points,3))
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2))
    g.computeVertexNormals()
    return g
  }
  const box=(m,x,y,z,w,h,d,b=0,rx=0,ry=0,rz=0)=>put(m,block(w,h,d,b),x,y,z,rx,ry,rz)
  function span(m,a,b,g){
    const start=V(...a), end=V(...b), axis=end.clone().sub(start)
    g.scale(1,axis.length(),1)
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),axis.normalize()))
    const c=start.lerp(end,.5);put(m,g,c.x,c.y,c.z)
  }
  const bar=(m,a,b,w,d)=>span(m,a,b,block(w,1,d))
  const rod=(m,a,b,r,n=10,rEnd=r)=>span(m,a,b,new THREE.CylinderGeometry(rEnd,r,1,n))
  const xpin=(m,x,y,z,r,h,n=12)=>rod(m,[x-h/2,y,z],[x+h/2,y,z],r,n)
  const zpin=(m,x,y,z,r,h,n=12)=>rod(m,[x,y,z-h/2],[x,y,z+h/2],r,n)
  const ypin=(m,x,y,z,r,h,n=12)=>put(m,new THREE.CylinderGeometry(r,r,h,n),x,y,z)
  const hoop=(m,x,y,z,r,t,rx=0,ry=0,sx=1,sy=1,n=16)=>
    put(m,new THREE.TorusGeometry(r,t,6,n).scale(sx,sy,1),x,y,z,rx,ry)
  function pipe(m,coords,r,n=14){
    const path=new THREE.CatmullRomCurve3(coords.map(v=>V(...v)))
    put(m,new THREE.TubeGeometry(path,n,r,7,false))
  }
  function spun(m,x,y,z,profile,along,n=24){
    const lathe=new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),n)
    put(m,lathe,x,y,z,along==='z'?pi/2:0,0,along==='x'?-pi/2:0)
  }

  // Grain, chatter, knots and edge rub concentrated at plank arrises.
  function woodgrain(offset){
    if(typeof document==='undefined') return null
    const c=document.createElement('canvas');c.width=1024;c.height=96
    const ctx=c.getContext('2d')
    ctx.fillStyle='#e8e6e4';ctx.fillRect(0,0,1024,96)
    for(let i=0;i<620;i++){
      const x=rand()*1124-100,y=rand()*96, len=4+rand()**2*280
      ctx.strokeStyle=rand()<.44?'rgba(255,249,225,.57)':'rgba(54,35,28,.12)'
      ctx.lineWidth=.3+rand()*1.28;ctx.beginPath();ctx.moveTo(x,y)
      ctx.bezierCurveTo(x+len*.4,y+rand()*2,x+len*.8,y-rand()*3,x+len,y+rand()*2-1);ctx.stroke()
    }
    for(let i=0;i<4;i++){
      const x=rand()*1024,y=rand()*96
      for(let j=0;j<5;j++){
        ctx.beginPath();ctx.ellipse(x,y,4+j*4,1+j*1.6,.03,0,2*pi);ctx.strokeStyle='rgba(52,33,21,.16)';ctx.stroke()
      }
    }
    const shade=ctx.createLinearGradient(0,0,0,96)
    shade.addColorStop(0,'rgba(60,42,28,.37)');shade.addColorStop(.08,'rgba(53,43,32,0)')
    shade.addColorStop(.9,'rgba(255,249,219,0)');shade.addColorStop(1,'rgba(255,249,219,.54)')
    ctx.fillStyle=shade;ctx.fillRect(0,0,1024,96)
    const map=new THREE.CanvasTexture(c)
    map.wrapS=THREE.RepeatWrapping;map.offset.x=offset
    map.anisotropy=4;map.colorSpace=THREE.SRGBColorSpace;return map
  }
  function boards(name,colors) {
    const grain=[woodgrain(0),woodgrain(.33),woodgrain(.71)]
    return colors.map((c,i)=>material(name+' '+(i+1),c,.02,.8,grain[i%grain.length]))
  }

  const iron=material('Oil-blackened wrought iron',0x303c43,.49,.47)
  const steel=material('Forged steel edges',0x66727a,.52,.41)
  const bright=material('Scoured wheel tyres',0xb8bcba,.75,.29)
  const oxide=material('Weathered axle forgings',0x68463b,.37,.67)
  const dark=material('Recesses and old grease',0x1c262e,.2,.71)
  const bronze=material('Oiled bronze closures',0xc08a4b,.55,.4)
  const ivory=material('Ivory brake markings',0xede0bf,.13,.54)
  const beam=material('Painted frame channels',0x325654,.26,.56)
  const vermilion=material('Vermilion buffer plank',0xa54930,.14,.61)
  const rivet=(x,y,z,r=.021,m=steel)=>zpin(m,x,y,z,r,.024,6)

  // X along track. Wheel treads at ground, centred over the two rails
  // at 1.435 m clear gauge. Buffer axes 1.02 m above running surface.
  function runningGear(L,axle) {
    const R=.475
    for(const s of signs){
      box(beam,0,1.031,s*.994,L*2,.258,.142,.017)
      for(const y of [.92,1.145]) box(iron,0,y,s*1.009,L*2,.032,.163,.005)
      box(iron,0,1.015,s*.34,L*2,.205,.124)
      bar(iron,[0,.994,s*.32],[L-.23,.994,s*.97],.09,.091)
      bar(iron,[0,.994,s*.32],[-L+.23,.994,s*.97],.09,.091)
      for(const x of [-axle,0,axle]) box(iron,x,1.06,s*.577,.125,.154,.84)
      // Tie plates at headstocks and through bolts.
      for(const u of signs){
        box(iron,u*(L-.14),1.035,1.075*s,.268,.198,.025,.007)
        for(const t of signs)for(const y of [.98,1.09])rivet(u*(L-.14+t*.083),y,1.094*s)
      }
    }
    for(const u of signs) {
      const x=u*axle
      zpin(iron,x,R,0,.087,2.165)
      for(const s of signs){
        const z=.754*s
        // Separate tyre, rolled lip, recessed wheel web, hub and spindle.
        spun(bright,x,R,z,[[.422,-.068],[.46,-.068],[R,-.055],[R,.055],[.46,.068],[.422,.068],[.422,-.068]],'z',32)
        zpin(iron,x,R,z,.43,.086,28)
        zpin(dark,x,R,z+.046*s,.36,.015,28)
        zpin(steel,x,R,z+.06*s,.167,.121,16)
        for(let j=0;j<8;j++){
          const c=Math.cos(j*pi/4),d=Math.sin(j*pi/4)
          bar(iron,[x+c*.13,R+d*.13,z+.061*s],[x+c*.396,R+d*.396,z+.061*s],.058,.032)
        }
        // Horn guides, keeper strap and rounded oil-box cover.
        for(const t of signs) {
          bar(iron,[x+t*.15,.305,.946*s],[x+t*.395,.958,.946*s],.106,.085)
          box(steel,x+t*.155,.535,.968*s,.044,.495,.086)
        }
        box(iron,x,.285,.973*s,.402,.061,.116,.011)
        box(iron,x,.493,1.044*s,.294,.307,.242,.032)
        box(beam,x,.492,1.177*s,.246,.203,.058,.019)
        box(steel,x,.591,1.191*s,.266,.032,.095,.006)
        rivet(x,.474,1.208*s,.051,bronze)
        for(const t of signs)rivet(x+t*.157,.284,1.039*s,.023)
        // Stacked semi-elliptic steel springs with stirrups.
        for(let j=0;j<4;j++){
          const w=.655-j*.104, y=.78-j*.033
          for(const t of signs){
            const a=[x,y,1.057*s],b=[x+w*t*.52,y+w*.031,1.057*s],c=[x+w*t,y+w*.137,1.057*s]
            bar(j%2?iron:steel,a,b,.028,.095);bar(j%2?iron:steel,b,c,.028,.095)
          }
        }
        box(iron,x,.732,1.077*s,.145,.175,.144,.009)
        for(const t of signs) {
          const q=x+t*.653
          bar(iron,[q,.837,1.084*s],[q+t*.075,1.058,1.084*s],.095,.082)
          rivet(q,.861,1.133*s,.042,steel)
          rivet(q+t*.062,1.043,1.133*s,.03)
        }
        // Brake block on the inside of each wheel.
        bar(oxide,[x-u*.50,.354,.765*s],[x-u*.475,.642,.765*s],.066,.125)
        bar(iron,[x-u*.478,.411,.85*s],[x-u*.649,.922,.85*s],.056,.059)
        bar(steel,[x-u*.478,.411,.85*s],[0,.601,.85*s],.036,.032)
      }
    }
    for(const s of signs){
      for(const t of signs)bar(iron,[t*.259,.927,1.013*s],[0,.57,1.013*s],.067,.065)
      zpin(steel,0,.58,1.08*s,.073,.212)
      const hand=L*.78
      bar(steel,[0,.58,1.189*s],[hand*s,.811,1.189*s],.047,.042)
      bar(ivory,[(hand-.26)*s,.777,1.189*s],[(hand+.11)*s,.827,1.189*s],.065,.05)
      box(iron,(hand-.235)*s,.796,1.223*s,.052,.386,.038,.006)
      rivet(0,.58,1.196*s,.032,bronze)
    }
    for(const u of signs){
      box(vermilion,u*(L+.085),1.012,0,.17,.287,2.414,.023)
      for(const s of signs){
        const z=s*.872
        box(iron,u*(L+.18),1.02,z,.05,.278,.359,.018)
        rod(iron,[(L+.202)*u,1.02,z],[(L+.442)*u,1.02,z],.137,14,.105)
        xpin(steel,u*(L+.464),1.02,z,.079,.166,16)
        xpin(steel,u*(L+.453),1.02,z,.114,.039,18)
        xpin(iron,u*(L+.56),1.02,z,.217,.066,24)
        xpin(steel,u*(L+.596),1.02,z,.2,.02,24)
        for(const a of signs) for(const t of signs)
          xpin(steel,u*(L+.212),1.02+t*.098,z+a*.137,.022,.031,6)
      }
      box(iron,u*(L+.179),1.011,0,.068,.206,.348,.016)
      xpin(steel,u*(L+.26),1.011,0,.062,.207)
      pipe(iron,[[u*(L+.31),1.025,0],[u*(L+.407),.96,0],[u*(L+.46),1.04,0]],.039,8)
      hoop(oxide,(L+.389)*u,.895,0,.084,.024,0,0,.87,1.38,12)
      hoop(steel,(L+.389)*u,.718,0,.079,.021,0,pi/2,.85,1.48,12)
    }
  }

  // Four nested tiers of unpeeled sawlogs between removable stakes.
  model.name='Bunk flat wagon laden with sawlogs'
  runningGear(3.906,2.364)
  const deck=boards('Rough oak decking',[0xa86d43,0x9e633d,0xb37847])
  const paint=material('Forest green stanchions',0x255550,.22,.5)
  const tip=material('Ochre stake tips',0xe2a44e,.18,.61)
  const strap=material('Galvanised iron binder',0x797773,.47,.51)
  const patina=material('Blackened chain',0x444648,.52,.45)

  // Lengthwise clefts, bark scales, old trimmed branches, saw marks
  // and concentric earlywood/latewood on the open end grain.
  function surface(end){
    if(typeof document==='undefined')return null
    const c=document.createElement('canvas')
    c.width=end?384:1536;c.height=384
    const ctx=c.getContext('2d')
    const circle=(x,y,rx,ry,colour,stroke=false)=>{
      ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,pi*2)
      if(stroke){ctx.strokeStyle=colour;ctx.stroke()}else{ctx.fillStyle=colour;ctx.fill()}
    }
    if(end){
      ctx.fillStyle='#9a663c';ctx.fillRect(0,0,384,384)
      circle(192,192,187,187,'#edcc8f')
      const x=182+rand()*21,y=169+rand()*44
      circle(x,y,139+rand()*13,141,'#d49858')
      for(let j=0;j<23;j++){
        const r=j*6.67
        ctx.beginPath()
        for(let i=0;i<=72;i++){
          const a=pi*i/36,d=r*(1+.023*Math.cos(a*4)+.032*Math.sin(a*2))+.9*rand()
          ctx.lineTo(x+d*Math.cos(a),y+d*Math.sin(a))
        }
        ctx.strokeStyle=j%4===1?'#985f32':'rgba(142,76,45,.56)'
        ctx.lineWidth=1.46+rand()*2.16;ctx.stroke()
      }
      circle(x,y,9,9,'#895739')
      for(let j=0;j<6;j++){
        const a=rand()*2*pi
        ctx.beginPath()
        for(let i=0;i<=4;i++){
          const d=183-i*(j===0?31:14)
          ctx.lineTo(192+d*Math.cos(a)+rand()*6,192+d*Math.sin(a)+rand()*6)
        }
        ctx.strokeStyle='#654331';ctx.lineWidth=j===0?5:3;ctx.stroke()
      }
      for(let i=0;i<750;i++){
        ctx.fillStyle='rgba(247,224,159,.19)'
        ctx.fillRect(rand()*384,rand()*384,rand()*1.75,rand()*105)
      }
    } else {
      ctx.fillStyle='#84513b';ctx.fillRect(0,0,1536,384)
      for(let i=0;i<2900;i++){
        const x=rand()*1670-144,y=rand()*384, w=9+rand()**2*148,h=2+rand()*8
        ctx.fillStyle=['#583c2e','#714131','#85563a','#a16949','#90593e','#ae7551','#5d372a'][Math.floor(rand()*7)]
        ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+w*.3,y-h*.81);ctx.lineTo(x+w*.94,y-h*.5)
        ctx.lineTo(x+w,y);ctx.lineTo(x+w*.83,y+h*.31);ctx.lineTo(x+w*.18,y+h*.53);ctx.fill()
      }
      for(let i=0;i<2300;i++){
        const x=rand()*1710-174,y=rand()*384,w=26+rand()*192
        ctx.strokeStyle=rand()<.69?'rgba(51,28,22,.46)':'rgba(252,189,113,.36)'
        ctx.lineWidth=.5+rand()**2*2.9
        ctx.beginPath();ctx.moveTo(x,y)
        for(let j=1;j<=6;j++)ctx.lineTo(x+w*j/6,y+(rand()-.5)*5)
        ctx.stroke()
      }
      for(let j=0;j<11;j++){
        const x=rand()*1536,y=rand()*384,r=5+rand()*12
        circle(x,y,r*1.5,r,'#5f3929');circle(x,y,r*1.12,r*.88,'#93593b')
        circle(x,y,r*.68,r*.62,'#c58750');circle(x,y,r*.38,r*.32,'#84492f')
      }
    }
    const t=new THREE.CanvasTexture(c)
    t.wrapT=t.wrapS=THREE.RepeatWrapping
    t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t
  }
  const barkMaps=[surface(false),surface(false)]
  const bark=[0xe6cfba,0xffe4c9,0xf9f5ef,0xc5beb4,0xfff0cd].map(
    (v,i)=>material('Scaly pine bark '+(i+1),v,.01,.87,barkMaps[i%2]))
  const rings=[0xfde4bd,0xffeecd].map((v,i)=>material('Pine sapwood and heartwood '+(i+1),v,.01,.83,surface(true)))
  function log(y,z,index){
    const x0=-3.81+rand()*.339, x1=3.49+rand()*.358
    const n=15, segments=8, rad=.256+rand()*.01
    const shift=2*pi*rand(), taper=(rand()-.5)*.028
    const curve=rand()*.022
    const ring=[]
    for(let j=0;j<=segments;j++){
      const t=j/segments, verts=[]
      for(let i=0;i<n;i++){
        const a=shift+i*2*pi/n
        const r=rad+(t-.5)*taper+.006*Math.cos(a*5)+.006*Math.sin(a*3)+.008*(rand()-.5)
        const px=x0+(x1-x0)*t+((j===0||j===segments) ? .009*Math.sin(a*3) : 0)
        verts.push([px,y+curve*Math.sin(pi*t)+r*Math.cos(a),z+r*Math.sin(a)])
      }
      ring.push(verts)
    }
    const geometry=(v,tex)=>{
      const g=new THREE.BufferGeometry()
      g.setAttribute('position',new THREE.Float32BufferAttribute(v,3))
      g.setAttribute('uv',new THREE.Float32BufferAttribute(tex,2));g.computeVertexNormals()
      return g
    }
    const v=[], tex=[], u0=rand(), v0=rand()
    for(let j=0;j<segments;j++) for(let i=0;i<n;i++){
      for(const [k,l] of [[0,0],[0,1],[1,1],[0,0],[1,1],[1,0]]){
        v.push(...ring[j+k][(i+l)%n])
        tex.push(u0+(j+k)/segments,v0+(i+l)/n)
      }
    }
    put(bark[index%5],geometry(v,tex))
    for(const s of signs){
      const face=ring[s>0?segments:0],end=s>0?x1:x0
      const cap=[],uvs=[],phi=rand()*pi*2
      for(let i=0;i<n;i++){
        cap.push(end,y,z);uvs.push(.5,.5)
        for(const k of (s>0?[i,i+1]:[i+1,i])){
          const a=phi+2*pi*k/n
          cap.push(...face[k%n]);uvs.push(.5+.494*Math.cos(a),.5+.494*Math.sin(a))
        }
      }
      put(rings[(index+(s===1?1:0))%2],geometry(cap,uvs))
    }
  }
  for(let j=0;j<4;j++)for(let i=0;i<4-j%2;i++){
    log(1.629+j*.449,(i-(3-j%2)*.5)*.532,4*j+i)
  }
  for(let j=0;j<12;j++)
    box(deck[j%3],0,1.212,(j-5.5)*.203,8.107,.103,.2,.009)
  for(const s of signs){
    // Shallow truss below the solebar to span the longer wheelbase.
    box(paint,0,1.152,s*1.198,8.128,.139,.122,.011)
    for(const t of signs){
      bar(iron,[1.951*t,1.047,.49*s],[.812*t,.458,.49*s],.071,.073)
      box(steel,.812*t,.715,.49*s,.075,.582,.066)
      box(iron,.81*t,.465,.49*s,.141,.096,.103,.011)
    }
    xpin(iron,0,.457,.49*s,.037,1.628)
    for(const x of [-3.089,-1.024,1.024,3.089]){
      const z=s*1.143
      if(s===1)box(deck[1],x,1.314,0,.231,.117,2.445,.013)
      box(paint,x,2.034,z,.152,1.748,.143,.012)
      box(tip,x,2.851,z,.155,.194,.148,.009)
      box(iron,x,2.952,z,.172,.056,.163,.01)
      box(iron,x,1.212,s*1.181,.254,.419,.207,.023)
      box(steel,x,1.388,s*1.203,.265,.067,.199,.01)
      for(const y of [1.091,1.302])rivet(x,y,1.298*s,.029,bronze)
      for(const y of [1.462,2.768])rivet(x,y,1.222*s,.023)
    }
    for(const t of signs){
      box(iron,t*3.787,1.154,s*1.263,.29,.136,.045,.01)
      for(const x of [3.698,3.883])rivet(t*x,1.154,s*1.297,.026,steel)
      box(iron,t*3.955,1.351,s*.681,.129,.253,.386,.011)
      bar(iron,[t*4.043,1.212,s*.676],[t*3.952,1.461,s*.676],.076,.082)
    }
  }

  // Alternating links follow the shoulders of the upper logs. A screw
  // binder on each near side tightens the chain into eyes on the solebar.
  function chain(x){
    const p=[[1.446,1.231],[2.44,1.115],[2.64,1.088],[3.075,.815],[3.223,.655],[3.275,.518]]
    const path=new THREE.CatmullRomCurve3([
      ...p.map(([y,z])=>V(x,y,-z)),V(x,3.275,0),
      ...p.slice().reverse().map(([y,z])=>V(x,y,z))])
    const links=Math.round(path.getLength()/.105)
    for(let i=0;i<=links;i++){
      const p=path.getPointAt(i/links),d=path.getTangentAt(i/links)
      const g=new THREE.TorusGeometry(.045,.0135,4,8).scale(.76,1.597,1)
      g.rotateY(i%2?pi*.42:-pi*.11)
      g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d))
      put(i%2?strap:patina,g,p.x,p.y,p.z)
    }
    for(const s of signs){
      box(iron,x,1.149,s*1.255,.19,.195,.074,.019)
      rivet(x,1.124,1.305*s,.039)
      ypin(bronze,x,1.285,s*1.249,.049,.285,8)
      ypin(iron,x,1.359,s*1.249,.071,.079,6)
      xpin(steel,x,1.305,s*1.297,.022,.291,8)
    }
  }
  chain(-2.136);chain(2.136)

  for(const [m,gs] of buckets){
    const merged=mergeGeometries(gs)
    merged.computeBoundingSphere()
    const mesh=new THREE.Mesh(merged,m)
    mesh.name=m.name
    model.add(mesh)
  }
  return model
}
