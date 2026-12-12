import {Group} from 'three'
import {tower} from './skyline.js'
import {at,box,PI,TAU,rod,oval,flush,range,withSeed,pick} from './mesh.js'

const navy=0x14203b,steel=0x5c6e89,teal=0x25f9fd,pink=0xff3277,ice=0xc4faff,gold=0xffc65b
const radius=9.58,count=20,hub=12.76
const polar=(r,a,d)=>[Math.sin(a)*r,Math.cos(a)*r,d]
function line(a,b,r,c,e=.68,k=7){rod(a,b,r,c,e,r,5,k)}
function circle(radius,z,r,c,e=1,k=7,n=80){
  for(let i=0;i<n;i++)line(polar(radius,i*TAU/n,z),polar(radius,(i+1)*TAU/n,z),r,c,e,k)
}
function frame(){
  // A pair of tension rings connected by diagonal chords.
  for(let s of [-1,1]){
    circle(9.58,s*.63,.088,steel,.52)
    circle(8.95,s*.63,.057,ice,.75)
    circle(9.62,s*.722,.063,pink,1.19,9)
    circle(8.84,s*.716,.036,teal,1.04)
  }
  for(let i=0;i<count;i++){
    const t=i*TAU/count,u=(i+.5)*TAU/count,v=(i+1)*TAU/count
    for(let s of [-1,1]){
      const z=s*.627
      line([0,0,z],polar(radius,t,z),.059,steel,.64)
      line(polar(1.073,t-.416,z),polar(9.51,u,z),.016,ice,.59)
      line(polar(1.073,t+.647,z),polar(9.51,u,z),.018,steel,.83)
      line(polar(radius,t,z),polar(8.96,u,z),.036,steel,.77)
      line(polar(radius,v,z),polar(8.96,u,z),.036,steel,.77)
      line(polar(radius,t,z),polar(radius,u,-z),.031,steel,.61)
    }
    line(polar(radius,t,-.68),polar(radius,t,2.073),.079,steel,.68)
    line(polar(1.34,t,.729),polar(8.83,t,.729),.042,teal,1.22,9)
    const a=polar(4.43,t,.773),b=polar(i%2?6.62:5.63,u,.773)
    line(a,b,.035,i%2?pink:teal,1.23)
    line(b,polar(4.43,v,.773),.034,i%2?pink:teal,1.23)
    for(let j=0;j<3;j++){
      const point=polar(9.31,t+j*TAU/(3*count),.753)
      oval(...point,.084,.084,.075,gold,1.32,6,4,7)
    }
  }
}
function base(){
  for(let s of [-1,1]){
    for(let side of [-1,1]){
      const p=[s*5.064,-11.93,side*1.243],q=[0,.02,side*.658]
      line(p,q,.309,steel,.53)
      line([p[0],p[1],p[2]+.311],[0,0,q[2]+.32],.052,side<0?pink:ice,1.06)
      box(p[0],-11.31,p[2],1.133,1.921,1.17,steel,.47,7)
    }
  }
  line([0,0,-1.61],[0,0,1.41],1.24,navy,.44)
  oval(0,0,1.411,1.296,1.296,.12,0x292354,.43,26,14,7)
  circle(1.341,1.473,.08,gold,1.31)
  circle(1.614,1.265,.047,teal,1.18)
  for(let j=0;j<10;j++)line(polar(j%2?.515:1.048,j*PI/5,1.59),polar(j%2?1.048:.515,(j+1)*PI/5,1.59),.085,gold,1.26)
  box(0,-12.268,0,27,1.016,8.32,0x283249,.54,7)
  box(0,-11.741,4.185,27.05,.144,.143,pink,1.14,7)
  for(let j=-6;j<=6;j++){
    box(2.08*j,-11.116,4.037,.086,1.36,.092,steel,.77,7)
    box(2.08*j,-10.415,4.037,.165,.21,.174,gold,1.19,7)
  }
  for(let s of [-1,1])box(0,-11.046+s*.28,4.026,26.996,.061,.059,ice,.63,7)
  for(let s of [-1,1])for(let j=0;j<3;j++){
    const x=s*(7.84+j*2.03)
    box(x,-10.819,1.089,1.87,1.979,3.087,navy,.47,7)
    box(x,-10.768,2.665,1.66,1.47,.06,j%2?pink:gold,.81,7)
    box(x,-10.714,2.736,.09,1.604,.087,navy,.6,7)
    box(x,-9.748,1.087,2.026,.212,3.554,j%2?teal:pink,1.18,7)
  }
}
function gondola(c){
  line([0,0,0],[0,-.314,0],.065,steel,.79)
  box(0,-.341,0,1.396,.206,1.207,c,1.18,7)
  box(0,-.758,0,1.283,.649,1.098,0x783861,.41,7)
  box(0,-.744,.566,1.237,.575,.067,0xffdda6,1.067,7)
  for(let i=-1;i<=1;i++)box(i*.613,-.758,.611,.066,.661,.058,navy,.51,7)
  for(let s of [-1,1])box(s*.638,-.767,0,.043,.519,.941,0xffdfb3,.88,7)
  box(0,-1.299,0,1.371,.469,1.188,c,.87,7)
  box(0,-1.581,0,1.097,.114,1.042,navy,.53,7)
  box(0,-1.44,.602,1.318,.049,.036,ice,1.15,7)
}
function distantShore(){
  // Backdrop runs behind the wheel, beyond the reflecting pool.
  for(let j=-8;j<=9;j++){
    let u=j*5.742,z=range(-12.061,-9.565),h=range(6.6,30.4)
    if(Math.abs(u)<12.21)h*=.39
    const light=pick([pink,gold,teal,0xa77dff])
    range(0,1)
    tower(u,-hub,z,5.726,h,4.92,light,j)
    box(u,h-hub,z,5.87,.134,5.09,light,.913,7)
    if(j%2)box(u-2.456,h*.5-hub,z+2.482,.076,h,.052,light,1.043,7)
    for(let i=0;i<h/1.83;i++)for(let k=0;k<5;k++)if(range(0,1)>=.441){range(0,1);range(0,1)}
  }
  box(0,.27-hub,-6.47,91,.608,1.42,steel,.31,7)
  box(0,.585-hub,-5.733,91,.094,.073,teal,1.048,7)
}
export function ferris(scene,material){
  const root=new Group(),rotor=new Group(),cabins=[]
  root.position.set(50.5,hub,-4)
  root.rotation.y=-PI/2
  root.add(rotor)
  scene.add(root)
  withSeed(572104,()=>{distantShore();base()})
  flush(root,material)
  frame()
  flush(rotor,material)
  // Four shared shell geometries. Each cabin pivots independently to hang upright.
  const bodies=[]
  for(let i=0;i<count;i++){
    const color=i%4
    let car
    if(bodies[color]){
      car=bodies[color].clone()
      rotor.add(car)
    }else{
      gondola([0xff3776,0x46e7f9,0xff993c,0xbe69ff][color])
      car=bodies[color]=flush(rotor,material)
    }
    car.position.set(...polar(radius,i*TAU/count,1.526))
    cabins.push(car)
  }
  return time=>{
    const a=time*TAU/86
    rotor.rotation.z=a
    for(let i=0;i<count;i++)cabins[i].rotation.z=-a+.021*Math.sin(time*2.04+1.733*i)
  }
}
