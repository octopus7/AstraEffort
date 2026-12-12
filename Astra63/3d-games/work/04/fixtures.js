import { PI,TAU,at,box,panel,rod,cyl,wire,solid,halo,lamp,vent,xyz,oval } from './mesh.js'
import {benchPose} from './rest.js'
const iron=0x242333,rubber=0x15101d,silver=0xbcd0da,wood=0xa16e45,cream=0xffe6b9

function ring(x,y,z,r,t,color,emit,n,begin=0,end=TAU){
  const point=a=>[x+r*Math.cos(a),y+r*Math.sin(a),z]
  for(let i=0;i<n;i++)rod(point(begin+(end-begin)*i/n),point(begin+(end-begin)*(i+1)/n),t,color,emit,t,5)
}
// A step-through city bicycle. Fine chrome is slightly emissive to hold up in shadow.
export function bicycle(x,z,angle,coat=0xbaf7ed){
  at(x,0,z,angle,()=>{
    for(let i of [-1,0,1])solid(.59*i,0,.59,i==1?.51:.27)
    for(let s of [-1,1]){
      const u=.538*s
      ring(u,.34,0,.318,.026,rubber,.02,26)
      ring(u,.34,.002,.295,.009,silver,.19,24)
      ring(u,.34,.004,.359,.018,coat,.17,15,.23,s<0?PI+.25:2.84)
      rod([u,.34,-.065],[u,.34,.065],.034,silver,.1)
      for(let j=0;j<12;j++){
        const a=TAU*j/12
        rod([u,.34,j%2?.038:-.038],[u+Math.cos(a)*.294,.34+Math.sin(a)*.294,0],.004,silver,.14,.004,3)
      }
      for(let d of [-1,1]){
        const hub=[u,.34,d*.044]
        rod(hub,[s<0?-.24:.39,.782,0],.019,coat,.22)
        if(s<0)rod(hub,[-.075,.3,.021*d],.014,coat,.25)
        rod(hub,[u+s*.14,.668,0],.007,silver,.12)
      }
    }
    rod([-.1,.3,0],[-.26,.885,0],.024,coat,.25)
    rod([-.26,.885,0],[-.28,.962,0],.018,silver,.23)
    rod([-.114,.32,0],[.392,.762,0],.031,coat,.25)
    rod([-.187,.558,0],[.384,.807,0],.015,coat,.24)
    rod([.414,.709,0],[.344,1.033,0],.022,silver,.21)
    rod([.345,1.028,-.216],[.345,1.028,.216],.015,silver,.23)
    for(let d of [-1,1]){
      rod([.345,1.028,d*.193],[.197,1.065,d*.264],.024,0x884431,.23)
      wire([.27,1.03,d*.19],[.516,.545,d*.031],.15,.006,rubber)
      box(-.285,.954,d*.03,.209,.048,.108,0x7a3f28,.19)
      // Front basket and rear carrier.
      box(.585,1.075,.157*d,.33,.024,.021,silver,.14)
      box(.585,.856,.122*d,.267,.016,.014,iron)
      for(let j=-2;j<=2;j++)rod([.585+j*.06,.855,.122*d],[.585+j*.077,1.075,.157*d],.006,silver,.11)
      box(-.585,.737,.07*d,.454,.018,.02,silver,.23)
      rod([-.72,.731,.069*d],[-.538,.34,.048*d],.009,silver,.18)
      box(.585+.153*d,1.075,0,.02,.024,.329,silver,.16)
      for(let j=-2;j<=2;j++)rod([.585+.13*d,.855,j*.06],[.585+.154*d,1.075,j*.077],.006,silver,.11)
    }
    box(.585,.858,0,.262,.032,.249,iron)
    box(-.817,.692,0,.043,.061,.076,0xff2726,.7)
    ring(-.091,.32,.073,.106,.012,silver,.21,13)
    rod([-.536,.36,.059],[-.084,.42,.059],.015,coat,.21)
    rod([-.536,.303,.059],[-.084,.22,.059],.008,iron,.21)
    rod([-.091,.32,.084],[-.033,.183,.084],.013,silver,.17)
    box(-.036,.179,.126,.054,.026,.118,iron)
    rod([-.24,.331,.04],[-.281,.009,.192],.012,silver,.1)
    cyl(.451,.802,.04,.064,.083,iron)
    box(.513,.81,.04,.025,.056,.067,0xffe4ac,1.1)
  })
}
export function seat(x,z,width=1.58){
  benchPose(xyz(x,0,z),xyz(x,0,z+1),width)
  solid(x,z,width,.46)
  for(let i=0;i<4;i++)box(x,.466,z-.175+i*.115,width,.062,.1,wood,.07,5)
  for(let i=0;i<3;i++)box(x,.681+i*.106,z-.205,width,.086,.054,wood,.05,5)
  for(let d of [-1,1]){
    const u=x+d*(width*.5-.155)
    box(u,.247,z+.148,.072,.494,.074,iron)
    box(u,.465,z-.156,.072,.93,.074,iron)
    box(u,.394,z,.09,.076,.43,iron)
  }
}
export function records(x,z){
  at(x,0,z,-.22,()=>{
    solid(0,0,1.03,.59)
    for(let i of [-1,1])for(let j of [-1,1])box(i*.423,.36,j*.188,.056,.72,.052,iron)
    box(0,.69,0,1.06,.106,.534,wood,0,5)
    for(let i=-1;i<=1;i++){
      const u=.469*i
      box(u,.826,0,.046,.213,.54,wood)
    }
    for(let i of [-1,1])for(let j=0;j<5;j++){
      const tint=[0x8b527b,0xaed0da,0xdb4a7e,0x142441,0xf5a547][j]
      box(i*.242,.922+j*.031,.196-.067*j,.388,.379,.027,tint,.18)
      if(!j)panel(i*.242,.925,.216,.375,.375,i>0?21:31,.69)
    }
    box(0,.76,.276,.973,.12,.029,wood)
    panel(0,.526,.247,.688,.214,29,.85)
    lamp(0,.97,.4,0xff46b4,.6,2.3)
  })
}
function stool(x){
  const y=.69,z=.939
  solid(x,z,.446,.424)
  cyl(x,y,z,.181,.094,0xcf3c28,.14,.181,12)
  cyl(x,y+.051,z,.181,.018,0xfd713d,.2,.001,12)
  cyl(x,y-.068,z,.168,.063,iron,.13)
  for(let i of [-1,1]){
    for(let j of [-1,1])rod([x+.141*i,.006,z+.141*j],[x+.095*i,.639,z+.095*j],.019,0xc3a780,.12)
    box(x,.233,z+i*.128,.264,.029,.022,wood,.1)
    box(x+i*.128,.233,z,.022,.029,.264,wood,.1)
  }
}
// A midnight set on a lacquer tray. All pieces share the storefront mesh.
export function supper(x,i,serve=false){
  const glaze=[0x711626,0x11254c,0x15404a][i],s=i===1?-1:1
  at(x,serve?1.218:1.114,serve?.154:.455,0,()=>{
    box(0,-.01,0,.496,.02,.324,0x511117,.11)
    for(const z of [-.156,.156])box(0,.003,z,.495,.011,.012,0xb42e17,.11)
    for(const t of [-1,1])box(t*.241,.003,0,.012,.011,.321,0xb42e17,.11)
    cyl(0,.01,0,.071,.023,glaze,.16,.071,20)
    cyl(0,.075,0,.068,.116,glaze,.12,.142,24)
    for(let j of [0,1])cyl(0,.114+j*.017,0,.131+j*.011,.005,cream,.18,.134+j*.011,24)
    for(let j=0;j<14;j++){
      const a=TAU*j/14
      oval(.121*Math.sin(a),.097,.121*Math.cos(a),.006,.008,.006,0xf4b869,.22,5,3)
    }
    oval(0,.127,0,.138,.009,.138,i===1?0xc94e13:0xb96221,.19,20)
    // Three arcs of golden noodles, scallions, nori, marbled slices and a soft egg.
    for(let j=0;j<3;j++){
      let prev
      for(let k=0;k<=14;k++){
        const a=TAU*k/14+j*.37,r=.049+.016*j+.008*Math.sin(5*a+j)
        const p=[-.018*s+r*Math.cos(a),.138+.003*Math.cos(3*a),r*Math.sin(a)]
        if(k)rod(prev,p,.004,0xe6a641,.23,.004,4)
        prev=p
      }
    }
    for(const t of [-1,1])at((.028+t*.03)*s,.176,-.085,s*t*.41,()=>box(0,0,0,.066,.108,.009,0x102e23,.09))
    for(let j=0;j<=i;j++){
      const u=(j*.035-.084)*s,v=.031-j*.045
      oval(u,.142+j*.004,v,.045,.016,.04,0xae4223,.12)
      oval(u,.152+j*.004,v,.038,.01,.035,0xe48861,.17)
    }
    oval(.063*s,.148,.04,.041,.026,.056,0xfff3ca,.21,14)
    oval(.063*s,.167,.05,.025,.011,.027,0xff8507,.39)
    for(let j=0;j<15;j++)box(.029*Math.sin(5*j),.146+.006*(j%3),.069+.021*Math.cos(7*j),.014,.012,.01,j%3?0x4c9824:0x99c545,.23)
    if(serve){vent(0,.135,-.046,.708);return}
    // Rest the chopsticks on a ceramic bridge beside the bowl.
    box(.19,.017,.048,.049,.03,.021,cream,.13)
    for(let t of [-1,1])rod([.19+.009*t,.011,-.121],[.19+.011*t,.047,.149],.004,0x9f4b22,.09,.007)
    vent(0,.137,0,.482+i*.023)
  })
}
export function counter(){
  solid(.622,.456,3.67,.38)
  box(.62,1.033,.382,3.706,.127,.519,wood,.16,5)
  box(.62,.979,.646,3.72,.047,.037,0xde712e,.22)
  box(.62,.95,.587,3.42,.031,.046,0xff8f29,1)
  lamp(.405,.884,.621,0xff6d28,.77,2.67)
  for(const [i,x] of [-.674,.31,1.24].entries()){
    stool(x)
    supper(x,i)
  }
  for(let i=0;i<2;i++){
    let x=-.238+i*.976
    cyl(x,1.181,.315,.051,.156,0x2c1714,.19,.057,7)
    for(let j=0;j<5;j++)rod([x,1.195,.32],[x+.035*Math.cos(3*j),1.381+j*.007,.324+.025*Math.sin(j)],.006,cream,.26)
    cyl(x+.106,1.177,.315,.039,.143,0x562328,.14)
    cyl(x+.106,1.263,.315,.041,.031,0xf44223,.23,.022,8)
  }
  cyl(1.838,1.269,.398,.212,.32,0x8c7580,.14,.207,15)
  cyl(1.838,1.417,.398,.223,.046,0xffdab6,.21,.221,15)
  for(let i of [-1,1])box(1.838+i*.243,1.344,.404,.085,.045,.047,iron)
  vent(1.838,1.428,.397)
}

