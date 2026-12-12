import {DataTexture,NearestFilter,LinearMipmapLinearFilter} from 'three'

// One tiny strip of three original pixel scenes. The bottom 26 rows hold the marquees.
// Rows are numbered from the top, both for artwork and for the screen shader.
const W=104,H=76,S=3*W
const colors=[
  '0a0c27','1b1b4c','342464','572c8b','9341ad','eb427e','ff709c','ffb548',
  'fff1a7','fffcf3','66f6f7','15cce6','2682c9','1a4294','6168ee','ba9cfb',
  'c0205f','ff572f','931f58','ff9446','2fcdac','0c928f','096278','174668'
].map(hex=>0xff000000|+('0x'+hex.slice(4)+hex.slice(2,4)+hex.slice(0,2)))
const {sin,cos,floor,round,sqrt}=Math
const letters={
  A:'7e0909097e',B:'7f49494936',C:'3e41414122',D:'7f4141413e',I:'41417f4141',K:'7f08142241',
  N:'7f0204087f',O:'3e4141413e',R:'7f09192946',S:'2649494932',T:'01017f0101',U:'3f4040403f',Y:'0304780403'
}
export function arcadeScreens(){
  const pixels=new Uint32Array(S*(H+26))
  const texture=new DataTexture(new Uint8Array(pixels.buffer),S,H+26)
  texture.magFilter=NearestFilter
  texture.minFilter=LinearMipmapLinearFilter
  texture.generateMipmaps=true
  let offset=0
  function rect(x,y,w,h,c){
    x=round(x);y=round(y)
    const x1=Math.max(0,x),x2=Math.min(W,x+w)
    if(x1>=x2)return
    const end=Math.min(H+26-offsetY,y+h)
    for(let j=Math.max(0,y);j<end;j++){
      const i=j*S+offset
      pixels.fill(colors[c],i+x1,i+x2)
    }
  }
  function oval(x,y,w,h,c){
    for(let j=-h;j<=h;j++){
      const r=round(w*sqrt(1-j*j/((h+.32)**2)))
      rect(x-r,y+j,2*r+1,1,c)
    }
  }
  const star=(x,y,c=8,r=2)=>{
    rect(x-r,y,2*r+1,1,c);rect(x,y-r,1,2*r+1,c);rect(x,y,1,1,9)
  }
  let offsetY=H // clip animated rows away from the signs
  function marquee(name,col,base){
    rect(0,0,W,26,0)
    for(let s of [0,1]){
      rect(1,1+23*s,102,1,col)
      for(let j=0;j<3;j++)rect(1+2*j,2+20*s+(s?-j:j),102-4*j,1,base)
    }
    let x=(W-12*name.length+8)/2
    for(const letter of name){
      if(letter===' '){x+=6;continue}
      for(let d of [1,0])for(let i=0;i<5;i++){
        let bits=parseInt(letters[letter].slice(2*i,2*i+2),16)
        for(let j=0;j<7;j++)if(bits>>j&1)rect(x+i*2+d,6+j*2+d,2,2,d?2:j<3?9:col)
      }
      x+=12
    }
    star(4,13,col);star(99,13,col)
  }
  for(let i=0;i<3;i++){
    offset=H*S+i*W
    marquee(['DUSK RUN','STAR CAT','KOI BAY'][i],[6,10,7][i],[18,13,16][i])
  }
  function sunset(t,hit){
    for(let j=0;j<6;j++)rect(0,j*7,W,7,[2,3,4,5,6,7][j])
    for(let i=0;i<21;i++)rect((i*37+floor(t*3))%104,i*11%21,1,1,8)
    for(let j=-18;j<=17;j++){
      let r=round(sqrt(337-j*j))
      if(j<0||j%4!==3)rect(52-r,24+j,r*2+1,1,j<-6?8:j<0?7:j<7?19:6)
    }
    for(let i=0;i<W;i++){
      const y=round(32+sin(i*.29+t*.41)*2.2+7*sin(i*.10-3)+sin(i*.75)*.6)
      rect(i,y,1,42-y,3);rect(i,y,1,1,4)
    }
    for(let i=0;i<21;i++){
      const x=(i*5+floor(t*5))%105,h=(i*7%11)+3
      if(x<29||x>73){
        rect(x-2,42-h,5,h,1)
        for(let j=1;j<h-1;j+=3)rect(x,42-h+j,2,1,i%2?5:11)
      }
    }
    rect(0,42,W,34,0)
    for(let j=0;j<34;j++){
      const k=j+3,r=round(1.7*k),x=round(52+8*sin(t*.94)*(1-j/34)**2),mark=(116/k+t*3)%2>1
      rect(0,j+42,W,1,mark?2:3)
      rect(x-r,j+42,2*r,1,1)
      for(let s of [-1,1]){
        rect(x+s*r-1,j+42,2,1,mark?5:6)
        if(mark)rect(x+s*round(k*.69),j+42,1+(j>>4),1,10)
      }
    }
    for(let s of [-1,1])for(let j=0;j<3;j++){
      const k=((j/3+t*.556)%1)**2,x=52+s*(12+48*k),y=42+24*k,h=4+floor(k*44)
      rect(x,y-h,1+floor(2*k),h,0)
      rect(x-(s>0?3:0),y-h,4,2,10)
    }
    const x=round(52+sin(t*.94)*11)
    rect(x-19,67,39,3,0)
    for(let s of [-1,1]){
      rect(x+s*14-3,61,7,7,0)
      rect(x+s*14-2,69,5,hit?7:3,hit?10:16)
      rect(x+s*14-1,69,3,hit?4:2,hit?9:5)
    }
    for(let j=0;j<7;j++){
      rect(x-10-j,49+j,21+2*j,1,6)
      if(j>0)rect(x-8-j,49+j,17+2*j,1,j<=2?14:2)
    }
    rect(x-18,55,37,10,16);rect(x-19,56,39,2,6);rect(x-18,59,37,5,0)
    for(let s of [-1,1])for(let i=0;i<3;i++){
      const u=x+s*(8+i*4)
      rect(u-1,60,3,3,17);rect(u-1,61,3,1,8)
    }
    rect(x-3,61,7,3,9);rect(x-15,65,31,1,5)
  }
  function orbit(t,hit){
    rect(0,0,W,H,1)
    for(let j=0;j<5;j++)rect(0,46+j*6,W,6,[13,3,14,4,5][j])
    for(let i=0;i<66;i++){
      const x=103-((i*37+floor(t*(i%3+1)*7))%104),y=(i*17)%63
      if(i%8===2)star(x,y,i%4?10:8,sin(i+t*3)>0?2:1)
      else rect(x,y,1+(i%3===1),1,[14,9,11][i%3])
    }
    // A striped planet and the part of its ring which passes in front.
    oval(84,16,10,10,5);oval(82,14,8,8,6)
    for(let j=-16;j<=16;j++){
      const y=16-.32*j
      if(Math.abs(j)>9)rect(84+j,y-3,1,1,7)
      rect(84+j,y+3,1,2,8)
    }
    oval(17,22,7,7,8);oval(20,19,6,6,1)
    const x=round(49+sin(t*1.33)*7),y=round(34+3*sin(t*3.1))
    // Bubble canopy and thruster trail.
    for(let i=-2;i<=2;i++)rect(x+5*i-1,y+18,3,6+round(3*cos(15*t+i)),i%2?11:8)
    oval(x,y,22,21,10);oval(x,y,21,20,13);oval(x,y-1,19,18,12)
    const h=y-4
    for(let s of [-1,1])for(let j=0;j<10;j++){
      const u=x+s*(12-floor(j*.33))
      rect(u-2-floor(j*.55),h-12+j,4+2*floor(j*.55),1,0)
      if(j>1)rect(u-1-floor(j*.55),h-12+j,2+2*floor(j*.55),1,j>4?6:7)
    }
    oval(x,h+3,16,11,0);oval(x,h+3,15,10,7)
    for(let i=-1;i<=1;i++)rect(x+i*5-1,h-7+(i?1:0),3,i?4:5,17)
    oval(x,h+10,12,5,9)
    for(let s of [-1,1]){
      const u=x+s*7
      if(t%3.6>.16){
        rect(u-2,h,5,6,0);rect(u-1,h+1,2,2,9)
      }else rect(u-2,h+3,4,1,0)
      rect(x+s*11-2,h+6,4,2,5)
      rect(x+s*2-1,h+8,3,1,0)
      rect(x+s*4,h+7,1,1,0)
    }
    rect(x-1,h+6,3,2,0)
    oval(x,y+15,26,6,0);oval(x,y+15,25,5,12)
    rect(x-23,y+12,47,4,10)
    for(let i=0;i<5;i++)rect(x-19+9*i,y+13,3,2,(i+floor(t*9))%5===0||hit?9:3)
    rect(x-18,y-9,2,4,9);rect(x-16,y-12,2,3,9)
    if(hit){
      rect(x+24,y-3,13,4,5)
      for(let j=0;j<6;j++)rect(x+24+j,y+j,13-2*j,1,5)
      rect(x+25,y-5,4,2,6);rect(x+32,y-5,4,2,6)
      rect(x+26,y-4,2,2,9)
    }
  }
  function pond(t,hit){
    for(let j=0;j<10;j++)rect(0,j*8,W,8,[11,12,12,13,13,13,1,1,2,3][j])
    for(let i=0;i<31;i++){
      const x=(i*31+floor(6*t))%114-10,y=(i*11)%16
      rect(x,y,4+i%9,1,i%2?10:11)
    }
    for(let j=0;j<12;j++){
      const x=j*9-1
      oval(x,73,8,5+j%4,0)
      for(let i=0;i<5+round(3*sin(j*2));i++){
        rect(x+3*sin(t*2+i*.5+j),70-3*i,4,4,22)
        rect(x+4*sin(t*2+i*.5+j)+2,70-3*i,2,2,20)
      }
    }
    for(let i=0;i<11;i++){
      const x=i*41%100+2*sin(t*3+i),y=68-(i*19+t*12)%66
      oval(x,y,2,2,11);oval(x,y,1,1,13);rect(x-1,y-1,1,1,9)
    }
    const x=round(46+9*sin(t*.95)),y=round(37+5*cos(t*2.5))
    for(let i=0;i<20;i++){
      const a=x-20-i,b=y+sin(t*6+i*.1)*i*.42
      for(let s of [-1,1])rect(a,b+s*.39*i-3,1,7,i>13?8:17)
    }
    oval(x-4,y-9,12,6,19);oval(x-4,y+10,12,6,19)
    oval(x,y,24,13,0);oval(x,y,23,12,15);oval(x+1,y-1,22,11,9)
    oval(x+12,y-3,9,8,17);oval(x-2,y-6,7,6,17)
    oval(x-14,y,6,8,17);oval(x+4,y+6,4,3,19)
    for(let i=0;i<3;i++)rect(x-17+i*5,y-2,2,3,7)
    oval(x+16,y-2,4,4,8);oval(x+16,y-2,3,3,0);rect(x+16,y-4,2,2,9)
    rect(x+20,y+3,4,1,18)
    oval(x-3,y+4,8,4,7);rect(x-11,y+5,12,1,17)
    for(let i=0;i<3;i++){
      const u=(t*.87+i/3)%1,r=hit?4:3,a=x+27+u*9,b=y+2-27*u
      oval(a,b,r,r,hit?8:10);oval(a,b,r-1,r-1,13);rect(a-1,b-2,2,1,9)
    }
  }
  offsetY=26
  let last=-1
  function update(time,audio){
    const t=audio.ctx?.currentTime??time
    if(t>=last&&t-last<(audio.inArcade?.046:.33))return
    last=t
    for(let i=0;i<3;i++){
      offset=i*W
      const age=t-audio.beats[i]
      ;[sunset,orbit,pond][i](time,age>=0&&age<.64)
    }
    texture.needsUpdate=true
  }
  return {texture,update}
}
