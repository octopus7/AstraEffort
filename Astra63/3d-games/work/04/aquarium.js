import {Group} from 'three'
import {PI,TAU,at,box,cyl,oval,rod,panel,sheet,lamp,halo,sound,range,pick,flush} from './mesh.js'

const blue=0x45f2ff,navy=0x10223c,cream=0xfff6d5,poppy=0xff4523
function fish(i,tank,mat){
  const hue=[0xff9e1f,cream,poppy][i%3],edge=i%3===1?poppy:cream
  oval(.009,0,0,.312,.135,.116,hue,1,24,14)
  for(let s of [-1,1]){
    oval(.226,.029,s*.095,.041,.041,.025,0xffce6f,.74)
    oval(.23,.031,s*.102,.034,.034,.025,0x121133,.68)
    oval(.241,.043,s*.124,.009,.009,.006,cream,.91)
    sheet([.111,-.006,s*.114],[.051,-.009,s*.104],[-.082,-.124,s*.217],[-.001,-.11,s*.194],0xffae5c,.71)
    for(let j=0;j<3;j++)rod([.086,-.014,s*.114],[-.06+j*.026,-.12,s*.203],.004,edge,.8,.002,4)
    sheet([-.201,.051*s,0],[-.374,.124*s,0],[-.384,0,0],[-.199,0,0],hue,.69)
    sheet([-.374,.124*s,0],[-.498,.169*s,0],[-.411,0,0],[-.384,0,0],edge,.75)
    for(let j=0;j<3;j++)rod([-.236,.021*s,s*.005],[-.485+.025*j,(.158-.049*j)*s,s*.006],.006,hue,.81,.003,4)
  }
  sheet([.067,.125,0],[-.065,.192,0],[-.231,.053,0],[-.112,.062,0],0xff9431,.78)
  oval(.315,-.02,0,.018,.014,.03,0xd3422a,.7,8,5)
  const body=flush(tank,mat)
  const {position:p,normal:n,surface,maps}=body.geometry.attributes
  for(let j=0;j<p.count;j++){
    // Stretch the front of the ellipsoid and narrow the caudal peduncle.
    const x=p.getX(j),y=p.getY(j),z=p.getZ(j),r=.938+.939*x
    if(surface.getW(j)===1){
      p.setXYZ(j,x,y*r,z*r)
      n.setXYZ(j,n.getX(j)-.939*(y*n.getY(j)+z*n.getZ(j))/r,n.getY(j)/r,n.getZ(j)/r)
    }
    maps.setXYZ(j,x,y,16+i)
  }
  body.geometry.boundingSphere.radius+=.17
  body.scale.setScalar(i===0?1.045:range(.678,.84))
  return body
}
export function aquarium(scene,mat){
  at(-32.084,0,-4,PI/2,()=>{
    box(0,1.532,-.73,6.511,3.138,.139,navy,.31)
    panel(0,1.806,-.642,6.305,2.376,-2,1,blue,15)
    box(0,.431,.007,6.503,.852,1.346,navy,.34,3)
    for(let x of [-3.21,3.21]){
      box(x,1.763,0,.138,2.51,1.41,navy,.36)
      box(x,1.765,.692,.047,2.374,.061,blue,.89)
    }
    for(let y of [.794,2.991]){
      box(0,y,.004,6.647,.142,1.444,navy,.39)
      box(0,y,.732,6.51,.032,.029,blue,1.28)
    }
    for(let x of [-2.3,0,2.3]){
      box(x,2.902,.051,1.827,.058,.16,blue,1.26)
      lamp(x,1.829,.224,blue,1.232,3.742)
      halo(x,2.811,.272,blue,1.46,.214)
    }
    for(let j=0;j<132;j++){
      const x=range(-3.097,3.097),r=range(.052,.231)
      oval(x,.872,range(-.477,.487),r*1.36,r*.64,r,pick([0x24305d,0x756d8d,0x496f86,0x6b6188]),.45,7,4)
    }
    for(let i=0;i<48;i++){
      const x=range(-3.08,3.08),z=range(-.448,.015),y=range(.147,.557)+.493*(Math.abs(x)>2.41)
      const c=pick([0x26ba93,0x0b9286,0x40edb0,0x16896e])
      let u=range(-.153,.198)
      sheet([x-.051,.857,z],[x+.052,.857,z],[x+u+.045,.881+y*.752,z-.058],[x+u-.04,.889+y*.711,z-.075],c,.61)
      rod([x+u,.863+y*.67,z-.064],[x+u-.062,.855+y,z-.063],.052,c,.58,.002,4)
    }
    // The bright underside of the water is visible from below, especially at the glass.
    box(0,2.795,0,6.354,.018,1.325,blue,.52,-5)
    for(let x of [-2.63,2.211,-1.254]){
      for(let j=0;j<21;j++){
        const r=range(.011,.029)
        oval(x+range(-.068,.068),.862+j*.092,-.327,r,r,r,blue,.92,7,5,-6-j)
      }
    }
    for(let [x,y,z] of [[-2.771,.782,.25],[2.818,.932,.168],[1.56,.377,.454],[-.739,.321,.451]]){
      const branch=(u,v,w,angle,size,k)=>{
        const end=[u+Math.sin(angle)*size,v+Math.cos(angle)*size,w+range(-.058,.065)]
        const color=[0xff957f,0xfb526e,0xad214d,0x851546][k],r=.017+.008*k
        rod([u,v,w],end,r,color,.67,r*.84,6)
        oval(...end,r,r,r,color,.72,7,4)
        if(k)for(let s of [-1,1])branch(...end,angle*.64+s*range(.23,.918),size*.726,k-1)
      }
      for(let j=-1;j<=1;j++)branch(x+j*.064,.878,z,j*.551,.371*y,3)
    }
    sound('bubbles',.11,1.789,.821,7.611)
  })
  flush(scene,mat)
  const tank=new Group(),school=[]
  tank.position.set(-32.084,0,-4);tank.rotation.y=PI/2;scene.add(tank)
  for(let i=0;i<11;i++)school.push(fish(i,tank,mat))
  return t=>{
    for(let [i,body] of school.entries()){
      // Four horizontal circuits. Equal angular spacing keeps the fish apart even in the turns.
      const k=i%4,phase=t*(.167+k*.022)+k*1.672
      const a=phase+.112*Math.sin(2*phase)+TAU*Math.floor(i/4)/(k===3?2:3)
      const s=Math.sin(a),c=Math.cos(a),r=2.428-.089*k
      body.position.set(r*c,1.248+k*.435+.038*Math.sin(t*.681+.99*c),.353*s)
      body.rotation.y=Math.atan2(-.353*c,-r*s)
      body.rotation.z=.057*Math.cos(t*.681+.99*c)
    }
  }
}
