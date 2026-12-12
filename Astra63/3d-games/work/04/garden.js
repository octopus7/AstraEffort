import {PI,TAU,withSeed,range,pick,at,box,rod,oval,cyl,panel,sheet,wire,underside,solid,halo,sound,lamp,flush} from './mesh.js'
import {seat} from './fixtures.js'
import {tower} from './skyline.js'
const cedar=0x742622,red=0xef311a,black=0x171829,stone=0x677085,aged=0x45435c
const brass=0xe5993f,gold=0xffd474,ivory=0xffeac1,amber=0xff881e,teal=0x4aeed2,pink=0xff789f
function paper(x,y,z,r,c=0xff501c){
  const height=r*2.72
  cyl(x,y,z,r,height*.59,c,.96,r,10,2)
  for(let s of [-1,1]){
    rod([x,y+s*height*.294,z],[x,y+s*height*.462,z],r,c,.91,r*.73,10,2)
    cyl(x,y+s*height*.465,z,r*.73,r*.29,black,.06,r*.72)
  }
  underside(x,y-height*.465-r*.145,z,r*.73,black)
  halo(x,y,z,c,r*5.4,.42)
}
function gate(){
  // Taper the uprights toward the lintel. The raised ends follow a quartic curve.
  const z=21.51
  for(let s of [-1,1]){
    const x=s*2.092
    solid(x,z,.87,.865)
    box(x,.104,z,.922,.21,.923,aged,.11,3)
    cyl(x,.219,z,.44,.162,stone,.16,.37,8)
    rod([x,.27,z],[s*1.879,4.405,z],.288,red,.55,.241,14)
    for(const [h,r,c] of [[.29,.334,black],[.73,.307,black],[.95,.305,brass],[3.81,.261,brass],[4.064,.326,black],[4.18,.354,red]]){
      cyl(x-s*.05*h,h,z,r,h<.8?.422:.096,c,c==brass?.62:.29,r,12)
    }
    lamp(x*.93,1.92,z-.568,0xff3d17,1.054,3.153)
    for(let j of [-1,1]){
      const p=x+j*.136
      rod([p,.968,z-.257],[p-s*.143,3.391,z-.219],.007,0x7d1516,.37,.009,5)
    }
    lamp(x*.95,3.77,z-.697,0xff7221,1.25,3.72)
    cyl(x*1.24,3.131,z,.016,.63,black)
    paper(x*1.24,2.842,z,.229,0xff5e1b)
    lamp(x*1.24,2.803,z,amber,.85,2.37)
  }
  box(0,3.535,z,5.837,.225,.248,red,.66)
  box(0,3.469,z,5.909,.038,.262,black,.23)
  box(0,3.871,z,.427,.583,.28,cedar,.33)
  const crest=x=>4.25+.378*(Math.abs(x)/3.26)**4
  for(let i=-10;i<10;i++){
    const p=(j,y,d)=>[j*.325,crest(j*.325)+y,z+d]
    for(const [bottom,top,r,c,e] of [[-.068,.167,.248,red,.68],[.167,.329,.351,black,.35],[.316,.349,.363,brass,.77]]){
      for(let sign of [-1,1])sheet(p(i,bottom,sign*r),p(i+1,bottom,sign*r),p(i+1,top,sign*r),p(i,top,sign*r),c,e)
      sheet(p(i,top,-r),p(i+1,top,-r),p(i+1,top,r),p(i,top,r),c,e)
      sheet(p(i,bottom,-r),p(i+1,bottom,-r),p(i+1,bottom,r),p(i,bottom,r),c,e)
      if(i===-10||i===9){
        const j=i<0?i:i+1
        sheet(p(j,bottom,-r),p(j,bottom,r),p(j,top,r),p(j,top,-r),c,e)
      }
    }
  }
  box(0,3.842,z,.623,.693,.572,brass,.56)
  for(let s of [-1,1])at(0,3.842,z+s*.298,s<0?PI:0,()=>panel(0,0,0,.562,.627,9,.96))
  wire([-1.91,3.447,z],[1.91,3.447,z],.385,.061,0xe3a452)
  for(let j=-3;j<=3;j++){
    const x=j*.425,y=3.061+.385*(x/1.91)**2
    if(j%2===0){
      for(let i=0;i<4;i++){
        const q=x+i%2*.099,u=y-i*.089
        sheet([q,u,z-.047],[q+.069,u,z-.048],[q-.006,u-.123,z-.073],[q-.075,u-.123,z-.075],ivory,.66)
      }
    }else{
      cyl(x,y-.13,z,.064,.266,0xc98531,.32,.018,8)
      cyl(x,y-.068,z,.045,.019,red,.38)
    }
  }
}
function roof(y,span,peak,z,deep){
  // Each hip narrows toward the ridge. The corners curl up beyond the rafters.
  const path=(a,t,sign)=>{
    const rise=Math.pow(Math.abs(a),4)*.525*span/5
    return [a*span*(1-t*.46),y+rise*(1-t)+peak*t*t,z+sign*deep*(1-t)]
  }
  for(let sign of [-1,1]){
    for(let j=-12;j<12;j++){
      let a=j/12,b=(j+1)/12
      for(let k=0;k<4;k++){
        const m=k/4,n=(k+1)/4
        sheet(path(a,m,sign),path(b,m,sign),path(b,n,sign),path(a,n,sign),j%2?0x233143:0x39475c,.36)
        if(!(j%3))rod(path(a,m,sign),path(a,n,sign),.042,stone,.32,.034,5)
        if(j===-12||j===11){
          const s=Math.sign(j)
          sheet(path(s,m,sign),path(s,m,0),path(s,n,0),path(s,n,sign),0x34425a,.31)
          rod(path(s,m,sign),path(s,n,sign),.092,brass,.55)
        }
      }
      const l=path(a,0,sign),r=path(b,0,sign)
      rod(l,r,.125,black,.26,.125,6)
      rod([l[0],l[1]-.114,l[2]],[r[0],r[1]-.114,r[2]],.034,brass,.83)
    }
    for(let s of [-1,1])rod(path(s,0,sign),path(s,0,0),.113,black,.28)
  }
  box(0,y+peak,z,span*1.16,.188,.311,black,.34)
  for(let s of [-1,1])oval(s*span*.568,y+peak+.084,z,.138,.195,.152,brass,.73)
}
function sanctuary(){
  const z=31.19
  for(let i=0;i<4;i++)box(0,.108+i*.197,z,8.729-i*.269,.214,7.396-i*.486,stone,.19,3)
  box(0,2.229,z,7.938,3.217,5.42,cedar,.34,5)
  for(let i=-3;i<=3;i++){
    const x=i*1.046
    box(x,2.113,28.43,.963,2.601,.079,i?0xff9b40:0xffd975,i%2?.66:.84,1)
    for(let j=-2;j<=2;j++)box(x+j*.178,2.103,28.353,.037,2.58,.058,cedar,.36)
    for(let j=0;j<4;j++)box(x,1.16+.611*j,28.319,1.04,.039,.057,cedar,.27)
    box(x,1.075,28.312,1.052,.607,.096,0x762c20,.33,5)
  }
  for(let i=-2;i<=2;i++){
    const x=i*1.878
    cyl(x,2.314,28.05,.173,3.161,red,.53,.154)
    for(const y of [1.017,3.472])cyl(x,y,28.05,.19,.105,brass,.61)
  }
  box(0,3.63,28.052,8.466,.328,.433,red,.55)
  box(0,3.876,28.093,8.675,.143,.581,brass,.41)
  for(let i=-11;i<=11;i++){
    const x=i*.399
    rod([x,3.781,28.313],[x,4.058,27.276],.084,cedar,.47,.09,4)
    box(x,4.057,27.263,.14,.154,.132,ivory,.69)
  }
  roof(4.249,5.278,2.08,z,4.245)
  box(0,4.167,z,8.68,.529,6.02,black,.31)
  for(let s of [-1,1]){
    for(let x of [1.03,2.81]){
      cyl(s*x,3.63,27.663,.016,.69,black)
      paper(s*x,3.073,27.663,.271,x>2?0xff7123:0xff3419)
      lamp(s*x,2.95,27.563,amber,1.39,4.3)
    }
    for(let j=0;j<3;j++){
      let x=s*(.853+.277*j)
      rod([x,1.975,27.89],[x,1.011,27.89],.035,cedar,.31)
      box(x,1.82,27.864,.216,.174,.043,brass,.49)
    }
  }
  cyl(0,3.592,27.312,.053,.994,brass,.55)
  box(0,.843,27.151,1.522,.87,.677,0x8e4232,.35,5)
  box(0,1.222,27.151,1.662,.153,.735,brass,.5)
  for(let i=-5;i<=5;i++)box(i*.133,1.308,27.151,.089,.081,.633,0x52231b,.33)
  solid(0,27.151,1.65,.729)
  sound('bronze',0,2.8,27.312,12.5)
  for(let i=0;i<3;i++){
    const y=6.67+i*2.984,w=3.91-i*.522
    box(0,y+.49,z,w*1.224,2.277,w*1.101,red,.54,5)
    for(let j=-3;j<=3;j++){
      box(j*w*.16,y+.344,z-w*.553,w*.116,1.108,.095,gold,.89,1)
      box(j*w*.16,y+.344,z-w*.57,.057,1.115,.077,black,.26)
    }
    roof(y+1.619,w,1.335,z,w*.823)
    box(0,y+1.434,z,w*1.69,.261,w*1.354,black,.23)
  }
  cyl(0,17.022,z,.08,3.114,brass,.76,.038)
  for(let j=0;j<8;j++)cyl(0,15.751+.262*j,z,.425-j*.04,.127,brass,.93,.329-j*.034)
  oval(0,18.601,z,.117,.225,.128,gold,1.31)
}
function stoneLamp(x,z,tint){
  at(x,0,z,0,()=>{
    solid(0,0,.638,.638)
    box(0,.101,0,.621,.209,.621,aged,.22,3)
    cyl(0,.548,0,.179,.751,stone,.24,.123,8)
    cyl(0,.251,0,.247,.172,aged,.18,.154,8)
    box(0,.961,0,.605,.139,.606,stone,.26)
    box(0,1.26,0,.398,.493,.398,tint,1.18,1)
    for(let s of [-1,1])for(let d of [-1,1])box(s*.218,1.258,d*.218,.055,.539,.056,aged,.18)
    box(0,1.536,0,.692,.072,.692,aged,.31)
    at(0,0,0,PI/4,()=>cyl(0,1.671,0,.491,.212,stone,.27,.155,4))
    oval(0,1.827,0,.096,.116,.096,stone,.34)
    lamp(0,1.239,0,tint,1.334,3.334)
    halo(0,1.281,0,tint,1.521,.46)
  })
}
function grove(x,z,width,count,tint){
  for(let i=0;i<count;i++){
    const xx=x+range(-width,width),zz=z+range(-.7,.7),h=range(3.27,8.1),dx=range(-.88,.88)
    const color=pick([0x3f8366,0x448770,0x285352,0x426d56])
    rod([xx,.01,zz],[xx+dx,h,zz],.074,color,.34,.036,6)
    for(let j=1;j<8;j++){
      const u=xx+dx*j/8,y=h*j/8
      cyl(u,y,zz,.081-j*.004,.04,0x699a7b,.44,.079-j*.004,6)
      if(j<3)continue
      const a=range(0,TAU),v=u+Math.cos(a)*.646,w=zz+Math.sin(a)*.476
      rod([u,y,zz],[v,y+.42,w],.018,color,.37,.006,4)
      for(let l=-2;l<=2;l++){
        let k=a+l*.587,px=Math.cos(k),pz=Math.sin(k),s=range(.295,.581)
        const tip=[v+px*s,y+range(.12,.65),w+pz*s]
        sheet([v,y+.416,w],[v+px*.18-pz*.076,y+.47,w+pz*.18+px*.076],tip,[v+px*.21+pz*.089,y+.392,w+pz*.208-px*.089],pick([tint,0x389863,0x3ab29a]),range(.21,.49))
      }
    }
  }
  lamp(x,1.39,z-.4,tint,1.046,4.568)
}
function wall(x){
  solid(x,22.917,14,.226)
  box(x,1.591,22.855,13.99,3.21,.16,0x7e625d,.17,5)
  box(x,.421,22.938,14,.836,.185,aged,.21,3)
  box(x,3.319,23.122,14.035,.26,.927,black,.24)
  for(let j=-7;j<=7;j++){
    box(x+j*.974,1.614,22.973,.121,3.211,.169,0x512928,.22)
    if(j%2)continue
    box(x+j*.974,1.974,22.962,1.693,1.704,.068,0xff9044,.48,1)
    for(let i=-4;i<=4;i++)box(x+j*.974+i*.186,1.943,23.008,.047,1.772,.072,cedar,.127)
    box(x+j*.974,1.996,23.029,1.784,.056,.046,black,.255)
  }
  for(let j=-2;j<=2;j++){
    const u=x+j*2.531
    box(u,7.46,22.932,.143,9.077,.195,aged,.155)
    for(let i=0;i<5;i++)box(u+1.15,4.834+i*2.72,22.831,1.774,1.52,.052,i===2||j===1?0x835865:0x3c3857,.31,1)
  }
  for(const s of [-1,1]){
    const u=x+s*4.096
    box(u,1.471,23.058,1.715,2.961,.14,black,.29,5)
    for(let j of [-1,1]){
      const q=u+j*.412
      box(q,1.482,23.14,.777,2.827,.057,0x713f33,.26,5)
      box(q,1.684,23.184,.641,2.139,.046,0xffc277,.39,1)
      for(let i=1;i<=6;i++)box(q,.592+i*.329,23.219,.69,.044,.037,cedar,.18)
      box(q,1.696,23.228,.033,2.234,.052,cedar,.29)
    }
    for(let i=-2;i<=2;i++){
      box(u+i*.361,2.525,23.328,.344,.684,.039,0x2d294e,.38,5)
      if(i%2===0)panel(u+i*.361,2.525,23.354,.269,.269,40+((s>0?1:0)+i+4)%4,.72)
    }
    lamp(u,1.283,23.467,0xff9d51,.657,2.631)
    solid(u,23.192,1.727,.326)
    paper(u-.989,2.122,23.289,.184,0xff661b)
    cyl(u-.989,2.782,23.289,.013,.879,black)
  }
  seat(x,23.347,1.727)
}
function passage(sign){
  wall(sign*10.5)
  // Different illumination on the two approaches. The western side opens onto a bamboo grove.
  const c=sign<0?teal:pink
  box(sign*14.316,.398,27.894,20.114,.799,.508,aged,.21,3)
  box(sign*14.316,.803,27.851,20.114,.132,.544,stone,.25)
  box(sign*24.494,1.129,24.25,.356,2.31,7.611,0x334055,.28,3)
  for(const v of [5.84,10.46,15.13,19.43,23.186]){
    const x=sign*v
    stoneLamp(x,26.967,v<7?gold:c)
    grooveFence(x,sign)
  }
  for(let j=0;j<5;j++){
    const x=sign*(6.088+j*4.37)
    if(sign<0||j%2===0)grove(x,29.08,2.041,sign<0?12:8,c)
    for(let i=0;i<10;i++){
      let u=x+range(-2,2),v=range(28.34,29.42)
      oval(u,.746,v,range(.362,.861),range(.409,1.277),.593,pick([0x3b7362,0x2b4d55,0x2e5140,0x286d6b]),.334,7,4)
    }
  }
  for(let j=0;j<2;j++){
    const center=sign*(6.975+j*7.014)
    wire([center-3.491,4.377,25.561],[center+3.491,4.377,25.561],.828,.022)
    for(let i=-3;i<=3;i++){
      const x=center+i*.887,y=4.377-.828*(1-(i*.887/3.491)**2)
      paper(x,y-.224,25.561,.157,i%2?amber:c)
      if(i%2)lamp(x,y-.251,25.561,c,.515,3.681)
    }
  }
  for(let x of [3.52,10.5,17.5]){
    rod([sign*x,4.379,22.932],[sign*x,4.379,25.669],.044,black,.18)
    rod([sign*x,3.471,22.934],[sign*x,4.379,24.183],.043,black,.18)
  }
  for(let x of [2.611,18.281,23.231])stoneLamp(sign*x,23.771,x<3?gold:c)
  for(let step of [0,1,2]){
    const z=21.594+step*2.334
    const y=2.507+step*.071
    box(sign*24.264,1.344,z,.141,2.73,.164,cedar,.369)
    box(sign*24.022,y,z,.721,.081,.103,black,.36)
    cyl(sign*23.806,y-.141,z,.012,.298,black)
    paper(sign*23.806,y-.508,z,.189,step%2?amber:c)
  }
  grove(sign*23.406,29.058,1.45,10,c)
  if(sign<0)sound('bamboo',-17.931,2.3,27.5,11.543)
  else{
    cyl(17.5,3.818,25.565,.015,1.172,black)
    sound('chimes',17.5,3.067,25.565,11.543)
  }
  sound('leaves',sign*10.43,2.46,28.45,10.652)
}
function grooveFence(x,s){
  box(x,1.499,28.241,.13,1.42,.14,0x66432e,.28)
  for(let h of [1.204,1.956])box(x+s*.09,h,28.241,4.692,.063,.079,0x905332,.19)
}
export function garden(scene,mat){
  withSeed(17285,()=>{
    gate()
    sanctuary()
    flush(scene,mat)
    for(let s of [-1,1]){
      passage(s)
      flush(scene,mat)
    }
    for(let j=-8;j<=8;j++){
      let x=j*5.93+range(-1.1,1.1),z=range(42,50),h=range(12,29)
      if(Math.abs(x)<5)continue
      tower(x,0,z,6.12,h,6.31,[pink,gold,teal,ivory][(j+8)%4],j)
      for(let i=0;i<45;i++)if(range(0,1)<=.43)range(0,1)
    }
    flush(scene,mat)
  })
}
