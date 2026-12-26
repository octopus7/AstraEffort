import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Straight factory infill. Repeat at 4 m in X with finished cuts at +/-2.
// Grade 0, plinth 0.40, cornice 3.50, coping 4.00. Overall depth 0.35 m.
export const view=[.53,.29,1];
export function createProp(){
  const wall=new THREE.Group();
  wall.name='Common bond mill wall';
  let seed=2717;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const stone=(name,color,roughness=.9,metalness=0,extra={})=>new THREE.MeshStandardMaterial({name,color,roughness,metalness,...extra});
  // Grain and runoff share one continuous 4 m projection across the brick faces.
  const tex=document.createElement('canvas');
  tex.width=tex.height=1024;
  const c=tex.getContext('2d');
  c.fillStyle='#fffcf8';c.fillRect(0,0,1024,1024);
  for(let i=0;i<38000;i++){
    c.fillStyle=i%2?'#a47f5f1e':'#8b533817';
    c.fillRect(rand()*1024,rand()*1024,rand()*7,rand()*3);
  }
  for(let i=0;i<360;i++){
    const y=i%4===0?128:960+rand()*64,x=1024*rand(),v=(i%4===0?1:-1)*rand()*200;
    const tint=c.createLinearGradient(x,y,x,y+v);
    tint.addColorStop(0,i%4===0?'#684b341c':'#66593110');tint.addColorStop(1,'#66473400');
    c.fillStyle=tint;c.fillRect(x,y,rand()*16,v);
  }
  for(const u of [192,832])for(let i=0;i<30;i++){
    const x=u+(rand()-.5)*38,dy=20+rand()*146;
    const tint=c.createLinearGradient(x,230,x,230+dy);
    tint.addColorStop(0,'#672b0c31');tint.addColorStop(1,'#672b0c00');
    c.fillStyle=tint;c.fillRect(x,230,rand()*5,dy);
  }
  const weather=new THREE.CanvasTexture(tex); weather.colorSpace=THREE.SRGBColorSpace;
  weather.anisotropy=4;
  const clay=stone('Orange-red pressed brick and dressed limestone',0xffffff,.92,0,{vertexColors:true,map:weather}),
    joint=stone('Recessed warm grey lime mortar',0xa69985),
    iron=stone('Weathered cast iron stars',0x384f50,.55,.53),
    steel=stone('Blacked tie rod shoulders',0x253434,.55,.56),
    nut=stone('Russet iron square nuts',0x8b6240,.5,.52);
  const bins=new Map();
  function add(geo,m,x=0,y=0,z=0,ax=0,ay=0,az=0){
    if(geo.index)geo=geo.toNonIndexed();
    geo.clearGroups();geo.rotateZ(az).rotateX(ax).rotateY(ay).translate(x,y,z);
    if(!bins.has(m))bins.set(m,[]);bins.get(m).push(geo);
  }
  const P=[],C=[],UV=[];
  function tri(a,b,d,col){
    for(const [x,y,z] of [a,b,d]){
      P.push(x,y,z);UV.push(x*.25+.5,y*.25);C.push(col.r,col.g,col.b);
    }
  }
  // Four rough bevels and chipped arrises. Both exposed faces are modelled.
  function course(y,h,w,offset,palette,depth=.151,gap=.01){
    for(let i=0;i<Math.ceil((4+offset)/w);i++){
      const lo=-2+w*i-offset,hi=lo+w;
      if(hi<-1.999||lo>1.999)continue;
      const x0=lo<=-1.999?-2:lo+gap*.48,x1=hi>=1.999?2:hi-gap*.52;
      const y0=y===0?0:y+gap*.45,y1=y+h>=3.999?4:y+h-gap*.55;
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
  add(new THREE.BoxGeometry(3.993,4,.267),joint,0,2,0);
  const brick=[0xa7543c,0xa7543c,0xb05a40,0xa14d38,0xb85e41,0x9e4c38,0xaa5037,0xb45736],
    fire=[0x8e402e,0x914736,0x964934,0x873f31],
    buff=[0xd9c197,0xd3ba93,0xd2b795],granite=[0x867967,0x877a68,0x908371,0x948672];
  course(0,.275,2/3,0,granite,.169,.008);
  course(.275,.125,.8,0,buff,.175,.007);
  for(let j=0;j<31;j++){
    const header=j%6===1;
    course(.4+j/10,.1,header?.125:.25,header?0:(j%2)*.125,j<2?fire:brick);
  }
  course(3.5,.1,.25,.125,fire,.163,.008);
  course(3.6,.2,.1,0,brick,.155,.009);
  course(3.8,.08,.25,0,fire,.166,.008);
  course(3.88,.12,.8,0,buff,.175,.007);
  const surface=new THREE.BufferGeometry();
  for(const [name,arr,stride] of [['position',P,3],['uv',UV,2],['color',C,3]])
    surface.setAttribute(name,new THREE.Float32BufferAttribute(arr,stride));
  surface.computeVertexNormals();add(surface,clay);
  // Exterior wall anchors with return washers on the mill floor side.
  for(const x of [-1.25,1.25]){
    let star=new THREE.Shape(),pi=Math.PI;
    function tip(a,r){return [r*Math.sin(a),r*Math.cos(a)]}
    star.moveTo(...tip(-.081,.153));
    for(let k=0;k<6;k++){
      const a=k*pi/3;
      star.lineTo(...tip(a+.081,.153));
      star.quadraticCurveTo(...tip(a+pi/6,.022),...tip(a+pi/3-.081,.153));
    }
    add(new THREE.ExtrudeGeometry(star,{depth:.009,bevelThickness:.003,bevelSize:.003,bevelSegments:1,curveSegments:4}),iron,x,3.10,.149);
    add(new THREE.CylinderGeometry(.053,.055,.008,16),steel,x,3.10,.161,pi/2);
    add(new THREE.BoxGeometry(.059,.059,.014),nut,x,3.10,.168,0,0,x*.17);
    add(new THREE.BoxGeometry(.156,.156,.012),iron,x,3.10,-.153,0,0,pi/4);
    add(new THREE.CylinderGeometry(.041,.041,.016,6),nut,x,3.10,-.167,pi/2);
  }
  for(const [m,list] of bins){
    const obj=new THREE.Mesh(mergeGeometries(list),m);obj.name=m.name;wall.add(obj);
  }
  return wall;
}
