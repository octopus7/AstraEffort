import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// A loose splice plate standing on its bottom edge. 600 x 340 x 48 mm.
// Bolt columns on a 144 mm pitch, rows 166 mm apart, holes 46 mm clear.
export const view=[.68,.46,1];

function workshopFinish(bolts){
  if(typeof document==='undefined')return [null,null];
  const sheet=document.createElement('canvas');
  sheet.width=1024;sheet.height=640;
  const ctx=sheet.getContext('2d');
  let state=431718;
  const rand=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
  function print(){
    const canvas=document.createElement('canvas');
    canvas.width=1024;canvas.height=640;
    canvas.getContext('2d').drawImage(sheet,0,0);
    const map=new THREE.CanvasTexture(canvas);
    map.wrapS=map.wrapT=THREE.RepeatWrapping;
    map.colorSpace=THREE.SRGBColorSpace;
    map.anisotropy=4;
    return map;
  }
  ctx.fillStyle='#faf7f2';ctx.fillRect(0,0,1024,640);
  for(let i=0;i<29000;i++){
    const x=rand()*1024,y=rand()*640,scale=rand()**5;
    ctx.fillStyle=i%3?'rgba(52,40,32,.043)':'rgba(14,39,43,.04)';
    ctx.fillRect(x,y,1+rand()*7,1+scale*19);
    if(i%3===1){
      ctx.fillStyle='rgba(255,251,235,.8)';ctx.fillRect(x,y+1,2+scale*2,1.4);
      ctx.fillStyle='rgba(72,39,26,.27)';ctx.fillRect(x,y,2+scale*2,1.4);
    }
    if(i%60===0){
      ctx.strokeStyle='rgba(73,47,27,.24)';
      ctx.lineWidth=.5+rand()*.6;ctx.beginPath();
      ctx.moveTo(x,y);ctx.lineTo(x+rand()*21-8,y-rand()*11);ctx.stroke();
    }
  }
  const steel=print();
  // The projection matches both faces, including the stains left by removed washers.
  for(const {x,y,open} of bolts){
    const u=512+x*1600,v=320-y*1600;
    const halo=ctx.createRadialGradient(u,v,50,u,v,102);
    halo.addColorStop(0,'rgba(41,21,13,.35)');
    halo.addColorStop(.68,open?'rgba(143,89,48,.28)':'rgba(56,28,12,.58)');
    halo.addColorStop(.82,'rgba(102,48,21,.26)');
    halo.addColorStop(1,'rgba(150,64,33,0)');
    ctx.fillStyle=halo;ctx.fillRect(u-104,v-104,208,208);
    for(let i=0;i<95;i++){
      const angle=2*Math.PI*rand(),rr=81+rand()*10;
      const xx=u+rr*Math.cos(angle),yy=v+rr*Math.sin(angle);
      ctx.fillStyle='rgba(156,62,23,.35)';
      ctx.fillRect(xx,yy,1+rand()*7,1+rand()*3);
      if(i%8===0){
        const start=v+Math.abs(Math.sin(angle))*rr;
        const drip=ctx.createLinearGradient(xx,start,xx,start+87);
        drip.addColorStop(0,'rgba(95,52,29,.23)');drip.addColorStop(1,'rgba(99,45,12,0)');
        ctx.fillStyle=drip;ctx.fillRect(xx,start,2+rand()*5,87);
      }
    }
  }
  return [steel,print()];
}

export function createProp(){
  const g=new THREE.Group(),parts=new Map(),pi=Math.PI;
  g.name='Splice plate with square head bolts';
  const bolts=[];
  for(let j=0;j<4;j++)for(const side of [-1,1]){
    bolts.push({x:(j-1.5)*.144,y:.083*side,open:(side===1?j===1:j===2)});
  }
  const [metalMap,paintMap]=workshopFinish(bolts);
  function finish(name,color,metalness,roughness,map=metalMap){
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness,map,vertexColors:true});
  }
  const plate=finish('Weathered marine enamel',0x34756f,.33,.49,paintMap);
  const bead=finish('Buffed casting ribs',0x477f78,.39,.42,paintMap);
  const nut=finish('Spanner polished steel',0x90989a,.75,.34);
  const washer=finish('Oxide stained bronze washers',0xcf8b4f,.63,.45);
  const head=finish('Square forged heads',0x718089,.65,.41);
  const shank=finish('Oiled thread roots',0x415263,.62,.4);
  const thread=finish('Bright thread crests',0x9ca3a2,.67,.43);
  const black=finish('Seat shadows',0x30383f,.5,.51);
  function put(geo,m,x,y,z,angle=0,rx=0){
    if(geo.index)geo=geo.toNonIndexed();
    geo.rotateX(rx).rotateZ(angle).translate(x,y,z);
    const {position:p,normal:n,uv}=geo.attributes;
    const colors=[];
    for(let i=0;i<p.count;i+=3){
      const nx=Math.abs(n.getX(i)),ny=Math.abs(n.getY(i)),nz=Math.abs(n.getZ(i));
      for(let j=i;j<i+3;j++){
        const X=p.getX(j),Y=p.getY(j),Z=p.getZ(j);
        const edge=nz<.97&&nz>.05;
        let tint=1;
        if(m===plate||m===bead){
          if(nz<.05&&nx>ny)uv.setXY(j,.045+Z/.64,.5+Y/.4);
          else if(nz<.05)uv.setXY(j,.5+X/.64,.93+Z/.4);
          else uv.setXY(j,.5+X/.64,.5+Y/.4);
          tint=nz<.05?.72:edge?1.44:1;
          if(nz<.05&&Math.abs(X)<.269&&Math.abs(Y)<.122)tint=.33;
        }else{
          uv.setXY(j,5.3*(nx>.72?Z:X),8.3*(ny>.72?Z:Y));
          if(edge)tint=1.26;
        }
        colors.push(tint,tint,tint);
      }
    }
    geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    geo.translate(0,.17,0);
    if(!parts.has(m))parts.set(m,[]);
    parts.get(m).push(geo);
  }
  function extrude(shape,d,b,segments=12){
    return new THREE.ExtrudeGeometry(shape,{depth:d-2*b,bevelSize:b,bevelThickness:b,
      bevelSegments:1,curveSegments:segments}).translate(0,0,b-d/2);
  }
  function punch(shape,x,y,r){
    const c=new THREE.Path();c.absarc(x,y,r,0,2*pi,true);shape.holes.push(c);
  }
  const shape=new THREE.Shape();
  shape.moveTo(-.295,-.119);shape.lineTo(-.25,-.165);shape.lineTo(-.062,-.165);
  shape.bezierCurveTo(-.038,-.165,-.038,-.145,0,-.145);
  shape.bezierCurveTo(.038,-.145,.038,-.165,.062,-.165);
  shape.lineTo(.25,-.165);shape.lineTo(.295,-.119);shape.lineTo(.295,.119);
  shape.lineTo(.25,.165);shape.lineTo(.062,.165);
  shape.bezierCurveTo(.038,.165,.038,.145,0,.145);
  shape.bezierCurveTo(-.038,.145,-.038,.165,-.062,.165);
  shape.lineTo(-.25,.165);shape.lineTo(-.295,.119);shape.closePath();
  for(const {x,y} of bolts)punch(shape,x,y,.028);
  put(extrude(shape,.048,.005,15),plate,0,0,0);
  // A shallow forged bead between the lines of bolts. Ends taper into the plate.
  const rib=new THREE.Shape();
  rib.moveTo(-.245,-.009);rib.lineTo(.245,-.009);
  rib.bezierCurveTo(.26,-.009,.272,-.002,.272,0);
  rib.bezierCurveTo(.272,.002,.26,.009,.245,.009);
  rib.lineTo(-.245,.009);
  rib.bezierCurveTo(-.26,.009,-.272,.002,-.272,0);
  rib.bezierCurveTo(-.272,-.002,-.26,-.009,-.245,-.009);
  for(const s of [-1,1])put(extrude(rib,.011,.004,4),bead,0,0,s*.028);
  // Revolved profile around a bolt axis, from the seat outwards.
  function turn(m,x,y,z,path,side=1,slices=24){
    const geo=new THREE.LatheGeometry(path.map(v=>new THREE.Vector2(...v)),slices);
    put(geo,m,x,y,z,0,side*pi/2);
  }
  function polygon(n,r,clip){
    const points=[];
    for(let i=0;i<n;i++)for(const k of [-1,1]){
      const t=2*pi*i/n,u=t+k*2*pi/n;
      points.push(new THREE.Vector2(r*((1-clip)*Math.cos(t)+clip*Math.cos(u)),
        r*((1-clip)*Math.sin(t)+clip*Math.sin(u))));
    }
    return new THREE.Shape(points);
  }
  // Actual helical crests with flat lands and a runout at the last half turn.
  function screw(pitch,count){
    const p=[],idx=[],uv=[];
    for(let j=0;j<=24*count;j++){
      const t=j/24,a=t*pi*2;
      const fade=Math.min(1,(count-t)*2);
      for(const [h,r] of [[-.002,.0191],[-.00045,.0218],[.00045,.0218],[.002,.0191]]){
        const radius=.0191+(r-.0191)*fade;
        p.push(radius*Math.cos(a),radius*Math.sin(a),t*pitch+h);
        uv.push(t,h);
      }
      if(j>0)for(let i=0;i<3;i++){
        const k=(j-1)*4+i;idx.push(k,k+4,k+1,k+4,k+5,k+1);
      }
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geo.setIndex(idx);geo.computeVertexNormals();
    return geo;
  }
  const turns=[.09,.42,.22,.57,.13,.33];
  let index=0;
  for(const {x,y,open} of bolts){
    if(open)continue;
    const a=turns[index],count=[4,5,4,5,4,5][index++];
    for(const s of [1,-1]){
      turn(black,x,y,s*.024,[[.055,0],[.054,.002],[.019,.002]],s);
      turn(washer,x,y,s*.026,[[.051,0],[.053,.0015],[.053,.009],[.051,.011],[.020,.011]],s);
    }
    const hex=polygon(6,.043,.035);
    punch(hex,0,0,.024);
    put(extrude(hex,.036,.003,9),nut,x,y,.055,a);
    put(extrude(polygon(4,.046,.04),.032,.004),head,x,y,-.053,pi/4+a*.33);
    const last=.073+count*.005;
    turn(shank,x,y,-.037,[[.0196,0],[.0196,last+.037],[.0175,last+.039],[.003,last+.039],
      [.0015,last+.037],[0,last+.037]]);
    put(screw(.005,count),thread,x,y,.072,a);
  }
  for(const [surface,batch] of parts){
    const mesh=new THREE.Mesh(mergeGeometries(batch),surface);
    mesh.name=surface.name;g.add(mesh);
  }
  return g;
}
