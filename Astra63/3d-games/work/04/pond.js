import {Group} from 'three'
import {PI,TAU,at,withSeed,range,pick,box,rod,oval,cyl,blade,bezel,sheet,solid,sound,sounds,lamp,halo,flush} from './mesh.js'

const gold=0xffd877,ink=0x1b1a34,ivory=0xfff1c7,cane=0xb8c655,teal=0x55fff1,sky=0x62d9ff
const water=.388,px=-.548,py=1.042
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
const twig=(a,b,r,col,e=.498)=>rod(a,b,r,col,e,r,10)
function lily(x,z,r,flower){
  // Unfold a notched pad, then two offset rings of petals.
  const pt=a=>[x+Math.cos(a)*r,water+.009+.008*Math.cos(3*a),z+.79*r*Math.sin(a)]
  for(let j=0;j<12;j++){
    const u=j*.484
    sheet([x,water+.01,z],pt(u),pt(u+.242),pt(u+.484),j%2?0x2db684:0x47d38a,.438)
  }
  if(!flower)return
  for(let j=0;j<14;j++){
    const a=TAU*(j+.5*Math.floor(j/7))/7,c=Math.cos(a),s=Math.sin(a),k=j<7?.848:.485
    blade([x,water+.018,z],[c*r*k,r*(j<7?.419:.713),s*r*k],[-s*r*.276,0,c*r*.276],[0,-r*.144,0],j<7?0xf7377e:0xff90ae,.649,0,true)
  }
  oval(x,water+.082,z,.054,.052,.054,gold,1.017)
  halo(x,water+.112,z,0xff5d84,.511,.176)
}

function wisteria(){
  const stem=x=>[x,2.016+.43*(1-(x/2.31)**2),-1.087+.22*Math.cos(1.1*x)]
  for(let i=-10;i<10;i++){
    const p=stem(i*.231)
    twig(p,stem((i+1)*.231),.026,0x755532,.28)
    for(let s of [-1,1]){
      blade(p,[.226*s,range(.022,.2),.064],[0,.079,-.026],[0,.032,.056],pick([0x2f9764,0x4ba769,0x79bd69]),.475,0,true)
    }
    if(i%3===0)continue
    const [x,y,z]=p
    const h=range(.27,.694)
    for(let j=0;j<13;j++){
      const u=j/13,r=.074-.047*u
      oval(x+r*.76*Math.sin(j*2.57),y-u*h,z+.044+r*.81*Math.cos(j*2.57),r,r*1.245,r*.956,
        pick([0xbd96ff,0xac69ed,0xf7abff,0x8263e5]),.56+.266*u,6,4)
    }
  }
}
function bank(){
  solid(0,0,3.806,1.332)
  box(0,.148,0,3.779,.298,1.281,0x4f526b,.2,3)
  sheet([-1.789,water,-.5],[1.789,water,-.5],[1.789,water,.559],[-1.789,water,.559],sky,.67,-5.25)
  for(const s of [-1,1]){
    box(0,.362,.587*s,3.8,.19,.153,0x596678,.242,3)
    box(1.807*s,.36,0,.154,.186,1.141,0x596678,.242,3)
    box(0,.414,s*.663,3.77,.022,.016,0xc4a57c,.537)
  }
  for(let i=0;i<17;i++){
    const x=.223*(i-8)
    oval(x,.456,.581,range(.128,.173),range(.047,.103),.108,pick([0x535873,0x637486,0x434963]),.248,7,4)
    if(i%4===0)oval(x,.506,.572,.142,.045,.111,0x60a951,.413,8,4)
  }
  for(let i=0;i<24;i++){
    const x=range(-1.816,1.814)
    oval(x,.51,-.401,.243,range(.189,.391),.226,pick([0x364759,0x266c5a,0x396268]),.31,8,5)
    for(let j=-1;j<=1;j++){
      const h=range(.22,.593)
      blade([x,.57,-.331],[.187*j,h,-.084],[.065,-.014*j,.024],[0,.083,.126],pick([0x56922d,0x286645,0x214d51,0x337c5b]),.236,0,false)
    }
  }
  lily(-1.37,.196,.249,true);lily(-1.062,.35,.151);lily(-.782,.29,.131)
  lily(-.06,.298,.213,true);lily(.427,-.285,.174);lily(.727,.328,.14)
  lily(1.455,.219,.244,true);lily(1.146,.381,.174)
  lamp(.132,.666,.298,teal,.749,2.41)
  lamp(-1.304,1.537,.316,0xffac35,1.026,2.35)
  lamp(1.108,1.243,.341,0xffce85,.707,1.654)
}
function frame(){
  // Upright, supply pipe and its fibre bindings.
  cyl(-1.53,1.158,-.159,.106,1.563,cane,.427,.09,12)
  oval(-1.53,1.943,-.159,.093,.016,.093,ivory,.564)
  for(let y of [.856,1.422,1.817,1.903])cyl(-1.53,y,-.159,.113,.038,0xe1d775,.641,.114,12)
  twig([-1.788,1.723,0],[.116,1.66,0],.103,0x85ac4a)
  for(let x of [-1.69,-1.252,-.63,-.027]){
    const y=1.666-x*.033
    twig([x,y,0],[x+.05,y,0],.115,0xded177,.63)
  }
  for(let i=-2;i<=2;i++){
    const d=i*.026
    twig([-1.662+d,1.862,-.016],[-1.401+d,1.555,.024],.018,0xad6929)
    twig([-1.414+d,1.86,.042],[-1.657+d,1.57,.057],.017,0xddab59)
  }
  oval(.122,1.659,0,.012,.106,.106,ivory,.739,14)
  oval(.134,1.659,0,.007,.083,.083,0x3f4021,.35,14)
  for(let s of [-1,1]){
    cyl(px,.765,.152*s,.081,.778,0x83aa50,.424,.075,10)
    for(let y of [.601,.932,1.116])cyl(px,y,.152*s,.087,.031,0xe6d169,.65)
    oval(px,1.156,.152*s,.078,.011,.078,ivory,.72)
  }
  twig([px,py,-.264],[px,py,.264],.04,0x6e411b)
  oval(px,py,.266,.042,.042,.012,gold,.734)
  oval(-1.138,.497,0,.251,.231,.223,0x576071,.214,9)
}
function rocker(){
  // Hollow bamboo with a bevelled end. Water exits the lower lip as the pole tips.
  twig([-.618,0,0],[.618,0,0],.114,0x9cb448,.538)
  for(let x of [-.618,-.215,.412])twig([x,0,0],[x+.037,0,0],.126,0xf7dc75,.705)
  oval(-.62,0,0,.016,.115,.115,0xe8c178,.653)
  oval(.622,0,0,.004,.109,.109,0x3e3716,.335)
  const rim=(a,r=.114)=>[.769-r*Math.cos(a),r*Math.cos(a),r*Math.sin(a)]
  for(let j=0;j<18;j++){
    const a=j*TAU/18,b=(j+1)*TAU/18,u=rim(a),v=rim(b)
    sheet([.617,u[1],u[2]],u,v,[.617,v[1],v[2]],0xbcce5e,.566)
    sheet(rim(a,.09),u,v,rim(b,.09),ivory,.83)
  }
}
function frog(){
  const green=0x65bc47
  oval(0,.167,0,.22,.194,.179,0x41933a,.463,14,9)
  oval(0,.347,0,.271,.168,.211,green,.598,20,12)
  for(let s of [-1,1]){
    oval(.152*s,.465,.022,.105,.102,.107,0x64c746,.686,12,7)
    oval(.189*s,.343,.149,.047,.024,.02,0xff927b,.894)
    oval(.049*s,.389,.205,.009,.011,.008,ink,.346,6,4)
    twig([0,.321,.211],[s*.054,.325,.209],.0068,ink,.61)
    twig([s*.054,.325,.209],[s*.103,.346,.192],.0068,ink,.61)
    oval(.209*s,.113,-.005,.108,.109,.154,0x448b32,.551,10)
    twig([s*.138,.221,.076],[s*.18,.054,.2],.044,green)
    for(let j=-1;j<=1;j++){
      const x=s*(.19+.046*j)
      twig([s*.18,.055,.194],[x,.016,.224],.015,green)
      oval(x,.016,.224,.023,.015,.024,0xf7db68,.779,7,4)
    }
  }
}
function leaf(){
  twig([1.46,.37,-.17],[1.258,1.677,-.095],.019,0x7bbd49)
  const center=[1.258,1.677,-.095]
  const point=a=>[1.258+.544*Math.cos(a),1.465+.037*Math.cos(5*a)+.112*Math.sin(a),-.095+.483*Math.sin(a)]
  for(let j=0;j<14;j++){
    const a=j*TAU/14,b=(j+1)*TAU/14,u=point(a)
    sheet(center,u,point((a+b)/2),point(b),j%2?0x51c159:0x38a95d,.667)
    twig(center,u,.006,0xd9ed7b,.75)
    if(j%3===0)oval(u[0],u[1]-.021,u[2],.019,.041,.018,sky,.8,7,4,6.41)
  }
}

// A single clock drives the spout, the return stroke and the frog's response.
export function pond(scene,mat){
  const id=sounds.length
  const root=new Group()
  root.position.set(-8.15,0,27.047);root.rotation.y=PI;scene.add(root)
  withSeed(4418,()=>at(-8.15,0,27.047,PI,()=>{
    bank();frame();leaf();wisteria()
    oval(1.087,.525,.023,.44,.283,.353,0x395667,.32,11,7)
    oval(1.087,.718,.023,.407,.099,.34,0x395e40,.426,11,6)
    sound('clack',px,py,0,8.78,id+1)
    sound('frog',1.087,1.121,.138,8.321)
  }))
  flush(scene,mat)
  const add=(x,y,z,parent=root)=>{
    const m=flush(parent,mat)
    m.position.set(x,y,z)
    return m
  }
  const toad=new Group()
  toad.position.set(1.087,.763,.044);toad.rotation.y=-.24;root.add(toad)
  frog();flush(toad,mat)
  for(let s of [-1,1]){
    oval(s*.153,0,0,.078,.079,.031,gold,.843,13,8)
    oval(s*.153,.001,.016,.056,.067,.029,ink,.358,12,8)
    oval(s*.153-.015,.027,.044,.018,.019,.008,0xffffff,1.32,7,5)
  }
  const eyes=add(0,.477,.114,toad)
  oval(0,0,0,.147,.135,.094,0xffe8b5,.524,15,9)
  const throat=add(0,.176,.116,toad)
  rocker()
  const pole=add(px,py,0)
  // The supply is steady while the outlet opens into a short arc.
  const stream=(u,h,r)=>{
    const pt=t=>[u*t,-h*t*t,0]
    for(let j=0;j<9;j++){
      const a=pt(j/9),b=pt((j+1)/9)
      twig(a,b,r,sky,.945)
      a[2]=b[2]=r*.89
      twig(a,b,r*.284,0xe7ffec,1.12)
    }
  }
  stream(.019,1,.016)
  const input=add(.137,1.625,0)
  stream(.263,1,.038)
  const pour=add(0,0,0)
  const rings=[]
  for(let i=0;i<3;i++){
    bezel(0,0,0,.24,.007,0x84effa,.898)
    const m=add(.427,water+.007,0);m.rotation.x=PI/2
    rings.push(m)
  }
  const spray=[]
  for(let j=0;j<9;j++){
    oval(0,0,0,.016,.026,.015,0xd8ffff,1.17,6,4,6.41)
    spray.push(add(0,0,0))
  }
  let facing=-.24
  return (t,audio,x,z,dt)=>{
    const dx=-9.237-x,dz=27.003-z,d=Math.hypot(dx,dz)
    root.visible=d<47
    if(!root.visible)return
    const now=audio.ctx?.currentTime||0
    const age=now-(audio.zones[id]?.struck??-98)
    const call=now-(audio.zones[id+1]?.struck??-97)
    const a=.311-.807*(ease(age/.47)-ease((age-.911)/.509))
      -.074*(ease((age-1.42)/.072)-ease((age-1.492)/.103))
    pole.rotation.z=a
    const c=Math.cos(a),s=Math.sin(a)
    // Intersect the falling stream at x=.156 with the oblique cut, then sink it into the bore.
    const h=(px+.769*c-.156)/(c+s)
    input.scale.y=1.625-(py+.769*s+(c-s)*h-.026)
    input.scale.z=1+.176*Math.sin(t*29)
    const flow=ease((age-.229)/.18)-ease((age-.949)/.192)
    pour.visible=flow>0
    if(pour.visible){
      const lip=py+.883*s-.114*c
      pour.position.set(px+.883*c+.114*s,lip,0)
      pour.scale.set(.44+.56*flow,(lip-water)*Math.min(1,(age-.229)*9),flow)
    }
    rings.forEach((m,i)=>{
      const q=(age-.412-i*.24)/.87
      m.visible=q>0&&q<1
      if(m.visible)m.scale.setScalar(.156+q*1.364)
    })
    spray.forEach((m,i)=>{
      const q=(age-.406-i*.048)*2.71
      m.visible=q>0&&q<1
      if(m.visible){
        m.position.set(.427+.269*q*Math.sin(7*i),water+.612*q*(1-q),.211*q*Math.cos(7*i))
        m.scale.setScalar(1.067-q*.76)
      }
    })
    const b=(call>=0&&call<.86)?Math.max(0,Math.sin(call*12.19)):0
    throat.scale.set(1+.115*b,1+.241*b,1+.523*b)
    const blink=Math.max(0,1-Math.abs((t+.81)%4.88-2.35)*9)
    eyes.scale.y=1-.972*blink
    // Keep the feet planted and tilt toward the visitor after the knock.
    const near=ease((5.262-d)/2.462)
    const goal=-.24+(Math.max(-.854,Math.min(.854,Math.atan2(dx,dz)))+.24)*near
    facing+=(goal-facing)*(1-Math.exp(-4.9*dt))
    toad.rotation.y=facing
    toad.scale.y=1+.011*Math.cos(t*3)+.038*b-.069*Math.exp(-(((age-1.518)/.12)**2))
    toad.rotation.z=b*.036
  }
}

