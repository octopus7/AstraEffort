import { createRequire } from 'node:module'
import { readFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
const require=createRequire(import.meta.url)
export const {createCanvas,loadImage,ImageData,GlobalFonts}=require('@napi-rs/canvas')
const dir=dirname(fileURLToPath(import.meta.url))
process.chdir(dir)
mkdirSync('.cache',{recursive:true})
export const W=1920,H=1080,FPS=30
export const lineup=JSON.parse(readFileSync('cuts.json','utf8'))
const asset=name=>resolve('../../public/assets',name)
if(!GlobalFonts.registerFromPath(asset('jersey-10.woff'),'Arcade'))throw Error('Missing arcade font')
const svg=(name,w,h)=>loadImage(Buffer.from(readFileSync(asset(name),'utf8').replace('<svg ','<svg width="'+w+'" height="'+h+'" ')))
const [logo,bg,heart]=await Promise.all([svg('arcade.svg',1440,160),loadImage(asset('twilight.webp')),svg('heart.svg',110,100)])
const covers=await Promise.all(lineup.map(g=>loadImage(asset(g.title.toLowerCase().replace(' ','-')+'.webp'))))
const clamp=x=>Math.max(0,Math.min(1,x))
const ease=x=>1-(1-clamp(x))**3
const smooth=x=>clamp(x)**2*(3-2*clamp(x))
function pixelBox(c,x,y,w,h,p=6){
  c.beginPath()
  for(const [u,v] of [[2*p,0],[w-2*p,0],[w-2*p,p],[w-p,p],[w-p,2*p],[w,2*p],[w,h-2*p],[w-p,h-2*p],[w-p,h-p],[w-2*p,h-p],[w-2*p,h],[2*p,h],[2*p,h-p],[p,h-p],[p,h-2*p],[0,h-2*p],[0,2*p],[p,2*p],[p,p],[2*p,p]])c.lineTo(x+u,y+v)
  c.closePath()
}
function text(c,s,x,y,size,col,align='center',maxWidth=1800){
  c.font=size+'px Arcade';c.fillStyle=col;c.textBaseline='alphabetic';c.textAlign=align;c.fillText(s,x,y,maxWidth)
}
function vertical(c,y1,y2,...colors){
  const g=c.createLinearGradient(0,y1,0,y2)
  colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col))
  return g
}
function spark(c,x,y,k,col){
  c.fillStyle=col
  for(const [a,b,w,h] of [[-1,-1,3,3],[0,-3,1,7],[-3,0,7,1]])c.fillRect(Math.round(x+a*k),Math.round(y+b*k),k*w,k*h)
}
function masthead(c,t,y,w){
  c.save();c.translate(W/2,y)
  c.shadowColor='#020328';c.shadowBlur=26;c.shadowOffsetY=11
  c.drawImage(logo,-w/2,-w/18,w,w/9)
  c.shadowColor='transparent'
  for(const [x,start] of [[-.465,.36],[.48,.72],[-.097,1.3],[.27,2.15]]){
    const a=Math.sin(clamp((t-start)/.42)*Math.PI)
    if(a>0)spark(c,w*x,-w*.034,Math.round(7*a),'#ffffff')
  }
  c.restore()
}
function headline(c,label,y){
  c.save();c.letterSpacing='6px'
  c.shadowColor='#070727';c.shadowBlur=9;c.shadowOffsetY=4
  text(c,label,960,y,43,'#dfecff')
  const span=Math.ceil(c.measureText(label).width/2)+26
  c.shadowColor='transparent';c.fillStyle='#9ec6ff'
  for(const side of [-1,1]){
    c.fillRect(960+side*span,y-18,side*110,3)
    c.fillRect(960+side*(span+118),y-22,side*11,11)
  }
  c.restore()
}
let seed=55637
const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const stars=Array.from({length:123},()=>[rand()*W,rand()*H,rand(),rand()])
function specks(c,t,intro){
  c.save()
  for(const [x,y,a,b] of stars){
    const s=1+Math.floor(b*4)
    const xx=Math.round((x+15*t*a)%W),yy=Math.round((y+H-t*(intro?65:18)*b)%H)
    c.globalAlpha=(.6+.38*Math.sin(4*t+a*18))*(intro?.65:.83)
    const color=a>.6?'#ffdf8c':'#a4f0ff'
    if(b>.94)spark(c,xx,yy,Math.max(1,Math.round(s*c.globalAlpha)),color)
    else {c.fillStyle=color;c.fillRect(xx,yy,s,s)}
  }
  c.restore()
}
export function opening(c,t,panels){
  c.fillStyle='#060c29';c.fillRect(0,0,W,H)
  for(let i=0;i<5;i++){
    c.save()
    const x=i*384,slide=(1-ease((t+.14-i*.036)/.48))*110*(i%2?-1:1)
    c.beginPath()
    c.moveTo(i?x+78:0,0);c.lineTo(i===4?W:x+384+72,0);c.lineTo(i===4?W:x+384-78,H);c.lineTo(i?x-72:0,H);c.closePath();c.clip()
    c.drawImage(panels[i],x+192-panels[i].width/2,slide-16,panels[i].width,H+32)
    c.fillStyle=vertical(c,0,H,'#02031a10','#04072410','#070931ae','#070b3a0a','#04073254')
    c.fillRect(0,0,W,H)
    c.restore()
    if(i){
      const z=x+75
      c.beginPath();c.strokeStyle=lineup[i].color;c.lineWidth=3
      c.moveTo(z,0);c.lineTo(x-75,H);c.stroke()
    }
  }
  c.fillStyle=vertical(c,190,910,'#01052100','#0206284a','#04072ae0','#03062252','#02052500');c.fillRect(0,190,W,720)
  const s=ease(t/.32)
  c.save();c.translate(960,534);c.scale(1.17-.17*s,1.17-.17*s);c.translate(-960,-534)
  masthead(c,t,500,1300);c.restore()
  c.save()
  c.globalAlpha=ease((t-.16)/.3)
  headline(c,'3D GAME COLLECTION',660+35*(1-c.globalAlpha))
  c.restore()
  specks(c,t,true)
}
function drawCard(g,i){
  const w=264,h=370,s=2,layer=createCanvas(w*s,(h+10)*s),c=layer.getContext('2d')
  c.scale(s,s)
  const box=(x,y,bw,bh,p,col)=>{pixelBox(c,x,y,bw,bh,p);c.fillStyle=col;c.fill()}
  box(0,9,w,h,7,'#030626')
  box(0,0,w,h,7,vertical(c,0,h,g.color,g.edge))
  box(3,3,w-6,h-10,6,'#111633')
  c.save();pixelBox(c,9,9,w-18,w-18,4);c.clip()
  c.imageSmoothingQuality='high';c.drawImage(covers[i],9,9,w-18,w-18);c.restore()
  box(20,20,54,38,4,'#070c2af2')
  text(c,g.id,47,50,36,g.color)
  text(c,g.title,132,305,43,'#050623','center',238)
  text(c,g.title,132,301,43,'white','center',238)
  c.letterSpacing='1.5px'
  text(c,g.genre,i===5?145:132,342,23,g.color,'center',229)
  if(i===5){
    const x=145-Math.ceil(c.measureText(g.genre).width/2)-23
    c.fillStyle=g.color;c.fillRect(x,329,14,11);c.fillRect(x+2,323,10,8)
    c.fillStyle='#111633';c.fillRect(x+4,325,6,4);c.fillRect(x+6,332,2,5)
  }
  return layer
}
const cards=lineup.map(drawCard)
export function closing(c,t){
  c.drawImage(bg,0,0,W,H);specks(c,t,false)
  masthead(c,t,195,1070)
  headline(c,'3D GAME COLLECTION',328)
  for(let i=0;i<6;i++){
    const delay=i*.047,a=ease((t+.09-delay)/.36),x=93+294*i
    const top=411+(1-a)*105
    c.save();c.translate(x,Math.round(top));c.globalAlpha=a
    if(i===5){
      c.shadowColor='#2eacffa8';c.shadowBlur=12+11*smooth(Math.sin(t*3))
    }
    c.drawImage(cards[i],0,0,264,380)
    c.shadowColor='transparent'
    const gleam=clamp((t-.39-.143*i)/.6)
    if(gleam>0&&gleam<1){
      c.save();pixelBox(c,1,1,262,368,7);c.clip()
      c.transform(1,0,-.43,1,gleam*550-100,0)
      c.fillStyle='#ffffff2b';c.fillRect(0,0,65,380)
      c.fillStyle='#ffffff18';c.fillRect(76,0,15,380);c.restore()
    }
    if(i===5&&t>1.35){
      const k=Math.sin(clamp((t-1.35)/.62)*Math.PI)
      if(k>0)spark(c,254,10,Math.round(8*k),'#efffff')
    }
    c.restore()
  }
  for(let i=0;i<3;i++){
    const y=886-18*Math.sin(clamp((t-.58-i*.14)/.34)*Math.PI)
    c.drawImage(heart,940+65*(i-1),y,40,36)
  }
}
export function title(c,t,g){
  if(t<0||t>=3.01)return
  const e=ease((t-.06)/.34),leave=smooth((t-2.66)/.34)
  c.save()
  c.globalAlpha=e*(1-leave)
  const shade=c.createRadialGradient(215,958,80,215,958,840)
  shade.addColorStop(0,'#030627cf');shade.addColorStop(.62,'#04062680');shade.addColorStop(1,'#06093200')
  c.fillStyle=shade;c.fillRect(0,0,1100,H)
  c.translate(Math.round(108-170*(1-e)-95*leave),0)
  const top=743
  c.save();c.transform(1,0,-.16,1,0,top)
  c.fillStyle=g.color;c.fillRect(0,0,80,49);c.fillRect(87,0,10,49);c.fillRect(104,0,6,49)
  c.fillStyle=g.color;c.fillRect(120,22,160,4);c.fillRect(290,18,12,12)
  c.restore()
  text(c,g.id,35,782,48,'#101336')
  const size=125
  c.shadowColor='#07051dc4';c.shadowBlur=24;c.shadowOffsetY=10
  text(c,g.title,0,911,size,'#040721','left',950);c.shadowColor='transparent'
  for(let i=7;i>=0;i--)text(c,g.title,0,902+i,size,i>3?g.edge:i?g.color:'#ffffff','left',950)
  const a=ease((t-.19)/.38)
  c.globalAlpha*=a;c.shadowBlur=12;c.shadowOffsetY=5;c.shadowColor='#000'
  text(c,g.line,3+55*(1-a),967,52,'#ffffff','left',880)
  c.restore()
}
// Pixel columns propagate from the left. Each half ends exactly on a cut.
export function sweep(c,delta,color){
  if(Math.abs(delta)>=.24)return
  c.save()
  const r=delta<0?(delta+.24)/.24:delta/.24,front=-.39+1.8*smooth(r)
  for(let y=0;y<H;y+=36){
    const f=front+.22*(.5-y/H)+.051*Math.sin(y*.49)+.038*Math.sin(y*.16)
    const x=Math.round(W*f/18)*18
    c.fillStyle='#0b113a'
    if(delta<0)c.fillRect(0,y,Math.max(x,0),36)
    else c.fillRect(x,y,Math.max(W-x,0),36)
    c.fillStyle=color;c.fillRect(x-36,y,72,36)
    c.fillStyle='#ffffff';c.fillRect(x-4,y,12,36)
    c.fillStyle=color+'b8';c.fillRect(x-108,y,36,36);c.fillRect(x+72,y,18,36)
  }
  c.restore()
}
