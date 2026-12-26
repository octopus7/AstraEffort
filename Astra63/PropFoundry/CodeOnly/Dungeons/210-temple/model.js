import * as THREE from 'three';

export const view = [.45,.42,1];
// 신전 기둥 몸통 — stack axially every 2.4 m. Three 800 mm keyed drums,
// 1 m diameter at the arrises, 16 continuous flutes. XZ centre is the axis.
// For a separate base or capital leave a flat seat 1 m in diameter.
const tau=Math.PI*2;
const { Vector3:V, Color:C }=THREE;
function travertine(random){
  const N=1024,canvas=document.createElement('canvas');canvas.width=canvas.height=N;
  const ctx=canvas.getContext('2d');
  const field=ctx.createImageData(N,N);
  const layers=[6,16,40,120].map(k=>{
    const grid=Float32Array.from({length:k*(k+1)},()=>random()-.5);
    return (u,v)=>{
      u*=k;v*=k;
      const x=Math.floor(u),y=Math.floor(v),i=x+y*k,j=(x+1)%k+y*k;
      let a=u-x,b=v-y;a*=a*(3-2*a);b*=b*(3-2*b);
      return (grid[i]*(1-a)+grid[j]*a)*(1-b)+(grid[i+k]*(1-a)+grid[j+k]*a)*b;
    };
  });
  for(let y=0;y<N;y++) for(let x=0;x<N;x++){
    const u=x/N,v=y/N;const p=4*(x+N*y);
    const [a,b,c,d]=layers;
    const cloud=a(u,v),wave=b(u,v),fuzz=c(u,v),grain=d(u,v);
    const strata=Math.sin(43*v+5*cloud+3*wave+fuzz);
    const veins=2.5*Math.sin(strata*4+fuzz)+4*Math.abs(strata);
    const val=228+25*cloud+22*wave+12*fuzz+7*grain+veins+random()*4;
    field.data[p]=val+5;field.data[p+1]=val+2;field.data[p+2]=val-2;field.data[p+3]=255;
  }
  ctx.putImageData(field,0,0);
  for(let i=0;i<1150;i++){
    const x=random()*N,y=random()*N,r=.25+random()**3*1.85;
    ctx.fillStyle='rgba(255,251,222,.66)';ctx.beginPath();ctx.ellipse(x,y+r*.6,r*1.2,r*.8,-.1,0,tau);ctx.fill();
    ctx.fillStyle='rgba(132,108,78,.24)';ctx.beginPath();ctx.ellipse(x,y,r,r*.8,-.1,0,tau);ctx.fill();
  }
  // Thin branched fissures start on a bedding joint and taper to nothing.
  function split(x,y,dx,dy,m,depth){
    let px=x,py=y;
    for(let i=0;i<m;i++){
      const xx=px+dx+(random()-.5)*12,yy=py+dy+(random()-.5)*6;
      for(const [tone,w,offset] of [['#fffae4a6',1.55,1.4],['#665746aa',1.8,0]]){
        ctx.strokeStyle=tone;ctx.lineWidth=w*(1-i/m)*depth;ctx.lineCap='round';
        ctx.beginPath();ctx.moveTo(px+offset,py);ctx.lineTo(xx+offset,yy);ctx.stroke();
      }
      if(depth>1&&i===Math.floor(m*.43))split(xx,yy,dx*-.4,dy*.86,Math.floor(m*.52),.75);
      px=xx;py=yy;
    }
  }
  split(578,N/3,-3.9,5.1,29,1.9);
  split(430,2*N/3,3,-3.3,16,1.35);
  split(658,N,2.7,-3.9,23,1.6);
  split(138,N/3,3.7,-3.2,29,1.5);
  split(859,2*N/3,4,3.9,14,1.7);
  // Minute colonies of pale yellow-green lichen on the damp faces.
  for(let i=0;i<34;i++){
    const x=20+random()*(N-40),y=(.67+.33*random())*N;
    const colors=['#b5b66fb0','#b1b27294','#dbd78a8c','#7e8a4c77'];
    for(let j=0;j<44;j++){
      const a=random()*tau,r=random()**1.8*21;
      const p=x+Math.sin(a)*r,q=y+Math.cos(a)*r*.78;
      ctx.fillStyle=colors[Math.floor(random()*4)];ctx.beginPath();
      ctx.arc(p,q,.6+random()**2*4,0,tau);ctx.fill();
    }
  }
  const t=new THREE.CanvasTexture(canvas);
  t.colorSpace=THREE.SRGBColorSpace;t.wrapS=THREE.RepeatWrapping;t.anisotropy=4;
  return t;
}
export function createProp(){
  const root=new THREE.Group();root.name='신전 기둥 몸통';
  let seed=1263;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const p=[],uv=[],col=[],ni=[],smooth=[];
  function vert(pt,tint,u,v,s=.7){
    const id=p.length/3;
    p.push(...pt.toArray());uv.push(u,v);col.push(tint.r,tint.g,tint.b);
    smooth.push(s);return id;
  }
  function band(a,b,flip=false){
    for(let i=0;i<a.length-1;i++){
      const j=i+1;
      if(flip)ni.push(a[i],b[j],a[j],a[i],b[i],b[j]);
      else ni.push(a[i],a[j],b[j],a[i],b[j],b[i]);
    }
  }
  const flute=[
    [-.50,.5],[-.452,.5],[-.417,.497],[-.356,.485],
    [-.263,.471],[-.14,.461],[0,.458],[.14,.461],
    [.263,.471],[.356,.485],[.417,.497],[.452,.5]
  ];
  const count=flute.length*16;
  const section=Array.from({length:count+1},(_,i)=>{
    const [f,r]=flute[i%flute.length];
    const u=(Math.floor(i/flute.length)+f+.5)/16;
    const a=(u-.5)*tau;
    return {u,a,r,x:Math.sin(a),z:Math.cos(a)};
  });
  const wrap=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
  const chip=(a,list)=>Math.max(...list.map(([c,w,d])=>Math.max(0,1-wrap(a,c)/w)*d));
  const chips=[
    [[.1,.15,.046],[1.6,.16,.044],[-1.05,.18,.048],[-2.6,.22,.08],[.86,.08,.034]],
    [[.76,.27,.131],[.55,.18,.082],[-.52,.103,.041],[2.07,.17,.059],[-1.35,.29,.063],[2.8,.14,.054]],
    [[-.64,.31,.104],[-.38,.16,.046],[.42,.15,.092],[1.4,.11,.053],[2.42,.22,.093],[-1.82,.25,.113]],
    [[.35,.16,.057],[.88,.3,.103],[1.15,.17,.05],[-.6,.12,.025],[-2.82,.16,.076],[2,.39,.062]]
  ];
  const levels=[
    [0,.028,.48],[.005,.019,.6],[.015,.008,.85],[.028,.001,1.06],
    [.066,0,1],[.114,0,1],[.212,0,1],[.338,0,1],[.464,0,1],
    [.59,0,1],[.683,0,1],[.734,0,.99],[.772,.001,.954],
    [.785,.008,.854],[.795,.019,.688],[.8,.028,.456]
  ];
  const edges=[];
  for(let drum=0;drum<3;drum++){
    let last;
    const tone=new C([0xcabca4,0xdbcdb7,0xe3d5bf][drum]);
    for(let k=0;k<levels.length;k++){
      const [ly,bevel,light]=levels[k],lower=ly<.4,dist=lower?ly:.8-ly;
      const joint=lower?drum:drum+1;
      const row=section.map(({u,a,r,x,z},i)=>{
        const teeth=chip(a,chips[joint]);
        const major=teeth*(lower?.58+.27*Math.cos(17*a+joint):.75+.21*Math.sin(14*a));
        const waviness=(.5+.31*Math.sin(21*a+3*drum)+.19*Math.sin(53*a+joint));
        const fall=Math.max(0,1-dist/.115);
        const abrasion=fall*fall*(.007*waviness+major);
        const py=ly+.8*drum+(lower?1:-1)*abrasion*.78;
        const isRim=joint===0||joint===3;
        // Flatten the joint seat outside of the scuffed arris. No mismatch
        // in height is introduced by stacking the shaft a second time.
        const wear=(.00165*Math.sin(9*a+py*5)+.00088*Math.sin(25*a+py*17)+.00094*Math.cos(7*a+py*23));
        const shaved=Math.max(0,abrasion*.65);
        const rr=r-bevel-shaved+wear;
        const patina=Math.max(0,Math.min(1,(.43-py)*2.3+.24*Math.sin(4*a+6*py)+.15*Math.sin(26*a+py*6)));
        const scuff=Math.min(1,major*13*fall);
        const tint=tone.clone().lerp(new C(0x898a54),patina*.86);
        const fillet=(r-.458)/.042;
        const lum=(.68+fillet*.34)*light*(.976+.026*Math.sin(3*a+py)+.032*Math.sin(15*a+py*4));
        tint.multiplyScalar(lum).lerp(new C(0xb3a084),scuff*.47);
        if(dist<.001&&isRim)tint.multiplyScalar(1.65);
        return vert(new V(rr*x,py,rr*z),tint,u,py/2.4,dist<.045?.23:.76);
      });
      if(last)band(last,row);
      if(k===0||k===levels.length-1)edges.push(row);
      last=row;
    }
  }
  // Recessed bedding between drums fills the shadow line right to the core.
  for(let i=1;i<4;i+=2){
    const y=(i+1)*.4;
    const b=section.map(({x,z,u})=>vert(new V(.349*x,y,.349*z),new C(0x725c48),u,y/2.4,0));
    band(edges[i],b);band(b,edges[i+1]);
  }
  // A square hole for the centering dowel was cut on each seating face.
  for(let side=0;side<2;side++){
    const y=side*2.4,dir=side?-1:1,base=side?0xd9cbb2:0xac9c81;
    let old=edges[side?5:0].map(id=>{
      const pt=new V().fromArray(p,id*3);
      return vert(pt,new C().fromArray(col,id*3),.5+pt.x,.5+pt.z,0);
    });
    const seat=[
      [.338,0,false,base],[.211,0,false,base],[.088,0,true,base],
      [.069,.009,true,0xb7a589],[.065,.017,true,0x937958],
      [.065,.109,true,0x4d4132]
    ];
    for(const [r,h,rect,c] of seat){
      const row=section.map(({x,z})=>{
        const dist=rect?r/Math.max(Math.abs(x),Math.abs(z)):r;
        return vert(new V(x*dist,y+dir*h,z*dist),new C(c),.5+x*dist,.5+z*dist,0);
      });
      band(old,row,!side);old=row;
    }
    const center=vert(new V(0,y+dir*.109,0),new C(0x3f352d),.5,.5);
    for(let i=0;i<count;i++)ni.push(center,old[i+1-side],old[i+side]);
  }
  const indexed=new THREE.BufferGeometry();
  indexed.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
  indexed.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  indexed.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
  indexed.setIndex(ni);indexed.computeVertexNormals();
  const g=indexed.toNonIndexed(),soft=g.getAttribute('normal').clone();
  g.computeVertexNormals();const normals=g.getAttribute('normal');
  for(let i=0;i<normals.count;i++){
    const normal=new V().fromBufferAttribute(normals,i);
    normal.lerp(new V().fromBufferAttribute(soft,i),smooth[ni[i]]).normalize();
    normals.setXYZ(i,normal.x,normal.y,normal.z);
  }
  const stone=new THREE.MeshStandardMaterial({
    name:'Fluted limestone · ochre, chalk and weathered lichen',map:travertine(random),
    vertexColors:true,roughness:.851
  });
  const mesh=new THREE.Mesh(g,stone);mesh.name='Fluted ashlar drums';root.add(mesh);
  return root;
}
