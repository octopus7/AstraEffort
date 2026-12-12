import {Group,Vector3} from 'three'
import {at,PI,TAU,rod,oval,cyl,sheet,flush,sound,sounds} from './mesh.js'
import {surfaceAt,waterAt} from './street.js'
import {crossing} from './crossing.js'

const ink=0x1d152a,soil=0x4a2025,fox=0xff7926,toast=0xb33719,white=0xfff0c8,
  umber=0x823221,coral=0xff4560,rose=0xeb1748,berry=0x9a1432,gold=0xffbc32,
  blue=0x114260,teal=0x039ba2,sea=0x13cdbe,green=0x055264
const {sin,cos}=Math
function group(parent,x=0,y=0,z=0){
  const g=new Group()
  parent.add(g);g.position.set(x,y,z)
  return g
}
function line(a,b,r,c,e=.38){rod(a,b,r,c,e,r,7)}
function bead(x,y,z,r,c,e=.49){oval(x,y,z,r,r,r,c,e)}
function flower(x,y,z,r,c){
  for(let i=0;i<5;i++){
    const a=i*TAU/5
    oval(x+sin(a)*r*.59,y+cos(a)*r*.59,z,.412*r,.412*r,.004,c,.92,8,4)
  }
  bead(x,y,z+.004,r*.244,gold,1)
}
function face(body,m){
  const head=group(body,0,.683,.035),eyes=group(head,0,.018,0)
  head.rotation.order='YXZ'
  oval(0,0,0,.314,.27,.257,fox,.51,28,18)
  oval(0,-.109,.048,.289,.167,.217,white,.48,22,14)
  for(let s of [-1,1]){
    const p=(u,v,k)=>[s*u,v,k]
    // Outer ear, dark point, inner velvet and a narrow strip of cream fur at its base.
    rod(p(.17,.135,0),p(.245,.346,-.042),.132,fox,.43,.063,12)
    rod(p(.245,.346,-.042),p(.274,.46,-.067),.065,soil,.36,.009,12)
    bead(...p(.274,.459,-.067),.009,soil)
    sheet(p(.111,.214,.096),p(.24,.397,-.009),p(.263,.39,-.013),p(.307,.16,.036),0xffb084,.59)
    sheet(p(.143,.221,.101),p(.247,.364,.023),p(.256,.36,.021),p(.282,.199,.067),0xaf4144,.4)
    oval(...p(.211,.201,.081),.06,.035,.031,white,.36)
    // White cheek fans and a tapered muzzle.
    oval(...p(.156,-.095,.144),.163,.106,.091,white,.48,16,10)
    for(let i=0;i<2;i++)rod(p(.236,-.072-.055*i,.103),p(.375-.039*i,-.018-.111*i,.051),.083,white,.49,.005,10)
    oval(...p(.058,-.074,.239),.104,.075,.099,white,.52,15,9)
    oval(...p(.192,-.068,.238),.051,.022,.008,0xff8371,.48)
    rod(p(.067,.116,.227),p(.153,.137,.188),.018,white,.51,.007)
    for(let j=0;j<2;j++)rod(p(.213,.043-j*.037,.188),p(.269,.08-j*.045,.112),.012,toast,.43,.004)
    const grin=u=>p(.071*u,-.087-.018*sin(PI*u),.324+.013*sin(1.75*u))
    for(let j=0;j<5;j++)line(grin(j/5),grin((j+1)/5),.0048,soil)
  }
  oval(0,-.041,.332,.04,.025,.026,ink,.11,14)
  oval(-.011,-.03,.355,.011,.005,.003,white,.91)
  line([0,-.056,.344],[0,-.091,.328],.0045,soil)
  // Small diamond at the brow.
  sheet([-.027,.14,.22],[0,.187,.191],[.027,.14,.22],[0,.085,.249],white,.65)
  flush(head,m)
  for(let s of [-1,1]){
    const x=s*.126
    oval(x,0,.23,.048,.063,.028,soil,.22,16,10)
    oval(x,0,.241,.039,.057,.023,ink,.12,16,10)
    oval(x,-.027,.258,.029,.018,.006,0xc26420,.49)
    bead(x-.012,.021,.264,.013,white,1.14)
    bead(x+.015,.002,.264,.005,white,.88)
  }
  flush(eyes,m)
  return {head,eyes}
}
function costume(body,m){
  // The hem flares over the knees, with a second row of bright waterproof piping.
  const p=(a,r,y)=>[r*sin(a),y,r*.826*cos(a)]
  const profile=[[.263,.014,blue],[.282,.039,gold],[.284,.054,teal],[.215,.327,teal],[.182,.399,sea],[.122,.452,teal]]
  for(let i=0;i<28;i++)for(let j=1;j<profile.length;j++){
    const a=i*TAU/28,b=(i+1)*TAU/28
    const [u,v,c]=profile[j-1],[r,y]=profile[j]
    sheet(p(a,u,v),p(b,u,v),p(b,r,y),p(a,r,y),c,.39)
  }
  oval(0,.018,0,.263,.046,.218,blue,.16)
  oval(0,.378,-.107,.249,.128,.183,green,.4,18,10)
  oval(0,.426,-.115,.239,.097,.169,sea,.36,18,10)
  for(let s of [-1,1]){
    oval(.138*s,.176,.157,.066,.076,.033,green,.39)
    rod([.082*s,.215,.187],[.195*s,.212,.131],.014,sea,.55,.021)
    line([.131*s,.39,.145],[.093*s,.273,.176],.007,white)
    bead(.093*s,.271,.179,.016,gold)
  }
  line([0,.056,.237],[0,.388,.168],.012,green)
  for(let i=0;i<3;i++)bead(0,.109+.102*i,.23-i*.019,.019,gold,.66)
  oval(0,.457,.021,.248,.072,.205,berry,.42,20)
  oval(0,.477,.05,.24,.055,.203,rose,.53,20)
  oval(-.126,.436,.209,.048,.044,.046,coral,.45)
  flower(-.126,.442,.251,.034,white)
  // Caramel knapsack and straps.
  for(const s of [-1,1]){
    oval(.166*s,.344,-.04,.037,.095,.242,umber,.28)
    line([.164*s,.392,-.13],[.178*s,.15,-.166],.018,soil)
  }
  oval(0,.213,-.214,.204,.184,.103,soil,.36,16,10)
  oval(0,.257,-.235,.204,.12,.106,0xae4722,.36,16,10)
  line([0,.253,-.344],[0,.151,-.324],.024,0xd68137)
  bead(0,.198,-.346,.018,gold,.72)
  // The near paw carries the paper lamp. The far paw wraps around the umbrella shaft.
  for(let s of [-1,1]){
    const paw=s<0?[-.393,.118,.139]:[.371,.342,.212]
    const elbow=s<0?[-.287,.202,.022]:[.294,.213,.058]
    rod([s*.166,.35,.018],elbow,.11,teal,.38,.092,12)
    oval(...elbow,.095,.091,.095,teal,.4)
    rod(elbow,paw,.098,teal,.36,.074,12)
    const cuff=paw.map((v,i)=>v*.72+elbow[i]*.28)
    rod(cuff,paw,.086,gold,.55,.076,12)
    bead(...paw,.078,soil,.22)
    bead(paw[0]-s*.047,paw[1]+.024,paw[2]+.033,.036,umber,.36)
  }
  flush(body,m)
  const tail=group(body,0,.137,-.121)
  const path=t=>[-.065*sin(t*PI),-.195*sin(t*PI)+.253*t*t,-.72*t]
  const radius=t=>.019+.142*sin(Math.PI*(.132+.865*t))**.81
  for(let i=0;i<14;i++){
    const u=i/14,v=(i+1)/14,c=i>=9?white:i===8?0xeb5622:fox
    rod(path(u),path(v),radius(u),c,.39,radius(v),12)
    bead(...path(u),radius(u),c,.42)
  }
  flush(tail,m)
  return tail
}
function paperLamp(body,m){
  const g=group(body,-.393,.102,.139)
  for(const s of [-1,1]){
    line([0,0,0],[.081*s,-.118,0],.008,soil)
    cyl(0,-.257+.132*s,0,.085,.048,ink,.27,.085,12)
    cyl(0,-.257+.126*s,0,.09,.014,gold,1.09,.09,12)
  }
  oval(0,-.257,0,.134,.163,.134,0xff982f,1.57,22,14)
  for(let j=-3;j<=3;j++){
    const r=.136*Math.sqrt(1-(j*.209)**2)
    cyl(0,-.257+.034*j,0,r,.007,0xe06726,.67,r,22)
  }
  for(let i=0;i<8;i++){
    const u=i*TAU/8
    const p=t=>[.136*cos(t)*sin(u),-.257+.163*sin(t),.136*cos(t)*cos(u)]
    for(let j=0;j<8;j++)line(p(-1+j*.25),p(-.75+j*.25),.0033,gold,.82)
  }
  for(let j=0;j<4;j++)at(0,-.253,0,PI*.5*j,()=>{
    oval(0,-.023,.133,.043,.029,.012,0x65122c,.21,12,7)
    for(let i=-1;i<=1;i++)oval(i*.036,.038-.017*i*i,i?.128:.133,.014,.02,.009,0x65122c,.19)
  })
  bead(0,-.435,0,.019,gold,1.03)
  cyl(0,-.479,0,.033,.087,rose,.58,.012)
  flush(g,m)
  return g
}
function umbrella(body,m){
  const stick=group(body,.371,.342,.212)
  const top=[-.106,1.207,-.315],pole=t=>top.map(x=>x*t)
  line(pole(-.117),top,.013,0xa05b24,.37)
  rod(pole(-.133),pole(.045),.021,soil,.36,.021)
  bead(...pole(-.133),.028,gold,.69)
  const parasol=group(stick,...top)
  flush(stick,m)
  // Curved panels are sewn to radial ribs. Both faces remain visible from low viewpoints.
  const count=20,angle=TAU/count
  const p=(i,r,h=0)=>{
    const a=i*angle
    const y=-.26*r**1.375-.023*r*sin(Math.PI*(i-Math.floor(i)))+h
    return [sin(a)*r*.847,y,cos(a)*r*.847]
  }
  const edge=[0,.18,.48,.71,.774,.893,.918,1]
  for(let i=0;i<count;i++){
    for(let j=1;j<edge.length;j++){
      const v=edge[j],u=edge[j-1]
      const color=j===6?white:j===4?gold:j===1?berry:i%2?rose:0xf43d61
      for(let n=0;n<2;n++){
        let a=i+n*.5,b=a+.5
        sheet(p(a,v),p(b,v),p(b,u),p(a,u),color,j===6?.89:.51)
      }
      line(p(i,u,-.008),p(i,v,-.008),.007,0x922242,.45)
    }
    for(let j=0;j<2;j++)line(p(i+j*.5,1),p(i+(j+1)*.5,1),.01,gold,.86)
    line([.035,-.402,.105],p(i,.69,-.012),.0054,0xbf793a,.39)
    bead(...p(i,1),.018,gold,.91)
    // Five-petal plum print, aligned with the cloth on both sides.
    if(i%2===0){
      const point=(a,r)=>p(i+.5+sin(a)*r*5.57,.58+cos(a)*r,.003)
      for(let j=0;j<5;j++){
        const a=j*TAU/5
        sheet(point(a,.012),point(a+.427,.074),point(a,.129),point(a-.427,.074),white,.87)
      }
      bead(...point(0,0),.019,gold,.98)
    }
  }
  cyl(0,.023,0,.051,.077,soil,.52,.028)
  bead(0,.071,0,.029,gold,.94)
  flush(parasol,m)
  const charm=group(parasol,...p(13,1))
  line([0,0,0],[0,-.164,0],.005,gold,.94)
  bead(0,-.106,0,.027,coral,.61)
  bead(0,-.163,0,.032,gold,1.12)
  cyl(0,-.243,0,.042,.119,rose,.65,.014)
  flush(charm,m)
  return {stick,parasol,charm}
}
// Two equal links per leg keep the soles on the pavement through each stance phase.
function boots(root,m){
  const stride=.956
  const legs=[-1,1].map((s,i)=>{
    const thigh=group(root),knee=group(root),foot=group(root)
    cyl(0,-.133,0,.078,.257,blue,.29,.088,12)
    flush(thigh,m)
    bead(0,0,0,.078,blue,.39)
    cyl(0,-.118,0,.059,.237,blue,.37,.074,12)
    cyl(0,-.183,0,.076,.146,0xff8128,.57,.083,12)
    cyl(0,-.106,0,.089,.034,gold,.68,.088,12)
    flush(knee,m)
    oval(0,-.016,.041,.09,.078,.152,gold,.61,16,9)
    oval(0,-.054,.044,.093,.042,.155,ink,.18,16,8)
    flush(foot,m)
    return {i,s,thigh,knee,foot,prev:0}
  })
  return (pose,height,land)=>{
    const {d,weight,yaw,x,z}=pose
    for(const leg of legs){
      const {i,s,thigh,knee,foot}=leg
      const phase=(d/stride+i*.5)%1
      const f=Math.max(0,(phase-.6)/.4)
      const step=(f?f*f*(3-2*f)*.6-.3:.3-phase)*stride*weight
      const y=.096+.107*sin(f*PI)**2*weight
      const reach=height-y,angle=-Math.atan2(step,reach)
      const bend=Math.acos(Math.min(1,Math.hypot(reach,step)/.522))
      const side=s*.105
      thigh.position.set(side,height,0)
      thigh.rotation.x=angle-bend
      knee.position.set(side,height-.261*cos(thigh.rotation.x),-.261*sin(thigh.rotation.x))
      knee.rotation.x=angle+bend
      foot.position.set(side,y,step)
      foot.rotation.x=.29*sin(f*TAU)*weight
      const px=x+side*cos(yaw)+(step+.042)*sin(yaw)
      const pz=z+(step+.042)*cos(yaw)-side*sin(yaw)
      land(i,px,pz,y-.096,leg.prev>.6&&phase<.4&&weight>.31)
      leg.prev=phase
    }
  }
}
export function passerby(scene,m,uniform,mark){
  const root=group(scene),body=group(root),tail=costume(body,m)
  const {head,eyes}=face(body,m),lamp=paperLamp(body,m),step=boots(root,m)
  const {stick,parasol,charm}=umbrella(body,m)
  root.traverse(node=>{
    const maps=node.geometry?.attributes.maps
    if(maps)for(let i=0;i<maps.count;i++)maps.setZ(i,29)
  })
  const id=sounds.length,move=crossing(),light=new Vector3(),cap=new Vector3()
  sound('fox',-7.71,.69,-3.186,9.73)
  let glance=0
  return (p,t,dt,audio)=>{
    const pose=move(dt,p.x,p.z)
    const {x,z,d,yaw,weight:w,clock,pause}=pose
    const a=audio.zones[id],distance=Math.hypot(x-p.x,z-p.z)
    if(a){a.x=x;a.z=z;a.walk=d}
    root.visible=distance<37
    if(!root.visible){
      uniform.fox.value.set(98,98,98,98)
      uniform.cap.value.set(98,98,98)
      return
    }
    root.position.set(x,0,z);root.rotation.y=yaw
    const cycle=TAU*d/.956,bob=-cos(cycle*2)
    const height=.512+.019*w*bob+.004*sin(3.07*clock)
    body.position.set(.019*w*sin(cycle),height,0)
    body.rotation.z=.041*w*sin(cycle)
    body.rotation.y=.068*w*cos(cycle)
    tail.rotation.y=.223*sin(4*clock)+.092*sin(cycle)
    tail.rotation.x=.077*sin(2.2*clock)+.091*w*sin(cycle*2-.317)
    const angle=Math.atan2(p.x-x,p.z-z)-yaw
    const weight=Math.max(0,Math.min(1,(5.21-distance)*.51))*Math.min(1,(1+cos(angle))*1.6)
    const turn=weight*Math.max(-1.16,Math.min(1.16,Math.atan2(sin(angle),cos(angle))))
    glance+=Math.max(-dt*3.14,Math.min(dt*3.14,turn-glance))
    head.rotation.y=glance+.067*sin(clock*1.67)-(1-weight)*.93*sin(PI*pause/3.83)
    head.rotation.x=-weight*Math.atan2(p.y-1.21,distance)*.81+.023*w*sin(cycle*2+.4)
    head.rotation.z=.04*sin(clock*1.98)-.056*glance
    eyes.scale.y=1-.962*Math.exp(-(((clock+.13)%3.753-.79)**2)/.0061)
    stick.rotation.x=.037*w*sin(cycle-.27)+.028*sin(clock*2)
    parasol.rotation.x=-.102+.033*cos(1.892*clock)
    parasol.rotation.z=-.048+.042*sin(clock*2.76)
    parasol.rotation.y=.068*sin(clock*1.758)
    charm.rotation.z=.17*sin(4.69*clock)+.182*w*cos(cycle)
    lamp.rotation.x=.24*w*sin(cycle-.621)+.063*cos(2.7*clock)
    lamp.rotation.z=-.133+.078*w*cos(cycle)
    light.set(0,-.257,0)
    lamp.localToWorld(light);parasol.getWorldPosition(cap)
    uniform.fox.value.set(x,z,light.x,light.z)
    uniform.cap.value.copy(cap)
    step(pose,height,(i,u,v,h,landed)=>{
      uniform.boots.value[i].set(u,v,h)
      if(!landed||distance>10.7)return
      const kind=surfaceAt(u,v),wet=kind==='puddle'?.58+.42*waterAt(u,v):0
      if(wet){
        uniform.bootWave.value[i].set(u,v,t)
        mark(u,v,t,{spray:.67*wet,film:0},yaw,i?1:-1,sin(yaw),cos(yaw))
      }
      if(a)audio.pad(a,kind,wet)
    })
  }
}
