import {Group,Vector3} from 'three'
import {oval,rod,cyl,sounds,flush} from './mesh.js'

const ink=0x180f21,cream=0xecd2b3,red=0xed2142,ginger=0xeb742c,coat=0x173154,gold=0xffb632
const ease=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)}

// Model the cook in the window's own frame, facing local +Z.
export function noodleBar(scene,lit){
  const id=sounds.findIndex(a=>a[0]==='noodles')
  const [,bx,,bz,,yaw]=sounds[id],root=new Group()
  root.position.set(bx+1.052,0,bz+.338)
  root.rotation.y=yaw
  scene.add(root)
  const sphere=(x,y,z,r,c,e=.38)=>oval(x,y,z,r,r,r,c,e)
  oval(.074,1.2,.125,.151,.002,.112,0x6d2b28,.16,16)
  oval(1.052,1.221,.154,.109,.002,.087,0x41102a,.18,16)
  oval(.406,1.304,-.315,.301,.373,.218,coat,.33,18,10)
  for(let s of [-1,1]){
    rod([.411+s*.162,1.537,-.143],[.404-s*.06,1.26,-.095],.032,cream,.5)
    rod([.411+s*.172,1.521,-.14],[.404-s*.051,1.247,-.086],.012,red,.61)
  }
  cyl(.404,1.506,-.262,.195,.062,red,.58,.187,18)
  sphere(.41,1.449,-.05,.052,gold,.73)
  oval(.41,1.435,.002,.009,.01,.003,ink,.44)
  rod([.21,1.414,-.279],[.07,1.267,.092],.114,coat,.36,.095,12)
  oval(.079,1.279,.118,.118,.09,.114,cream,.43,16,9)
  for(let i=-1;i<=1;i++)oval(.081+i*.061,1.252,.198,.04,.044,.036,cream,.49)
  flush(root,lit)

  const head=new Group()
  root.add(head)
  head.rotation.order='YXZ'
  oval(0,0,0,.321,.254,.235,cream,.44,26,16)
  for(let s of [-1,1]){
    const patch=s<0?ginger:0x423249
    rod([.179*s,.126,-.044],[s*.269,.355,-.041],.131,patch,.53,.011,12)
    rod([.176*s,.127,.025],[s*.261,.317,-.019],.086,0xff8591,.67,.006,10)
    oval(s*.16,.062,.029,.167,.168,.167,patch,.51,20,12)
    oval(s*.192,-.063,.187,.049,.02,.013,0xf47f72,.69,12)
    oval(.061*s,-.095,.208,.087,.064,.047,0xffedce,.55,12,8)
    for(let i=-1;i<=1;i++)rod([s*.162,-.09+i*.017,.199],[s*(.364+i*.026),-.083+.052*i,.14],.0035,cream,.71,.0017,5)
  }
  oval(0,-.058,.257,.028,.016,.014,0x9e3546,.6)
  rod([0,-.067,.253],[0,-.097,.255],.004,ink)
  for(let s of [-1,1]){
    rod([0,-.097,.255],[s*.032,-.111,.253],.0044,ink)
    rod([s*.032,-.111,.253],[s*.058,-.1,.253],.0044,ink)
  }
  // Red hachimaki with a knotted end and a stitched white sun.
  cyl(0,.156,.013,.298,.077,red,.59,.251,26)
  cyl(0,.13,.013,.292,.008,cream,.68,.29,26)
  oval(0,.157,.295,.051,.039,.017,cream,.84,14,9)
  oval(0,.158,.311,.022,.023,.006,red,.68,12)
  sphere(-.289,.161,.054,.047,red,.71)
  for(let i of [0,1])rod([-.281,.172,.045],[-.43+.067*i,.242-.16*i,.021],.019,red,.69,.045,6)
  flush(head,lit)
  const eyes=new Group()
  head.add(eyes)
  eyes.position.y=.014
  for(let s of [-1,1]){
    oval(s*.133,0,.204,.055,.062,.02,ink,.37,16,9)
    oval(s*.133,0,.212,.046,.054,.02,gold,.83,14,9)
    oval(s*.13,.004,.224,.032,.048,.016,ink,.42,12,8)
    sphere(s*.13-.012,.024,.242,.012,0xfff8df,1.19)
    sphere(s*.13+.014,-.019,.24,.005,cream,.97)
  }
  flush(eyes,lit)

  // The two tips move with the paw. Keep the lower ends of the noodles in the stock.
  const shoulder=new Vector3(.604,1.407,-.241),up=new Vector3(0,1,0)
  const reach=new Vector3(),bend=new Vector3(),elbow=new Vector3()
  const upper=.334,lower=.347
  rod([0,0,0],[0,upper,0],.118,coat,.37,.102,12)
  sphere(0,upper,0,.102,coat)
  const arm=flush(root,lit)
  arm.position.copy(shoulder)
  rod([0,0,0],[0,.218,0],.101,coat,.39,.086,12)
  rod([0,.207,0],[0,.24,0],.09,red,.62,.09,12)
  rod([0,.233,0],[0,lower,0],.082,cream,.43,.064,12)
  const sleeve=flush(root,lit)
  oval(0,0,0,.098,.092,.096,cream,.48,14,9)
  for(let i=-1;i<=1;i++)oval(.034+.021*i,.037*i,.067,.044,.038,.039,cream,.53)
  for(let s of [-1,1]){
    rod([-.129,.07+s*.024,-.039],[.251,-.121+s*.008,.087],.011,0x711621,.46,.006,8)
    rod([-.107,.059+s*.023,-.032],[-.084,.048+s*.023,-.025],.012,gold,.81,.012,8)
  }
  for(let i=-3;i<=3;i++){
    let x=.217+.011*i,y=-.121-.005*i
    rod([x,y-.022,.094],[x,y+.014,.089],.0047,0xffdb74,.71,.0047,5)
    rod([x,y+.014,.089],[x,y-.021,.074],.0047,0xffd474,.69,.0047,5)
  }
  const paw=flush(root,lit)
  for(let i=0;i<7;i++){
    let prev
    for(let j=0;j<=14;j++){
      const y=j/14,x=(i-3)*.011+.006*Math.sin(11*y+i*.63)+.012*Math.sin(7*y)*(1-y)
      const pt=[x,y,.013*Math.cos(i*2.32+y*4.84)]
      if(j)rod(prev,pt,.0047,i%2?0xffc450:0xffe78c,.7,.0047,5)
      prev=pt
    }
  }
  const noodles=flush(root,lit)
  noodles.position.set(1.052,1.352,.154)
  oval(0,0,0,.008,.015,.008,0xffcc6a,.93)
  const drop=flush(root,lit)
  return (t,audio,x,z)=>{
    root.visible=z< -20
    if(!root.visible)return
    const age=audio.ctx?audio.ctx.currentTime-audio.zones[id].struck:-1
    const lift=ease((age-.37)/1.36)-ease((age-2.92)/1.39)
    const tap=Math.max(0,1-Math.abs(age-.09)*11)
    const h=.028+.385*lift+.017*tap,angle=.065*lift*Math.sin(5.2*age)
    noodles.scale.y=h
    noodles.rotation.z=angle
    paw.position.set(1.052-.217-h*Math.sin(angle),1.473+h*Math.cos(angle),.067)
    const index=Math.ceil((age-1.43)/.301),dt=age-1.43-index*.301
    drop.position.set(1.052-h*Math.sin(angle)+.025*(index%2?1:-1),1.355+h-4.905*(dt+.284)**2,.185)
    drop.visible=index>=0&&index<6&&dt>=-.284&&drop.position.y>1.36
    // Intersect two spheres of fixed radii to keep both bones at a constant length.
    reach.subVectors(paw.position,shoulder)
    const d=reach.length(),l=(upper*upper-lower*lower+d*d)/(2*d)
    reach.normalize()
    bend.set(.834,-.303,-.51).addScaledVector(reach,-bend.dot(reach)).normalize()
    elbow.copy(shoulder).addScaledVector(reach,l).addScaledVector(bend,Math.sqrt(Math.max(0,upper*upper-l*l)))
    arm.quaternion.setFromUnitVectors(up,reach.subVectors(elbow,shoulder).normalize())
    sleeve.position.copy(elbow)
    sleeve.quaternion.setFromUnitVectors(up,reach.subVectors(paw.position,elbow).normalize())
    const lean=ease((age-.031)/.5)-ease((age-1.18)/.95)+ease((age-2.9)/1.1)-ease((age-4.4)/.72)
    head.position.set(.409+.042*lean,1.741-.049*lean+.009*Math.sin(t*2.41),-.197+.034*lean)
    head.rotation.y=.32*lean+.089*lift+Math.max(-.36,Math.min(.36,(6.59-x)*.29))*(1-lean)
    head.rotation.x=.33*lean+.081*lift
    head.rotation.z=-.077*lift+.028*Math.sin(t*1.96)
    eyes.scale.y=1-.957*ease((Math.sin(1.812*t+.63*Math.sin(1.122*t))-.982)*63)
  }
}

