import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export const view = [.757,.385,1]
export function createProp() {
  const model = new THREE.Group(), buckets = new Map()
  const V = (x,y,z) => new THREE.Vector3(x,y,z), signs = [-1,1], pi = Math.PI
  let state = 128932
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
  const beam=material('Painted frame channels',0x364849,.26,.56)
  const vermilion=material('Vermilion buffer plank',0xad4b34,.14,.61)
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

  // High-roof covered goods van with two roller doors and end brake spindle.
  model.name='Ventilated covered goods van'
  runningGear(3.248,1.914)
  const board=boards('Bottle green pine siding',[0x296967,0x286764,0x2c6d66,0x34756d,0x266763,0x326f68])
  const door=boards('Freshly painted sliding door',[0x357a71,0x438778,0x387e74,0x378478])
  const trim=material('Enamelled fir green framing',0x1c4745,.17,.48)
  const flange=material('Edge of rolled channel',0x386059,.28,.56)
  function felt(){
    if(typeof document==='undefined') return null
    const c=document.createElement('canvas');c.width=512;c.height=256
    const ctx=c.getContext('2d')
    ctx.fillStyle='#ebe6df';ctx.fillRect(0,0,c.width,c.height)
    for(let i=0;i<16000;i++){
      ctx.fillStyle=rand()<.5?'rgba(70,55,45,.1)':'rgba(255,249,238,.56)'
      ctx.fillRect(rand()*512,rand()*256,rand()*1.7,.4+rand()*2.7)
    }
    for(let i=0;i<530;i++){
      const y=rand()*256
      ctx.fillStyle='rgba(160,148,136,.12)'
      ctx.fillRect(rand()*512,y,.5+rand()*4,rand()*(y-128))
    }
    const map=new THREE.CanvasTexture(c)
    map.anisotropy=4;map.colorSpace=THREE.SRGBColorSpace;return map
  }
  const roof=material('Weatherproof sanded roofing',0xbaafa0,.06,.85,felt())
  const rim=material('Light stone roof moulding',0xe5d2a9,.14,.61)
  const seam=material('Zinc lap seams',0x90887b,.38,.55)
  const latch=material('Burnished yellow metal',0xca944a,.55,.4)
  const floor=1.261, step=.197, high=floor+11*step
  box(oxide,0,1.209,0,6.786,.104,2.458,.012)
  box(dark,0,2.34,0,6.315,2.15,2.251)
  for(const s of signs) {
    // Rabbets on both long walls and end planks.
    for(let i=0;i<11;i++){
      const y=floor+step*(i+.5)
      box(board[(i*5+3+s)%6],0,y,s*1.156,6.486,step-.002,.093,.008)
      box(board[(i+1)%6],s*3.238,y,0,.086,step-.002,2.413,.008)
    }
    for(const y of [floor+.039,high-.033]){
      box(trim,0,y,1.224*s,6.634,.106,.096,.011)
      box(trim,s*3.301,y,0,.102,.106,2.452,.011)
    }
    for(const t of signs){
      box(trim,t*3.218,2.349,s*1.219,.201,2.25,.136,.014)
      box(trim,t*3.315,2.349,s*1.118,.085,2.25,.223,.009)
      for(const x of [1.051,2.395]){
        box(trim,x*t,2.347,1.22*s,.095,2.186,.129,.008)
        box(flange,x*t,2.351,1.284*s,.041,2.125,.02,.005)
      }
      bar(trim,[1.044*t,1.345,1.226*s],[2.406*t,3.379,1.226*s],.142,.091)
      bar(trim,[2.426*t,2.696,1.222*s],[3.208*t,1.334,1.222*s],.113,.095)
      for(const x of [1.051,2.395,3.214]){
        for(const y of [1.387,2.012,2.731,3.314])rivet(x*t,y,s*1.299,.021)
        box(iron,x*t,1.315,1.292*s,.136,.201,.025,.004)
      }
      // Recessed louvres in narrow bays just under the eaves.
      const q=t*2.781
      box(dark,q,3.039,1.218*s,.636,.517,.058,.013)
      for(let j=0;j<5;j++) box(flange,q,2.859+j*.089,1.268*s,.635,.042,.117,.005,.43*s)
      for(const y of [2.774,3.319])box(trim,q,y,1.261*s,.716,.063,.142,.008)
      for(const x of [q-.325,q+.325])box(trim,x,3.037,1.256*s,.046,.52,.083,.005)
      // Heavy timber end bracing and corner plate straps.
      box(trim,3.301*t,2.332,.34*s,.103,2.224,.112,.008)
      bar(trim,[3.295*t,1.335,.347*s],[3.295*t,3.37,1.131*s],.093,.13)
      for(const z of [.336,1.155]) for(const y of [1.389,2.31,3.31])
        xpin(steel,t*3.361,y,s*z,.021,.026,6)
      for(const y of [1.423,3.292]){
        box(iron,3.349*t,y,1.132*s,.041,.099,.241,.006)
        box(iron,3.218*t,y,1.291*s,.231,.099,.032,.006)
        rivet(3.171*t,y,1.312*s,.022)
        xpin(steel,3.377*t,y,1.135*s,.021,.027,6)
      }
    }
    // Sliding gate. Running rail continues to the left of the opening.
    box(dark,0,2.292,s*1.277,2.021,2.087,.048)
    for(let i=0;i<10;i++)
      box(door[(i*3+1)%4],(i-4.5)*.184,2.288,s*1.328,1.978,.182,.083,.008,0,0,pi/2)
    for(const t of signs){
      box(trim,.923*t,2.294,s*1.373,.107,2.065,.089,.009)
      bar(trim,[.874*t,1.367,s*1.387],[0,2.244,s*1.387],.097,.054)
      bar(trim,[.874*t,3.224,s*1.387],[0,2.244,s*1.387],.097,.054)
      box(iron,.695*t,3.215,1.424*s,.118,.283,.044,.012)
      zpin(iron,.695*t,3.376,1.386*s,.082,.156)
      zpin(steel,.695*t,3.376,1.475*s,.059,.021)
      rivet(.695*t,3.376,1.497*s,.024,bronze)
      for(const y of [1.4,2.253,3.184])rivet(.92*t,y,s*1.427,.02)
    }
    for(const y of [1.31,2.244,3.247])box(trim,0,y,1.39*s,1.911,.099,.079,.009)
    box(steel,-.979*s,3.316,1.377*s,4.192,.04,.068,.006)
    box(iron,-.979*s,3.452,1.35*s,4.192,.048,.213,.009)
    for(const x of [-3.051,-1.165,1.089])box(iron,x*s,3.335,1.311*s,.071,.209,.169,.01)
    box(steel,-.979*s,1.241,1.347*s,4.152,.053,.117,.006)
    for(const x of [-.753,.753])box(iron,x,1.258,1.408*s,.13,.109,.097,.015)
    // Draw bar, padlock and burnished pull grip.
    box(iron,.94*s,2.238,1.432*s,.14,.389,.051,.012)
    box(iron,1.114*s,2.24,1.355*s,.134,.247,.164,.012)
    box(latch,.958*s,2.241,1.477*s,.453,.062,.046,.013)
    rivet(.788*s,2.241,1.514*s,.037)
    hoop(bronze,1.096*s,2.217,1.515*s,.046,.011,0,0,.84,1.52)
    box(bronze,1.096*s,2.154,1.519*s,.098,.107,.059,.012)
    pipe(latch,[[.666*s,1.944,s*1.367],[.666*s,1.96,s*1.484],[.666*s,2.183,s*1.484],[.666*s,2.204,s*1.367]],.022,12)
    // Broad boarding step and hangers underneath the doors.
    for(const x of [-.464,.464])bar(iron,[x,1.18,1.173*s],[x,.799,1.36*s],.057,.055)
    box(oxide,0,.792,s*1.397,1.171,.064,.221,.011)
    box(steel,0,.79,s*1.508,1.17,.044,.023,.004)
  }
  // Bent roof boards, shallow bow, sealed fascia and raised lap strips.
  function bow(m,x,width,height,thickness,half) {
    const outline=new THREE.Shape(), crown=z=>height-.159*z*z
    for(let i=0;i<=24;i++){
      const z=(i-12)*half/12
      if(i===0)outline.moveTo(-z,crown(z));else outline.lineTo(-z,crown(z))
    }
    if(thickness===0){
      outline.lineTo(-half,high-.04);outline.lineTo(half,high-.04)
    }else for(let i=24;i>=0;i--){
      const z=(i-12)*half/12;outline.lineTo(-z,crown(z)-thickness)
    }
    outline.closePath()
    const g=new THREE.ExtrudeGeometry(outline,{depth:width,bevelEnabled:false})
    if(m===roof){
      const {position,uv}=g.attributes
      for(let j=0;j<position.count;j++)uv.setXY(j,position.getZ(j)/width,.5+position.getX(j)/(2*half))
    }
    put(m,g,x-width/2,0,0,0,pi/2)
  }
  bow(trim,0,6.647,3.764,0,1.238)
  bow(roof,0,6.866,3.862,.099,1.397)
  for(let i=-3;i<=3;i++)bow(seam,i*.873,.032,3.882,.037,1.404)
  for(const s of signs){
    bow(rim,3.414*s,.091,3.889,.146,1.409)
    bow(seam,3.451*s,.028,3.896,.039,1.411)
    box(rim,0,3.488,1.393*s,6.832,.109,.075,.015)
    box(seam,0,3.558,1.413*s,6.846,.048,.048,.01)
  }
  // Elevated brake gear and riveted platform at the leading end.
  for(const z of [-.656,.351]){
    bar(iron,[3.357,1.103,z],[3.625,1.362,z],.054,.059)
    box(iron,3.546,1.355,z,.479,.06,.063,.007)
  }
  box(oxide,3.567,1.417,-.151,.427,.078,1.314,.012)
  for(const z of [-.75,.455])ypin(iron,3.753,1.867,z,.025,.956)
  zpin(steel,3.753,2.328,-.147,.026,1.262)
  xpin(iron,3.468,2.721,-.17,.061,.295)
  box(iron,3.39,2.719,-.17,.116,.212,.421,.021)
  ypin(steel,3.442,1.86,-.17,.027,1.698)
  hoop(oxide,3.612,2.721,-.17,.328,.034,0,pi/2,1,1,28)
  for(let i=0;i<6;i++)
    rod(oxide,[3.615,2.721,-.17],[3.615,2.721+.328*Math.cos(i*pi/3),-.17+.328*Math.sin(i*pi/3)],.017,8)
  xpin(bronze,3.642,2.721,-.17,.072,.106)
  xpin(bronze,3.691,3.049,-.17,.029,.164,10)
  for(const z of [.65,1.109]){
    ypin(iron,3.487,2.368,z,.028,2.41)
    for(const y of [1.224,3.467])xpin(steel,3.395,y,z,.028,.194)
  }
  for(let j=0;j<8;j++) zpin(steel,3.492,1.263+j*.307,.88,.023,.486,8)

  for(const [m,gs] of buckets){
    const merged=mergeGeometries(gs)
    merged.computeBoundingSphere()
    const mesh=new THREE.Mesh(merged,m)
    mesh.name=m.name
    model.add(mesh)
  }
  return model
}
