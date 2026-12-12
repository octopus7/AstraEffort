import {Parts,rng} from './geometry.js'
import {organic} from './organic.js'
import {buttressRoot,rootSeams} from './roots.js'

const tau=Math.PI*2,side=[-1,1]
const jade=[0x328750,0x125547],lime=[0x79b833,0x3f832b],blue=[0x138174,0x0c5053]
const blossom=[0xec7730,0xb82e26],gold=[0xffbe35,0xf2632a]
const buttress=[0x354433,0x423e32,0x344030,0x303d32,0x4c4932]

// A central ridge and two folded surfaces give broad leaves their silhouette.
function blade(p,base,a,len,high,w,colors,droop=.16){
  const s=Math.sin(a),c=Math.cos(a)
  const pt=(t,b,h)=>[base[0]+s*len*t+b*c,base[1]+high*h,base[2]+c*len*t-b*s]
  const mid=pt(.47,0,.895),tip=pt(1,0,1-droop)
  for(const k of side){
    const rim=pt(.36,k*w*.81,.568),far=pt(.69,k*w,.763-droop*.22)
    const face=[base,mid,rim],body=[rim,mid,tip,far]
    const color=colors[k>0?0:1]
    const uv=v=>v===base?[1,128]:v===mid?[120,128]:v===tip?[255,128]:v===rim?[92,128+k*103]:[176,128+k*127]
    p.face(colors[1],k>0?face:face.reverse(),null,uv)
    p.face(color,k>0?body:body.reverse(),null,uv)
    // Seen from below, the leaf is in shadow.
    if(high>len||base[1]>2){
      p.face(colors[1],face.reverse(),null,uv)
      p.face(colors[1],body.reverse(),null,uv)
    }
  }
}

function fan(p,r,x,y,z,size,count,colors){
  // Keep each blade outside the approach lanes. Allow the distant
  // branches to reach over the gate beyond the spawning area.
  const edge=z<-28?8.3:y>2&&z>-15?11.54:10.26
  x=Math.sign(x)*Math.max(Math.abs(x),edge+size*1.8)
  for(let j=0;j<count;j++){
    const h=.46+r()*.72
    blade(p,[x,y,z],j*2.4+r()*.48,size*(1.62-h)*1.6,h*size,(.13+r()*.19)*size,colors,.14+r()*.38)
  }
}
function fern(p,r,x,z){
  const a=r()*tau,s=Math.sin(a),c=Math.cos(a),h=.9+r()*1.2
  x=Math.sign(x)*Math.max(Math.abs(x),10.38+h)
  const pt=q=>[x+q*s*h,h*Math.sin(q*1.94),z+q*c*h]
  for(let i=0;i<7;i++){
    const b=pt(i/7)
    p.pipe(0x4a8630,b,pt((i+1)/7),.041)
    for(const k of side)blade(p,b,a+k*.98,h*(.4-i*.042),.22,.116,lime,.41)
  }
}
function flower(p,r,x,z){
  const size=.87+r()*.81
  fan(p,r,x,0,z,size*.96,7,blue)
  p.pipe(0x325a35,[x,0,z],[x,size*1.42,z],.076)
  for(let j=0;j<8;j++){
    const t=j/8
    blade(p,[x,size*(.77+t*.64),z],j*2.36,size*(.69-.42*t),size*.51,size*.2,j>5?gold:blossom,.07)
  }
  p.rock('+#ffe885',x,size*1.8,z,.22,.31,.22)
}
function mushrooms(p,r,x,z){
  for(let i=0;i<3;i++){
    const size=i===0?.76+r()*.41:.25+r()*.45
    const u=x+i*.54,y=size*1.26,v=z+Math.sin(i*2.6)
    p.pipe(0x649478,[u-.12,0,v],[u,y,v],size*.16)
    p.ball('+#79ffd6',u,y,v,size*1.05,size*.27,size*1.04)
    p.rock(0x29ab94,u,y+.137*size,v,1.39*size,size*.62,size*1.39)
    p.rock('+#a9ffe0',u,y+.372*size,v,size*.56,size*.18,size*.49)
  }
}

function vine(p,r,x,y,z){
  const length=2+r()*4.7
  let prev=[x,y,z]
  for(let j=1;j<=6;j++){
    const newY=y-j*length/6,b=[x+Math.sin(j*.91)*.34,newY,z+j*.12]
    p.pipe(0x24563c,prev,b,.09)
    const k=j%2?1:-1
    p.face(0x699f39,[b,[b[0]+k*.53,newY-.1,b[2]+.17],[b[0]+k*.48,newY-.51,b[2]+.3]])
    p.face(0x286641,[b,[b[0]+k*.48,newY-.51,b[2]+.3],[b[0],newY-.37,b[2]+.14]])
    prev=b
  }
}

function tree(p,r,x,z,near){
  const radius=1.65+r()*1.37,y=11+r()*5.8
  const lean=(r()-.5)*4
  const count=10,phase=r()*tau
  const ring=(j,h,w)=>{
    const a=phase+j*tau/count
    const width=radius*w*(j%2?.923:1.15)
    return [x+Math.sin(a)*width+lean*h/y,h,z+Math.cos(a)*width+Math.sin(h*.4)]
  }
  const layers=[[0,1.46],[1.86,1.1],[5.1,.836],[y,.57],[y+9,.31]]
  for(let j=0;j<count;j++){
    let next=ring(j,...layers[0]),right=ring(j+1,...layers[0])
    for(let l=1;l<layers.length;l++){
      const top=ring(j,...layers[l]),side=ring(j+1,...layers[l])
      p.face(buttress[(j+l%2)%buttress.length],[next,right,side,top])
      next=top;right=side
    }
    if(j%2===0&&near&&z>-34){
      const reach=Math.min(4.88,Math.abs(x)-10.76),a=phase+j*tau/count
      if(Math.sin(a)*Math.sign(x)>.39)continue
      const s=Math.sin(a),c=Math.cos(a)
      buttressRoot(p,[
        [...ring(j,5.76,.32),radius*.16],
        [...ring(j,4.1,.84),radius*.46],
        [...ring(j,2.54,1.1),radius*.49],
        [x+reach*s*.86,1.16,z+reach*c*.86+.24,radius*.43],
        [x+reach*s,.19,z+reach*c-.25,radius*.29],
        [x+reach*s,-.56,z+reach*c-.71,radius*.09]
      ])
    }
  }
  if(!near)return
  for(let i=0;i<3;i++){
    const a=i*2.1+phase,bx=x+Math.cos(a)*5.61,bz=z+Math.sin(a)*5
    // Leave room for the raised portrait camera and its recoil along
    // both edges. Distant branches still hang low over the gate.
    const h=Math.max(bz>-8&&Math.abs(bx)<15.5?12.96:0,(bz<-17?7.63:10.42)+r()*4.31)
    const elbow=[x+(bx-x)*.6,h-.43,bz*.64+z*.36]
    p.pipe(0x334833,[x,5.4,z],elbow,1.33);p.fang(0x344632,elbow,[bx,h,bz],1.23)
    p.rock(0x124836,bx,h+1.41,bz,8.6,4.81,7.72)
    p.rock(0x237244,elbow[0],h,elbow[2],5.45,3.1,5.12)
    for(let n=0;n<8;n++)blade(p,[bx,h-1,bz],n*.76+r()*.31,2+r()*2.83,-1.8-r()*1.04,.52,jade,.12)
    if(bz<-13&&Math.abs(bx)>9.4)vine(p,r,bx,h,bz)
  }
  const facing=x>0?-1:1
  for(let i=0;i<4;i++){
    const h=2.8+r()*4.47
    fan(p,r,x+facing*(radius*.73)+lean*h/y,h,z+r()*2.15,1.84,8,i%2?jade:blue)
  }
  return [x,z,radius,ring(0,5.15,0)]
}
export function rainforest(scene,paths){
  const p=new Parts(scene),r=rng(55825)
  p.materials=organic(scene,true)
  for(const k of side){
    for(let j=0;j<28;j++)tree(p,r,k*(21+r()*20),12-r()*69,false)
    const trees=[]
    for(let j=0;j<10;j++){
      const z=7-j*6.15
      trees.push(tree(p,r,k*(14.41+r()*2.4+(z>-12?2.27:0)),z,true))
    }
    rootSeams(p,k,paths,trees)
    p.finish(false)
  }
  for(let i=0;i<22;i++){
    const x=(i-11)*3.16
    tree(p,r,x,-50-r()*9.48,false)
    p.rock(i%2?0x164c39:0x286846,x,11+r()*4.2,-47,12.5,7.55,9)
  }
  p.finish(false)
  for(const k of side){
    for(let i=0;i<86;i++){
      const z=11-r()*55,x=k*(11.28+r()*6),size=.84+r()*2.63
      p.rock(0x1a4534,k*Math.max(Math.abs(x),10.5+size*.7),0,z,size*1.4,size*.82,size*1.52)
      fan(p,r,x,0,z,size*.83,9,i%2?jade:blue)
    }
    p.finish(false)
    for(let i=0;i<60;i++){
      const z=10-i*.86,x=k*(10.76+r()*1.86)
      if(i%3===2)fern(p,r,x,z)
      else fan(p,r,x,0,z,.41+r()*1.57,8,i%5?jade:lime)
      if(i%10===1)flower(p,r,k*11.5,z)
      if(i%11===4)mushrooms(p,r,k*11.84,z)
    }
    p.finish()
  }
}
