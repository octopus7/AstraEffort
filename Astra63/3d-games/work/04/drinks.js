import {CanvasTexture} from 'three'
import {box,cyl,rod,oval,underside,wrapLabel} from './mesh.js'

export const names=['Neko cola','Wave soda','Green tea','Yuzu fizz','Peach soda','Moon coffee']
export const shades=[0xef3248,0x009fec,0x25936f,0xff9d13,0xf580a4,0x51336b]
const cream='#fff2cd',navy='#251d3c',gold='#ffb63d',green='#287657',silver=0xb6cbe2
// Six original wrap-around prints. Only one canvas is needed for the whole district.
export function labels(){
  const canvas=document.createElement('canvas')
  canvas.width=1152;canvas.height=432
  const g=canvas.getContext('2d')
  const disc=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
  const path=(c,p)=>{g.fillStyle=c;g.fill(new Path2D(p))}
  const text=(w,x,y,size,width,c)=>{
    g.textAlign='center';g.font='900 '+size+'px Arial,sans-serif';g.fillStyle=c;g.fillText(w,x,y,width)
  }
  const leaf=(x,y,a,c)=>{
    g.save();g.translate(x,y);g.rotate(a)
    path(c,'M0 0 Q-32 -25 1 -56 Q20 -31 0 0')
    path('#bdd661','M0 0L-3 -36L4 -9Z')
    g.restore()
  }
  for(let i=0;i<6;i++){
    const base='#'+shades[i].toString(16).padStart(6,'0')
    g.save();g.translate((i%3)*384,Math.floor(i/3)*216)
    g.fillStyle=base;g.fillRect(0,0,384,216)
    g.fillStyle=cream
    for(let y of [6,12,201,207])g.fillRect(0,y,384,2)
    g.globalAlpha=.4
    for(let j=0;j<61;j++)disc(j*139%384,19+j*73%179,j%4+1,cream)
    g.globalAlpha=1
    for(let j=0;j<13;j++)g.fillRect(41,32+j*11,42+(j*11)%19,3)
    for(let j=0;j<22;j++)g.fillRect(289+j*3,117,1+j%2,51)
    g.translate(192,0)
    disc(0,75,49,cream)
    if(!i){
      path(gold,'M-35 75L-32 32L-11 47H11L32 32L35 75Z')
      path('#ff7586','M-28 62L-27 43L-14 57H14L27 43L28 62Z')
      disc(0,78,36,gold)
      for(let s of [-1,1]){
        disc(s*10,91,12,cream);disc(s*15,76,4.5,navy);disc(s*25,85,4,'#ff696d')
      }
      disc(0,86,4,navy)
      path('#c45728','M-14 48L-10 60L-6 48L0 65L6 48L10 60L14 48Q0 38 -14 48')
    }else if(i===1){
      disc(15,57,17,'#fd6442')
      path('#1753c4','M-56 99 Q-27 91 -31 63 Q-26 38 2 52 Q-21 82 12 86 Q45 92 55 68 Q43 121 -4 118 Q-26 117 -56 99')
      path('#59e8fa','M-56 99 Q-26 89 -19 62 Q-20 113 47 92 Q-4 134 -56 99')
    }else if(i===2){
      leaf(0,95,-.94,green);leaf(-1,96,.55,'#24815d');leaf(-1,107,1.17,'#68a446')
    }else if(i===3){
      disc(0,78,36,'#ff7510')
      for(let k=0;k<8;k++){
        const a=k*Math.PI/4
        g.beginPath();g.moveTo(0,78);g.lineTo(37*Math.sin(a),78+37*Math.cos(a))
        g.strokeStyle=cream;g.lineWidth=3;g.stroke()
      }
      leaf(-3,47,1.19,green)
    }else if(i===4){
      leaf(1,63,-.84,green);leaf(0,63,.86,'#74be64')
      path('#fc4473','M0 110 Q-54 87 -34 61 Q-19 44 0 61 Q24 40 37 67 Q42 91 0 110')
      disc(-22,70,7,'#ffae92')
    }else{
      disc(0,75,43,navy);disc(-4,72,32,gold);disc(7,61,28,navy)
      path(cream,'M7 47L12 59L25 59L16 67L20 81L7 74L-6 81L-2 67L-11 59L2 59Z')
    }
    const word=['NEKO','WAVE','TEA','YUZU','PEACH','MOON'][i]
    text(word,1,164,40,114,navy);text(word,0,160,40,114,cream)
    text(['C O L A','S O D A','G R E E N','F I Z Z','S O D A','C O F F E E'][i],0,188,17,97,cream)
    g.restore()
  }
  const map=new CanvasTexture(canvas)
  map.flipY=false;map.anisotropy=4
  return map
}
export function drink(id,detail=false){
  const r=.047,h=id===5?.059:.072
  wrapLabel(r,h*2,id)
  for(let s of [-1,1]){
    rod([0,h*s,0],[0,s*(h+.011),0],r,silver,.49,.04,16)
    cyl(0,s*(h+.011),0,.042,.005,0xeff7ff,.69,.042,16)
    underside(0,s*(h+.013),0,.04,silver,.42,16)
  }
  const y=h+.014
  oval(0,y-.002,0,.042,.004,.042,silver,.45,16,4)
  if(detail){
    oval(0,y+.002,-.017,.014,.002,.012,0x45536f,.28)
    oval(0,y+.003,-.017,.012,.002,.01,0x162139,.27)
  }else box(0,y+.002,.007,.016,.003,.029,silver,.61)
}
export function tab(){
  oval(0,0,.009,.011,.0025,.019,0xf1eff3,.71,14,4)
  oval(0,.002,.015,.006,.0014,.008,0x47576f,.29)
  oval(0,.003,0,.004,.0019,.004,silver,.49)
}

