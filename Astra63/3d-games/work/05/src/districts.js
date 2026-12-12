import * as T from 'three'
import { depots, seed } from './line.js'
import { Craft, board } from './craft.js'
import {waterTower} from './water-tower.js'
import {wheat,finishWheat} from './wheat.js'
import { tree, grass } from './land.js'
import {finishTrees} from './trees.js'
import { siteShade } from './earth.js'
import { panes,stationLamps } from './lamps.js'
const r=seed(1900), pi=Math.PI, tau=2*pi, sides=[-1,1]
const white=0xffedc5,red=0xbc3420,scarlet=0xe34425,shade=0x6f261c, oak=0x98603b, walnut=0x5b3828, dark=0x392c28, coal=0x282f32,roof=0x35464a, copper=0xb96a38, steel=0x8e9a93,iron=0x433f37, glass=0x304953
const pick=a=>a[Math.floor(r()*a.length)]
function fence(b,x,z,x2,z2,n){
  let px=x,pz=z
  for(let i=0;i<=n;i++) {
    const xx=x+(x2-x)*i/n,zz=z+(z2-z)*i/n
    b.box(xx,.72,zz,.21,1.58+r()*.24,.21,oak,r()*.2)
    if(i)for(const h of [.55,1.2]) b.beam(px,h,pz,xx,h,zz,.15,0xbd8650,.17)
    px=xx;pz=zz
  }
}
function crate(b,x,y,z,s=1) {
  b.box(x,y+s*.5,z,s,s,s,0xbf7d3e)
  for(const a of sides){
    b.box(x+a*s*.43,y+s*.5,z,s*.11,s*1.02,s*1.04,walnut)
    b.box(x,y+s*.5,z+a*s*.45,s*1.02,s,s*.08,oak)
  }
  b.beam(x-s*.45,y+.03,z+s*.523,x+s*.45,y+s,z+s*.523,.085,0xe5ae69)
}
function windowPane(b,x,y,z,w=1,h=1.54,frame=white){
  b.box(x,y,z,w+.2,h+.2,.13,frame)
  b.windows.box(x,y,z+.074,w,h,.04,glass)
  b.box(x,y,z+.108,.07,h,.05,frame)
  b.box(x,y,z+.108,w,.066,.05,frame)
  b.box(x,y-h*.5-.12,z+.07,w+.35,.12,.3,frame)
}
function pitched(b,x,y,z,w,h,d,c,paint){
  for(const s of sides)b.box(x+s*w*.25,y+h*.5,z,Math.hypot(w*.5,h)+.32,.24,d+.55,c,0,0,-s*Math.atan2(h,w*.5))
  for(const s of sides)b.tri([x-w*.5,y,z+s*d*.5],[x+w*.5,y,z+s*d*.5],[x,y+h,z+s*d*.5],paint)
  b.box(x,y+h,z,.3,.26,d+.75,c)
}
function barn(b,x,z) {
  const f=z+5.5
  b.box(x,2.61,z,9.6,5.18,11,red)
  for(let i=0;i<22;i++){
    b.box(x+4.82,2.6,z-5.25+i*.5,.116,5.12,.15,scarlet)
    b.box(x-4.72+i*.45,2.57,f,.085,5.1,.085,scarlet)
  }
  for(const s of sides){
    const a=x+s*4.81
    b.box(a,2.6,f,.25,5.3,.24,white)
    b.box(a,.28,z,.21,.33,11.1,white)
    b.box(a,5,z,.3,.28,11.1,white)
    b.box(a,2.6,z-5.5,.23,5.32,.22,white)
    b.box(x+s*2.5,2.26,f+.18,.25,4.45,.22,white)
    b.box(x+s*1.205,2.14,f+.1,2.37,4.26,.16,shade)
    for(let i=0;i<6;i++) b.box(x+s*(.24+.38*i),2.12,f+.2,.35,4.2,.092,red)
    b.box(x+s*1.23,.21,f+.26,2.41,.18,.12,white)
    for(const v of sides) b.beam(x+s*1.23-1.12,.24,f+.27,x+s*1.23+1.12,4.12,f+.27,.15,white)
    b.beam(x+s*1.23-1.12,4.12,f+.27,x+s*1.23+1.12,.24,f+.27,.15,white)
    windowPane(b,x+s*3.64,2.89,f+.1,1.04,1.38)
    for(let j=0;j<4;j++) {
      b.box(a,2.94,z-4+j*2.61,.31,1.73,1.58,white)
      b.windows.box(a+s*.162,2.94,z-4+j*2.61,.035,1.49,1.38,glass)
      b.box(a+s*.192,2.94,z-4+j*2.61,.061,1.53,.1,white)
      b.box(a+s*.192,2.94,z-4+j*2.61,.06,.095,1.4,white)
    }
  }
  b.box(x,2.24,f+.31,.17,4.31,.11,white)
  b.box(x,4.44,f+.22,5.61,.29,.24,white)
  b.box(x,5.1,f+.04,9.71,.21,.33,white)
  for(const s of sides){
    b.quad([x-4.8,5,z+s*5.5],[x+4.8,5,z+s*5.5],[x+3.1,7.9,z+s*5.5],[x-3.1,7.9,z+s*5.5],red)
    b.tri([x-3.1,7.9,z+s*5.5],[x+3.1,7.9,z+s*5.5],[x,9.26,z+s*5.5],scarlet)
    for(const [a,y,aa,yy] of [[5.19,4.82,3.12,7.99],[3.17,7.99,0,9.36]]) {
      const l=Math.hypot(aa-a,yy-y),angle=-s*Math.atan2(yy-y,a-aa)
      b.box(x+s*(a+aa)*.5,(y+yy)*.5,z,l+.14,.24,12.2,roof,0,0,angle)
      b.box(x+s*(a+aa)*.5,(y+yy)*.5,z+6.12,l+.2,.25,.15,white,0,0,angle)
      for(let j=-5;j<=5;j++)b.box(x+s*(a+aa)*.5,(y+yy)*.5+.136,z+j,l+.08,.11,.062,0x5c7070,0,0,angle)
    }
  }
  b.box(x,6.68,f+.1,2.32,2.46,.14,white);b.box(x,6.68,f+.2,2.04,2.18,.11,shade)
  for(const a of sides)b.beam(x-1,6.66-a*1.06,f+.3,x+1,6.66+a*1.06,f+.3,.15,white)
  b.box(x,9.42,z+1,1.7,2,1.7,white)
  for(let i=0;i<4;i++)b.box(x,9.62+i*.16,z+1,1.77,.085,1.77,walnut)
  b.tube(x,10.99,z+1,0,1.86,1.47,roof,4,0,0,pi/4)
  b.tube(x,12,z+1,.042,.056,1.2,iron,6)
  b.tri([x,12.1,z+1],[x,12.65,z+1],[x-1.13,12.37,z+1],scarlet)
}
function silo(b,x,z,h) {
  b.tube(x,h*.5,z,2.12,2.12,h,0xcccec1,20)
  for(let j=0;j<h;j+=1.28)b.tube(x,j+.24,z,2.145,2.145,.083,steel,20)
  for(const a of sides)b.box(x+a*.37,h*.48,z+2.151,.066,h,.08,iron)
  for(let j=.3;j<h;j+=.57)b.box(x,j,z+2.16,.86,.062,.08,iron)
  b.tube(x,h+.68,z,1.55,2.31,1.37,0x657d81,20)
  b.tube(x,h+1.74,z,.4,1.55,.76,0x8a9e9d,20)
  b.tube(x,h+2.14,z,.32,.42,.39,roof)
}
function mill(b,p,x,z){
  const y=10.87
  for(const s of sides)for(const a of sides){
    b.beam(x+s*1.46,0,z+a*1.46,x+s*.28,y,z+a*.28,.19,walnut)
    for(let n=0;n<3;n++){
      const t=1.46-n*.37,tt=t-.37
      b.beam(x+s*t,n*3.42,z+a*t,x-s*tt,n*3.42+3.42,z+a*tt,.102,oak)
      b.beam(x+s*t,n*3.42,z+a*t,x-s*t,n*3.42,z+a*t,.14,oak)
    }
  }
  b.box(x,y-.53,z,1.52,.22,1.56,walnut)
  b.beam(x,y,z,x+3.41,y+.85,z-1.15,.14,steel)
  b.box(x+3,y+.59,z-1.46,1.6,1.54,.12,red,.57)
  const fan=new Craft()
  fan.tube(0,0,0,.34,.34,.93,scarlet,12,pi/2)
  for(let i=0;i<18;i++) {
    const pt=(j,d,depth)=>[Math.sin(j/18*tau)*d,Math.cos(j/18*tau)*d,depth]
    fan.beam(0,0,0,...pt(i,2.94,0),.055,iron)
    fan.beam(...pt(i,2.08,0),...pt(i+1,2.08,0),.072,iron)
    fan.quad(pt(i,.88,0),pt(i,3.02,0),pt(i+.77,3.02,.28),pt(i+.65,.88,.14),i%3?0xd9dccc:white)
    fan.quad(pt(i,2.84,.03),pt(i,3.07,.03),pt(i+.77,3.07,.31),pt(i+.77,2.84,.31),red)
  }
  const m=fan.finish(p)
  m.position.set(x,y,z+.71);m.rotation.order='YXZ';m.rotation.y=.23
  return m
}
function pasture(b,x,z,scale,yaw){
  const color=pick([0x4b2b1f,0x8f4c2b,0x372e27]),s=scale
  const body=(a,y,c,w,h,d,col)=>{
    b.box(x+(a*Math.cos(yaw)+c*Math.sin(yaw))*s,y*s,z+(c*Math.cos(yaw)-a*Math.sin(yaw))*s,w*s,h*s,d*s,col,yaw)
  }
  body(0,1.03,0,1.94,.91,.8,white);body(.41,1.06,.02,.76,.9,.86,color)
  body(-.72,1.17,0,.61,.7,.88,color)
  body(1.12,1.32,0,.64,.76,.6,color);body(1.43,1.11,0,.21,.32,.55,0xe8a490)
  for(const a of sides) {
    body(1.04,1.62,.36*a,.21,.17,.32,color);body(1.27,1.44,.31*a,.08,.09,.08,coal)
    for(const d of sides)body(.66*a,.36,.254*d,.21,.77,.21,color)
  }
}
function crop(b,x,z,w,d) {
  b.box(x,-.008,z,w,.12,d,0xb78139)
  for(let j=-d*.5+.4;j<d*.5;j+=.89){
    const c=.76+.21*r(),height=.78+.16*r()
    for(let a=-w*.5;a<w*.5;a+=.27){
      const xx=x+a,zz=z+j+r()*.5-.25,h=.86+r()*.58
      wheat(b,xx,zz,h*height,c)
    }
  }
}
function farm(b,p) {
  barn(b,-13,-12);silo(b,-20.4,-13,10.7);silo(b,-24.7,-14,8.5)
  const fan=mill(b,p,2.16,-15.77)
  crop(b,-1,-29,36,14);crop(b,-29,-25,18,11);crop(b,-24,9,25,11)
  crop(b,27,11,21,17); crop(b,27,-9,19,15)
  finishWheat(b,p)
  fence(b,-36,3,-11,3,8);fence(b,-10.45,3,-10.45,15,4)
  fence(b,-8,3,5,3,4);fence(b,5,3,10,5,2);fence(b,10,5,10,16,4)
  fence(b,16,3,36,3,6);fence(b,16,3,16,18,5)
  fence(b,-5.3,-8.7,1,-8.7,2);fence(b,1,-8.7,5,-12.6,2)
  fence(b,-6,-20,10,-20,5)
  p.userData.pads=[]
  for(const [x,z,yaw] of [[-6.5,5.4,-.55],[-3.15,6.05,1.98],[1.1,5.4,-.45],[4.9,7.55,-2.3],[-.45,9.4,.64],[7.3,12.3,2.7],[2.62,12,.44],[-4.8,12,-2.75],[-1.92,15.4,1.5],[5.37,15.66,-.72]]){
    const s=.88+r()*.23
    pasture(b,x,z,s,yaw)
    p.userData.pads.push([x,z,4.35*s,2.45*s,yaw])
  }
  for(const [x,z] of [[-19.7,-4.7],[-19.7,-3.35],[-21,-5.21],[-7.1,-8],[-5.61,-7.3],[-3.8,-13.62],[6.5,-12.1],[-2,-17]]) {
    b.box(x,.59,z,1.6,1.18,1.2,0xffb830)
    for(const a of sides)b.box(x+.5*a,.59,z,.1,1.21,1.26,walnut)
  }
  for(const [x,z,s] of [[-30,-15,1.32],[-26,-6,.95],[-16,-20,1.1],[-6.5,-17,1.24],[-3,-16,.87],[10,-17,1.25],[19,-21,.86],[23,-18,1.28],[29,-20,.94],[27,15,.86],[-26.5,14.9,.79],[-20.8,14.8,.93],[-12,12,.84],[18,13,1],[12,19,1]]) {
    const scale=z>7&&x>0?s*.51:s
    tree(b,x,0,z,scale);p.userData.pads.push([x,z,5.7*scale,5.7*scale])
  }
  house(b,17,-26,6,4.4,7,0xffe1ac,red)
  return fan
}
function house(b,x,z,w,h,d,paint,color){
  b.box(x,h/2,z,w,h,d,paint)
  pitched(b,x,h,z,w+.33,2.28,d+.42,color,paint)
  for(const s of sides)windowPane(b,x+s*w*.29,h*.625,z+d*.5)
  for(const s of sides)b.box(x+w*.5*s,h/2,z+d*.5,.26,h,.26,white)
  b.box(x,1.53,z+d*.5,1.38,3.06,.23,walnut)
  b.box(x+w*.28,h+.6,z-.8,.81,3.9,.8,shade)
}
function town(b,p){
  const facades=['SALOON','HOTEL','POST OFFICE','BANK','GENERAL STORE','STABLES']
  for(let j=0;j<6;j++) {
    const x=(j-2.7)*9.27,z=-11.1-r()*1.3,h=[6,9,5.4,8.5,7,5.7][j]
    const paint=[0xb74b2e,0xe8bb77,0x387568,0x9a5538,0xdea652,0x687e7a][j]
    b.box(x,h*.5,z-4,8.15,h,8,paint)
    b.box(x,h,z,8.45,2.83,.47,paint)
    b.box(x,h+1.5,z,8.87,.29,.88,white)
    for(const a of sides){
      b.box(x+3.87*a,h*.5,z,.25,h+2.5,.31,white)
      b.box(x+3.36*a,1.75,z+2.03,.21,3.5,.21,white)
      windowPane(b,x+2.39*a,1.96,z,1.92,1.92)
      if(h>=7)windowPane(b,x+2.39*a,5.79,z,1.47,1.88)
    }
    b.box(x,1.52,z,1.55,3.04,.21,walnut)
    b.box(x,3.67,z+.97,8.74,.25,2.88,roof,0,.14)
    b.box(x,.22,z+1.11,8.96,.39,2.66,oak)
    board(p,x,h+.18,z+.26,7.39,1.83,facades[j])
    house(b,x,-29,7+r(),4+r()*3,7,0xffd894,roof)
    if(j%2===0)tree(b,x+4.12,0,-7,.86)
  }
  for(const x of [-22,-13,-4,5,14,23]){
    house(b,x,22,6.46,4+r()*3,8,0xe3b578,red)
    tree(b,x+4,0,17,1)
    fence(b,x-4,9,x+4,9,3)
  }
  b.box(-4.6,6,-33,4,12,4,white);b.tube(-4.6,16,-33,0,3.73,8,roof,4,0,0,.785)
  for(const x of [-5.9,.6,6,24]) {
    b.tube(x,2.1,-7,.09,.143,4.2,iron)
    b.windows.tube(x,4.29,-7,.32,.19,.7,0xffc451,6)
    b.tube(x,4.83,-7,0,.45,.43,iron,6)
  }
}
function works(b,p){
  for(let i=0;i<4;i++) {
    const x=-22+i*9.13
    b.box(x,3.42,-17.9,9,6.84,16,0xa44c32)
    pitched(b,x,6.84,-17.9,9,2.6,16,roof,0x9a462c)
    for(let j=-1;j<=1;j++) windowPane(b,x+j*2.69,4,-9.85,1.74,3.92,0xe3aa77)
    b.box(x,6.78,-9.82,9,.39,.42,0xe3aa77)
    if(i>0){
      const h=13.6+2.26*i
      b.tube(x,h/2,-21,1.23,1.87,h,0x914631,13)
      b.tube(x,h,-21,1.41,1.41,.73,dark,13)
      for(let j=0;j<3;j++)b.tube(x,h-1-j*.72,-21,1.32,1.35,.31,0xe2b78c,13)
    }
  }
  b.box(-7,2.94,-8.64,8.4,5.89,4,0x794131);b.box(-7,2,-6.56,5.1,4,.35,coal)
  board(p,-7,5.3,-6.59,8,1.49,'IRON CREEK WORKS')
  for(let i=0;i<24;i++)crate(b,-19.6+i%6*1.41,i>=12?1.39:0,-7.24-Math.floor(i%12/6)*1.5,1.38)
  for(let i=0;i<3;i++)silo(b,11+i*5.1,-27,11)
  for(let i=0;i<6;i++)b.tube(3+i%3*2.13,1+i%2,-6-Math.floor(i/3)*2.13,.82,1,3,steel,12)
  for(let j=0;j<3;j++)house(b,j*9-17,22,7,4.41,9,oak,roof)
  fence(b,-26,5,10,5,13)
}
function mine(b,p){
  for(let i=0;i<91;i++){
    const x=-34+r()*68,z=-16-r()*17,h=2.7+(-z-16)*1.34+Math.cos(x*.31)*2
    b.ball(x,h*.18,z,4+r()*6,h*.72,4+r()*6,pick([0x88665a,0x9d6851,0xbb7d5b,0xb9936e,0x57473c]),r()*pi)
  }
  for(const a of sides) for(const t of sides){
    b.beam(-8+a*4.8,0,-9+t*3.6,-8+a*1.45,15,-9+t*1.54,.61,walnut)
    for(let j=0;j<3;j++){
      const w=4.8-j*1.1,y=j*4.83,l=3.65-j*.67
      b.beam(-8+w*a,y,-9+t*l,-8-(w-1.1)*a,y+4.83,-9+t*(l-.67),.35,oak)
      b.beam(-8+w*a,y,-9+t*l,-8-w*a,y,-9+t*l,.37,walnut)
    }
  }
  b.box(-8,14.84,-9,5.53,.43,5.6,oak)
  b.tube(-8,16.7,-9,2.37,2.37,1.38,iron,16,pi/2)
  b.tube(-8,16.7,-9,1.86,1.86,1.41,copper,16,pi/2)
  b.beam(-6.68,18.64,-8.29,7,1.9,-8.29,.15,coal)
  b.box(4.1,2.86,-12.25,7,5.72,6,walnut)
  b.box(4.1,2.3,-9.11,5.58,4.6,.25,0x181914)
  board(p,4.1,5.45,-9.06,6.86,1.37,'BLACKRIDGE')
  for(let i=0;i<78;i++)b.ball(-19+r()*9,1.88*r(),-7.65-r()*4.85,1.14,1.23,1.26,pick([0x383536,0x292b2b,0x4a4141]),r()*pi)
  for(let i=0;i<11;i++)tree(b,-29+4.9*i,0,19+r()*12,.72+r()*.38,true)
  for(const x of [1,4,7]){
    b.box(x,1.03,-5.45,2.38,1.47,1.74,iron)
    for(const a of sides)b.tube(x+a*.75,.45,-5.45,.43,.43,2,coal,8,pi/2)
    b.ball(x,1.7,-5.45,1.27,.61,1,coal)
  }
}
export function district(scene,i) {
  const b=new Craft(), ground=new Craft(),p=new T.Group(),depot=depots[i]
  b.windows=new Craft()
  p.position.set(depot.x,-.431,depot.z);p.rotation.y=depot.yaw;scene.add(p)
  const dirt=i===2?0x977453:0xcf9f5e
  ground.box(0,-.05,-5.18,49,.14,8.47,dirt)
  for(const a of sides) {
    ground.box(13,.015,a*17,4.24,.075,31.16,0xdfb777)
    for(const t of sides)ground.box(13+t*.9,.062,a*17,.38,.026,31.15,0xb38955)
  }
  for(let j=0;j<12;j++)b.box(11.06+j*.35,.258,0,.316,.122,1.08,oak)
  for(const a of sides)b.box(13,.241,a*1.32,4.3,.11,1.04,oak)
  for(let j=0;j<90;j++)b.box(-19+j*.314,.82,-4.14,.298,.163,3.95,pick([oak,0xbd8550,0xb98047,0xbb895d]))
  b.box(-21.8,.55,-3.67,5.4,.7,3.07,oak)
  b.box(-5,.57,-2.48,28.4,.37,.22,walnut)
  for(let j=-19;j<10;j+=2)b.box(j,.37,-2.45,.23,.88,.24,walnut)
  waterTower(p,16.16,-5.41,r).userData.keepWhole=true
  const fan=[farm,town,mine,works][i](b,p)
  for(let j=0;j<48;j++){
    const a=j*2.4,d=33+r()*6,x=Math.sin(a)*d,z=Math.cos(a)*d
    if(Math.abs(z)>5.6&&r()>.37){
      const size=.84+r()*.74
      tree(b,x,0,z,z>0?Math.min(size,z*.03):size,i===2)
    }
  }
  for(let j=0;j<1900;j++){
    const x=r()*68-34,z=r()*55-24
    if(Math.abs(x-13)<2.72||Math.abs(z)<1.87)continue
    if(z<0&&z>-8.8){
      ground.ball(x,.041,z,.11+r()*.31,.042,.1+r()*.21,pick([0xb78649,0xf3c77c,0xbf8b56]),r()*pi)
    }else if(r()<.81){
      grass(ground,x,0,z,.2+r()*.72)
      if(r()<.098)for(let k=0;k<4;k++)ground.ball(x+r()*.61,.26+r()*.18,z+r()*.43,.094,.073,.114,pick([white,0xffd323,0xec761f]))
    }
  }
  if(i===0||i===1){
    const x=2.17,z=-4.67
    for(const side of sides){
      const xx=x+side*2.76
      b.box(xx,2.07,z,.176,4.14,.176,walnut)
      b.tube(xx,4.22,z,.035,.18,.23,copper,6)
      b.beam(xx,2.09,z,xx-side*.82,3,z,.116,oak)
    }
    b.box(x,3.49,z,5.53,1.16,.2,oak)
    b.box(x,4.14,z,6.22,.17,.62,roof)
    board(p,x,3.49,z+.112,5.31,1.065,depot.name.toUpperCase(),'#1e473d','#fff0bc')
  }
  stationLamps(b,new Craft(),p)
  finishTrees(b,p)
  b.windows.finish(p,false,false,panes)
  b.finish(p);ground.finish(p,false);siteShade(p,i)
  const shed=new Craft()
  for(const side of sides){
    const x=-16.5+side*2.18
    shed.box(x,2.53,-4.17,.17,3.37,.17,walnut)
    shed.beam(x,2.9,-4.17,x,3.92,-2.29,.138,oak)
    shed.box(x,2.51,-2.48,.17,3.31,.17,walnut)
  }
  for(let k=0;k<11;k++){
    const x=-19+k*.5
    shed.box(x,4.21,-3.33,.498,.18,3.31,k%2?0xfbca74:0x9f3122,0,.13)
    shed.box(x,3.87,-1.72,.493,.34,.123,k%2?0xfbca74:0xba3d22)
  }
  for(let k=0;k<5;k++)crate(shed,-18.08+(k%3)*1.15,k<3?.91:1.94,-3.37,1.03)
  const warehouse=shed.finish(p)
  warehouse.position.x=-5.35
  warehouse.visible=false
  return {group:p,fan,warehouse}
}
