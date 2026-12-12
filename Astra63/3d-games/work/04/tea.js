import { Group } from 'three'
import {at,blade,box,cyl,flush,halo,lamp,oval,panel,rod,sound,sounds,TAU,vent} from './mesh.js'
const ink=0x1e182a,ivory=0xffe4ae,jade=0x16796a,gold=0xffb954,red=0xdd373c,wood=0x963827,foam=0xafe064
const stands=[]
function line(a,b,r,c,e=.43){
  rod(a,b,r,c,e,r,8)
}
function tin(x,y,z,c){
  cyl(x,y+.132,z,.096,.262,c,.435,.098,16)
  for(let h of [.029,.241])cyl(x,y+h,z,.102,.026,gold,.59,.102,16)
  oval(x,y+.261,z,.101,.016,.101,c,.56,16)
  panel(x,y+.131,z+.1,.119,.126,35,.847)
}
function cup(x,y,z,c,big=false){
  const r=big?.159:.108,h=big?.216:.157
  oval(x,y+.015,z,r*1.22,.023,r*1.22,ink,.28,18)
  cyl(x,y+.036,z,r*1.12,.026,c,.54,r*1.27,18)
  oval(x,y+.049,z,r*1.266,.013,r*1.266,c,.53,18)
  cyl(x,y+.061+h*.5,z,r*.707,h,c,.511,r,22)
  for(const t of [.105,.805,1])cyl(x,y+.057+h*t,z,r*(.737+.29*t),.012,gold,.67,r*(.737+.29*t),22)
  oval(x,y+.051+h,z,r,.014,r,0x639339,.66,22)
  for(let j=0;j<7;j++){
    const u=j*2.4
    oval(x+r*.741*Math.sin(u),y+h+.061,z+r*.738*Math.cos(u),.018,.005,.012,foam,.69,6,3)
  }
  for(const side of [-1,1]){
    blade([x,y+.092,z+r*.89],[side*r*.43,r*.396,-.001],[.016,side*-.016,0],[0,0,.009],ivory,.824)
  }
  vent(x,y+.067+h,z,big?.372:.241)
}
export function teaStand(z){
  const tint=z>0?jade:0x345699
  stands.push([sounds.length,z,tint])
  sound('kettle',.229,1.46,.509,5.62)
  // An indigo round window framed in brass behind the pivot.
  oval(0,1.762,-.124,.744,.729,.039,gold,.611,44,29)
  oval(0,1.762,-.106,.697,.691,.044,0x21325e,.468,44,29)
  oval(.268,1.989,-.062,.207,.207,.021,0xffdb91,1.091,30,19)
  halo(.269,1.986,.009,0xffb653,.947,.226)
  for(let i=0;i<4;i++){
    const x=-.546+.083*i
    line([x,1.227,-.038],[x+.084,2.05+.078*i,-.038],.012,0x519575)
    for(let j=0;j<6;j++)blade([x+.066,1.719+.072*j+.041*i,-.028],[(j%2?1:-1)*.154,.106,.021],[.017,.033,0],[0,.044,.021],j%2?0x9bc765:0x32a484,.641)
  }
  for(const s of [-1,1]){
    for(let i=0;i<2;i++){
      const y=1.397+i*.468
      box(1.269*s,y,.026,1.037,.056,.388,wood,.51,5)
      box(1.269*s,y-.029,.201,1.037,.017,.032,gold,.92)
      for(let j=0;j<4;j++)tin((.899+.247*j)*s,y+.028,.031,[tint,red,0x544872,0x47936c][(j+i+(s>0?2:0))%4])
    }
    box(1.256*s,1.147,.559,1.011,.063,.648,0x5c2527,.37,5)
    box(1.256*s,1.183,.867,1.011,.024,.023,gold,.52)
    for(let j=0;j<2;j++)cup(s*(1.034+j*.397),1.179,.36,j?tint:0x813036)
    // Five-petalled wagashi and a tiny tea leaf on a wooden plate.
    for(let j=0;j<4;j++){
      const x=s*(.917+j*.223)
      oval(x,1.201,.696,.106,.022,.106,ivory,.51)
      for(let k=0;k<5;k++){
        const a=TAU*k/5
        oval(x+.041*Math.sin(a),1.256,.696+.041*Math.cos(a),.047,.042,.047,[0xf5758a,0x9dc555,0xeeac49,0xffb8c5][s>0?j:3-j],.72,8,5)
      }
      oval(x,1.284,.696,.028,.022,.028,gold,.869,8,4)
    }
    for(let j=0;j<5;j++){
      const x=(.923+j*.153)*s
      box(x,.501,.871,.123,.633,.019,0x8a4828,.42,5)
    }
  }
  box(0,.521,.879,.684,.684,.041,gold,.632)
  panel(0,.521,.906,.621,.621,35,.875)
  box(-.086,1.155,.471,1.279,.077,.708,ink,.38,5)
  box(-.086,1.198,.471,1.237,.018,.668,0xb85b39,.43,5)
  for(let j=0;j<19;j++)box(-.637+.061*j,1.208,.445,.016,.01,.545,ink,.35)
  // A rear bearing supports the vessel without obstructing its painted face.
  cyl(-.265,1.537,.181,.062,.694,tint,.59,.055,16)
  cyl(-.265,1.247,.181,.123,.067,gold,.59,.071,16)
  line([-.265,1.884,.18],[-.265,1.884,.5],.064,gold)
  cup(.308,1.213,.509,tint,true)
  lamp(.021,1.794,.842,0xffae59,.581,1.692)
}
function kettle(tint){
  const ginger=tint===jade?0xcf5921:0x4f525c
  // A striped handle wraps back to the ceramic body.
  let prev=[-.178,.11,0]
  for(let i=0;i<=17;i++){
    const a=TAU*(.131+.754*i/17)
    const p=[-.285+.163*Math.cos(a),.017+.155*Math.sin(a),0]
    line(prev,p,.031,i%4<2?ivory:ginger,.597)
    oval(...p,.031,.031,.031,i%4<2?ivory:ginger,.554,8,5)
    prev=p
  }
  const spout=[[.185,-.039,0],[.291,-.043,0],[.385,-.009,0],[.465,.077,0],[.526,.113,0],[.561,.116,0]]
  const radii=[.091,.078,.063,.044,.038,.048]
  for(let j=0;j<5;j++){
    const r=radii[j]
    if(j)oval(...spout[j],r,r,r,ivory,.63,16,10)
    rod(spout[j],spout[j+1],r,j===4?gold:ivory,.63,radii[j+1],16)
  }
  oval(.562,.116,0,.006,.039,.039,ink,.24,15)
  oval(0,0,0,.276,.229,.225,ivory,.601,32,21)
  cyl(0,-.197,0,.117,.026,tint,.59,.143,24)
  cyl(0,-.159,0,.19,.029,red,.718,.226,30)
  oval(0,-.169,.171,.036,.037,.028,gold,.783,14)
  oval(0,-.177,.197,.006,.009,.004,ink,.329)
  for(let s of [-1,1]){
    rod([.143*s,.128,0],[.195*s,.287,0],.075,ginger,.578,.009,14)
    rod([.155*s,.167,.039],[.191*s,.253,.016],.036,0xfe8480,.671,.003,10)
    oval(s*.079,-.023,.211,.044,.037,.02,0xfff4d6,.737,14)
    oval(s*.15,-.031,.186,.035,.018,.011,0xff8287,.692)
    line([s*.05,.037,.22],[s*.088,.057,.211],.008,ink,.21)
    line([s*.088,.057,.211],[s*.124,.035,.2],.008,ink,.21)
    for(let j=0;j<3;j++)line([s*.149,-.021-.017*j,.192],[s*.23,-.005-.031*j,.151],.004,ink,.263)
    line([0,-.027,.228],[s*.025,-.05,.231],.004,ink,.31)
    line([s*.025,-.05,.231],[s*.049,-.034,.23],.004,ink,.31)
  }
  oval(0,-.009,.226,.019,.013,.009,0xbe5849,.637)
  for(let i=-1;i<=1;i++)rod([i*.058,.169,.142],[i*.046,.093+.018*Math.abs(i),.202],.027,ginger,.621,.004,10)
  cyl(0,.197,0,.151,.017,gold,.717,.153,24)
  oval(0,.212,0,.158,.042,.16,tint,.617,22)
  oval(0,.261,0,.039,.03,.04,gold,.673,12)
  blade([0,.279,0],[.114,.039,0],[0,.038,.012],[0,.019,.016],0x79cb59,.761)
}
export function serving(scene,mat){
  const list=stands.map(([id,z,c])=>{
    const parent=new Group(),pot=new Group(),stream=new Group(),foam=new Group()
    parent.position.set(-31.473,1.884,z+.265);parent.rotation.y=Math.PI/2
    parent.add(pot,stream,foam);scene.add(parent)
    kettle(c);flush(pot,mat)
    // Equal time slices along a short, gravity-curved stream from the tilted spout.
    const point=t=>[.521+.052*t,-.239-.154*t*t,0]
    for(let n=0;n<10;n++){
      const a=point(n/10),b=point((n+1)/10)
      line(a,b,.014-.0004*n,0xe3aa32,.828)
      a[2]=b[2]=.011
      line(a,b,.003,0xffed95,.942)
    }
    flush(stream,mat)
    for(let j=0;j<15;j++){
      const a=TAU*j/15
      oval(.051*Math.sin(a),.005,.051*Math.cos(a),.014,.009,.014,0xd4e76a,.821,6,4)
    }
    foam.position.set(.573,-.391,0)
    flush(foam,mat)
    return {id,pot,stream,foam}
  })
  const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}
  return audio=>{
    for(const {id,pot,stream,foam} of list){
      const age=(audio.ctx?.currentTime||0)-(audio.zones[id]?.struck??-99)
      const u=ease((age-.107)/.752)-ease((age-3.671)/.715)
      pot.rotation.z=-.646*u
      stream.visible=age>.854&&age<3.724
      if(stream.visible){
        const l=Math.min(1,(age-.854)*6.25,(3.724-age)*6.25)
        stream.scale.y=l;stream.position.y=(l-1)*(age<2?.239:.393)
      }
      foam.visible=age>1.014&&age<4.039
      if(foam.visible)foam.scale.setScalar((1+.286*Math.sin(age*23))*Math.min(1,(age-1.014)*6,(4.039-age)*4))
    }
  }
}
