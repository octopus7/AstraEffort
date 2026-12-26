import * as THREE from 'three'

// 썩은 목재 더미 — fallen, nail-bound remains of a timber span.
// Y=0 along the lower baulks. Dimensions and placement below are in meters.
export const view=[.54,.715,1]
const {PI,sin,cos,exp,abs,max,min,sqrt,pow}=Math
const TAU=PI*2, V=(x,y,z)=>new THREE.Vector3(x,y,z)
const C=hex=>new THREE.Color(hex), sat=t=>max(0,min(1,t))
const mix=(a,b,x)=>a.clone().lerp(b,sat(x))
const tint=(a,k)=>a.clone().multiplyScalar(k)

// Paint longitudinal fibers in a distorted coordinate field around the knots.
function grain(seed,cross=false){
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const canvas=document.createElement('canvas')
  canvas.width=cross?384:1024;canvas.height=cross?384:256
  const g=canvas.getContext('2d')
  function fill(points,color){
    g.beginPath()
    for(const [x,y] of points)g.lineTo(x,y)
    g.closePath();g.fillStyle=color;g.fill()
  }
  function stroke(points,color,width){
    g.beginPath()
    for(const [x,y] of points)g.lineTo(x,y)
    g.strokeStyle=color;g.lineWidth=width;g.stroke()
  }
  g.fillStyle=cross?'#d6bc9c':'#e6dace';g.fillRect(0,0,1024,384)
  if(cross){
    const ring=(r,a)=>[129+r*(1+.04*cos(a*4+r*.02))*cos(a),288+r*(1+.03*sin(7*a))*sin(a)*.91]
    let r=15
    for(let k=0;k<27;k++){
      const path=Array.from({length:98},(_,i)=>ring(r,i*TAU/97))
      stroke(path,'rgba(88,48,25,.31)',1+rand()*4)
      stroke(path.map(([x,y])=>[x,y+3]),'rgba(247,220,163,.49)',1.5)
      r+=10+rand()*14
    }
    for(const [a,r] of [[.5,76],[1.96,118],[3.47,52],[5.32,181]]){
      const path=[]
      for(let i=0;i<12;i++)path.push(ring(r+i*33,a+rand()*.019))
      stroke(path,'#684f43',4)
    }
  }else{
    const knots=[[210+rand()*152,44+rand()*50,1],[668+rand()*186,123+rand()*72,.67]]
    function ordinate(x,y){
      let dy=7*sin(x*.009+y*.019)+3*cos(x*.022+1.04*y*.008)+1.1*sin(.053*x+y*.15)
      for(const [kx,ky,r] of knots){
        const s=(y-ky)/r
        dy+=1.29*s*exp(-pow(s/36,2)-pow((x-kx)/(68*r),2))
      }
      return y+dy
    }
    for(let j=-2;j<38;j++){
      const y=j*8,h=4+5*rand(),path=[]
      for(let i=0;i<=80;i++){
        const x=i*13
        path.push([x,ordinate(x,y)])
      }
      for(let i=80;i>=0;i--){
        const x=i*13
        path.push([x,ordinate(x,y+h+1.9*cos(.017*x+j))])
      }
      fill(path,j%3?'rgba(101,73,53,'+(.03+.16*rand())+')':'rgba(255,247,225,.39)')
    }
    for(let j=0;j<98;j++){
      const x0=rand()*1130-147,y=rand()*266-5,len=51+rand()*375,w=.35+rand()*2
      const path=[]
      for(let i=0;i<=24;i++){
        const x=x0+len*i/24
        path.push([x,ordinate(x,y)+.53*cos(i*.86)])
      }
      for(let i=24;i>=0;i--){
        const x=x0+len*i/24
        path.push([x,ordinate(x,y)-w*sin(PI*i/24)])
      }
      fill(path,j%3?'rgba(99,58,34,.47)':'rgba(255,239,205,.69)')
    }
    for(const [x,y,r] of knots){
      const p=ordinate(x,y)
      for(let k=0;k<5;k++){
        const path=[]
        for(let i=0;i<80;i++){
          const t=TAU*i/79
          path.push([x+(39-7*k)*r*cos(t),p+(17-3*k)*r*sin(t)+1.8*sin(2*t+1)])
        }
        fill(path,['#a77e5d','#d2ac83','#75513d','#9e785c','#513d32'][k])
      }
      stroke([[x,p],[x-60,p+4],[x-86,p+2],[x-151,p+9]],'rgba(64,41,27,.66)',2)
    }
    for(let i=0;i<6;i++){
      const x0=i%2?0:1024,y=rand()*200+25,len=(104+rand()*237)*(i%2?1:-1)
      const strip=[]
      for(let k=0;k<13;k++){
        let x=x0+len*k/12
        strip.push([x,ordinate(x,y)+rand()*5])
      }
      stroke(strip.map(([x,y])=>[x,y+3]),'rgba(255,230,195,.74)',2.9)
      fill(strip.concat(strip.slice().reverse().map(([x,y],j)=>[x,y-j*.57])),'#664438')
    }
  }
  const texture=new THREE.CanvasTexture(canvas)
  texture.name=cross?'Oak • radial checks':'Oak • open pores and splits'
  texture.colorSpace=THREE.SRGBColorSpace; texture.anisotropy=4
  return texture
}

function batch(group,name,roughness=.95,map=null,metalness=0){
  const pos=[],rgb=[],uv=[],index=[]
  function grid(n,m,fn,reverse=false,closed=false){
    const start=pos.length/3,w=closed?n:n+1
    for(let j=0;j<=m;j++)for(let i=0;i<w;i++){
      const u=i/n,v=j/m
      const [p,c,s=u,t=v]=fn(u,v,i,j)
      pos.push(p.x,p.y,p.z);rgb.push(c.r,c.g,c.b);uv.push(s,t)
      if(j===m||i===n)continue
      const a=start+j*w+i,b=start+j*w+(i+1)%w
      if(reverse)index.push(a,a+w,b,b,a+w,b+w)
      else index.push(a,b,a+w,b,b+w,a+w)
    }
  }
  function finish(){
    if(!index.length)return
    const g=new THREE.BufferGeometry()
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3))
    g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3))
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
    g.setIndex(index);g.computeVertexNormals()
    const mat=new THREE.MeshStandardMaterial({name,roughness,metalness,vertexColors:true,map,side:THREE.DoubleSide})
    const mesh=new THREE.Mesh(g,mat)
    mesh.name=name; group.add(mesh)
  }
  return {grid,finish}
}
export function createProp(){
  const group=new THREE.Group()
  group.name='썩은 목재 더미'
  const fibers=[0,1].map(i=>batch(group,['Oak • rain grayed','Oak • crumbling heartwood'][i],.94,grain(10891+i*7051)))
  const ends=batch(group,'Oak • exposed ends',.95,grain(980,true))
  const rot=batch(group,'Oak • deep rot')
  const moss=batch(group,'Moss • bottle green and lime')
  const fungus=batch(group,'Ochre bracket fungi',.73)
  const metal=batch(group,'Wrought iron • old rust',.8,null,.31)
  const damp=C('#5f6954'), decay=C('#3a432e'), dry=C('#9b774e')
  let seed=1101
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  let id=0
  function board(x,y,z,L,W,H,yaw,pitch,color,damage){
    const along=V(cos(yaw)*cos(pitch),sin(pitch),-sin(yaw)*cos(pitch))
    const up=V(-cos(yaw)*sin(pitch),cos(pitch),sin(yaw)*sin(pitch))
    const front=V(sin(yaw),0,cos(yaw))
    const origin=V(x,y,z)
    const locate=(a,h,b)=>origin.clone().addScaledVector(along,a).addScaledVector(up,h).addScaledVector(front,b)
    const wood=fibers[id%2],s=id*1.624+.17
    const narrow=W<.14
    const N=narrow?9:13,K=narrow?9:14,M=H<.1?6:8
    const B=min(.012,H*.111,W*.111)
    const prog=(i,n,edge)=>i===0?0:i===n?1:edge+(1-edge*2)*(i-1)/(n-2)
    const U=i=>prog(i,N,B/L), Z=i=>prog(i,K,B/W), Y=j=>prog(j,M,B/H)
    const splitLeft=3+id%4,splitRight=K-3-id%4
    const grainLeft=Array.from({length:K+1},(_,i)=>
      L*damage*(.45*rand()+.44*abs(i/K-.52)+(i===splitLeft?1:.06)))
    const grainRight=Array.from({length:K+1},(_,i)=>
      L*damage*(.39*rand()+.24*sin(i*1.37+2)+.17+(i===splitRight?1.02:.08)))
    const bow=H*(.022+.018*sin(s))
    const timber=C(color)
    const lightFace=(u,w,h)=>{
      const wv=sin(u*9+w*5+h*1.52+s)+.58*cos(u*16-w*7+s)
      let c=mix(timber,damp,.39+.45*wv-.136*h)
      if(y<.05)c=mix(c,decay,.94-h+.25*wv)
      c=mix(c,decay,.58-.91*h+.35*wv)
      c.multiplyScalar(1+.095*cos(2*s+u*9)-.15*(1-sat(h*1.4)))
      return c
    }
    function shape(i,k,j){
      const u=U(i),h=Y(j),w=Z(k)
      const bm=(i===0||i===N?1:0)+(k===0||k===K?1:0)+(j===0||j===M?1:0)
      const inset=bm>1?B*(1-1/sqrt(bm)):0
      const left=grainLeft[k],right=grainRight[k]
      let a=(u-.5)*L+(1-u)*left-u*right
      a+=((1-u)*cos(s+8*h)+u*sin(s+7*h))*.013*H/.15
      if(i===0)a+=inset
      if(i===N)a-=inset
      let depth=(w-.5)*W+sin(4*u+s)*.014*W+.0035*cos(u*9+s+h*3.2)
      if(k===0)depth+=inset
      if(k===K)depth-=inset
      let b=h*H+bow*sin(PI*u)*h+.003*sin(5.3*u+s+18*w)*h
      if(j===0)b+=inset
      if(j===M)b-=inset
      let cavity=0
      if(k===splitLeft)cavity+=pow(1-u,6)
      if(k===splitRight)cavity+=pow(u,5)
      if(j===M)b-=H*.105*cavity
      const c=lightFace(u,w,h)
      const chalkEdge=(bm>1?1.23:1)*(j===0?.72:1)
      const shade=(.97+.156*cos(w*21+s)+.092*sin(h*16+s))*(.55+.47*sat(h*1.85))
      const stain=(1-cavity*.71)*(.68+.31*sat(min(u,1-u)*6))
      c.multiplyScalar(chalkEdge*shade*stain)
      return [locate(a,b,depth),c]
    }
    // Seat the longest splinter of each fallen piece on the floor.
    if(y<.06||pitch<-.4){
      let low=Infinity
      for(let i=0;i<=N;i++)for(let k=0;k<=K;k++)low=min(low,shape(i,k,0)[0].y)
      origin.y-=low
    }
    const flip=id%2
    for(let b=0;b<=1;b++){
      wood.grid(N,K,(u,v,i,k)=>{
        const [p,c]=shape(i,k,b*M)
        return [p,c,flip?1-U(i):U(i),b?Z(k):1-Z(k)]
      },!!b)
      wood.grid(N,M,(u,v,i,j)=>{
        const [p,c]=shape(i,b*K,j)
        return [p,c,flip?U(i):1-U(i),b?1-Y(j):Y(j)]
      },!b)
      ends.grid(K,M,(u,v,k,j)=>{
        const [p,c]=shape(b*N,k,j)
        const face=mix(c,dry,.33+.29*sin(k+s))
        const br=(b?grainRight[k]:grainLeft[k])/(L*damage)
        return [p,tint(face,1.11-.59*min(1,br)),Z(k),Y(j)]
      },!!b)
    }
    // Splits continue into the top fibers beyond the missing splinters.
    if(damage>.076)for(const side of [0,1]){
      const k=side?splitRight:splitLeft
      rot.grid(2,5,(u,v,i,j)=>{
        const [p]=shape(side?N-j:j,k,M)
        const shake=sin(j*4.7+s)*.003
        p.addScaledVector(front,(u-.5)*.014*(1-v)+shake)
        p.addScaledVector(up,.0026)
        return [p,i===2?C(0x966540):C(0x382619)]
      })
    }
    id++
    return {locate,front,up,along,L,W,H}
  }
  const front=board(-.04,0,.332,1.96,.232,.203,.094,0,'#a87049',.114)
  board(-.061,0,-.346,1.81,.227,.208,-.087,0,'#8b694e',.091)
  board(.117,0,-.011,1.68,.255,.168,.035,0,'#807055',.15)
  const left=board(-.464,.202,.022,1.31,.204,.156,1.897,0,'#b0784e',.141)
  const right=board(.429,.199,-.038,1.37,.246,.184,1.307,0,'#9b6a48',.097)
  const top=board(.008,.359,.113,1.79,.302,.139,-.159,.027,'#c69868',.127)
  const behind=board(-.094,.357,-.257,1.884,.292,.116,.088,.028,'#977458',.108)
  const loose=board(-.116,.488,-.039,1.46,.169,.093,.421,-.016,'#9f7353',.139)
  const sliver=board(.079,.004,.588,1.22,.114,.073,.044,.007,'#a5845e',.212)
  board(-.729,.003,.559,.528,.106,.057,.53,0,'#90654b',.185)
  board(.629,0,-.531,.592,.124,.108,.346,0,'#9d6848',.223)
  const brace=board(-.112,.29,.561,1.35,.166,.082,-.581,-.461,'#b88653',.122)

  function nail(b,x,z,size,lean){
    const origin=b.locate(x,b.H-.009,z)
    const shape=[[.005,0,0],[.006,.02,.04],[.006,.049,.42],[.006,.063,1],[.016,.064,1],
      [.019,.068,1],[.018,.077,1],[.014,.081,1],[.0001,.081,1]]
    metal.grid(6,shape.length-1,(u,v,i,j)=>{
      const [r,h,bias]=shape[j],a=TAU*u+.15
      const p=origin.clone().addScaledVector(b.up,size*(h-.34*lean*bias*r*sin(a)))
      p.addScaledVector(b.front,size*r*cos(a)).addScaledVector(b.along,size*(r*sin(a)+bias*lean*.033))
      const rust=mix(C(0x492f27),C(0x986245),.5+.42*sin(j+i*2.4))
      return [p,j===7?C(0xc18960):rust]
    },false,true)
  }
  nail(top,.42,-.051,.99,.8)
  nail(top,.487,.057,.52,-.32)
  nail(behind,-.611,.001,.8,-.43)
  nail(loose,-.341,.007,1.12,-1.04)
  nail(brace,.33,.011,.9,.73)

  // Layered fans grow out of the outer face where old timber stays damp.
  function shelf(b,x,height,r,turn){
    const o=b.locate(x,height,b.W*.48)
    const profile=[[.035,.13,'#865137'],[.49,.15,'#c47631'],[.67,.13,'#994423'],[.83,.095,'#d87932'],
      [.94,.052,'#f0b856'],[1,.01,'#ffda87'],[.986,-.067,'#f7d9a6'],[.821,-.106,'#d5ad7a'],
      [.37,-.198,'#aa7745'],[.02,-.233,'#815334']]
    fungus.grid(16,profile.length-1,(u,v,i,j)=>{
      const [radius,h,hex]=profile[j],a=(u-.5)*3.89
      const w=.058*sin(6*a+turn)+.035*cos(11*a+1)
      const d=radius*r*(1+w)
      const p=o.clone().addScaledVector(b.along,d*sin(a)).addScaledVector(b.front,.82*d*cos(a))
      p.addScaledVector(b.up,r*(h+.43*w*radius+.096*sin(2*a+turn)*radius)+turn*r*.05*cos(a))
      return [p,tint(C(hex),(.88+.12*cos(4*a+turn))*(.63+.4*sat(2*radius)))]
    })
  }
  for(const args of [[front,-.2,.123,.11,.39],[front,-.314,.103,.067,1.17],[front,-.263,.061,.083,-.4],
    [front,.462,.121,.071,.79],[front,.548,.104,.047,2.21],[top,-.454,.084,.082,.48],
    [top,-.361,.072,.061,1.5],[left,.125,.074,.072,.96],[behind,.26,.059,.069,.01],
    [right,-.434,.134,.087,1.19],[right,-.355,.102,.058,.46],[right,-.446,.066,.071,.2]])shelf(...args)

  // Triangular splinters shaken free of the old mortises.
  function chip(x,z,yaw,length,width,h){
    const a=V(cos(yaw),0,-sin(yaw)),w=V(sin(yaw),0,cos(yaw))
    const verts=[[-1,0],[-.86,.52],[-.07,1],[.93,.23],[1,0],[0,0]]
    const color=C(0x906345)
    rot.grid(6,5,(u,v,i,j)=>{
      const [d,t]=verts[i]
      const shrink=(1-.97*v)*(1+.09*sin(14*v))
      const p=V(x,h*t*shrink,z).addScaledVector(a,length*(v-.5+.075*sin(i*2)*(1-v))).addScaledVector(w,width*d*shrink)
      return [p,tint(color,[.52,.95,1.45,.88,.41,.38][i]*(.87+.12*sin(j*5+i)))]
    },true,true)
    rot.grid(6,1,(u,v,i)=>{
      const [d,t]=verts[i]
      const p=V(x,h*(t*(1-v)+v*.32),z).addScaledVector(a,length*(-.5+.075*sin(i*2)*(1-v))).addScaledVector(w,width*d*(1-v))
      return [p,C(0x845c3f)]
    },false,true)
  }
  chip(.705,.598,.332,.389,.039,.049)
  chip(.576,.681,.175,.293,.019,.032)
  chip(-.413,.743,.021,.337,.028,.038)
  chip(-.458,.791,-.218,.183,.017,.027)

  function patch(b,x,z,span,amount,level=1){
    for(let k=0;k<amount;k++){
      const f=rand()-.5
      const a=x+f*span,d=z+(rand()-.5)*.075
      const w=(.036+rand()*.058)*level*(1-.49*abs(f)),depth=w*(.52+.19*rand())
      const h=(.012+rand()*.016)*level
      const o=b.locate(a,b.H-.004,d)
      const green=mix(C(0x405226),C(0x92a245),rand()*.86)
      moss.grid(9,4,(u,v,i,j)=>{
        const t=TAU*u,y=(v-.33)*2.23
        const scale=cos(y)*(1+.13*sin(3*t+a*42)+.09*cos(5*t+d*21))
        const p=o.clone().addScaledVector(b.along,w*scale*sin(t)).addScaledVector(b.front,depth*scale*cos(t))
        p.addScaledVector(b.up,h*(sin(y)+.12*cos(4*t)*cos(y)))
        return [p,tint(green,.44+.6*v+.124*cos(3*t+a*14))]
      },false,true)
    }
  }
  patch(front,-.237,.059,.368,14,1.19)
  patch(front,.576,.032,.317,10,1.25)
  patch(right,-.424,-.027,.185,7,.79)
  patch(top,-.48,.067,.332,16,1.26)
  patch(top,.209,-.076,.233,6,.69)
  patch(behind,.204,-.035,.416,13,1.23)
  patch(loose,-.133,.018,.25,11,1.08)
  patch(brace,.344,-.033,.245,8,.92)
  for(const m of [...fibers,ends,rot,moss,fungus,metal])m.finish()
  const center=new THREE.Box3().setFromObject(group).getCenter(new THREE.Vector3())
  for(const m of group.children)m.geometry.translate(-center.x,0,-center.z)
  return group
}
