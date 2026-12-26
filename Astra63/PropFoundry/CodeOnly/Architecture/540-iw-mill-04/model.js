import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[1,.385,.445];

// One 4 m firebreak between neighbouring factory roof bays. Place the centre
// on a bay division. The .35 m wall follows the roof from Z=+2, Y=0 at the
// eave to Z=-2, Y=2.3094 at the ridge. Both masonry ends are flush to the bay.
export function createProp(){
  const root=new THREE.Group();
  root.name='Stepped roof fire wall';
  const wall=new THREE.Group();wall.name='Bonded brick parapet and weathering';
  wall.rotation.y=Math.PI/2;wall.position.z=2;root.add(wall);
  const slope=Math.tan(Math.PI/6), batches=new Map();
  let seed=540319;
  function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
  function firedGrain(){
    if(typeof document==='undefined')return null;
    const el=document.createElement('canvas');el.width=el.height=256;
    const ctx=el.getContext('2d'),img=ctx.createImageData(256,256);
    for(let y=0;y<256;y++)for(let x=0;x<256;x++){
      const j=(y*256+x)*4,k=236+Math.sin(x*.072+Math.sin(y*.06))*5+random()*19;
      img.data[j]=k;img.data[j+1]=k;img.data[j+2]=k;img.data[j+3]=255;
    }
    ctx.putImageData(img,0,0);
    for(let i=0;i<2100;i++){
      const x=random()*256,y=random()*256;
      ctx.fillStyle=i%3?'rgba(65,52,37,.21)':'rgba(255,247,221,.47)';
      ctx.fillRect(x,y,random()**2*2.6+.28,random()*1.72+.3);
    }
    const tex=new THREE.CanvasTexture(el);tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
    tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;return tex;
  }
  const grain=firedGrain();
  function surface(name,color,metalness,roughness,map=null){
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness,map,vertexColors:true});
  }
  const brick=surface('Weathered red stock brick',0xa7543c,.025,.76,grain);
  const pointing=surface('Recessed lime mortar',0xb7a18b,.01,.94,grain);
  const granite=surface('Warm grey dressed granite',0x998f80,.035,.75,grain);
  const header=surface('Hard fired ironstone headers',0x724033,.045,.62,grain);
  const arris=surface('Pale cut stone mouldings',0xc1af92,.02,.68,grain);
  const flash=surface('Weathered copper apron',0x48756d,.52,.54);
  const hem=surface('Rubbed copper folds',0x72968a,.52,.42);
  const oxide=surface('Red bronze oxide seams',0x78472e,.55,.53);
  const iron=surface('Black green cast iron tie plates',0x244449,.58,.39);
  const brass=surface('Aged bronze tie nuts',0xbb7840,.64,.38);
  const black=surface('Oiled black iron bolt',0x384249,.71,.33);
  // Work in elevation coordinates, X being the horizontal run up to the ridge.
  function append(geo,mat,tint=0xffffff){
    const g=geo.index?geo.toNonIndexed():geo;
    const a=g.attributes.position,n=g.attributes.normal,c=new THREE.Color(tint),colors=[],uv=[];
    const shift=random(),shift2=random();
    for(let i=0;i<a.count;i++){
      const x=a.getX(i),y=a.getY(i),z=a.getZ(i);
      const nx=Math.abs(n.getX(i)),ny=Math.abs(n.getY(i)),nz=Math.abs(n.getZ(i));
      const grainShade=.032*Math.sin(13*x+9*y)+.035*Math.sin(7*x-12*y+3*z);
      const wear=mat===brick||mat===header||mat===granite;
      const k=wear?1+grainShade+(Math.max(nx,ny,nz)<.98?.13:0)-
        .23*Math.max(0,1-(y-x*slope)*2.4):1;
      colors.push(c.r*k,c.g*k,c.b*k);
      if(nx>=ny&&nx>=nz)uv.push(z*1.5+shift,y*1.5+shift2);
      else if(ny>=nz)uv.push(x*1.5+shift,z*1.5+shift2);
      else uv.push(x*1.5+shift,y*1.5+shift2);
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.clearGroups();
    if(!batches.has(mat))batches.set(mat,[]);batches.get(mat).push(g);
  }
  function profile(points,lo,hi,b,mat,tint){
    const s=new THREE.Shape();s.moveTo(...points[0]);
    for(let i=1;i<points.length;i++)s.lineTo(...points[i]);s.closePath();
    const g=new THREE.ExtrudeGeometry(s,{depth:hi-lo-2*b,bevelEnabled:b>0,
      bevelSize:b,bevelThickness:b,bevelSegments:1,curveSegments:4});
    g.translate(0,0,lo+b);append(g,mat,tint);
  }
  function cutStone(x1,x2,y1,y2,half,b,m,tint){
    profile([[x1+b,y1+b],[x2-b,y1+b],[x2-b,y2-b],[x1+b,y2-b]],-half,half,b,m,tint);
  }
  // Clip each course independently to give the exposed underside a clean rake.
  function rake(points,b){
    const out=[];
    for(let i=0;i<points.length;i++){
      const p=points[i],q=points[(i+1)%points.length];
      const a=p[1]-p[0]*slope-b,d=q[1]-q[0]*slope-b;
      if(a>=0)out.push(p);
      if(a*d<0){const t=a/(a-d);out.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]);}
    }
    return out;
  }
  const colors=[0xfff8ef,0xf5d0c2,0xe6d4d0,0xfff5dd,0xffe1c7,0xc5aca2,0xfff7f0,0xebf3ec,0xd5c3b9];
  function course(x0,x1,row,lo,hi,edge,tie,odd){
    const y0=row*.125+.005,y1=y0+.115,step=tie?.125:.25;
    let x=x0;
    while(x<x1-.001){
      const next=Math.min(x1,x+((x===x0&&odd&&!tie)?.125:step));
      const b=.005,ax=x+b+(x===0?0:.005),bx=next-b-(next===4?0:.005);
      const points=rake([[ax,y0+b],[bx,y0+b],[bx,y1-b],[ax,y1-b]],b*1.16);
      if(points.length>=3&&Math.abs(THREE.ShapeUtils.area(points.map(p=>new THREE.Vector2(...p))))>.00015){
        const off=.0015*(random()-.5)+(edge?.011:0);
        profile(points,lo-off,hi+off,b,edge?header:brick,colors[Math.floor(random()*colors.length)]);
      }
      x=next;
    }
  }
  const steps=[[0,.5,13,true],[.5,1.25,12,false],[1.25,2,15,false],
    [2,2.75,19,false],[2.75,3.5,22,false],[3.5,4,28,true]];
  for(let i=1;i<steps.length;i++){
    const x=steps[i][0],h=Math.min(steps[i][2],steps[i-1][2])*.125;
    profile([[x-.015,(x-.015)*slope],[x+.015,(x+.015)*slope],
      [x+.015,h],[x-.015,h]],-.163,.163,0,pointing);
  }
  for(const [a,b,rows,pier] of steps){
    const h=rows*.125,r=pier?.25:.175;
    profile([[a+.012,(a+.012)*slope],[b-.012,(b-.012)*slope],
      [b-.012,h],[a+.012,h]],-r+.011,r-.011,0,pointing);
    for(let row=Math.floor(a*slope/.125);row<rows;row++){
      const edge=row===rows-1;
      if(pier){
        // Return the bond around the street and ridge faces of each end pier.
        const widths=row%2===0?[-.25,0,.25]:[-.25,-.125,.125,.25];
        for(let j=0;j<widths.length-1;j++){
          course(a,b,row,widths[j]+(j?.004:0),widths[j+1]-(j===widths.length-2?0:.004),edge,edge,row%2);
        }
      }else course(a,b,row,-r,r,edge,edge||row%6===2,row%2);
    }
    // Header bed, a narrow projecting drip, and a two-sided chamfered coping.
    const x0=a+.003,x1=b-.003;
    cutStone(x0,x1,h-.006,h+.037,r+.029,.006,granite,0xb8b1ab);
    cutStone(x0,x1,h+.031,h+.074,r+.043,.009,arris,0xe0d6c5);
    cutStone(x0,x1,h+.07,h+.168,r+.058,.018,granite,0xfffbef);
    const start=x0+.017,end=x1-.017;
    const roof=new THREE.Shape();
    roof.moveTo(-r-.04,h+.16);roof.lineTo(0,h+.216);
    roof.lineTo(r+.04,h+.16);roof.closePath();
    const crown=new THREE.ExtrudeGeometry(roof,{depth:end-start,bevelEnabled:false});
    crown.rotateY(Math.PI/2);crown.translate(start,0,0);append(crown,granite,0xfffbef);
    if(pier){
      cutStone(x0,x1,h-.289,h-.235,r+.022,.011,granite,0xbfaf98);
      cutStone(x0,x1,h-.247,h-.211,r+.032,.008,arris,0xe1d7c1);
    }
  }
  // Folded sheet on each roof pitch. Each section also has two capped ends.
  function apron(a,b,side,r,section,m){
    const s=new THREE.Shape();
    s.moveTo(...section[0]);for(let i=1;i<section.length;i++)s.lineTo(...section[i]);s.closePath();
    const g=new THREE.ExtrudeGeometry(s,{depth:b-a,bevelEnabled:false});
    const p=g.attributes.position;
    for(let i=0;i<p.count;i++){
      const x=a+p.getZ(i),y=slope*x+p.getY(i),z=side*(r+p.getX(i));
      p.setXYZ(i,x,y,z);
    }
    // (local width, rise, run) -> (run, rise, width) reverses the front faces.
    if(side>0){
      const v=new THREE.Vector3();
      for(let i=0;i<p.count;i+=3){
        v.fromBufferAttribute(p,i);
        p.setXYZ(i,p.getX(i+1),p.getY(i+1),p.getZ(i+1));p.setXYZ(i+1,v.x,v.y,v.z);
      }
    }
    g.computeVertexNormals();append(g,m);
  }
  function cylinder(x,y,z,r1,r2,length,mat,n=12,front=false){
    const g=new THREE.CylinderGeometry(r1,r2,length,n);
    if(front)g.rotateZ(Math.PI/2);else g.rotateX(Math.PI/2);
    g.translate(x,y,z);append(g,mat);
  }
  for(const [a,b,r] of [[0,.5,.25],[.5,3.5,.175],[3.5,4,.25]]){
    for(const sign of [1,-1]){
      apron(a,b,sign,r,[[-.018,0],[.117,0],[.126,.019],[.045,.038],
        [.018,.071],[.018,.208],[-.018,.208]],flash);
      apron(a,b,sign,r,[[.006,.202],[.033,.192],[.038,.216],[.024,.232],[-.012,.232],[-.012,.204]],hem);
      apron(a,b,sign,r,[[.023,.171],[.028,.19],[.013,.197],[.012,.17]],oxide);
      for(let x=a+.25;x<b;x+=.5)cylinder(x,x*slope+.138,sign*(r+.02),.01,.014,.013,brass,8);
      for(let x=a+.5;x<b-.05;x+=.5){
        apron(x-.009,x+.009,sign,r,[[.01,.036],[.128,.007],[.127,.036],[.056,.06],[.036,.089],[.036,.184],[.01,.187]],hem);
      }
    }
  }
  for(const x of [.50,3.50]){
    for(const side of [-1,1]){
      apron(x-.012,x+.012,side,.175,[[.01,.008],[.125,.008],[.125,.043],
        [.093,.07],[.093,.213],[.01,.213]],flash);
      apron(x-.014,x+.014,side,.175,[[.017,.199],[.107,.199],[.107,.232],[.017,.232]],hem);
    }
  }
  // Cast pattress plates on the tie rods restraining the end posts.
  function anchor(x,y,z,dir){
    const centre=t=>[x,y,z+t*dir];
    const s=new THREE.Shape();
    for(let arm=0;arm<6;arm++){
      for(const [ang,r] of [[-.5,.073],[-.19,.117],[-.13,.159],[.13,.159],[.19,.117]]){
        const a=(arm+ang)*Math.PI/3;
        const f=arm===0&&ang===-.5?'moveTo':'lineTo';
        s[f](r*Math.sin(a),r*Math.cos(a));
      }
    }
    s.closePath();
    const g=new THREE.ExtrudeGeometry(s,{depth:.011,bevelSize:.004,bevelThickness:.004,bevelSegments:1});
    if(dir<0)g.rotateY(Math.PI);
    g.translate(...centre(.002));append(g,iron);
    cylinder(...centre(.017),.074,.074,.022,iron,24);
    cylinder(...centre(.033),.057,.057,.014,oxide,20);
    cylinder(...centre(.048),.042,.042,.03,brass,6);
    cylinder(...centre(.066),.023,.023,.014,black,12);
  }
  for(const sign of [-1,1]){
    anchor(.25,1.035,sign*.25,sign);anchor(3.75,2.906,sign*.25,sign);
  }
  // The wall ends remain flush for repeated or mirrored roof pieces.
  for(const [mat,parts] of batches){
    const geometry=mergeGeometries(parts,false);
    const mesh=new THREE.Mesh(geometry,mat);mesh.name=mat.name;wall.add(mesh);
  }
  return root;
}
