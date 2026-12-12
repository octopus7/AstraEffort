import {Group} from 'three'
import {PI,TAU,at,rod,cyl,oval,box,sound,sounds,vent,flush} from './mesh.js'
const gold=0xd89647,ivory=0xffe6c7,ink=0x1d1729,jade=0x135454,red=0xc81942
const heads=[.867,1.301]
let id
// Curved handles in the vertical plane.
function handle(x,y,z,r,s=1,c=ivory){
  let a=[x,y+r,z]
  for(let j=1;j<=9;j++){
    const t=PI*j/9,b=[x+s*1.1*r*Math.sin(t),y+r*Math.cos(t),z]
    rod(a,b,.008,c,.31,.008,6)
    oval(...b,.008,.008,.008,c,.31,6,4)
    a=b
  }
}
function cup(x,y,z,r,s){
  cyl(x,y+.006,z,r*.57,.012,ivory,.29,r*.57,18)
  cyl(x,y+.72*r,z,r*.586,1.3*r,ivory,.3,r,20)
  cyl(x,y+1.32*r,z,r,.007,gold,.42,r,20)
  handle(x+.8*r*s,y+.73*r,z,.41*r,s)
  oval(x,y+1.3*r,z,r*.96,.004,r*.96,0x693419,.22,18)
}
function moon(){
  // Lacquer panel behind the window cat, with an inlaid crescent.
  const blue=0x193067
  box(-.41,1.65,-.762,1.18,1.369,.044,blue,.59)
  for(let s of [-1,1]){
    box(-.41+.578*s,1.65,-.726,.016,1.36,.02,gold,.65)
    box(-.41,1.65+.665*s,-.726,1.15,.018,.02,gold,.65)
  }
  oval(-.34,2.054,-.732,.169,.169,.021,0xffc055,1.02,28,18)
  oval(-.285,2.094,-.707,.154,.154,.013,blue,.59,28,18)
  for(let j=0;j<15;j++){
    const x=-.91+(j%5)*.212+.043*Math.cos(j*3),y=1.53+.226*Math.floor(j/5)+.129*Math.sin(j*9)
    if(Math.hypot(x+.34,y-2.054)<.211)continue
    const r=.022+.011*Math.sin(j*5)
    for(let s of [-1,1])for(let [u,v] of [[r,0],[0,r*1.6]])
      rod([x,y,-.707],[x+u*s,y+v*s,-.707],.009,0xffce78,.93,.001,5)
  }
  // A small cocoa cat curled up in a cup of milk foam.
  at(.31,1.021,-.108,-.25,()=>{
    const foam=0xcdad86
    oval(0,.009,0,.18,.017,.155,jade,.39,22)
    cyl(0,.089,0,.066,.137,0xd6462a,.29,.132,22)
    cyl(0,.15,0,.133,.014,ivory,.38,.133,22)
    handle(.109,.098,0,.046,1,0xe45728)
    oval(0,.155,0,.13,.01,.13,0x773217,.27,20)
    oval(0,.166,-.008,.103,.081,.088,foam,.22,18,11)
    for(let s of [-1,1]){
      rod([.059*s,.21,-.016],[.083*s,.261,-.028],.034,foam,.28,.004,9)
      oval(.051*s,.169,.079,.028,.022,.026,foam,.31)
      oval(.06*s,.184,.064,.013,.007,.007,0xf17e69,.45)
      rod([.017*s,.206,.074],[.032*s,.201,.074],.0036,ink,.19)
      rod([.032*s,.201,.074],[.047*s,.206,.066],.0036,ink,.19)
    }
    oval(0,.19,.079,.009,.005,.005,0x79251f,.22)
    vent(-.054,.216,-.063,.201)
  })
}
function pastries(){
  at(2.365,1.022,-.137,0,()=>{
    // Brass frame and shallow illuminated display.
    box(0,.021,0,1.094,.039,.431,jade,.26)
    box(0,.037,.215,1.091,.014,.015,gold,.55)
    for(let s of [-1,1]){
      for(let j of [-1,1])cyl(s*.532,.209,j*.191,.011,.381,gold,.43)
      box(s*.532,.401,0,.024,.022,.43,gold,.45)
    }
    box(0,.407,0,1.101,.029,.439,jade,.31)
    box(0,.384,.181,1.051,.018,.035,0xffb361,1.15)
    for(let s of [-1,0,1])at(s*.347,.058,0,0,()=>{
      oval(0,0,0,.159,.02,.147,ivory,.27,20)
      if(!s){
        cyl(0,.084,0,.113,.131,0xffb443,.37,.086,20)
        oval(0,.151,0,.09,.016,.091,0x963114,.32,20)
        for(let j=0;j<3;j++)oval(0,.161+j*.017,0,.048-.009*j,.021,.045-.009*j,ivory,.41)
        oval(.025,.221,0,.031,.03,.03,red,.47)
        rod([.025,.244,0],[.011,.298,-.016],.003,0x362119)
      }else{
        const cake=s<0?0xae3819:0x588f35
        for(let j=0;j<5;j++)box(0,.036+.029*j,0,.183,.029,.176,j%2?cake:ivory,.32)
        for(let j of [-1,0,1]){
          oval(.052*j,.187,0,.042,.029,.053,ivory,.39)
          oval(.052*j,.222,0,.03,.039,.031,s<0?red:0x733442,.44)
        }
        oval(.027,.259,0,.046,.009,.017,0x498d37,.4)
      }
    })
  })
}
export function espressoBar(){
  moon();pastries()
  id=sounds.length
  sound('espresso',1.084,1.268,.159,5.21)
  box(1.083,1.268,-.449,.964,.463,.32,0x7e2530,.29)
  box(1.083,1.217,-.283,.94,.284,.038,0x342034,.14)
  box(1.083,1.461,-.261,.99,.183,.592,0xb22c29,.31)
  for(let y of [1.379,1.542])box(1.083,y,-.248,.996,.026,.595,gold,.44)
  box(1.083,1.061,-.117,.973,.074,.412,ink,.23)
  for(let k=0;k<24;k++)box(.632+.039*k,1.097,-.116,.02,.003,.381,0xad9390,.23)
  box(1.083,1.076,.086,.971,.015,.009,gold,.52)
  for(let i of [-1,1]){
    const x=heads[i<0?0:1]
    cyl(x,1.34,-.092,.089,.066,0xd69249,.52,.097,16)
    cyl(x,1.305,-.092,.079,.039,ink,.27,.087,16)
    cyl(x,1.274,-.092,.019,.041,0xb88569,.44)
    rod([x,1.314,-.029],[x+i*.144,1.322,.088],.014,gold,.42)
    rod([x+i*.052,1.317,.012],[x+i*.154,1.322,.097],.019,ink,.27,.026)
    cup(x,1.098,-.092,.066,i)
    for(let j=0;j<2;j++){
      cup(x,1.554+j*.061,-.254,.061,i)
      const u=x+j*.084-.04
      rod([u,1.465,.031],[u,1.465,.063],.027,ink,.23,.026,12)
      oval(u,1.465,.061,.017,.017,.008,j?0xffab26:0x62ffff,j?.94:.73)
    }
    const u=1.083+i*.402
    rod([u,1.457,.024],[u,1.457,.073],.059,ink,.19,.051,15)
    box(u,1.457,.074,.014,.065,.007,gold,.54)
  }
  // Clock face and pressure needle.
  oval(1.083,1.46,.042,.081,.081,.018,gold,.43,18,12)
  oval(1.083,1.46,.061,.065,.065,.009,ivory,.37,18,12)
  for(let j=-4;j<5;j++)oval(1.083+.052*Math.sin(j*.49),1.46+.052*Math.cos(j*.49),.069,.005,.005,.003,ink,.2)
  rod([1.083,1.46,.072],[1.055,1.502,.072],.006,red,.3,.002)
  oval(1.083,1.46,.072,.01,.01,.005,ink)
  cyl(1.717,1.12,-.08,.099,.192,0x698799,.35,.078,18)
  oval(1.717,1.214,-.08,.078,.01,.076,ivory,.35,16)
  handle(1.796,1.125,-.08,.043,1,0xc3b6ae)
  rod([1.553,1.398,-.211],[1.704,1.34,-.072],.012,ivory,.3)
  rod([1.704,1.34,-.072],[1.717,1.179,-.08],.013,0xb29a96,.31)
  vent(1.718,1.225,-.08,.653,true)
}
// Two streams and their lamps run on the same clock as the pump.
export function brew(scene,mat){
  const parent=new Group(),streams=new Group(),lamps=new Group()
  parent.position.set(-3.5,0,10);parent.rotation.y=PI/2
  scene.add(parent);parent.add(streams,lamps)
  streams.position.y=1.263
  for(const x of heads){
    rod([x,0,-.092],[x,-.087,-.092],.009,0xca6921,.4,.006,7)
    oval(x,-.077,-.092,.042,.009,.044,0xffb14b,.46,13)
  }
  flush(streams,mat)
  for(const x of heads)oval(x-.04,1.465,.066,.022,.022,.009,0x34ff6c,1.21)
  flush(lamps,mat)
  return audio=>{
    const age=(audio.ctx?.currentTime||0)-(audio.zones[id]?.struck??-99)
    lamps.visible=age>=0&&age<5.11
    streams.visible=age>.61&&age<5.19
    if(streams.visible)streams.scale.y=Math.min(1,(age-.61)*7,(5.19-age)*8)
    const heat=Math.max(0,Math.min(1,(age-5.42)*3,(7.74-age)*1.3))
    return heat
  }
}
