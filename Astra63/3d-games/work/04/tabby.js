import {surfaceAt} from './street.js'
import {Group} from 'three'
import {rod,oval,cyl,flush,sound,sounds,PI,TAU} from './mesh.js'

const ginger=0xff962f,ice=0xffefcf,ink=0x2f1732,rust=0xb14613,fern=0x12d8ae
const sin=Math.sin,cos=Math.cos,clamp=(x,k)=>Math.max(-k,Math.min(x,k))
const child=parent=>{const g=new Group();parent.add(g);return g}
const R=1.318,L=8.82,arc=PI*R,lap=2*(L+arc)
// The two round turns leave space for the stalls and the café bicycle.
export function path(d){
  const s=(d+1.59)%lap
  let a=0,x=R,z=10.721
  if(s<arc){
    a=s/R;x=R*cos(a);z+=R*sin(a)
  }else if(s<arc+L){a=PI;x=-R;z-=s-arc}
  else if(s<2*arc+L){
    a=(s-L)/R;x=R*cos(a);z+=R*sin(a)-L
  }else z+=s-lap
  return {x:x+.243,z,yaw:-a}
}
function coat(body,m){
  oval(0,0,0,.155,.16,.343,ginger,1,20,14)
  oval(0,-.041,.177,.149,.155,.148,ice,.51,16,10)
  // The coat markings follow the curved back in local coordinates.
  cyl(0,.067,.207,.146,.057,fern,.81,.14,18)
  oval(0,.017,.344,.044,.048,.035,0xffbf32,.82)
  oval(0,.026,.378,.008,.007,.005,ice,1.4)
  oval(.006,.002,.377,.008,.007,.006,ink,.4)
  rod([.006,.002,.377],[.006,-.023,.366],.003,ink,.46)
  flush(body,m)
  const tail=child(body)
  tail.position.set(0,.038,-.237)
  let p=[0,0,0]
  for(let i=1;i<=13;i++){
    const a=i/13,c=i>10?ice:i%3?ginger:rust,r=.054-.019*a
    const q=[.169*a*a,.383*(1-cos(2.5*a))-.135*a,-.228*sin(a*PI)+.032*a]
    rod(p,q,r+.002,c,.52,r,9)
    oval(...q,r,r,r,c,.52,9,5);p=q
  }
  flush(tail,m)
  return tail
}
function face(body,m){
  const head=child(body),eyes=child(head),mouth=child(head)
  head.rotation.order='YXZ'
  head.position.set(0,.195,.252)
  oval(0,0,0,.194,.158,.166,ginger,.53,24,14)
  for(let s of [-1,1]){
    rod([s*.109,.085,-.017],[s*.159,.227,-.051],.081,ginger,.52,.005,10)
    rod([s*.116,.101,.011],[s*.154,.202,-.021],.055,0xff947b,.57,.004,8)
    oval(.047*s,-.05,.14,.072,.052,.041,ice,.62,14)
    for(let j=0;j<2;j++){
      rod([s*.169,j*.032-.04,.061],[s*.121,j*.029-.052,.122],.015,rust,.41,.003)
      rod([s*.078,-.062+j*.024,.169],[s*.232,-.092+j*.045,.127],.0024,ice,.74,.001,4)
    }
  }
  for(let j=-1;j<=1;j++)rod([j*.057,.128,.087],[j*.046,j?.079:.049,.16],.018,rust,.43,.002)
  oval(0,-.033,.182,.02,.013,.012,0x91434a,.61)
  flush(head,m)
  for(let s of [-1,1]){
    oval(s*.078,0,.142,.043,.049,.022,ink,.34,14,9)
    oval(s*.078,0,.148,.037,.042,.024,0x51dfb3,.71,14,9)
    oval(s*.078,0,.16,.023,.038,.018,ink,.35,12)
    oval(s*.078-.009,.018,.177,.009,.009,.007,ice,1.15)
  }
  eyes.position.y=.021
  flush(eyes,m)
  oval(0,0,0,.027,.023,.009,ink,.29)
  oval(0,-.012,.006,.017,.008,.005,0xf6788d,.57)
  mouth.position.set(0,-.075,.167)
  flush(mouth,m)
  return {head,eyes,mouth}
}
function limbs(root,m){
  const legs=[]
  for(let f of [-1,1])for(let s of [-1,1]){
    const hip=child(root),shin=child(root),paw=child(root)
    oval(0,-.047,0,.064,.104,f>0?.062:.081,ginger,.51)
    rod([0,0,0],[0,-.18,0],.052,ginger,.47,.036,8)
    flush(hip,m)
    oval(0,0,0,.041,.042,.041,ginger,.44)
    rod([0,0,0],[0,-.114,0],.037,ginger,.49,.028,8)
    rod([0,-.114,0],[0,-.18,0],.031,ice,.58,.032,8)
    flush(shin,m)
    oval(0,0,.019,.043,.035,.062,ice,.56)
    flush(paw,m)
    legs.push({s,f,hip,shin,paw,id:legs.length,last:0})
  }
  return (d,height,weight,land)=>{
    for(const leg of legs){
      const {s,f,hip,shin,paw}=leg
      // Keep the stance paw planted. During swing it clears the ground and advances to the next print.
      const k=(d/.596+(s>0?.5:0)+(f>0?.235:0))%1
      const q=Math.max(0,(k-.59)/.41)
      const reach=(q?q*q*(3-2*q)*.59-.295:.295-k)*.596*weight
      const y=.035+.068*sin(PI*q)**2*weight,h=height-y
      const theta=Math.atan2(reach,h),bend=f*Math.acos(Math.min(1,Math.hypot(h,reach)/.36))
      const x=s*.091,z=f*.183
      hip.position.set(x,height,z);hip.rotation.x=bend-theta
      shin.position.set(x,height-.18*cos(hip.rotation.x),z-.18*sin(hip.rotation.x))
      shin.rotation.x=-bend-theta
      paw.position.set(x,y,z+reach)
      land(leg.id,x,z+reach+.019,y-.035,leg.last>.59&&k<.4&&weight>.2)
      leg.last=k
    }
  }
}
export function tabby(scene,m,shade,paws,contact){
  const root=child(scene),body=child(root),tail=coat(body,m)
  const {head,eyes,mouth}=face(body,m),step=limbs(root,m)
  root.traverse(o=>{
    if(!o.geometry)return
    const {maps,position:p}=o.geometry.attributes
    for(let i=0;i<p.count;i++)maps.setXYZ(i,p.getZ(i),p.getY(i),28)
  })
  const id=sounds.length,home=path(0)
  sound('tabby',home.x,.41,home.z,6.7)
  let d=0,last=0,wait=2.23,weight=0,turn=0,calm=0
  const stops=[arc-.128,arc+L*.58,arc+L+1.91,2*arc+L+4.815,lap]
  let stop=0,base=0
  return (x,z,t,audio,y=1.61,playerYaw=0,pitch=0)=>{
    const a=audio.zones[id],time=audio.ctx?.currentTime||0
    const dt=audio.paused?0:Math.max(0,Math.min(.081,time-last))
    last=time
    const target=base+stops[stop],gap=target-d
    const {x:u,z:v,yaw:r}=path(d)
    const dx=x-u,dz=z-v,near=Math.hypot(dx,dz)
    const dot=(dx*sin(playerYaw)+dz*cos(playerYaw))*cos(pitch)+(.52-y)*sin(pitch)
    const gazing=dot>.52*Math.hypot(near,y-.52)
    const close=y<1.08&&near<2.58&&gazing
    calm+=clamp((close?1:0)-calm,dt*2.33)
    const blocked=close||near<1.35&&dx*sin(r)+dz*cos(r)>.07
    const walk=blocked||time<wait?0:Math.min(1,Math.sqrt(gap*6.7))
    weight+=clamp(walk-weight,dt*4.2)
    d=Math.min(target,d+dt*weight*.783)
    if(d>=target){
      stop=(stop+1)%stops.length
      if(!stop)base+=lap
      wait=time+2.64+stop*.698
    }
    const {x:X,z:Z,yaw}=path(d)
    const cycle=TAU*d/.596
    root.position.set(X,0,Z);root.rotation.y=yaw
    body.position.y=.335+.009*weight*cos(cycle*2)+.003*sin(t*3.4)
    body.rotation.z=.052*weight*sin(cycle)
    step(d,body.position.y,weight,(id,l,f,h,landed)=>{
      const px=X+l*cos(yaw)+f*sin(yaw),pz=Z+f*cos(yaw)-l*sin(yaw)
      if(contact)contact[id].set(px,pz,h)
      if(landed&&paws&&surfaceAt(px,pz)==='puddle')paws[id].set(px,pz,t)
    })
    const look=Math.atan2(x-X,z-Z)-yaw
    const focus=Math.max(0,Math.min(1,(5.83-near)*.57))
    const follow=focus*Math.min(1,(1+cos(look))*1.86)
    turn+=clamp(follow*clamp(Math.atan2(sin(look),cos(look)),1.06)-turn,dt*4.34)
    const call=age=>Math.exp(-(((age-.222)/.208)**2))
    const voice=call(time-(a?.struck??-90))
    head.rotation.y=turn+.072*sin(t*1.65)
    head.rotation.x=-follow*Math.min(.61,Math.atan2(.815*(y-.52),near))-.094*voice+.03*sin(t*1.87)
    head.rotation.z=.09*sin(t*.938)+.16*voice+.125*calm
    eyes.scale.y=1-.967*Math.exp(-(((t+.722)%4.13-.29)**2)/.0041)
    eyes.scale.y*=1-.36*calm*(.5+.5*cos(t*2.78))
    mouth.scale.y=.123+.86*voice
    tail.rotation.z=.37*sin(2.007*t)+.184*weight*sin(cycle)
    tail.rotation.x=.161*sin(1.43*t)
    shade.set(X,Z,sin(yaw),cos(yaw))
    if(a){a.x=X;a.z=Z;a.walk=d;a.calm=calm}
  }
}
