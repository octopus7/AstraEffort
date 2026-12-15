import {canvas} from './kit.js'
import {bounds,map,pillars,shelters,trees} from './streets.js'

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
    const v=77+Math.floor(random()*17)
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
  for(const [radius,width,col] of [[1,.68,'#2337468a'],[.98,.1,'#9d947b'],[1.02,.12,'#859395']]){
   c.beginPath();c.ellipse(-32,0,40*radius,36*radius,0,0,2*pi)
   c.strokeStyle=col;c.lineWidth=width;c.stroke()
  }
  for(const [x,z] of [...trees,...pillars]){
   box('#2e3a40',x-1,z-1,2,2);box('#636e74',x-.88,z-.88,1.76,1.76)
  }
  // One through street and three north-south roads. Keep mapped bends at the perimeter.
  const roads=map.roads.filter(([s,p])=>s>5&&near(p))
  const junctions=[[-164.5,7],[-32,8],[125.5,9.5]]
  // Every contour winds clockwise so the junctions act as a single road mask.
  function surface(grow){
   const shape=new Path2D()
   for(const [s,p] of roads){
    const r=s/2+grow,dx=p.at(-2)-p[0],dz=p.at(-1)-p[1]
    const horizontal=Math.abs(dx)>Math.abs(dz)
    const ox=horizontal?0:r*Math.sign(dz),oz=horizontal?-r*Math.sign(dx):0
    shape.moveTo(p[0]+ox,p[1]+oz)
    for(let i=2;i<p.length;i+=2)shape.lineTo(p[i]+ox,p[i+1]+oz)
    for(let i=p.length-2;i>=0;i-=2)shape.lineTo(p[i]-ox,p[i+1]-oz)
    shape.closePath()
   }
   for(const [x,half] of junctions)for(const sx of sides)for(const sz of sides){
    if((x===-164.5&&sx<0)||(x===125.5&&sx>0))continue
    const x0=x+sx*(half+grow),z0=sz*(7.5+grow),r=4.2-grow
    shape.moveTo(x0,z0)
    if(sx===sz){shape.lineTo(x0+sx*r,z0);shape.arcTo(x0,z0,x0,z0+sz*r,r)}
    else {shape.lineTo(x0,z0+sz*r);shape.arcTo(x0,z0,x0+sx*r,z0,r)}
    shape.closePath()
   }
   return shape
  }
  const road=surface(0)
  for(const [col,d] of [['#414f5a',1.15],['#747d80',1.02],['#2b353c',.45],['#929b9d',.35],['#303841',.07],['#444a4e',-.04],['#252c38',-.36]]){
   c.fillStyle=col;c.fill(surface(d))
  }
  c.save();c.clip(road)
  function patch(x,z,dx,dz){
   const p=[x+.14,z,x+dx-.32,z,x+dx,z+.23,x+dx-.06,z+dz,x+.35,z+dz-.04,x,z+dz-.25,x+.14,z]
   line('#141c2499',.21,p);face('#303841',p)
  }
  patch(33,-2.5,2.6,3.5);patch(62,-6.9,6,2.3);patch(-23,3,3,2)
  patch(-36,-22,4,7);patch(-102,2.7,7,2);patch(-61,-3,3,5)
  // Sparse branching fractures in the asphalt. These are in world metres.
  function split(x,z,angle,n){
   const p=[x,z]
   for(let i=0;i<n;i++){
    const a=angle+(random()-.5)*1.7,d=.12+random()*.53
    x+=Math.cos(a)*d;z+=Math.sin(a)*d;p.push(x,z)
    if(n>7&&random()<.14)split(x,z,a+.8,4)
   }
   line('#12182194',n>7?.09:.055,p)
  }
  for(let i=0;i<102;i++)split(-153+random()*258,random()*11-5.5,random()*pi*2,6+Math.floor(random()*11))
  function trail(a,b,half){
   for(const side of sides)for(const frac of [.25,.73])for(const wheel of sides){
    const z=side*frac*half+wheel*.8
    line('#11182320',.54,[a,z,b,z])
    line('#10172014',.22,[a,z,b,z],[7.5+random()*4,1+random()*3])
   }
  }
  trail(-164,125,7.5)
  for(const [x,half] of junctions){
   c.save();c.translate(x,0);c.rotate(pi/2);trail(-96,96,half);c.restore()
   for(const sx of sides)for(const sz of sides){
    if((x===-164.5&&sx<0)||(x===125.5&&sx>0))continue
    for(const wheel of sides){
     const u=x+sx*(half*.73+wheel*.8),v=sz*(5.4+wheel*.8)
     c.beginPath();c.moveTo(u,sz*21);c.quadraticCurveTo(u,v,x+sx*21,v)
     c.strokeStyle='#0d152441';c.setLineDash([]);c.lineWidth=.54;c.stroke()
    }
   }
  }
  c.restore()
  // Coordinates in the following helpers run along each street, traffic on the right.
  function lanes(a,b,half){
   for(const d of sides){
    line(yellow,.14,[a,d*.14,b,d*.14])
    const z=d*(half-.55)/2
    const end=half===7.5&&a<14&&b>33&&d>0?14:b
    line(white,.16,[a,z,end,z],[3.2,4.6])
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
  function arrow(x,z,d,turn,only=false){
   c.save();c.translate(x,z);c.rotate(d===1?0:pi)
   if(only){
    c.scale(1,turn)
    face(white,[-2,-.15,.22,-.15,.53,.42,.97,.25,.55,1.21,-.66,.67,.17,.55,.03,.15,-2,.15])
   }else{
    face(white,[-2,-.15,.45,-.15,.28,-.54,2,0,.28,.54,.45,.15,-2,.15])
   }
   if(turn&&!only){
    c.scale(1,turn)
    face(white,[-1.12,0,-.8,0,-.43,.54,-.06,.41,-.01,1.14,-1.03,.88,-.71,.71])
   }
   c.restore()
  }
  function diamond(x,z){
   line(white,.14,[x-1.9,z,x,z-.59,x+1.9,z,x,z+.59,x-1.9,z])
  }
  const crossings=[-144,-80,-48,-12.5,37.5,84,107.5]
  for(const [a,b] of [[-152.75,-44.75],[-19.25,111.25]]){
   let last=a
   for(const x of crossings)if(x>a&&x<b){
    lanes(last,x-3,7.5);last=x+3
   }
   lanes(last,b,7.5);shoulders(a,b,7.5)
   for(const d of sides)tactile(a,12.25*d,b-a)
  }
  for(const x of crossings){
   crossing(x,7.5)
   for(const d of sides)dots(x-.4,d*12.25-.4,.8,.8)
  }
  for(const [x,z] of shelters)for(const d of sides){
   const dir=Math.sign(z),u=x+d*6,v=dir*12.25
   tactile(u,v,Math.abs(z-v),dir*pi/2);tactile(u,z,1,d<0?0:pi)
   dots(u-.4,v-.4,.8,.8);dots(u-.38,z-.38,.76,.76)
  }
  for(const [x,d,only] of [[-127,-1,true],[-63,1,false],[0,-1,false],[96,1,true]]){
   arrow(x,d*1.8,d,-1,only);arrow(x,d*5.18,d,1,only)
  }
  for(const x of [-109,58])for(const d of sides)diamond(x,1.8*d)
  for(const [x,half] of junctions){
   c.save();c.translate(x,0);c.rotate(pi/2)
   lanes(-105,-18,half);lanes(18,105,half)
   if(x!==-32){
    const outer=-Math.sign(x)
    shoulders(-11.7,11.7,half,[outer])
    tactile(-12.25,outer*(half+4.75),24.5)
   }
   for(const d of sides){
    shoulders(d*11.7,d*105,half)
    crossing(d*15,half)
    arrow(-d*27,d*half*.25,d,x===-32||d*x<0?-1:0)
    arrow(-d*27,d*half*.71,d,x===-32||d*x>0?1:0)
    diamond(d*54,-d*half*.25)
    for(const k of sides){
     const edge=k*(half+4.75)
     tactile(d*12.25,edge,88,d<0?pi:0)
     dots(d*15-.4,edge-.4,.8,.8)
     if(x===-32||k*x>0)dots(d*12.25-.4,edge-.4,.8,.8)
    }
   }
   c.restore()
  }
  // The open side of the stopping bay faces the lane.
  box('#9146424d',14,3.13,19,3.69)
  line(yellow,.19,[14,3.13,14,6.82,33,6.82,33,3.13])
  line(yellow,.15,[14,3.13,33,3.13],[1.15,.76])
  c.save();c.translate(16.2,4.95);c.rotate(pi/2);c.scale(.018,.044)
  c.font='900 64px "Malgun Gothic", sans-serif';c.textAlign='center';c.textBaseline='middle'
  c.fillStyle='#dec581';c.fillText('버스',0,0);c.restore()
  for(let x=27.5;x<=29;x+=.44)face('#dfc06b',[x,7.82,x+.19,7.82,x+.55,8.47,x+.36,8.47])
  function lid(x,z,r){
   for(const [size,col] of [[1.14,'#26303a'],[1,'#768086'],[.85,'#28313a']]){
    c.fillStyle=col;c.beginPath();c.arc(x,z,r*size,0,2*pi);c.fill()
   }
   line('#687276',r*.89,[x-r*.6,z,x+r*.6,z],[.073,.103])
  }
  for(const x of [-141,-123,-86,-54,-7,22,44,61.9,91,101]){
   for(const d of sides)lid(x+random()*2,d*(13.6+random()*.8),.42)
   lid(x+random()*3,random()>.5?-2.55:2.55,.48)
  }
  // Encode the road under all markings, including white zebra paint.
  c.save();c.globalCompositeOperation='destination-out';c.fillStyle='#00000080';c.fill(road);c.restore()
 })
}
