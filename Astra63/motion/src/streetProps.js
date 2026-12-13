import * as THREE from 'three'

// Metres, Y up. All components below use the same local frame, +Z facing forward.
// Bake them into indexed surfaces grouped by finish, including the fine trim.
const PI = Math.PI, TAU = 2 * PI
const { sin, cos, abs, sqrt, max, min } = Math
const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1]
const signs = [-1, 1]
const mix = (a, b, t) => a + (b - a) * t
const add = (a, b, k = 1) => [a[0] + b[0]*k, a[1] + b[1]*k, a[2] + b[2]*k]
const scale = (a, k) => [a[0]*k, a[1]*k, a[2]*k]
const dot = (a,b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2]
const cross = (a,b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]]
const unit = a => scale(a, 1 / (Math.hypot(...a) || 1))
const span = (n, a=0, b=1) => Array.from({length:n+1}, (_,i)=>mix(a,b,i/n))
const sorted = a => [...new Set(a.map(v=>Math.round(v*1e6)/1e6))].sort((a,b)=>a-b)
const smooth = t => (t=min(1,max(0,t)), t*t*(3-2*t))

// Shape-preserving Hermite interpolation keeps the roof and belt free of overshoot.
function contour(points) {
  const slopes = points.slice(1).map(([x,y],i)=>(y-points[i][1])/(x-points[i][0]))
  const m = points.map((_,i)=>{
    const a=slopes[i-1], b=slopes[i]
    return i===0 ? b : i===slopes.length ? a : a*b>0 ? 2*a*b/(a+b) : 0
  })
  return x=>{
    let i=0
    while (i<points.length-2 && x>points[i+1][0]) i++
    const [l,a]=points[i], [r,b]=points[i+1], dx=r-l, t=(x-l)/dx
    return mix(a,b,smooth(t)) + dx*t*(1-t)*((1-t)*m[i]-t*m[i+1])
  }
}

function decalAtlas() {
  if (typeof document==='undefined') return null
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=1024
  const c=canvas.getContext('2d')
  const rect=(color,...p)=>{ c.fillStyle=color; c.fillRect(...p) }
  const text=(color,font,s,x,y,w)=>{
    c.fillStyle=color
    c.font=font
    c.textAlign='center'
    c.fillText(s,x,y,w)
  }
  // The physical octagon clips the bleed at the edges.
  rect('#bd1d16',0,0,512,512)
  c.beginPath()
  for(let i=0;i<8;i++) {
    const a=TAU*(i+.5)/8
    c.lineTo(256+259*cos(a),256+259*sin(a))
  }
  c.closePath()
  c.lineWidth=13
  c.strokeStyle='#fffdf3'
  c.stroke()
  text('#fffefa','bold 181px Arial','STOP',256,319,426)
  for(const [i,name,abbr] of [[0,'Orange Grove','Blvd'],[1,'Sierra','Ave']]){
    const y=i*132
    rect('#146345',512,y,512,132)
    c.lineWidth=4
    c.strokeRect(521,y+10,494,112)
    text('white','bold 74px Arial',name,717,y+91,372)
    text('white','bold 43px Arial',abbr,955,y+65,78)
    text('#ecf4e5','bold 28px Arial',i?'800':'1200',955,y+101,76)
  }
  for(let i=0;i<4;i++){
    const x=256*i
    rect('#f5f4e9',x,512,256,128)
    text('#ac3033','italic bold 30px Georgia','California',x+128,545,148)
    rect('#c79629',x+210,524,30,17)
    text('#244364','bold 13px Arial','AUG',x+28,539,34)
    text('#12325b','bold 67px monospace',['8LMQ262','7JRK514','6PDT892','9MTY352'][i],x+128,606,226)
    text('#c54944','bold 12px Arial','dmv.ca.gov',x+128,626,146)
  }
  for(let i=0;i<10;i++) {
    const x=(i%5)*204,y=650+Math.floor(i/5)*96
    rect('#f6f2e9',x,y,204,96)
    text('#141c26','bold 77px Arial',String(1210+4*Math.floor(i/2)+i%2),x+102,y+75,183)
  }
  rect('#194635',512,280,512,192)
  text('#c4d8b9','bold 55px Arial','GREEN WASTE',768,365,464)
  text('#acccba','bold 31px Arial','CITY COLLECTION',768,422,375)
  const texture=new THREE.CanvasTexture(canvas)
  texture.colorSpace=THREE.SRGBColorSpace
  texture.anisotropy=4
  return texture
}

function occlusionMap(){
  const n=64, data=new Uint8Array(n*n*4)
  for(let j=0;j<n;j++) for(let i=0;i<n;i++){
    const k=4*(j*n+i)
    const d=(Math.pow((2*i+1)/n-1,4)+Math.pow((2*j+1)/n-1,4))**.25
    data[k+3]=Math.round(255*(1-smooth((d-.31)/.68)))
  }
  const texture=new THREE.DataTexture(data,n,n,THREE.RGBAFormat)
  texture.minFilter=texture.magFilter=THREE.LinearFilter
  texture.needsUpdate=true
  return texture
}

// One buffer per surface finish. The grid helper accepts nonuniform stations so
// silhouette, seams and bevels can share the same sampling positions.
function assembler(scene){
  const finishes={
    paint:new THREE.MeshPhysicalMaterial({roughness:.245,metalness:.43,clearcoat:.82,clearcoatRoughness:.105}),
    glass:new THREE.MeshStandardMaterial({roughness:.105,metalness:.57,envMapIntensity:1.16}),
    trim:new THREE.MeshStandardMaterial({roughness:.37,metalness:.16}),
    chrome:new THREE.MeshStandardMaterial({roughness:.24,metalness:.81}),
    rubber:new THREE.MeshStandardMaterial({roughness:.82}),
    enamel:new THREE.MeshStandardMaterial({roughness:.49,metalness:.13}),
    matte:new THREE.MeshStandardMaterial({roughness:.91}),
    lens:new THREE.MeshStandardMaterial({roughness:.185,metalness:.33}),
    decals:new THREE.MeshStandardMaterial({roughness:.5,map:decalAtlas()}),
    shadow:new THREE.MeshBasicMaterial({map:occlusionMap(),transparent:true,depthWrite:false,opacity:.65}),
  }
  const groups={}, colors=new Map(), obstacles=[]
  let x0=0,y0=0,z0=0,C=1,S=0
  function place(x,y,z,angle=0){
    x0=x; y0=y; z0=z; C=cos(angle); S=sin(angle)
  }
  function block(w,d,height=1.4){
    const dx=(abs(w*C)+abs(d*S))/2, dz=(abs(d*C)+abs(w*S))/2
    obstacles.push({minX:x0-dx,maxX:x0+dx,minZ:z0-dz,maxZ:z0+dz,height:y0+height})
  }
  function bucket(f){
    return groups[f] ??= {pos:[],idx:[],color:[],uv:[]}
  }
  function point(g,p,color,u=0,v=0){
    if(!colors.has(color)) colors.set(color,new THREE.Color(color))
    const c=colors.get(color)
    g.pos.push(x0+C*p[0]+S*p[2],y0+p[1],z0+C*p[2]-S*p[0])
    g.color.push(c.r,c.g,c.b)
    g.uv.push(u,v)
  }
  function grid(f,tint,us,vs,fn,normal,uv){
    const g=bucket(f), w=us.length, indices=[]
    const rows=vs.map((v,j)=>us.map((u,i)=>fn(u,v,i,j)))
    const same=(a,b)=>abs(a[0]-b[0])+abs(a[1]-b[1])+abs(a[2]-b[2])<1e-8
    rows.forEach((row,j)=>row.forEach((p,i)=>{
      // Collapse the fan apex and ellipsoid poles to a single smooth vertex.
      if(i>0 && same(row[i-1],p)) return indices.push(indices.at(-1))
      if(j>0 && same(rows[j-1][i],p)) return indices.push(indices.at(-w))
      indices.push(g.pos.length/3)
      const u=us[i],v=vs[j]
      const t=typeof tint==='function'?tint(u,v,i,j):tint
      if(uv) point(g,p,t,...uv(u,v))
      else point(g,p,t)
    }))
    // A representative non-degenerate quad determines winding for this patch.
    let flip=normal===true
    if(Array.isArray(normal)){
      let largest=0
      for(let j=1;j<vs.length;j++) for(let i=1;i<w;i++){
        const a=rows[j-1][i-1], b=rows[j-1][i], d=rows[j][i-1]
        const dir=dot(cross(add(b,a,-1),add(d,a,-1)),normal)
        if(abs(dir)>largest) { largest=abs(dir);flip=dir<0 }
      }
    }
    for(let j=1;j<vs.length;j++) for(let i=1;i<w;i++){
      const k=j*w+i, a=indices[k-w-1], c=indices[k]
      const b=indices[flip?k-1:k-w], d=indices[flip?k-w:k-1]
      if(a!==b && a!==d && b!==d) g.idx.push(a,b,d)
      if(c!==b && c!==d && b!==d) g.idx.push(b,c,d)
    }
  }
  function face(f,col,center,wide,up,stamp){
    const uv=stamp ? (u,v)=>[(stamp[0]+stamp[2]*(u+.5))/1024,1-(stamp[1]+stamp[3]*(.5-v))/1024] : (u,v)=>[u+.5,v+.5]
    grid(f,col,[-.5,.5],[-.5,.5],(u,v)=>add(add(center,wide,u),up,v),false,uv)
  }
  function box(f,col,p,w,h,d,angle=0){
    const dx=[cos(angle)*w,0,-sin(angle)*w],dy=[0,h,0],dz=[sin(angle)*d,0,cos(angle)*d]
    for(const s of signs){
      face(f,col,add(p,dx,s*.5),scale(dz,-s),dy)
      face(f,col,add(p,dy,s*.5),dx,scale(dz,-s))
      face(f,col,add(p,dz,s*.5),scale(dx,s),dy)
    }
  }
  // Parallel transport keeps even the long span wires free of twists.
  function tube(f,col,path,r,n=8,cap=false,phase=0){
    const dirs=path.map((p,j)=>unit(add(path[min(path.length-1,j+1)],path[max(0,j-1)],-1)))
    let e=abs(dirs[0][0])<.9 ? X : Z
    const frames=dirs.map(d=>{
      const b=unit(cross(d,e))
      e=cross(b,d)
      return [e,b]
    })
    const angles=span(n,phase,phase+TAU)
    grid(f,col,angles,path,(u,p,i,j)=>{
      const radius=Array.isArray(r)?r[j]:r
      return add(add(p,frames[j][0],radius*cos(u)),frames[j][1],radius*sin(u))
    },false)
    if(cap) for(const j of [0,path.length-1]){
      const g=bucket(f), base=g.pos.length/3
      const rad=Array.isArray(r)?r[j]:r
      for(let i=0;i<n;i++) point(g,add(add(path[j],frames[j][0],rad*cos(angles[i])),frames[j][1],rad*sin(angles[i])),col)
      for(let i=2;i<n;i++) j ? g.idx.push(base,base+i-1,base+i) : g.idx.push(base,base+i,base+i-1)
    }
  }
  function rod(f,col,a,b,r,n=8,end=r){
    tube(f,col,[a,b],[r,end],n,true)
  }
  function blob(f,col,p,rx,ry,rz,n=12,steps=7){
    grid(f,col,span(n,0,TAU),span(steps,-PI/2,PI/2),(a,b)=>add(p,[rx*cos(b)*cos(a),ry*sin(b),rz*cos(b)*sin(a)]),true)
  }
  function shadow(x,z,w,d,y=.009){
    face('shadow',0xffffff,[x,y,z],[w,0,0],[0,0,-d])
  }
  function finish(){
    const root=new THREE.Group()
    root.name='Orange Grove • curbside details'
    for(const [f,g] of Object.entries(groups)){
      const geo=new THREE.BufferGeometry()
      geo.setAttribute('position',new THREE.Float32BufferAttribute(g.pos,3))
      geo.setAttribute('color',new THREE.Float32BufferAttribute(g.color,3))
      if(finishes[f].map) geo.setAttribute('uv',new THREE.Float32BufferAttribute(g.uv,2))
      geo.setIndex(g.idx)
      geo.computeVertexNormals()
      const material=finishes[f]
      material.vertexColors=true
      const m=new THREE.Mesh(geo,material)
      m.name='Street • '+f
      m.castShadow=!['shadow','decals'].includes(f)
      m.receiveShadow=f!=='shadow'
      root.add(m)
    }
    scene.add(root)
    return obstacles
  }
  return {place,block,grid,face,box,tube,rod,blob,shadow,finish}
}

// Revolved tire casing with recessed bead, sidewall ribs and tread grooves.
// Wheels are built from the axle out, so the hubs sit inside the alloy lips.
function wheel(b,s,z,w,r,style){
  const {grid,rod,box,shadow}=b
  const cx=w-.142, h=r
  const axle=(x,dy=0,dz=0)=>[s*(cx+x),h+dy,z+dz]
  const at=(x,rr,a)=>axle(x,r*rr*cos(a),r*rr*sin(a))
  function lathe(f,c,profile,n=32){
    grid(f,c,span(n,0,TAU),profile,(a,[x,k])=>at(x,k,a),s<0)
  }
  lathe('rubber',0x202123,[[-.114,.55],[-.121,.85],[-.111,.933],[-.1,.972],[-.085,.99],[-.059,1],[-.054,.984],[-.05,1],[.035,1],[.04,.985],[.045,1],[.082,.997],[.103,.972],[.12,.898],[.121,.833],[.119,.801],[.123,.792],[.12,.736],[.114,.666]])
  lathe('trim',0x191d21,[[.075,.60],[.111,.626],[.115,.68],[.118,.695]])
  lathe('chrome',0xe1e2e1,[[.116,.69],[.121,.68],[.122,.648],[.118,.635],[.09,.628]])
  rod('rubber',0x1a1c20,axle(-.11),axle(.069),r*.64,28)
  rod('chrome',0x777779,axle(.070),axle(.078),r*.505,28)
  rod('trim',0x363537,axle(.076),axle(.082),r*.31,20)
  box('enamel',style===1?0x942e23:0x646264,axle(.084,0,.415*r),.026,.155,.061)
  const count=style===1?7:5
  for(let i=0;i<count;i++) {
    const a=i*TAU/count+.13
    // Forked, swept spokes with diamond-cut bright edges and dark returns.
    for(let k of (style===1?[1]:signs)){
      const profile=[[.13,.2,.1],[.29,.13,.123],[.48,.092,.112],[.647,.071,.12]]
      const spoke=(d,[rad,half,offset])=>at(offset+d[1],rad,a+.075*rad+k*rad*rad*.48+d[0]*half)
      grid('chrome',style===2?0x9b9ea0:0xcccdd0,[[-1,-.018],[-.82,0],[.75,0],[1,-.018]],profile,spoke,scale(X,s))
    }
  }
  rod('chrome',0xbcbec2,axle(.085),axle(.122),r*.218,16,r*.18)
  rod('trim',0x282c30,axle(.121),axle(.126),r*.089,10)
  for(let a of span(5,0,TAU).slice(1)){
    rod('chrome',0x696c70,at(.122,.143,a),at(.129,.143,a),.01,6)
  }
  shadow(s*cx,z,.49,.63)
}

function parkedCar(b,{x,y=0,z,angle,color,id,suv=false}){
  const {place,block,shadow,face,grid,box,tube,rod,blob}=b
  place(x,y,z,angle)
  const L=[2.39,2.385,2.26,2.29][id], W=[.952,.923,.936,.904][id]
  const r=suv?.367:.333, arch=r+.05, base=suv?.222:.16
  const axles=[-L*(suv?.612:.585),L*.596]
  const rubber=0x17191c, black=0x101316, chrome=0xbec2c5
  const running=suv?0x28292c:color
  block(2*W+.085,2*L,suv?1.87:1.52)
  shadow(0,0,2.77,2*L+.89)
  shadow(0,0,2.12,2*L+.29)
  box('rubber',black,[0,base+.038,0],1.49,.09,2*L-.28)

  const belt=contour(suv?
    [[-1,.987],[-.89,1.036],[-.61,1.077],[.045,1.025],[.53,1.008],[.91,.949],[1,.865]]:
    [[-1,.902],[-.87,.955],[-.57,.965],[.17,.885],[.65,.858],[.9,.796],[1,.699]])
  const rise=contour(suv?
    [[-1,.005],[-.957,.04],[-.9,.243],[-.795,.463],[-.70,.505],[-.43,.534],[-.03,.577],[.125,.55],[.204,.48],[.46,.082],[.523,.017],[.83,.001],[1,.0]]:
    [[-1,0],[-.84,.03],[-.763,.036],[-.65,.125],[-.457,.308],[-.303,.383],[-.096,.428],[.042,.43],[.134,.395],[.237,.312],[.443,.051],[.52,.009],[.88,.003],[1,0]])
  const breadth=contour([[-1,.8],[-.986,.888],[-.948,.962],[-.855,.987],[-.61,1],[-.19,.981],[.29,.982],[.6,1],[.793,.985],[.91,.947],[.976,.867],[1,.73]])
  const width=u=>W*breadth(u)
  const cut=z=>{
    const d=min(...axles.map(a=>abs(z-a)))
    return d>arch?base:r+sqrt(max(0,arch*arch-d*d))
  }
  // These rows selectively compress into the arch, leaving an actual open well.
  const sw=contour([[0,-.088],[.044,-.03],[.083,-.022],[.14,-.029],[.255,-.02],[.64,-.003],[.76,.003],[.81,-.004],[.93,.005],[.982,-.001],[1,-.01]])
  function side(s,u,t,dx=0){
    const h=belt(u), z=L*u, y=mix(base,h,t)
    return [s*(width(u)+sw(t)+dx),max(y,cut(z)),z]
  }
  const outer=(s,u,y,dx=0)=>side(s,u,(y-base)/(belt(u)-base),dx)
  const samples=sorted([...span(40,-1,1),-.993,-.98,-.96,.96,.982,.993,
    ...axles.flatMap(a=>[...signs.flatMap(k=>[(a+k*arch)/L,(a+k*(arch+.002))/L]),...span(22,0,PI).map(t=>(a+arch*cos(t))/L)])])
  const bSide=s=>scale(X,s)
  const rocker=[0,.044,.083,.14], doors=[.14,.255,.48,.64,.76,.81,.90,.93,.982,1]
  for(const s of signs){
    for(const ts of [rocker,doors]){
      grid(ts===rocker&&suv?'trim':'paint',ts===rocker?running:color,samples,ts,(u,t)=>side(s,u,t),bSide(s))
    }
    for(const a of axles){
      wheel(b,s,a,W,r,id)
      rod('rubber',black,[s*(W-.27),r,a],[s*(W-.251),r,a],r-.002,28)
      const points=[[-1,base],...span(25,PI,0).map(t=>[cos(t),r+arch*sin(t)]),[1,base]]
      const lip=points.map(([dz,py])=>{
        const u=(a+dz*arch)/L
        return outer(s,u,py,.011)
      })
      grid('rubber',black,[0,1],lip,(v,p)=>add(p,X,-s*(v*.25+.007)),s>0)
      grid('rubber',black,[0,1],lip,(v,p)=>[s*(W-.25),mix(p[1],r,v),mix(p[2],a,v)],bSide(s))
      tube(suv?'trim':'paint',suv?0x282b2e:color,lip,suv?.024:.013,7)
    }
  }
  const pillars=suv?[-.87,-.854,-.585,-.537,-.104,-.045,.393,.424]:
    [-.66,-.644,-.482,-.451,-.129,-.078,.377,.409]
  const rear=suv?[-.942,-.929,-.785,-.768]:[-.722,-.702,-.333,-.312]
  const front=suv?[.172,.188,.465,.482]:[.112,.129,.428,.445]
  const us=sorted([...span(44,-1,1),...pillars,...front,...rear,-.992,-.981,-.963,-.91,-.88,-.81,-.77,.96,.982,.994])
  const sideTop=(u,t,s)=>{
    const d=rise(u),y=belt(u),w=width(u)
    // Convex door glass tapers toward the roof.
    return [s*(w*(.915-.123*t)-d*.075*t+.015*sin(PI*t)),y+.059+t*(.020+d*.872),u*L]
  }
  const crown=(u,q)=>{
    const d=rise(u), h=belt(u)
    const edge=width(u)*.73-.085*d
    const camber=(1-q*q)
    const curve=.092*camber*(smooth((u+.3)*5)-smooth((-u-.17)*4))*(1-u*u)
    return [q*edge,h+.093+d+(.031+d*.043)*camber,u*L+curve]
  }
  const glassTint=(u,t)=> t>.74?0x15232e:t>.23?0x20323f:0x263741
  const rowGroups=(arr,bounds,paint)=>{
    for(let i=0;i<=bounds.length;i++){
      const l=bounds[i-1]??-1,h=bounds[i]??1, cols=arr.filter(t=>t>=l && t<=h)
      paint(cols,i)
    }
  }
  const welt=0x191d21
  for(const s of signs){
    grid('paint',color,us,[0,.32,.69,1],(u,t)=>{
      const a=side(s,u,1), p=sideTop(u,0,s)
      return [mix(a[0],p[0],t)+s*sin(t*PI)*.014,mix(a[1],p[1],t)+sin(t*PI)*.012,u*L]
    },bSide(s))
    grid('paint',color,us,[0,.34,.7,1],(u,t)=>{
      const a=sideTop(u,1,s), p=crown(u,s)
      return [mix(a[0],p[0],t)+s*sin(t*PI)*.009,mix(a[1],p[1],t)+sin(t*PI)*.008,u*L]
    },bSide(s))
    rowGroups(us,pillars,(cols,i)=>{
      const panel=i===0 || i===8
      const window=i===2 || i===4 || i===6
      grid(panel?'paint':window?'glass':'trim',panel?color:window?glassTint:welt,cols,[0,.23,.55,.86,1],(u,t)=>sideTop(u,t,s),bSide(s))
    })
    const rim=us.filter(v=>v>=pillars[0]&&v<=pillars[7])
    const sill=rim.map(u=>sideTop(u,0,s))
    tube('trim',welt,sill,.017,6)
    tube('chrome',chrome,sill.map(p=>add(p,Y,-.012)),.008,5)
    tube('trim',welt,rim.map(u=>sideTop(u,1,s)),.015,6)
    for(const u of [pillars[0],pillars[7]]) tube('trim',welt,span(4).map(t=>sideTop(u,t,s)),.012,5)
    // Stamped door reveals and flush handles, indexed to the B and C pillars.
    for(const [u,lo] of [[pillars[3],-.366],[pillars[5]-.006,-.049],[pillars[7],.372]]){
      const seam=span(13,.108,1).map(t=>side(s,mix(lo,u,smooth(t)),t,.003))
      seam.push(sideTop(u,0,s))
      tube('rubber',0x272626,seam,.0043,5)
    }
    const rock=span(20,-.37,.372)
    tube('trim',black,rock.map(u=>side(s,u,.108,.003)),.006,5)
    tube('chrome',id===2?0x606264:0xb4b6bb,rock.map(u=>side(s,u,.076,.005)),.009,5)
    for(const u of [suv?-.411:-.373,.006]){
      const p=side(s,u,.849,.004)
      blob('trim',0x303033,p,.009,.029,.084)
      blob('paint',color,add(p,X,s*.017),.025,.018,.092)
      rod('chrome',chrome,add(add(p,X,s*.04),Z,-.06),add(add(p,X,s*.04),Z,.054),.006)
    }
    const u=suv?.342:.325,p=sideTop(u,.22,s)
    rod('trim',rubber,p,add(p,[s*.135,.048,-.06]),.042,8,.032)
    const housing=add(p,[s*.178,.064,-.061])
    blob('trim',rubber,housing,.13,.075,.099,16)
    blob('paint',color,add(housing,[0,.019,.01]),.132,.068,.09,16)
    blob('chrome',0x758691,add(housing,[0,0,-.068]),.102,.055,.031)
    if(suv){
      const rail=span(16,-.712,.126).map(u=>add(crown(u,s*.823),Y,.067))
      for(const i of [0,8,16]) rod('trim',rubber,rail[i],add(rail[i],Y,-.073),.026,8,.049)
      tube('chrome',id===2?0x4b4d50:0xb1b4b9,rail,.022,8,true)
    }
  }
  const lat=span(16,-1,1)
  rowGroups(us,[...rear,...front],(cols,i)=>{
    const glass=i===2||i===6, painted=i%4===0
    grid(painted?'paint':glass?'glass':'trim',painted?color:glass?(u,q)=>abs(q)>.88?0x172330:0x223743:welt,
      lat,cols,(q,u)=>crown(u,q),Y)
  })
  for(const [lo,hi] of [[rear[1],rear[2]],[front[1],front[2]]]){
    for(const s of signs) tube('trim',welt,us.filter(u=>u>=lo&&u<=hi).map(u=>crown(u,s)),.018,6)
  }
  for(const s of signs) {
    tube('trim',welt,us.filter(u=>u>=front[3] && u<.977).map(u=>crown(u,s*.945)),.0045,5)
    const start=front[2]-.029
    tube('trim',rubber,span(6).map(t=>add(crown(start+.014*t,s*.42+.399*(2*t-1)),Y,.012)),.011,6)
  }
  // The upper stop lamp sits under a small visor on the liftgate. Its depth
  // follows the camber of the hatch glass instead of projecting through it.
  if(suv){
    const visor=(q,t)=>add(crown(rear[3]+.008,q),[0,.008+.019*t,-.14*t])
    grid('paint',color,lat,[0,.67,1],visor,Y)
    grid('trim',rubber,lat,[0,1],(q,t)=>add(visor(q,1),Y,-.025*t),[0,0,-1])
    tube('lens',0xad1f19,span(8,-.285,.285).map(q=>add(visor(q,1),[0,-.013,-.008])),.009,6)
    const blade=span(8,-.051,.715).map(q=>add(crown(rear[1]+.024+q*.017,q),[0,.011,-.02]))
    tube('trim',rubber,blade,.011,6)
    rod('trim',rubber,add(crown(rear[1],0),Z,-.022),blade[5],.015,6,.009)
  } else {
    tube('lens',0xa42720,span(7,-.211,.211).map(q=>add(crown(rear[1]+.03,q),Y,.008)),.007,5)
  }
  const filler=span(18,0,TAU).map(a=>side(1,-.788+.029*cos(a),.712+.086*sin(a),.004))
  tube('trim',0x39393b,filler,.0035,4)
  const antenna=crown(suv?-.617:-.247,0)
  blob('paint',color,antenna,.038,.079,.103)
  for(const s of signs){
    fascia(b,{s,L,color,id,side,sideTop,crown})
  }
}

// Wrap the lamp clusters around the front and rear corners onto the fenders.
function fascia(b,{s,L,color,id,side,sideTop,crown}){
  const {grid,tube,face,rod,blob}=b
  const nose=s>0, normal=scale(Z,s), dark=0x111419, silver=0xc7c8ca
  const press=contour([[0,-.032],[.072,.014],[.16,.026],[.255,.035],[.36,.053],[.46,.059],[.5,.047],[.62,.039],[.79,.047],[.91,.033],[1,.002]])
  function shell(q,t,d=0){
    const a=side(1,s,t)
    return [q*a[0],a[1],s*(L+press(t)*(1-q*q)+d)]
  }
  const rim=span(20,-1,1)
  const levels=[0,.044,.072,.083,.14,.16,.255,.36,.46,.5,.62,.76,.79,.81,.9,.93,.982,1]
  for(const [f,c,ts] of [['trim',0x232528,levels.slice(0,5)],['paint',color,levels.slice(4)]])
    grid(f,c,rim,ts,(q,t)=>shell(q,t),normal)
  const edgeShape=(u,t)=>{
    const a=side(u,s,1), p=sideTop(s,0,u)
    return [mix(a[0],p[0],t)+u*sin(t*PI)*.014,mix(a[1],p[1],t)+sin(t*PI)*.012,L*s]
  }
  const end=side(1,s,1)
  const edgeCap=(u,t)=>{
    const a=sideTop(s,1,u),p=crown(s,u)
    return [mix(a[0],p[0],t)+u*sin(t*PI)*.009,mix(a[1],p[1],t)+sin(t*PI)*.008,L*s]
  }
  // A closed fan follows the cambered deck, shoulder radius, and valance.
  const loop=[...rim.map(q=>shell(q,1)),...span(3,.3,1).map(t=>edgeShape(1,t)),...span(3,.25,1).map(t=>sideTop(s,t,1)),
    ...span(3,.26,1).map(t=>edgeCap(1,t)),...span(15,.875,-1).map(q=>crown(s,q)),
    ...span(3,.75,0).map(t=>edgeCap(-1,t)),...span(3,.75,0).map(t=>sideTop(s,t,-1)),
    ...span(3,.7,0).map(t=>edgeShape(-1,t))]
  grid('paint',color,loop,[0,1],(p,t)=>t?[0,end[1]+.048,L*s]:p,normal)
  const inset=(col,lo,hi,w0,w1,d,f='trim')=>{
    grid(f,col,rim,[0,.12,.5,.88,1],(q,t)=>shell(q*mix(w0,w1,t),mix(lo,hi,t),d),normal)
  }
  inset(0x1d2023,.101,.122,.95,.953,.006)
  if(nose){
    inset(0x0f1217,.167,.399,.708,.60,.013)
    inset(dark,.50,.854,.567,.644,.011)
    for(const t of span(5,.54,.836)){
      const k=mix(.55,.616,(t-.5)/.356)
      tube('chrome',0x686b70,rim.map(q=>shell(q*k,t,.018)),.006,5)
    }
    for(const t of [.228,.28,.333])tube('trim',0x373a3f,rim.map(q=>shell(q*.599,t,.024)),.007,5)
    tube('chrome',silver,[shell(-.639,.855,.024),...rim.map(q=>shell(.562*q,.499,.025)),shell(.639,.855,.024)],.012,6)
    tube('chrome',silver,rim.map(q=>shell(.677*q,.855,.016)),.009,5)
  } else {
    inset(0x27292c,.028,.225,.885,.80,.01)
    inset(0x606369,.154,.18,.647,.582,.016,'chrome')
    inset(0x17191a,.501,.513,.85,.843,.013)
    tube('trim',dark,rim.map(q=>shell(q*.91,.958,.006)),.005,5)
    for(const k of signs){
      const cut=span(8,.5,.97).map(t=>shell(k*(.705+.19*(t-.5)),t,.007))
      cut.push(add(crown(-1,k*.934),normal,.008))
      tube('trim',0x323332,cut,.0045,5)
    }
    tube('chrome',silver,rim.map(q=>shell(q*.352,.858,.015)),.009,6)
  }
  const badge=shell(0,nose?.70:.91,.031)
  blob('chrome',silver,badge,.063,.043,.022)
  blob('trim',0x20262e,add(badge,normal,.008),.052,.034,.021)
  tube('chrome',silver,[[-.034,badge[1]+.006,badge[2]+s*.031],[0,badge[1]-.017,badge[2]+s*.031],[.037,badge[1]+.012,badge[2]+s*.031]],.005,5)
  const mid=nose?.424:.697
  const plate=add(shell(0,mid),normal,nose?.038:.028)
  face('trim',0x171b21,plate,[s*.335,0,0],[0,.178,0])
  face('decals',0xffffff,add(plate,normal,.002),[s*.309,0,0],[0,.153,0],[id*256+2,514,252,124])
  for(const k of signs){
    const p=add(plate,[k*.103,.061,0])
    rod('chrome',0x777982,p,add(p,normal,.005),.0045,6)
    const lamp=(a,v,d=0)=>{
      const q=(nose?.599:.489)+a*(nose?.92:1.062)
      const narrow=smooth((a-.53)/.49)
      const t=(nose?.639:.681)+.139*a+.034*sin(PI*a)+v*(nose?.204:.182)*(1-.73*narrow)
      if(q<=1)return shell(k*q,t,d)
      const u=s*(1-(q-1)*.294)
      return add(side(k,u,t,d*.72),normal,d*(1-narrow))
    }
    const arc=sorted([...span(21),nose?(1-.599)/.92:(1-.489)/1.062])
    const patch=(a0,a1,v0,v1,d,c,f)=>{
      const cols=sorted([a0,...arc.filter(a=>a>a0&&a<a1),a1])
      grid(f,c,cols,[v0,(v0+v1)/2,v1],(u,v)=>lamp(u,v,d),[k*.6,0,s])
    }
    patch(0,1,0,1,.014,0x171b20,'trim')
    patch(.029,.956,.086,.925,.018,nose?0x505962:0x841420,'lens')
    patch(.056,.931,.625,.844,.024,nose?0xe5e8eb:0xe0382a,'lens')
    patch(.063,.59,.146,.297,.024,nose?0xb7bdc3:0xef5143,'lens')
    patch(.831,.968,.22,.851,.027,nose?0xe78b27:0xc72223,'lens')
    if(nose){
      for(const a of [.157,.321]){
        const p=lamp(a,.469,.019)
        blob('chrome',0xc5ccd3,p,.045,.044,.022)
        blob('glass',0x2e3e4c,add(p,normal,.01),.036,.035,.019)
      }
      const pocket=(u,v)=>shell(k*mix(.687+.072*(1-v),.945,u),mix(.198,.414,v),.013)
      grid('trim',0x15181a,span(5),[0,.5,1],pocket,normal)
      tube('chrome',silver,span(6,.18,.874).map(u=>add(pocket(u,.29),normal,.008)),.009,6)
    }else{
      patch(.086,.319,.312,.552,.027,0xd2c2af,'lens')
      tube('lens',0xbe302a,span(6,.687,.885).map(t=>shell(k*t,.311,.01)),.016,7)
      const p=shell(k*.628,.076,.025)
      rod('chrome',silver,p,add(p,normal,.033),.047,14)
      rod('rubber',0x0a0c0e,p,add(p,normal,.035),.039,14)
    }
  }
}

// Rounded rural boxes with a rolled lid, red signal flag and numbered door.
function mailbox(b,s,center,i){
  const {place,block,grid,face,box,tube,rod,shadow}=b
  place(s*5.52,.14,center-3.35*s,-s*PI/2)
  block(.29,.68)
  shadow(0,-.094,.48,.65)
  const c=[0x313d42,0xefeadc,0x394639,0x252932,0x536974][(3*i)%5]
  const post=[0xcbc4b4,0x9a795a,0x423432,0xe1dfd6][i%4]
  box('matte',post,[0,.55,-.174],.127,1.12,.127)
  box('matte',post,[0,1.066,-.023],.153,.097,.685)
  box('enamel',0x4a4b45,[0,1.127,.023],.221,.035,.499)
  if(i%3!==2){
    box('matte',post,[0,1.152,-.289],.14,.192,.125)
    box('matte',post,[0,1.257,-.29],.166,.031,.154)
    rod('matte',post,[0,.712,-.132],[0,1.033,.188],.058,4)
  }
  const profile=[[-.117,1.141],...span(14,PI,0).map(a=>[.117*cos(a),1.298+.117*sin(a)]),[.117,1.141]]
  grid('enamel',c,profile,[-.227,.301],([x,y],z)=>[x,y,z],true)
  for(const z of [-.227,.301]){
    const side=Math.sign(z)
    grid('enamel',c,profile.slice(1,-1),[0,1],([x,y],t)=>[x,mix(y,1.139,t),z],Z.map(v=>v*side))
    tube('enamel',i%2===1?0xcfcabc:0x4e5355,profile.map(p=>[...p,z]),.008,6)
  }
  box('enamel',c,[0,1.141,.037],.24,.013,.54)
  box('chrome',0xa4a39c,[0,1.399,.327],.059,.024,.051)
  box('trim',0x282a28,[0,1.43,.295],.034,.027,.074)
  const stamp=[(i%5)*204+3,653+Math.floor(i/5)*96,198,90]
  face('decals',0xffffff,[0,1.262,.303],[.18,0,0],[0,.082,0],stamp)
  face('decals',0xffffff,[-.12,1.22,.079],[0,0,.242],[0,.099,0],stamp)
  for(const k of signs)rod('chrome',0x858a86,[k*.117,1.16,.268],[k*.134,1.16,.268],.013)
  const mount=[.128,1.231,.129],raised=i===3||i===8
  rod('trim',0x141619,mount,add(mount,X,.014),.025,10)
  box('enamel',0xb12819,add(mount,[.012,raised?.138:0,raised?0:-.138]),.015,raised?.29:.026,raised?.026:.29)
  box('enamel',0xbb281c,add(mount,[.012,raised?.25:.037,raised?.037:-.25]),.019,.083,.084)
}

function hydrant(b,s,z){
  const {place,block,shadow,tube,rod,blob}=b
  place(s*5.62,.14,z,-s*PI/2+.1)
  block(.63,.62,1.02)
  shadow(0,0,.91,.93)
  const yellow=0xe5ae30, bolt=0xb38c41, joint=0x6e6250
  rod('enamel',yellow,[0,.007,0],[0,.758,0],.137,20,.146)
  for(const [y,rad,h] of [[.055,.195,.071],[.289,.161,.036],[.328,.154,.018],[.771,.178,.069]]){
    rod('enamel',joint,[0,y-h/2-.008,0],[0,y-h/2,0],rad-.007,20)
    rod('enamel',yellow,[0,y-h/2,0],[0,y+h/2,0],rad,20)
  }
  blob('enamel',yellow,[0,.789,0],.154,.117,.154,20)
  rod('enamel',bolt,[0,.889,0],[0,.968,0],.047,5,.041)
  for(const a of span(6,0,TAU).slice(1)){
    for(const [rad,y] of [[.159,.09],[.154,.804]]){
      const p=[rad*cos(a),y,rad*sin(a)]
      rod('enamel',bolt,p,add(p,Y,.018),.013,6)
    }
  }
  for(const dir of [Z,X,[-1,0,0]]){
    const r=dir===Z?.102:.076,a=[0,.563,0]
    const p=k=>add(a,dir,k)
    rod('enamel',yellow,p(.09),p(.224),r*1.1,16,r)
    rod('enamel',joint,p(.209),p(.23),r+.007,16)
    rod('enamel',yellow,p(.227),p(.26),r+.018,16,r+.016)
    rod('enamel',yellow,p(.26),p(.287),r+.014,16,r*.69)
    rod('enamel',bolt,p(.28),p(.325),r*.45,5)
    const off=cross(dir,Y)
    for(const a of span(6,0,TAU).slice(1)){
      const q=add(add(p(.233),off,(r+.014)*cos(a)),Y,(r+.014)*sin(a))
      rod('enamel',yellow,q,add(q,dir,.027),.009,5)
    }
  }
  for(const k of signs){
    const chain=span(18).map(t=>[k*mix(.252,.109,t),.498-.14*sin(PI*t),mix(.057,.235,t)])
    tube('chrome',joint,chain,.0065,5)
    for(const p of chain)blob('chrome',joint,p,.009,.011,.008,5,3)
  }
}

function refuseCart(b,z,angle,green){
  const {place,block,shadow,box,rod,grid,face}=b
  place(-5.67,.14,z,PI/2+angle)
  block(.675,.76)
  shadow(0,0,1,1.02)
  const plastic=green?0x295140:0x32343a
  const section=[[-.9,1],[.9,1],[1,.9],[1,-.9],[.9,-1],[-.9,-1],[-1,-.9],[-1,.9],[-.9,1]]
  grid('matte',plastic,section,[[.06,.245],[.104,.265],[.918,.318],[.937,.335]],([x,z],[y,r])=>[x*r,y,z*(r+.048)],false)
  for(const s of signs){
    rod('rubber',0x17181a,[s*.219,.135,-.201],[s*.325,.135,-.201],.134,16)
    rod('matte',0x474747,[s*.325,.135,-.201],[s*.335,.135,-.201],.055,10)
    box('matte',plastic,[s*.235,.067,.27],.052,.134,.053)
    rod('matte',plastic,[s*.19,.825,-.34],[s*.19,1.029,-.41],.027)
    rod('matte',plastic,[s*.169,.17,.324],[s*.217,.894,.368],.018)
    rod('matte',plastic,[s*.235,.931,.32],[s*.235,.931,-.33],.018)
  }
  box('matte',0x222729,[0,.94,0],.669,.031,.778)
  box('matte',plastic,[0,.979,0],.681,.061,.791)
  rod('trim',0x212325,[-.316,1.024,-.42],[.316,1.024,-.42],.027)
  for(const t of [-.21,-.076,.076,.21])box('matte',plastic,[t,1.008,0],.042,.025,.618)
  if(green)face('decals',0xffffff,[0,.656,.353],[.312,0,0],[0,.119,.009],[515,284,505,184])
}

function stopSign(b,s){
  const {place,block,shadow,grid,face,rod,box}=b
  place(s*5.68,.14,-s*53.25,s>0?0:PI)
  block(.13,.13,2.92)
  shadow(0,0,.39,.39)
  const galvanized=0x949995
  box('chrome',galvanized,[0,1.766,0],.062,3.532,.041)
  box('chrome',0x7e837d,[0,.146,0],.085,.292,.062)
  for(let i=0;i<24;i++)face('rubber',0x383839,[0,.345+i*.068,.022],[.011,0,0],[0,.013,0])
  const y=2.448,r=.382/cos(PI/8)
  const outline=span(8,PI/8,TAU+PI/8)
  const xy=(a,t)=>[t*r*cos(a),t*r*sin(a)]
  // Separate edge and back faces follow the same 22.5° rotation as the decal.
  grid('chrome',galvanized,outline,[.023,.046],(a,z)=>[r*cos(a),y+r*sin(a),z],false)
  grid('chrome',galvanized,outline,[0,1],(a,t)=>[r*t*cos(a),y+r*t*sin(a),.022],false)
  grid('decals',0xffffff,outline,[0,1],(a,t)=>[r*t*cos(a),y+r*t*sin(a),.047],Z,
    (a,t)=>{ const [px,py]=xy(a,t);return [.25+px*.649,.75+py*.649] })
  for (const k of signs)rod('chrome',0x939795,[0,y+.267*k,.046],[0,y+.267*k,.052],.009,6)
  for(let i=0;i<2;i++){
    const h=3.023+i*.319, len=i?1.273:1.026
    const main=i?Z:X,depth=i?X:Z
    box('chrome',galvanized,[0,h,0],i?.029:len,.262,i?len:.029)
    for(const k of signs){
      face('decals',0xffffff,add([0,h,0],depth,k*.016),scale(main,(i?-k:k)*(len-.006)),[0,.255,0],[514,(1-i)*132+2,508,128])
    }
    rod('chrome',galvanized,[0,h-.186,0],[0,h-.131,0],.045)
  }
}

function streetlamp(b,z){
  const {place,block,shadow,rod,box,tube,blob}=b
  place(5.69,.14,z)
  block(.42,.42)
  shadow(0,0,.91,.91)
  const silver=0xa8aca9, dark=0x636a69
  rod('matte',0xb2aea2,[0,-.021,0],[0,.153,0],.235,12,.208)
  box('enamel',dark,[0,.174,0],.321,.048,.319)
  for(const a of signs) for(const d of signs){
    const p=[a*.119,.191,d*.119]
    rod('chrome',0x6c7173,p,add(p,Y,.036),.021,6)
  }
  rod('enamel',silver,[0,.194,0],[0,7.28,0],.103,12,.057)
  rod('enamel',dark,[0,.194,0],[0,.683,0],.143,12,.118)
  rod('enamel',dark,[0,.682,0],[0,.823,0],.118,12,.086)
  box('enamel',0x8f9293,[-.114,.442,0],.034,.254,.114)
  for(const h of [6.677,7.103,7.262])rod('enamel',dark,[0,h,0],[0,h+.056,0],.079,12)
  rod('enamel',dark,[0,6.706,0],[-.896,7.582,0],.032)
  const curve=span(15).map(t=>[-2.147*t,7.13+1.30*t-.603*t*t,0])
  tube('enamel',silver,curve,.046,10)
  blob('enamel',0x898f8e,[-2.21,7.83,0],.451,.121,.203,20,8)
  blob('trim',0x484f51,[-2.235,7.785,0],.411,.08,.198,18)
  blob('lens',0xd4d5c9,[-2.333,7.74,0],.266,.094,.161,18)
  rod('trim',0x494f51,[-2.156,7.929,0],[-2.156,7.993,0],.045)
}

function utilities(b){
  const {place,block,shadow,box,rod,tube,grid}=b
  const metal=0x8e918e, wood=0x786049, cable=0x282728
  const positions=[-54.6,-33,-11,11,33,54.6]
  const settings=[[-.96,9.459,.376,.013],[0,9.459,.413,.013],[.96,9.459,.384,.013],
    [.113,8.439,.561,.015],[.127,6.883,.679,.021],[.139,6.705,.697,.012]]
  const grain=[0x745843,0x70523b,0x79604a,0x705541,0x694f3b,0x72553b,0x765c45,0x6c513b]
  for(const [i,z] of positions.entries()){
    place(-5.68,.14,z)
    block(.355,.356,9.5)
    shadow(0,0,.788,.788)
    grid('matte',(u,v,j)=>grain[(i+j*5)%8],span(40,0,TAU),[[0,.157],[.36,.152],[4.87,.132],[9.263,.101]],
      (a,[h,r])=>[r*cos(a),h,r*sin(a)],true)
    rod('matte',0x634b36,[0,9.26,0],[0,9.281,0],.102,14)
    box('matte',wood,[0,9.139,.162],2.272,.157,.117)
    for(const k of signs){
      rod('chrome',metal,[0,8.492,.131],[k*.687,9.14,.158],.017,5)
      const path=span(8).map(t=>[k*(.122+.107*sin(PI*t)),8.933+.219*t,.18])
      tube('trim',0x363538,path,.017,6)
    }
    for(const k of [-.96,0,.96]){
      rod('chrome',metal,[k,9.196,.159],[k,9.45,.159],.026)
      for(let j=0;j<3;j++){
        const h=9.238+.065*j
        rod('enamel',0x756f61,[k,h,.159],[k,h+.052,.159],.065,9,.042)
      }
      rod('trim',0x433e37,[k,9.417,.159],[k,9.479,.159],.047,8)
    }
    for(const y of [8.435,6.706,6.881,4.127,2.067]){
      const rad=.171-y*.0053
      rod('chrome',metal,[0,y-.024,0],[0,y+.024,0],rad,12)
    }
    for(const y of [1.634,1.73,1.851])box('enamel',0xc89b42,[.151,y,0],.009,.034,.122)
    if(i===2||i===4){
      // Suspended pole transformer, brackets, bushings and service loop.
      for(const y of [7.232,7.793])box('enamel',metal,[.175,y,0],.353,.071,.145)
      rod('enamel',0x9ea298,[.413,7.092,0],[.413,7.944,0],.257,20)
      for(const y of [7.128,7.902,7.96])rod('enamel',metal,[.413,y-.028,0],[.413,y+.028,0],.277,20)
      for(const k of signs){
        rod('trim',0x473e35,[.413,7.98,k*.109],[.413,8.139,k*.109],.042)
        tube('rubber',cable,span(12).map(t=>[.413-.3*t+.137*sin(PI*t),8.139+.3*t+.113*sin(PI*t),k*.109]),.012,6)
      }
      tube('rubber',cable,span(18,-1,1).map(t=>[.36+.21*sin(PI*t),6.447+.254*cos(PI*t),.081*t]),.018)
      rod('enamel',metal,[.16,.02,0],[.129,6.865,0],.025)
    }
  }
  place(-5.68,.14,0)
  for(const [x,h,sag,r] of settings){
    const path=[]
    for(let j=0;j<positions.length-1;j++){
      for(const t of span(14).slice(0,-1)){
        path.push([x,h-4*sag*t*(1-t),mix(positions[j],positions[j+1],t)+.159])
      }
    }
    path.push([x,h,positions.at(-1)+.159])
    tube('rubber',cable,path,r,5)
  }
}

/** Adds the complete static streetscape and returns its world-space collision bounds. */
export function addStreetProps(scene){
  const b=assembler(scene)
  const cars=[
    {x:3.77,z:-10.5,angle:PI+.008,id:0,suv:true,color:0xedece6},
    {x:-3.75,z:-20.85,angle:-.013,id:1,color:0x24374b},
    {x:-3.75,z:31.7,angle:.009,id:2,suv:true,color:0xa35b41},
    {x:11.65,y:.15,z:27.1,angle:-PI/2+.024,id:3,color:0x989fa4},
  ]
  for(const car of cars)parkedCar(b,car)
  for(let j=0;j<5;j++) for(const s of signs)mailbox(b,s,-44+22*j,2*j+(s>0?1:0))
  for(const s of signs)stopSign(b,s)
  hydrant(b,1,-.34)
  hydrant(b,-1,-42.8)
  refuseCart(b,21.46,.025,true)
  refuseCart(b,22.42,-.077,false)
  utilities(b)
  for(const z of [-33,11,33,54.6])streetlamp(b,z)
  return b.finish()
}
