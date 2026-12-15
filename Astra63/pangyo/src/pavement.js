import {canvas} from './kit.js'
import {bounds,map,shelters,trees,skylight} from './streets.js'
import {outline,pillars} from './valley.js'

// Near field only. One metre is 12 texels. The world origin is the atlas centre.
export function pavement(){
 const ppm=12, sides=[-1,1], pi=Math.PI
 let seed=752
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 return canvas(384*ppm,192*ppm,(c,w,h)=>{
  c.translate(w/2,h/2);c.scale(ppm,ppm)
  function box(col,x,z,dx,dz){
   c.fillStyle=col;c.fillRect(x,z,dx,dz)
  }
  function path(p){
   c.beginPath();c.moveTo(p[0],p[1])
   for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
  }
  function line(col,width,p,dash=[]){
   path(p);c.strokeStyle=col;c.lineWidth=width;c.setLineDash(dash);c.stroke()
  }
  function face(col,p){
   path(p);c.fillStyle=col;c.fill()
  }
  function pattern(width,height,draw){
   const tile=document.createElement('canvas')
   tile.width=width;tile.height=height
   draw(tile.getContext('2d'),width,height)
   const result=c.createPattern(tile,'repeat')
   result.setTransform(new DOMMatrix().scale(1/ppm))
   return result
  }
  // Chips are part of the paint, so the crosswalks and arrows share the same wear.
  function paint(col){
   return pattern(240,240,(g,w,h)=>{
    g.fillStyle=col;g.fillRect(0,0,w,h)
    g.fillStyle='#242b33'
    for(let i=0;i<3800;i++){
     const x=random()*w,y=random()*h
     g.globalAlpha=.1+random()*.62;g.fillRect(x,y,.6+random()*1.9,1)
     if(i%25===0){
      g.globalAlpha*=.43;g.fillRect(x-2,y,random()*13,1+random()*1.8)
     }
    }
   })
  }
  const white=paint('#c5c8c0'),yellow=paint('#d79d45')
  // The shader places the fine joints on an 80 x 50 cm grid.
  const granite=pattern(384,240,(g,w,h)=>{
   for(let z=0;z<h;z+=6)for(let x=0;x<w;x+=9.6){
    const v=98+Math.floor(random()*21)
    g.fillStyle='rgb('+v+','+(v+9)+','+(v+16)+')';g.fillRect(Math.round(x),z,Math.round(x+9.6)-Math.round(x),6)
   }
  })
  box(granite,-192,-96,384,192)
  function near(p){
   const [x,z,u,v]=bounds(p)
   return x<=202&&u>=-202&&z<=106&&v>=-106
  }
  for(const p of map.parks)if(near(p))face('#203e38',p)
  for(const p of map.closed)if(near(p))face('#283d36',p)
  c.lineJoin='round'
  for(const [s,p] of map.roads)if(s<=5&&near(p))line('#7e919422',s,p)
  for(const [,,,p] of map.buildings)if(near(p)){
   line('#37445180',1.68,p);line('#263239',.28,p);face('#22303a',p)
  }
  // Paired bands of darker stone and an inlay below the overhead walkway.
  for(const side of sides){
   for(const z of [10.5,15.5,23.5])box('#1b2d3f54',-157,side*z,273,side*.5)
   for(let x=-152;x<116;x+=12)box('#293a4747',x,side*10,.8,side*17)
  }
  for(const [x,z] of shelters){
   box('#1b2b3855',x-7.2,z-3.5,14.4,7)
   box('#88939454',x-6.4,z-3,12.8,6)
  }
  function grate(a,b,z){
   box('#36424a',a,z-.14,b-a,.28)
   line('#73818a',.17,[a,z,b,z],[.085,.105])
   line('#28323a',.27,[a,z,b,z],[.055,1.15])
  }
  for(const [a,b] of [[-138,-84],[22,96]])for(const d of sides){
   grate(a,b,d*24.4);grate(a,b,d*15.74)
  }
  for(const [x,z] of [[60,14],[89,-14],[-118,-13],[-91,15],[-6,14]]){
   box('#394650',x,z,1.6,1);box('#656d6d',x+.1,z+.1,1.4,.8)
   for(const d of [.2,1.04]){
    box('#343e42',x+d,z+.3,.36,.4)
    line('#748489',.31,[x+d,z+.5,x+d+.36,z+.5],[.06,.092])
   }
  }
  c.setLineDash([])
  line('#2337468a',.68,outline())
  line('#9d947b',.1,outline(-.74))
  line('#859395',.12,outline(.74))
  for(const [x,z] of [...trees,...pillars]){
   box('#2e3a40',x-1,z-1,2,2);box('#636e74',x-.88,z-.88,1.76,1.76)
  }
  // Granite ribbons and pale inlays continue across the entire pedestrian square.
  for(let z=-8;z<=8;z+=4)for(let x=-152;x<114;x+=8){
   box('#cad0cc32',x,z-1.5,4.8,2)
   box('#19283940',x+4.8,z-1.5,3.2,2)
  }
  for(const [x,z,l,d] of [[-154,-7,266,14],[-43.2,-96,22.4,192]]){
   for(const [offset,col] of [[0,'#33454f'],[.22,'#cea572'],[.36,'#50616a'],[.81,'#c4cbc7']]){
    const size=offset===.36?.4:.12
    c.setLineDash([]);c.strokeStyle=col;c.lineWidth=size
    c.strokeRect(x+offset,z+offset,l-offset*2,d-offset*2)
   }
  }
  for(let z=-88;z<=88;z+=8){
   if(Math.abs(z)<22)continue
   for(const d of sides){
    box('#1c30364b',-32+12*d,z,d*10,1)
    box('#d6dad337',-32+12*d,z+1,d*10,1)
   }
  }
  const {x:cx,z:cz,w:sw,d:sd}=skylight
  for(const [r,col] of [[2.75,'#314450'],[2.55,'#838b8f'],[1.6,'#3f4f57'],[1.1,'#c6c6c3'],[.94,'#35424a']]){
   box(col,cx-sw/2-r,cz-sd/2-r,sw+2*r,sd+2*r)
  }
  // Retain the two mapped perimeter roads. No asphalt crosses the block.
  const roads=map.roads.filter(([s,p])=>s>5&&near(p))
  const junctions=[[-164.5,7],[125.5,9.5]]
  function surface(grow){
   const shape=new Path2D()
   for(const [s,p] of roads){
    const r=s/2+grow
    shape.moveTo(p[0]+r,p[1])
    for(let i=2;i<p.length;i+=2)shape.lineTo(p[i]+r,p[i+1])
    for(let i=p.length-2;i>=0;i-=2)shape.lineTo(p[i]-r,p[i+1])
    shape.closePath()
   }
   return shape
  }
  const road=surface(0)
  for(const [col,d] of [['#414f5a',1.15],['#747d80',1.02],['#2b353c',.45],['#929b9d',.35],['#303841',.07],['#444a4e',-.04],['#252c38',-.36]]){
   c.fillStyle=col;c.fill(surface(d))
  }
  // Coordinates below run along each perimeter road.
  function lanes(a,b,half){
   for(const d of sides){
    line(yellow,.14,[a,d*.14,b,d*.14])
    const z=d*(half-.55)/2
    line(white,.16,[a,z,b,z],[3.2,4.6])
   }
   for(let x=a+2;x<b;x+=4.8)box('#f9d97d',x,-.08,.14,.16)
  }
  function shoulders(a,b,half,edges=sides){
   for(const d of edges){
    line('#343f49',.3,[a,d*(half+.23),b,d*(half+.23)],[.07,.98])
    line('#d6d1bc',.13,[a,d*(half-.55),b,d*(half-.55)])
    line('#151d29b0',.08,[a,d*(half-.38),b,d*(half-.38)])
    for(let x=Math.min(a,b)+4;x<Math.max(a,b)-1;x+=12){
     const z=d*(half-.24)
     box('#242931',x-.49,z-.17,.98,.34)
     line('#849095',.28,[x-.4,z,x+.4,z],[.068,.085])
    }
   }
  }
  function dots(x,z,dx,dz){
   box('#a87831',x,z,dx,dz)
   for(let v=.1;v<dz;v+=.2)line('#f6c460',.113,[x+.05,z+v,x+dx,z+v],[.107,.093])
  }
  function tactile(x,z,l,angle=0){
   c.save();c.translate(x,z);c.rotate(angle)
   box('#765633',0,-.23,l,.46);box('#ba8839',0,-.19,l,.38)
   for(const dz of [-.095,.095])line('#f4bf5e',.09,[0,dz,l,dz])
   line('#634c26',.4,[0,0,l,0],[.057,.343]);c.restore()
  }
  function crossing(x,half,width=5){
   const n=Math.round(half*2)
   for(let i=0;i<n;i++){
    const z=((i+.5)/n*2-1)*(half-.3)
    box(white,x-width*.5,z-.26,width,.52)
    for(let j=0;j<6;j++)box('#232c3955',x+(random()-.5)*width,z+random()*.58-.3,.13+random()*.57,.07)
   }
   for(const d of sides){
    const stop=x-d*(width/2+1.35)
    line(white,.46,[stop,.22*d,stop,d*(half-.51)])
    dots(x-1,d*(half+1.28)-.3,2,.6)
    tactile(x,d*(half+1.3),3.45,d*pi/2)
   }
  }
  for(const [x,half] of junctions){
   c.save();c.translate(x,0);c.rotate(pi/2)
   lanes(-97,-4,half);lanes(4,97,half);shoulders(-97,97,half);crossing(0,half)
   for(const d of sides)tactile(-96,d*(half+4.75),192)
   c.restore()
  }
  for(const d of sides){
   tactile(-154,12.25*d,267)
   tactile(-32+d*14.4,-96,192,pi/2)
   for(const k of sides)dots(-32+d*14.4-.4,12.25*k-.4,.8,.8)
  }
  for(const [x,z] of shelters)for(const d of sides){
   const dir=Math.sign(z),u=x+d*6,v=dir*12.25
   tactile(u,v,Math.abs(z-v),dir*pi/2);tactile(u,z,1,d<0?0:pi)
   dots(u-.4,v-.4,.8,.8);dots(u-.38,z-.38,.76,.76)
  }
  function lid(x,z,r){
   for(const [size,col] of [[1.14,'#26303a'],[1,'#768086'],[.85,'#28313a']]){
    c.fillStyle=col;c.beginPath();c.arc(x,z,r*size,0,2*pi);c.fill()
   }
   line('#687276',r*.89,[x-r*.6,z,x+r*.6,z],[.073,.103])
  }
  for(const x of [-141,-123,-86,-54,-7,22,44,61.9,91,101]){
   for(const d of sides)lid(x+random()*2,d*(13.6+random()*.8),.42)
  }
  // Encode the road under all markings, including white zebra paint.
  c.save();c.globalCompositeOperation='destination-out';c.fillStyle='#00000080';c.fill(road);c.restore()
 })
}
