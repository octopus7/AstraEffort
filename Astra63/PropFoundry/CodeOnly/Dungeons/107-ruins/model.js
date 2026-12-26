import * as THREE from 'three';

// 기울어진 아치 — the two feet are cut at the soil line after settling.
// Nominal passage 2.38 m, 0.95 m deep. Place at the midpoint of the feet.
export const view = [0.39, 0.235, 1];

export function createProp() {
  const group = new THREE.Group();
  group.name = '기울어진 아치';
  const {sin,cos,PI,min,max} = Math;
  const V = (x,y,z=0) => new THREE.Vector3(x,y,z);
  const C = c => new THREE.Color(c);
  let seed=7811;
  const rng=()=> (seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296;
  const rnd=(lo,hi)=>lo+(hi-lo)*rng();
  const choice=a=>a[Math.floor(rng()*a.length)];
  const stone=[],green=[];
  const tau=.228, cs=cos(tau), sn=sin(tau);
  function tri(buf,a,b,c,ca,cb=ca,cc=ca) {
    const n=b.clone().sub(a).cross(c.clone().sub(a)).normalize();
    const axis=Math.abs(n.z)>.58?0:Math.abs(n.x)>.6?1:2;
    [a,b,c].forEach((v,i)=>{
      const {x,y,z}=v, color=[ca,cb,cc][i];
      buf.push(x*cs+y*sn,y*cs-x*sn,z,color.r,color.g,color.b,
        (axis===1?z:x)*.61,(axis===2?z:y)*.61);
    });
  }
  function quad(buf,a,b,c,d,ca,cb=ca,cc=ca,cd=ca) {
    tri(buf,a,b,c,ca,cb,cc);tri(buf,a,c,d,ca,cc,cd);
  }
  const tint=(col,f)=>col.clone().multiplyScalar(f);
  // The exposed faces, worn arrises and the dark joint beds share a single mesh.
  function ashlar(poly,depth,bevel,hue,offset=0,weather=0) {
    const p=poly.map(a=>V(...a)), N=p.length;
    const center=p.reduce((u,v)=>u.add(v),V(0,0)).divideScalar(N);
    const col=tint(C(hue),.88);
    const rings=[[],[],[],[]],shades=[[],[],[],[]];
    const d=depth/2;
    for(let i=0;i<N;i++) {
      const v=p[i], u=p[(i+N-1)%N], w=p[(i+1)%N];
      const n1=V(u.y-v.y,v.x-u.x).normalize(),n2=V(v.y-w.y,w.x-v.x).normalize();
      const inset=n1.clone().add(n2).multiplyScalar(bevel*rnd(.79,1.12)/max(.72,1+n1.dot(n2)));
      const h=THREE.MathUtils.clamp((v.y-center.y)*2,-1,1);
      const base=tint(col,rnd(.9,1.05)+.102*h);
      if(weather>0 && h>-.4)base.lerp(C(0x657132),weather*rnd(.22,1.2));
      const height=v.y*cs-v.x*sn;
      if(height<.62)base.lerp(C(0x585733),(.62-height)*rnd(.62,1.32));
      [-d,-d+bevel,d-bevel,d].forEach((z,k)=>{
        const r=v.clone();
        if(k===0||k===3) r.add(inset);
        r.z=z+offset;
        rings[k].push(r);
        shades[k].push(tint(base,k===1||k===2?.83:1));
      });
    }
    for(let k=0;k<3;k++)for(let i=0;i<N;i++){
      const j=(i+1)%N, a=rings[k], b=rings[k+1],u=shades[k],v=shades[k+1];
      const f=k===1?rnd(.88,1.03):rnd(1.06,1.25);
      quad(stone,a[i],a[j],b[j],b[i],tint(u[i],f),tint(u[j],f),tint(v[j],f),tint(v[i],f));
    }
    for(const k of [0,3]) {
      const cap=center.clone(); cap.z=offset+(k===0?-d:d);
      for(let i=0;i<N;i++){
        let j=(i+1)%N, a=k===0?j:i,b=k===0?i:j;
        tri(stone,cap,rings[k][a],rings[k][b],tint(col,.996),shades[k][a],shades[k][b]);
      }
    }
  }
  function worn(corners,wear,breaks=[]) {
    const vs=corners.map(c=>V(...c));
    let result=[];
    vs.forEach((v,i)=>{
      const cut=wear*(breaks[i]||rnd(.33,1.28));
      for(const j of [-1,1]) {
        const nxt=vs[(i+j+vs.length)%vs.length];
        const t=min(.39,cut*rnd(.65,1.25)/v.distanceTo(nxt));
        result.push(v.clone().lerp(nxt,t).toArray());
      }
    });
    return result;
  }
  const sand=[0xb7a482,0xcabd9e,0xb59f7f,0xc9b895,0xa59e8a,0xd2c1a6,0xb29c80];
  const trim=[0xd7c6a4,0xcbb590,0xd8c7ac,0xbcab8e];
  function block(x,y0,y1,width,depth,b,hue,r=.061,ground=false,weather=0,damage=[]) {
    const x0=x-width/2,x1=x+width/2;
    const foot=x=>ground?x*sn/cs:y0;
    const verts=[[x0,foot(x0)],[x1,foot(x1)],[x1,y1],[x0,y1]];
    ashlar(worn(verts,r,damage),depth,b,hue,0,weather);
  }
  const S=2.15, R=1.59, inner=1.19;
  const fractures=[];
  for(const sign of [-1,1]) {
    const x=R*sign,floor=x*sn/cs;
    block(x,0,floor+.355,1.086,1.20,.048,0x968d74,.066,true,.45);
    block(x,floor+.35,floor+.495,.978,1.103,.032,0xb4a887,.032,false,.55);
    const start=floor+.49,end=S-.305,n=sign<0?4:2;
    for(let i=0;i<n;i++){
      const y=start+(end-start)*i/n,t=start+(end-start)*(i+1)/n;
      const bx=x+rnd(-.018,.018),width=rnd(.747,.802),depth=rnd(.878,.95);
      if(i===0&&sign>0 || i===2&&sign<0){
        const s=sign;
        fractures.push([[[bx+.087*s,t-.045],[bx+.105*s,t-.112],[bx+.034*s,t-.18],[bx+.068*s,t-.224],
          [bx-.04*s,t-.28],[bx-.015*s,t-.306],[bx-.058*s,t-.38]],depth/2,.017],
          [[[bx+.034*s,t-.18],[bx-.074*s,t-.161],[bx-.117*s,t-.183],[bx-.174*s,t-.153]],depth/2,.008]);
      }
      block(bx,y+.002,t-.002,width,depth,.043,
        choice(sand),.082,false,i===0?.45:.08, i===1?[0,0,2.85,0]:[]);
    }
    block(x,end-.004,end+.108,.866,.973,.024,0xa69a7e,.036);
    block(x,end+.102,S-.047,1.036,1.108,.034,choice(trim),.041,false,.42);
    block(x,S-.055,S+.006,1.066,1.132,.018,0xc3b491,.026,false,.44);
  }
  const polar=(ang,r)=>[r*cos(ang),S+r*sin(ang)];
  const N=15;
  function segment(a,b,ri,ro,depth,bev,col,chips,weather=0,delta=0) {
    const poly=[polar(a,ri),polar(a+delta,ro),polar(b-delta,ro+rnd(-.014,.014)),polar(b,ri)];
    ashlar(worn(poly,bev*1.38,chips),depth,bev,col,0,weather);
  }
  for(let i=0;i<N;i++){
    const a=i*PI/N+.0012,b=(i+1)*PI/N-.0012;
    const key=i===7, step=rnd(-.028,.018)-(i===11?.06:0);
    const d=key?1.145:rnd(.898,.955);
    segment(a,b,inner+step-(key?.13:0),key?2.205:1.955+step,d,key?.048:.034,
      key?0xddc8a3:choice(sand),i===3?[0,2.75,0,0]:i===10?[0,0,3.75,1.7]:[],.24);
    if(!key && i!==3 && i!==10 && i!==11) {
      segment(a,b,1.886+step,2.043+step,1.032,.024,choice(trim),[],.44);
    }
    if(!key && i!==11 && i!==12) {
      segment(a+.002,b-.002,inner-.007+step,inner+.109+step,.986,.019,choice(trim),[],.08);
    }
  }
  // Fracture lines taper into the exposed stone and have a sunlit broken lip.
  function fissure(points,z,w=.014) {
    for(const side of [-1,1]) {
      const p=points.map(([x,y])=>V(x,y,(z+.001)*side));
      for(let k=0;k<p.length-1;k++){
        const a=p[k],b=p[k+1],n=b.clone().sub(a).normalize();
        const off=V(-n.y,n.x).multiplyScalar(w*(p.length-1-k)/p.length);
        const a1=a.clone().add(off),b1=b.clone().addScaledVector(off,.78);
        quad(stone,a,b,b1,a1,C(0x615840));
        quad(stone,a1,b1,b1.clone().addScaledVector(off,.57),a1.clone().addScaledVector(off,.6),C(0xddc8aa));
      }
    }
  }
  fissure([[-.115,4.268],[-.056,4.14],[-.093,4.10],[.036,4.019],[.025,3.897],[.115,3.785]],.5725,.024);
  fissure([[-.091,4.1],[-.14,4.075],[-.184,3.983]],.5725,.012);
  fractures.forEach(f=>fissure(...f));
  // Ivy runs follow the relief. Each leaf has a raised rib and folded shoulders.
  function leaf(p,theta,L,side) {
    const along=V(sin(theta),-cos(theta),side*.2),across=V(cos(theta),sin(theta),0);
    const point=(x,y,h)=>p.clone().addScaledVector(along,y*L).addScaledVector(across,x*L).add(V(0,0,h*L*side));
    const c=C(choice([0x71953f,0x80a144,0x527d3b,0x517438,0x96ae42,0x748e3e,0x9fae4f]));
    const mid=point(0,.35,.22),top=point(0,0,.05),tip=point(0,1,.075);
    for(const s of [-1,1]){
      const l=point(.286*s,-.04,0),m=point(.45*s,.342,.024),j=point(.235*s,.487,.014);
      const lit=tint(c,s===-1?1.24:.86);
      tri(green,top,l,mid,tint(c,.6),lit,tint(lit,1.19));
      tri(green,mid,l,m,tint(lit,1.13),lit,c);
      tri(green,mid,m,j,lit,c,tint(c,.92));
      tri(green,mid,j,tip,tint(lit,1.2),lit,tint(lit,.63));
    }
  }
  function ivy(nodes,side,scale=1){
    let idx=0;
    for(let i=0;i<nodes.length-1;i++){
      const p=V(...nodes[i]),q=V(...nodes[i+1]);
      p.z*=side;q.z*=side;
      const n=q.clone().sub(p).normalize(),off=V(-n.y,n.x).multiplyScalar(.011*scale);
      quad(green,p.clone().sub(off),q.clone().sub(off),q.clone().add(off),p.clone().add(off),C(0x556137));
      const count=Math.ceil(q.distanceTo(p)/(.084*scale));
      for(let k=0;k<count;k++) {
        const v=p.clone().lerp(q,(k+.1)/count);
        const s=(idx++%2?1:-1),theta=rnd(.32,1.29)*s+.16;
        leaf(v,theta,rnd(.132,.242)*scale*(i===nodes.length-2?.74:1),side);
      }
    }
  }
  for(const s of [-1,1]){
    ivy([[-.604,4.115,.22],[-.71,4.014,.55],[-.94,3.887,.557],[-1.07,3.67,.534],[-1.03,3.42,.538],[-1.225,3.2,.51],[-1.17,2.866,.543],[-1.26,2.62,.525]],s);
    ivy([[-1.068,3.841,.19],[-1.19,3.78,.542],[-1.50,3.542,.553],[-1.662,3.247,.544],[-1.74,2.98,.54]],s,.97);
    ivy([[-1.06,3.579,.532],[-.851,3.37,.524],[-.713,3.19,.52],[-.781,2.878,.514]],s,.76);
    ivy([[1.581,3.424,.251],[1.681,3.251,.553],[1.76,3.014,.55],[1.817,2.697,.552],[1.674,2.496,.505],[1.8,2.188,.578],[1.699,1.94,.58],[1.846,1.653,.504]],s,.92);
    ivy([[1.821,2.14,.52],[1.99,2.101,.587],[2.042,1.919,.58],[2.007,1.745,.505]],s,.75);
    ivy([[-1.766,.137,.393],[-1.912,.133,.519],[-1.969,.08,.569],[-2.011,.018,.589]],s,.61);
    ivy([[-1.529,2.09,.447],[-1.69,2.116,.589],[-1.797,2.016,.607],[-1.717,1.844,.543]],s,.71);
  }
  // Subtle mineral bands painted in stone-space across all cut faces.
  const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
  const ctx=canvas.getContext('2d'),im=ctx.createImageData(256,256);
  const values=Array.from({length:1024},()=>rng());
  function noise(x,y,k) {
    const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j;
    const sample=(i,j)=>values[(i%k)+32*(j%k)];
    return ((1-a)*sample(i,j)+a*sample(i+1,j))*(1-b)+((1-a)*sample(i,j+1)+a*sample(i+1,j+1))*b;
  }
  for(let j=0;j<256;j++)for(let i=0;i<256;i++){
    const u=i/256,v=j/256;
    const grain=noise(u*6,v*6,6)*19+noise(u*12,v*24,12)*13+noise(u*32,v*64,32)*9;
    const g=215+grain+rng()*4;
    im.data.set([g+1,g,g-1,255],4*(j*256+i));
  }
  ctx.putImageData(im,0,0);
  const map=new THREE.CanvasTexture(canvas);map.wrapS=map.wrapT=THREE.RepeatWrapping;map.colorSpace=THREE.SRGBColorSpace;
  for(const [buffer,name,tex] of [[stone,'Honey limestone • aged cut faces',map],[green,'Wild ivy • folded leaves',null]]) {
    const geo=new THREE.BufferGeometry(), a=new THREE.InterleavedBuffer(new Float32Array(buffer),8);
    geo.setAttribute('position',new THREE.InterleavedBufferAttribute(a,3,0));
    geo.setAttribute('color',new THREE.InterleavedBufferAttribute(a,3,3));
    geo.setAttribute('uv',new THREE.InterleavedBufferAttribute(a,2,6));
    geo.computeVertexNormals();
    const mat=new THREE.MeshStandardMaterial({name,vertexColors:true,roughness:tex?.94:.74,map:tex,side:THREE.DoubleSide});
    const mesh=new THREE.Mesh(geo,mat);mesh.name=name;group.add(mesh);
  }
  return group;
}
