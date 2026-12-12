import {buds,groveTrees,petalTarget,cos,sin,TAU,clamp,dist,heading,floorAt,islands} from './game.js'
import {walkPath} from './trail.js'

const cream=0xfff6d7,rose=0xff3472,pink=0xff94c3,petal=0xffdef0,gold=0xffb522,ink=0x391e46
function butterfly(m,x,y,z,a,t,k){
  m.frame(x,y,z,a,k)
  m.box(0,0,0,.046,.058,.271,ink)
  const r=.73+.63*sin(17*t)
  for(const d of [-1,1]){
    m.box(d*.148*cos(r),.148*sin(r),-.058,.309,.065,.235,rose,0,d*r,0,1)
    m.box(d*.241*cos(r),.241*sin(r)+.019,-.11,.125,.081,.137,cream,0,d*r,0,1)
    m.box(d*.116*cos(r),.116*sin(r),.102,.216,.054,.142,gold,0,d*r,0,1)
  }
}
function flower(m,s,p,j,t,near){
  const age=s.blooms&p.bit?s.elapsed-(s.bloomAt[p.bit]??-9):-1
  const open=clamp(age*1.88,0,1),r=.17+open*.304
  const y=.648+.115*open+.031*sin(t*3+j)
  // Let the flower fold down underfoot as the traveler passes through.
  const scale=age<0?1:clamp(.19+Math.hypot(s.x-p.x,s.z-p.z,s.y-p.y)*.74,.19,1)
  m.frame(p.x,p.y,p.z,.33*j,scale)
  m.box(0,.316,0,.181,.64,.169,0x116850)
  for(let i=0;i<6;i++){
    const a=i*TAU/6
    const x=cos(a),z=sin(a)
    m.box(.34*x,.217,.34*z,.71,.159,.317,i%2?0x07875e:0x44c169,a,.32)
    m.box(r*x,y+.09,r*z,.64,.24,.464,i%2?rose:0xff5685,a,1.197-open*.831,0,1)
    if(near){
      const u=r+.221*cos(1.197-open*.831)
      m.box(u*x,y+.205+.155*(1-open),u*z,.295,.166,.382,open?petal:pink,a,1.13-.792*open,0,1)
    }
  }
  m.box(0,y+.153,0,.54,.233,.54,gold,.32,0,0,1)
  m.box(0,y+.288,0,.402,.116,.402,cream,.32,0,0,1)
  if(!near)return
  if(age<0){
    butterfly(m,p.x+.35*sin(t*1.6+j),p.y+1.55+.12*sin(t*2.2),p.z+.24*cos(t+j),s.yaw+.28*sin(3*t),t+j,1.19)
    return
  }
  // Paper lanterns rise into the tree and stay there after the petals settle.
  const [tx,tz,k]=groveTrees[[2,0,1][j]],o=islands[2]
  for(let i=0;i<6;i++){
    const a=i*TAU/6+.34*j
    const q=clamp((age-i*.08)*1.6,0,1),w=1-(1-q)**3
    if(!q)continue
    const h=(1.59+.247*sin(i*2.4))*k
    m.frame(p.x+(o.x+tx-p.x+1.23*k*cos(a))*w,p.y+1+(h-1)*w+.048*sin(3*t+i),p.z+(o.z+tz-p.z+1.23*k*sin(a))*w,a+.15*cos(t+i),q*k)
    if(q===1)m.box(0,.579,0,.033,1.142,.035,0x853c35)
    m.box(0,0,0,.367,.404,.372,i%2?0xff6749:0xff5178,0,0,0,1)
    m.box(0,0,0,.377,.217,.383,i%2?0xffdd77:0xffae8d,0,0,0,1)
    for(const sign of [-1,1])m.box(0,.244*sign,0,.283,.094,.281,0x922d40)
    m.box(0,-.373,0,.085,.192,.09,gold,0,.15*sin(t*4+i),0,1)
  }
}
function breeze(m,s,target,t){
  const path=walkPath(s,target)
  if(!path)return
  let a=s,length=0
  for(const p of path){
    const distance=dist(a,p),yaw=heading(a,p),dx=sin(yaw),dz=-cos(yaw)
    if(!length&&distance>.76){
      const flight=Math.min(2.18,distance*.81)+.242*sin(t*2)
      butterfly(m,a.x+flight*dx,s.y+1.37+.21*sin(4*t),a.z+flight*dz,yaw+.53,t,1.2)
    }
    for(let q=.4;q<distance;q+=.334){
      const phase=(length+q)*2.26-t*4.9,h=.5+.5*cos(phase)
      const side=.139*sin((length+q)*7.58)
      const x=a.x+q*dx-side*dz,z=a.z+q*dz+side*dx
      m.frame(x,floorAt(x,z)+.136+h*.294,z,yaw+.29*sin(phase))
      m.box(0,0,0,.202,.074,.295,rose,.62,.579,.32,1)
      m.box(0,.048,.032,.131,.063,.175,h>.71?cream:pink,.62,.57,.32,1)
    }
    length+=distance;a=p
  }
  return true
}
export function fox(m,s,t,scale=1){
  const f=s.fox,age=s.elapsed-f.born,since=s.elapsed-f.hop
  const u=clamp((since-.09)/.73,0,1),jump=4*u*(1-u)
  const step=sin(t*15)*s.run
  const grow=clamp(age*2.21,.01,1),k=(s.narrow?.78:.94)*grow*scale
  const y=f.y+scale*(.046+.084*Math.abs(step)+1.37*jump+.55*sin(grow*Math.PI))
  m.frame(f.x,y,f.z,f.yaw,k)
  const b=m.box.bind(m),snow=0xfff9ef,fur=0xffdbe2
  // Three independently swaying plumes spread in a fan behind the shoulders.
  for(const d of [-1,0,1])for(let j=0;j<8;j++){
    const r=j/7,a=3*t-j*.44+d*.6
    const w=.23+.258*sin(r*Math.PI)
    b(f.side*r*(1.03+d*.44+.14*sin(a))*(s.narrow?.82:1),.44+r*(.77-d*.469+.115*cos(a))+.135*sin(r*3),
      -.28-.88*sin(r*1.69),w,.331,w,j===7?rose:j>=5?pink:snow,0,-f.side*(.38+d*.31),-.49+r*.66)
  }
  b(0,.546,-.066,.683,.562,.929,fur)
  b(0,.565,.091,.733,.523,.645,snow)
  b(0,.727,.25,.775,.158,.525,0xea2554)
  b(0,.608,.547,.19,.19,.111,gold,0,.785,0,1)
  b(0,.609,.61,.103,.101,.053,cream,0,.785,0,1)
  for(const d of [-1,1])for(const l of [-1,1]){
    const a=d*l*step,z=l*.307+.17*a
    const h=Math.max(0,a*.137)+jump*.093
    b(d*.229,.26+h,z,.19,.412,.215,snow,0,0,-.26*a)
    b(d*.229,.104+h,z+.061,.221,.175,.264,d*l>0?fur:snow)
  }
  const h=1.112+.025*sin(3*t)+.05*jump
  const happy=since>.34&&since<1.69||age<.67||t%4.33<.094
  b(0,h,.303,1.023,.671,.845,snow)
  b(0,h+.359,.254,.825,.134,.686,snow)
  b(0,h-.232,.504,.78,.331,.628,cream)
  b(0,h-.171,.811,.371,.202,.213,cream)
  b(0,h-.087,.934,.141,.101,.069,ink)
  b(0,h+.204,.741,.151,.151,.058,rose,0,.785,0,1)
  b(0,h+.205,.78,.066,.066,.043,gold,0,.785,0,1)
  for(const d of [-1,1]){
    const r=.206+.048*sin(t*4.5+d)
    b(.409*d,h+.387,.264,.399,.357,.35,snow,0,-r*d)
    b(.466*d,h+.586,.265,.284,.185,.317,snow,0,-r*d)
    b(.512*d,h+.724,.265,.163,.151,.241,rose,0,-r*d)
    b(.416*d,h+.437,.449,.202,.234,.072,pink,0,-r*d,0,1)
    b(.461*d,h+.577,.434,.124,.102,.065,rose,0,-r*d,0,1)
    b(.564*d,h-.114,.412,.222,.265,.457,fur,0,.34*d)
    if(happy){
      for(const side of [-1,1])b(.295*d+.05*side,h+.023,.753,.128,.047,.067,ink,0,-side*.52)
    }else{
      b(.295*d,h+.013,.753,.148,.193,.067,ink)
      b(.295*d-.018,h+.059,.797,.062,.071,.027,0xffffff,0,0,0,1)
    }
    b(d*.404,h-.103,.753,.164,.063,.066,rose,0,.23*d,0,1)
    b(d*.071,h-.193,.921,.124,.032,.037,ink,0,d*.28)
  }
  if(since>.36&&since<1.63){
    const p=(since-.36)/1.27
    m.frame(f.x,y+2.18*k+.4*p,f.z,s.yaw,Math.min(1,(1-p)*4))
    for(const d of [-1,1])b(d*.122,.121,0,.174,.1,.085,0xff214f,0,0,0,1)
    for(let i=0;i<4;i++)b(0,.037-i*.082,0,.539-i*.147,.09,.09,0xff214f,0,0,0,1)
  }
}
export function groveLife(m,s,t){
  const near=s.island===2||s.flight?.to===2
  if(near||s.island===1||s.island===0)for(const [j,p] of buds.entries())flower(m,s,p,j,t,near)
  if(s.fox)fox(m,s,t)
  const target=petalTarget(s)
  return target&&breeze(m,s,target,t)
}
