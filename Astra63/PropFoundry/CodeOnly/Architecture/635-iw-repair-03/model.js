import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// 4 m factory bay, x = -2..2, y = 0..4. Brick faces z = +/-0.175 m,
// street at +Z. The 1.60 m wide opening rises 1.60 m from sill to crown.
// Cast sills and the weather mould project from the wall. Ends are flush.
export const view=[.43,.205,1];

export function createProp(){
  const root=new THREE.Group();
  root.name='Masonry repair to an abandoned factory window';
  let seed=63582311;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const range=(a,b)=>a+rand()*(b-a),pick=a=>a[Math.floor(rand()*a.length)];
  const C=h=>new THREE.Color(h),pi=Math.PI,sin=Math.sin,cos=Math.cos;

  // A subdued seamless ceramic grain. Crop variation comes from world-scale UVs.
  function grain(){
    if(typeof document==='undefined')return null;
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=256;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#f5f5f5';ctx.fillRect(0,0,256,256);
    for(let i=0;i<24600;i++){
      const x=rand()*256,y=rand()*256,w=i<400?range(6,33):range(.3,2.7);
      const h=i<400?range(2,11):range(.3,1.5);
      ctx.fillStyle=rand()<.57?'#735542':'#fff8de';
      ctx.globalAlpha=i<400?range(.017,.061):range(.05,.28);
      ctx.fillRect(x,y,w,h);
      if(x+w>256)ctx.fillRect(x-256,y,w,h);
      if(y+h>256)ctx.fillRect(x,y-256,w,h);
    }
    const t=new THREE.CanvasTexture(canvas);
    t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;
    t.name='Fine fireclay mottling';return t;
  }
  const savedSeed=seed;
  const grainMap=grain();
  function weather(){
    if(!grainMap)return null;
    const canvas=document.createElement('canvas');canvas.width=canvas.height=1024;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle=ctx.createPattern(grainMap.image,'repeat');ctx.fillRect(0,0,1024,1024);
    function stain(x,y,width,height,tone,opacity){
      ctx.save();ctx.translate((2+x)*256,(4-y)*256);ctx.scale(width*256,height*256);
      const g=ctx.createRadialGradient(0,0,.1,0,0,1);g.addColorStop(0,tone);g.addColorStop(1,tone+'00');
      ctx.globalAlpha=opacity;ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();
    }
    for(const q of [-1,1]){
      stain(q*.92,.96,.32,.52,'#374233',.47);
      stain(q*1.562,3.425,.156,.188,'#53362c',.37);
      stain(q*.79,1.87,.173,1.02,'#40352c',.52);
      for(let j=0;j<42;j++){
        const w=j<18?.99:1.562, y=j<18?.963:3.413;
        const h=range(.07,j<18?.62:.34);
        stain(q*w+range(-.091,.073),y-.36*h,range(.005,.025),h,'#522b1b',range(.1,.34));
      }
    }
    stain(0,1.014,1.26,.293,'#474734',.47);
    stain(0,2.649,1.04,.263,'#453c2d',.35);
    for(let i=0;i<66;i++)stain(range(-2,2),.337,range(.032,.25),range(.061,.34),'#49513a',range(.13,.42));
    for(let i=0;i<1300;i++)stain(range(-2,2),range(.02,4),range(.008,.057),range(.011,.077),'#755539',range(.035,.17));
    const t=new THREE.CanvasTexture(canvas);t.colorSpace=THREE.SRGBColorSpace;
    t.name='Iron runoff and moisture darkening';return t;
  }
  const wornMap=weather();
  seed=savedSeed;
  const parts=new Map();
  function material(name,color,roughness=.89,metalness=0,vertexColors=false,map=null){
    const m=new THREE.MeshStandardMaterial({name,color,roughness,metalness,vertexColors,map});
    parts.set(m,[]);return m;
  }
  const mortar=material('Old warm lime pointing',0xa7957f,.97,0,false,grainMap);
  const repairMortar=material('Chalky mortar in the blocked opening',0xb7a78e,.98,0,false,grainMap);
  const brick=material('Red orange pressed clay and damp engineering brick',0xffffff,.91,0,true,wornMap);
  const patch=material('Salvaged ochre bricks in the repair',0xffffff,.95,0,true,wornMap);
  const stone=material('Dressed warm granite',0x998f80,.87,0,false,grainMap);
  const stoneLight=material('Worn light edges of granite',0xb0a28b,.89,0,false,grainMap);
  const trim=material('Weathered dark teal window reveal',0x255052,.69);
  const bare=material('Exposed old oak beneath flaking paint',0x976239,.92);
  const iron=material('Oil blackened wrought iron',0x3b4342,.58,.54);
  const oxide=material('Rust on the old hinges and bolts',0x8b472a,.8,.19);
  const steel=material('Worn iron edges',0x746b57,.55,.53);
  const detail=material('Charcoal coloured shadows in broken joints',0x4b3629,.98);

  function part(g,m,x=0,y=0,z=0,rz=0,rx=0){
    if(rz)g.rotateZ(rz);
    if(rx)g.rotateX(rx);
    g.translate(x,y,z);
    if(g.index)g=g.toNonIndexed();
    parts.get(m).push(g);
  }
  function block(x,y,z,w,h,d,m,b=0,rz=0){
    const g=b?new RoundedBoxGeometry(w,h,d,1,b):new THREE.BoxGeometry(w,h,d);
    part(g,m,x,y,z,rz);
  }
  function extrude(path,z,d,m,bevel=.003){
    const s=new THREE.Shape(path.map(([x,y])=>new THREE.Vector2(x,y)));
    const g=new THREE.ExtrudeGeometry(s,{depth:d-2*bevel,bevelEnabled:bevel>0,
      bevelSegments:1,bevelThickness:bevel,bevelSize:bevel,curveSegments:1});
    part(g,m,0,0,z-d*.5+bevel);
  }
  function washer(x,y,z,r,d,m,n=12){
    part(new THREE.CylinderGeometry(r,r,d,n),m,x,y,z,0,pi/2);
  }
  const arcY=1.295,R=1.405,A=Math.asin(.8/R);
  const arch=(r,t)=>[r*sin(t),arcY+r*cos(t)];
  const capY=x=>arcY+Math.sqrt(R*R-x*x);
  const outline=[[-.8,1.1],[.8,1.1]];
  for(let i=0;i<=32;i++)outline.push(arch(R,A-2*A*i/32));
  const makePath=arr=>arr.map(([x,y])=>new THREE.Vector2(x,y));
  const wall=new THREE.Shape(makePath([[-1.995,0],[-1.995,3.995],[1.995,3.995],[1.995,0]]));
  wall.holes.push(new THREE.Path(makePath(outline)));
  part(new THREE.ExtrudeGeometry(wall,{depth:.317,bevelEnabled:false}),mortar,0,0,-.1585);
  extrude(outline,0,.116,repairMortar,0);

  // Each brick has a gently chamfered face and a softly shaded arris.
  function masonry(m){
    const p=[],c=[],n=[],uv=[],indices=[];
    function vertex(x,y,z,s,color,nx,ny,nz){
      const len=Math.hypot(nx,ny,nz);
      p.push(x,y,z*s);n.push(nx/len,ny/len,nz*s/len);
      c.push(color.r,color.g,color.b);uv.push((x+2)*.25,y*.25);
      return p.length/3-1;
    }
    function lay(x0,x1,y0,y1,y2,s,z,tint){
      const width=x1-x0,height=Math.min(y1,y2)-y0;
      if(width<.018||height<.017)return;
      const b=Math.min(range(.0052,.0086),.19*width,.22*height);
      const chip=range(.001,.0048);
      const tintLeft=range(.93,1.015),tintRight=range(.93,1.015);
      const shift=range(-.001,.001);
      const contour=[[x0+b,y0],[x1-b,y0+shift],[x1,y0+b],[x1,y2-b],
        [x1-b,y2],[x0+b,y1],[x0,y1-b],[x0,y0+b]];
      const out=[],face=[];
      for(let i=0;i<8;i++){
        const [x,y]=contour[i],sx=i<1||i>4?-1:1,sy=i<3||i===7?-1:1;
        const nx=i===0||i===5||i===1||i===4?sx*.26:sx;
        const ny=Math.abs(nx)===1?sy*.26:sy;
        const tone=tint.clone().multiplyScalar((sx<0?tintLeft:tintRight)*(sy>0?1.045:.954));
        out.push(vertex(x,y,z-.021,s,tone.clone().multiplyScalar(.74),nx,ny,.42));
        if(i%2===0){
          face.push(vertex((sx<0?x0:x1)-sx*(b+chip*rand()),(sy<0?y0:sx<0?y1:y2)-sy*(b+chip*rand()),z,s,tone,sx*.058,sy*.058,1));
        }
      }
      const tri=(a,b,c)=>s===1?indices.push(a,b,c):indices.push(a,c,b);
      for(let i=0;i<4;i++){
        const j=(i+1)%4;
        tri(out[2*i],out[2*i+1],face[i]);tri(out[2*i+1],face[j],face[i]);
        tri(out[2*i+1],out[2*j],face[j]);
      }
      tri(face[0],face[1],face[2]);tri(face[0],face[2],face[3]);
    }
    function bake(){
      const g=new THREE.BufferGeometry();
      for(const [key,arr,size] of [['position',p,3],['color',c,3],['normal',n,3],['uv',uv,2]]){
        g.setAttribute(key,new THREE.Float32BufferAttribute(arr,size));
      }
      g.setIndex(indices);
      const obj=new THREE.Mesh(g,m);obj.name=m.name;root.add(obj);
    }
    return {lay,bake};
  }
  const red=masonry(brick),buff=masonry(patch);
  for(let row=0;row<32;row++){
    const y=row*.125;
    const gap=y>=1&&y<2.75?.846:0;
    for(let i=0;i<=16;i++){
      let x=-2+i*.25-(row%2)*.125;
      const x0=Math.max(-2,x),x1=Math.min(2,x+.25);
      const spans=gap?[[x0,Math.min(x1,-gap)],[Math.max(x0,gap),x1]]:[[x0,x1]];
      for(const [a,b] of spans){
        if(b-a<.037)continue;
        const mid=(a+b)/2;
        const tone=row<2?pick([0x67544a,0x63483c,0x71483b,0x765b49,0x5a4f4c]):
          pick([0xa7543c,0xa7543c,0xad563a,0xa14a36,0xaf5b42,0xa15138,0x994936]);
        let shade=range(.88,1.09);
        // Damp rises through the plinth and follows the two ends of the sill.
        if(y<.88)shade*=.69+.34*y;
        if(row<8&&Math.abs(mid)<1.13)shade*=1-.19*Math.exp((y-1)*4);
        if(row<8&&Math.abs(Math.abs(mid)-.91)<.14)shade*=.82;
        if(y>3.7)shade*=.87;
        const c=C(tone).multiplyScalar(shade);
        for(const s of [1,-1]){
          red.lay(a+(a===-2?.0001:.005),b-(b===2?.0001:.005),y+.005,y+.12,y+.12,s,range(.1725,.175),c);
        }
      }
    }
  }
  for(let row=0;row<13;row++){
    const y=1.10+row*.125;
    const half=Math.min(.8,Math.sqrt(Math.max(0,R*R-(y+.031-arcY)**2)));
    for(let x=-.8-.125*(row%2);x<.8;x+=.25){
      const a=Math.max(-half,x)+.006,b=Math.min(half,x+.25)-.006;
      if(b-a<.034)continue;
      const yL=Math.min(y+.12,capY(a)-.004),yR=Math.min(y+.12,capY(b)-.004);
      const tone=pick([0xb07951,0xba8357,0xc38d63,0xad7554,0xb37d59,0xac7a57,0x99523c,0xb4805c,0x94705a]);
      const c=C(tone).multiplyScalar(range(.78,1.08)*(row===0?.73:row>10?.85:1));
      for(const s of [1,-1])buff.lay(a,b,y+.006,yL,yR,s,range(.071,.076),c);
    }
  }
  red.bake();buff.bake();

  // The segmental head has radial fired-clay voussoirs and a granite key.
  const head=[0x9a4431,0xb66041,0xb85135,0xb65739,0x8e4530].map((c,i)=>material('Radial arch brick '+(i+1),c,.86,0,false,grainMap));
  for(const s of [-1,1]){
    for(let i=0;i<32;i++){
      block(s*1.997,.0625+i*.125,0,.006,.115,.313,i<2?detail:head[2*i%5]);
    }
  }
  for(let i=0;i<16;i++)block(i*.25-1.875,3.997,0,.239,.006,.313,head[i%5]);
  function sector(r0,r1,a0,a1,z,d,m,bevel=.002,count=2){
    const path=[];
    for(let i=0;i<=count;i++)path.push(arch(r0,a0+(a1-a0)*i/count));
    for(let i=count;i>=0;i--)path.push(arch(r1,a0+(a1-a0)*i/count));
    extrude(path,z,d,m,bevel);
  }
  for(const s of [1,-1]){
    sector(R+.002,R+.367,-A,A,s*.149,.079,mortar,.001,28);
    sector(R+.009,R+.056,-A,A,s*.147,.143,trim,.002,26);
    for(let i=0;i<17;i++){
      const a=-A+i*2*A/17,b=a+2*A/17;
      if(i===8){
        sector(R-.011,R+.458,a+.004,b-.004,s*.198,.123,stoneLight,.005);
        sector(R+.047,R+.386,a+.012,b-.012,s*.263,.018,stone,.003);
      }else sector(R+.067,R+.326,a+.004,b-.004,s*.195,.063,pick(head),.003);
    }
    for(let i=0;i<8;i++){
      const a=-A+i*2*A/8;
      sector(R+.337,R+.397,a+.004,a+2*A/8-.004,s*.201,.089,stone,.003,4);
    }
    // The old sash is gone. Both painted jambs still retain the hinge hardware.
    for(const e of [-1,1]){
      block(e*.829,1.803,s*.139,.064,1.425,.138,trim,.005);
      block(e*.849,1.8,s*.213,.017,1.404,.016,trim,.003);
      block(e*.803,1.778,s*.117,.011,1.346,.057,bare,.002);
      for(let i=0;i<5;i++){
        const w=i%2===0?.215:.149;
        block(e*(.861+w*.5),1.233+i*.25,s*.179,w,.237,.056,i===2?stoneLight:stone,.007);
      }
      block(e*.993,2.46,s*.19,.282,.16,.114,stoneLight,.007);
      block(e*1.007,2.545,s*.209,.318,.041,.131,stone,.004);
      for(const y of [1.36,2.205]){
        block(e*.824,y,s*.219,.044,.143,.013,iron,.003);
        part(new THREE.CylinderGeometry(.014,.014,.082,10),oxide,e*.804,y,s*.234);
        for(const q of [-.05,.05])washer(e*.83,y+q,s*.229,.007,.007,steel,8);
      }
      for(let j=0;j<9;j++){
        const y=range(1.128,2.365);
        block(e*range(.804,.837),y,s*.208,.004,range(.014,.048),.002,bare);
      }
    }
    block(0,1.02,s*.18,2.148,.149,.217,stone,.009);
    block(0,1.088,s*.194,2.205,.053,.246,stoneLight,.008);
    block(0,.935,s*.187,2.015,.043,.143,stone,.005);
    block(0,.965,s*.288,2.047,.012,.005,detail);
    for(let i=0;i<4;i++){
      block(i-1.5,.298,s*.163,.994,.098,.073,stone,.004);
    }
    // Riveted pattresses at the floor beam anchors.
    for(const e of [-1,1]){
      const x=e*1.562,y=3.438;
      block(x,y,s*.181,.182,.182,.021,iron,.006,pi/4);
      washer(x,y,s*.201,.057,.027,oxide);
      washer(x,y,s*.224,.04,.035,iron,6);
      washer(x,y,s*.244,.019,.01,steel,10);
      for(const d of [-1,1])washer(x,y+d*.081,s*.195,.009,.009,steel,8);
    }
  }
  block(0,1.048,0,1.65,.106,.187,stone,.004);
  for(const [m,gs] of parts){
    if(!gs.length)continue;
    const obj=new THREE.Mesh(gs.length===1?gs[0]:mergeGeometries(gs),m);
    obj.name=m.name;root.add(obj);
  }
  return root;
}
