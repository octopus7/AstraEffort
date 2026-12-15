import * as T from 'three'
import {canvas} from './kit.js'
import {walk} from './valley.js'

// Two rows per stride. The planted ankle moves back at the belt speed, then the
// knee flexes to bring the shoe forward. Draw the far limbs before the coat.
function poses(){
 const texture=canvas(2048,1024,(c,w,h)=>{
  c.fillStyle='black';c.fillRect(0,0,w,h)
  function oval(x,y,w,h,tilt=0){
   c.beginPath();c.ellipse(x,y,w,h,tilt,0,Math.PI*2);c.fill()
  }
  function stroke(w,x,y,...points){
   c.lineWidth=w;c.beginPath();c.moveTo(x,y)
   for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
   c.stroke()
  }
  c.lineCap=c.lineJoin='round'
  for(let j=0;j<4;j++)for(let i=0;i<64;i++){
   c.save();c.translate((i%32)*64+32,(2*j+Math.floor(i/32))*128+118);c.scale(1,-1)
   const phase=i/64,hip=51.8-1.32*Math.cos(phase*Math.PI*4-.6)
   const coat=j===1,bag=j===2,hat=j===3
   const tone=v=>{c.strokeStyle=c.fillStyle='rgb('+v+','+v+','+v+')'}
   for(const near of [0,1]){
    const t=(phase+near*.5)%1,s=Math.max(0,(t-.5)*2),swing=Math.sin(s*Math.PI)
    const x=t<.5?19-76*t:19-38*Math.cos(s*Math.PI/2)**2
    const y=4+swing*(6.2+4.5*Math.cos(s*Math.PI))
    const h=hip-y,d=Math.hypot(h,x)
    const bend=Math.sqrt(Math.max(0,25.4**2-d*d*.25))/d
    const kneeX=x*.5+h*bend,kneeY=hip-h*.5+x*bend
    tone(near?243:153)
    stroke(coat?6.6:8.4,0,hip,kneeX,kneeY)
    stroke(coat?4.9:6.4,kneeX,kneeY,x,y)
    oval(x+2.95,y-1.49,6.64,2.28,t<.12?.16:-.38*swing)
    if(near){
     tone(241)
     stroke(5.7,2,hip+28,4,hip+38)
     oval(4.4,hip+39.8,5.23,6.8,-.18)
     oval(9.19,hip+39,1.34,1.1)
     if(hat){oval(5,hip+43,5.78,3.75);stroke(1.9,4,hip+43,14,hip+42)}
     if(coat){oval(-1.65,hip+41,3.24,4.8);oval(-4,hip+36,2.91,6.9,-.52)}
     oval(.4,hip+15,bag?9.6:8.7,17,-.083)
     stroke(15,0,hip+12,-.9,hip-1)
     if(coat){
      c.beginPath();c.moveTo(-6,hip+11);c.lineTo(-14,hip-11)
      c.lineTo(9,hip-12);c.lineTo(6,hip+11);c.fill()
     }
     if(bag){stroke(11,-10,hip+21,-12,hip+6);stroke(3,-11,hip+24,1,hip+28)}
     tone(218)
    }
    const a=-Math.cos(t*Math.PI*2)*(hat?.57:.41)
    const ex=1+Math.sin(a)*16,ey=hip+26-Math.cos(a)*16
    const b=a+(hat?.84:.27),wx=ex+Math.sin(b)*14,wy=ey-Math.cos(b)*14
    stroke(6.7,1,hip+26,ex,ey);stroke(4.95,ex,ey,wx,wy)
    oval(wx+.56,wy-1.24,2.3,3.64,b)
    if(near&&j===0){stroke(1.22,wx,wy,wx,wy-6);c.fillRect(wx-8.5,wy-14,17,10)}
   }
   c.restore()
  }
 })
 texture.colorSpace=T.NoColorSpace
 return texture
}

// The film is black between lit pixels. The two colour channels store
// independently tinted and drifting layers of a continuous tree silhouette.
function grove(){
 let seed=43879
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const tex=canvas(2048,192,(c,w,h)=>{
  c.fillStyle='black';c.fillRect(0,0,w,h)
  c.lineCap='round';c.globalCompositeOperation='lighter'
  for(let i=0;i<13;i++){
   const x=(i+.5)*w/13+60*(rand()-.5),high=103+rand()*104
   const ink=i%2?'255,0,0':'0,255,0'
   function branch(x,y,len,a,depth){
    const dx=x+len*Math.sin(a),dy=y-len*Math.cos(a)
    c.strokeStyle='rgba('+ink+',.78)';c.lineWidth=.35+depth**2*.214
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+(dx-x)*.23,y-len*.51,dx,dy);c.stroke()
    if(depth>1){
     for(const sign of [-1,1])branch(dx,dy,len*(.57+rand()*.21),a+sign*(.23+rand()*.68),depth-1)
    }else for(let j=0;j<92;j++){
     const phi=rand()*Math.PI*2,r=rand()**.66*24
     c.fillStyle='rgba('+ink+','+(.08+rand()*.54)+')'
     c.beginPath();c.ellipse(dx+r*Math.sin(phi),dy+r*.86*Math.cos(phi),1+rand()*6,1+rand()*2,phi,0,Math.PI*2);c.fill()
    }
   }
   branch(x,h,high*.41,(rand()-.5)*.36,5)
  }
 })
 tex.wrapS=T.RepeatWrapping;tex.colorSpace=T.NoColorSpace
 return tex
}

export function mediaUniforms(){
 return {walkers:{value:poses()},trees:{value:grove()},clock:{value:0}}
}

// Coordinates are metres along the *inner* face. Integer lane lengths and
// wrapped IDs keep walkers, trees and animation phase continuous at the join.
export const mediaShader=`
uniform sampler2D walkers,trees;
uniform float clock;
const float perimeter=${walk.at(-1).inner.toFixed(5)};
float pedestrian(vec2 uv,float cells,float speed,float lod){
 float size=perimeter/cells;
 float x=uv.x-speed*clock;
 float id=floor(x/size);
 float r=hash(vec2(mod(id,cells),cells));
 float height=1.78+.49*r;
 float offset=(fract(r*93.)-.5)*(size-1.68);
 float dx=(x-(id+.5)*size-offset)*sign(speed);
 vec2 local=vec2(.5+dx*100./(64.*height),(10.+(uv.y-.105)*100./height)/128.);
 if(abs(local.x-.5)>.488||local.y<.018||local.y>.982||r<.116)return 0.;
 float phase=fract(clock*abs(speed)/(.76*height)+r*12.);
 float pose=floor(phase*64.);
 float row=floor(fract(r*31.)*4.)*2.+floor(pose/32.);
 vec2 at=(local+vec2(mod(pose,32.),7.-row))/vec2(32.,8.);
 return textureLod(walkers,at,lod).r;
}
vec3 panorama(float u,float y){
 vec2 p=vec2(u,y-9.66);
 vec2 footprint=fwidth(p);
 float lod=clamp(log2(max(footprint.x,footprint.y)*44.),0.,3.4);
 // 10 mm LED pitch. Integrate the subpixel grid into continuous light as
 // the camera moves away, avoiding moire in the reflection pass.
 vec2 pixel=p*100.;
 vec2 visible=1.-smoothstep(vec2(.24),vec2(.92),footprint*100.);
 vec2 dots=cos(6.283185*pixel)*visible;
 float screen=(1.+.84*dots.x)*(1.+.82*dots.y);
 vec2 uv=p-(fract(pixel+.5)-.5)*visible*.01;
 float x=uv.x/perimeter,h=uv.y/2.8;
 float breeze=sin(6.283185*x*19.+clock*.84);
 float a=texture2D(trees,vec2(x*9.+.0026*h*breeze,h)).r;
 float b=texture2D(trees,vec2(x*8.-.0017*h*breeze,h)).g;
 vec3 forest=vec3(.009,.32,.226)*a+vec3(.016,.61,.245)*b;
 forest*=.75+.25*sin(6.283185*x*13.+clock*.51+h*4.);
 forest+=vec3(.23,.46,.11)*max(a,b)*pow(max(0.,sin(6.283185*x*43.+clock*1.2+h*9.)),9.);
 forest*=1.-smoothstep(.92,1.,h);
 float amber=pedestrian(uv,92.,1.39,lod);
 float coral=pedestrian(uv+vec2(1.2,-.055),41.,-1.08,lod);
 vec3 people=vec3(1.33,.269,.043)*amber+vec3(.97,.164,.065)*coral;
 vec3 light=people+forest*(1.-.84*max(amber,coral));
 float border=smoothstep(0.,max(.018,footprint.y),min(uv.y,2.8-uv.y));
 return light*border*screen;
}
`
