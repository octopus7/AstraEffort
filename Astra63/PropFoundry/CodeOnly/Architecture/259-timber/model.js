import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// 목골 출입구 벽. Finished module 4.00 X x 3.00 Y x 0.20 Z metres.
// Tile on 4 m centres. Door clear width 1.44 m, arch crown at 2.41 m.
// Centre of the threshold at (0,0,0). Both faces have finished joinery.
export const view = [.396,.177,1];

export function createProp(){
  const result=new THREE.Group();
  result.name='목골 출입구 벽';
  const {PI,sin,cos,min,max,abs}=Math;
  const V=(...p)=>new THREE.Vector3(...p);
  const C=c=>c.isColor?c.clone():new THREE.Color(c);
  const shade=(c,t)=>C(c).multiplyScalar(t);
  const blend=(c,d,t)=>C(c).lerp(C(d),min(1,max(0,t)));
  let seed=259003;
  const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const rand=(a,b)=>a+(b-a)*random();

  function surface(name,w,h,paint){
    const el=document.createElement('canvas');
    el.width=w;el.height=h;
    paint(el.getContext('2d'),w,h);
    const t=new THREE.CanvasTexture(el);
    t.name=name;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
    t.wrapS=t.wrapT=THREE.RepeatWrapping;
    return t;
  }
  const wood=surface('Hewn oak, grain running along the stock',1024,512,(ctx,w,h)=>{
    ctx.fillStyle='#e6ded0';ctx.fillRect(0,0,w,h);
    const knots=[[.26,.18,.051,.046],[.64,.72,.067,.055],[.93,.46,.037,.046],[.094,.905,.041,.031]];
    for(let i=0;i<196;i++){
      const y=random(),start=rand(-.35,.76),end=rand(.27,1.5);
      ctx.beginPath();
      for(let j=0;j<=94;j++){
        const x=start+j/94*end;
        let v=y+.010*sin(8*x+y*16)+.004*sin(22*x+13*y)+.003*cos(10*y+31*x);
        for(const [ox,oy,s,t] of knots){
          const q=((x-ox)/s)**2+((y-oy)/t)**2;
          v+=Math.sign(y-oy)*.074*Math.exp(-q*.68);
        }
        ctx.lineTo(x*w,v*h);
      }
      ctx.strokeStyle=i%3===0?'rgba(255,240,215,.4)':'rgba(73,35,17,'+rand(.045,.236)+')';
      ctx.lineWidth=rand(.6,4.7);ctx.stroke();
    }
    for(const [x,y,s,t] of knots){
      for(let i=4;i>0;i--){
        ctx.beginPath();ctx.ellipse(w*x,h*y,s*w*i*.19,t*h*i*.163,-.04,0,PI*2);
        ctx.fillStyle=i%2?'#99745c':'#d5c1a6';ctx.fill();
      }
      ctx.beginPath();ctx.moveTo(w*x,h*y);
      ctx.lineTo(w*(x+.095),h*(y+.012));ctx.lineTo(w*(x+.021),h*(y+.011));
      ctx.fillStyle='#916753';ctx.fill();
    }
    for(let i=0;i<66;i++){
      const x=rand(-100,w),y=random()*h,span=rand(10,93);
      ctx.beginPath();ctx.moveTo(x,y);
      ctx.quadraticCurveTo(x+span*.42,y-2,x+span,y+rand(-4,2));
      ctx.lineTo(x+span*.54,y+rand(.1,2.5));ctx.fillStyle='rgba(48,30,18,.36)';ctx.fill();
    }
  });
  const lime=surface('Limewash with old brick repairs',1024,768,(ctx,w,h)=>{
    const gradient=ctx.createLinearGradient(0,0,0,h);
    gradient.addColorStop(0,'#faedda');gradient.addColorStop(.53,'#fff8df');gradient.addColorStop(1,'#dbc5a4');
    ctx.fillStyle=gradient;ctx.fillRect(0,0,w,h);
    for(let i=0;i<1900;i++){
      const x=random()*w,y=random()*h,r=rand(1.5,37);
      ctx.fillStyle=i%2?'rgba(155,110,62,.027)':'rgba(255,252,243,.104)';
      ctx.beginPath();ctx.ellipse(x,y,r,r*rand(.16,.84),rand(-.39,.32),0,2*PI);ctx.fill();
    }
    // The thin ochre stain always follows the same plaster to timber seam.
    function age(x1,y1,x2,y2){
      for(let i=0;i<4;i++){
        ctx.lineWidth=(.143+i*.051)*256;ctx.strokeStyle='rgba(113,66,32,.062)';
        ctx.beginPath();ctx.moveTo((2+x1)*256,(3-y1)*256);
        ctx.lineTo((2+x2)*256,(3-y2)*256);ctx.stroke();
      }
    }
    for(const side of [1,-1]){
      for(const [x,y,X,Y] of [[1.913,.3,1.913,2.95],[.811,.25,.811,1.7],[.997,1.62,.997,2.82],
        [.86,1.618,1.95,1.618],[.7,.316,1.94,.316],
        [1.716,.399,1.033,1.542],[1.207,1.70,1.727,2.806]])age(x*side,y,X*side,Y);
    }
    age(-2,2.9,2,2.9);
    function flake(x,y,points){
      ctx.save();ctx.translate((x+2)*256,(3-y)*256);ctx.scale(256,256);
      const shape=()=>{
        ctx.beginPath();for(const p of points)ctx.lineTo(...p);ctx.closePath();
      };
      shape();ctx.lineWidth=.015;ctx.strokeStyle='#ffecc6';ctx.stroke();
      shape();ctx.clip();ctx.fillStyle='#ad9274';ctx.fillRect(-.8,-.8,1.6,1.6);
      for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){
        const x0=i*.22+(j%2)*.105,y0=j*.092;
        ctx.fillStyle=['#bb7452','#c1845c','#9f6249','#d38d5b'][Math.floor(random()*4)];
        ctx.fillRect(x0,y0,.207,.078);
        ctx.fillStyle='#dfad87';ctx.fillRect(x0,y0,.207,.006);
      }
      ctx.restore();
    }
    flake(-1.288,.494,[[-.214,.121],[-.213,.032],[-.181,.019],[-.152,-.045],[-.107,-.052],[-.097,-.108],
      [-.006,-.12],[.048,-.163],[.125,-.148],[.14,-.116],[.235,-.111],[.302,-.054],[.356,-.059],[.418,.135]]);
    flake(1.754,2.033,[[-.125,-.01],[-.126,-.082],[-.055,-.083],[-.016,-.169],[.18,-.229],
      [.167,.078],[.025,.083],[.002,.062],[-.056,.061]]);
    for(const [x,y,s] of [[-1.21,2.795,-1],[1.71,2.069,-1],[-1.161,.59,-1],[1.29,.378,1],[-1.73,1.561,1]]){
      let a=(x+2)*256,b=(3-y)*256;
      ctx.beginPath();ctx.moveTo(a,b);
      for(let i=0;i<7;i++){
        a+=rand(-4,13)*s;b+=rand(4,15)*(y>.8?1:-1);
        ctx.lineTo(a,b);if(i===3){ctx.lineTo(a-12,b+8);ctx.moveTo(a,b);}
      }
      ctx.lineWidth=1.27;ctx.strokeStyle='rgba(96,52,22,.58)';ctx.stroke();
    }
  });

  const all=[];
  function batch(name,options={}){
    const mat=new THREE.MeshStandardMaterial({name,roughness:.8,vertexColors:true,...options});
    const b={mat,p:[],uv:[],c:[],n:[],idx:[]};all.push(b);return b;
  }
  const stock=batch('Bevelled dark oak timbers',{map:wood});
  const plaster=batch('Warm cream lime plaster',{map:lime,roughness:.96});
  const limestone=surface('Riven sediment layers',512,256,(ctx,w,h)=>{
    ctx.fillStyle='#e5e1d7';ctx.fillRect(0,0,w,h);
    for(let i=0;i<560;i++){
      ctx.beginPath();ctx.ellipse(random()*w,random()*h,rand(2,44),rand(.6,5),rand(-.25,.04),0,PI*2);
      ctx.fillStyle=i%2?'rgba(82,64,49,.084)':'rgba(255,247,222,.36)';ctx.fill();
    }
  });
  const stone=batch('Dressed foundation limestone',{roughness:.94,map:limestone});
  const iron=batch('Blackened wrought iron',{metalness:.56,roughness:.49});
  const pins=batch('Hand cut oak dowels',{roughness:.78});
  function push(b,p,n,c,u=0,v=0){
    b.p.push(p.x,p.y,p.z);b.n.push(n.x,n.y,n.z);b.c.push(c.r,c.g,c.b);b.uv.push(u,v);
  }
  function add(mesh,geo,fn){
    const offset=mesh.p.length/3;
    const {position,normal,uv}=geo.attributes;
    for(let i=0;i<position.count;i++){
      const p=V().fromBufferAttribute(position,i),n=V().fromBufferAttribute(normal,i);
      const [c,u=uv.getX(i),v=uv.getY(i)]=fn(p,n);
      push(mesh,p,n,c,u,v);
      if(!geo.index)mesh.idx.push(offset+i);
    }
    if(geo.index)for(const i of geo.index.array)mesh.idx.push(i+offset);
    geo.dispose();
  }
  function block(mesh,x,y,z,w,h,d,fillet,paint){
    const geo=new RoundedBoxGeometry(w,h,d,1,fillet);geo.translate(x,y,z);
    add(mesh,geo,(p,n)=>{
      const t=(p.y-y)/h+.5,edge=1-max(abs(n.x),abs(n.y),abs(n.z));
      return [shade(paint,(.81+.24*t+edge*.34)*(mesh===stone?.963+.045*sin(39*p.x+24*p.y):1)),p.x*.55,p.y*1.3];
    });
  }
  // A continuous plaster infill above the arch. The spring and crown
  // are recessed into the oak rather than filling in the actual opening.
  const outline=new THREE.Shape();
  outline.moveTo(-1.914,.217);outline.lineTo(-.827,.217);outline.lineTo(-.827,1.69);
  for(let i=0;i<=36;i++){
    const a=(1-i/36)*PI;
    outline.lineTo(.827*cos(a),1.69+.827*sin(a));
  }
  outline.lineTo(.827,.217);outline.lineTo(1.914,.217);outline.lineTo(1.914,2.883);
  outline.lineTo(-1.914,2.883);outline.closePath();
  const wall=new THREE.ExtrudeGeometry(outline,{depth:.128,bevelEnabled:false});
  wall.translate(0,0,-.064);add(plaster,wall,p=>[blend(0xdfc69e,0xf2ebd6,p.y*.53),p.x*.25+.5,p.y/3]);

  function quad(b,pts,paints,uv){
    const base=b.p.length/3;
    const n=V().crossVectors(pts[1].clone().sub(pts[0]),pts[3].clone().sub(pts[0])).normalize();
    for(let i=0;i<4;i++)push(b,pts[i],n,paints[i],...uv[i]);
    b.idx.push(base,base+1,base+3,base+1,base+2,base+3);
  }
  // Cut from a shaped section. The same bevel returns around the inside
  // of the three bent timbers at the doorway.
  function oak(samples,width,depth,paint,reveal=false){
    const W=width*.5,D=depth*.5,k=reveal?.029:.012;
    const profile=[[-W+k,D,.99],[W-.012,D,1],[W,D-.012,1.19],[W,-D+.012,.86],
      [W-.012,-D,1.15],[-W+k,-D,1],[-W,-D+k,.79],[-W,D-k,.84]];
    const u=rand(.0,.87),v=rand(.0,.69);
    const path=samples.map(([x,y,dx,dy,s],index)=>{
      const t=index/(samples.length-1);
      const flush=reveal||abs(samples[0][0])>=1.91;
      const worn=flush?0:Math.sin(t*PI)*.0037*sin(index*1.75+u*8);
      return profile.map(([w,z,f])=>({
        pt:V(x+dx*(w+worn),y+dy*(w+worn),z),
        col:shade(paint,f*(.9+.097*sin(t*PI)+.074*cos(9*t+v*5))),
        uv:[u+s*.65,v+w*1.82+z*.64]
      }));
    });
    for(let i=1;i<path.length;i++)for(let j=0;j<8;j++){
      const k=(j+1)%8,ps=[path[i-1][j],path[i][j],path[i][k],path[i-1][k]];
      const b=j===1||j===5?1.37:j===7&&reveal?1.55:j===3||j===7?1.147:1;
      quad(stock,ps.map(p=>p.pt),ps.map(p=>shade(p.col,b)),ps.map(p=>p.uv));
    }
    for(const edge of [0,path.length-1]){
      const ps=path[edge];
      const center=V(samples[edge][0],samples[edge][1],0);
      const origin=[ps[0].pt,ps[1].pt,ps[2].pt];
      const normal=V().crossVectors(origin[1].clone().sub(origin[0]),origin[2].clone().sub(origin[0])).normalize();
      if(edge!==0)normal.negate();
      const base=stock.p.length/3;
      push(stock,center,normal,shade(paint,.75),u,v);
      for(let j=0;j<8;j++){
        push(stock,ps[j].pt,normal,shade(paint,.84),u+profile[j][0],v+profile[j][1]);
        const a=base+j+1,b=base+(j+1)%8+1;
        if(edge!==0)stock.idx.push(base,b,a);else stock.idx.push(base,a,b);
      }
    }
  }
  function beam(x,y,X,Y,w,d,c,cut=false,throat=false){
    const len=Math.hypot(X-x,Y-y),steps=max(2,Math.ceil(len/.23));
    const dx=(X-x)/len,dy=(Y-y)/len;
    const path=[];
    for(let i=0;i<=steps;i++){
      const f=i/steps;
      path.push([x+(X-x)*f,y+(Y-y)*f,cut?-1/dy:-dy,cut?0:dx,len*f]);
    }
    oak(path,w,d,c,throat);
  }
  const beamDark=0x775034,beamWarm=0x865437;
  beam(-2,2.9,2,2.9,.20,.18,beamDark);
  for(const s of [-1,1]){
    block(stone,s*1.35,.119,0,1.294,.237,.148,.004,0x594739);
    const footing=[[.69,.951,0xb1a493],[.951,1.383,0x9b9585],[1.383,1.771,0xbeb19b],[1.771,2,0xada397]];
    for(const [lo,hi,c] of footing){
      const w=hi-lo;
      block(stone,s*(lo+hi)*.5,.123,0,w-.003,.246,rand(.185,.197),.018,c);
    }
    beam(1.912*s,.24,1.912*s,2.80,.176,.177,s>0?beamDark:0x7d4e2e);
    beam(.909*s,.320,1.829*s,.320,.15,.166,beamDark);
    beam(.898*s,1.618,1.831*s,1.618,.153,.174,beamWarm);
    beam(1.716*s,.395,1.033*s,1.541,.124,.149,0x875735,true);
    beam(1.207*s,1.695,1.727*s,2.80,.113,.151,0x7b4d2c,true);
    beam(.997*s,1.694,.997*s,2.80,.13,.167,0x825135);
    if(s>0)beam(.820,1.69,.820,.246,.20,.190,0x955f37,false,true);
    else beam(-.820,.246,-.820,1.69,.20,.190,0x885233,false,true);
    block(stone,s*.82,.265,0,.247,.069,.2,.011,0xb8aa91);
  }
  for(const [a,b,col] of [[PI,PI*.684,0x875130],[PI*.684,PI*.316,0x9a5e34],[PI*.316,0,0x8c5736]]){
    const samples=[];
    for(let i=0;i<=15;i++){
      const q=a+(b-a)*i/15;
      samples.push([.82*cos(q),1.69+.82*sin(q),cos(q),sin(q),.82*(a-q)]);
    }
    oak(samples,.2,.190,col,true);
  }
  block(stone,0,.022,0,1.402,.044,.197,.012,0xbaa998);
  // Riven dowels stand a few millimetres proud of the lap joints.
  function dowel(x,y,base,r,metal=false){
    const material=metal?iron:pins;
    const front=metal?.100:.099;
    const geo=new THREE.CylinderGeometry(r*.847,r,front-base,metal?6:10,1);
    geo.rotateX(PI/2);geo.translate(x,y,(base+front)/2);
    for(const side of [1,-1]){
      const g=geo.clone();
      if(side===-1){g.translate(-x,0,0);g.rotateY(PI);g.translate(x,0,0);}
      add(material,g,(p,n)=>[shade(metal?0x96a39e:0xb17943,.54+.41*abs(n.z)+.091*n.y)]);
    }
    geo.dispose();
  }
  for(const s of [-1,1]){
    for(const [x,y] of [[1.912,.325],[1.912,1.62],[1.912,2.905],[.997,2.906],[1.716,2.909],
      [1.197,1.62],[1.716,.323],[1.026,1.62]]){
      dowel(x*s,y,.080,.0215);
    }
    for(const [x,y] of [[.83,.46],[.83,1.428],[.656,2.198],[.282,2.463]])dowel(s*x,y,.089,.019);
    // Two iron straps hold each arch spring. Keep the finished envelope
    // flush with the opposite face of adjacent house modules.
    for(const side of [-1,1]){
      block(iron,s*.83,1.683,side*.094,.166,.119,.009,.003,0x516061);
      block(iron,s*.83,.338,side*.094,.166,.075,.009,.003,0x5a6360);
    }
    for(const y of [1.707,1.659,.338]){
      for(const x of [.783,.875])dowel(x*s,y,.097,.011,true);
    }
  }
  for(const m of all){
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(m.p,3));
    geo.setAttribute('normal',new THREE.Float32BufferAttribute(m.n,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(m.c,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(m.uv,2));
    geo.setIndex(m.idx);
    const mesh=new THREE.Mesh(geo,m.mat);mesh.name=m.mat.name;result.add(mesh);
  }
  return result;
}
