import {PI,TAU,at,sheet,rod,cyl,oval,box,panel,wire,underside,solid,lamp,halo,sound,vent,pick,range,withSeed,flush} from './mesh.js'
import {aquarium} from './aquarium.js'
import {teaStand,serving} from './tea.js'
import {bouquet} from './florist.js'
import {glassBells} from './kurage.js'
const wood=0x873532,iron=0x182036,red=0xff3322,amber=0xffac42,gold=0xf7c063,cream=0xffedc0,blue=0x45eaff
const dyes=[0xfd254b,0xff9736,0xef3a78,0x21c5df,0xac57f9,0xffb34b,0xea3552]
function umbrella(x,y,z,r,shade){
  const n=18
  cyl(x,(y+4.632)/2,z,.009,4.632-y,iron)
  const p=(j,q)=>[x+Math.cos(j*TAU/n)*q*r,y-.35*r*q**1.31,z+Math.sin(j*TAU/n)*q*r]
  for(let j=0;j<n;j++){
    for(let [a,b,c] of [[.01,.21,cream],[.21,.754,shade],[.754,.805,cream],[.805,.955,shade],[.955,1,gold]]){
      sheet(p(j,a),p(j+1,a),p(j+1,b),p(j,b),c,j%2?.802:.644)
    }
    const q=p(j,1)
    rod([x,y-.109,z],q,.012,wood,.34,.009,4)
    rod([x,y-.29,z],p(j,.626),.008,0x784230,.32,.008,4)
    if(j%3===0)oval(...p(j+.5,.597),.076*r,.043*r,.076*r,cream,.83,6,4)
  }
  cyl(x,y-.209,z,.027,.403,wood,.42)
  oval(x,y-.413,z,.048,.054,.048,gold,.84,7,4)
  cyl(x,y-.509,z,.041,.133,red,.77,.026,6)
  halo(x,y-.364,z,shade,.989,.194)
}
function lantern(x,y,z,c){
  oval(x,y,z,.171,.247,.171,c,1.09,12,8,2)
  for(let s of [-1,1])cyl(x,y+s*.235,z,.104,.049,iron,.19)
  underside(x,y-.259,z,.104,iron)
  halo(x,y,z,c,.863,.35)
}
function entrance(z,id){
  at(-24.611,0,z,PI/2,()=>{
    for(let s of [-1,1]){
      const x=3.082*s
      box(x,1.969,0,.379,3.98,.511,wood,.41,5)
      box(x,.394,0,.536,.788,.641,iron,.33,3)
      solid(x,0,.539,.642)
      for(let j=0;j<5;j++)box(x,1.295+j*.492,.276,.402,.055,.064,gold,.66)
      for(let j=0;j<3;j++)lantern(s*(2.611-j*.411),3.236,.168,j%2?amber:red)
      lamp(x,2.672,.183,amber,1.477,4.065)
    }
    box(0,3.711,-1.252,6.907,.257,3.35,iron,.32)
    box(0,4.201,0,6.543,1.217,.48,wood,.41,5)
    box(0,4.862,-.304,7.146,.235,1.457,iron,.44)
    box(0,4.711,.36,6.837,.083,.085,gold,.95)
    panel(0,4.208,.251,3.55,1.017,37,1.083)
    box(0,3.554,.393,6.639,.057,.055,id===0?blue:red,1.21)
    for(let j of [-1,1])panel(j*2.477,4.201,.25,.835,.837,id<0?33:id>0?35:32,.941)
    if(id===0)for(let i=-1;i<2;i++)umbrella(i*1.481,3.246,-1.31,.659,dyes[i+2])
  })
}
function booth(z,id){
  const tea=id===1,steam=id===2,rice=id%2===0,c=tea?0x288871:steam?0xf27b27:rice?red:0x8143b1
  at(-31.982,0,z,PI/2,()=>{
    box(0,1.538,-.433,4.409,3.09,.227,wood,.34,5)
    box(0,1.817,-.297,4.183,1.811,.062,rice?0xffa951:0x326395,.42,1)
    for(let i=-5;i<=5;i++)box(i*.397,1.861,-.227,.036,1.794,.051,wood,.32)
    box(0,.511,.115,4.414,1.004,1.481,c,.36,5)
    box(0,1.043,.184,4.517,.147,1.528,0xc07242,.43,5)
    box(0,.901,.853,4.335,.044,.046,gold,.89)
    box(0,2.971,.311,4.559,.278,1.639,iron,.31)
    for(let i=-3;i<=3;i++){
      const x=i*.598
      box(x,2.626,.956,.577,.462,.029,c,.54,5)
      if(i%2===0)panel(x,2.612,.977,.362,.362,tea?i?42:35:40+(i+id+9)%4,.757)
    }
    for(let s of [-1,1]){
      box(s*2.161,1.981,.628,.115,1.879,.12,wood,.41)
      cyl(s*1.837,2.57,.491,.012,.641,iron)
      lantern(s*1.837,2.132,.49,rice?red:amber)
      lamp(s*1.717,2.152,.533,amber,1.024,3.271)
    }
    if(tea){teaStand(z);return}
    if(rice&&!steam){
      for(let i=-1;i<=1;i++)panel(i*.711,.458,.863,.595,.595,i===0?43:63,.77)
    }else panel(.011,.461,.863,1.815,.579,steam?19:18,.79)
    for(let i=-2;i<=2;i++){
      const x=i*.671
      if(rice){
        if(!i||steam){
          const levels=steam&&i?1+(i%2===0):3
          for(let j=0;j<levels;j++){
            cyl(x,1.191+j*.136,.447,.293,.142,0xc57e42,.54,.293,12)
            cyl(x,1.247+j*.136,.447,.305,.027,0x573628,.38,.309,12)
          }
          if(!i){
            cyl(x,1.544,.447,.304,.147,gold,.6,.021,12)
            vent(x,1.633,.449)
          }else{
            const top=1.115+levels*.136
            cyl(x,top,.447,.285,.018,wood,.4,.001,12)
            for(let j=0;j<6;j++){
              const a=j*TAU/6
              oval(x+.181*Math.sin(a),top+.033,.447+.175*Math.cos(a),.078,.074,.099,cream,.71,8,4)
            }
            oval(x,top+.062,.446,.084,.081,.091,cream,.74,8,4)
          }
        }else{
          box(x,1.155,.447,.607,.071,.591,iron,.37)
          for(let j=-1;j<=1;j++){
            let u=x+.187*j
            cyl(u,1.427,.451,.009,.485,gold,.63,.008,4)
            for(let k=0;k<3;k++)oval(u,1.272+.148*k,.451,.085,.081,.085,[0x8aba49,cream,0xff8d93][k],.66,8,5)
          }
        }
      }else{
        withSeed(887+i+z*9,()=>bouquet(x,1.118,.449,(i+2+(z>0?0:1))%6,6.47))
        for(let j=0;j<8;j++)range(0,1)
      }
    }
    if(rice)sound('kitchen',0,1.407,.629,5.168)
  })
}
function structure(){
  const center=-29.568
  solid(-32.006,-4,1.989,48.733)
  solid(-28.333,24.215,7.764,7.829)
  box(-28.33,2.746,20.475,8.144,5.531,.477,iron,.27,3)
  box(-32.928,7.677,-4.118,.216,15.673,49.13,0x263254,.16,3)
  box(-28.089,.481,-28.379,8.239,.966,.27,iron,.25,3)
  box(-28.089,.993,-28.379,8.239,.051,.28,blue,.793)
  for(let s of [-1,1]){
    let z=s*10.5-4
    box(-26.892,1.732,z,.221,3.459,13.99,wood,.38,5)
    solid(-26.966,z,.362,14)
    for(let j=-4;j<=4;j++){
      let v=z+j*1.515
      box(-27.033,1.741,v,.102,2.287,1.392,j%2?0xff9343:0x325482,j%2?.536:.485,1)
      for(let i=-2;i<=2;i++)box(-27.099,1.736,v+i*.282,.051,2.637,.039,wood,.33)
      if(j%2===0)at(-27.142,1.829,v,-PI/2,()=>panel(0,0,0,.912,1.253,[31,50,32,33,51][j/2+2],.69))
      else lamp(-27.299,1.918,v,0xff9957,.702,2.882)
    }
    for(let y of [.662,1.222,2.792,3.229])box(-27.118,y,z,.116,.113,13.992,iron,.31)
  }
  for(let j=-10;j<=10;j++){
    const z=-4+j*2.372
    for(let s of [-1,1]){
      const u=center+s*2.792
      if(j<10){
        sheet([u,3.671,z],[center,5.271,z],[center,5.271,z+2.372],[u,3.671,z+2.372],j%2?0x172a47:0x234061,.396)
        box(u,3.573,z+1.183,.162,.161,2.39,iron,.31)
        box(u-.052*s,3.469,z+1.183,.055,.049,2.383,s<0?gold:0xff6e4b,.97)
      }
      rod([u,3.624,z],[center,5.253,z],.069,iron,.33)
      if(j%2===0)rod([u,3.582,z],[center,4.423,z],.042,gold,.44)
    }
    box(center,4.622,z,5.512,.045,.046,iron,.36)
    if(j%2===0)box(center,4.92,z,.052,.643,.052,iron,.33)
    for(let s of [-1,0,1]){
      const c=dyes[(j*3+s+36)%7]
      umbrella(center+s*1.556,s?j===-10&&s<0?3.91:3.571:4.043,z+s*.367,s?.762:.957,c)
      if(s===0)lamp(center,3.515,z,c,.795,3.868)
    }
  }
  for(let j=0;j<5;j++)sound('canopy',-29.579+(j%2?1:-1),4.265,-23.07+9.514*j,8.417)
  for(let i=-1;i<=1;i++)entrance(i*21-4,i)
  for(let s of [-1,1])for(let j=0;j<4;j++)booth(-4+s*(5.781+j*4.629),j+(s<0?0:1))
  box(center,5.254,-4,.158,.154,47.798,iron,.278)
  for(let j=-3;j<=3;j++){
    at(center+j*.911,1.851,20.207,PI,()=>panel(0,0,0,.794,1.489,32+(j+3)%4,.753))
    lantern(center+j*.916,3.199,20.041,j%2?red:amber)
  }
}
export function nightMarket(scene,mat){
  let animate
  withSeed(98233,()=>{
    structure();flush(scene,mat)
    animate=aquarium(scene,mat)
  })
  const cups=serving(scene,mat)
  const glass=glassBells(scene,mat)
  return (time,audio)=>{animate(time);cups(audio);glass(time,audio)}
}
