import {at,box,rod,panel,PI} from './mesh.js'

// Repeat one continuous facade per side. The shader uses normalized coordinates and
// the true tower height for evenly spaced storeys, even on the return walls.
export function tower(x,y,z,w,h,d,accent,k){
  const roof=0x263455,shade=0x141632
  const style=Math.abs(k*11+Math.round(h))%3
  at(x,y,z,0,()=>{
    for(let j=0;j<4;j++){
      at(0,0,0,j*PI/2,()=>panel(0,h*.5,(j%2?w:d)*.5,j%2?d:w,h,-2,h,accent,-1-style*.25))
    }
    box(0,h-.072,0,w+.08,.176,d+.08,shade,.41,7)
    if(k%2===0){
      box(-.04*w,h+.513,0,w*.67,1.019,d*.68,roof,.44,7)
      box(-.04*w,h+1.076,0,w*.69,.119,d*.71,style===2?accent:shade,.664,7)
      for(let i=-1;i<2;i++)box(-.04*w,h+.54+i*.232,d*.34,w*.431,.112,.06,shade,.46,7)
    }
    if(k%3===1||k%3===-2||h>26){
      const top=2.48+.563*(Math.abs(k)%5),x=.19*w
      rod([x,h,0],[x,h+top,0],.09,roof,.37,.038,5,7)
      box(x,h+top,.01,.157,.248,.157,0xff2136,1.42,8)
      for(let j=0;j<3;j++)box(x,h+top-.48-j*.491,0,.68-.11*j,.061,.077,roof,.58,7)
    }
    if(style===0&&h>10){
      box(0,h-1.46,0,w+.051,.06,d+.051,accent,.79,7)
      box(0,h-1.623,0,w+.051,.071,d+.051,accent,.47,7)
    }
  })
}

