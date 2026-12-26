import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// 지하 석벽 끝단 — 4 m run × 3 m clear height × 0.5 m total depth.
// Snap the -X end to the continuation. Both wall faces are finished.
// The iron ties and tether on the +Z face stay inside the terminal's footprint.
export const view = [.53,.34,1];

export function createProp(){
  const root = new THREE.Group();
  root.name='지하 석벽 끝단';
  let s=227800;
  const r=()=> (s=Math.imul(1664525,s)+1013904223>>>0)/4294967296;
  const between=(lo,hi)=>lo+(hi-lo)*r();
  const V=(...v)=>new THREE.Vector3(...v);
  const C=c=>new THREE.Color(c);

  // A single, wall-sized wash of mineral flecks, weathering and damp tracks.
  const paper=document.createElement('canvas');
  paper.width=768;paper.height=576;
  const cx=paper.getContext('2d');
  cx.fillStyle='#f9fbff';cx.fillRect(0,0,768,576);
  function patch(x,y,w,h,alpha,ink,slope=0){
    cx.fillStyle=ink;cx.globalAlpha=alpha;cx.beginPath();
    for(let j=0;j<13;j++){
      const t=j*Math.PI*2/13, f=between(.56,1);
      const dx=w*Math.cos(t)*f;
      cx.lineTo(x+dx,y+f*h*Math.sin(t)+dx*slope);
    }
    cx.closePath();cx.fill();
  }
  for(let i=0;i<1000;i++){
    const x=768*r(),y=576*r(),rad=i<260?between(13,64):between(1,9);
    const ink=['#707685','#343649','#767461','#675e59'][i%4];
    patch(x,y,rad,rad*between(.19,.88),i<260?.068:.12,ink,-.24);
    if(i%5===1) patch(x-rad*.7,y+2,rad*.64,rad*.11,.12,ink,-.21);
  }
  for(let j=0;j<57;j++){
    const x=768*r(), y=(j%8)*72 + between(-6,4);
    for(let i=0;i<4;i++){
      const h=between(7,70);
      patch(x+between(-15,15),y+h*.36,between(1,11),h,.06,'#686348');
    }
  }
  // Broken ochre moss trails collecting at the foot of the masonry.
  for(let j=0;j<90;j++){
    const x=r()*768,h=between(6,86);
    for(let k=0;k<10;k++){
      const y=576-h*between(.18,1.05);
      patch(x+between(-17,17),y,between(2,14),between(1,6),between(.05,.29),'#b4ab43');
    }
  }
  function fissure(x,y,points,w){
    cx.lineJoin='bevel';
    for(const [dx,dy] of points){
      for(let sign=0;sign<=1;sign++){
        cx.beginPath();
        cx.moveTo(x+sign*w*.78,y+sign*w*.4);
        cx.lineTo(x+dx+sign*w*.78,y+dy+sign*w*.4);
        cx.globalAlpha=sign?.5:.67; cx.strokeStyle=sign?'#fffdf0':'#272328';
        cx.lineWidth=w; cx.stroke();
      }
      x+=dx; y+=dy; w*=.82;
    }
  }
  fissure(548,144,[[-3,20],[-12,11],[2,9],[-17,16],[-1,13],[-9,7],[-6,18],[-13,9]],3.7);
  fissure(533,175,[[-14,2],[-13,-6],[-7,2]],1.6);
  fissure(234,432,[[7,-19],[-2,-7],[13,-13],[4,-14]],2.4);
  fissure(419,72,[[-1,11],[9,10],[-2,10],[7,4]],2.3);
  const wash = new THREE.CanvasTexture(paper);
  wash.name='Slate mineral stains and damp';
  wash.colorSpace=THREE.SRGBColorSpace;
  const stoneMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.88,map:wash});
  stoneMat.name='Blue grey slate with scuffed edges';
  const mortar=new THREE.MeshStandardMaterial({color:0x353539,roughness:1});
  mortar.name='Old charcoal lime mortar';
  const core=new THREE.Mesh(new THREE.BoxGeometry(3.932,2.95,.298),mortar);
  core.position.set(-.024,1.49,0);
  root.add(core);

  const pos=[],norm=[],rgb=[],uv=[];
  function emit(a,b,c){
    const n=b.p.clone().sub(a.p).cross(c.p.clone().sub(a.p)).normalize();
    for(const v of [a,b,c]){
      const t=n.clone().lerp(v.s,Math.abs(n.z)>.94?.78:.23).normalize();
      pos.push(v.p.x,v.p.y,v.p.z);norm.push(t.x,t.y,t.z);
      rgb.push(v.c.r,v.c.g,v.c.b);
      uv.push(.5+v.p.x*.249+v.p.z*.17,v.p.y/3-v.p.z*.17);
    }
  }

  // Start from the mason's hand-cut profile in elevation. Four chamfer
  // transitions front and rear pick up light all the way round the return.
  function block(l,rgt,b,t,depth,tint,edge=.029,rough=true){
    const L=l===-2?l:l+.007,R=rgt===2?rgt:rgt-.007;
    const B=b===0?0:b+.007, T=t===3?3:t-.007;
    const w=R-L,h=T-B,z=depth/2, X=(R+L)/2,Y=(B+T)/2;
    const a=rough?between(.017,.056):.016;
    const m=rough?between(.024,.066):.016;
    const f=rough?between(.012,.056):.016;
    const g=rough?between(.022,.057):.016;
    const dx=rough?.006:0;
    const path=[[L+a,B],[X-w*.25,B+r()*dx],[X+w*.12,B+r()*dx],[R-m,B],[R,B+m],
      [R-r()*dx,Y],[R,T-f],[R-f,T],[X+w*.17,T-r()*dx],[X-w*.18,T-r()*dx],[L+g,T],
      [L,T-g],[L+r()*dx,Y],[L,B+a]];
    if(rough&&r()<.57){
      const at=between(-.12,.08)*w+X;
      const chip=between(.012,.039);
      path.splice(8,2,[at+.079,T],[at+.027,T-chip*.73],[at,T-chip],[at-.049,T-.002]);
    }
    const col=C(tint).multiplyScalar(between(.92,1.071));
    const levels=[[-z,edge,1],[-z+edge*.31,edge*.34,.99],[-z+edge,0,.92],
       [z-edge,0,.94],[z-edge*.34,edge*.33,1.02],[z,edge,1]];
    const slope=between(-dx,dx);
    const rings=levels.map(()=>[]);
    function pigment(p,factor){
      const damp=Math.pow(Math.max(0,1-p.y/.97),1.32);
      const c=col.clone().multiplyScalar(factor*(1+(.18*(p.y-Y)/h)));
      c.lerp(C(0x47462f),damp*(.36+.18*Math.cos(p.x*15+p.y*4)));
      return c;
    }
    for(const [x,y] of path){
      const sx=(x-X)/(w*.5), sy=(y-Y)/(h*.5);
      const q=between(.951,1.04), rad=rough?between(.61,1.36):1;
      const n=V(Math.sign(sx)*Math.abs(sx)**9,Math.sign(sy)*Math.abs(sy)**9,0);
      levels.forEach(([Z,trim,shade],i)=>{
        const p=V(x-sx*trim*rad,y-sy*trim*rad,Z);
        if(rough){
          p.y=Math.max(0,Math.min(3,p.y+slope*sx));
          p.z+=between(-.0014,.0014);
        }
        const faceY = Math.max(-1,Math.min(1,sy*2));
        const light=(i===0||i===5)?.996:(i===1||i===4?1+.131*faceY:.909);
        const sn=n.clone();
        sn.z=[-4,-1,-.21,.21,1,4][i];
        rings[i].push({p,c:pigment(p,q*light*shade),s:sn.normalize()});
      });
    }
    const len=path.length;
    for(let j=0;j<len;j++){
      const k=(j+1)%len;
      for(let i=0;i<5;i++){
        const a=rings[i],b=rings[i+1];
        emit(a[j],a[k],b[k]);emit(a[j],b[k],b[j]);
      }
      for(const i of [0,5]){
        const side=i===0?-1:1;
        const mid=V(X,Y,side*z);
        const cp={p:mid,c:pigment(mid,1.029),s:V(0,0,side)};
        if(i===0)emit(cp,rings[i][k],rings[i][j]);
        else emit(cp,rings[i][j],rings[i][k]);
      }
    }
  }

  const palette=[0x676e7c,0x797c80,0x687582,0x757984,0x656b7b,0x666e76,0x7c7f84,0x727983];
  const wall=[
    [-2,-1.11,-.36,.5,1.26],[-2,-1.57,-.74,.19,.93,1.385],
    [-2,-1.23,-.46,.41,1.385],[-2,-1.54,-.68,.06,.93,1.385],
    [-2,-1.18,-.38,.49,1.385],[-2,-1.5,-.71,.14,.88,1.385],
    [-2,-1.24,-.39,.52,1.385],[-2,-1.53,-.56,.32,1.26]
  ];
  wall.forEach((plan,row)=>{
    for(let j=1;j<plan.length;j++){
      block(plan[j-1],plan[j],row*.375,(row+1)*.375,
        row===0||row===7?.422:between(.349,.393),
        palette[Math.floor(r()*palette.length)]);
    }
  });
  const pier=[
    [1.26,2,0,.24,.5,0x676972,.028],[1.26,2,.24,.375,.466,0x83858c,.021],
    [1.385,1.972,.375,.91,.41,0x797d85,.041],[1.385,1.972,.91,1.166,.406,0x697179,.029],
    [1.385,1.972,1.166,1.875,.34,0x8a8c8c,.042],
    [1.385,1.972,1.875,2.153,.405,0x707881,.029],[1.385,1.972,2.153,2.625,.414,0x80838a,.041],
    [1.26,2,2.625,2.748,.45,0x939797,.02],[1.26,2,2.748,3,.5,0x838788,.031]
  ];
  for(const a of pier)block(...a,false);
  const geo=new THREE.BufferGeometry();
  for(const [name,arr,n] of [['position',pos,3],['normal',norm,3],['color',rgb,3],['uv',uv,2]])geo.setAttribute(name,new THREE.Float32BufferAttribute(arr,n));
  const stoneMesh=new THREE.Mesh(geo,stoneMat);
  stoneMesh.name='Slaty rubble courses, pier shaft, base and coping';
  root.add(stoneMesh);

  const iron=[],bright=[],oxide=[];
  function append(bucket,g,x,y,z,rotX=0,rotY=0,rotZ=0){
    g.rotateX(rotX);g.rotateY(rotY);g.rotateZ(rotZ);
    g.translate(x,y,z);
    bucket.push(g.index?g.toNonIndexed():g);
  }
  function ironSlab(bucket,x,y,z,w,h,thick,cut,b){
    const p=new THREE.Shape();
    const a=w/2-b,d=h/2-b;
    const coords=[[-a+cut,-d],[a-cut,-d],[a,-d+cut],[a,d-cut],[a-cut,d],[-a+cut,d],[-a,d-cut],[-a,-d+cut]];
    coords.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.closePath();
    const g=new THREE.ExtrudeGeometry(p,{depth:thick-b*2,bevelSegments:2,bevelThickness:b,bevelSize:b});
    append(bucket,g,x,y,z-thick/2+b);
  }
  const x=1.677;
  // Pinned iron collars wrap around the terminal. The heads sit on raised
  // washers, with the ends of the lateral pins visible on the exposed side.
  for(const y of [.91,2.153]){
    ironSlab(iron,x,y,0,.623,.121,.448,.013,.009);
    for(const side of [-1,1]){
      for(const X of [x-.221,x,x+.221]){
        append(oxide,new THREE.CylinderGeometry(.037,.037,.008,10),X,y,.225*side,Math.PI*.5);
        append(bright,new THREE.CylinderGeometry(.018,.025,.014,8),X,y,.234*side,Math.PI*.5*side);
      }
      append(oxide,new THREE.CylinderGeometry(.035,.035,.009,10),1.99,y,.134*side,0,0,-Math.PI/2);
      append(bright,new THREE.CylinderGeometry(.016,.022,.009,8),1.9955,y,.134*side,0,0,-Math.PI/2);
    }
  }
  ironSlab(oxide,x,1.587,.171,.248,.267,.03,.058,.006);
  ironSlab(iron,x,1.587,.182,.211,.223,.021,.046,.005);
  for(const i of [-1,1])for(const j of [-1,1]){
    append(bright,new THREE.CylinderGeometry(.011,.016,.01,8),x+.066*i,1.587+.068*j,.196,Math.PI*.5);
  }
  append(iron,new THREE.TorusGeometry(.0275,.009,9,22),x,1.587,.213,0,Math.PI/2);
  append(iron,new THREE.TorusGeometry(.125,.0175,10,40),x,1.462,.213);
  for(const [parts,name,color,metalness,roughness] of [
    [iron,'Oiled forged iron',0x49403d,.73,.45],
    [bright,'Hammered rivet heads',0xb18154,.61,.45],
    [oxide,'Rust on iron washers',0x79412c,.37,.73]
  ]){
    const mat=new THREE.MeshStandardMaterial({color,metalness,roughness});
    mat.name=name;
    const mesh=new THREE.Mesh(mergeGeometries(parts),mat);
    mesh.name=name;
    root.add(mesh);
  }
  return root;
}
