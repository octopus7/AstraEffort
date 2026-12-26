import * as THREE from 'three'

// 끊어진 원기둥 — the surviving foot and shaft of a fluted limestone column.
// 1.19 m square sole, about 1.85 m to the highest splinter. Ground at the axis.
export const view = [0.5, 0.31, 1]
const {sin,cos,abs,PI,sqrt,pow,floor,max,min} = Math
const tau = PI*2, clamp = v=>min(1,max(0,v))
const C = s=>new THREE.Color(s)
const mix = (a,b,t)=>a.clone().lerp(b,clamp(t))
const tone = (c,t)=>c.clone().multiplyScalar(t)
const V = (x,y,z)=>new THREE.Vector3(x,y,z)
const polar = (r,a,h)=>V(r*sin(a),h,r*cos(a))
const hor = (a)=>V(cos(a),0,-sin(a))
function batch(root,name,roughness=0.88) {
  const p=[],rgb=[],uv=[],index=[]
  function vert(q,c,u,v){
    p.push(q.x,q.y,q.z); rgb.push(c.r,c.g,c.b); uv.push(u,v)
    return p.length/3-1
  }
  function strip(n,rows,sample,wrap=true,reverse=false) {
    const w = wrap?n:n+1
    const start = p.length/3
    for(let j=0;j<=rows;j++)for(let i=0;i<w;i++) {
      let [q,c] = sample(i/n,j/rows,i,j)
      vert(q,c,i/n,j/rows)
      if(j>0 && i<n) {
        const a=start+(j-1)*w+i, b=start+(j-1)*w+(i+1)%w
        if(reverse) index.push(a,a+w,b,b,a+w,b+w)
        else index.push(a,b,a+w,b,b+w,a+w)
      }
    }
  }
  function cap(n,edge,center,c,flip=false){
    const m=vert(center,c,0.5,0.5)
    for(let i=0;i<n;i++)vert(...edge(i/n),sin(i/n*tau)*0.5+0.5,cos(i/n*tau)*0.5+0.5)
    for(let i=0;i<n;i++){
      let a=m+1+i,b=m+1+(i+1)%n
      if(flip) index.push(m,b,a)
      else index.push(m,a,b)
    }
  }
  function build(twoSided=false,facets=false){
    if(!index.length)return
    let g=new THREE.BufferGeometry()
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3))
    g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3))
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
    g.setIndex(index)
    if(facets)g=g.toNonIndexed()
    g.computeVertexNormals()
    const m=new THREE.MeshStandardMaterial({name,roughness,vertexColors:true,side:twoSided?THREE.DoubleSide:THREE.FrontSide})
    const mesh = new THREE.Mesh(g,m)
    mesh.name=name; root.add(mesh)
  }
  function facet(points){
    const ids=points.map(([p,c])=>vert(p,c,.5+p.x,.5+p.z))
    index.push(...ids)
  }
  return {strip,cap,facet,build}
}
export function createProp() {
  const root=new THREE.Group()
  root.name='끊어진 원기둥'
  const stone=batch(root,'Honey limestone • carved and weathered')
  const core=batch(root,'Pale granular limestone fracture',0.96)
  const fissure=batch(root,'Earth filled stone fissures')
  const moss=batch(root,'Cushion moss • olive tips')
  const stems=batch(root,'Ivy • russet stems')
  const ivy=batch(root,'Ivy • waxed foliage',0.66)
  let s=67198
  const rand=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)
  const bone=C(0xc3b79e), ivory=C(0xd7c8a9),ochre=C(0x9d7d60),damp=C(0x736a5a),patina=C(0x6e744c)
  const wave=(a,h)=>.45*sin(3*a+5*h)+.29*cos(6*a-2*h+1)+.19*sin(14*a+9*h+2)+.07*cos(38*a-15*h)
  function color(a,y,b=1) {
    const w=wave(a,y)
    let c=mix(bone,ochre,0.23+w*.32+.08*sin(23*y+3*a))
    c=mix(c,damp,.92-y*1.8+.19*w)
    c=mix(c,patina, .59-y+wave(a+.5,y*1.4)*.52)
    return tone(c,b*(1+.114*w-.043*sin(11*a+y*.5)-.028*sin(19*a+.32*y)))
  }
  function pit(a,y,a0,y0,w,h) {
    const d=abs(Math.atan2(sin(a-a0),cos(a-a0)))/w+abs(y-y0)/h
    return pow(max(0,1-d),.68)
  }
  // Each section carries explicit dark rebates and a narrow light-catching arris.
  function molding(profile,square=false) {
    const n=square?128:112
    function ring(u,j) {
      const a=u*tau, [r,y,b]=profile[j], w=wave(a,y)
      const ch = square ?
        .055*pit(a,y,.735,.132,.16,.099)+.034*pit(a,y,-.35,.135,.073,.062)+.031*pit(a,y,2.4,0,.13,.12)+.025*pit(a,y,1.26,.138,.08,.08):
        .026*pit(a,y,.54,.211,.136,.044)+.024*pit(a,y,-1.16,.37,.1,.073)+.037*pit(a,y,1.37,.37,.19,.11)+.023*pit(a,y,-2.25,.22,.12,.06)
      let R = r+.006*w+.0017*sin(23*a+11*y)
      if(square)R/=max(abs(sin(a)),abs(cos(a)),(abs(sin(a))+abs(cos(a)))/1.905)
      R -= ch
      const H = y===0?0:y+.004*w-ch*.45
      return [polar(R,a,H),color(a,H,b*(1-3*ch))]
    }
    stone.strip(n,profile.length-1,(u,v,i,j)=>ring(u,j))
    for(const l of [0,profile.length-1]){
      stone.cap(n,u=>ring(u,l),V(0,profile[l][1],0),color(0,profile[l][1],.69),l===0)
    }
  }
  molding([[.57,0,.58],[.586,.011,.77],[.596,.029,.87],[.596,.046,.86],[.595,.109,.95],[.592,.123,1],[.575,.14,1.14],[.563,.143,1.03],[.499,.144,.76]],true)
  molding([[.476,.133,.56],[.493,.148,.81],[.508,.166,.97],[.512,.182,1.13],[.509,.198,1.19],[.494,.215,1.17],[.465,.226,.97],[.451,.231,.77],
    [.447,.243,.6],[.432,.25,.59],[.428,.258,.78],[.421,.27,.88],[.422,.286,.97],[.428,.298,.87],[.438,.302,.72],[.457,.305,.84],[.466,.312,1.01],
    [.467,.323,1.18],[.458,.334,1.14],[.439,.338,.95],[.423,.343,.64],[.417,.351,.66],[.42,.362,.82],[.427,.372,1.04],[.425,.384,1.1],[.414,.393,1.14],[.386,.397,.8]])
  const N=160
  // A slanted shear plane with several detached wedges. Keys are fractions of a turn.
  const cuts=[[0,1.29],[.03,1.24],[.055,1.245],[.065,1.19],[.108,1.21],[.15,1.12],[.18,1.07],[.1875,1.14],[.234,1.15],[.26,1.3],[.283,1.29],[.31,1.36],[.35,1.33],[.385,1.53],[.42,1.55],[.47,1.73],[.526,1.765],[.558,1.79],[.591,1.71],[.616,1.72],[.648,1.88],[.694,1.85],[.726,1.78],[.766,1.795],[.802,1.62],[.834,1.58],[.865,1.49],[.883,1.52],[.92,1.5],[.936,1.44],[.952,1.47],[.977,1.3],[1,1.29]]
  function rim(u) {
    u=u-floor(u)
    let i=1
    while(cuts[i][0]<u)i++
    const [x,y]=cuts[i-1], [X,Y]=cuts[i]
    return y+(Y-y)*(u-x)/(X-x)+sin(61*u*tau)*.005+sin(29*u*tau)*.009
  }
  const groove=(a,y)=>{
    const r = min(1,max(0,(y-.415)/.088))
    return sqrt(max(0,1-pow((a/tau*16+.5-floor(a/tau*16+.5)-.5)*2.52,2))) * (r*r*(3-2*r))
  }
  function shaft(a,y) {
    return .398-.022*(y-.39)-.032*groove(a,y)+.004*wave(a,y)
      -.017*pit(a,y,.59,.69,.14,.13)-.016*pit(a,y,-.62,1.13,.095,.09)-.018*pit(a,y,2.85,1.27,.12,.09)
  }
  const rows=[.382,.405,.424,.435,.456,.478,.49,.51,.57,.65,.73,.84,.94]
  function edge(u) {
    const a=u*tau,H=rim(u)-.008
    return [polar(shaft(a,H)-(.024+.009*sin(19*a+1)+.008*cos(12*a)),a,H),tone(ivory,1.06+wave(a,H)*.13)]
  }
  function column(u,j){
    const a=u*tau, h=rim(u), v=j-rows.length
    let y=v<0?rows[j]:v<=8?.94+(h-.94-.072)*(v+1)/9:v===9?h-.04:h-.024
    if(v===11)return edge(u)
    const r=shaft(a,y)-(v===10?.007+.004*wave(a,y):0)
    const b=(1-.29*groove(a,y))*(1.018+.09*wave(a,.12))*(v===10?1.18:v===9?1.07:j===0?.58:1)
    return [polar(r,a,y),color(a,y,b)]
  }
  const last=rows.length+11
  stone.strip(N,last,(u,v,i,j)=>column(u,j))
  stone.cap(N,u=>column(u,0),V(0,rows[0],0),damp,true)
  // Split the break into irregular facets in a disk, then lift them onto
  // a pair of fault planes. Keep the points on the lip welded to the rim.
  const disk=[[-4,-3],[4,-3],[0,5]], samples=[null,null,null]
  let tris=[[0,1,2]]
  function insert(x,y,sample){
    const edges=new Map(), n=disk.length
    disk.push([x,y]); samples.push(sample)
    tris=tris.filter(t=>{
      const [[a,b],[c,d],[e,f]]=t.map(i=>[disk[i][0]-x,disk[i][1]-y])
      const inside=(a*a+b*b)*(c*f-d*e)-(c*c+d*d)*(a*f-b*e)+(e*e+f*f)*(a*d-b*c)
      if(inside<=1e-10)return true
      for(let i=0;i<3;i++){
        const j=t[i],k=t[(i+1)%3],id=min(j,k)*1000+max(j,k)
        if(edges.has(id))edges.delete(id)
        else edges.set(id,[j,k,n])
      }
      return false
    })
    tris.push(...edges.values())
  }
  for(let i=0;i<73;i++){
    const f=.861*sqrt((i+.28)/73),a=i*2.399963
    const x=f*cos(a),z=f*sin(a)
    const p=V(x*.338,0,z*.338)
    const plane=1.48-.785*p.x-.458*p.z
    const q=edge(Math.atan2(x,z)/tau)[0]
    const shift=q.y-(1.48-.785*q.x-.458*q.z)
    p.y=plane+shift*f*f+.066*abs(x+.56*z-.21)+.018*sin(9*z-3*x)+.026*cos(8*x+2*z)+.013*sin(18*x+z)
    insert(z,x,[p,tone(mix(C(0x897560),C(0xb9a987),.47+.215*cos(7*x+1-z*2)+.13*sin(9*z)),.96)])
  }
  for(let i=0;i<N;i++){
    const [p,c]=edge(i/N)
    insert(cos(i*tau/N),sin(i*tau/N),[p,tone(c,.59)])
  }
  for(const t of tris)if(min(...t)>2)core.facet(t.map(i=>samples[i]))
  // Narrow branching, stepped cracks projected onto the actual fluted facets.
  function surface(u,y) {
    const ix=floor(u*N), t=u*N-ix
    function sample(i){
      let j=0
      while(j<last && column(i/N,j+1)[0].y<y)j++
      const p=column(i/N,j)[0]
      if(j===last)return p
      const q=column(i/N,j+1)[0]
      return p.lerp(q,clamp((y-p.y)/(q.y-p.y)))
    }
    return sample(ix).lerp(sample(ix+1),t)
  }
  function crack(path,width) {
    const steps=(path.length-1)*7
    fissure.strip(3,steps,(u,v,i,j)=>{
      const k=min(path.length-2,floor(j/7)),t=j/7-k
      const a=path[k][0]*(1-t)+t*path[k+1][0]+(u-.48)*width*pow(1-v,.7)
      const y=path[k][1]*(1-t)+t*path[k+1][1]
      const p=surface(a,y)
      return [p.add(polar(.0014,a*tau,0)),i===3?bone:i===0?C(0x907e65):C(0x564736)]
    },false)
  }
  crack([[.067,1.185],[.062,1.12],[.068,1.07],[.057,1.01],[.059,.974],[.048,.892],[.049,.86],[.04,.764]],.011)
  crack([[.057,1.01],[.069,.986],[.08,.994],[.085,.951],[.102,.905]],.005)
  crack([[-.118,1.485],[-.129,1.39],[-.122,1.31],[-.124,1.23],[-.143,1.178],[-.145,1.1]],.007)
  crack([[.61,1.699],[.604,1.653],[.618,1.55],[.614,1.488],[.625,1.35]],.009)
  function pad(a,r,y,w,h,d) {
    const foot=polar(r,a,y),dir=hor(a),out=polar(1,a,0)
    const green=mix(C(0x687d34),C(0xaab74a),rand()*.72)
    moss.strip(9,5,(u,v)=>{
      const t=u*tau,b=(v-.45)*PI*.94
      const p=foot.clone().addScaledVector(dir,cos(b)*w*sin(t)).addScaledVector(out,cos(b)*d*cos(t))
      p.y+=h*sin(b)+.003*cos(t*3+1)*cos(b)
      return [p,tone(green,.47+.64*v+.09*sin(t*3))]
    })
  }
  for(const [a0,r0,h0,size,n] of [[-.72,.544,.14,.114,13],[.61,.515,.14,.072,8],[2.44,.56,.143,.12,13],[3.92,.512,.14,.063,7],[-.66,.427,.337,.055,8],[2.3,.44,.327,.051,7],[.55,.43,.267,.05,6]]){
    for(let i=0;i<n;i++){
      const scale=size*(.22+rand()*.38)
      const a=a0+(rand()-.5)*size*3.8
      pad(a,r0+size*(rand()-.36)*.51,h0+.004,scale,.009+scale*.43,scale*.79)
    }
  }
  // Ivy rooted in the seam beneath the upper torus.
  function sprig(a0,h0,turn,count,span) {
    const base=rand()*5
    const guide=(t)=>{
      const y=h0+t*span,a=a0+turn*t+.091*sin(8*t+base)
      const r=y<.348?.476:y<.406?.442:.408-.019*t
      return {p:polar(r,a,y),a}
    }
    stems.strip(5,24,(u,t)=>{
      let {p,a}=guide(t)
      return [p.add(polar(.005*(1-t*.65),u*tau,0)),C(0x806335)]
    })
    for(let k=0;k<count;k++){
      const t=(k+.25)/count,sign=k%2===1?1:-1
      const {p,a}=guide(t), tangent=hor(a),out=polar(1,a,0)
      const w=(.058+.032*rand())*(1-.54*t),h=w*1.42
      const angle=sign*(.47+rand()*.81)
      const down=tangent.clone().multiplyScalar(sin(angle)).add(V(0,-cos(angle),0))
      const side=tangent.clone().multiplyScalar(cos(angle)).add(V(0,sin(angle),0))
      const green=mix(C(0x3b622e),C(0xa5bc3c),.23*rand()+.66*t)
      ivy.strip(4,6,(u,v,i,j)=>{
        const shape=[.015,.61,.79,1,.59,.38,.008][j]
        let q=p.clone().addScaledVector(down,h*v).addScaledVector(side,w*(u-.5)*1.68*shape)
        q.addScaledVector(out,w*(.56*v+.26*sin(v*PI)-.16*abs(2*u-1)*shape))
        return [q,tone(green,(.62+.48*v)*(i===2?1.35:i<2?.89:1))]
      },false)
    }
  }
  sprig(-.67,.33,.51,14,.59)
  sprig(-.72,.334,-.35,7,.218)
  sprig(2.29,.324,-.52,10,.375)
  sprig(.62,.314,.32,7,.223)
  stone.build(); core.build(false,true); fissure.build(true)
  moss.build(); stems.build(); ivy.build(true)
  return root
}
