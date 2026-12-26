import * as THREE from 'three';

const T = Math.PI * 2, V = (x,y,z) => new THREE.Vector3(x,y,z), C = c => new THREE.Color(c);
function studio(seed) {
  const rand = () => ((seed = (1664525*seed + 1013904223) >>> 0) / 4294967296);
  const pick = a => a[Math.floor(rand()*a.length)];
  function paint(w,h,draw,repeat=false) {
    if (typeof document === 'undefined') return null;
    const canvas=document.createElement('canvas');
    canvas.width=w; canvas.height=h;
    draw(canvas.getContext('2d'));
    const m=new THREE.CanvasTexture(canvas);
    m.colorSpace=THREE.SRGBColorSpace;
    if(repeat) m.wrapS=m.wrapT=THREE.RepeatWrapping;
    m.anisotropy=4;
    return m;
  }
  const batches=[];
  function material(name,roughness=.75,metalness=0,map=null) {
    const b={mat:new THREE.MeshStandardMaterial({name,roughness,metalness,map,vertexColors:true}),p:[],c:[],uv:[],n:[]};
    batches.push(b);
    return b;
  }
  function tri(b,a,d,e,c,ua=[0,0],ud=[1,0],ue=[1,1],nm) {
    const n=nm ? null : d.clone().sub(a).cross(e.clone().sub(a)).normalize();
    for(let j=0;j<3;j++){
      const p=[a,d,e][j],rgb=Array.isArray(c)?c[j]:c,s=nm?nm[j]:n;
      b.p.push(p.x,p.y,p.z); b.n.push(s.x,s.y,s.z);
      b.c.push(rgb.r,rgb.g,rgb.b); b.uv.push(...[ua,ud,ue][j]);
    }
  }
  function quad(b,a,d,e,f,c,ua=[0,0],ud=[1,0],ue=[1,1],uf=[0,1],ns) {
    const rgb=Array.isArray(c)?c:[c,c,c,c];
    tri(b,a,d,e,[rgb[0],rgb[1],rgb[2]],ua,ud,ue,ns&&[ns[0],ns[1],ns[2]]);
    tri(b,a,e,f,[rgb[0],rgb[2],rgb[3]],ua,ue,uf,ns&&[ns[0],ns[2],ns[3]]);
  }
  function shape(b,geo,c,uv=(u,v)=>[u,v]){
    const {position:p,normal:n,uv:t}=geo.attributes;
    for(let i=0;i<(geo.index?geo.index.count:p.count);i++){
      const j=geo.index?geo.index.getX(i):i;
      const rgb=typeof c==='function'?c(t.getX(j),t.getY(j),p.getX(j),p.getY(j),p.getZ(j)):c;
      b.p.push(p.getX(j),p.getY(j),p.getZ(j));
      b.n.push(n.getX(j),n.getY(j),n.getZ(j));
      b.c.push(rgb.r,rgb.g,rgb.b); b.uv.push(...uv(t.getX(j),t.getY(j)));
    }
    geo.dispose();
  }
  function rod(b,a,d,r,c,r2=r,N=10) {
    const g=new THREE.CylinderGeometry(r2,r,a.distanceTo(d),N);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.clone().sub(a).normalize()));
    shape(b,g.translate((a.x+d.x)/2,(a.y+d.y)/2,(a.z+d.z)/2),C(c));
  }
  function curve(b,pts,r,c,steps,sides=8,loop=false,tiling=0) {
    const path=new THREE.CatmullRomCurve3(pts,loop);
    const k=tiling?Math.max(1,Math.round(path.getLength()/tiling)):1;
    shape(b,new THREE.TubeGeometry(path,steps,r,sides,loop),C(c),(u,v)=>[u*k,v]);
  }
  function finish(name){
    const out=new THREE.Group();
    out.name=name;
    for(const b of batches){
      if(!b.p.length)continue;
      const g=new THREE.BufferGeometry();
      for(const [k,v,size] of [['position',b.p,3],['normal',b.n,3],['color',b.c,3],['uv',b.uv,2]])
        g.setAttribute(k,new THREE.Float32BufferAttribute(v,size));
      const m=new THREE.Mesh(g,b.mat);
      m.name=b.mat.name;
      out.add(m);
    }
    return out;
  }
  // Eight painted timber strips with growth lines that part around the knots.
  function grain(){
    const s=seed;
    const map=paint(1024,1024,g=>{
      g.fillStyle='#f7e9d7'; g.fillRect(0,0,1024,1024);
      for(let j=0;j<8;j++){
        g.save(); g.translate(0,j*128); g.beginPath();g.rect(0,0,1024,128);g.clip();
        const knots=Array.from({length:1+(j%2)},(_,i)=>[118+i*380+rand()*365,16+96*rand(),12+23*rand()]);
        for(let k=0;k<84;k++){
          const y=rand()*148-10, x0=k<13?-2:rand()*1000,w=k<13?1030:5+rand()*465;
          const a=rand()*5,f=rand()*.021,p=rand()*7;
          const stroke=k<13?4+rand()*17:(rand()<.85?.65+rand()*2:2+rand()*4);
          function line(i){
            const x=x0+w*i/70;
            let v=y+Math.sin(x*.013+j)*2+Math.sin(f*x+p)*a;
            for(const [kx,ky,r] of knots) {
              const dist=(x-kx)/r,dy=y-ky;
              v+=Math.sign(dy)*Math.exp(-dist*dist*.46-Math.abs(dy)*.055)*r*.51;
            }
            return [x,v];
          }
          const dark=rand()<.56;
          g.fillStyle=dark?'#855135':'#fffef1';
          g.globalAlpha=k<13?.04+rand()*.095:.1+rand()*.32;
          g.beginPath();
          for(let i=0;i<=70;i++)g.lineTo(...line(i));
          for(let i=70;i>=0;i--){
            const [x,v]=line(i);
            g.lineTo(x,v+Math.sin(i*Math.PI/70)*stroke);
          }
          g.fill();
        }
        for(const [x,y,r] of knots)for(let i=0;i<4;i++){
          g.beginPath();g.ellipse(x+i,y,r*(1-.23*i),r*(.34-.08*i),.015,0,T);
          g.fillStyle=i%2?'#764629':'#b77e4b';g.globalAlpha=.31;g.fill();
          g.strokeStyle=i%2?'#673c2d':'#fffce5';g.lineWidth=1.65;g.stroke();
        }
        for(let i=0;i<8;i++){
          const y=rand()*128,x=i%2?0:1024,d=(i%2?1:-1)*(25+rand()*94);
          g.globalAlpha=.43;g.fillStyle='#6d442e';g.beginPath();
          g.moveTo(x,y);g.lineTo(x+d*.63,y+1);g.lineTo(x+d,y-1);g.lineTo(x+d*.64,y+2.5);
          g.lineTo(x,y+6*rand()+2);g.fill();
        }
        g.restore();
      }
    });
    seed=s; return map;
  }
  const wood=material('Hewn timber • grain and knots',.79,0,grain());
  // Local X follows the grain. Each end is inset to bevel the crosscut.
  function plank(a,d,width,height,tint,bevel,up=V(0,1,0),b=wood,wear=.45) {
    const X=d.clone().sub(a).normalize();
    if(Math.abs(X.dot(up))>.999)up=V(0,0,1);
    const Z=X.clone().cross(up).normalize(),Y=Z.clone().cross(X);
    const L=a.distanceTo(d),w=width/2,h=height/2,r=Math.min(bevel,w*.69,h*.69,L*.16);
    const stations=wear && L>width*1.7 ? [0,r/L,.19+.15*rand(),.56+.24*rand(),1-r/L,1] : [0,r/L,1-r/L,1];
    const sides=[1.02,1.22,.81,.78,.61,.78,.83,1.17];
    const strips=sides.map(()=>Math.floor(rand()*8));
    const colors=sides.map(v=>C(tint).multiplyScalar(v));
    const R=stations.map((u,j)=>{
      const cap=!j||j===stations.length-1;
      const Y0=(rand()-.5)*wear*r,Z0=(rand()-.5)*wear*r;
      const inset=cap?r*.82:0;
      const W=w-inset,H=h-inset,c=r-inset*.7;
      return [[H,-W+c],[H,W-c],[H-c,W],[-H+c,W],[-H,W-c],[-H,-W+c],[-H+c,-W],[H-c,-W]].map(([y,z])=>{
        const noise=()=>wear*r*(rand()-.5);
        return a.clone().addScaledVector(X,L*u+(cap?noise():0)).addScaledVector(Y,y+Y0+noise()*.45).addScaledVector(Z,z+Z0+noise());
      });
    });
    for(let i=0;i<8;i++){
      const k=(i+1)%8;
      const uv=(j,v)=>[stations[j],(strips[i]+.02+.96*v)/8];
      for(let j=0;j<R.length-1;j++){
        const l=j+1;
        const brightness=(j===0||l===R.length-1)?1.12:1;
        const c=colors[i].clone().multiplyScalar(brightness*(.974+.052*rand()));
        quad(b,R[j][i],R[j][k],R[l][k],R[l][i],c,uv(j,0),uv(j,1),uv(l,1),uv(l,0));
      }
    }
    for(const j of [0,R.length-1]){
      const uv=p=>[.2+p.clone().sub(a).dot(Z)/width*.3,(strips[1]+.5+p.clone().sub(a).dot(Y)*.86/height)/8];
      const ctr=R[j].reduce((t,p)=>t.add(p),V(0,0,0)).multiplyScalar(.125);
      for(let i=0;i<8;i++){
        const p=R[j][j?i:(i+1)%8],q=R[j][j?(i+1)%8:i];
        tri(b,ctr,p,q,C(tint).multiplyScalar(.83),uv(ctr),uv(p),uv(q));
      }
    }
  }
  const cord=material('Twisted hemp',.93,0,paint(128,128,g=>{
    g.fillStyle='#eedbb9';g.fillRect(0,0,128,128);
    for(let j=-4;j<10;j++){
      const x=j*32;
      const grad=g.createLinearGradient(x,0,x+16,-16);
      for(const [t,c] of [[0,'#9e754f'],[.12,'#d3aa7e'],[.52,'#fff9dd'],[.74,'#f6dfc5'],[1,'#986948']]) grad.addColorStop(t,c);
      g.fillStyle=grad;g.beginPath();g.moveTo(x,0);g.lineTo(x+32,0);g.lineTo(x+160,128);g.lineTo(x+128,128);g.fill();
    }
  },true));
  function rope(pts,r,c,n,sides=8,loop=false){
    curve(cord,pts,r,c,n,sides,loop,r*4.7);
  }
  return {material,wood,paint,finish,tri,quad,rod,curve,plank,rope,pick,rand};
}

// 작은 나무 나루터. Landing runs 3.78 m along X, clear deck 1.72 m.
// Set the bed at y=0, water around y=.30 and shore path at y=.985.
export const view=[.63,.58,1];
export function createProp(){
  const {material,wood,paint,finish,tri,quad,rod,curve,plank,rope,pick,rand}=studio(7901);
  const iron=material('Salt worn blue iron',.45,.66);
  const teal=material('Flaking kingfisher paint',.67,.08);
  const cap=material('Polished piling end grain',.78,0,paint(256,256,g=>{
    g.fillStyle='#f4dcb5';g.fillRect(0,0,256,256);
    for(let i=0;i<13;i++){
      const r=6+i*10;
      g.beginPath();
      for(let j=0;j<=72;j++){
        const a=T*j/72,b=r+Math.cos(a*4+i*.26)*2.15+Math.sin(2*a+1);
        g.lineTo(116+Math.sin(a)*b,132+Math.cos(a)*b*.93);
      }
      g.lineWidth=(i%3?1.6:4);g.strokeStyle=i%3?'#daa976':'#c68b59';g.stroke();
    }
    for(let i=0;i<3;i++){
      g.save();g.translate(122,134);g.rotate(i*1.97-.19);g.beginPath();g.moveTo(140,-4);g.lineTo(97,1);
      g.lineTo(63+i*13,-4);g.lineTo(100,4);g.lineTo(140,7);g.fillStyle='#8e5437';g.fill();g.restore();
    }
  }));
  const nail=(a,b,r)=>rod(iron,a,b,r,0x42505a,r*.81,7);
  // Triple bents, side beams, alternating braces and protruding carriage bolts.
  for(const x of [-1.58,0,1.58]){
    plank(V(x,.637,-1.091),V(x,.637,1.091),.184,.159,0x915639,.022);
    for(const z of [-1,1]){
      plank(V(x,.292,.969*z),V(x,.59,.43*z),.134,.144,0x8c573d,.016);
    }
  }
  for(const z of [-.786,0,.786]){
    plank(V(-1.882,.793,z),V(1.882,.793,z),.159,.173,z?0x9d5d39:0x79503b,.017);
  }
  for(const s of [-1,1]){
    for(const d of [-1,1]){
      const z=s*.89;
      plank(V(d*.04,.305,z),V(d*1.48,.727,z),.083,.146,0x895233,.015);
      for(const i of [.168,1.404])nail(V(d*i,.293+i*.304,z+s*.03),V(d*i,.293+i*.304,z+s*.058),.033);
    }
  }
  // Nail pairs hug the outside stringers. A few replacement boards are still honey coloured.
  const deck=[0xcd8851,0xde9e5b,0xcf8e58,0xbf7e49,0xc58651,0xd49a62,0xe5ac72];
  for(let i=0;i<14;i++){
    const x=(i-6.5)*.27, h=.929+rand()*.006;
    plank(V(x,h,-.858-rand()*.023),V(x,h,.856+rand()*.019),.258+rand()*.006,.103,pick(deck),.013,V(0,1,0),wood,.82);
    for(const z of [-.79,.79])for(const a of [-1,1]){
      const X=x+a*(.076+rand()*.008),Z=z+rand()*.015-.008;
      nail(V(X,h+.034,Z),V(X,h+.057,Z),.015);
    }
  }
  function pile(x,z,H){
    const radius=.133+rand()*.01;
    const N=13,angle=rand()*T,lean=(rand()-.5)*.045;
    const at=(y,r,a)=>V(x+lean*y+Math.sin(a)*r,y,z+Math.cos(a)*r);
    const radii=Array.from({length:N},()=>.963+.06*rand());
    const lines=Array.from({length:N},()=>rand()-.5);
    const bands=[
      [0,1.078,0x4d423a],[.194,1.081,0x455249],[.305,1.056,0x576454],
      [.344,1.052,0x777041],[.393,1.043,0x885239],[.706,1.03,0x915535],
      [.931,1.004,0xab6741],[H-.21,1,0xb77346],[H-.19,1.006,0x2e7678],
      [H-.086,1.007,0x489f9d],[H-.069,1.003,0xe0b472],[H-.023,1,0xd7995b],[H,.865,0xf0b576]
    ];
    const R=bands.map(([y,r],j)=>radii.map((q,i)=>at(y+(j===0?0:lines[i]*(j>6?.023:.066)),radius*q*r,angle+i*T/N)));
    const strip=Math.floor(rand()*8);
    for(let i=0;i<N;i++){
      const k=(i+1)%N, s=.915+.185*rand();
      const uv=(j,n)=>[bands[j][0]/H,(strip+.02+.96*n/N)/8];
      for(let j=0;j<bands.length-1;j++){
        const l=j+1, rgb=m=>C(bands[m][2]).multiplyScalar(s);
        quad(j===8?teal:wood,R[j][i],R[j][k],R[l][k],R[l][i],[rgb(j),rgb(j),rgb(l),rgb(l)],uv(j,i),uv(j,i+1),uv(l,i+1),uv(l,i));
      }
      for(const top of [false,true]){
        const center=at(top?H:0,0,0);
        const puv=p=>[.5+(p.x-center.x)*3.27,.5+(p.z-center.z)*3.27];
        const ring=R[top?R.length-1:0],a=ring[top?i:k],b=ring[top?k:i];
        tri(cap,center,a,b,C(top?0xf4be82:0x5e4c39),[.5,.5],puv(a),puv(b));
      }
    }
    const y=H-.257,front=z>0?0:Math.PI;
    for(let j=0;j<3;j++){
      const pts=[];
      for(let i=0;i<12;i++){
        const a=front+i*T/12;
        pts.push(at(y+.038*(j-1)+Math.sin(a+j)*.008,radius+.016,a));
      }
      rope(pts,.021,0xe8bb7b,21,7,true);
    }
    const wrap=a=>at(y+a*.056,radius+.036,front+a*.11);
    rope([at(y-.058,radius-.012,front-.29),wrap(-1),wrap(-.5),wrap(.4),wrap(1),at(y+.055,radius-.01,front+.3)],.017,0xd19a60,10,6);
    if(z>0){
      // Mooring eyes on the wharf side.
      const X=x+lean*.84;
      rod(iron,V(X,.84,z+.096),V(X,.84,z+.151),.064,0x455563,.052,9);
      rod(iron,V(X,.84,z+.142),V(X,.84,z+.195),.024,0x9a7460,.033,8);
      curve(iron,Array.from({length:10},(_,i)=>V(X+Math.sin(i*T/10)*.076,.772+Math.cos(i*T/10)*.076,z+.174)),.015,0x758089,18,7,true);
    }
    return at(y,0,front);
  }
  const anchors=[];
  for(const x of [-1.58,0,1.58]){
    anchors.push(pile(x,-.991,x===0?1.77:1.81));
    pile(x,.991,x===0?1.315:x<0?1.382:1.42);
  }
  for(let j=0;j<2;j++){
    const a=anchors[j],b=anchors[j+1];
    rope([a,a.clone().lerp(b,.26).add(V(0,-.163,.032)),a.clone().lerp(b,.54).add(V(0,-.206-j*.045,.023)),a.clone().lerp(b,.74).add(V(0,-.162,.011)),b],.037,0xffcf8b,38,10);
  }
  // Bent iron swim ladder, set into the fascia, with replaceable oak treads.
  for(const x of [.402,1.211]){
    curve(iron,[V(x,.925,.714),V(x,1.094,.714),V(x,1.181,.754),V(x,1.214,.856),V(x,1.209,1.025),V(x,1.141,1.106),V(x,.969,1.121),V(x,.16,1.145)],.037,0x5c8284,31,10);
    rod(iron,V(x,.971,.714),V(x,1.009,.714),.079,0x4e5f61,.064,10);
    rod(iron,V(x,.175,1.144),V(x,.141,1.146),.045,0x35484b,.037,9);
    plank(V(x,.78,.852),V(x,.78,1.148),.079,.067,0x5e6864,.008,V(0,1,0),iron,0);
  }
  for(let j=0;j<3;j++){
    const y=.247+j*.237;
    plank(V(.362,y,1.146),V(1.253,y,1.146),.117,.072,[0x8a784e,0xb97446,0xc6874f][j],.012);
    for(const x of [.402,1.211])nail(V(x,y,1.193),V(x,y,1.217),.019);
  }
  return finish('작은 나무 나루터');
}
