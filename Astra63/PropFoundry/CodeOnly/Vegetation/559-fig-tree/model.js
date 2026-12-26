import * as THREE from 'three'

// 무화과나무 — young, open-centred common fig. The root collar is at the origin.
export const view = [.395,.27,1]
const V=(...p)=>new THREE.Vector3(...p), C=hex=>new THREE.Color(hex)
const {sin,cos,PI}=Math, tau=2*PI
const mix=THREE.MathUtils.lerp, smooth=THREE.MathUtils.smoothstep
const Y=V(0,1,0), radial=a=>V(sin(a),0,cos(a))
const woodyWind=p=>.128*Math.max(0,p.y-.18)**1.65

function painting(n,fn){
  if(typeof document==='undefined')return null
  const canvas=document.createElement('canvas')
  canvas.width=n;canvas.height=n
  const ctx=canvas.getContext('2d')
  ctx.scale(n,n);fn(ctx)
  const map=new THREE.CanvasTexture(canvas)
  map.colorSpace=THREE.SRGBColorSpace
  map.anisotropy=4
  return map
}

function veins(ctx) {
  // The five primary ribs radiate from the petiole. The small veins branch
  // towards each lobe's teeth. All silhouettes are cut in geometry.
  const grad=ctx.createLinearGradient(0,0,0,1)
  grad.addColorStop(0,'#d3e9a2')
  grad.addColorStop(.43,'#b2d28f')
  grad.addColorStop(1,'#87b98b')
  ctx.fillStyle=grad
  ctx.fillRect(0,0,1,1)
  ctx.translate(.5,.967)
  ctx.scale(.935,-.935)
  function stroke(x,y,X,Y,r,sub=false){
    const d=Math.hypot(X-x,Y-y),nx=(Y-y)/d,ny=(x-X)/d
    for(const [offset,scale,hue] of [[-.7,2.4,'#356c411f'],[0,1.6,'#f5f9952c'],[0,1,sub?'#f1ffbd74':'#ffffbc']]){
      const w=r*scale,a=x+offset*r*nx,b=y+offset*r*ny
      ctx.fillStyle=hue
      ctx.beginPath()
      ctx.moveTo(a-w*nx,b-w*ny)
      ctx.quadraticCurveTo(.43*a+.57*X-w*nx,.43*b+.57*Y-w*ny,X,Y)
      ctx.lineTo(a+w*nx,b+w*ny)
      ctx.fill()
    }
  }
  for(const s of [-1,1]){
    stroke(0,.084,s*.371,.192,.0095)
    stroke(0,.084,s*.436,.696,.011)
    for(const [x,y,x2,y2] of [[.12,.12,.16,.021],[.225,.147,.31,.07],[.233,.15,.335,.302],
      [.22,.4,.433,.443],[.29,.5,.48,.575],[.347,.58,.33,.735],
      [.242,.42,.191,.615],[0,.284,.142,.433],[0,.481,.155,.63],[0,.592,.177,.775],
      [0,.71,.151,.872],[0,.843,.122,.951]]){
      stroke(s*x,y,s*x2,y2,.0056,true)
    }
  }
  stroke(0,.081,0,.995,.0135)
}

function bark(ctx){
  let seed=7035
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  ctx.fillStyle='#f6f2e4';ctx.fillRect(0,0,1,1)
  for(let j=0;j<152;j++){
    const x=random(),y=random(),l=.077+random()*.40,w=.002+random()*.041
    ctx.fillStyle=['#d7b798','#898176','#b1927b','#fffcf4'][j%4]
    ctx.globalAlpha=.09+.41*random()
    ctx.beginPath();ctx.moveTo(x,y-l*.5)
    ctx.bezierCurveTo(x-w,y+.08,x+w*.38,y-l*.04,x+.01,y+l*.5)
    ctx.quadraticCurveTo(x+w,y-.01,x,y-l*.5);ctx.fill()
  }
  for(let j=0;j<88;j++){
    const x=random(),y=random(),r=.004+.025*random()
    for(const k of [0,1]){
      ctx.fillStyle=k?'#917766':'#fffcee';ctx.globalAlpha=k?.45:.92
      ctx.beginPath()
      ctx.ellipse(x,y-k*r*.19,r,k?r*.14:r*.22,-.13,0,tau);ctx.fill()
    }
  }
}

// Every vertex carries a scalar weight, continuous from branch through petiole.
class Batch {
  constructor(){
    this.xyz=[];this.col=[];this.tex=[];this.weight=[];this.index=[];this.seams=[]
  }
  vert(p,c,wind,u,v){
    this.xyz.push(p.x,p.y,p.z)
    this.col.push(c.r,c.g,c.b)
    this.tex.push(u,v)
    return this.weight.push(THREE.MathUtils.clamp(wind,0,1))-1
  }
  tri(a,b,c){this.index.push(a,b,c)}
  tube(n,count,fn){
    for(let j=0;j<count;j++){
      const k=this.weight.length
      for(let i=0;i<=n;i++) {
        const [p,c,w,u=i/n,v=j/(count-1)]=fn(i*tau/n,j,i)
        const a=this.vert(p,c,w,u,v)
        if(i<n&&j<count-1)this.index.push(a,a+1,a+n+1,a+1,a+n+2,a+n+1)
      }
      this.seams.push([k,k+n])
    }
  }
  addTo(root,name,roughness,map=null,twoSided=false){
    const geo=new THREE.BufferGeometry()
    for(const [key,buf,width] of [['position',this.xyz,3],['color',this.col,3],['uv',this.tex,2],['windWeight',this.weight,1]]){
      geo.setAttribute(key,new THREE.Float32BufferAttribute(buf,width))
    }
    geo.setIndex(this.index);geo.computeVertexNormals()
    const normal=geo.attributes.normal
    for(const [a,b] of this.seams){
      const n=V().fromBufferAttribute(normal,a).add(V().fromBufferAttribute(normal,b)).normalize()
      normal.setXYZ(a,n.x,n.y,n.z);normal.setXYZ(b,n.x,n.y,n.z)
    }
    const mat=new THREE.MeshStandardMaterial({name,roughness,map,vertexColors:true,side:twoSided?THREE.DoubleSide:THREE.FrontSide})
    const mesh=new THREE.Mesh(geo,mat)
    mesh.name=name
    root.add(mesh)
  }
}

function frame(tangent,ref=V(0,0,1)){
  const d=tangent.clone().normalize()
  if(Math.abs(d.dot(ref))>.99)ref=V(1,0,0)
  const a=d.clone().cross(ref).normalize()
  return [a,a.clone().cross(d).normalize()]
}

// Each lobe has its own high point and shares the low sinuses with the palm.
const low=[[0,.085],[.082,.021],[.187,.012],[.232,.061],[.309,.07],
  [.372,.167],[.355,.256],[.315,.281],[.229,.319]]
const side=[low.at(-1),[.229,.365],[.358,.377],[.452,.456],[.449,.515],
  [.502,.571],[.456,.687],[.375,.738],[.296,.69],[.179,.548],[.133,.555]]
const half=[side.at(-1),[.149,.634],[.203,.751],[.166,.801],[.156,.895],[.057,.968],[0,1]]
const mirror=pts=>pts.slice().reverse().map(([x,y])=>[-x,y])
const lobes=[low,side,half.concat(mirror(half).slice(1)),mirror(side),mirror(low)]
const centres=[[.203,.169],[.308,.521],[0,.763],[-.308,.521],[-.203,.169]]

export function createProp(){
  const root=new THREE.Group()
  root.name='Common fig'
  const wood=new Batch(),shoots=new Batch(),blades=new Batch(),fruit=new Batch()
  let seed=559
  const rand=(a=0,b=1)=>mix(a,b,(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const veinMap=painting(384,veins)

  function branch(controls,n=8,type='wood'){
    if(type==='trunk'||type==='wood'){
      const midline=new THREE.CatmullRomCurve3(controls.map(([x,y,z])=>V(x,y,z)))
      const widths=controls.map(a=>a[3])
      controls=midline.getPoints((controls.length-1)*2).map((p,j)=>[
        p.x,p.y,p.z,.5*(widths[Math.floor(j/2)]+widths[Math.ceil(j/2)])])
    }
    const pts=controls.map(([x,y,z])=>V(x,y,z))
    const b=type==='shoot'?shoots:wood
    const twist=rand(.1,.39),phase=rand(0,tau)
    let ref=V(0,0,1)
    const axes=pts.map((p,j)=>{
      const tangent=pts[Math.min(pts.length-1,j+1)].clone().sub(pts[Math.max(0,j-1)])
      const axes=frame(tangent,ref)
      ref=axes[1]
      return axes
    })
    b.tube(n,pts.length,(a,j,i)=>{
      const [x,z]=axes[j],t=j/(pts.length-1),angle=a+twist*t
      const flute=sin(5*a+phase+t*2)+.64*cos(3*a+phase-.9*t)
      const r=controls[j][3]*(1+flute*(type==='trunk'?.112:.063))
      const p=pts[j].clone().addScaledVector(x,sin(angle)*r).addScaledVector(z,cos(angle)*r)
      let tint=C(0x674e41).lerp(C(0x988766),smooth(p.y,.06,1.14))
      if(type==='shoot')tint.lerp(C(0x9ba444),smooth(t,0,.87))
      if(type==='root')tint.lerp(C(0x4d5034),smooth(t,.23,1)*.55)
      tint.multiplyScalar((.94+.165*flute+.083*cos(a+phase))*(.68+.32*smooth(p.y,.002,.23)))
      p.y=type==='trunk'&&j===0?0:Math.max(0,p.y)
      return [p,tint,type==='shoot'?mix(woodyWind(p),.51,t*t):woodyWind(p),i/n,t]
    })
  }
  function petiole(a,b,r1,r2,w,v) {
    const [x,z]=frame(b.clone().sub(a))
    shoots.tube(4,2,(t,j)=>{
      const p=(j?b:a).clone()
      const r=j?r2:r1
      p.addScaledVector(x,sin(t)*r).addScaledVector(z,cos(t)*r)
      return [p,C(j?0xbcce58:0x738234),j?v:w]
    })
  }

  function blade(start,angle,len,pitch,fall,wind,young) {
    const f=radial(angle),side=radial(angle-PI/2),bank=rand(-.46,.46)
    const span=rand(.86,1.12)*(young?.78:1),bend=rand(-.15,.15)
    const phase=rand(-2,2),open=rand(.78,1.22)
    const warmth=young?1:rand(.06,.94)
    const base=C(0x488e78).lerp(C(0x8cba4e),warmth)
    const tip=C(0x84b97a).lerp(C(0xd4df5a),warmth)
    const tint=rand(.74,1.01)*(.71+.29*smooth(start.y,.94,1.85))
    const point=([u,v],crease=0)=>{
      const x=u*span*(1+.067*sin(13*v+phase))
      const y=(v-.085)*(1+Math.abs(u)*.19*(open-1)+.055*sin(8*u+phase))
      const a=pitch-fall*y,roll=bank+bend*y
      const dx=(sin(pitch)-sin(a))/fall,dy=(cos(a)-cos(pitch))/fall
      const fold=(crease-.24*Math.abs(x)+x*x*.30+.021*sin(12*u+phase+9*v))*Math.min(1,6*Math.hypot(x,y))
      const p=start.clone().addScaledVector(f,len*(dx-fold*sin(a)+bend*y*y*.46))
        .addScaledVector(Y,len*(dy+fold*cos(a)+x*sin(roll)))
        .addScaledVector(side,len*(x*cos(roll)+bend*y*y))
      const flex=smooth(Math.hypot(y,x*.86),0,.94)
      const col=base.clone().lerp(tip,.24+.64*flex).multiplyScalar(tint*(.91+crease*2+.09*sin(7*u+v+phase)))
      if(!veinMap)col.multiply(C(0xb0ce85))
      return blades.vert(p,col,mix(wind,1,flex),.5+u*.935,.033+v*.935)
    }
    const palm=point([0,.345],.046)
    const notches=lobes.map(l=>point(l[0],-.019))
    for(let j=0;j<5;j++){
      const first=notches[j],last=notches[(j+1)%5],arc=lobes[j]
      const vein=point(centres[j],j===2?.04:.025)
      let prev=first
      for(let k=1;k<arc.length;k++){
        const next=k===arc.length-1?last:point(arc[k],.013*sin(k*2.6+phase))
        blades.tri(vein,prev,next)
        prev=next
      }
      blades.tri(vein,last,first)
      blades.tri(palm,first,last)
    }
  }

  function fig(anchor,angle,size,ripe,wind) {
    const out=radial(angle),neck=anchor.clone().addScaledVector(out,.044*size).addScaledVector(Y,.009*size)
    const d=out.clone().multiplyScalar(.34).sub(Y).normalize()
    const [x,z]=frame(d,out)
    petiole(anchor,neck,.006,.0055,wind,wind+.01)
    const stages=[0x7d8e38,0x9fad40,0x708e34,0x858d38,0x92a43b,0xcba752,0xb47f49,0x763624]
    const plums=[0x869039,0x9e7848,0x984568,0x85316a,0x56275e,0x702959,0xbf614e,0x4f2430]
    const shape=[[0,.006],[.017,.014],[.039,.030],[.065,.0455],[.091,.044],[.106,.029],[.114,.008],[.11,.0003]]
    const shift=rand(0,4),tone=rand(.89,1.13)
    fruit.tube(9,shape.length,(a,j)=>{
      const [depth,width]=shape[j]
      const p=neck.clone().addScaledVector(d,size*depth).addScaledVector(out,size*sin(depth*31)*.008)
        .addScaledVector(x,sin(a)*width*size).addScaledVector(z,cos(a)*width*.94*size)
      const col=C(stages[j]).lerp(C(plums[j]),ripe)
      col.multiplyScalar(tone*(.96+.17*cos(a+shift)+.11*sin(4*a)))
      return [p,col,wind+.012+.064*j/7]
    })
  }

  function spray(base,end,direction,total,figs=[]) {
    const A=V(...base),B=V(...end),az=radial(direction)
    const pos=t=>A.clone().lerp(B,t).addScaledVector(az,sin(t*PI)*.044)
    const controls=[]
    for(let i=0;i<6;i++){
      const p=pos(i/5)
      controls.push([p.x,p.y,p.z,mix(.024,.005,i/5)])
    }
    branch(controls,6,'shoot')
    for(let j=0;j<total;j++){
      const t=.18+.82*j/(total-1),n=pos(t)
      const a=direction+j*2.39+rand(-.28,.28)
      const young=j===total-1,flex=mix(woodyWind(n),.51,t*t)
      const stalk=n.clone().addScaledVector(radial(a),rand(.052,.104)).addScaledVector(Y,rand(.035,.080)+.013*t)
      const len=rand(.248,.356)*(young?.73:1)
      petiole(n,stalk,.0054,.0037,flex,flex+.12)
      blade(stalk,a+rand(-.20,.20),len,young?rand(.75,1.11):rand(-.24,.48)+.24*t,
        young?rand(.35,.72):rand(.78,1.63),flex+.12,young)
    }
    for(const [t,angle,s,r] of figs){
      const pt=pos(t)
      fig(pt,angle,s,r,mix(woodyWind(pt),.51,t*t))
    }
  }

  // Splayed root flare and a trunk that forks below the lowest fruiting wood.
  branch([[0,0,0,.168],[.012,.064,.008,.153],[.031,.197,.018,.121],
    [-.022,.362,-.007,.111],[-.068,.512,-.025,.108],[-.034,.659,-.014,.092],
    [.098,.848,-.005,.079],[.196,1.052,-.05,.062],[.171,1.245,-.101,.049],
    [.112,1.454,-.111,.042],[.145,1.643,-.073,.026],[.183,1.801,-.048,.016]],13,'trunk')
  for(let i=0;i<6;i++){
    const a=i*tau/6+.22,r=rand(.235,.367),d=radial(a),e=radial(a+rand(-.4,.4))
    branch([[.015,.233,.015,.046],[d.x*.072,.135,d.z*.072,.079],[d.x*.146,.059,d.z*.146,.063],
      [d.x*r*.72,.027,d.z*r*.72,.042],[e.x*r,.002,e.z*r,.016],[e.x*(r+.036),0,e.z*(r+.036),.002]],7,'root')
  }
  // The healed collar of a pruned sucker.
  const scar=[[.072,.046,.053,0x764c33],[.122,.036,.043,0x95714c],
    [.131,.027,.032,0xc19766],[.129,.022,.027,0x785238],[.123,.0006,.0006,0x513125]]
  wood.tube(10,5,(a,j)=>{
    const [rad,w,h,color]=scar[j],out=radial(.53)
    const p=V(-.023,.356,-.004).addScaledVector(out,rad+.014-.44*h*cos(a)).addScaledVector(radial(.53-PI/2),w*sin(a))
      .addScaledVector(Y,h*cos(a))
    return [p,C(color),woodyWind(p)]
  })
  branch([[-.037,.433,-.018,.077],[-.188,.586,.027,.079],[-.354,.679,.065,.066],
    [-.484,.727,.108,.053],[-.594,.862,.108,.049],[-.7,.962,.143,.041],[-.823,1.043,.121,.025]],9)
  branch([[-.473,.727,.111,.042],[-.429,.833,.278,.038],[-.43,.914,.386,.033],[-.365,1.056,.484,.020]],7)
  branch([[-.052,.59,-.028,.062],[-.132,.82,-.179,.059],[-.255,1.021,-.291,.051],
    [-.419,1.162,-.349,.042],[-.525,1.312,-.305,.038],[-.564,1.455,-.227,.025]],8)
  branch([[.081,.814,-.004,.067],[.254,.878,.106,.059],[.413,.924,.237,.051],
    [.516,1.003,.339,.042],[.681,1.031,.369,.037],[.794,1.139,.39,.022]],9)
  branch([[.587,1.012,.352,.04],[.727,1.093,.243,.034],[.766,1.257,.146,.023]],7)
  branch([[.17,.991,-.034,.055],[.305,1.137,-.229,.046],[.498,1.225,-.329,.039],
    [.644,1.289,-.394,.035],[.727,1.419,-.369,.023]],8)
  branch([[-.04,.656,-.051,.056],[-.065,.785,-.253,.046],[.01,.856,-.414,.042],
    [.023,.975,-.592,.036],[-.023,1.082,-.674,.024]],8)
  // Lower canopy, with hanging pairs in the light on the front of the shoots.
  spray([-.793,1.014,.125],[-.93,1.237,.217],-1.18,7,[[.14,.72,1,.96],[.31,.05,.84,.32]])
  spray([-.656,.926,.128],[-.744,1.202,-.134],-2.4,7)
  spray([-.572,.845,.111],[-.638,1.057,.406],-.51,6,[[.26,.66,1.18,1],[.445,-.22,1.04,.89]])
  spray([-.417,.935,.408],[-.327,1.193,.526],.7,7,[[.29,.53,.87,.03]])
  spray([-.546,1.406,-.247],[-.68,1.609,-.296],-1.63,7)
  spray([-.413,1.163,-.349],[-.262,1.49,-.488],2.41,6,[[.44,-2.04,.85,.89]])
  spray([-.517,1.295,-.314],[-.464,1.563,.007],.14,7,[[.26,-.03,1.15,.91],[.53,.9,.77,.16]])
  spray([.751,1.102,.384],[.909,1.334,.466],1.23,7,[[.15,.52,1.12,.93],[.35,1.6,.85,.11]])
  spray([.46,.957,.283],[.456,1.199,.593],-.34,7,[[.39,1.12,1.17,1],[.27,-1.08,1.04,.93]])
  spray([.754,1.198,.175],[.805,1.47,.111],1.45,6,[[.38,1.14,.95,.1]])
  spray([.712,1.389,-.374],[.867,1.579,-.381],1.56,7,[[.136,1.29,1,.97]])
  spray([.498,1.225,-.33],[.493,1.545,-.569],2.89,7)
  spray([.024,.977,-.616],[.174,1.275,-.72],1.82,6,[[.29,2.87,1.05,1]])
  spray([-.008,1.064,-.661],[-.236,1.279,-.75],-2.14,6,[[.26,-2.1,.84,.13]])
  // Upper fruiting crown.
  spray([.173,1.742,-.058],[.20,1.981,-.13],.58,7,[[.28,.24,.89,.12]])
  spray([.124,1.529,-.084],[-.132,1.785,-.06],-1.72,7,[[.34,.04,1,.96]])
  spray([.144,1.598,-.07],[.43,1.782,-.18],1.87,6)
  spray([.133,1.386,-.104],[.06,1.65,.205],-.45,7,[[.38,.64,1.06,1],[.56,-.39,.85,.39]])
  spray([-.469,.774,.125],[-.216,1.046,.153],.89,5,[[.4,.53,1.09,.92]])
  spray([.154,1.296,-.109],[.384,1.456,.222],.32,5,[[.39,.98,1.03,.95],[.25,-.79,1.08,.98]])
  wood.addTo(root,'Silvery fig bark and olive root flares',.9,painting(256,bark))
  shoots.addTo(root,'Green fig shoots and petioles',.79)
  blades.addTo(root,'Palmately lobed fig leaves',.79,veinMap,true)
  fruit.addTo(root,'Honey green and ripe purple figs',.57)
  return root
}
