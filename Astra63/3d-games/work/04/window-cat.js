import {Group} from 'three'
import {PI,rod,oval,cyl,flush} from './mesh.js'

// The café's local +Z faces east. Keep the face and paws behind the edge of the sill.
export function windowCat(scene,lit){
  const body=new Group(),head=new Group(),eyes=new Group(),tail=new Group()
  const fur=0x33334b,white=0xc4a996,ink=0x170f24,rose=0xff807c,gold=0xf79919
  body.position.set(-3.721,1.087,10.51)
  body.rotation.y=PI/2
  scene.add(body)
  oval(.047,-.063,-.001,.481,.018,.321,0x754536,.3,20)
  oval(.045,-.021,-.004,.444,.059,.291,0xcf3853,.39,20)
  oval(.043,-.005,.008,.433,.051,.292,0xf7ae53,.44,20)
  oval(.043,.006,.008,.427,.053,.284,0xaa2745,.47,20)
  oval(.019,.055,.021,.309,.029,.215,0x652046,.19,16)
  oval(.043,.242,-.052,.214,.257,.181,fur,.28,18,11)
  oval(.012,.261,.068,.144,.202,.104,white,.35,14,9)
  for(let s of [-1,1]){
    oval(.186*s+.029,.151,-.009,.115,.119,.155,fur,.31,14)
    oval(s*.094,.177,.117,.061,.148,.07,fur,.24)
    oval(s*.094,.086,.16,.071,.047,.092,white,.34)
  }
  cyl(.005,.358,.019,.176,.046,0xf73a45,.65,.164,18)
  oval(0,.322,.187,.042,.042,.038,gold,.78)
  oval(.012,.338,.221,.009,.009,.007,white,1.22)
  oval(0,.313,.229,.007,.007,.003,ink,.31)
  rod([0,.31,.227],[0,.287,.211],.0021,ink)
  flush(body,lit)
  body.add(head)
  head.rotation.order='YXZ'
  head.position.set(0,.523,.041)
  oval(0,0,0,.229,.181,.174,fur,.34,22,14)
  for(let s of [-1,1]){
    rod([s*.121,.085,-.007],[s*.191,.246,-.018],.092,fur,.33,.006,9)
    rod([s*.132,.101,.054],[s*.186,.224,.001],.055,rose,.54,.002,8)
    oval(.05*s,-.068,.145,.077,.051,.043,white,.43,12)
    for(let i=0;i<3;i++)rod([s*.093,-.068+i*.014,.171],[s*(.24+.024*i),-.093+.034*i,.149],.0026,white,.62,.0011,4)
  }
  oval(0,-.039,.194,.022,.014,.012,rose,.72)
  rod([0,-.05,.19],[0,-.07,.19],.0033,ink)
  for(let s of [-1,1])rod([0,-.07,.19],[.025*s,-.077,.188],.0035,ink)
  flush(head,lit)
  head.add(eyes)
  eyes.position.set(0,.017,0)
  for(let s of [-1,1]){
    oval(.09*s,0,.151,.052,.057,.018,ink,.34,14,9)
    oval(.09*s,0,.157,.046,.049,.018,gold,.71,14,9)
    oval(.09*s,0,.17,.025,.045,.012,ink,.3,12)
    oval(.09*s-.014,.021,.183,.011,.012,.004,white,1.26)
  }
  flush(eyes,lit)
  body.add(tail)
  tail.position.set(.188,.097,-.083)
  let last=[0,0,0]
  for(let j=1;j<=11;j++){
    const a=j*.215
    let p=[Math.sin(a)*.269,(1-Math.cos(a))*.182,Math.sin(a*.86)*.072]
    rod(last,p,.045,j<9?fur:white,.35,.045,9)
    oval(...p,.045,.045,.045,j<9?fur:white,.35,9,5)
    last=p
  }
  flush(tail,lit)
  return (x,z,t,y=1.61)=>{
    const near=Math.max(0,Math.min(1,(5.4-Math.hypot(body.position.x-x,body.position.z-z))*.43))
    const look=Math.atan2(body.position.z-z,Math.max(x-body.position.x,.24))
    head.rotation.x=near*Math.min(.64,Math.atan2(1.61-y,Math.hypot(body.position.x-x,body.position.z-z)))
    head.rotation.y=near*Math.min(.81,Math.max(-.81,look))+.092*Math.sin(t*1.17)
    head.rotation.z=.058*Math.sin(t*.97)+near*.095*Math.cos(t*1.51)
    head.position.y=.522+.004*Math.sin(t*3.1)+.021*head.rotation.x
    head.position.z=.041+.217*head.rotation.x
    eyes.scale.y=1-.97*Math.exp(-(((t+1.41)%4.72-.23)**2)/.0055)
    tail.rotation.y=-.18+.39*Math.sin(t*1.92)
    tail.rotation.z=.124+.092*Math.sin(t*2.1)
  }
}
