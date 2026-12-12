import {PI,TAU,at,box,rod,oval,cyl,wire,panel,dial,bezel,sheet,lamp,halo,solid,sound,withSeed,range,flush} from './mesh.js'
import {seat} from './fixtures.js'

const navy=0x14223c,metal=0x587385,gold=0xe88e42,pink=0xff4b7c,cream=0xffe3b2,cyan=0x36e3fa
function ring(x,y,z,r,w,c,e=.36,buoy=false,n=28){
  const p=i=>[x+r*Math.sin(i*TAU/n),y+r*Math.cos(i*TAU/n),z]
  for(let j=0;j<n;j++)rod(p(j),p(j+1),w,buoy&&j%(n/4)<2?cream:c,e,w,7)
}
function lifebelt(x,y,z){
  ring(x,y,z,.286,.078,0xff4c24,.48,true)
  ring(x,y,z,.425,.012,cream,.41)
  for(let i=0;i<4;i++){
    const t=TAU*i/4+.2
    rod([x+.34*Math.sin(t),y+.34*Math.cos(t),z],[x+.436*Math.sin(t),y+.436*Math.cos(t),z],.019,cream,.57)
  }
}
function bulb(x,y,z,c){
  cyl(x,y+.158,z,.102,.108,navy,.33,.068,8)
  oval(x,y,z,.157,.168,.155,c,1.22,12,8)
  halo(x,y,z,c,1.18,.456)
}
function rail(){
  box(31.61,.087,-4.01,.26,.176,48.74,metal,.28,5)
  for(let i=-12;i<=12;i++){
    const z=-4.02+i*2.024
    box(31.598,.625,z,.127,1.141,.128,navy,.23)
    box(31.598,.259,z,.207,.339,.19,metal,.27)
    box(31.598,1.174,z,.16,.054,.178,gold,.58)
    if(i%3===0){
      oval(31.598,1.253,z,.085,.118,.084,cream,1.18)
      lamp(31.494,1.207,z,0xffb876,.739,3.814)
      halo(31.536,1.278,z,0xffba78,.839,.451)
    }
    if(i===12)continue
    for(let y of [.472,.74])wire([31.587,y,z],[31.587,y,z+2.024],.098,.017,metal)
    if((i+2)%5===0)at(31.427,0,z,-PI/2,()=>lifebelt(0,.787,0))
  }
  box(31.581,1.084,-4.01,.11,.093,48.74,0x914c32,.43,5)
  box(31.508,1.049,-4.01,.027,.024,48.74,cyan,.82)
  // Join the north rail without obstructing the promenade. A low wall closes the south edge.
  for(let i=0;i<4;i++){
    const x=25.26+i*2.1
    box(x,.641,-28.42,.084,1.062,.086,metal,.21)
    if(i%2)oval(x,1.207,-28.42,.105,.106,.108,cream,1.08)
  }
  box(28.192,.084,-28.42,7.431,.17,.391,metal,.19)
  for(let y of [.379,.746,1.113])box(28.15,y,-28.42,7.342,.057,.061,metal,.28)
  solid(28.214,24.171,7.578,7.689)
  box(28.031,1.017,20.508,7.517,2.071,.336,navy,.27,3)
  box(28.013,2.062,20.486,7.353,.122,.414,metal,.22)
  for(let i=0;i<9;i++)at(25.026+.712*i,1.246,20.311,PI,()=>panel(0,0,0,.551,.815,32+i%4,.77))
  lamp(28.061,1.673,19.878,0x5999ff,1.038,4.19)
}
function promenade(z,s){
  at(26.868,0,z,PI/2,()=>{
    const color=s<0?cyan:pink
    solid(0,.038,14,.312)
    box(0,1.779,0,13.998,3.527,.289,0x304060,.26,5)
    box(0,3.372,.651,14.21,.163,1.93,navy,.33)
    box(0,3.293,1.591,14.21,.139,.135,color,.71)
    for(let j=-6;j<=6;j++){
      const x=j*1.042
      if(j%2===0){
        const id=(j+6)/2+(s<0?0:7)
        oval(x,1.997,.17,.744,.744,.058,0x14253d,.33,36,6)
        bezel(x,1.997,.23,.688,.059,gold,.65)
        bezel(x,1.997,.282,.624,.017,cream,.64)
        bezel(x,1.997,.267,.738,.013,color,.91)
        dial(x,1.997,.237,.658,3.6+id*.02)
        for(let k=0;k<12;k++){
          const a=TAU*k/12
          oval(x+.687*Math.sin(a),1.997+.687*Math.cos(a),.289,.021,.021,.022,cream,.94,6,4)
        }
        lamp(x,1.83,.485,s<0?0x43dfff:0xff6d92,.53,2.49)
        sound('porthole',x,1.91,.351,5.35,id)
      }else{
        box(x,1.164,.248,.271,2.37,.219,navy,.2)
        box(x,1.784,.377,.092,.932,.021,color,.89)
      }
    }
    for(let i=-3;i<=3;i++){
      const x=i*2.021
      box(x,3.196,.832,.082,.201,1.689,metal,.18)
      bulb(x,2.904,1.271,i%2===0?cream:color)
      lamp(x,2.605,.999,i%2===0?0xffae52:color,.887,3.712)
      for(let row=0;row<5;row++){
        const y=4.893+row*2.775
        box(x,y,-.002,1.318,1.677,.159,navy,.31)
        panel(x,y,.081,1.158,1.503,-1,range(.069,.453),row%2?0xffb260:color,1)
        box(x,y,.108,.054,1.523,.054,navy,.34)
      }
    }
    for(let sign of [-1,1]){
      const x=sign*5.269
      solid(x,.547,.576,.578)
      cyl(x,.408,.55,.274,.799,0xa65836,.31,.321,12,5)
      for(let h of [.119,.681,.796])cyl(x,h,.55,.326,.05,metal,.36,.326,12)
      for(let i=0;i<3;i++){
        const a=2.093*i
        oval(x+.151*Math.cos(a),.809,.539+.151*Math.sin(a),.139,.092,.112,i===1?pink:cream,.524)
      }
    }
    seat(0,.563,1.947)
    lamp(0,1.262,1.123,color,.721,3.412)
  })
}
function festoon(za,zb,s){
  const x=30.943,ya=5.713,d=zb-za,slack=.758
  wire([x,ya,za],[x,ya,zb],slack,.022,navy)
  for(let j=1;j<16;j++){
    const f=j/16,z=za+d*f,y=ya-4*f*(1-f)*slack
    if(j%2===0){
      const tint=[0xff3b68,0xffb445,0x55e4eb,cream][j/2%4]
      for(const side of [-1,1])sheet([x,y,z],[x,y+(.25-f*.5)*side,z+side*.476],[x-.106,y-.521,z+side*.144],[x-.183,y-.733,z+.136],tint,.656)
    }else{
      const c=j%4===1?0xffc875:s<0?cyan:pink
      bulb(x,y-.221,z,c)
      if(j%4===1)lamp(x,y-.31,z,c,.476,3.659)
    }
  }
}
function pole(z,s){
  const x=30.943
  solid(x,z,.289,.285)
  cyl(x,2.851,z,.104,5.711,0x475166,.34,.071)
  cyl(x,.263,z,.161,.474,navy,.19,.151)
  for(let y of [.547,1.412,5.622])cyl(x,y,z,.114,.074,gold,.61)
  oval(x,5.845,z,.152,.192,.15,cream,1.18)
  const c=s<0?cyan:pink
  box(x,3.117,z,.15,1.23,.174,c,.98)
  halo(x,5.823,z,cream,1.64,.49)
  halo(x,3.104,z,c,1.62,.224)
  lamp(x,2.739,z,c,1.15,4.247)
}
export function boardwalk(scene,mat){
  rail()
  for(let s of [-1,1]){
    withSeed(83127+s,()=>promenade(-4+s*10.5,s))
    const a=-4+s*4.735,b=-4+s*23.11
    pole(a,s);pole(b,s)
    festoon(a,b,s)
    sound('surf',31.544,1.281,s*13.4-4,13.912)
    flush(scene,mat)
  }
  sound('wheel',34.2,3.8,-4,15.979)
}
