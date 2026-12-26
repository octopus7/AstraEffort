import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// 뒤집힌 의자 | A fallen tavern chair. Millimetres in the joinery layout.
// The backs of the crest and the two rear feet are its contact points.
export const view=[-.87,.68,-.7];
export function createProp(){
  const chair=new THREE.Group();chair.name='뒤집힌 의자';
  const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
  const C=x=>new THREE.Color(x);
  const timber=[],metal=[];
  const paint='#296364',forest='#245157',deep='#19383f',light='#418581';
  const oak='#a3542a',end='#b8753d',raw='#edb66f',dark='#4d291f';
  let seed=79341;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const range=(a,b)=>a+random()*(b-a);
  const ID=new THREE.Matrix4();
  function place(pos,rx=0,ry=0,rz=0){
    return new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')).setPosition(...pos);
  }
  function add(g,tint,xf=ID,brass=false){
    const position=g.attributes.position,normal=g.attributes.normal,shade=[];
    for(let i=0;i<position.count;i++){
      const p=V().fromBufferAttribute(position,i),n=V().fromBufferAttribute(normal,i);
      const c=typeof tint==='function'?tint(p,n):C(tint);
      shade.push(...c.toArray());
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(shade,3));g.applyMatrix4(xf);
    (brass?metal:timber).push(g.index?g.toNonIndexed():g);
  }
  function block(xf,w,h,d,r,color,grain=false){
    const g=new RoundedBoxGeometry(w,h,d,1,r);
    add(g,(v,n)=>{
      const k=1-Math.min(1,Math.max(Math.abs(n.x),Math.abs(n.y),Math.abs(n.z)));
      const variation=.94+.083*Math.sin(v.x*.13+v.z*.19+v.y*.013)+.045*Math.cos(v.x*.71);
      const tone=C(color).multiplyScalar(variation);
      return tone.lerp(C(grain?raw:end),k*range(.55,1.06));
    },xf);
  }
  function peg(xf,x,y,z,r,brass=false){
    const g=new THREE.SphereGeometry(1,9,5);g.scale(r,r,r*.43);g.translate(x,y,z);
    add(g,brass?'#bd8347':'#56311e',xf,brass);
    if(!brass){
      const head=new THREE.CylinderGeometry(r*.77,r*.75,1.9,9);
      head.rotateX(Math.PI/2);head.translate(x,y,z+Math.sign(z)*r*.34);
      add(head,'#b97c48',xf);
    }
  }
  // Tapered strokes following the grain. They share the timber material.
  function streak(xf,coords,z,width,tone){
    const p=[],uv=[],idx=[];
    coords.forEach(([x,y],i)=>{
      const t=i/(coords.length-1),r=width*Math.sin(.02+3.1*t);
      const a=coords[Math.max(0,i-1)],b=coords[Math.min(coords.length-1,i+1)];
      const u=V(b[1]-a[1],a[0]-b[0],0).normalize().multiplyScalar(r);
      for(const s of [-1,1]){
        p.push(x+s*u.x,y+s*u.y,z);
        uv.push(t,(s+1)*.5);
      }
      if(i){
        const k=i*2;
        const ids=[k-2,k-1,k,k,k-1,k+1];
        idx.push(...(z>0?ids:ids.reverse()));
      }
    });
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(idx);g.computeVertexNormals();add(g,tone,xf);
  }
  function grain(xf,w,h,d,tone,count,both=true){
    for(const s of (both?[1,-1]:[1])){
      const knotX=range(-w*.22,w*.22),knotY=range(-h*.29,h*.29);
      const z=s*(d*.5+.17),isOak=tone===oak;
      for(let i=0;i<count;i++){
        const x=(i+.49)/count*w*.81-w*.405;
        const low=range(-.47,.09)*h,high=Math.min(.47*h,low+h*range(.24,.82));
        const path=[];
        for(let j=0;j<=9;j++){
          const y=low+(high-low)*j/9;
          const wave=Math.sin(y*.037+i*.34)*.013*w;
          const knot=1/(1+((knotY-y)/21)**2);
          path.push([x+wave+Math.sign(x-knotX)*Math.min(5,.064*w)*knot,y]);
        }
        const tint=C(tone).lerp(C(random()>.37?dark:raw),isOak?range(.18,.34):range(.06,.17));
        streak(xf,path,z,range(.48,1.48),tint);
      }
      if(isOak){
        for(let i=0;i<2;i++){
          const loop=[];
          for(let j=0;j<13;j++){
            const a=2*Math.PI*j/12;
            loop.push([knotX+(3.5+i*3)*Math.cos(a),knotY+(7+i*7)*Math.sin(a)]);
          }
          streak(xf,loop,z+.04*s,1.21,i?'#884122':'#69351f');
        }
      }
    }
  }
  function carved(xf,profile,d,bevel,tone){
    const path=new THREE.Shape();
    profile.forEach(([x,y],i)=>i?path.lineTo(x,y):path.moveTo(x,y));path.closePath();
    const g=new THREE.ExtrudeGeometry(path,{depth:d-2*bevel,bevelEnabled:true,bevelSegments:2,steps:1,
      bevelSize:bevel,bevelThickness:bevel});
    g.translate(0,0,bevel-d/2);
    add(g,(p,n)=>{
      const shade=.96+.09*Math.cos(p.x*.025+p.y*.012)+.08*Math.sin(p.y*.041);
      const base=C(tone).multiplyScalar(shade);
      if(Math.abs(n.z)<.98)base.lerp(C(end),.27+.19*Math.sin(p.x*.09));
      return base;
    },xf);
  }
  function scrapedRail(xf,width,length,height){
    grain(xf,width,length,height,forest,5,false);
    for(let j=0;j<4;j++){
      const base=range(-length*.42,length*.27);
      const side=j%2===0?1:-1,edge=side*(width*.5-6.25);
      const points=[[edge,base],[edge-2*side,base+13],[edge,base+23],[edge-side,base+34],[edge,base+range(36,58)]];
      streak(xf,points,height*.5+.26,1.7,j%2?end:'#9e733f');
      streak(xf,points.map(([x,y])=>[x-side*2.45,y+1]),height*.5+.3,.64,deep);
    }
  }
  function spindle(xf,profile,segments=12){
    const g=new THREE.LatheGeometry(profile.map(([y,r])=>new THREE.Vector2(r,y)),segments);
    add(g,v=>{
      const row=profile.reduce((a,b)=>Math.abs(a[0]-v.y)<Math.abs(b[0]-v.y)?a:b);
      return C(row[2]).multiplyScalar(.96+.095*Math.sin(.65*v.x+v.z*.41+v.y*.024));
    },xf);
  }
  // The rear posts rake out behind the seat. Their shoulders receive the rails.
  for(const side of [-1,1]){
    const back=place([side*192,0,-225],.087,0,side*.018);
    block(back.clone().multiply(place([0,216,0])),52,437,50,5,forest);
    grain(back.clone().multiply(place([0,216,0])),52,437,50,forest,4);
    const backFace=back.clone().multiply(place([0,216,0],0,side*Math.PI/2));
    scrapedRail(backFace,50,423,52);
    peg(backFace,0,-71,25.7,6);
    block(back.clone().multiply(place([0,13,0])),53,28,51,4,'#874c2e',true);
    const post=place([side*184,412,-187],-.091,0,-side*.039);
    block(post.clone().multiply(place([0,232,0])),52,464,52,5.2,paint);
    grain(post.clone().multiply(place([0,232,0])),52,464,52,paint,6);
    const postFace=post.clone().multiply(place([0,232,0],0,side*Math.PI/2));
    scrapedRail(postFace,52,422,52);
    peg(postFace,0,161,25.8,6.7);
    peg(postFace,0,-129,25.8,6.3);
    block(post.clone().multiply(place([0,457,0])),58,23,58,5.4,end,true);
    block(post.clone().multiply(place([0,438,0])),54,13,54,3.5,deep);
    for(const y of [105,383,422])peg(post,0,y,25.5,5.5,true);
    streak(post,[[19.5,432],[18,405],[20.5,376],[19.5,365]],26.26,1.65,end);
    const front=place([side*207,0,203],-.068,0,side*.058);
    spindle(front,[
      [0,.01,dark],[0,19,dark],[2,22,end],[6,24,oak],[14,24,oak],[17,21,'#8c482b'],
      [21,20,forest],[34,19,paint],[77,15.5,paint],[94,16,light],[102,20,paint],
      [105,23,forest],[112,23,deep],[119,20,deep]
    ]);
    block(front.clone().multiply(place([0,144,0])),47,70,47,5,paint);
    peg(front,0,144,23.5,5.8);
    peg(front.clone().multiply(place([0,144,0],0,side*Math.PI/2)),0,0,23.25,5.4);
    spindle(front,[
      [169,20,deep],[179,20,deep],[184,24,forest],[191,24,light],[195,21,paint],
      [197,18,forest],[206,18.5,paint],[239,24,paint],[253,27,light],[267,27,paint],
      [282,23,paint],[293,17,forest],[297,16,deep],[302,22,end],[309,22,oak],[311,17,dark],
      [319,17,deep],[338,20,paint],[342,25,light],[348,25,paint],[355,22,forest],[360,21,deep]
    ]);
    block(front.clone().multiply(place([0,387,0])),53,83,53,5.4,paint);
    peg(front,0,387,26.2,6.4);
    peg(front.clone().multiply(place([0,387,0],0,side*Math.PI/2)),0,0,26.2,6.4);
    const rail=place([side*185,393,-5],0,side*Math.PI/2,0);
    block(rail,357,65,30,4,forest);
    scrapedRail(rail.clone().multiply(place([0,0,0],0,0,Math.PI/2)),61,290,30);
    block(rail.clone().multiply(place([0,-28,1])),331,13,32,3.3,oak,true);
    // Lower side stretchers sit between mortises on the square sections.
    const sideRung=place([side*191,145,-8],Math.PI/2,side*.022,0);
    spindle(sideRung,[[-189,15,deep],[-170,16,forest],[-161,17,paint],[-152,14,deep],
      [-137,13.6,paint],[0,12.8,light],[138,14,paint],[150,15,forest],[156,18,paint],[169,17,forest],[185,15,deep]],10);
  }
  for(const side of [-1,1]){
    const apron=place([0,393,side*175],0,side===1?0:Math.PI,0);
    block(apron,333,64,31,4,paint);
    block(apron.clone().multiply(place([0,-28,1])),337,13,31,3,end);
    for(const k of [-1,1])peg(apron,k*142,3,15.4,5.5,true);
    const rung=place([0,side===1?145:191,side===1?193:-208],0,0,Math.PI/2);
    spindle(rung,[[-185,16,deep],[-169,16,forest],[-162,18,paint],[-156,18,light],
      [-151,14,forest],[-144,13,deep],[-85,13.3,paint],[0,14,paint],[87,13.5,paint],
      [144,13,deep],[151,14,forest],[156,18,light],[162,18,paint],[169,16,forest],[185,16,deep]],10);
  }
  // Five separate seat boards; the two outer ones stop at the rear posts.
  for(let i=-2;i<=2;i++){
    const outer=Math.abs(i)===2;
    const start=outer?-155:-212;
    const stop=223-i*i*2;
    const xf=place([i*88,442+range(-.8,.8),(start+stop)*.5],-Math.PI/2);
    const color=['#97522b','#aa6032','#9b4e27','#b16b35','#a55a2c'][i+2];
    const len=stop-start;
    if(i===0){
      const h=len/2-3.5;
      carved(xf,[[-40,-h],[-25,-h],[-18,-h+5],[-16,-h+17],[-13,-h+26],
        [-7,-h+14],[-4,-h+17],[1,-h+6],[14,-h],[40,-h],[40,h],[-40,h]],36,3.5,color);
      streak(xf,[[-14,-h+20],[-13,-h+35],[-15,-h+49],[-9,-h+66]],18.25,1.45,'#572717');
    }else block(xf,87.5,len,36,4.8,color,true);
    grain(xf,87.5,len,36,oak,10);
    for(const z of (outer?[175,-118]:[175,-174])){
      peg(xf,i%2*6,(start+stop)*.5-z,17.6,4.95);
    }
    const x=i%2?-35:32;
    streak(xf,[[x,-len*.5+5],[x-3,-len*.5+27],[x-.5,-len*.5+33],[x-5,-len*.5+67]],18.34,1.45,'#60301e');
    streak(xf,[[x+2,-len*.5+6],[x-1,-len*.5+28],[x+1.5,-len*.5+33],[x-3,-len*.5+59]],18.4,.83,'#e6ac66');
  }
  const spine=place([0,412,-187],-.091);
  const beam=spine.clone().multiply(place([0,103,0]));
  block(beam,339,43,35,5,forest);
  block(beam.clone().multiply(place([0,-14,.4])),331,9,36,2.1,light);
  for(let j=-1;j<=1;j++){
    const xf=spine.clone().multiply(place([j*102,244,0],0,0,-j*.045));
    const w=j===0?36:22;
    const edge=[[-132,w],[-119,w],[-102,w-4],[-65,w-8],[-32,w-9],[7,w-8],[55,w-3],[92,w+1],[128,w+1]];
    const profile=edge.map(([y,r])=>[-r,y]).concat(edge.slice().reverse().map(([y,r])=>[r,y]));
    carved(xf,profile,25,3,j===0?light:paint);
    grain(xf,2*w-18,252,25,paint,4);
    for(const side of [-1,1])streak(xf,edge.map(([y,r])=>[side*(r-4),y]),12.65,1.6,'#548e80');
  }
  const crest=spine.clone().multiply(place([0,393,0]));
  carved(crest,[[-177,-42],[-135,-46],[-97,-43],[-48,-38],[0,-37],[48,-38],[97,-43],[135,-46],[177,-42],
    [177,38],[140,34],[118,35],[64,47],[28,52],[0,53],[-28,52],[-64,47],[-118,35],[-140,34],[-177,38]],38,5,paint);
  for(const s of [-1,1]){
    streak(crest,[[-158,30],[-119,28],[-55,39],[0,45],[61,38],[115,27],[162,30]],s*19.2,1.75,'#7ba694');
    streak(crest,[[-161,-32],[-130,-38],[-75,-32],[0,-28],[72,-32],[131,-37],[159,-32]],s*19.2,1.5,deep);
    for(let j=0;j<8;j++){
      const x=range(-150,62),y=range(-24,22);
      streak(crest,[[x,y],[x+36,y+2],[x+64,y+range(-1,5)],[x+88,y]],s*19.35,range(.5,1.45),j%2?forest:light);
    }
  }
  const woodMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.68});
  woodMat.name='Worn sea green milk paint and honey oak';
  const studMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.48,metalness:.64});
  studMat.name='Old brass upholstery nails';
  for(const [list,mat] of [[timber,woodMat],[metal,studMat]]){
    const geo=mergeGeometries(list);
    geo.rotateX(-Math.PI/2);geo.scale(.001,.001,.001);
    chair.add(new THREE.Mesh(geo,mat));
  }
  // Level both sets of supports after allowing for eased edges and post rake.
  const pos=chair.children[0].geometry.attributes.position;
  let angle=0;
  for(let iter=0;iter<3;iter++){
    const low=[Infinity,Infinity],at=[0,0];
    for(let i=0;i<pos.count;i++){
      const z=pos.getZ(i),y=pos.getY(i)-z*angle,k=z<-.46?1:0;
      if(y<low[k]){low[k]=y;at[k]=z}
    }
    angle+=(low[0]-low[1])/(at[0]-at[1]);
  }
  for(const m of chair.children)m.geometry.rotateX(Math.atan(angle));
  const box=new THREE.Box3().setFromObject(chair,true);
  const center=box.getCenter(V());
  for(const m of chair.children)m.geometry.translate(-center.x,-box.min.y,-center.z);
  return chair;
}
