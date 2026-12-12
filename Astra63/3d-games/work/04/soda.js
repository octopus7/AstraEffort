import {Group,Vector3,Quaternion,Euler} from 'three'
import {at,xyz,solid,box,rod,cyl,panel,oval,halo,lamp,sound,sounds,flush} from './mesh.js'
import {drink,tab,names} from './drinks.js'
const ink=0x101429,steel=0x576187,cold=0x58edff,warm=0xff8354,trim=0xe8fbff
const places=[]
const X=i=>(i-2.5)*.153,Y=j=>1.112+.283*j
const flavor=(i,j,red)=>(i+2*j+(red?0:1))%6
export function machine(x,body){
  const red=body===0xdb233b
  at(x,0,.613,0,()=>{
    solid(0,0,1.07,.74)
    const [cx,,cz]=xyz(0,0,.462),[u,,v]=xyz(0,0,1.462)
    places.push({cx,cz,s:u-cx,c:v-cz,id:sounds.length,red})
    sound('vending',0,.721,.439,4.8,red?1:0)
    box(0,1.023,0,1.142,1.94,.726,body,.16)
    box(0,1.493,.364,1.043,.942,.059,ink,.11)
    box(0,1.493,.397,.963,.871,.012,red?0x90bdd9:0x6aa6ed,.534)
    box(0,1.976,.03,1.168,.043,.759,body,.34)
    box(0,.064,0,1.079,.126,.625,ink)
    for(let s of [-1,1]){
      box(s*.502,1.494,.433,.037,.93,.118,steel,.32)
      box(s*.481,1.484,.452,.008,.864,.061,cold,.86)
      box(s*.546,1.015,.367,.011,1.834,.013,ink)
      at(s*.574,1.39,0,s*Math.PI/2,()=>{
        panel(0,0,0,.454,.435,s>0?56:57,.56)
        box(0,-.83,0,.546,.22,.015,ink)
        panel(0,-.83,.009,.501,.181,45,.43)
        box(.251,.012,0,.02,1.102,.018,red?0xffdb72:0x1cb6fe,.47)
      })
    }
    for(let j=0;j<3;j++){
      const y=Y(j),tone=j?cold:warm
      box(0,y,.449,.965,.069,.122,ink,.13)
      box(0,y+.033,.453,.966,.009,.124,trim,.57)
      box(0,y+.253,.416,.957,.01,.03,j?trim:0xffc971,1.03)
      for(let i=0;i<6;i++){
        const kind=flavor(i,j,red),u=X(i)
        at(u,y+(kind===5?.109:.122),.462,0,()=>drink(kind))
        box(u,y,.51,.124,.047,.013,steel,.43)
        box(u,y,.517,.116,.039,.011,ink,.22)
        box(u,y,.523,.081,.019,.009,tone,.889)
        box(u+.052,y,.525,.008,.01,.005,0xc7ff65,.97)
      }
    }
    // Brand lightbox, payment panel, coin return lever and a recessed collection tray.
    box(-.152,.782,.372,.657,.3,.025,ink,.14)
    panel(-.153,.781,.387,.621,.264,46,.94)
    box(.332,.779,.377,.245,.405,.078,ink,.19)
    box(.332,.912,.419,.204,.067,.017,steel,.31)
    box(.332,.912,.43,.172,.053,.013,ink,.25)
    for(let i=0;i<3;i++){
      const x=.293+i*.043
      for(let s of [-1,1]){
        box(x+s*.014,.912,.439,.005,.035,.004,0x8cffce,1)
        box(x,.912+s*.017,.439,.027,.004,.004,0x8cffce,1)
      }
    }
    for(let x of [.287,.387]){
      rod([x,.801,.412],[x,.801,.443],.043,steel,.54,.043,14)
      oval(x,.801,.443,.039,.039,.006,x<.3?0xff6234:trim,.47)
    }
    box(.387,.801,.452,.008,.057,.008,ink)
    rod([.287,.802,.449],[.254,.773,.478],.011,warm,.71)
    box(.332,.672,.424,.174,.052,.02,steel,.32)
    box(.332,.672,.435,.15,.023,.007,ink)
    for(let j=0;j<5;j++)box(-.16,.565+j*.011,.369,.518,.005,.011,ink)
    box(0,.362,.366,.856,.289,.015,ink,.08)
    box(0,.378,.379,.731,.19,.009,0x07081a)
    for(let s of [-1,1]){
      box(s*.415,.362,.432,.039,.258,.122,steel,.31)
      box(0,.362+s*.123,.429,.865,.036,.144,steel,.27)
    }
    box(0,.455,.492,.757,.012,.013,cold,.83)
    box(0,.281,.491,.809,.056,.017,ink,.21)
    lamp(0,1.34,.615,0x69caff,1.04,3.1)
    halo(0,1.55,.58,cold,1.54,.13)
  })
}

// Hit-test the actual row and column at the machine front, including yaw and pitch.
export function pickDrink(p){
  for(let m of places){
    const x=p.x-m.cx,z=p.z-m.cz,d=x*m.s+z*m.c
    if(d<.05||d>1.84||Math.abs(x*m.c-z*m.s)>1.416)continue
    const s=Math.sin(p.yaw),c=Math.cos(p.yaw),q=s*m.s+c*m.c
    if(q<.39)continue
    const t=d/q,u=(x-t*s)*m.c-(z-t*c)*m.s,y=p.y+t*Math.tan(p.pitch)
    if(Math.abs(u)>.479||y<1.065||y>1.947||t>2.01)continue
    const i=Math.min(5,Math.max(0,Math.round(u/.153+2.5)))
    const j=Math.min(2,Math.max(0,Math.round((y-1.217)/.283)))
    return {m,i,j,kind:flavor(i,j,m.red)}
  }
}
function ease(t){
  t=Math.max(0,Math.min(1,t))
  return t*t*(3-2*t)
}
const now=a=>a.ctx?.currentTime??performance.now()*.001
export function dispenser(scene,mat){
  const cursor=new Group(),cup=new Group(),ring=new Group(),bubbles=new Group()
  scene.add(cursor,cup)
  for(let s of [-1,1]){
    box(s*.065,0,0,.007,.053,.01,0xffee6b,1.16)
    box(0,s*.025,0,.13,.005,.01,0xffee6b,1.16)
  }
  box(0,0,.004,.083,.021,.008,0xfff9cb,1.17)
  flush(cursor,mat)
  const variants=names.map((_,i)=>{drink(i,true);return flush(cup,mat)})
  tab();flush(ring,mat);cup.add(ring,bubbles)
  for(let i=0;i<18;i++){
    const r=.0015+.001*Math.sin(i*5)
    oval(0,0,0,r,r*1.41,r,trim,.88,6,4)
    flush(bubbles,mat)
  }
  // Preserve perspective while drawing the held can inside the player's collision radius.
  const grip=new Vector3(),view=new Quaternion(),tilt=new Quaternion(),rot=new Euler()
  const item={
    count:0,age:99,show:false,
    option(p){
      this.hover=this.age>3.88&&pickDrink(p)
      return this.hover?'Take '+names[this.hover.kind]:''
    },
    use(p,audio){
      const slot=this.age>3.88&&pickDrink(p)
      if(!slot)return false
      this.order=slot;this.started=now(audio);this.age=0;this.count++
      if(audio.ctx)audio.vend(slot.m.id,slot.kind,this.started+.013)
      return true
    },
    update(p,audio){
      const t=this.age=this.order?now(audio)-this.started:99
      const focus=t<1.02?this.order:this.hover
      cursor.visible=!!focus
      if(focus){
        const {m,i,j}=focus
        cursor.position.set(m.cx+m.c*X(i)+.074*m.s,Y(j),m.cz-m.s*X(i)+.074*m.c)
        cursor.rotation.y=Math.atan2(m.s,m.c)
        cursor.scale.setScalar(1+.052*Math.sin(now(audio)*7))
        if(t<1.02)cursor.visible=Math.sin(22*t)>-.35
      }
      cup.visible=this.show=t>=.5&&t<3.67
      if(!this.show)return
      const {m,kind}=this.order
      variants.forEach((v,i)=>v.visible=i===kind)
      const top=kind===5?.075:.088
      ring.position.y=top+.002
      ring.rotation.x=-1.21*(ease((t-1.86)/.108)-.82*ease((t-1.969)/.163))
      const lift=ease((t-1.01)/.685),reach=ease((t-.88)/.61),lower=ease((t-3.014)/.64)
      const rise=Math.max(0,t-.5)
      const bounce=Math.max(0,.10-4.905*rise*rise,.012-4.905*(rise-.193)**2)
      const push=.007+.23*reach
      cup.position.set(m.cx+push*m.s,.327+bounce,m.cz+push*m.c)
      const f=innerWidth<innerHeight
      view.setFromEuler(rot.set(p.pitch,p.yaw,0,'YXZ'))
      grip.set(f?.047:.108,-.082-.46*lower+.004*Math.sin(5*t),-.353)
      grip.multiplyScalar(.338).applyQuaternion(view)
      grip.x+=p.x;grip.y+=p.y;grip.z+=p.z
      cup.position.lerp(grip,lift)
      cup.scale.setScalar(1-.662*lift)
      cup.rotation.set(0,Math.atan2(m.s,m.c),1.57+.25*bounce-.082*Math.sin(47*rise)*Math.exp(-7*rise),'YXZ')
      tilt.setFromEuler(rot.set(.313+.07*Math.sin(t*4),-.224,.126+.075*Math.sin(t*3),'YXZ'))
      cup.quaternion.slerp(view.multiply(tilt),lift)
      const open=t-1.965
      bubbles.visible=open>0&&open<.92
      if(bubbles.visible)bubbles.children.forEach((b,i)=>{
        const f=(open-(i%6)*.066)*1.93
        b.visible=f>=0&&f<1
        b.position.set(Math.cos(i*3.9)*f*.064,top+f*(.182+.021*Math.sin(17*i)-.142*f),-.012+Math.sin(i*3.9)*f*.068)
        b.scale.setScalar(1-f*f)
      })
    }
  }
  return item
}

