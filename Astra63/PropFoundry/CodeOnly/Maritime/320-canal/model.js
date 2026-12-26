import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// 마을 돌분수 • stone basin, 3.0 m across. Set the origin flush with the paving.
export const view = [.654,.587,1];

export function createProp() {
  const fountain=new THREE.Group();
  fountain.name='마을 돌분수';
  const {PI,cos,sin,abs}=Math, tau=2*PI;
  const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
  const C=h=>new THREE.Color(h);
  const polar=(a,r,y)=>V(r*sin(a),y,r*cos(a));
  let seed=3912729;
  function random() { seed=Math.imul(seed,1664525)+1013904223>>>0;return seed/4294967296; }
  const sets=[];
  function material(name,roughness,metalness=0) {
    const mat=new THREE.MeshStandardMaterial({name,roughness,metalness,vertexColors:true});
    const group={mat,parts:[]};sets.push(group);return group;
  }
  const stone=material('Honey limestone • worn edges',.79);
  const mortar=material('Cool grey pointing',.96);
  const metal=material('Old brass with verdigris',.37,.52);
  const water=material('Turquoise spring water',.284,.11);
  const head=material('Aerated water',.39);
  // Soft mineral blooms, brush-shaped inclusions, and sparse pits. Oblique
  // object-space UVs carry the same grain over the top and front chamfers.
  function limewash(){
    if(typeof document==='undefined')return;
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=512;
    const c=canvas.getContext('2d');
    c.fillStyle='#e5e6e7';c.fillRect(0,0,512,512);
    for(let i=0;i<920;i++){
      const x=random()*512,y=random()*512,w=i<90?18+random()*71:random()*12+.4,h=w*(.22+.58*random());
      c.fillStyle=i%4===0?'rgba(255,255,246,.27)':i%5===0?'rgba(83,92,97,.103)':'rgba(97,80,68,.057)';
      c.beginPath();
      for(let j=0;j<8;j++){
        const a=j*PI/4;
        c.lineTo(x+w*cos(a)*(.613+random()*.51),y+h*sin(a)*(.533+random()*.59));
      }
      c.fill();
    }
    for(let i=0;i<146;i++){
      const x=random()*512,y=random()*512,w=random()*2.5+.35;
      for(const j of [1,0]){
        c.fillStyle=j?'rgba(255,248,213,.46)':'rgba(61,57,52,.27)';
        c.beginPath();c.ellipse(x,y+j*.71,w,w*.64,-.25,0,tau);c.fill();
      }
    }
    const map=new THREE.CanvasTexture(canvas);
    map.name='Weathered limestone inclusions';map.colorSpace=THREE.SRGBColorSpace;
    map.wrapS=map.wrapT=THREE.RepeatWrapping;
    map.anisotropy=4;
    stone.mat.map=map;
    for(const part of stone.parts) {
      const {position,uv}=part.attributes;
      for(let i=0;i<position.count;i++){
        const x=position.getX(i),y=position.getY(i),z=position.getZ(i);
        uv.setXY(i,1.32*x-.996*z+.437*y,.65*x+.879*z+1.23*y);
      }
    }
  }
  function part(batch) {
    const pos=[],uv=[],idx=[],color=[];
    function vertex(p,col,u,v) {
      pos.push(...p); color.push(col.r,col.g,col.b); uv.push(u,v);
      return pos.length/3-1;
    }
    function quad(a,b,c,d){idx.push(a,b,c,a,c,d);}
    function end() {
      const g=new THREE.BufferGeometry();
      for(const [name,array,stride] of [['position',pos,3],['color',color,3],['uv',uv,2]])
        g.setAttribute(name,new THREE.Float32BufferAttribute(array,stride));
      g.setIndex(idx);
      g.computeVertexNormals();
      batch.parts.push(g);
    }
    return {vertex,idx,quad,end};
  }
  // A turned profile; the last channel lets the scallops rise out of the bowl.
  function turned(batch,n,rows,warp=null,start=0) {
    const m=part(batch);
    for(let j=0;j<rows.length;j++) {
      const [r,y,hex,scale=1]=rows[j];
      for(let i=0;i<n;i++) {
        const a=tau*i/n+start;
        const p=polar(a,r,y), c=C(hex).multiplyScalar(scale);
        if(warp)warp(p,c,a,i,j);
        const ix=m.vertex(p,c,i/n,j/(rows.length-1));
        const next=i===n-1?ix+1-n:ix+1;
        if(j)m.quad(ix-n,next-n,next,ix);
      }
    }
    const last=rows.length-1;
    for(const j of [0,last]) {
      const k=m.vertex(V(0,rows[j][1],0),C(rows[j][2]),.5,.5);
      for(let i=0;i<n;i++) {
        const a=j*n+i,b=j*n+(i+1)%n;
        if(j)m.idx.push(k,a,b); else m.idx.push(k,b,a);
      }
    }
    m.end();
  }
  const shell=[[0,.11],[.031,0],[.968,0],[1,.133],[1,.781],[.956,.933],
    [.875,1],[.099,1],[.026,.931],[0,.78]];
  // The joints are staggered between courses. Chamfering both ends leaves
  // a thin recessed bed of mortar visible between neighbouring voussoirs.
  function course(count,offset,r0,r1,base,h,colors) {
    for(let i=0;i<count;i++) {
      const m=part(stone), sector=tau/count;
      const center=offset+i*sector, gap=.0049/r1;
      const rise=.009*random()-.0045;
      const depth=.012*random()-.006;
      const tilt=.014*random()-.007;
      const color=C(colors[Math.floor(random()*colors.length)]);
      const age=random();
      const section=[0,.036,.275,.55,.772,.96,1];
      const n=shell.length;
      for(let s=0;s<section.length;s++) {
        const t=section[s], a=center+(sector-gap*2)*(t-.5);
        const edge=(s===0||s===section.length-1);
        const weather=(i===3||i===5||i===11)?1:.55;
        for(const [j,[width,v]] of shell.entries()) {
          const r=r0+(r1-r0+depth)*width+(edge?.014*(1-width*2):0)+.005*(random()-.5);
          const y=base+v*(h+rise)+tilt*(t-.5)+(edge?.015*(1-2*v):0)+.0045*(random()-.5);
          const shade=[.67,.62,.666,.85,.97,1.18,1.114,1.018,.83,.69][j];
          const col=color.clone().lerp(C(0x456549),Math.max(0,1-v)*(.32+age*.54)*weather)
            .multiplyScalar(shade*(.917+.139*random())*(edge?.825:1));
          const k=m.vertex(polar(a,r,y),col,t,j/n);
          if(s) {
            const next=(j+1)%n+k-j;
            m.quad(k-n,k,next,next-n);
          }
        }
      }
      for(const e of [0,1]) {
        const a=center+(sector-gap*2)*(e-.5);
        const k=m.vertex(polar(a,(r0+r1)*.5,base+h*.5),color.clone().multiplyScalar(.575),.5,.5);
        const start=e*n*(section.length-1);
        for(let j=0;j<n;j++) {
          const x=start+j,y=start+(j+1)%n;
          if(e)m.idx.push(k,x,y); else m.idx.push(k,y,x);
        }
      }
      m.end();
    }
  }
  turned(stone,48,[[1.384,0,0x6b7063],[1.449,.025,0x7b7866],[1.457,.098,0x99907a],
    [1.442,.129,0xb7ad8e],[1.376,.15,0xbeb498]]);
  turned(mortar,48,[[1.35,.102,0x625f54],[1.381,.166,0x726e5d],[1.382,.374,0x706a5d],
    [1.414,.413,0x665d54],[1.455,.445,0x696156],[1.446,.536,0x756e60],
    [1.211,.54,0x797971],[1.21,.465,0x536d68],[1.283,.404,0x475f53],[1.286,.355,0x676c5b]]);
  course(15,0,1.263,1.423,.142,.257,[0x93856c,0xad9c7e,0x8b8074,0x9c8871,0x85867b]);
  course(15,PI/15,1.188,1.502,.406,.176,[0xc3b399,0xb4ab97,0xc9b693,0xb9a98a,0xb4a690]);

  // The broad foot has mineral staining at the waterline, then a fluted neck.
  turned(stone,40,[[.44,.31,0x656e5b],[.466,.485,0x577f6c],[.465,.548,0x728c75],
    [.445,.589,0xa99f83],[.408,.61,0xcdc2a2],[.369,.616,0xb4a788],
    [.36,.641,0x89846e],[.353,.679,0xa3997f],[.307,.7,0xc2b393],
    [.256,.752,0xaf9f87],[.205,.881,0xa99b84],[.212,.99,0xb5a88e],
    [.238,1.047,0xb7aa8c],[.285,1.074,0x89856b],[.296,1.116,0x827864]],
    (p,c,a,i,j)=>{
      if(j>=9&&j<=12) {
        const f=.5+.5*cos(10*a);
        p.x*=1+.104*f;p.z*=1+.104*f;
        c.multiplyScalar(.773+.263*f);
      }
    });
  function bronze(y,r,h) {
    turned(metal,32,[[r*.932,y,0x546457],[r,y+h*.18,0x876238],[r*1.008,y+h*.61,0xd0904a],
      [r*.999,y+h*.837,0xf6c974],[r*.948,y+h,0x9b773c]],
      (p,c,a)=>c.lerp(C(0x397667),Math.max(0,sin(a*4.2)*.51)));
  }
  bronze(.621,.372,.04);
  bronze(1.045,.277,.047);
  const gapAngle=.124;
  turned(stone,96,[[.255,1.073,0x79715e],[.338,1.098,0x8c826b],[.371,1.14,0xb4a68d],
    [.409,1.163,0xcab99e],[.517,1.19,0x958d76],[.632,1.246,0xad9d82],
    [.709,1.328,0xc6bba5],[.727,1.389,0xbbad96],[.718,1.412,0x878270],
    [.763,1.426,0xaba288],[.794,1.461,0xc2b8a0],[.794,1.517,0xcbbea5],
    [.77,1.545,0xe3cfaf],[.692,1.545,0xc8bea8],[.667,1.523,0x9f9c85],
    [.652,1.456,0x789480],[.566,1.358,0x778e75]],(p,c,a,i,j)=>{
      if(j>=4&&j<8) {
        const f=.5+.5*cos((a-gapAngle)*24);
        const s=1+f*[.042,.051,.04,.005][j-4];
        p.x*=s; p.z*=s; c.multiplyScalar(.781+.255*f);
      }
      if(j>=9&&j<=15) {
        const dist=Math.min(i%16,16-i%16);
        const f=dist<3?[1,.90,.184][dist]:0;
        p.y-=f*[.033,.046,.084,.107,.094,.092,.042][j-9];
        c.lerp(C(0x659581),f*.6);
      }
    },gapAngle);
  turned(stone,24,[[.218,1.384,0x6c8a76],[.218,1.518,0x839a80],[.207,1.566,0xbaa992],
    [.166,1.586,0xd1c09f],[.114,1.648,0xa9957b],[.094,1.746,0xa99b82],[.114,1.801,0x827d66]]);
  bronze(1.574,.17,.033);
  turned(metal,24,[[.104,1.724,0x4f7461],[.115,1.764,0x599178],[.154,1.81,0x936331],
    [.143,1.855,0xd69651],[.112,1.886,0xf4ca72],[.079,1.891,0x996938],[.059,1.86,0x456557]]);

  function drop(batch,p,w,h,d,hex,tilt=0,n=7) {
    const g=new THREE.SphereGeometry(1,n,5);
    const col=C(hex),colors=[];
    const pos=g.attributes.position;
    for(let i=0;i<pos.count;i++) {
      const t=.88+pos.getY(i)*.227;
      colors.push(t*col.r,t*col.g,t*col.b);
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    g.scale(w,h,d); g.rotateZ(tilt); g.translate(...p);
    batch.parts.push(g);
  }
  function stream(batch,path,n,radius,shade,sides=7,ratio=1) {
    const m=part(batch);
    let normal=V(.908,.17,-.09).normalize();
    for(let j=0;j<=n;j++) {
      const t=j/n,p=path(t),tan=path(Math.min(1,t+.001)).sub(path(Math.max(0,t-.001))).normalize();
      normal.addScaledVector(tan,-normal.dot(tan)).normalize();
      const bis=tan.clone().cross(normal);
      const r=radius(t);
      for(let k=0;k<sides;k++) {
        const a=k*tau/sides;
        const q=p.clone().addScaledVector(normal,r*cos(a)).addScaledVector(bis,r*ratio*sin(a));
        const ix=m.vertex(q,shade(t,a),k/sides,t),next=k===sides-1?ix+1-sides:ix+1;
        if(j)m.quad(ix-sides,next-sides,next,ix);
      }
    }
    for(const j of [0,n]) {
      const k=m.vertex(path(j/n),shade(j/n,0),.5,.5);
      for(let a=0;a<sides;a++) {
        const x=j*sides+a,y=j*sides+(a+1)%sides;
        if(j)m.idx.push(k,x,y);else m.idx.push(k,y,x);
      }
    }
    m.end();
  }
  function pool(y,r,n) {
    const rings=[[.01,-.025,0x0d3e55],[.298,0,0x09566e],[.392,.005,0x0c7476],
      [.555,.011,0x0f9199],[.686,.003,0x21a7aa],[.828,.006,0x43bdb6],[.932,0,0x299999],[1,0,0x0d6a7a]];
    const m=part(water);
    for(const [j,[f,h,hex]]of rings.entries())for(let i=0;i<n;i++) {
      const a=tau*i/n;
      const q=polar(a,f*r,y+h+.006*sin(a*8+f*18)+.003*cos(a*21+f*15));
      const col=C(hex).multiplyScalar(.957+.065*sin(a*14+f*19)+.128*random());
      const k=m.vertex(q,col,.5+q.x/(r*2),.5+q.z/(r*2)),next=i===n-1?k-n+1:k+1;
      if(j)m.quad(k-n,k,next,next-n);
    }
    m.end();
  }
  pool(.48,1.227,72); pool(1.467,.691,48);
  function ripple(center,r,thickness,a,span,color) {
    const point=t=>center.clone().add(polar(a+t*span,r+.005*sin(t*15),.003*sin(t*12)));
    stream(head,point,14,t=>thickness*(.117+.883*sin(t*PI)),()=>C(color),5,.61);
  }
  const spray=(t,a)=>C(0x28aec3).lerp(C(0xd9ffff),.131+.117*sin(3*a+t*6)+.462*t*t)
    .multiplyScalar(.92+.101*sin(a+3*t));
  for(let i=0;i<6;i++) {
    const a=gapAngle+i*tau/6;
    const end=.944+.08*random(), width=.047+random()*.013;
    // The stream follows the lip of the spillway before turning down.
    const pour=t=>polar(a+.008*sin(t*6),.58+(end-.58)*(t*(1.88-.88*t)),1.436+.635*t-1.618*t*t);
    stream(water,pour,15,t=>width*(1.161-.51*sin(t*PI)+.365*Math.exp(-t*12)),spray,9,.888);
    for(let j=0;j<2;j++) {
      const p=t=>{
        const u=t*.78+.04+j*.117;
        return pour(u).add(polar(a+(j===0?.4:-.63),width*(1.025-.475*sin(u*PI)),.006));
      };
      stream(head,p,10,t=>.006*Math.sin(PI*(t*.968+.016)),()=>C(0xd9ffff),4);
    }
    const base=polar(a,end,.501);
    ripple(base,.116,.013,a+.46,PI*1.77,0xc6fffb);
    ripple(base,.16,.009,a+2,PI*1.25,0x88f2e5);
    ripple(base,.198,.006,a+3.36,PI*.765,0x7ceada);
    for(let k=0;k<6;k++) {
      const angle=k*tau/6+a, w=.028+.032*random();
      drop(head,base.clone().add(polar(angle,.052,.012*random())),w,w*.775,w,0xc4fdf5,0,6);
      if(k%2===0)drop(water,base.clone().add(polar(angle,.084+.04*random(),.06+.09*random())),
        .014,.028,.014,0x94e7e9,random()*.7-.35,6);
    }
    const p=pour(.47+.355*random()).add(polar(a+.61,.082,0));
    drop(water,p,.016,.046,.016,0x93eef1,.086,6);
  }
  const jet=t=>V(.013*sin(t*7),1.854+t*.395,.011*cos(t*6));
  stream(water,jet,10,t=>.071-.038*sin(PI*t)-.018*t,spray,10);
  drop(head,jet(1),.053,.049,.048,0xc6ffff,.21,9);
  for(let i=0;i<5;i++) {
    const a=.594+tau*i/5,r=.368+.079*random(),h=2.081+.077*random();
    const fall=t=>polar(a+.09*t,r*t,h+.556*t-(h-.886)*t*t);
    stream(water,fall,15,t=>.014+.019*(1-t)*(1-t)+.007*t,spray,7);
    const q=fall(.51).add(polar(a,.073,.054*random()));
    drop(water,q,.019,.031,.018,0x91f0f0,.52*cos(a));
    const impact=polar(a+.09,r,1.484);
    drop(head,impact,.06,.034,.064,0xc0fafa,0,8);
    ripple(impact,.085,.01,a,5.36,0xbefafa);
    ripple(impact,.124,.006,a+1.5,3.25,0x8fe8e2);
  }
  limewash();
  for(const {mat,parts} of sets) {
    const g=mergeGeometries(parts,false);
    const item=new THREE.Mesh(g,mat);
    item.name=mat.name;
    fountain.add(item);
    for(const piece of parts)piece.dispose();
  }
  return fountain;
}
