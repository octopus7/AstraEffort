import {Group} from 'three'
import {PI,TAU,at,cyl,oval,rod,box,panel,flush,sounds,sheet,underside} from './mesh.js'
const dark=0x2c1a30,cream=0xffe6b5,gold=0xe19728,red=0xca3123

function temple(arm,clapper,material){
  const bronze=0x70412e
  cyl(0,-.078,0,.047,.178,dark,.31)
  oval(0,-.12,0,.123,.086,.123,bronze,.32)
  cyl(0,-.179,0,.208,.126,bronze,.41,.093,22)
  cyl(0,-.331,0,.263,.219,bronze,.36,.198,22)
  cyl(0,-.469,0,.317,.082,bronze,.31,.26,22)
  for(const [y,r] of [[-.186,.187],[-.225,.215],[-.403,.262],[-.515,.323]]){
    cyl(0,y,0,r,.023,gold,.61,r,22)
  }
  // Inner shell and rolled lip remain visible from directly below.
  for(let i=0;i<22;i++){
    const p=(j,h,r)=>[Math.cos(j*TAU/22)*r,h,Math.sin(j*TAU/22)*r]
    const edges=[[-.186,.001],[-.191,.159],[-.406,.224],[-.526,.282],[-.526,.323],[-.484,.319],[-.419,.269],[-.391,.25]]
    for(let j=1;j<edges.length;j++){
      const a=edges[j-1],b=edges[j]
      sheet(p(i,...a),p(i+1,...a),p(i+1,...b),p(i,...b),j<4?0x321824:j===4?gold:bronze,j<4?.21:.47)
    }
  }
  for(let i=0;i<16;i++){
    let a=i*TAU/16
    for(let s of [-1,1]){
      const r=.244+s*.011
      oval(Math.cos(a)*r,-.32+s*.029,Math.sin(a)*r,.018,.019,.018,0x935532,.47,6,4)
    }
  }
  flush(arm,material)
  oval(0,-.475,0,.087,.133,.087,dark,.2)
  // A red and white braid with a bound tassel. Its pivot sits inside the shell.
  for(let side of [-1,1]){
    let prev=[0,-.48,0]
    for(let j=0;j<56;j++){
      const v=[side*.024*Math.cos(j*.532),-.5-j*.0203,side*.024*Math.sin(j*.532)]
      rod(prev,v,.023,side<0?red:cream,.47,.023,7)
      prev=v
    }
  }
  cyl(0,-1.626,0,.067,.087,gold,.52)
  for(let j=0;j<15;j++){
    const a=TAU*j/15
    rod([0,-1.633,0],[Math.sin(a)*.077,-1.762+.014*Math.cos(a*3),Math.cos(a)*.077],.015,j%3?red:cream,.39,.021,5)
  }
  flush(clapper,material)
}
function glass(arm,pendant,material,kind){
  const blue=kind%2===0,col=blue?0x288dc4:0xe24567,rim=blue?0x67eadc:0xffbf58
  cyl(0,-.057,0,.005,.128,cream,.67,.005,5)
  oval(0,-.103,0,.021,.017,.021,gold,.68)
  // Painted ceramic belly, flared rim, small five-petal flowers, and a suspended paper slip.
  oval(0,-.187,0,.103,.086,.103,col,.57,18,9)
  cyl(0,-.223,0,.093,.068,col,.61,.106,18)
  cyl(0,-.265,0,.107,.023,rim,.96,.093,18)
  underside(0,-.276,0,.106,0x284575,.54,18)
  for(let i=0;i<5;i++){
    const a=i*TAU/5
    at(Math.sin(a)*.103,-.185+.009*Math.sin(a*2),Math.cos(a)*.103,a,()=>{
      for(let j=0;j<5;j++){
        const t=TAU*j/5
        oval(.018*Math.cos(t),.018*Math.sin(t),0,.012,.012,.005,cream,.82,6,4)
      }
      oval(0,0,.002,.011,.011,.007,gold,.78,6,4)
    })
  }
  flush(arm,material)
  cyl(0,-.28,0,.004,.211,gold,.59,.004,5)
  oval(0,-.292,0,.024,.029,.024,red,.61)
  box(0,-.472,0,.089,.238,.005,cream,.53)
  for(let s of [-1,1])at(0,-.466,s*.004,s<0?PI:0,()=>{
    panel(0,0,0,.077,.169,blue?33:32,.88)
    box(0,-.103,.002,.071,.01,.002,col,.75)
  })
  flush(pendant,material)
}
export function ornaments(scene,material){
  const list=[]
  sounds.forEach(([kind,x,y,z,r,yaw],id)=>{
    const big=kind==='bronze'
    if(!big&&kind!=='chimes')return
    const arm=new Group(),tag=new Group()
    arm.position.set(x,y+(big?.345:.187),z)
    arm.rotation.order='YXZ';arm.rotation.y=yaw
    arm.add(tag);scene.add(arm)
    if(big)temple(arm,tag,material)
    else glass(arm,tag,material,x<0?0:1)
    list.push({id,arm,tag,big})
  })
  return (time,audio)=>{
    const clock=audio.ctx?.currentTime||0
    for(const {id,arm,tag,big} of list){
      const zone=audio.zones[id],age=clock-(zone?.struck??-99)
      const s=age<0?0:Math.exp(-(big?.99:1.58)*age)
      const gust=(Math.sin(time*1.78+id)+.46*Math.sin(time*.89+id*.52))
      const swing=s*Math.sin((big?5.8:10.4)*age)
      arm.rotation.z=big?.138*swing:.047*gust+.197*swing
      arm.rotation.x=big?.044*swing:.037*Math.sin(time*1.671+id)
      tag.rotation.z=big?-.248*s*Math.sin(age*4.29):.163*gust-.52*s*Math.sin(age*8.71)
      tag.rotation.y=big?0:Math.sin(time*2.18+id)*.48+.61*swing
    }
  }
}
