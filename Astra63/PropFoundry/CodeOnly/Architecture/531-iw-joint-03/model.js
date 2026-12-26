import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Inside turn in a 350 mm factory bond, 4 m high. Origin is at the wall-axes
// intersection. Join the 4 m straight bays at x = -2 and z = -2. Bed datum y = 0.
export const view=[-1,.48,-.84];

function sequence(seed){
  return ()=>((seed=seed*48271%2147483647)/2147483647);
}

// Fine kiln streaks and pitting are sampled independently by each brick.
// No image loading is needed. Low-frequency color and wear are in the vertices.
function firedClay(){
  if(typeof document==='undefined')return null;
  const random=sequence(1900),n=768;
  const canvas=document.createElement('canvas');canvas.width=canvas.height=n;
  const ctx=canvas.getContext('2d'),pixels=ctx.createImageData(n,n);
  const levels=[7,16,39,97,240].map(k=>{
    const grid=new Float32Array(k*k);
    for(let i=0;i<grid.length;i++)grid[i]=random()-.5;
    return (u,v)=>{
      const x=u*k,y=v*k,i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j;
      const l=(i+1)%k,m=(j+1)%k;
      return (grid[i+j*k]*(1-a)+grid[l+j*k]*a)*(1-b)+(grid[i+m*k]*(1-a)+grid[l+m*k]*a)*b;
    }
  });
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const i=(y*n+x)*4,u=x/n,v=y/n;
    const value=227+16*levels[0](u,v)+21*levels[1](u,v)+14*levels[2](u,v)+13*levels[3](u,v)+17*levels[4](u,v)+18*(random()-.5);
    pixels.data.set([value,value,value,255],i);
  }
  ctx.putImageData(pixels,0,0);
  for(let i=0;i<6800;i++){
    const x=n*random(),y=n*random(),r=.33+2*random()**4;
    ctx.fillStyle=random()<.66?'#56392c46':'#fff6d693';
    ctx.beginPath();ctx.ellipse(x,y,r*(1+1.8*random()),r,.22*random()-.11,0,Math.PI*2);ctx.fill();
  }
  for(let i=0;i<330;i++){
    const x=n*random(),y=n*random();
    ctx.strokeStyle=random()>.5?'#ffefd051':'#63393326';
    ctx.lineWidth=.45+random()*.85;
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+random()*26,y+random()*2-1);ctx.stroke();
  }
  const tex=new THREE.CanvasTexture(canvas);
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
  tex.colorSpace=THREE.SRGBColorSpace;
  tex.anisotropy=4;return tex;
}

export function createProp(){
  const root=new THREE.Group();
  root.name='Bonded inner corner of a brick mill';
  const random=sequence(9331),clay=firedClay();
  const faceMat=new THREE.MeshStandardMaterial({name:'Kiln fired red brick with rolled arrises',map:clay,vertexColors:true,roughness:.88});
  const lime=new THREE.MeshStandardMaterial({name:'Warm sand and lime mortar',color:0xdacbb5,roughness:.97,map:clay});
  const positions=[],normals=[],colors=[],uvs=[];
  const V=(...p)=>new THREE.Vector3(...p);
  const signs=[-1,1];

  function masonry(center,size,row,turn,header){
    const side=turn?2:0;
    const c=new THREE.Color(0xa7543c);
    const fired=random(),soot=random();
    const damp=.72+.28*Math.min(1,row/5+.22*random());
    const tone=(fired<.09?.67:fired>.96?1.2:.87+.21*random())*(header?.94:1);
    c.offsetHSL(.022*(random()-.5),.085*(random()-.5),.038*(random()-.5));
    if(soot<.08)c.lerp(new THREE.Color(0x805348),.36);
    c.multiplyScalar(1.295*damp*tone);
    const u=random(),v=random();
    const corners=[];
    const index=([x,y,z])=>(x>0?1:0)+(y>0?2:0)+(z>0?4:0);
    for(const x of signs)for(const y of signs)for(const z of signs){
      const n=[x,y,z];
      const worn=random()<.092;
      const d=.0035+random()*.0022+(worn?.009*random():0);
      const widths=[d*(.81+.54*random()),d,d*(.75+.55*random())];
      const outerFace=turn?x:z;
      const innerShade=outerFace<0?Math.min(1,.76+.76*Math.abs(center[side]+n[side]*size[side]/2+.175)):1;
      const feet=y<0&&row<4?.91:1;
      const value=(.934+random()*.119)*innerShade*feet;
      corners[index(n)]=n.map((_,axis)=>{
        const pos=n.map((s,k)=>center[k]+s*(size[k]/2-(k===axis?0:widths[k])));
        return {pos,axis,sign:n[axis],value};
      });
    }
    // Generate the six broad faces, twelve bevels and eight individually chipped corners.
    const at=(q,k)=>corners[index(q)][k];
    function facet(vertices,n){
      const dir=V(...n).normalize();
      const [a,b,d]=vertices.map(e=>V(...e.pos));
      if(b.sub(a).cross(d.sub(a)).dot(dir)<0)vertices.reverse();
      let main=n[1]&&n[0]===0&&n[2]===0?1:n[2]?2:0;
      const hu=main===0?2:0, hv=main===1?2:1;
      const gain=n.reduce((sum,s)=>sum+Math.abs(s),0)>1?(n[1]<0?.87:1.072):1;
      for(const j of (vertices.length===3?[0,1,2]:[0,1,2,0,2,3])){
        const e=vertices[j],normal=dir.clone();
        normal.setComponent(e.axis,normal.getComponent(e.axis)+e.sign*.68);normal.normalize();
        const k=gain*e.value;
        positions.push(...e.pos);normals.push(normal.x,normal.y,normal.z);
        colors.push(c.r*k,c.g*k,c.b*k);
        uvs.push(u+e.pos[hu]*.84,v+e.pos[hv]*.84);
      }
    }
    for(let a=0;a<3;a++){
      const b=(a+1)%3,d=(a+2)%3;
      for(const s of signs){
        const n=[0,0,0];n[a]=s;
        facet([[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>{
          const q=n.slice();q[b]=i;q[d]=j;return at(q,a)
        }),n);
        for(const t of signs){
          const out=n.slice();out[b]=t;
          const lo=out.slice(),hi=out.slice();lo[d]=-1;hi[d]=1;
          facet([at(lo,a),at(lo,b),at(hi,b),at(hi,a)],out);
        }
      }
    }
    for(const x of signs)for(const y of signs)for(const z of signs){
      const q=[x,y,z];facet([at(q,0),at(q,1),at(q,2)],q);
    }
  }

  for(let row=0;row<32;row++){
    const y0=.125*row+(row===0?0:.0043),y1=.125*(row+1)-(row===31?0:.0043);
    for(let i=0;i<2;i++){
      const full=(row+i)%2===0;
      const end=full?.175:-.175;
      let a=-2,b=a+(row%2?.125:.25);
      while(a<end){
        if(end-b<.088)b=end;
        const low=a===-2?a:a+.0047,high=full&&b===end?b:b-.0047;
        const mid=(low+high)/2,height=y1-y0,length=high-low;
        const depth=.35-.0026*random();
        masonry(i?[0,y0+height/2,mid]:[mid,y0+height/2,0],i?[depth,height,length]:[length,height,depth],row,i,b===end);
        a=b;b+=.25;
      }
    }
  }
  const stone=new THREE.BufferGeometry();
  for(const [key,values,k] of [['position',positions,3],['normal',normals,3],['color',colors,3],['uv',uvs,2]]){
    stone.setAttribute(key,new THREE.Float32BufferAttribute(values,k));
  }
  const walls=new THREE.Mesh(stone,faceMat);walls.name='Interlocking stretchers and corner headers';
  root.add(walls);

  function pointing(x,z,w,d){
    const geo=new THREE.BoxGeometry(w,3.987,d);
    const mesh=new THREE.Mesh(geo,lime);
    mesh.name='Recessed lime bed joints';mesh.position.set(x,2,z);root.add(mesh);
  }
  pointing(-.913,0,2.162,.336);
  pointing(0,-1.081,.336,1.826);

  // Wrought return straps tie the vulnerable re-entrant arris. Both straps
  // sit wholly inside the return, leaving the outside face and bay ends flush.
  const plates=[],pegs=[],washers=[];
  for(const y of [.6875,3.4375]){
    const profile=[[-.169,-.054],[-.59,-.054],[-.654,-.038],[-.723,-.063],[-.774,-.047],
      [-.804,-.014],[-.804,.014],[-.774,.047],[-.723,.063],[-.654,.038],[-.59,.054],[-.169,.054]];
    const shape=new THREE.Shape(profile.map(p=>new THREE.Vector2(...p)));
    for(const side of [false,true]){
      function add(list,geometry,x,z){
        geometry.translate(x,y,z);
        if(side)geometry.rotateX(Math.PI).rotateY(-Math.PI/2).translate(0,2*y,0);
        list.push(geometry.index?geometry.toNonIndexed():geometry);
      }
      const strap=new THREE.ExtrudeGeometry(shape,{depth:.023,bevelSize:.003,bevelThickness:.003,bevelSegments:1});
      add(plates,strap,0,-.196);
      for(const x of [-.329,-.527,-.734]){
        add(washers,new THREE.CylinderGeometry(.037,.037,.01,18).rotateX(Math.PI/2),x,-.201);
        add(pegs,new THREE.CylinderGeometry(.022,.026,.025,6).rotateX(-Math.PI/2),x,-.216);
        add(plates,new THREE.CylinderGeometry(.011,.011,.012,10).rotateX(-Math.PI/2),x,-.232);
      }
    }
    const knee=new THREE.Shape([[-.18,-.18],[-.18,-.32],[-.212,-.312],[-.242,-.259],[-.259,-.242],[-.312,-.212],[-.32,-.18]]
      .map(([x,z])=>new THREE.Vector2(x,-z)));
    plates.push(new THREE.ExtrudeGeometry(knee,{depth:.015,bevelSize:.003,bevelThickness:.003,bevelSegments:1})
      .rotateX(-Math.PI/2).translate(0,y-.0075,0));
  }
  for(const [pieces,name,color,metalness] of [
    [plates,'Forged iron corner ties',0x30484b,.54],
    [washers,'Oxide-darkened washers',0x825237,.48],
    [pegs,'Hammered steel anchor nuts',0x89908b,.7]
  ]){
    const mesh=new THREE.Mesh(mergeGeometries(pieces),new THREE.MeshStandardMaterial({name,color,metalness,roughness:.47}));
    mesh.name=name;root.add(mesh);
  }
  return root;
}
