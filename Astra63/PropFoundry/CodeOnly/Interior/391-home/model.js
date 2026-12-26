import * as THREE from 'three'

// 뚜껑 달린 옷궤. Cabinetmaker's coordinates in cm, floor at the soles of the feet.
export const view=[.61,.49,1]
const {abs,max,min,cos,sin,PI,exp,pow}=Math
const tau=2*PI
const V=(x,y,z)=>new THREE.Vector3(x,y,z)
const C=h=>new THREE.Color(h)
const tint=(c,v)=>c.clone().multiplyScalar(v)
const mix=(a,b,t)=>a+(b-a)*t
const fade=(a,b,t)=>a.clone().lerp(b,max(0,min(1,t)))

export function createProp(){
  const group=new THREE.Group()
  group.name='Lidded linen chest'
  const bins=[]
  function finish(name,roughness,metalness=0){
    const b={mat:new THREE.MeshStandardMaterial({name,roughness,metalness,vertexColors:true}),p:[],c:[],uv:[],i:[]}
    bins.push(b)
    return b
  }
  const timber=finish('Oiled walnut framing',.59)
  const elm=finish('Figured honey elm panels',.53)
  const brass=finish('Brushed antique brass',.365,.65)
  const iron=finish('Blackened wrought iron',.46,.62)
  const linen=finish('Indigo linen with woven border',.93)
  const walnut=C(0x663623),dark=C(0x3c201f),heart=C(0x90502d),cedar=C(0xa15628)
  const honey=C(0xbc7338),sap=C(0xe2a155),grain=C(0x813c22),umber=C(0x693425)
  const gold=C(0xd29a49),antique=C(0x966033),light=C(0xffdf86)
  const soot=C(0x27232a),oil=C(0x4f4342),blue=C(0x26516c),aqua=C(0x408193),flax=C(0xe4c88e)

  // Each working plane faces outwards. The lid and its hinges share the rear pivot.
  let angle=0,lid=false,top=false,serial=0
  function add(b,p,c,u,v){
    let {x,y,z}=p
    if(top) [y,z]=[z,-y]
    const a=angle
    ;[x,z]=[x*cos(a)+z*sin(a),z*cos(a)-x*sin(a)]
    if(lid){
      const t=.031
      ;[y,z]=[54.45+(y-54.45)*cos(t)+(z+25.85)*sin(t),-25.85+(z+25.85)*cos(t)-(y-54.45)*sin(t)]
    }
    b.p.push(x,y,z);b.c.push(c.r,c.g,c.b);b.uv.push(u,v)
  }
  function strip(b,n,m,fn,reverse=false){
    const first=b.p.length/3
    for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
      const [p,c]=fn(i/n,j/m,i,j)
      add(b,p,c,i/n,j/m)
      if(i===n||j===m)continue
      const a=first+i*(m+1)+j,r=a+m+1
      if(reverse)b.i.push(a,a+1,r,r,a+1,r+1)
      else b.i.push(a,r,a+1,r,r+1,a+1)
    }
  }
  function cap(mat,points,c,axis,reverse=false){
    const k=mat.p.length/3
    const flat=points.map(p=>axis==='y'?new THREE.Vector2(p.z,p.x):new THREE.Vector2(p.x,p.y))
    points.forEach((p,i)=>add(mat,p,c,flat[i].x*.04,flat[i].y*.04))
    for(const [a,b,d] of THREE.ShapeUtils.triangulateShape(flat,[])){
      if(reverse) mat.i.push(k+a,k+d,k+b)
      else mat.i.push(k+a,k+b,k+d)
    }
  }
  // A rolled arris catches light along all twelve edges, including the underside.
  function box(mat,x,y,z,w,h,d,bevel,col){
    const seed=++serial*1.356
    const r=min(bevel,min(w,h,d)*.385)
    const levels=[[-h/2,r,.72],[-h/2+r*.245,r*.34,.82],[-h/2+r,0,.82],
      [h/2-r,0,1.05],[h/2-r*.26,r*.31,1.28],[h/2,r,1.09]]
    function loop(inset,yy){
      const a=w/2-inset,b=d/2-inset,k=.904*r-.78*inset
      return [[-a+k,b],[a-k,b],[a,b-k],[a,-b+k],[a-k,-b],[-a+k,-b],[-a,-b+k],[-a,b-k]]
        .map(([dx,dz])=>V(x+dx,y+yy,z+dz))
    }
    const sections=levels.map(([yy,k])=>loop(k,yy))
    for(let i=0;i<8;i++)strip(mat,1,5,(u,v,k,j)=>{
      const p=sections[j][(i+k)%8]
      const variation=.98+.05*cos(seed+i*.5+u*3)+.047*sin(i*2+v)
      return [p,tint(col,levels[j][2]*variation*(i%2 ? .96 : 1))]
    })
    cap(mat,sections[5],tint(col,1.07),'y')
    cap(mat,sections[0],tint(col,.66),'y',true)
  }
  // Raised stamped brass, rosettes and bracket feet. Coordinates are in the current plane.
  function plate(mat,pts,z,t,colour,highlight,r=.07){
    let p=pts.map(([x,y])=>new THREE.Vector2(x,y))
    if(THREE.ShapeUtils.isClockWise(p))p.reverse()
    const mid=new THREE.Vector2()
    p.forEach(a=>mid.add(a));mid.divideScalar(p.length)
    function point(i,j){
      const q=p[i%p.length].clone().lerp(mid,[0,0,r][j])
      return V(q.x,q.y,z+[0,.61*t,t][j])
    }
    strip(mat,p.length,2,(u,v,i,j)=>[point(i,j),[tint(colour,.58),colour,highlight][j]])
    cap(mat,p.map((_,i)=>point(i,2)),colour,'z')
    cap(mat,p.map((_,i)=>point(i,0)),tint(colour,.61),'z',true)
  }
  function boss(x,y,z,r,mat=brass,base=gold){
    strip(mat,9,3,(u,v,i,j)=>{
      const a=u*tau+x*.3,k=r*[1,.91,.68,.001][j]
      return [V(x+k*cos(a),y+k*sin(a),z+[0,.25,.49,.61][j]*r),
        [tint(base,.43),tint(base,.92),tint(base,1.35),base][j]]
    })
  }
  function rod(mat,points,r,col,n=8,sides=8){
    const curve=new THREE.CatmullRomCurve3(points.map(p=>V(...p)))
    const frames=curve.computeFrenetFrames(n,false)
    strip(mat,sides,n,(u,v,i,j)=>{
      const a=tau*u
      const q=curve.getPointAt(v).addScaledVector(frames.normals[j],r*cos(a)).addScaledVector(frames.binormals[j],r*sin(a))
      return [q,tint(col,.92+.12*cos(3*a)+.11*sin(v*3.1))]
    })
    for(const j of [0,n]){
      const start=mat.p.length/3,o=curve.getPointAt(j/n)
      add(mat,o,tint(col,.79),.5,.5)
      for(let i=0;i<=sides;i++){
        const a=i*tau/sides
        const p=o.clone().addScaledVector(frames.normals[j],r*cos(a)).addScaledVector(frames.binormals[j],r*sin(a))
        add(mat,p,col,.5+.5*cos(a),.5+.5*sin(a))
        if(i)mat.i.push(start,start+i+(j?0:1),start+i+(j?1:0))
      }
    }
  }
  // The rubbed colour fades near the moulded rebates. Differences between
  // neighbouring boards are broad enough to read from across a room.
  function wash(x,y,z,w,h,seed){
    strip(elm,16,8,(u,v)=>{
      const falloff=pow(abs(2*u-1),9)+(top?.48:1)*pow(abs(2*v-1),5)
      const value=.94+.08*sin(u*5+seed+v)+.048*cos(8*v+3*u+seed)+.031*sin(7*seed+3*u+19*v)
      const shade=fade(honey,umber,min(.68,.47*falloff))
      return [V(x+w*(u-.5),y+h*(v-.5),z),tint(shade,value+.13*v)]
    })
  }
  // Figuring is drawn directly on the wood, flowing around an offset knot.
  function figure(x,y,z,w,h,n,base,seed,withKnot=false,upright=false){
    const put=(a,b)=>upright?V(x+b*h,y+a*w,z):V(x+a*w,y+b*h,z)
    const kx=.237*sin(seed*1.785),ky=.174*cos(3.63*seed)
    for(let k=0;k<n;k++){
      const f=seed+k*2.427,level=(k+.5)/n-.5
      const a=-.471+.135*(1+sin(f*.738))
      const b=.47-.163*(1+cos(f*1.5))
      const pale=k%3===1
      const c=fade(base,pale?sap:grain,.28+.32*abs(sin(f*1.65)))
      strip(elm,w>51?16:9,1,(u,v)=>{
        const s=mix(a,b,u)
        const ripple=.017*cos(4*s+f)+.02*sin(11*s+f*.18)+.009*cos(18*s+seed)
        const bend=withKnot ? .12*Math.sign(level-ky)*exp(-((s-kx)**2*68+(level-ky)**2*40)) : 0
        const width=(.154+.232*abs(sin(f)))*pow(.001+sin(PI*u),.66)/n
        const p=put(s,level+ripple+bend+(v-.5)*width)
        return [p,tint(c,.91+.12*sin(u*PI+f))]
      },upright)
    }
    if(withKnot)strip(elm,20,5,(u,v,i,j)=>{
      const s=sin(u*tau),c=cos(u*tau)
      const p=put(kx+.091*v*c,ky+.112*v*s*(1+.54*c)+.011*sin(tau*u*3))
      p.z+=.019
      return [p,[umber,grain,tint(base,.72),base,fade(base,sap,.32),base][j]]
    },!upright)
  }

  // Stepped plinth with bracket feet and a gently scalloped apron.
  for(const x of [-45.23,45.23])for(const z of [-19.12,19.12]){
    box(timber,x,2.5,z,12.52,5,11.73,.83,walnut)
    box(timber,x,1,z,13.14,2,12.3,.48,dark)
    box(timber,x,5.11,z,14.05,2.88,12.65,.62,heart)
  }
  for(const a of [0,PI,PI/2,-PI/2]){
    angle=a
    const end=abs(sin(a))>.5
    const w=end?16.87:42.7, z=end?48.9:23.08
    const points=[[-w,7.2],[-w,1.15],[-w+2.39,1.15],[-w+4.64,2.35],[-w+6.62,4.74],[-w+9.4,5.45],
      [w-9.4,5.45],[w-6.62,4.74],[w-4.64,2.35],[w-2.39,1.15],[w,1.15],[w,7.2]]
    plate(timber,points,z,1.5,walnut,heart,.018)
  }
  angle=0
  box(timber,0,7.08,0,108,2.94,55,.81,walnut)
  box(timber,0,8.93,0,106.3,1.47,53.64,.39,heart)
  box(timber,0,10.08,0,104.61,1.78,52.27,.52,dark)
  box(timber,0,12.23,0,101.5,3.9,49.47,.54,dark)
  for(const x of [-47.55,47.55])for(const z of [-21.22,21.22])
    box(timber,x,32.2,z,8.53,43.45,8.67,.58,walnut)

  for(const a of [0,PI,PI/2,-PI/2]){
    angle=a
    const end=abs(sin(a))>.5
    const z=end?51.71:25.45,w=end?34:86.88
    const seed=1.63+a
    // Framed, raised panels with mitred inner reveals.
    box(timber,0,14.49,z-2.17,w,7.86,4.4,.46,heart)
    box(timber,0,49.647,z-2.17,w,8.6,4.4,.46,cedar)
    box(timber,0,31.94,z-3.71,w+2,29.4,3.86,.63,dark)
    box(elm,0,31.91,z-2.65,w-2.33,24.52,2.67,.93,honey)
    const small=w-4.82
    wash(0,31.91,z-1.304,w-3.72,23.22,seed)
    figure(0,31.925,z-1.29,small,22.09,end?9:15,honey,seed,true)
    figure(0,14.45,z+.064,w-1.9,6.1,5,heart,seed+.23)
    figure(0,49.48,z+.065,w-1.86,6.43,5,cedar,seed+3.73)
    for(const side of [-1,1]){
      box(timber,0,31.937+side*12.717,z-1.13,w-.56,1.66,1.88,.42,walnut)
      box(timber,side*(w/2-.775),31.94,z-1.13,1.71,23.944,1.88,.43,walnut)
      box(elm,0,31.937+side*11.787,z-.832,w-3.7,.42,.48,.13,sap)
      const edge=end?21.22:47.55
      figure(edge*side,32.3,end?51.843:25.583,39.85,6.64,4,walnut,seed+side,false,true)
    }
    // Each corner shoe turns onto the adjacent panel. Rolled ends keep the iron from snagging linen.
    const half=end?25.53:51.77
    for(const side of [-1,1])for(const upper of [false,true]){
      const y=upper?53.66:11.15,dir=upper?-1:1
      const s=end?51.789:25.546
      const outline=[[0,0],[10.88,0],[12.07,1.55],[10.5,3.12],[4.53,3.12],[3.38,4.37],[3.38,6.8],[1.82,8.13],[0,7.04]]
      plate(iron,outline.map(([x,h])=>[side*(half-x),y+dir*h]),s,.41,oil,antique,.067)
      for(const [x,h] of [[1.71,1.53],[9.89,1.54],[1.71,6.15]])boss(side*(half-x),y+dir*h,s+.384,.54)
    }
    if(end){
      for(const side of [-1,1]){
        const x=side*8.19,y=35.37
        const disc=Array.from({length:10},(_,i)=>[x+2.88*cos(tau*i/10),y+3.41*sin(tau*i/10)])
        plate(brass,disc,z-1.34,.69,antique,gold,.14)
        boss(x,y+2.27,z-.67,.421)
        boss(x,y-2.27,z-.67,.421)
        boss(x,y,z-.66,1.45,iron,oil)
        rod(brass,[[x-1.03,y,z-.32],[x-1.14,y,z+1.68],[x,y,z+2.32],[x+1.14,y,z+1.68],[x+1.03,y,z-.32]],.421,gold)
      }
      rod(iron,[[-8.19,35.37,z+.79],[-9.53,34.76,z+1.54],[-9.18,30.84,z+2.26],[-6.56,28.73,z+2.62],
        [0,27.95,z+2.89],[6.56,28.73,z+2.62],[9.18,30.84,z+2.26],[9.53,34.76,z+1.54],[8.19,35.37,z+.79]],.788,oil,28,9)
      rod(brass,[[-4.16,28.2,z+2.78],[0,27.96,z+2.89],[4.16,28.2,z+2.78]],.84,antique,8,9)
    }
  }
  angle=0
  box(timber,0,53.86,0,103.98,1.13,51.54,.32,dark)
  // A shallow shadowed well sits underneath the loose linen.
  box(linen,0,54.53,-1.69,96.2,1.44,43.05,.47,C(0x302a32))

  // The rear knuckles are the pivot for a lid slightly lifted by a folded hem.
  lid=true
  box(timber,0,54.93,0,106.54,1.61,53.89,.425,dark)
  box(timber,0,57.61,0,110.48,4.72,57.6,.724,walnut)
  box(elm,0,60.02,0,109.68,1.054,56.83,.416,heart)
  box(timber,0,60.98,0,107.46,1.29,54.66,.438,dark)
  box(elm,0,61.57,0,94.76,1.34,42.37,.54,honey)
  for(const sign of [-1,1]){
    box(timber,sign*50.12,62.16,0,6.95,2.21,54.05,.427,heart)
    box(timber,0,62.16,sign*23.497,93.35,2.21,7.06,.427,cedar)
    box(timber,sign*46,62.42,0,1.354,1.33,40.03,.383,walnut)
    box(timber,0,62.42,sign*19.39,90.71,1.33,1.333,.35,walnut)
  }
  for(const a of [0,PI,PI/2,-PI/2]){
    const side=abs(sin(a))>.5
    angle=a
    figure(0,57.58,side?55.256:28.817,side?55:108,2.85,3,walnut,5+a)
  }
  angle=0
  top=true
  // Three elm boards float in a grooved frame to allow seasonal movement.
  for(const i of [-1,0,1]) {
    const y=i*12.41
    wash(0,y,62.254,90.87,12.41,.76+1.821*i)
    figure(0,y,62.276,90.5,12.22,7,honey,4.876+1.82*i,i!==1)
    if(i!==1){
      strip(elm,10,2,(u,v)=>[V(mix(-45.322,45.322,u),y+6.06+.397*v,62.287),fade(umber,honey,v)])
    }
  }
  for(const sign of [-1,1]){
    figure(sign*50.19,0,63.284,51.3,5.6,4,heart,sign*3.46,false,true)
    figure(0,sign*23.44,63.284,91.64,5.13,5,cedar,sign*2.79)
    for(const dir of [-1,1]){
      const m=[[0,0],[13.34,0],[14.51,1.61],[13.35,3.14],[5.53,3.14],[3.26,5.55],[3.26,10.33],[1.55,11.42],[0,10.22]]
      plate(iron,m.map(([x,y])=>[(52.93-x)*sign,(26.38-y)*dir]),63.25,.38,oil,antique,.052)
      for(const [x,y] of [[1.65,1.56],[1.65,9.02],[12.49,1.55]])boss((52.93-x)*sign,(26.38-y)*dir,63.614,.48)
    }
  }
  top=false
  // Metal saddles at the rear are pinned to both the carcass and the cover.
  angle=PI
  for(const x of [-32.7,32.7]){
    box(iron,x,57.64,28.919,8.71,4.49,.44,.14,oil)
    for(const dx of [-2.9,2.9])boss(x+dx,57.78,29.07,.481)
  }
  lid=false
  for(const x of [-32.7,32.7]){
    plate(iron,[[x-4.37,53.81],[x-4.37,49.38],[x-3.26,47.77],[x+3.26,47.77],[x+4.37,49.38],[x+4.37,53.81]],
      25.43,.45,oil,antique)
    box(iron,x,54.27,27.24,8.68,1.83,3.66,.394,oil)
    for(const dx of [-2.84,2.84])boss(x+dx,49.48,25.83,.51)
    rod(brass,[[x-4.31,54.61,29.19],[x+4.31,54.61,29.19]],.914,antique,2,10)
    for(const dx of [-4.31,-1.54,1.54,4.31])boss(x+dx,54.61,29.36,.743,iron,oil)
  }
  angle=0

  // Riveted brass latch, a rotating staple and the cut keyhole in the lower escutcheon.
  const lock=[[-5.24,52.91],[5.24,52.91],[6.35,51.68],[6.35,48.32],[5.74,47.48],[4.34,47.2],
    [3.87,43.38],[2.61,41.72],[0,40.87],[-2.61,41.72],[-3.87,43.38],[-4.34,47.2],
    [-5.74,47.48],[-6.35,48.32],[-6.35,51.68]]
  plate(iron,lock,25.47,.448,oil,antique,.079)
  plate(brass,lock.map(([x,y])=>[x*.913,mix(47,y,.917)]),25.871,.418,gold,light,.075)
  for(const sign of [-1,1]){
    boss(sign*4.484,50.175,26.22,.512,iron,oil)
    boss(sign*2.472,44.301,26.22,.392,iron,oil)
  }
  plate(iron,[[-.644,45.326],[-.291,44.669],[-.802,43.09],[.802,43.09],[.291,44.669],
    [.644,45.326],[.378,45.948],[-.378,45.948]],26.294,.124,soot,oil)
  lid=true
  plate(brass,[[-4.38,55.96],[-4.38,58.4],[-3.44,59.462],[3.44,59.462],[4.38,58.4],[4.38,55.96]],
    28.737,.484,gold,light,.099)
  for(const sign of [-1,1])boss(3.24*sign,57.705,29.167,.504,iron,oil)
  lid=false
  rod(brass,[[-2.453,57.64,29.126],[2.453,57.64,29.126]],.752,antique,2,10)
  for(const side of [-1,1]){
    const pts=[[1.45,57.796,29.517],[1.45,55.43,29.105],[1.44,53.31,27.841],
      [1.76,51.53,27.241],[1.768,48.76,27.263],[1.31,47.88,27.25],[0,47.423,27.24]]
    rod(brass,pts.map(([x,y,z])=>[side*x,y,z]),.59,gold,15,8)
  }
  box(brass,0,53.264,27.84,3.41,1.341,1.415,.392,gold)
  boss(0,50.34,26.098,1.334,iron,oil)
  box(brass,0,50.42,27.506,1.624,1.52,2.51,.369,antique)
  box(brass,0,50.36,28.873,5.492,1.234,1.372,.453,gold)
  boss(0,50.32,29.42,.591,iron,oil)

  // A hem of woven linen is caught beneath the lid. Both faces turn over the lip,
  // with a wide indigo band, two flax stripes and a slightly irregular rolled hem.
  const field=C(0x316586),night=C(0x183d56), pale=C(0x8fc8bd)
  const folds=[
    [55.02,19.24,blue],[55.19,22.3,blue],[55.024,25.54,aqua],[54.58,26.46,pale],
    [53.54,26.99,aqua],[51.84,27.12,field],[49.26,27.41,field],[46.22,27.53,field],
    [44.27,27.55,blue],[44.178,27.57,flax],[43.868,27.58,flax],[43.782,27.58,night],
    [43.343,27.56,night],[43.262,27.57,pale],[42.385,27.56,pale],[42.31,27.56,night],
    [41.828,27.543,night],[41.735,27.566,flax],[41.45,27.56,flax],[41.38,27.54,field],
    [40.546,27.63,field],[40.252,27.71,aqua],[40.043,27.417,blue],[40.184,27.18,night],
  ]
  function drape(u,j,back=false){
    const [y,z,col]=folds[j],a=tau*u,f=min(1,max(0,(54.94-y)/7))
    const pleat=.574*cos(a*2.84+.28*f)+.213*sin(5*a+.7*f)+.242*cos(a*1.1)
    const x=-37.948+24.883*u+f*(1.48*u+.417*sin(a*2.77))+1.48*f*f
    const yy=y+f*(.63*sin(a+.76)+2.211*(.45-u)+.208*cos(a*3.11))+.118*sin(a*2.8+.184*j)
    const zz=z+pleat*(.117+.855*f)-(back ? .343 : 0)
    const c=tint(col,(.914+.16*pleat+.078*sin(u*tau*7.6))*(back ? .648 : 1))
    return [V(x,yy,zz),c]
  }
  const last=folds.length-1
  strip(linen,29,last,(u,v,i,j)=>drape(u,j),true)
  strip(linen,29,last,(u,v,i,j)=>drape(u,j,true))
  for(const side of [0,1])strip(linen,1,last,(u,v,i,j)=>drape(side,j,i===1),side===1)
  strip(linen,29,1,(u,v,i,j)=>drape(u,last,j===1),true)

  for(const {mat,p,c,uv,i} of bins){
    if(!i.length)continue
    const geo=new THREE.BufferGeometry()
    geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3))
    geo.setAttribute('color',new THREE.Float32BufferAttribute(c,3))
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
    geo.setIndex(i);geo.computeVertexNormals()
    const mesh=new THREE.Mesh(geo,mat)
    mesh.name=mat.name
    group.add(mesh)
  }
  group.scale.setScalar(.01)
  return group
}
