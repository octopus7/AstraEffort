import {CanvasTexture} from 'three'
import {drains} from './street.js'
import {sound,TAU} from './mesh.js'

// Make the three enamel designs together. The edge slots and bolt holes stay dark in the rain.
export function foundry(){
  const tile=384,art=document.createElement('canvas')
  art.width=tile*3;art.height=tile
  const g=art.getContext('2d')
  const steel='#67738c',black='#101322',brass='#fab871',rose='#ff8986',cream='#ffe0ac'
  function paint(fill,line,w){
    if(fill){g.fillStyle=fill;g.fill()}
    if(line){g.lineWidth=w;g.strokeStyle=line;g.stroke()}
  }
  function dot(x,y,r,...colors){
    g.beginPath();g.arc(x,y,r,0,TAU);paint(...colors)
  }
  function path(curve,fill,line=black,w=4){
    const p=new Path2D(curve)
    if(fill){g.fillStyle=fill;g.fill(p)}
    g.lineWidth=w;g.strokeStyle=line;g.stroke(p)
  }
  function around(n,f){
    g.save()
    for(let i=0;i<n;i++){f(i);g.rotate(TAU/n)}
    g.restore()
  }
  function flower(x,y,size){
    g.save();g.translate(x,y);g.scale(size,size)
    around(5,()=>{
      path('M0 0Q-43 -40 -9 -65L0 -56L9 -65Q43 -40 0 0Z',rose)
      path('M0 -12L0 -37',null,cream,3);dot(0,-36,3,cream)
    })
    dot(0,0,12,brass,black,4);dot(0,0,4,black);g.restore()
  }
  for(let i=0;i<3;i++){
    g.save();g.translate((i+.5)*tile,tile/2)
    g.lineCap=g.lineJoin='round'
    // A rolled lip and a recessed ring of slots with three lifting eyes.
    dot(0,0,192,'#090b14')
    for(let [r,c,w] of [[181,steel,9],[177,'#a8b4cd',2],[151,steel,31],[166,'#a3acc5',3],[132,brass,3],[125,steel,3]])dot(0,0,r,null,c,w)
    around(36,j=>{
      if(j%12===0){
        dot(0,-151,12,black);dot(0,-152,9,'#a5acb5')
        path('M-4 -147L4 -156',null,black,4)
      }else{
        for(let [k,c,w] of [[-149,'#b0bfcd',13],[-152,black,14],[-154,'#060812',8]]){
          path('M-5 '+k+'h10',null,c,w)
        }
      }
    })
    dot(0,0,120,'#243954');g.clip()
    for(let y=-118;y<162;y+=30)for(let x=-155+(y%60>1?0:31);x<181;x+=62){
      for(let r=30;r>3;r-=9){
        g.beginPath();g.arc(x,y,r,Math.PI,TAU);paint('#163949',r===30?'#4298ad':'#367887',3)
      }
    }
    if(!i){
      // The café's striped cat and its brass collar bell.
      path('M-73 3L-82 -87L-27 -56Q0 -61 27 -56L82 -87L73 3Q90 68 0 71Q-90 68 -73 3Z',cream,black,8)
      for(let s of [1,-1]){
        g.save();g.scale(s,1)
        path('M45 -48L71 -69L67 -31Z',rose)
        path('M17 7Q31 -14 48 7',null,black,8)
        path('M0 20Q11 42 25 24M47 23L94 12M47 30L96 41',null,black,5)
        path('M12 -54L31 -32L28 -52',black)
        g.restore()
      }
      path('M-9 -55L0 -24L9 -55M-8 14L0 21L8 14Z',black)
      path('M-45 67Q0 81 45 67',null,rose,9)
      dot(0,81,19,brass,black,5);dot(0,86,5,black);path('M-13 77H13')
      flower(-87,-41,.31)
    }else if(i===1){
      // A carp turning in the current.
      path('M40 -5Q88 12 92 -34Q60 -46 40 -5M41 2Q79 29 50 71L29 29Z',rose)
      path('M-53 57C-7 77 78 34 57 -46Q23 -103 -25 -41Q-56 -9 -43 20Q-26 43 -53 57Z',cream,black,6)
      path('M-47 46Q-71 22 -106 23Q-106 61 -71 65Q-76 94 -36 103Q-27 77 -40 55Z',rose)
      path('M-16 -44Q20 -4 55 -31Q27 -99 -16 -44M-22 7Q8 -11 33 27Q19 50 -2 45Z',rose)
      dot(28,-60,9,black);dot(30,-63,3,cream)
      path('M-23 -34Q-71 -30 -85 -3Q-53 15 -20 -7Z',brass)
      for(let j=0;j<3;j++)dot(56-j*16,-82-j*9,7-j,null,cream,3)
      flower(-58,-67,.33)
    }else{
      flower(-25,4,1.16);flower(62,-40,.55);flower(46,62,.42)
      around(13,j=>{if(j%4)dot(0,-105,5,brass)})
    }
    g.restore()
  }
  const texture=new CanvasTexture(art)
  texture.flipY=false;texture.anisotropy=4
  for(const [x,z,id] of drains)sound('runoff',x,.02,z,4.16,id)
  return texture
}
