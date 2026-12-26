import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Factory gable end. Width 4 m on X, depth 0.35 m, eaves at 4 m.
// Two 30 degree rakes meet 1.15470054 m above the eaves. Z+ is the exterior.
export const view=[.48,.32,1];
export function createProp(){
  const wall=new THREE.Group();
  wall.name='Mill wheel-light gable';
  let seed=44106;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const stone=(name,color,roughness=.9,metalness=0,extra={})=>new THREE.MeshStandardMaterial({name,color,roughness,metalness,...extra});
  // Grain and runoff share one continuous gable-height projection across the brick faces.
  const pi=Math.PI,slope=Math.tan(pi/6),peak=4+2*slope,cy=3.141;
  const tex=document.createElement('canvas');
  tex.width=tex.height=1024;
  const c=tex.getContext('2d');
  c.fillStyle='#fffcf8';c.fillRect(0,0,1024,1024);
  for(let i=0;i<38000;i++){
    c.fillStyle=i%2?'#a47f5f1e':'#8b533817';
    c.fillRect(rand()*1024,rand()*1024,rand()*7,rand()*3);
  }
  for(let i=0;i<360;i++){
    const y=i%4===0?247:960+rand()*64,x=1024*rand(),v=(i%4===0?1:-1)*rand()*200;
    const tint=c.createLinearGradient(x,y,x,y+v);
    tint.addColorStop(0,i%4===0?'#684b341c':'#66593110');tint.addColorStop(1,'#66473400');
    c.fillStyle=tint;c.fillRect(x,y,rand()*16,v);
  }
  for(const u of [304,720])for(let i=0;i<30;i++){
    const x=u+(rand()-.5)*38,dy=20+rand()*146;
    const tint=c.createLinearGradient(x,795,x,795+dy);
    tint.addColorStop(0,'#672b0c31');tint.addColorStop(1,'#672b0c00');
    c.fillStyle=tint;c.fillRect(x,795,rand()*5,dy);
  }
  const weather=new THREE.CanvasTexture(tex); weather.colorSpace=THREE.SRGBColorSpace;
  weather.anisotropy=4;
  const clay=stone('Orange-red pressed brick and dressed limestone',0xffffff,.92,0,{vertexColors:true,map:weather}),
    joint=stone('Recessed warm grey lime mortar',0xa69985),
    iron=stone('Bottle green cast window frame',0x255052,.44,.43),
    steel=stone('Shadowed cast iron reveals',0x263a3b,.54,.36),
    nut=stone('Aged bronze fixings',0xac7542,.51,.55);
  const bins=new Map();
  function add(geo,m,x=0,y=0,z=0,ax=0,ay=0,az=0){
    if(geo.index)geo=geo.toNonIndexed();
    geo.clearGroups();geo.rotateZ(az).rotateX(ax).rotateY(ay).translate(x,y,z);
    if(!bins.has(m))bins.set(m,[]);bins.get(m).push(geo);
  }
  const P=[],C=[],UV=[];
  function tri(a,b,d,col){
    for(const [x,y,z] of [a,b,d]){
      P.push(x,y,z);UV.push(x*.25+.5,y/peak);C.push(col.r,col.g,col.b);
    }
  }
  // Four rough bevels and chipped arrises. Both exposed faces are modelled.
  function course(y,h,w,offset,palette,depth=.151,gap=.01){
    for(let i=0;i<Math.ceil((4+offset)/w);i++){
      const lo=-2+w*i-offset,hi=lo+w;
      if(hi<-1.999||lo>1.999)continue;
      let x0=lo<=-1.999?-2:lo+gap*.48,x1=hi>=1.999?2:hi-gap*.52;
      const y0=y===0?0:y+gap*.45,y1=y+h-gap*.55;
      // Cut every course to the rake and leave a true circular rough opening.
      const end=Math.min(y>=.399&&y<3.899?1.74:2,(peak-y1-.057)/slope);
      x0=Math.max(x0,-end);x1=Math.min(x1,end);
      const dy=Math.max(0,Math.abs((y0+y1)*.5-cy)-h*.5);
      if(dy<.944){
        const cut=Math.sqrt(.944**2-dy**2);
        if(x0+x1<0)x1=Math.min(x1,-cut);else x0=Math.max(x0,cut);
      }
      if(x1-x0<.038)continue;
      const color=new THREE.Color(palette[Math.floor(rand()*palette.length)]).multiplyScalar(.935+rand()*.13);
      const z=depth-(depth<.174?rand()*.004:0);
      const corners=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
      for(const side of [1,-1]){
        const A=corners.map(([x,y])=>[x*side,y,.132*side]), B=[];
        for(let k=0;k<4;k++){
          const [x,y]=corners[k],sx=(k===1||k===2)?-1:1,sy=k>=2?-1:1;
          const wear=.004+rand()*.0035,chip=.002+rand()**4*.012;
          const near=[(x+sx*(wear+chip))*side,y+sy*wear,z*side];
          const far=[(x+sx*wear)*side,y+sy*(wear+chip),z*side];
          if(k%2)B.push(near,far);else B.push(far,near);
        }
        for(let k=0;k<4;k++){
          const j=(k+1)%4,q=2*k+1,next=(q+1)%8;
          const tint=color.clone().multiplyScalar([.82,.95,1.09,.95][k]);
          tri(A[k],A[j],B[next],tint);tri(A[k],B[next],B[q],tint);tri(A[k],B[q],B[q-1],tint);
          // Close only the two module cuts, the remaining bed is in the mortar.
          if(side===1&&((k===1&&x1===2)||(k===3&&x0===-2))){
            const ca=[x0===-2&&k===3?-2:2,A[k][1],-.132],cb=[ca[0],A[j][1],-.132];
            tri(A[k],ca,cb,tint);tri(A[k],cb,A[j],tint);
          }
        }
        for(let k=1;k<7;k++)tri(B[0],B[k],B[k+1],color);
      }
    }
  }
  const core=new THREE.Shape([[-1.996,0],[1.996,0],[1.996,3.896],[0,peak-.104],[-1.996,3.896]].map(v=>new THREE.Vector2(...v)));
  const hole=new THREE.Path();
  hole.absarc(0,cy,.915,0,2*pi,false);core.holes.push(hole);
  add(new THREE.ExtrudeGeometry(core,{depth:.267,bevelEnabled:false,curveSegments:32}),joint,0,0,-.1335);
  const brick=[0xa7543c,0xa7543c,0xb05a40,0xa14d38,0xb85e41,0x9e4c38,0xaa5037,0xb45736],
    fire=[0x8e402e,0x914736,0x964934,0x873f31],
    buff=[0xd9c197,0xd3ba93,0xd2b795],granite=[0x867967,0x877a68,0x908371,0x948672];
  course(0,.275,2/3,0,granite,.169,.008);
  course(.275,.125,.8,0,buff,.175,.007);
  for(let j=0;j<46;j++){
    const header=j%6===1;
    course(.4+j/10,.1,header?.125:.25,header?0:(j%2)*.125,j<2?fire:brick);
  }
  const surface=new THREE.BufferGeometry();
  for(const [name,arr,stride] of [['position',P,3],['uv',UV,2],['color',C,3]])
    surface.setAttribute(name,new THREE.Float32BufferAttribute(arr,stride));
  surface.computeVertexNormals();add(surface,clay);
  const trim=stone('Limestone gable coping',0xe0c698),
    oxide=stone('Pressed red voussoirs',0xa04c34),
    warm=stone('Fireclay arch headers',0xb86645),
    oxblood=stone('Brown glazed engineering brick',0x853e2e),
    patina=stone('Exposed edges of the iron sash',0x4b6c67,.46,.41);
  function quad(pts,depth,m,z=0,b=0){
    const s=new THREE.Shape(pts.map(v=>new THREE.Vector2(...v)));
    const g=new THREE.ExtrudeGeometry(s,{depth:depth-2*b,bevelEnabled:b>0,bevelSegments:1,bevelThickness:b,bevelSize:b});
    add(g,m,0,0,z-depth/2+b);
  }
  function block(x,y,w,h,d,m,z=0,b=.005){
    const a=w/2-b,k=h/2-b;
    quad([[x-a,y-k],[x+a,y-k],[x+a,y+k],[x-a,y+k]],d,m,z,b);
  }
  // Masonry weather course under paired raking caps, with vertical end cuts.
  for(const s of [-1,1]){
    const level=x=>peak-slope*x;
    function rake(x0,x1,top,bottom,d,m){
      quad([[s*x0,level(x0)-top],[s*x1,level(x1)-top],[s*x1,level(x1)-bottom],[s*x0,level(x0)-bottom]],d,m);
    }
    rake(0,2,.009,.258,.306,oxblood);
    rake(0,2,.126,.186,.333,warm);
    for(let i=0;i<4;i++)rake(i/2,(i+1)/2-.002,0,.13,.35,trim);
    function quoin(y,w,h,d,m){
      block(s*(2-w*.5),y,w,h,d,m);
    }
    quoin(.485,.36,.161,.348,oxblood);
    quoin(.621,.36,.109,.35,trim);
    for(let j=0;j<15;j++)quoin(.777+j*.2,j%2?.326:.346,.195,.338,j%2?oxide:warm);
    quoin(3.708,.355,.059,.343,oxblood);
    block(s*1.816,3.811,.36,.14,.35,trim);
  }
  // The masonry arch and the deep, continuous inside lining are separate.
  function ring(inner,outer,depth,m,Z=0,segments=48){
    const path=new THREE.Shape(),opening=new THREE.Path();
    path.absarc(0,0,outer,0,2*pi,false);opening.absarc(0,0,inner,0,2*pi,true);
    path.holes.push(opening);
    add(new THREE.ExtrudeGeometry(path,{depth,bevelEnabled:false,curveSegments:segments/2}),m,0,cy,Z-depth/2);
  }
  ring(.87,1.15,.303,joint);
  ring(.827,.905,.262,steel);
  const polar=(a,r)=>[Math.sin(a)*r,cy+Math.cos(a)*r];
  for(let i=0;i<40;i++){
    const start=(i-.44)*pi/20,end=(i+.44)*pi/20;
    const key=i%10===0,outer=key?1.218:1.152;
    quad([polar(start,.884),polar(start,outer),polar(end,outer),polar(end,.884)],key?.35:.331,key?trim:i%3===0?warm:oxide,0,.0045);
  }
  // Seeded streaks and broken sky reflections on thick opal glass.
  const pane=document.createElement('canvas');pane.width=pane.height=512;
  const sky=pane.getContext('2d'),gradient=sky.createLinearGradient(130,0,384,512);
  gradient.addColorStop(0,'#dce1c1');gradient.addColorStop(.54,'#77aab1');
  gradient.addColorStop(1,'#345966');sky.fillStyle=gradient;sky.fillRect(0,0,512,512);
  for(let j=0;j<16;j++){
    sky.beginPath();sky.moveTo(256,256);sky.arc(256,256,257,j*pi/8,(j+1)*pi/8);
    sky.closePath();sky.fillStyle=rand()>.45?'#f7ffe923':'#1b333e28';sky.fill();
  }
  for(const x of [112,272,338,443,550]){
    sky.beginPath();sky.moveTo(x,0);sky.lineTo(x+rand()*66,0);
    sky.lineTo(x-312,512);sky.lineTo(x-339,512);sky.fillStyle='#eff8ff2d';sky.fill();
  }
  for(let i=0;i<1800;i++){
    sky.fillStyle='#ffebd314';sky.fillRect(rand()*512,rand()*512,1,rand()*16);
  }
  const image=new THREE.CanvasTexture(pane);image.colorSpace=THREE.SRGBColorSpace;
  const glass=stone('Fluted opal glazing',0xffffff,.35,.18,{map:image,side:THREE.DoubleSide});
  add(new THREE.CircleGeometry(.851,64),glass,0,cy,0);
  ring(.795,.852,.151,iron);
  ring(.553,.581,.072,iron);
  ring(.207,.25,.105,iron);
  ring(.186,.21,.115,patina);
  for(let i=0;i<16;i++){
    const a=pi*i/8,inside=i%2?.561:.225;
    const [x,y]=polar(a,(inside+.819)/2);
    add(new THREE.BoxGeometry(i%4?.031:.046,.819-inside,.068),iron,x,y,0,0,0,-a);
    if(i%2===0){
      const [u,v]=polar(a,.824);
      for(const z of [-.079,.079])add(new THREE.CylinderGeometry(.016,.016,.014,6),nut,u,v,z,pi/2);
    }
  }
  // Paired low cast-iron air grilles and stone weather hoods.
  for(const x of [-.79,.79]){
    block(x,.818,.985,.088,.348,trim);
    block(x,1.285,.985,.104,.35,trim);
    block(x,1.048,.86,.387,.312,steel);
    for(const side of [-1,1]){
      const z=side*.162;
      for(let j=-1;j<=1;j++)block(x,1.047+j*.092,.81,.035,.022,patina,z,.002);
      for(let j=-2;j<=2;j++)block(x+j*.194,1.047,.041,.384,.023,iron,z,.002);
    }
  }
  for(const [m,list] of bins){
    const obj=new THREE.Mesh(mergeGeometries(list),m);obj.name=m.name;wall.add(obj);
  }
  return wall;
}
