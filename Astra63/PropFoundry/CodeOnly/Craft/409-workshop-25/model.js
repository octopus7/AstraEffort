import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.48,1.12,1];

function wood(){
  const c=document.createElement('canvas');c.width=1024;c.height=512;
  const g=c.getContext('2d');
  let seed=957;
  const rnd=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  g.fillStyle='#f6ebdc';g.fillRect(0,0,1024,512);
  for(let i=0;i<1100;i++){
    const x=1300*rnd()-260,y=540*rnd()-15,w=rnd()**2*790+25;
    g.globalAlpha=.05+rnd()*.14;g.strokeStyle=i%3?'#804620':'#fffcd9';
    g.beginPath();g.lineWidth=.6+2.6*rnd()**2;
    for(let j=0;j<=w;j+=9){
      const u=x+j,v=y+6*Math.cos(u*.008-y*.031)+3*Math.sin(u*.037+y*.03);
      if(j===0)g.moveTo(u,v);else g.lineTo(u,v+.4*rnd());
    }
    g.stroke();
  }
  const map=new THREE.CanvasTexture(c);
  map.wrapS=map.wrapT=THREE.RepeatWrapping;map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
  return map;
}

export function createProp(){
  const chest=new THREE.Group(),lid=new THREE.Group(),casework=new THREE.Group();
  chest.add(casework,lid);
  const grain=wood(),PI=Math.PI,tau=2*PI;
  const mat=(name,color,roughness,metalness=0,map=null)=>new THREE.MeshStandardMaterial({name,color,roughness,metalness,map});
  const oak=mat('French polished oak',0xb46a39,.47,0,grain);
  const edge=mat('Honey oak rim',0xd89050,.5,0,grain);
  const end=mat('End grain',0x95512c,.58,0,grain);
  const walnut=mat('Walnut edging',0x7c4027,.49,0,grain);
  const maple=mat('Maple partitions',0xe7b372,.55,0,grain);
  const velvet=mat('Bottle green baize',0x174d49,.94);
  const welt=mat('Bound felt edging',0x347367,.85);
  const gold=mat('Lacquered brass fittings',0xd5a24e,.33,.69);
  const patina=mat('Patinated fittings',0x966233,.42,.67);
  const black=mat('Blackened slots',0x362f29,.53,.34);
  const iron=mat('Slotted steel wood screws',0xafbec7,.29,.76);
  const copper=mat('Yellow brass screws',0xe0a74e,.32,.72);
  const blue=mat('Blued steel screws',0x657785,.35,.67);
  const strap=mat('Leather sample clips',0xa2512b,.61);
  let offset=0;
  function put(p,g,m,x=0,y=0,z=0){
    if(m.map){
      const {position:q,normal:n,uv}=g.attributes;
      offset+=.1337;
      for(let i=0;i<q.count;i++){
        const u=Math.abs(n.getX(i))>.7?q.getZ(i):q.getX(i);
        const v=Math.abs(n.getY(i))>.7?-q.getZ(i):q.getY(i);
        uv.setXY(i,u/310+offset,v/155+offset);
      }
    }
    const o=new THREE.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o;
  }
  function box(p,m,x,y,z,w,h,d,r=1.1){
    return put(p,r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),m,x,y,z);
  }
  function pin(p,m,x,y,z,r,h,axis='z',n=12){
    const o=put(p,new THREE.CylinderGeometry(r,r,h,n),m,x,y,z);
    if(axis==='z')o.rotation.x=PI/2;
    if(axis==='x')o.rotation.z=PI/2;
    return o;
  }
  function cord(p,m,pts,r){
    const curve=new THREE.CatmullRomCurve3(pts.map(a=>new THREE.Vector3(...a)));
    return put(p,new THREE.TubeGeometry(curve,pts.length*3,r,9),m);
  }
  // Low dovetailed tray and dark bottom moulding. The shallow dividers let a hand reach in.
  box(casework,walnut,0,4,0,298,8,174,2);
  box(casework,end,0,13,0,272,14,153);
  for(const a of [-1,1]){
    box(casework,oak,141.5*a,33,0,172,54,13,1.65).rotation.y=PI/2;
    box(casework,oak,0,33,80*a,271,54,12,1.45);
    box(casework,edge,0,58.5,80*a,270,4,13,.95);
    box(casework,edge,141.5*a,58.5,0,172,4,13,.95).rotation.y=PI/2;
    for(const b of [-1,1]){
      for(const h of [25,42]){
        const joint=new THREE.Shape();
        joint.moveTo(-6,-4);joint.lineTo(6,-6);joint.lineTo(6,6);joint.lineTo(-6,4);joint.closePath();
        const g=new THREE.ExtrudeGeometry(joint,{depth:.65,bevelEnabled:false});
        put(casework,g,end,141*a,h,85.85*b).rotation.y=b<0?PI:0;
      }
      box(casework,patina,132*a,10,86*b,31,13,2,.89);
      box(casework,gold,148*a,10,71*b,2,13,30,.9);
      pin(casework,gold,122*a,10,87.4*b,1.9,1.7);
      pin(casework,patina,149*a,10,61*b,1.9,1.7,'x');
    }
  }
  box(casework,maple,0,31,0,270,40,6,1.5);
  box(casework,maple,0,31,-38,6,40,72,1.5);
  for(const a of [-1,1])box(casework,maple,45*a,31,38,6,40,72,1.5);
  for(const [x,z,w] of [[-68,-38,130],[68,-38,130],[-91,38,85],[0,38,83],[91,38,85]]){
    box(casework,velvet,x,20.5,z,w,2,70,.75);
  }
  // Brass drop handle, catches and stops across the front wall.
  for(const a of [-1,1]){
    pin(casework,patina,a*33,36,86,9.5,3);
    pin(casework,gold,a*33,36,88,7.5,3.2);
    pin(casework,patina,a*33,36,92,4.6,7);
    pin(casework,gold,a*33,36,95,4.4,2);
    box(casework,patina,a*96,42,86.5,23,33,3,1.45);
    box(casework,gold,a*96,43,88.4,20,28,2.4,1.1);
    box(casework,patina,a*96,45,90,13,11,4,1.7);
    box(casework,black,a*96,45,92,7,4,1.2,.5);
    for(const b of [-1,1])pin(casework,patina,a*96+b*6,33,90,1.3,1.4);
    pin(casework,gold,a*96,56,90,3.5,18,'x');
  }
  cord(casework,gold,[[-33,36,94],[-37,28,94],[-34,18,94],[-23,14,94],[23,14,94],[34,18,94],[37,28,94],[33,36,94]],2.95);
  pin(casework,walnut,0,14,94,5,39,'x',20);
  for(const a of [-1,1])pin(casework,patina,a*19,14,94,5.4,3.4,'x');
  // Framed lid, solid back and baize sample card.
  lid.position.set(0,61,-86);lid.rotation.x=-.48;
  box(lid,end,0,86,-24,295,172,6,1.7);
  for(const a of [-1,1]){
    box(lid,oak,141*a,86,-10,172,14,23,1.55).rotation.z=PI/2;
    box(lid,oak,0,86+a*79,-10,270,14,23,1.55);
    box(lid,edge,130.5*a,86,-16,145,7,9,1.1).rotation.z=PI/2;
    box(lid,edge,0,86+a*69,-16,256,7,9,1.05);
    box(lid,welt,a*122,86,-19,1.6,122,1.4,.54);
    box(lid,welt,0,86+a*61,-19,245,1.6,1.4,.54);
    // Hinge knuckles, back straps, and paired hasps on the free edge.
    pin(casework,patina,91*a,61,-86,4.3,43,'x');
    for(const b of [-1,1])pin(casework,gold,91*a+b*14,61,-86,4.55,12,'x');
    box(casework,gold,91*a,43,-87,33,28,2,.9);
    box(lid,gold,91*a,13,-27,34,26,2,.8);
    box(lid,patina,91*a,1,-13,34,3,25,1.4);
    box(lid,gold,96*a,172,-12,21,2.5,22,1.2);
    pin(lid,patina,96*a,173,0,3.3,21,'x');
    box(lid,gold,96*a,180,-1.5,16,16,2.6,.83).rotation.x=-.2;
    box(lid,patina,96*a,184,0,8,5,4,.9);
    for(const b of [-1,1]){
      pin(casework,patina,91*a+10*b,38,-88.4,1.9,1.4);
      pin(lid,patina,91*a+10*b,19,-28.3,1.9,1.4);
      pin(lid,gold,140*a,86+b*76,1.7,2.55,1.25);
    }
  }
  box(lid,velvet,0,86,-20,258,138,2.5,.85);
  // Folding stays are pivoted on the outside. The upper fixing follows the lid transform.
  lid.updateMatrix();
  for(const a of [-1,1]){
    const x=149*a,upper=new THREE.Vector3(x,78,-11).applyMatrix4(lid.matrix);
    const knee=[x,93,-37],lower=[x,42,-20];
    const arm=(u,v)=>{
      const a0=new THREE.Vector3(...u),b0=new THREE.Vector3(...v);
      const mid=a0.clone().lerp(b0,.5);
      const bar=box(casework,gold,...mid.toArray(),3,a0.distanceTo(b0),8,1.35);
      bar.rotation.x=Math.atan2(v[2]-u[2],v[1]-u[1]);
    };
    arm(lower,knee);arm(knee,upper.toArray());
    for(const [,y,z] of [lower,knee,upper.toArray()]){
      pin(casework,patina,x,y,z,6,5.5,'x');
      pin(casework,gold,x+3*a,y,z,3.3,2,'x');
    }
  }
  // Screw axis is +Y, origin on the centreline. Taper, countersink and the raised
  // helical thread are solid geometry. The drive is a single saw cut for a flat blade.
  function screw(parent,m,len,r,x,y,z,axis,roll=0,hero=false){
    const part=new THREE.Group();part.position.set(x,y,z);
    part.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(...axis).normalize());
    part.rotateY(roll);parent.add(part);
    const n=hero?18:11,h=len*.5,th=r*.26,shank=r*.405;
    const core=[[0,-h],[shank*.87,-h+.165*len],[shank,-h+.66*len],[shank,h-r*.9],[r,h-th],[r,h-.45],[r-.37,h],[0,h]];
    const turned=new THREE.LatheGeometry(core.map(([u,v])=>new THREE.Vector2(u,v)),n);
    // At the two poles every other triangle generated by the lathe collapses to a line.
    const index=turned.index.array,kept=[];
    for(let i=0;i<index.length;i+=3){
      const a=index[i]%core.length,b=index[i+1]%core.length,c=index[i+2]%core.length;
      if(Number(!core[a][0])+Number(!core[b][0])+Number(!core[c][0])<2)kept.push(index[i],index[i+1],index[i+2]);
    }
    turned.setIndex(kept);
    put(part,turned,m);
    box(part,black,0,h+.045,0,1.84*r,.21,.27*r,0);
    const turns=hero?Math.round(len/7.8):Math.round(len/8.75);
    const steps=(hero?11:8)*turns,positions=[],indices=[];
    const run=len*.545,base=-h+.082*len,slope=run/turns;
    for(let i=0;i<=steps;i++){
      const t=i/steps,angle=t*turns*tau,cy=base+t*run;
      const fade=Math.min(1,.55+4*t,(1-t)*25+.03);
      const stem=shank*Math.min(.974,.34+4.5*t);
      for(const [radius,dy] of [[stem,-slope*.345],[shank*(.9+.64*fade),0],[stem,slope*.345]]){
        positions.push(radius*Math.sin(angle),cy+dy,radius*Math.cos(angle));
      }
      if(i){
        const j=i*3;
        indices.push(j-3,j,j-2,j-2,j,j+1,j-2,j+1,j-1,j-1,j+1,j+2);
      }
    }
    const thread=new THREE.BufferGeometry();
    thread.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    thread.setIndex(indices);thread.computeVertexNormals();put(part,thread,m);
  }
  // Graduated examples behind individual leather loops, from coach screws to small brads.
  const samples=[[109,10.5,iron],[98,9.9,copper],[87,9.2,iron],[78,8.7,copper],[69,8.3,iron],[59,7.6,copper],[50,7,iron],[42,6.4,copper]];
  for(let i=0;i<samples.length;i++){
    const [len,r,m]=samples[i],x=(i-3.5)*30.4,z=-18.6+r,cy=141-Math.min(20,.245*len);
    screw(lid,m,len,r,x,141-len/2,z,[0,1,0],i*.8,true);
    const clip=new THREE.Shape();
    const w=r*.55,top=z+r*.43;
    clip.moveTo(-10,-18.9);clip.lineTo(-10,-16.9);clip.lineTo(-w-2,-16.9);
    clip.lineTo(-w-2,z);clip.bezierCurveTo(-w-2,top+2,w+2,top+2,w+2,z);
    clip.lineTo(w+2,-16.9);clip.lineTo(10,-16.9);clip.lineTo(10,-18.9);
    clip.lineTo(w,-18.9);clip.lineTo(w,z);clip.bezierCurveTo(w,top,-w,top,-w,z);
    clip.lineTo(-w,-18.9);clip.closePath();
    const g=new THREE.ExtrudeGeometry(clip,{depth:5,bevelSize:.38,bevelThickness:.38,bevelSegments:1,curveSegments:5});
    g.rotateX(PI/2);put(lid,g,strap,x,cy+2.5);
    for(const a of [-1,1])pin(lid,gold,x+a*8.55,cy,-16.3,1.38,1.2);
  }
  // Five shallow bins. Alternate the head direction so screws nest, with a few across the stacks.
  const bins=[
    [-68,-38,iron,107,9.4,5],[68,-38,copper,89,8.7,6],
    [-91,38,copper,65,7.7,6],[0,38,blue,55,7.2,7],[91,38,iron,45,6.8,8]
  ];
  for(let j=0;j<bins.length;j++){
    const [x,z,m,len,r,count]=bins[j];
    for(let k=0;k<count;k++){
      const layer=k<4?0:1,s=k%4,d=(s+j+layer)%2?-1:1;
      const angle=layer?(j<2?.245:.48)*(s%2===0?1:-1):.075*Math.sin(1.7*k+j);
      const dx=j<2?5:3;
      const y=22+r*.8+layer*r*1.39+(layer?s*.98:0);
      const dz=layer?(s-(count-5)/2)*11:(s-1.5)*15;
      screw(casework,m,len-(k%3)*1.3,r,x+d*dx*Math.cos(k+j),y,z+dz,
        [d*Math.cos(angle),.042,d*Math.sin(angle)],j*.83+k*1.22);
    }
  }
  // Bake local part transforms and combine by finish for a small draw-call footprint.
  chest.updateMatrixWorld(true);
  const finishes=new Map();
  chest.traverse(o=>{
    if(!o.isMesh)return;
    const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry;
    if(!g.attributes.uv)g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count*2),2));
    g.applyMatrix4(o.matrixWorld);
    if(!finishes.has(o.material))finishes.set(o.material,[]);
    finishes.get(o.material).push(g);
  });
  const result=new THREE.Group();
  for(const [m,parts] of finishes)result.add(new THREE.Mesh(mergeGeometries(parts,false).scale(.001,.001,.001),m));
  const bounds=new THREE.Box3().setFromObject(result,true),ctr=bounds.getCenter(new THREE.Vector3());
  result.position.set(-ctr.x,-bounds.min.y,-ctr.z);
  return result;
}
