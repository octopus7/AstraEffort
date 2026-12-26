import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view = [.57,.32,1];

export function createProp() {
  const rack=new THREE.Group();
  rack.name='Double bay oak warehouse rack';
  let seed=90427;
  const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const tau=Math.PI*2;
  function grain(){
    if(typeof document==='undefined')return null;
    const canvas=document.createElement('canvas');
    canvas.width=1024;canvas.height=512;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#f4e7d3';ctx.fillRect(0,0,1024,512);
    const knots=Array.from({length:11},()=>[80+850*rand(),20+470*rand(),.48+rand()*.7]);
    for(let i=-12;i<380;i++){
      const y=i*1.44+rand(), phase=rand()*tau;
      ctx.beginPath();ctx.moveTo(-8,y);
      for(let x=0;x<=1032;x+=4){
        let dy=4.5*Math.sin(x*.01+y*.035)+3*Math.sin(.014*x-y*.055)+.42*Math.sin(x*.031+phase);
        for(const [u,v,s] of knots){
          if(Math.abs(x-u)>95||Math.abs(y-v)>60)continue;
          const d=(y-v)/s;
          dy+=Math.sign(d)*11*s*Math.exp(-Math.abs(d)*.066-((x-u)/(44*s))**2);
        }
        ctx.lineTo(x,y+dy);
      }
      ctx.lineWidth=.45+rand()*2.8;
      ctx.strokeStyle=rand()<.57?'rgba(98,48,18,'+(.04+rand()*.17)+')':'rgba(255,247,223,.36)';
      ctx.stroke();
    }
    for(const [u,v,s] of knots){
      ctx.save();ctx.translate(u,v);ctx.rotate(rand()*.17-.085);
      for(let i=5;i>0;i--){
        ctx.beginPath();ctx.ellipse(0,0,4.8*s*i,1.65*s*i,0,0,tau);
        ctx.fillStyle='rgba(116,55,18,.18)';ctx.fill();
        ctx.strokeStyle='rgba(87,42,18,.34)';ctx.lineWidth=.85;ctx.stroke();
      }
      ctx.restore();
    }
    for(let i=0;i<1850;i++){
      const x=rand()*1024,y=rand()*512;
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+rand()*55,y+rand()*2-.8);
      ctx.strokeStyle=rand()<.5?'rgba(75,41,22,.11)':'rgba(255,244,213,.38)';
      ctx.lineWidth=.3+rand()*1.1;ctx.stroke();
    }
    const map=new THREE.CanvasTexture(canvas);
    map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;return map;
  }
  const map=grain();
  seed=90427;
  const timber=(name,color)=>new THREE.MeshStandardMaterial({name,color,map,roughness:.74,vertexColors:true});
  const oak=[
    timber('Golden oak stock',0xc68e58),timber('Honey oak heartwood',0xb47848),
    timber('Light worn oak',0xd49b60),timber('Seasoned red oak',0xa76438)
  ];
  const gusset=timber('Oiled chestnut bracing',0x9b5e3f);
  function metal(name,color,metalness,roughness){return new THREE.MeshStandardMaterial({name,color,metalness,roughness})}
  const green=metal('Bottle green japanned strap iron',0x245051,.56,.41);
  const iron=metal('Blackened iron',0x364147,.68,.46);
  const brass=metal('Oxidized brass fastenings',0xc68e4b,.74,.34);
  const wear=metal('Worn galvanized edges',0x81908c,.68,.38);
  function put(g,m,x,y,z){
    const obj=new THREE.Mesh(g,m);obj.position.set(x,y,z);rack.add(obj);return obj;
  }
  function block(m,x,y,z,w,h,d,r=0){
    return put(r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),m,x,y,z);
  }
  function board(m,x,y,z,w,h,d,r=.007) {
    const o=block(m,x,y,z,w,h,d,r),g=o.geometry;
    const p=g.attributes.position,t=g.attributes.uv,n=g.attributes.normal,c=[];
    const size=[w,h,d],axis=size.indexOf(Math.max(w,h,d));
    const offset=.03+.04*rand(), band=.09+.62*rand(),flip=rand()>.5;
    for(let i=0;i<p.count;i++){
      const face=Math.floor(6*i/p.count)>>1;
      const a=face===axis?(axis+1)%3:axis,b=3-a-face;
      let u=offset+(p.getComponent(i,a)+size[a]/2)*.412;
      const v=band+(p.getComponent(i,b)+size[b]/2)*.86;
      t.setXY(i,flip?1-u:u,v);
      const scuff=Math.abs(n.getComponent(i,face))<.94;
      const color=(face===axis?.83:1)*(scuff?1.12:.97);
      c.push(color,color,color);
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
    return o;
  }
  function fastener(m,x,y,z,r,axis,segments=8,length=.009){
    const pin=put(new THREE.CylinderGeometry(r*.89,r,length,segments),m,x,y,z);
    if(axis==='z')pin.rotation.x=Math.PI*.5*Math.sign(z);
    if(axis==='x')pin.rotation.z=-Math.PI*.5*Math.sign(x);
    return pin;
  }
  const cols=[-1.006,0,1.006],levels=[.255,.659,1.064,1.469];
  // Through-bolted hardwood stiles. Folded iron boots take the knocks at floor level.
  for(const x of cols)for(const sign of [-1,1]){
    const z=sign*.338;
    board(x===0?oak[1]:oak[0],x,1.003,z,.102,1.97,.093,.009);
    block(iron,x,.017,z,.14,.034,.128,.005);
    block(green,x,.075,z,.112,.117,.103,.006);
    block(wear,x,.111,z,.115,.009,.106,.003);
    fastener(brass,x,.065,sign*.394,.012,'z',6);
    block(green,x,1.969,z,.113,.064,.106,.007);
    block(iron,x,2.002,z,.118,.014,.11,.005);
    fastener(brass,x,1.967,sign*.395,.012,'z',6);
  }
  // Housed bearers, raised rear stop rails and individual replaceable floorboards.
  for(let i=0;i<levels.length;i++){
    const y=levels[i];
    for(let j=0;j<5;j++){
      board(oak[(j*3+i*2)%4],0,y-.018,(j-2)*.116,2.124,.036,.112,.004);
    }
    for(const x of cols){
      board(oak[3],x,y-.076,0,.083,.08,.604);
      for(const sign of [-1,1]){
        fastener(iron,x,y+.001,sign*.238,.007,'y',8,.003);
      }
    }
    for(const sign of [-1,1]){
      for(const x of [-.503,.503]){
        board(oak[1],x,y-.081,sign*.31,.921,.09,.059,.006);
        if(sign<0)board(oak[0],x,y+.047,sign*.305,.921,.094,.045,.006);
      }
      for(const x of cols){
        const direction=-Math.sign(x),zm=sign*.391;
        block(green,x,y-.074,zm,.086,.134,.017,.005);
        for(const offset of [-.115,-.035])fastener(brass,x,y+offset,sign*.405,.012,'z',6);
        if(x===0){
          block(green,x,y-.077,zm,.116,.046,.018,.004);
        }else{
          block(green,x-direction*.057,y-.074,sign*.329,.015,.134,.123,.005);
          for(const offset of [-.115,-.035])fastener(brass,x-direction*.068,y+offset,sign*.332,.012,'x',6);
        }
      }
    }
    // Recessed hardwood end aprons over the joists and steel wear strips.
    for(const sign of [-1,1]){
      board(oak[(i+1)%3],sign*1.046,y+.038,0,.035,.075,.599,.005);
      block(green,sign*1.065,y-.039,0,.009,.047,.591,.003);
      for(const z of [-.254,.254])fastener(wear,sign*1.073,y-.039,z,.01,'x',6);
    }
  }
  // A framed crown shelf ties the six posts together.
  for(const z of [-.343,.343]){
    board(oak[3],0,1.914,z,2.04,.131,.07);
  }
  for(let k=-2;k<=2;k++)board(oak[(k+2)%3],0,1.986,k*.116,2.129,.045,.113,.005);
  for(const sign of [-1,1]){
    board(oak[1],sign*1.01,1.917,0,.085,.103,.61);
  }
  // Staggered oak cross-bracing at the back, pinned where it crosses the centre post.
  const reach=1.014,rise=1.668;
  for(const sign of [-1,1]){
    const z=-.408-sign*.018;
    board(gusset,0,1.005,z,Math.hypot(reach*2,rise),.087,.033,.005).rotation.z=sign*Math.atan2(rise,2*reach);
    for(const e of [-1,1]){
      const x=e*reach,y=1.005+sign*e*rise/2;
      fastener(iron,x,y,z-.019,.026,'z',12,.008);
      fastener(brass,x,y,z-.03,.016,'z',6,.017);
    }
  }
  block(green,0,1.005,-.449,.116,.126,.014,.005);
  fastener(iron,0,1.005,-.462,.036,'z',12);
  fastener(brass,0,1.005,-.472,.022,'z',6,.013);
  // Curved cast corner brackets, inset one pair under each top rail.
  for(const x of [-.955,.955,-.052,.052])for(const sign of [-1,1]){
    const side=Math.abs(x)>.9?-Math.sign(x):Math.sign(x);
    const s=new THREE.Shape();
    s.moveTo(0,0);s.lineTo(side*.184,0);s.lineTo(side*.184,-.02);
    s.bezierCurveTo(side*.111,-.026,side*.05,-.076,side*.026,-.18);
    s.lineTo(0,-.18);s.closePath();
    put(new THREE.ExtrudeGeometry(s,{depth:.029,bevelSegments:1,bevelSize:.003,bevelThickness:.003,curveSegments:7}),green,x,1.85,sign*.338-.0145);
    fastener(brass,x+side*.042,1.804,sign*.355,.011,'z',8);
  }
  return rack;
}
