import {Group} from 'three'
import {PI,TAU,at,box,cyl,oval,rod,wire,panel,solid,lamp,halo,random,setSeed,range,pick,flush} from './mesh.js'
import {seat} from './fixtures.js'
import {tower} from './skyline.js'
import {TRACK_Z,PIER_Z,carSpacing} from './rail.js'
const navy=0x132038,steel=0x496077,gray=0x788ba1,warm=0xffb269,gold=0xffda9e,cyan=0x60faff,pink=0xff3671
function passenger(px,head,side){
  const coat=head>1.63?0x2d2844:0x433448,hair=0x170f22,z=1.485
  const neckY=head-.132
  cyl(px,(1.132+neckY)/2-.036,z,.166,neckY-1.132,coat,.27,.143,10)
  cyl(px,neckY-.039,z,.156,.078,coat,.22,.073,10)
  cyl(px,neckY,z,.056,.123,0x452738,.24,.052,8)
  const x=px+.024*side
  cyl(x,head-.049,z,.064,.099,0x392038,.16,.095,10)
  cyl(x,head+.025,z,.098,.076,hair,.24,.095,10)
  cyl(x,head+.085,z,.094,.052,hair,.22,.041,10)
  cyl(x+.082*side,head-.018,z,.026,.035,0x312738,.24,.014,5)
  if(head<1.64){
    cyl(x-side*.075,head+.016,z,.056,.17,hair,.21,.051,7)
    rod([px-.124*side,neckY-.033,z],[px-.167*side,neckY-.289,z],.051,coat,.25,.045)
  }else{
    rod([px-.087*side,neckY-.038,z],[px-.219*side,head+.038,z],.043,coat,.22,.034)
    rod([px-.219*side,head+.038,z],[px-.149*side,1.91,z],.034,coat,.22,.022)
  }
}
function carriage(id){
  // Through-running five-car electric train. Lit windows alternate with recessed pairs of doors.
  const end=Math.abs(id)==2,sign=Math.sign(id)
  box(0,.6,0,13.54,1.19,2.76,0xb5cede,.37)
  box(0,1.643,0,13.52,1.38,2.718,0x203043,.3)
  box(0,2.475,0,13.54,.38,2.76,0xa5c1d3,.42)
  box(0,2.738,0,13.22,.17,2.55,0x59748e,.21)
  box(0,-.205,0,12.77,.36,2.02,navy,.13)
  for(const s of [-1,1]){
    box(s*4.57,-.402,0,2.212,.38,2.29,0x23314b,.11)
    box(s*3.21,2.93,0,2.337,.268,1.88,steel,.26)
    box(s*3.21,3.08,0,2.051,.051,1.527,navy,.21)
    for(const dx of [-.81,.81]){
      const x=s*4.57+dx
      rod([x,-.401,-1.176],[x,-.401,1.176],.34,navy,.14,.34,10)
      rod([x,-.401,1.176],[x,-.401,1.191],.34,steel,.19,.067,10)
    }
  }
  const front=1.396
  box(0,.792,front,13.56,.276,.054,0xe6344e,.76)
  box(0,.521,front,13.56,.056,.057,0xffb449,.92)
  box(0,2.421,front,13.46,.083,.051,0x96e5ff,.85)
  for(let i=-1;i<=1;i++){
    const x=i*4.19
    box(x,1.248,front+.014,1.482,2.41,.064,0x778ca5,.52)
    for(let s of [-1,1]){
      box(x+s*.36,1.615,front+.046,.578,.995,.048,navy)
      box(x+s*.36,1.615,front+.076,.493,.913,.024,gold,.97)
      box(x+s*.36,.792,front+.078,.689,.274,.028,0xe6344e,.72)
    }
    box(x,1.232,front+.053,.032,2.344,.041,navy)
    box(x,2.344,front+.066,.41,.05,.042,cyan,1)
  }
  for(const s of [-1,1]){
    for(let j=0;j<3;j++){
      const w=j==2?1.351:1.135,x=s*[1.483,2.694,5.781][j]
      box(x,1.646,front-.01,w+ .094,1.215,.059,navy,.1)
      const light=pick([0xffeab7,0xffd79a,0xc4f7ff,0xffdca8])
      box(x,1.667,front+.034,w,1.048,.027,light,1.03,7)
      box(x,1.989,front+.055,w,.028,.034,steel,.25)
      box(x,2.143,front+.059,w-.13,.06,.024,0xfffee5,1.3)
      // Seated silhouettes, a grab bar and straps break up the continuous ribbon of windows.
      if(random()<.73){
        const px=x+range(-.29,.29),head=range(1.49,1.76)
        passenger(px,head,s)
      }
      box(x+.294,1.653,front+.079,.021,1.046,.029,0x766a68,.44)
      box(x-.223,2.019,front+.077,.016,.235,.029,steel,.41)
      box(x-.223,1.897,front+.08,.096,.025,.029,steel,.42)
    }
  }
  if(end){
    const glow=sign>0?0xfff7c7:0xff3827
    at(sign*6.802,0,0,sign*PI/2,()=>{
      box(0,1.434,0,2.677,2.327,.184,navy,.25)
      box(0,1.825,.102,2.251,.862,.06,0x4981a1,.68)
      box(0,2.379,.109,.927,.219,.057,0xf29947,.89)
      box(0,.829,.124,2.616,.342,.08,0xea3346,.85)
      for(let s of [-1,1]){
        box(s*.91,.788,.174,.421,.16,.096,glow,1.4)
        box(s*.92,1.81,.17,.049,.96,.034,navy,.15)
      }
    })
    box(sign*6.53,.876,front+.048,.197,.091,.026,glow,1.35)
  }
  if(id==0||id==-1){
    for(let side of [-.58,.58]){
      rod([.86,2.784,side],[-.192,3.353,side],.038,navy,.21)
      rod([-.192,3.353,side],[.565,3.961,side],.032,navy,.21)
    }
    box(.565,3.967,0,.166,.053,2.46,steel,.32)
  }
}
function viaduct(){
  at(0,0,TRACK_Z,0,()=>{
    box(0,3.183,0,147,.573,4.8,0x556b89,.28)
    box(0,2.818,0,147,.436,3.822,0x263f56,.26)
    for(let s of [-1,1]){
      box(0,3.581,s*.84,147,.246,.151,gray,.21)
      box(0,3.445,s*2.396,147,.148,.127,0x83d9e7,.53)
      box(0,2.951,s*2.116,147,.067,.057,0x2bf1ed,.91)
    }
    for(let i=-5;i<=5;i++){
      const x=i*13.32+6.66
      box(x,1.484,0,1.265,3.032,3.182,steel,.19,3)
      box(x,.327,0,1.636,.751,3.513,0x384861,.22)
      box(x,2.397,0,1.964,.473,3.799,steel,.26)
      box(x,2.153,1.618,.421,.133,.103,gold,1.1)
      halo(x,2.184,1.79,warm,1.9,.48)
      for(let s of [-1,1])rod([x+s*.52,1.65,1.417],[x+s*2.01,2.825,1.45],.215,steel,.18,.281)
      // Overhead power stays and contact wires.
      box(x,6.424,-1.901,.194,6.24,.184,steel,.23)
      box(x,9.139,-.744,.094,.134,3.011,steel,.29)
      rod([x,8.19,-1.894],[x,9.115,.489],.041,steel,.29)
      box(x,8.673,0,.049,.989,.043,navy,.18)
      wire([x,9.139,0],[x+13.32,9.139,0],.695,.02,navy)
      for(let j=0;j<6;j++){
        const u=x+j*2.22
        box(u,3.884,2.09,.037,.894,.055,0x658a9f,.35)
        box(u,3.22,2.436,.092,.48,.061,steel,.43)
      }
      if(i%2===0)box(x,9.566,-1.9,.142,.144,.142,pink,1)
    }
    box(0,8.263,0,147,.046,.046,navy,.13)
    box(0,4.297,2.1,147,.048,.058,0x89a7bd,.4)
    box(0,3.867,2.1,147,.024,.044,steel,.34)
  })
}


function beacon(x,z){
  at(x,0,z,0,()=>{
    const atHeight=h=>.41+(1-h/26)**2*3.49
    for(let k=0;k<13;k++){
      let y=k*2,w=atHeight(y),w2=atHeight(y+2),col=k==9||k==8?0xffded1:0xff532d
      for(let s of [-1,1]){
        box(0,y,s*w,w*2,.119,.121,col,.96,7)
        box(s*w,y,0,.122,.119,w*2,col,.86,7)
        for(let d of [-1,1]){
          rod([s*w,y,d*w],[s*w2,y+2,d*w2],.103,col,1,.093,5,7)
          rod([s*w,y,d*w],[-s*w2,y+2,d*w2],.053,col,.94,.057,4,7)
        }
      }
    }
    for(let y of [10.45,19.54]){
      const s=y>15?2.16:4.85
      box(0,y,0,s,.758,s,navy,.26,7)
      box(0,y+.421,0,s+.046,.154,s+.046,warm,1.18,7)
      box(0,y-.431,0,s+.064,.105,s+.064,0xff3431,1.05,7)
      for(let i=-3;i<=3;i++)box(i*s/7.45,y,s*.51,s/9,.43,.029,gold,1.22,7)
    }
    for(let i=0;i<6;i++)cyl(0,26+i*.638,0,.192,.66,i%2?0xff2319:0xffe1ce,1,.161,6,7)
    box(0,29.84,0,.296,.31,.296,0xff2f13,1.6,8)
    for(let k=0;k<4;k++){
      const h=[2.5,8.2,14.5,19.63][k],w=atHeight(h)
      for(let s of [-1,1])box(s*w,h,w,.161,.16,.16,0xff391e,1.49,8)
    }
    halo(0,29.84,0,0xff4422,3,.71)
  })
}
function shoreline(){
  for(let row=0;row<2;row++)for(let i=-11;i<=11;i++){
    let x=i*6.176+(row?2.45:0),z=-50-row*12-range(.4,5.02)
    if(Math.abs(x-.42)<5.69)continue
    const w=range(4.1,7.3),h=row?range(13.66,38):range(5.5,16.1)
    random()
    const edge=pick([cyan,0xbd73ff,pink,gold])
    tower(x,0,z,w,h,6.3,edge,i+row*13)
    if(i%3===0){
      box(x,h,z,w+.13,.158,6.34,edge,.92,7)
      box(x+w*.41,h*.59,z+3.189,.147,h*.79,.087,edge,1,7)
    }
    // Consume the former pane samples to preserve the shoreline layout and the train.
    for(let y=h-1.28;y>.22;y-=1.436)for(let j=0;j<5;j++)if(random()>=.51){random();random()}
    if(!row){
      const lampColor=pick([0xffb157,0x23efff,0xf54b99])
      box(x,1.434,z+3.26,3.9,.077,.118,lampColor,.97,7)
      for(let a=-2;a<=2;a++)box(x+a*.69,.743,z+3.21,.513,.904,.129,warm,.78,7)
    }
  }
  beacon(.42,-52.32)
  // Low riverside station in front of the tower, set beyond the opposite embankment.
  box(.42,1.671,-48.94,9.782,3.177,3.3,navy,.32,7)
  box(.42,3.15,-48.1,10.155,.32,3.31,steel,.28,7)
  box(.42,3.018,-46.416,10.033,.078,.084,cyan,.88,7)
  panel(.42,2.391,-47.163,4.551,.86,38,1.03)
  for(let i=-5;i<=5;i++){
    box(.42+i*.789,1.129,-47.219,.659,1.4,.124,lightWindow(i),.83,7)
    box(.42+i*.789,1.567,-47.143,.675,.055,.081,navy,.3)
  }
  box(0,.25,-45.77,150,.51,2.32,0x385064,.37)
  function lightWindow(i){return i%3?0xffba71:0xffdc9f}
}
function waterside(){
  const z=PIER_Z
  box(0,.084,z,50,.173,.392,0x8a8c96,.09,3)
  for(let i=0;i<3;i++)box(0,.379+i*.369,z,49.14,.052,.049,i==2?0x868fa5:navy,.22)
  for(let i=-12;i<=12;i++){
    const x=i*2
    const post=i%3===0
    box(x,.641,z,.078,1.057,.078,steel,.25)
    box(x,.244,z,.196,.236,.192,navy,.19)
    if(post){
      box(x,1.171,z,.145,.172,.156,navy,.22)
      box(x,1.246,z,.16,.095,.154,gold,.99)
      halo(x,1.32,z+.027,warm,1.2,.46)
    }
    if(i!=12)for(let j=1;j<5;j++)box(x+j*.4,.686,z,.026,.81,.024,navy,.22)
  }
  for(let x of [-21.5,-13.5,-5.5,5.5,13.5,21.5]){
    at(x,0,-28.36,0,()=>{
      solid(0,0,.35,.35)
      cyl(0,.298,0,.172,.596,steel,.12,.138)
      cyl(0,2.055,0,.081,3.347,navy,.24,.063)
      for(let y of [.17,.581,2.844,3.032,3.723])cyl(0,y,0,.116,.108,0xb9824c,.28)
      rod([0,3.383,0],[0,3.848,.466],.049,steel,.21)
      rod([0,3.861,0],[0,3.861,.906],.055,steel,.2)
      cyl(0,3.728,.867,.044,.282,navy,.26)
      cyl(0,3.591,.867,.271,.176,steel,.28,.076)
      cyl(0,3.352,.867,.106,.32,0xffdb93,1.26,.191)
      cyl(0,3.185,.867,.141,.064,navy,.25)
      for(let j=0;j<4;j++){
        const a=Math.sin(j*PI/2),b=Math.cos(j*PI/2)
        rod([a*.11,3.176,.867+b*.11],[a*.194,3.537,.867+b*.194],.014,navy,.28)
      }
      halo(0,3.389,1.05,0xff9244,3.66,.56)
      lamp(0,3.178,.897,0xffac59,1.49,6.3)
      lamp(0,.258,0,0x7ecaea,.58,2.9)
    })
  }
  for(let x of [-17.1,-8.16,8.16,17.1]){
    at(x,0,-23.57,PI,()=>{
      seat(0,0,1.97)
      lamp(0,1.43,.47,0x758cf1,.41,4.5)
    })
  }
}
// Covered terminals hide the two turnaround points beyond the walkable banks.
function terminal(side){
  at(side*48.1,0,-35.5,0,()=>{
    box(0,2.759,0,13.452,.19,3.694,steel,.49)
    box(0,1.326,-1.395,13.42,2.686,.171,navy,.22)
    box(0,1.326,1.51,13.421,2.686,.185,navy,.43,5)
    box(side*6.645,1.326,0,.15,2.686,2.973,navy,.16)
    box(0,2.639,1.786,13.45,.058,.044,cyan,.94)
    box(0,.413,1.781,13.43,.243,.412,steel,.36)
    for(let s of [-1,1]){
      box(-side*6.671,1.341,1.541*s,.248,2.657,.32,steel,.59)
      box(-side*6.823,2.322,1.544*s,.109,.228,.23,s<0?0x61ffff:pink,1.21)
    }
    for(let i=-5;i<=5;i++){
      box(i*1.146,1.403,1.639,.875,1.27,.042,i%3?warm:cyan,i%4?.83:.43,7)
      box(i*1.146,1.618,1.684,.903,.056,.041,navy,.45)
      box(i*1.146,1.401,1.684,.04,1.31,.041,navy,.52)
      box(i*1.146,.491,1.989,.16,1.183,.184,navy,.38)
    }
    panel(-side*3.078,2.125,1.831,3.63,.831,37,1.13)
  })
}
// One batch of floating paper lamps. All vertices on each float share the drift phase.
function lanterns(){
  for(let i=-24;i<=24;i++){
    const x=i*3.55+Math.sin(i*1.59)*.91,k=4.21+x*.002
    at(x,0,-33.58+1.585*Math.cos(i*2.6+.157),i*1.927,()=>{
      const ink=i%3?0xff8732:0xff3562
      const plank=(x,y,z,w,h,d,c,e)=>box(x,y,z,w,h,d,c,e,k)
      plank(0,.004,0,.653,.15,.655,0x91362a,.493)
      plank(0,.313,0,.413,.496,.413,ink,1.19)
      for(let s of [-1,1]){
        plank(0,.315+.251*s,0,.46,.039,.46,0xb83927,.716)
        for(let j of [-1,1])plank(.21*s,.31,j*.21,.022,.487,.022,0xb4442b,.711)
        for(let j=0;j<5;j++){
          const a=j*1.257
          oval(.067*Math.sin(a),.318+.067*Math.cos(a),s*.209,.048,.048,.009,0xfff1ac,1.157,6,4,k)
        }
      }
      plank(0,.588,0,.385,.017,.385,gold,1.23)
    })
  }
}
export function buildCanal(scene,mat){
  setSeed(40236)
  shoreline()
  flush(scene,mat)
  viaduct()
  waterside()
  terminal(-1);terminal(1)
  lanterns()
  flush(scene,mat)
  const train=new Group()
  for(let id=-2;id<=2;id++){
    at(id*carSpacing,0,0,0,()=>carriage(id))
    flush(train,mat)
  }
  return train
}

