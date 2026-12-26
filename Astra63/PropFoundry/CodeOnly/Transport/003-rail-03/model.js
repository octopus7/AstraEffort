import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export const view = [.729,.495,1]
export function createProp() {
  const model = new THREE.Group(), buckets = new Map()
  const V = (x,y,z) => new THREE.Vector3(x,y,z), signs = [-1,1], pi = Math.PI
  let state = 783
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
  const beam=material('Painted frame channels',0x484641,.26,.56)
  const vermilion=material('Vermilion buffer plank',0xa74a33,.14,.61)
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

  // Seven-plank mineral wagon. The centre doors drop on three strap hinges;
  // at the tipping end the complete headboard swings from an upper trunnion.
  model.name='Seven plank coal wagon'
  const plank=boards('Weathered iron red deal',[0xb75139,0xb95538,0xcd6244,0xac4733,0xc15939,0xd16d47])
  const ironwork=material('Blued door straps',0x35454a,.36,.51)
  const cap=material('Polished gate iron',0x768088,.52,.36)
  const dust=material('Coal dust',0x222b36,.06,.84)
  runningGear(2.58,1.474)
  box(oxide,0,1.198,0,5.46,.098,2.372,.015)
  const base=1.25, pitch=.184, top=base+pitch*7
  for(const s of signs){
    for(let i=0;i<7;i++){
      const y=base+pitch*(i+.5)
      for(const t of signs)
        box(plank[(i*5+(s+1)+(t+1))%6],t*1.728,y,s*1.12,1.846,.182,.103,.009)
      box(plank[(i+2)%5],0,y,s*1.12,1.572,.182,.103,.009)
      box(plank[(i+3)%6],2.675*s,y,0,.116,.182,2.335,.009)
    }
    box(ironwork,s*2.735,1.283,0,.057,.1,2.394,.008)
    box(ironwork,s*2.692,top+.021,0,.144,.072,2.418,.009)
    for(const t of signs){
      const z=1.19*s
      box(ironwork,t*2.598,1.917,z,.256,1.382,.055,.009)
      box(ironwork,t*2.746,1.917,1.099*s,.054,1.382,.205,.008)
      box(ironwork,t*.87,1.824,z,.135,1.574,.079,.011)
      box(ironwork,t*1.814,1.874,z,.083,1.373,.039,.005)
      box(ironwork,t*1.721,top+.021,s*1.137,1.865,.067,.152,.008)
      box(iron,t*.867,1.287,1.224*s,.172,.125,.068,.006)
      bar(ironwork,[t*.884,1.322,1.222*s],[t*2.597,top-.056,1.222*s],.11,.046)
      for(let j=0;j<7;j++){
        const y=base+(j+.5)*pitch
        rivet(t*2.566,y,1.222*s)
        if(j%2===0){
          rivet(t*.875,y,1.239*s,.023,cap)
          rivet(t*1.814,y,1.217*s,.018)
          rivet(t*(.916+j*.277),y,1.251*s,.022,cap)
          xpin(steel,t*2.778,y,s*1.092,.022,.027,6)
        }
      }
      box(ironwork,2.753*t,1.909,s*.55,.056,1.328,.133,.009)
      for(let j=0;j<4;j++)xpin(steel,2.787*t,1.343+j*.367,s*.55,.024,.025,6)
      if(t===1){
        box(ironwork,2.766,top-.11,.55*s,.09,.356,.162,.009)
        box(ironwork,2.607,top-.012,1.189*s,.245,.259,.088,.012)
        zpin(cap,2.683,top+.08,1.19*s,.067,.19)
        zpin(iron,2.683,top+.08,1.29*s,.042,.03)
        xpin(iron,2.824,1.339,s*.55,.043,.143)
        bar(cap,[2.877,1.336,.55*s],[2.877,1.393,.91*s],.043,.047)
      }else{
        bar(ironwork,[2.791*t,1.354,.56*s],[2.791*t,top-.06,1.084*s],.043,.095)
      }
    }
    box(ironwork,0,top+.011,1.137*s,1.567,.074,.135,.009)
    for(const y of [1.308,2.472]) box(ironwork,0,y,s*1.192,1.562,.081,.064,.009)
    for(const x of [-.64,0,.64]){
      const h=x===0?.735:1.207
      box(ironwork,x,1.276+h*.5,s*1.203,.105,h,.065,.009)
      xpin(cap,x,1.259,1.253*s,.052,.275)
      xpin(iron,x,1.259,1.253*s,.06,.125)
      for(let j=0;j<(x===0?3:5);j++)rivet(x,1.427+j*.235,s*1.239,.022,cap)
    }
    for(const t of signs){
      box(iron,t*.69,2.354,1.256*s,.214,.09,.066,.012)
      zpin(bronze,t*.875,2.354,1.28*s,.049,.136)
      bar(cap,[t*.559,2.352,1.305*s],[t*1.137,2.352,1.305*s],.05,.043)
      rod(bronze,[t*1.109,2.367,1.305*s],[t*1.147,2.166,1.305*s],.029)
      hoop(oxide,t*1.149,2.133,1.304*s,.044,.012)
    }
    // Stirrup foothold below headstock.
    pipe(steel,[[2.549*s,1.024,1.085*s],[2.537*s,.64,1.157*s],[2.496*s,.595,1.169*s],[2.243*s,.595,1.169*s],[2.195*s,.642,1.159*s],[2.188*s,1.024,1.083*s]],.022)
    box(iron,2.365*s,.581,s*1.17,.341,.038,.169,.008)
  }
  zpin(iron,2.683,top+.08,0,.045,2.496)
  for(const s of signs) zpin(cap,2.683,top+.08,.55*s,.074,.224)

  // Continuous load under individual irregular, sharply cleaved coal lumps.
  const mineral=[0x252f3d,0x323b46,0x273039,0x384450,0x303743,0x1e2633].map(
    (color,i)=>material('Anthracite fracture '+(i+1),color,.19,.37+.045*(i%3)))
  const level=(x,z)=>2.405+.393*Math.max(0,1-(x/2.65)**2)*Math.max(0,1-(z/1.055)**2)
    +.044*Math.sin(x*3.9+.6)*Math.cos(z*1.7)
  const bed=new THREE.PlaneGeometry(5.27,2.199,23,11).rotateX(-pi/2)
  const vertices=bed.attributes.position
  for(let i=0;i<vertices.count;i++) vertices.setY(i,level(vertices.getX(i),vertices.getZ(i))+.045*rand())
  bed.computeVertexNormals();put(dust,bed)
  box(dust,0,1.78,0,5.266,1.053,2.19)
  for(let row=0;row<11;row++)for(let i=0;i<28;i++){
    const x=-2.457+i*.182+(rand()-.5)*.123,z=-.948+row*.19+(rand()-.5)*.097
    const radius=.092+rand()*.117, g=new THREE.IcosahedronGeometry(1,0)
    const a=g.attributes.position
    const seed=rand()*9
    for(let j=0;j<a.count;j++){
      const v=V().fromBufferAttribute(a,j)
      v.multiplyScalar(1+.26*Math.sin(seed+5*v.x+v.y*7+v.z*8))
      a.setXYZ(j,v.x,v.y*.79,v.z*.87)
    }
    g.scale(radius,radius,radius);g.computeVertexNormals()
    put(mineral[Math.floor(rand()*6)],g,x,level(x,z)+rand()*.094,z,rand()*pi,rand()*pi,rand()*pi)
  }

  for(const [m,gs] of buckets){
    const merged=mergeGeometries(gs)
    merged.computeBoundingSphere()
    const mesh=new THREE.Mesh(merged,m)
    mesh.name=m.name
    model.add(mesh)
  }
  return model
}
