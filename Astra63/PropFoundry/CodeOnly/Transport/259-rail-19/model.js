import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export const view = [.805,.439,1]
export function createProp() {
  const model = new THREE.Group(), buckets = new Map()
  const V = (x,y,z) => new THREE.Vector3(x,y,z), signs = [-1,1], pi = Math.PI
  let state = 20472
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

  const iron=material('Oil-blackened wrought iron',0x303c43,.49,.47)
  const steel=material('Forged steel edges',0x66727a,.52,.41)
  const bright=material('Scoured wheel tyres',0xb8bcba,.75,.29)
  const oxide=material('Weathered axle forgings',0x68463b,.37,.67)
  const dark=material('Recesses and old grease',0x1c262e,.2,.71)
  const bronze=material('Oiled bronze closures',0xc08a4b,.55,.4)
  const ivory=material('Ivory brake markings',0xede0bf,.13,.54)
  const beam=material('Painted frame channels',0x45585d,.26,.56)
  const vermilion=material('Vermilion buffer plank',0x96472e,.14,.61)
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

  model.name='Riveted paraffin tank wagon'
  runningGear(3.227,1.917)
  const radius=1.057, centre=2.362
  const saddle=material('Oiled chestnut saddles',0x895439,.04,.77)
  const wood=material('Oiled catwalk planking',0xad7447,.05,.73)
  const band=material('Blackened tank bands',0x263d44,.38,.51)
  const seam=material('Weathered nickel lap joint',0xa4987e,.43,.52)
  const flange=material('Bottle green manhole enamel',0x23585a,.32,.46)
  const red=material('Signal red valve wheel',0xac422d,.25,.45)
  const pearl=material('Warm barrel seam',0xd6c4a0,.25,.44)
  // Double-colour oil enamel. Scrubbed tide marks, runoff below seams
  // and tiny scattered flecks in the paint, projected in barrel elevation.
  function enamel(){
    if(typeof document==='undefined')return null
    const c=document.createElement('canvas');c.width=1536;c.height=512
    const ctx=c.getContext('2d')
    const colours=ctx.createLinearGradient(0,0,0,512)
    colours.addColorStop(0,'#bbaf97')
    colours.addColorStop(.14,'#e2d6b4')
    colours.addColorStop(.5,'#eadcb7')
    colours.addColorStop(.6,'#d7c297')
    colours.addColorStop(.601,'#884031')
    colours.addColorStop(.68,'#9e4733')
    colours.addColorStop(1,'#5f352d')
    ctx.fillStyle=colours;ctx.fillRect(0,0,c.width,c.height)
    for(const [y,h,c] of [[281,6,'#9c4631'],[294,4,'#b9884a'],[302,10,'#973e2b']]){
      ctx.fillStyle=c;ctx.fillRect(0,y,1536,h)
    }
    for(let i=0;i<2600;i++){
      const x=rand()*1536,y=rand()*512
      ctx.fillStyle=rand()<.5?'rgba(255,249,218,.09)':'rgba(68,44,26,.055)'
      ctx.fillRect(x,y,.3+rand()*3,rand()**3*76)
    }
    for(const offset of [-2.67,-2.284,-.998,0,.998,2.284,2.67]){
      const x=768+offset*768/3.086
      const weather=ctx.createLinearGradient(x-33,0,x+33,0)
      weather.addColorStop(0,'rgba(63,44,25,0)');weather.addColorStop(.5,'rgba(63,41,20,.33)')
      weather.addColorStop(1,'rgba(63,44,25,0)')
      ctx.fillStyle=weather;ctx.fillRect(x-33,0,66,512)
      for(let i=0;i<180;i++){
        ctx.fillStyle='rgba(120,80,48,.16)'
        ctx.fillRect(x+(rand()-.5)*48,rand()*512,rand()*2,rand()**3*35)
      }
    }
    for(let i=0;i<17000;i++){
      ctx.fillStyle=rand()<.5?'rgba(255,249,218,.38)':'rgba(68,44,26,.18)'
      ctx.fillRect(rand()*1536,rand()*512,rand()*1.7,rand()*2.1)
    }
    const tex=new THREE.CanvasTexture(c)
    tex.anisotropy=4;tex.colorSpace=THREE.SRGBColorSpace
    return tex
  }
  const paint=material('Linen and oxide protective enamel',0xffffff,.17,.51,enamel())
  const shoulder=[[0,-3.087],[.391,-3.065],[.691,-3.016],[.866,-2.957],[.963,-2.884],[1.028,-2.80],[radius,-2.681]]
  const profile=[...shoulder,...shoulder.slice().reverse().map(([r,x])=>[r,-x])]
  const barrel=new THREE.LatheGeometry(profile.map(a=>new THREE.Vector2(...a)),48)
  barrel.rotateZ(-pi/2)
  const {position,uv}=barrel.attributes
  for(let i=0;i<position.count;i++)
    uv.setXY(i,.5+position.getX(i)/6.174,.5+position.getY(i)/(2*radius))
  put(paint,barrel,0,centre)

  box(iron,0,1.202,0,6.794,.088,2.321,.011)
  for(const s of signs){
    // Full-length running boards above the sole plate.
    for(const z of [.921,1.124])box(wood,0,1.278,z*s,6.781,.065,.192,.011)
    for(let j=-3;j<=3;j++)box(iron,j*1.048,1.206,1.071*s,.072,.066,.422,.007)
    // End stops bolted to the cross members.
    box(band,s*3.059,1.456,0,.099,.459,1.608,.013)
    for(const t of signs){
      bar(steel,[s*3.294,1.247,t*.636],[s*3.059,1.645,t*.636],.061,.073)
      xpin(bronze,s*3.118,1.546,t*.636,.033,.034,6)
    }
  }
  // Flanged barrel laps and rows of round-head fasteners.
  for(const x of [-2.656,0,2.656]){
    const r=radius+.019
    spun(seam,x,centre,0,[[radius-.005,-.048],[r,-.043],[r,.043],[radius-.005,.048]],'x',40)
    for(let j=0;j<32;j++){
      const a=j*pi/16,c=Math.cos(a),s=Math.sin(a)
      rod(pearl,[x,centre+c*(r-.006),s*(r-.006)],[x,centre+c*(r+.018),s*(r+.018)],.025,6,.019)
    }
  }
  for(const x of [-2.284,-.998,.998,2.284]){
    // Saddles are cut to the cylinder using a concave arch.
    const cut=new THREE.Shape()
    cut.moveTo(-.951,1.219);cut.lineTo(.951,1.219)
    for(let j=0;j<=24;j++){
      const z=(1-j/12)*.951
      cut.lineTo(z,centre-Math.sqrt(radius**2-z*z)+.005)
    }
    cut.closePath()
    put(saddle,new THREE.ExtrudeGeometry(cut,{depth:.244,bevelEnabled:false}),x-.122,0,0,0,pi/2)
    const strap=new THREE.LatheGeometry([[radius-.009,-.054],[radius+.033,-.054],[radius+.033,.054],[radius-.009,.054]].map(p=>new THREE.Vector2(...p)),30,pi,pi)
    put(band,strap,x,centre,0,0,0,-pi/2)
    for(const s of signs){
      box(band,x,centre-.161,1.072*s,.109,.358,.04,.006)
      box(iron,x,2.054,1.075*s,.143,.091,.107,.01)
      ypin(steel,x,1.623,s*1.083,.032,.844)
      ypin(bronze,x,1.852,s*1.083,.066,.106,6)
      box(iron,x,1.108,1.084*s,.149,.335,.13,.008)
      box(band,x,1.338,1.083*s,.213,.067,.17,.007)
      ypin(bronze,x,1.4,s*1.083,.061,.073,6)
      rivet(x,1.051,s*1.159,.032)
    }
  }
  // Expansion dome, bolted manhole, dogs and brass pressure relief.
  ypin(band,0,3.405,0,.588,.147,36)
  ypin(flange,0,3.631,0,.507,.475,36)
  ypin(steel,0,3.851,0,.553,.059,36)
  ypin(band,0,3.915,0,.58,.082,36)
  ypin(flange,0,3.976,0,.489,.066,32)
  ypin(steel,0,4.033,0,.315,.094,28)
  ypin(flange,0,4.089,0,.285,.027,28)
  for(let j=0;j<12;j++){
    const a=pi*j/6, x=.541*Math.cos(a), z=.541*Math.sin(a)
    ypin(bronze,x,3.979,z,.033,.069,6)
    ypin(steel,x,3.491,z,.033,.049,6)
  }
  for(const t of signs)box(iron,t*.213,4.088,0,.086,.096,.732,.013)
  pipe(bronze,[[-.127,4.097,0],[-.113,4.206,0],[.119,4.206,0],[.131,4.097,0]],.021,12)
  ypin(band,1.475,3.413,0,.208,.078)
  ypin(bronze,1.475,3.569,0,.088,.297)
  ypin(bronze,1.475,3.672,0,.157,.066)
  ypin(band,1.475,3.726,0,.118,.055)
  // Two canted access ladders meet small service platforms around the dome.
  for(const s of signs){
    for(const x of [-.756,.756]){
      bar(steel,[x,3.024,.767*s],[x,3.393,1.065*s],.051,.047)
      box(band,x,3.354,.797*s,.082,.08,.654,.007)
      ypin(iron,x,3.682,.997*s,.024,.669)
    }
    for(let j=0;j<3;j++)box(j===1?saddle:wood,0,3.423,(.635+j*.175)*s,1.678,.064,.163,.009)
    for(const t of signs){
      const x=t*.258
      pipe(band,[[x,1.267,1.198*s],[x,2.297,1.224*s],[x,3.203,1.219*s],[x,3.473,1.136*s],[x,3.799,1.094*s],[x,3.989,1.038*s],[t*.369,4.014,1.02*s],[t*.777,4.014,.997*s]],.031,21)
      xpin(steel,t*.518,3.716,1.051*s,.019,.459,8)
      box(iron,x,1.308,s*1.204,.096,.173,.081,.008)
      rivet(x,1.314,s*1.256,.027)
    }
    for(let j=0;j<8;j++)xpin(steel,0,1.456+j*.26,(j===7?1.188:1.221)*s,.027,.564,9)
    for(const t of signs)bar(iron,[t*.258,1.238,1.139*s],[t*.258,.847,1.221*s],.043,.048)
    box(steel,0,.848,1.235*s,.583,.049,.196,.006)
    // External discharge branch on each side.
    const X=1.626*s
    pipe(iron,[[X,1.487,.562*s],[X,1.438,.749*s],[X,1.444,1.178*s],[X,1.427,1.271*s],[X,1.319,1.336*s],[X,1.206,1.336*s]],.069,13)
    zpin(bronze,X,1.436,1.128*s,.098,.123)
    ypin(steel,X,1.187,1.336*s,.097,.091,10)
    ypin(bronze,X,1.574,1.138*s,.035,.218,8)
    hoop(red,X,1.673,1.138*s,.128,.019,pi/2)
    for(const t of signs)
      rod(red,[X-.128*(t===1),1.673,1.138*s-.128*(t===-1)],[X+.128*(t===1),1.673,1.138*s+.128*(t===-1)],.015,6)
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
