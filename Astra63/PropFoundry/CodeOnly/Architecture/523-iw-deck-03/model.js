import * as THREE from 'three';

export const view = [.57,1.12,1];

// 4 x 4 m repeating factory bay, +Z street. Set the walking plane at y=0.
// Half blocks meet continuously across the X cuts. The girders run along X.
export function createProp() {
  const root = new THREE.Group();
  root.name = 'End grain mill floor and four bearing joists';
  const tau = Math.PI*2;
  const {sin,cos,abs,pow,max,min,hypot} = Math;
  function rng(seed){
    return ()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  }

  // Sections through different parts of 64 stems. Some include pith, others
  // come from the flanks. Rays cross the denser, darker latewood in each ring.
  function endGrain() {
    if (typeof document==='undefined') return null;
    const c=document.createElement('canvas'), n=160, rand=rng(52811);
    c.width=c.height=n*8;
    const ctx=c.getContext('2d'), tile=ctx.createImageData(n,n);
    for(let k=0;k<64;k++){
      const u=k%8*n,v=Math.floor(k/8)*n;
      const cx=rand()*1.84-.42, cy=rand()*1.76-.38;
      const count=6.2+rand()*5, seed=rand()*tau;
      const tilt=rand()*tau, skew=.83+rand()*.31, cut=rand()*.14-.07;
      const ca=cos(tilt), sa=sin(tilt);
      const streak=rand()*tau, rays=35+Math.floor(rand()*34);
      for(let j=0;j<n;j++) for(let i=0;i<n;i++) {
        const x=i/n-cx,y=(j/n-cy)*.8;
        const a=(x*ca+y*sa)*skew,b=y*ca-x*sa;
        const r=hypot(a,b), t=Math.atan2(b,a);
        const d=r*(1+.039*sin(3*t+seed)+.024*cos(6*t+streak)+.009*sin(13*t+3*r));
        const years=d*count+.21*sin(19*d+seed)+.15*sin(36*d+streak)+.04*sin(b*36+4*a)+.032*rand();
        const f=years-Math.floor(years);
        const band=max(0,1-abs(f-.235)*4.3);
        const vessels=pow(max(0,cos(t*rays+.8*sin(t*11+d*3))),30);
        const medullary=pow(max(0,cos(t*21+streak)),78);
        const scar=pow(max(0,sin((x*cut+y)*206+seed)),41);
        const shade=1-.365*band*band-.085*f-.089*vessels+.085*medullary-.073*scar
          -.073*cos(6*d+streak)-.52*max(0,1-r*12)+(rand()-.5)*.104-(rand()<.007?.16:0);
        const p=4*(j*n+i);
        tile.data[p]=255*shade; tile.data[p+1]=244*shade; tile.data[p+2]=220*shade; tile.data[p+3]=255;
      }
      ctx.putImageData(tile,u,v);
      ctx.save();
      ctx.translate(u,v);
      ctx.beginPath();ctx.rect(0,0,n,n);ctx.clip();
      if (rand()<.61) {
        const az=Math.atan2(.5-cy,.5-cx)+(rand()-.5)*1.1;
        const tx=cos(az),ty=sin(az),r0=rand()*.18;
        let shift=0;
        ctx.beginPath();
        const length=.18+rand()*.59;
        for(let i=0;i<23;i++) {
          const f=i/22, dist=r0+length*f;
          shift+=(rand()-.51)*.026;
          const x=(cx+tx*dist+shift*ty)*n, y=(cy+ty*dist-shift*tx)*n;
          if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);
        }
        ctx.strokeStyle='rgba(58,31,16,.8)';ctx.lineWidth=1.63;ctx.stroke();
      }
      ctx.restore();
    }
    const tex=new THREE.CanvasTexture(c);
    tex.name='Quartered oak annual ring atlas';
    tex.colorSpace=THREE.SRGBColorSpace;
    tex.anisotropy=4;
    return tex;
  }
  function straightGrain(){
    if(typeof document==='undefined')return null;
    const c=document.createElement('canvas'), rand=rng(36138);
    c.width=1024;c.height=256;
    const ctx=c.getContext('2d');
    ctx.fillStyle='#f6efde';ctx.fillRect(0,0,1024,256);
    for(let i=0;i<1580;i++){
      const x=rand()*1400-400, y=rand()*256, l=8+rand()*450;
      ctx.strokeStyle=rand()<.21?'#ffeeaf':'#6e401b';
      ctx.lineWidth=rand()*2+.15; ctx.globalAlpha=.06+rand()*.28;
      ctx.beginPath(); ctx.moveTo(x,y);
      ctx.bezierCurveTo(x+l*.31,y+3,x+l*.69,y-4,x+l,y+rand()*3);
      ctx.stroke();
    }
    const tex=new THREE.CanvasTexture(c);
    tex.name='Rift grain on vertical cuts and underboarding';
    tex.colorSpace=THREE.SRGBColorSpace;tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
    tex.anisotropy=4;
    return tex;
  }

  const batches = new Map();
  function surface(name, color, roughness, metalness=0, map=null){
    const m=new THREE.MeshStandardMaterial({name,color,roughness,metalness,map,vertexColors:true});
    batches.set(m,{position:[],uv:[],color:[],index:[]});
    return m;
  }
  const ends=surface('Burnished oak end grain',0xffffff,.59,0,endGrain());
  const grain=straightGrain();
  const edge=surface('Vertical end block fibres',0xffffff,.72,0,grain);
  const plank=surface('Sawn pitch pine decking',0xffffff,.72,0,grain);
  const pitch=surface('Tar bedding and compressed joints',0x352921,.87);
  const steel=surface('Teal mill beam enamel',0x305955,.51,.47);
  const iron=surface('Dark forged end plates',0x38484d,.49,.49);
  const nut=surface('Oiled steel coach bolts',0x969483,.41,.65);
  const white=new THREE.Color(0xffffff);
  function face(m,points,tint=white,light=1,uv=null) {
    const b=batches.get(m), base=b.position.length/3;
    for(let i=0;i<points.length;i++) {
      const [x,y,z]=points[i], l=Array.isArray(light)?light[i]:light;
      b.position.push(x,y,z);
      const ageing=m===ends ?
        .84+.079*sin(x*Math.PI+cos(z*Math.PI))+.06*cos(1.5*Math.PI*z)
           -.085*pow(.5+.5*cos(6*Math.PI*x+3*sin(3*Math.PI*z)),6) : 1;
      b.color.push(l*tint.r*ageing,l*tint.g*ageing,l*tint.b*ageing);
      if(uv) b.uv.push(...uv[i]); else b.uv.push(x+.7*z,y+.4*z);
    }
    for(let i=1;i+1<points.length;i++) b.index.push(base,base+i,base+i+1);
  }

  // Every block has a separate top bevel and four clipped vertical corners.
  const palette=[0xc28751,0xd19659,0xc08953,0xb67646,0xcb8e51,0xad7042,
    0xd4a16a,0xbe8653,0xce945b,0xab6942,0xc98b51,0xd59a5b,0xe1ab6e];
  const random=rng(1992), cut=.0026;
  for(let row=0;row<20;row++) {
    const odd=row%2;
    const stamps=[];
    for(let col=0;col<16;col++) {
      const color=new THREE.Color(palette[Math.floor(random()*palette.length)]);
      color.multiplyScalar(.877+random()*.204);
      stamps.push({color,k:Math.floor(random()*64),flip:random()<.5,wear:.0026+random()*.0021});
    }
    for(let col=0;col<16+odd;col++) {
      const {color,k,flip,wear}=stamps[col%16];
      const x0=-2+col*.25-odd*.125,z0=-2+row*.20;
      const left=x0< -2, right=x0+.25>2;
      const l=left?-2:x0+cut,r=right?2:x0+.25-cut;
      const near=z0+.2-cut,far=z0+cut;
      const jog=.0056+wear*.62;
      function perimeter(y,b){
        const a=l+(left?0:b),h=r-(right?0:b),c=near-b,d=far+b;
        const t=jog-b*.44;
        const west=left?0:t,east=right?0:t;
        const p=[[a,y,d+west],[a,y,c-west]];
        if(!left)p.push([a+t,y,c]);
        if(!right)p.push([h-t,y,c]);
        p.push([h,y,c-east],[h,y,d+east]);
        if(!right)p.push([h-t,y,d]);
        if(!left)p.push([a+t,y,d]);
        return p;
      }
      const top=perimeter(0,wear), bevel=perimeter(-wear*1.22,0), foot=perimeter(-.122,0);
      const uv=([x,y,z])=>{
        const u=(x-x0)*4,v=(z-z0)*5;
        return [(k%8+.018+(flip?1-u:u)*.964)/8,(Math.floor(k/8)+.018+(flip?1-v:v)*.964)/8];
      };
      face(ends,top,color,1,top.map(uv));
      for(let i=0;i<top.length;i++){
        const j=(i+1)%top.length;
        const p=[top[j],top[i],bevel[i],bevel[j]];
        if((left&&i===0)||(right&&bevel[i][0]===2&&bevel[j][0]===2)) {
          face(edge,p,color,.74,p.map(([x,y,z])=>[y*1.4,z*3]));
        } else face(ends,p,color,[1.052,1.052,.68,.68],p.map(uv));
        const wall=[bevel[j],bevel[i],foot[i],foot[j]];
        face(edge,wall,color,[.82,.82,.43,.43],wall.map(([x,y,z])=>[y*1.6+k*.078,(x+.774*z)*3]));
      }
      face(pitch,foot.reverse());
    }
  }

  // Extruded sections. The timber runs across the girder span. Cut profiles
  // remain open to view at the module boundary, with no projecting end hardware.
  function prism(m,section,a,b,alongX,tint=white) {
    const map=t=>section.map(([u,v])=>alongX?[t,v,-u]:[u,v,t]);
    const start=map(a),stop=map(b);
    const cap=THREE.ShapeUtils.triangulateShape(section.map(p=>new THREE.Vector2(...p)),[]);
    for(const tri of cap){
      face(m,tri.map(i=>stop[i]),tint,.88,tri.map(i=>section[i]));
      tri.reverse();
      face(m,tri.map(i=>start[i]),tint,.88,tri.map(i=>section[i]));
    }
    for(let i=0;i<section.length;i++) {
      const j=(i+1)%section.length;
      const [u,v]=section[i],[s,t]=section[j],width=hypot(u-s,v-t);
      const l=(s-u)/width;
      face(m,[start[i],start[j],stop[j],stop[i]],tint,.93-.077*l,
        [[a/2,u*4],[a/2,u*4+width*3],[b/2,u*4+width*3],[b/2,u*4]]);
    }
  }
  const rect=(x,y,w,h)=>[[x-w/2,y],[x+w/2,y],[x+w/2,y+h],[x-w/2,y+h]];
  prism(pitch,rect(0,-.141,4,.025),-2,2,false);
  for(let i=0;i<20;i++){
    const x=-1.9+.2*i, w=.0994;
    const color=new THREE.Color(0xa67246).multiplyScalar(.8+.23*random());
    prism(plank,[[x-w+.004,-.213],[x+w-.004,-.213],[x+w,-.209],[x+w,-.14],
      [x-w,-.14],[x-w,-.209]],-2,2,false,color);
  }
  function fixing(x,z){
    const top=[],bottom=[],bevel=[];
    for(let k=0;k<6;k++){
      const a=tau*k/6;
      top.push([x+.018*sin(a),-.233,z+.018*cos(a)]);
      bottom.push([x+.018*sin(a),-.247,z+.018*cos(a)]);
      bevel.push([x+.015*sin(a),-.25,z+.015*cos(a)]);
    }
    for(let i=0;i<6;i++){
      const j=(i+1)%6;
      face(nut,[top[j],top[i],bottom[i],bottom[j]]);
      face(nut,[bottom[j],bottom[i],bevel[i],bevel[j]]);
    }
    face(nut,bevel.reverse());
  }
  for(const z of [-1.5,-.5,.5,1.5]) {
    const section=[[-.078,-.451],[.078,-.451],[.082,-.447],[.082,-.434],
      [.079,-.431],[.021,-.426],[.01,-.414],[.01,-.25],[.021,-.238],
      [.079,-.233],[.082,-.23],[.082,-.217],[.078,-.213],[-.078,-.213],
      [-.082,-.217],[-.082,-.23],[-.079,-.233],[-.021,-.238],[-.01,-.25],
      [-.01,-.414],[-.021,-.426],[-.079,-.431],[-.082,-.434],[-.082,-.447]];
    prism(steel,section.map(([u,y])=>[u-z,y]),-2,2,true);
    for(let i=0;i<8;i++) {
      const x=-1.75+.5*i;
      for(const sign of [-1,1]) fixing(x,z+sign*.052);
    }
    for(const x of [-1.52,-.52,.52,1.52]){
      prism(iron,rect(x,-.431,.022,.198),z-.071,z+.071,false);
    }
  }
  for (const [m,b] of batches) {
    const g=new THREE.BufferGeometry();
    for(const key of ['position','uv','color']) {
      g.setAttribute(key,new THREE.Float32BufferAttribute(b[key],key==='uv'?2:3));
    }
    g.setIndex(b.index);
    g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,m);
    mesh.name=m.name;
    root.add(mesh);
  }
  return root;
}
