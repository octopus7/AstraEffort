import { display } from './shops.js'
import {awning} from './awning.js'
import {machine} from './soda.js'
import {garden} from './garden.js'
import { setSeed } from './mesh.js'
import {buildCanal} from './canal.js'
import { bicycle, seat, counter, records } from './fixtures.js'
import { PI,TAU,random,pick,range,at,box,panel,rod,cyl,wire,underside,solid,halo,lamp,vent,sound,flush } from './mesh.js'
const metal=0x37344b,deep=0x181624,timber=0x754038,rose=0xff2566,teal=0x27e6ff,orange=0xff8343,white=0xffe8bf
const palettes=[
  [0xff4a34,0xffa156,0x822339,15,1,4],
  [0x18e5f8,0x77dcff,0x12374d,13,0,3],
  [0xff2c93,0xd882ff,0x432452,17,21,7],
  [0xff7c30,0xffc274,0x75332c,14,8,6],
  [0x2cfbca,0xa7e8c5,0x17443f,18,22,62],
  [0x506dff,0xc165ed,0x292556,58,23,61],
  [0xfe2162,0xefa479,0x952142,12,9,2],
  [0xff8942,0xffba58,0x663741,19,11,47]
]
function lantern(x,y,z,size=.17,col=0xff431e){
  const h=size*2.9
  cyl(x,y,z,size,h*.52,col,.92,size,12,2)
  for(let s of [-1,1]){
    rod([x,y+s*h*.26,z],[x,y+s*h*.41,z],size,col,.91,size*.84,12,2)
    rod([x,y+s*h*.41,z],[x,y+s*h*.48,z],size*.84,col,.76,size*.6,12,2)
    cyl(x,y+s*h*.48,z,size*.64,h*.094,deep,.02)
  }
  underside(x,y-h*.527,z,size*.64,deep)
  cyl(x,y+h*.7,z,.009,h*.48,deep,0,.009,4)
  halo(x,y,z+size,col,size*6,.43)
}
function hanging(x,z,y,w,h,id,color){
  // Thin illuminated perimeter on both faces of the blade sign.
  box(x,y,z,.145,h+.094,w+.094,deep)
  box(x,y,z,.16,h+.036,w+.036,color,.41)
  for(let s of [-1,1]){
    at(x+s*.084,y,z,s*PI/2,()=>panel(0,0,0,w,h,id,1.12))
    box(x,y+s*h*.36,z*.46,.09,.105,z,metal)
    halo(x+s*.18,y,z,color,w*2,.16)
  }
  lamp(x,y,z,color,1.05,4.9)
}
function shop(t,hero,detail,chef){
  const [neon,lit,paint,logo,sign,vertical]=palettes[t]
  const win=pick([0x271d30,0x35233c,0x151b33])
  // Recessed interiors with tiled back walls, shelves and glass mullions.
  const dressed=chef||detail&&(hero===1||[1,2,4,5].includes(t))
  box(0,1.75,dressed?-1.055:-.86,6.97,3.51,dressed?.21:.6,paint,0,3)
  box(0,1.53,dressed?-.914:-.54,5.94,2.32,.06,lit,dressed?.3:.44,1)
  if(dressed)display(t,hero,chef)
  box(0,.22,-.1,6.92,.42,.55,timber,0,5)
  if(!dressed)box(0,1.55,-.012,6.9,.13,.13,deep)
  for(let i=-5;i<=5;i++){
    let x=i*.61
    if(dressed&&i>=-2)continue
    box(x,1.62,-.045,i%3==0?.113:.047,2.63,.095,deep)
    if(i%3==0)box(x,2.57,-.34,1.08,.046,.127,lit,1)
  }
  box(-1.84,1.4,.016,1.14,2.35,.07,win,.08)
  panel(-1.84,1.7,.056,.92,1.49,45,.18)
  panel(-1.84,1.64,.063,.59,.245,[24,25,29,26,28,27,24,26][t],1.05)
  box(-1.46,1.09,.09,.05,.33,.07,0x9b7549)
  box(-1.84,.08,.145,1.4,.16,.54,0x564859)
  for(let s of [-1,1])box(s*3.28,1.64,.01,.46,3.4,.56,metal,0,3)
  box(0,2.98,.065,6.96,.96,.6,deep)
  box(0,2.65,.27,6.86,.19,.92,paint,0,5)
  box(0,2.54,.66,6.83,.105,.093,paint,.27)
  box(0,2.525,.29,6.55,.035,.053,lit,1.3)
  panel(-.34,3.07,.374,4.51,.694,logo,.97)
  box(0,3.515,.06,6.96,.156,.89,metal)
  lamp(.1,2.14,.49,lit,1.07,4.8)
  lamp(-1.15,3.2,.76,neon,1,4.7)
  halo(.18,2.43,.5,lit,3.9,.13)
  if(t==0||t==3||t>=6){
    for(let i=0;i<8;i++){
      let x=-1.17+i*.506
      const rise=chef&&i>1&&i<6?.192:0
      box(x,2.16+rise,.2,.48,.668-rise*2,.03,i<3?0x263250:paint,.11,5)
      if(i==1||i==4||i==6)panel(x,2.17+rise,.222,rise?.22:.336,rise?.22:.336,40+(i+t)%4,.46)
    }
    for(let i=0;i<5;i++)lantern(chef?[-2.68,-1.59,-.486,1.61,2.735][i]:-2.68+i*1.26,2.136,.705,.156,i%2?0xff9842:0xff3217)
    for(let i=0;i<29;i++)box(-1.09+i*.143,.62,.064,.072,1.04,.122,timber,0,5)
    box(.84,1.147,.14,4.19,.102,.38,0xa36745)
    panel(2.99,1.51,.31,.56,.9,30,.8)
    if(chef){
      box(.84,.756,-.028,4.19,.812,.053,0x351c29,.27,5)
      box(.84,1.086,.094,4.154,.024,.115,0xf58438,.66)
      solid(.84,.165,4.19,.33)
      sound('noodles',1.052,1.42,.338,7.8)
    }else if(detail)sound('kitchen',.8,1.5,.32)
  }else{
    for(let j=0;j<2;j++){
      if(!dressed)box(.96,.73+j*.65,-.267,3.91,.08,.39,metal)
      for(let i=0;i<12;i++){
        // Preserve the established block's random sequence, including the neighbouring props.
        const h=range(.18,.41),color=pick([paint,win,lit,deep])
        if(!dressed)box(-.75+i*.31,.91+j*.65,-.31,.16,h,.13,color,.11)
      }
    }
    box(.74,.39,.075,4.22,.65,.212,paint,0,3)
    if(t!==2&&t!==4||!dressed)for(let i=0;i<4;i++)panel(-.18+.58*i,.48,.186,.44,.53,32+(i+t)%4,.31)
    box(.06,2.35,.058,5.87,.048,.045,neon,1.35)
    if(detail){
      if(t==2)sound('music',0,1,.62,12)
      if(t==1)sound('cafe',-1.34,1.65,.5,8.5)
      if(t==4)sound('chimes',.95,2.28,.59,9.6)
      if(hero===2)sound('chimes',-1.031,2.28,.578,5.43)
    }
  }
  if(hero)awning(hero===2)
  if(hero===1){
    hanging(.55,1.13,4.013,1.235,2.72,2,rose)
    hanging(-1.9,1.605,3.645,1.35,1.35,1,orange)
    counter()
  }else if(hero===2){
    hanging(-1,1.32,4.165,1.77,1.77,0,teal)
    hanging(2.64,1.1,5.75,1.17,3.3,3,teal)
  }else{
    hanging(2.67,1.083,range(3.94,5.75),1.03,range(2.38,3.86),vertical,neon)
    if(t%2==0||detail)hanging(-2.44,1.14,3.43,1.22,1.26,sign,neon)
  }
  if(detail)prop(t,hero,neon)
}
function prop(t,hero,neon){
  if(hero==1||t==5)machine(2.685,hero?0xdb233b:0xabe0ee)
  else if(t==1){
    seat(1.678,.724)
    planter(2.842,.588,.87)
    solid(2.842,.588,.44,.44)
    if(hero==2){
      bicycle(-2.164,1.218,-.5,0xffb345)
      lamp(-2.31,.92,.527,0x3ad2ff,.81,2.71)
    }
  }else if(t==2){
    records(1.76,.782)
    planter(2.84,.55,.84)
    solid(2.84,.55,.39,.39)
  }else{
    for(let i=0;i<3;i++)planter(2.6-i*.59,.57,range(.44,.95),t===4)
    solid(2,.54,1.68,.61)
  }
  if(hero==2||t==4||t==3){
    for(let j=0;j<3;j++)planter(-2.92+j*.4,.476,range(.4,.89))
    solid(-2.53,.49,1.22,.47)
  }
  at(hero==1?-1.208:hero==2?.55:t==5?-2.327:-.96,0,.876,hero==2?-.62:.48,()=>{
    solid(0,0,.62,.49)
    box(0,.638,0,.606,1.006,.231,deep)
    for(let s of [-1,1]){
      box(.328*s,.589,0,.046,1.156,.26,metal)
      box(0,.63,.127*s,.626,.93,.023,neon,.29)
      at(0,0,s*.14,s>0?0:PI,()=>panel(0,.65,0,.51,.85,[30,48,51,30,50,49,30,30][t],t==1?1.04:.76))
    }
    lamp(0,.51,.02,neon,.51,2.3)
  })
}
function planter(x,z,h,custom=false){
  // Preserve the street's seeded layout when the florist supplies its own greenery.
  if(custom){for(let i=0;i<20;i++)random();return}
  cyl(x,.165,z,.151,.33,0x9e5041,0,.221,8)
  cyl(x,.31,z,.238,.064,0x8c4937)
  for(let i=0;i<10;i++){
    let a=i*2.4,len=range(.48,1)*h,dx=.28*Math.sin(a),dz=.26*Math.cos(a),col=pick([0x318252,0x227064,0x65ae5c])
    rod([x,.27,z],[x+dx,.27+len,z+dz],.06,col,.05,.012,4)
  }
}
function upper(floors,detail,hero){
  const wall=pick([0x777081,0x5e5b6f,0x483954,0x514961,0x623b4a]),h=floors*2.93
  box(0,3.5+h*.5,-.662,6.989,h,1.26,wall,0,3)
  box(0,3.52+h,-.7,7.01,.178,2.19,metal)
  for(let j=0;j<floors;j++){
    let y=5.061+j*2.93
    for(let i=0;i<3;i++){
      let x=i*2.114-2.114,glow=random()<.32
      box(x,y,-.016,1.51,1.59,.106,deep)
      panel(x,y,.046,1.37,1.424,-1,glow?range(.33,.73):.07,glow?pick([white,orange,0x86a6ff,0xb58ae9]):0x1a2240,1)
      box(x+.237,y,.062,.065,1.522,.058,metal)
      box(x,y-.821,.041,1.65,.119,.245,metal)
    }
    if(j==0&&detail&&!hero){
      box(0,y-.95,.25,5.98,.111,.92,metal)
      box(0,y+.05,.66,5.97,.054,.055,metal)
      for(let u=-15;u<=15;u++)box(.195*u,y-.462,.66,.026,.995,.026,metal)
      box(1.816,y-.584,.353,.976,.65,.38,0x9b9bb0)
      panel(1.672,y-.59,.55,.598,.598,44,.11)
    }
  }
  if(detail){
    cyl(-3.08,(h+3.5)*.5,.322,.067,h+3.5,metal)
    for(let j=0;j<5;j++)cyl(-3.08,.64+j*2.24,.321,.09,.082,0x685772)
    box(-3.145,1.2,.39,.47,.68,.28,metal)
    panel(-3.145,1.19,.535,.38,.54,32+Math.floor(random()*4),.21)
  }
}
function festival(x,z,height,sag,count,angle=0){
  at(x,0,z,angle,()=>{
    wire([-3.5,height,0],[3.5,height,0],sag,.023)
    for(let i=1;i<count;i++){
      const f=i/count,u=-3.5+7*f,v=height-sag*4*f*(1-f)
      const col=i%2?0xff331c:0xffac57
      lantern(u,v-.344,0,.139,col)
      if(i%2)lamp(u,v-.34,0,col,.38,2.8)
    }
  })
}
function poles(){
  for(let x of [-18.35,-2.84,2.89,18.22]){
    for(let j=0;j<4;j++){
      let z=j===0?-22.55:-28.5+j*14.2+(x>0?1.3:0)
      cyl(x,4.86,z,.119,9.72,metal,0,.072,8)
      solid(x,z,.24,.24)
      for(let y of [6.52,7.72,9.09]){
        box(x,y,z,1.32,.064,.103,metal)
        if(j<3)wire([x+.46,y,z],[x+.46,y,j?z+14.2:-14.3+(x>0?1.3:0)],range(.7,1.8),.021)
      }
      if(x<0)for(let u=0;u<3;u++)wire([x,7.48+u*.39,z],[x+5.73,6.46+u*.51,z+1.3+u*.5],range(.5,1.38),.022)
      box(x,2.56,z,.312,.67,.22,metal)
      for(let i=0;i<6;i++)cyl(x,1.04+i*.114,z,.129,.116,i%2?deep:0xffac29,i%2?0:.174,.129,10)
    }
  }
}
// Freeze the existing blocks independently of any changes to the shoreline, sky or rain.
const blocks=[
  [3146509334,143633457,653647912],
  [1789477315,4060266580,2303794442],
  [1606967140,402004787,1361787572],
  [1532703366,2953029690,551780890]
]
export function town(scene,mat){
  for(let bx=-1.5;bx<=1.51;bx+=1)for(let bz=-.5;bz<=1.51;bz+=1){
    setSeed(blocks[bx+1.5][bz+.5])
    const x=bx*21,z=bz*21-4,outerX=Math.abs(bx)>1,outerZ=Math.abs(bz)>1
    const h=range(10,15)
    if(outerZ){
      if(outerX)continue
      // Leave 4.6 m clear behind the two rows of shops for the lantern walk.
      box(x,9.05,22.13,13.98,18.1,1.36,0x362c48,0,3)
      solid(x,21.665,14,2.33)
    }else if(outerX){
      // The former side fronts are gone. Restore each remaining storefront's original seed.
      const side=Math.sign(bx)
      setSeed(side<0?(bz<0?2035675267:3754042326):(bz<0?4108095085:3212469631))
      box(side*26.119,9.06,z,1.384,18.12,13.992,0x362c48,.03,3)
      solid(side*25.668,z,2.336,14)
    }else{
      box(x,h/2,z,11.91,h,11.91,0x362c48,0,3)
      solid(x,z,14,14)
    }
    for(let s of [-1,1])for(let a of [0,1]){
      if((outerX&&!a)||(outerZ&&a)||(a?outerX:outerZ)&&(a?bx:bz)*s>0)continue
      const dir=a?s*PI/2:s==1?0:PI
      const fx=x+(a?s*7:0),fz=z+(a?0:s*7)
      const detail=(a?!outerZ:!outerX)
      at(fx,0,fz,dir,()=>{
        for(let m of [-1,1]){
          at(m*3.5,0,0,0,()=>{
            let hero=0,t=Math.floor(random()*8)
            if(a&&bz==.5&&Math.abs(fx)==3.5){
              if(m*s<0){hero=fx>0?1:2;t=hero-1}
              else t=fx>0?5:6
            }
            if(a&&bz==-.5&&Math.abs(fx)==3.5)t=m*s<0?(fx>0?2:3):(fx>0?4:1)
            if(!a&&Math.abs(fz+4)==3.5&&bx==-.5)t=s>0?(m>0?2:4):(m>0?3:5)
            shop(t,hero,detail,t===0&&fx===10.5&&fz===-21.5&&m===1)
            upper(outerX||outerZ?5:hero?2:pick([2,3,4,5]),detail,hero)
          })
        }
      })
      flush(scene,mat)
    }
  }
  setSeed(3271776453)
  poles()
  festival(0,6.87,7.28,1.093,10)
  festival(0,1.42,5.64,.802,9)
  festival(0,-10.7,6.1,1.32,8)
  festival(-7.63,-4,6.21,1.27,9,PI/2)
  flush(scene,mat)
  garden(scene,mat)
  return buildCanal(scene,mat)
}

