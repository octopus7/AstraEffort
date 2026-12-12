import {Group} from 'three'
import {box,cyl,oval,rod,sheet,PI,TAU,flush,sounds} from './mesh.js'

const red=0xf42a47,cream=0xfcd696,honey=0xffb32d,ink=0x131839,coral=0xff6986,
  blue=0x166197,turquoise=0x36ebf7,ice=0xa2ffff
function dot(x,y,z,r,color,e=.97){
  oval(x,y,z,r,r,r*.582,color,e,10,7)
}
function flag(x,y,z,dir){
  sheet([x,y,z],[x+.179*dir,y-.028,z+.014],[x+.174*dir,y-.035,z+.015],[x,y-.079,z],red,1)
  dot(x,y+.006,z,.022,honey,1.09)
}
function whale(){
  const body=0x1896d7
  oval(-.092,-.058,0,.309,.206,.071,body,.78,26,14)
  oval(-.092,-.135,.008,.285,.143,.063,cream,.78,22,12)
  rod([.064,-.059,0],[.317,.052,0],.109,body,.83,.046,12)
  rod([.315,.03,0],[.213,.171,0],.039,body,.89,.065,12)
  rod([.315,.04,0],[.434,.138,0],.049,body,.91,.055,12)
  oval(.204,.178,.002,.074,.065,.058,body,.97)
  oval(.437,.147,0,.061,.06,.056,body,.97)
  oval(.067,-.119,.067,.104,.052,.027,blue,.96,16)
  dot(-.223,-.03,.068,.041,ink,.63)
  dot(-.237,-.017,.091,.013,cream,1.31)
  oval(-.181,-.092,.074,.047,.022,.013,coral,1.08,14)
  for(let j=0;j<5;j++)dot(-.046+j*.044,.056+.016*Math.sin(j*1.68),.062-j*.004,.016-j*.0017,ice,.98)
  for(let j=0;j<6;j++){
    const p=u=>[-.366+.014*u,-.085-.017*Math.sin(u*PI/6),.046+.001*u]
    rod(p(j),p(j+1),.006,ink,.83)
  }
}
function fountain(){
  for(let s of [-1,1]){
    const p=t=>[s*(.132*t*t+.017*t),.347*t-.257*t*t,0]
    for(let j=0;j<8;j++)rod(p(j/8),p((j+1)/8),.019-j*.0015,ice,1.14)
    dot(.169*s,.049,0,.022,ice,1.12)
    dot(.104*s,.187,0,.024,turquoise,1.2)
  }
  dot(0,.233,0,.034,ice,1.24)
}
function lighthouse(){
  for(let j=0;j<5;j++)cyl(0,-.223+.098*j,0,.163-j*.013,.099,j%2?cream:red,.96,.15-j*.013,16)
  cyl(0,.219,0,.155,.037,ink,.78,.155,16)
  cyl(0,.298,0,.097,.139,0xffbf40,1.25,.097,12)
  oval(0,.298,.083,.056,.058,.023,cream,1.42)
  for(let s of [-1,1])box(.094*s,.299,.044,.022,.153,.037,ink,.67)
  cyl(0,.413,0,.152,.108,red,.98,.022,16)
  dot(0,.472,0,.027,honey,1.17)
  for(let y of [-.121,.075])oval(0,y,y<0?.149:.121,.031,.039,.017,ink,.73)
  for(let s of [-1,1]){
    oval(.192*s,-.252,.012,.137,.083,.06,blue,.78)
    oval(.331*s,-.261,.012,.092,.06,.049,0x326186,.84)
  }
}
function boat(){
  box(-.025,.111,0,.023,.601,.024,honey,.93)
  flag(-.025,.441,0,1)
  for(let s of [-1,1]){
    const edge=(v,out)=>{
      const width=(s<0?.319:.347)*(1-v)+.007
      return [-.025+s*(.032+width*out),-.082+v*(s<0?.422:.363),.021+.059*Math.sin(v*PI)+out*.015]
    }
    for(let j=0;j<9;j++){
      let v=j/9,w=(j+1)/9
      sheet(edge(v,0),edge(v,1),edge(w,1),edge(w,0),s<0?cream:j%4===2?red:0xffa833,.829)
    }
  }
  sheet([-.417,-.129,0],[.451,-.129,0],[.264,-.317,0],[-.29,-.317,0],0xc6254b,.89)
  box(.012,-.129,.025,.869,.028,.031,cream,.96)
  for(let j=-2;j<=2;j++)dot(.113*j,-.196,.011,.031,cream,1.07)
}
function balloon(){
  const p=(u,v)=>[.267*Math.sin(u)*Math.cos(v),.16+.277*Math.sin(v),.069*Math.cos(u)*Math.cos(v)]
  for(let j=0;j<10;j++){
    const a=(j/10-.5)*PI,b=a+PI/10
    for(let k=0;k<9;k++){
      const v=-1.092+k*.293
      sheet(p(a,v),p(b,v),p(b,v+.293),p(a,v+.293),j%2?cream:j%4?honey:red,.98)
    }
  }
  for(let s of [-1,1])rod([s*.135,-.067,0],[s*.05,-.243,0],.009,honey,1.07)
  box(0,-.088,0,.266,.051,.041,red,.93)
  box(0,-.272,.01,.158,.106,.098,0x994223,.9)
  box(0,-.226,.013,.188,.03,.109,honey,1.1)
  dot(0,-.267,.068,.021,cream,1.15)
}
// Four reusable moving parts in fourteen miniature theatres. Retain the actual sound index.
export function musicBoxes(scene,lit,chime){
  const types=[0,2,1,0,2,3,1, 2,3,0,3,1,2,3]
  const forms=[whale,lighthouse,boat,balloon].map(build=>{
    const item=new Group()
    build();flush(item,lit)
    if(build===whale){
      fountain()
      flush(item,lit).position.set(-.117,.111,.012)
    }
    return item
  })
  const toys=[]
  sounds.forEach(([kind,x,y,z,range,yaw,id],index)=>{
    if(kind!=='porthole')return
    const type=types[id],item=forms[type].clone()
    scene.add(item)
    item.position.set(x-.049,1.997,z)
    item.rotation.order='YXZ'
    item.rotation.y=yaw
    if(id===0||id===7||id===9)item.scale.x=-1
    toys.push({index,type,id,item})
  })
  return (time,audio,x,z)=>{
    for(const {item,index,type,id} of toys){
      item.visible=x>24.24&&Math.abs(item.position.z-z)<25
      if(!item.visible){chime[id]=0;continue}
      const age=audio.ctx?audio.ctx.currentTime-audio.zones[index].struck:-1
      const hit=chime[id]=age>0&&age<3?Math.exp(-1.85*age)*(1-Math.exp(-48*age)):0
      const t=time*1.932+id*2.1,sway=Math.sin(t)
      item.position.y=1.997+(type===1?0:(type===3?.047:.028)*sway+.048*hit)
      item.rotation.z=type===1?0:(type===2?.091:.058)*Math.cos(t*.78)+.112*hit
      if(type===0)item.children[1].scale.y=.732+.187*Math.sin(t*1.73)+.562*hit
    }
  }
}
