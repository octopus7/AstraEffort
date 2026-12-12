import {Group} from 'three'
import {PI,TAU,rod,box,sheet,oval,sound,sounds,flush,lamp} from './mesh.js'
import {lip,half} from './weather.js'
const depth=3.5-lip,metal=0x2b1a2b,copper=0xb26a3d
const outlets=[]
export function awning(cafe){
  const ink=cafe?0x0d3049:0x7c1128
  const band=cafe?0x178897:0xde3b24
  const glow=cafe?0x4ef5ff:0xffab45
  const w=half/9
  const top=t=>[2.683-.067*t-.197*t*t,.541+(depth-.541)*t]
  for(let i=0;i<18;i++){
    const x=i*w-half,color=i%2?ink:band
    for(let j=0;j<4;j++){
      const a=top(j/4),b=top((j+1)/4)
      sheet([x,...a],[x+w,...a],[x+w,...b],[x,...b],color,.32,5)
    }
    // A folded, scalloped hem with narrow stitched piping.
    const hem=u=>[x+w*u,2.328-.071*Math.sin(PI*u),depth+.011]
    for(let j=0;j<5;j++){
      const p=hem(j/5),q=hem((j+1)/5)
      sheet([p[0],2.42,depth],[q[0],2.42,depth],q,p,color,.36)
      rod(p,q,.006,0xffd094,.54,.006,4)
    }
    if(i%2===0){
      const k=x+w*.5
      oval(k,2.343,depth+.018,.021,.021,.006,0xffdfaa,.62,6,4)
    }
  }
  box(0,2.415,depth-.012,2*half+.012,.039,.046,metal,.23)
  box(0,2.421,depth+.014,2*half,.012,.011,glow,.84)
  box(0,2.381,depth-.056,2*half,.013,.027,glow,.9)
  for(let i of [-1,0,1]){
    const x=i*(half-.039)
    rod([x,2.63,.561],[x,2.394,depth],.018,metal,.22)
    if(i){
      // Stay wires attach above the lanterns. Fold the side edges over the front rail.
      box(x,2.944,.391,.101,.153,.09,metal,.26)
      rod([x,2.953,.413],[x,2.421,depth],.008,0x603e35,.17)
      oval(x,2.421,depth,.033,.033,.033,copper,.4)
      for(let j=0;j<4;j++){
        const a=top(j/4),b=top((j+1)/4)
        const lo=[x,2.536-.054*j,a[1]],hi=[x,2.482-.054*j,b[1]]
        sheet([x,...a],[x,...b],hi,lo,ink,.37,5)
        rod(lo,hi,.009,0xffd094,.57,.009,5)
      }
    }
  }
  lamp(0,2.266,depth-.12,glow,.32,2.33)
  sound('awning',0,2.408,1.122,4.38)
  for(const k of [-7.5,.5,7.5]){
    const x=k*w,z=depth+.038,y=2.201
    rod([x,y+.082,z-.021],[x,y+.019,z],.04,copper,.49,.018,9)
    rod([x,y+.023,z],[x,y+.012,z],.025,0xffcd7a,.48,.025,9)
    outlets.push(sounds.length)
    sound('drip',x,y,z,4.67)
  }
}
// The audio cue, falling bead, rebound droplets and two surface waves all share a timestamp.
export function rainfall(scene,lit,impacts){
  const beads=outlets.map((id,i)=>{
    const [,x,y,z]=sounds[id],drop=new Group(),spray=new Group()
    drop.position.set(x,y,z);spray.position.set(x,0,z)
    scene.add(drop,spray)
    const tint=x<0?0x6cd4fe:0xffbd85
    oval(0,0,0,.013,.016,.013,tint,.78,9,7,6.25)
    rod([0,.006,0],[0,.036,0],.012,tint,.62,.001,8,6.25)
    flush(drop,lit)
    for(let j=0;j<7;j++){
      const r=.109+.046*Math.sin(j*1.63),a=j*TAU/7+i
      oval(Math.sin(a)*r,.079+.052*Math.cos(2.23*j),Math.cos(a)*r,.009,.014,.009,tint,1.08,6,4)
    }
    flush(spray,lit)
    impacts[i].set(x,z,-99)
    return {id,drop,spray,y,fall:Math.sqrt(2*y/9.81)}
  })
  return audio=>{
    for(let i=0;i<beads.length;i++){
      const {id,drop,spray,y,fall}=beads[i],a=audio.zones[id]
      const age=a&&a.serial?audio.ctx.currentTime-a.struck:-99
      impacts[i].z=age
      drop.visible=age<0&&age> -fall-.34
      spray.visible=age>=0&&age<.292
      if(drop.visible){
        const dt=Math.max(age+fall,0),scale=Math.min(1,1+(age+fall)*2.94)
        drop.position.y=y-4.905*dt*dt
        drop.scale.set(scale,scale*(.67+2.5*dt),scale)
      }
      if(spray.visible){
        const u=age/.292
        spray.scale.set(.04+u,4*u*(1-u),.04+u)
      }
    }
  }
}
