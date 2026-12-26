// 도개교 권양기 · twin-chain castle windlass. Flush feet, shaft along X,
// both chains lead toward +Z, axis 1.03 m over floor. Wheel is on the right.
import * as THREE from 'three';
export const view = [.78,.41,1];

export function createProp() {
  const {PI, cos, sin} = Math;
  const TAU=2*PI;
  const V=(...a)=>new THREE.Vector3(...a), C=s=>new THREE.Color(s);
  const X=V(1,0,0), Y=V(0,1,0), Z=V(0,0,1);
  const point=(p,d,l)=>p.clone().addScaledVector(d,l);
  const mix=(a,b,f)=>a.clone().lerp(b,f);
  const root = new THREE.Group();
  root.name='Drawbridge | twin chain windlass';
  let seed=9312;
  const rand=()=> (seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296;

  // A single hand-drawn grain map shared across all the timbers. Swirls bend
  // around knots, with short ivory checks worked in along the grain.
  function grain(){
    const canvas=document.createElement('canvas');
    canvas.width=768;canvas.height=192;
    const g=canvas.getContext('2d');
    g.fillStyle='#e1e1e1';g.fillRect(0,0,768,192);
    const eyes=[[174,68,27,6],[510,123,38,10],[638,37,20,5]];
    const warp=(x,y)=>eyes.reduce((h,[cx,cy,rx,ry])=>{
      const dx=(x-cx)/(rx*1.8), dy=(y-cy)/(ry*1.85);
      return h+dy*ry*1.92*Math.exp(-dx*dx-dy*dy);
    }, y+2.1*sin(x*.018+y*.136)+.65*sin(x*.039+y*.05));
    for(let j=0;j<245;j++){
      const x0=rand()*1000-260, y0=rand()*208-8;
      const len=36+rand()*454, amp=rand()**3*4.5+.43;
      g.fillStyle=rand()>.39?'rgba(42,30,27,'+(.07+rand()*.24)+')':'rgba(255,249,215,.51)';
      g.beginPath();
      for(let i=0;i<=30;i++){
        const x=x0+i*len/30;
        g.lineTo(x,warp(x,y0)+.39*sin(i*.4));
      }
      for(let i=30;i>=0;i--){
        const x=x0+i*len/30;
        g.lineTo(x,warp(x,y0)+.39*sin(i*.4)+amp*sin(PI*i/30));
      }
      g.closePath();g.fill();
    }
    for(const [x,y,rx,ry] of eyes)for(const s of [1,.68,.31]){
      g.strokeStyle='rgba(75,40,18,.38)';g.lineWidth=1.5;
      g.beginPath();g.ellipse(x,y,rx*s,ry*s,-.048,0,TAU);g.stroke();
    }
    const t=new THREE.CanvasTexture(canvas);
    t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;
  }
  const layers=[];
  function layer(name,metalness,roughness,map=null){
    const data={pos:[],norm:[],col:[],uv:[],idx:[],
      mat:new THREE.MeshStandardMaterial({name,roughness,metalness,vertexColors:true,map})};
    layers.push(data);return data;
  }
  const oak=layer('Split oak | adze marks and winding grain',0,.725,grain());
  const iron=layer('Blued wrought iron | rubbed bevels',.73,.414);
  const brass=layer('Warm bronze | cast collars and pins',.69,.38);
  const wrap=layer('Oxblood hide | worn handles',.035,.66);
  const steel='#495568',bright='#8a99a3',black='#273341',gold='#c5853d';
  const edge='#e3ac60',wood='#9c5829',dark='#613719';
  const tone=(c,m)=>C(c).multiplyScalar(m);
  function vertex(l,p,n,c,u,v){
    const i=l.pos.length/3;
    l.pos.push(...p);l.norm.push(...n);l.col.push(c.r,c.g,c.b);l.uv.push(u,v);
    return i;
  }
  function quad(l,a,b,c,d,pigment,uw=1,vw=1,ou=0,ov=0,f=[1,1,1,1]){
    const n=b.clone().sub(a).cross(c.clone().sub(a)).normalize();
    const k=vertex(l,a,n,tone(pigment,f[0]),ou,ov);
    vertex(l,b,n,tone(pigment,f[1]),ou,ov+vw);
    vertex(l,c,n,tone(pigment,f[2]),ou+uw,ov+vw);
    vertex(l,d,n,tone(pigment,f[3]),ou+uw,ov);
    l.idx.push(k,k+1,k+2,k,k+2,k+3);
  }
  function cap(l,points,c){
    const n=points[1].clone().sub(points[0]).cross(points[2].clone().sub(points[0])).normalize();
    const k=l.pos.length/3;
    for(let j=0;j<points.length;j++){
      const t=j*TAU/points.length;
      vertex(l,points[j],n,C(c),.5+.48*cos(t),.5+.48*sin(t));
      if(j>1)l.idx.push(k,k+j-1,k+j);
    }
  }
  function basis(d,hint){
    const u=hint || (Math.abs(d.x)>.88?Y:X);
    const v=d.clone().cross(u).normalize();
    return [v.clone().cross(d).normalize(),v];
  }
  // Chamfered rectangular timbers with a separate end bevel and top-edge wear.
  function beam(a,b,w,h,l,c,e=.016,hint=null){
    const d=b.clone().sub(a).normalize(),L=a.distanceTo(b);
    const [u,v]=basis(d,hint);
    const W=w/2,H=h/2;
    e=Math.min(e,W*.42,H*.42,L*.21);
    const rings=[0,e,L-e,L].map((s,k)=>{
      const end=k===0 || k===3, dx=W-(end?e*.61:0),dy=H-(end?e*.61:0), t=end?e*.59:e;
      return [[dx,-dy+t],[dx,dy-t],[dx-t,dy],[-dx+t,dy],[-dx,dy-t],[-dx,-dy+t],[-dx+t,-dy],[dx-t,-dy]]
        .map(([x,y])=>point(point(point(a,d,s),u,x),v,y));
    });
    for(let k=0;k<8;k++){
      const next=(k+1)%8, tv=k%2?1.24:.92+.13*rand();
      const off=rand()*.53, yoff=rand()*.37;
      for(let j=0;j<3;j++){
        const [p,q]=[rings[j],rings[j+1]];
        quad(l,p[k],p[next],q[next],q[k],tone(c,tv*(j===1?1:1.13)),
          (j===1?L:e)/1.7,(k%2?e:k%4===0?h:w)/.49,off,yoff,[.86,.94,1.04,.96]);
      }
    }
    cap(l,rings[0].slice().reverse(),tone(c,.78));cap(l,rings[3],tone(c,.97));
  }
  // Profile in (axial distance, radius, optional edge brightness) about shaft.
  function spin(center,axis,profile,l,c,n=18,offset=0,smooth=true){
    const [u,v]=basis(axis);
    const dirs=Array.from({length:n+1},(_,j)=>{
      const a=TAU*j/n+offset;return u.clone().multiplyScalar(cos(a)).addScaledVector(v,sin(a));
    });
    for(let j=1;j<profile.length;j++){
      const [x,r,light=1]=profile[j-1], [xx,rr,light2=1]=profile[j];
      const a=point(center,axis,x),b=point(center,axis,xx);
      if(!smooth) {
        for(let k=0;k<n;k++){
          const p=point(a,dirs[k],r),q=point(a,dirs[k+1],r),s=point(b,dirs[k+1],rr),t=point(b,dirs[k],rr);
          const cc=tone(c,(light+light2)/2);
          if(r===0) cap(l,[p,s,t],cc);
          else if(rr===0) cap(l,[p,q,t],cc);
          else quad(l,p,q,s,t,cc);
        }
        continue;
      }
      for(let k=0;k<=n;k++){
        const normal=dirs[k].clone().multiplyScalar(xx-x).addScaledVector(axis,r-rr).normalize();
        const i=vertex(l,point(a,dirs[k],r),normal,tone(c,light),x*1.68,k/n);
        vertex(l,point(b,dirs[k],rr),normal,tone(c,light2),xx*1.68,k/n);
        if(k>0){
          if(r>0)l.idx.push(i-2,i,i+1);
          if(rr>0)l.idx.push(i-2,i+1,i-1);
        }
      }
    }
  }
  function band(p,axis,len,r,inner,l,c,edge=.007,n=20,smooth=true){
    const w=len/2, d=Math.min(edge,w*.69,(r-inner)*.42);
    const loop=[[-w,inner,.81],[-w,r-d,1],[-w+d,r,1.33],[w-d,r,1],[w,r-d,1.25],[w,inner,.81]];
    if(inner>0)loop.push(loop[0]);
    spin(p,axis,loop,l,c,n,0,smooth);
  }
  function pin(p,axis,r=.023,bronze=false){
    const l=bronze?brass:iron, color=bronze?gold:bright;
    spin(p,axis,[[-r*.3,r,.73],[r*.26,r,1],[r*.56,r*.72,1.25],[r*.56,0,1.15]],l,color,6,PI/6,false);
  }
  const shaft=V(0,1.03,0), axle=x=>point(shaft,X,x);
  const ray=t=>V(0,cos(t),sin(t)),R=(x,t,r)=>point(axle(x),ray(t),r);

  // Lap joints, strapped end shoes and braced bearing towers.
  for(const side of [-1,1]){
    const x=side*.853;
    beam(V(x,.115,-.721),V(x,.115,.721),.292,.23,oak,wood,.027);
    beam(V(x,.145,0),V(x,1.357,0),.245,.30,oak,'#96502a',.023);
    for(const s of [-1,1]){
      beam(V(x,.185,.54*s),V(x,.817,.038*s),.169,.17,oak,s>0?'#a9612e':'#804324',.017);
      beam(V(x,.12,.55*s),V(x,.12,.658*s),.31,.24,iron,steel,.013);
      pin(V(x,.238,.604*s),Y,.027);
      pin(V(x+side*.155,.123,.604*s),V(side,0,0),.025);
      beam(V(x+side*.087,.241,.527*s),V(x+side*.087,.426,.374*s),.029,.137,iron,steel,.007);
      pin(V(x+side*.103,.329,.454*s),V(side,0,0));
      pin(V(x,.95,.154*s),V(0,0,s),.023,true);
    }
    beam(V(x,.218,0),V(x,.326,0),.27,.32,iron,steel,.009);
    beam(V(x,1.187,0),V(x,1.291,0),.263,.316,iron,steel,.011);
    beam(V(x,1.342,0),V(x,1.393,0),.262,.32,iron,steel,.011);
    pin(V(x,1.39,0),Y,.033,true);
    for(const s of [-1,1])pin(V(x,1.24,.158*s),V(0,0,s),.023);
    band(axle(x),X,.304,.171,.078,iron,black,.015,12,false);
    band(axle(x+.142*side),X,.056,.144,.078,brass,gold,.008,18);
    for(const t of [0,PI/2,PI,PI*1.5])pin(R(x+.168*side,t,.12),V(side,0,0),.014);
  }
  for(const z of [-.494,.494]){
    beam(V(-.846,.12,z),V(.846,.12,z),.167,.173,oak,dark,.016);
    for(const s of [-1,1]){
      beam(V(s*.605,.12,z),V(s*.677,.12,z),.183,.19,iron,steel,.009);
      pin(V(s*.64,.21,z),Y,.023,true);
    }
  }
  // Staved drum and flanged chain keepers.
  band(axle(.135),X,2.446,.097,0,iron,black,.01,18);
  band(shaft,X,1.297,.197,0,oak,dark,.009,16);
  for(let i=0;i<16;i++){
    const t=i*TAU/16;
    beam(R(-.654,t,.204),R(.654,t,.204),.079,.05,oak,tone('#a96130',.79+rand()*.43),.005,ray(t+PI/2));
  }
  for(const side of [-1,1]){
    const s=V(side,0,0);
    band(axle(.667*side),X,.098,.369,.092,iron,steel,.014,24);
    band(axle(.672*side),X,.11,.359,.325,brass,'#a96c32',.006,24);
    band(axle(.131*side),X,.046,.269,.215,iron,steel,.006);
    for(let i=0;i<10;i++)pin(R(.714*side,i*TAU/10,.291),s,.022,true);
    for(let i=0;i<8;i++)pin(R(.131*side,i*TAU/8+.19,.267),ray(i*TAU/8+.19),.012,true);
  }
  band(axle(-1.038),X,.106,.122,.057,iron,steel,.012,12);
  band(axle(-1.105),X,.08,.077,0,brass,gold,.009,8,false);

  // Each chain is a spiral of alternating interlocked forged capsule links.
  function link(center,along,across,tint){
    const n=along.clone().cross(across).normalize();
    const vertexBase=iron.pos.length/3;
    const sides=6, arc=4;
    for(let i=0;i<=2*arc+2;i++){
      const j=i%(2*arc+2), direction=j<=arc?1:-1;
      const t=j<=arc ? -PI/2+j*PI/arc : PI/2+(j-arc-1)*PI/arc;
      const d=along.clone().multiplyScalar(cos(t)).addScaledVector(across,sin(t));
      const p=point(point(center,along,.033*direction),d,.041);
      for(let k=0;k<=sides;k++){
        const a=k*TAU/sides;
        const normal=d.clone().multiplyScalar(cos(a)).addScaledVector(n,sin(a));
        vertex(iron,point(p,normal,.0147),normal,tone(tint,.99+.21*cos(a)),i/(2*arc+2),k/sides);
        if(i>0 && k>0){
          const b=vertexBase+i*(sides+1)+k;
          iron.idx.push(b-sides-2,b-1,b,b-sides-2,b,b-sides-1);
        }
      }
    }
  }
  for(const side of [-1,1]){
    const r=.287, spacing=TAU*r/16;
    for(let i=0;i<=44;i++){
      const angle=TAU*Math.min(i,36)/16;
      const x=side*(.193+.14*angle/TAU);
      const pos=R(x,angle,r);
      if(i>36)pos.y-=(i-36)*spacing;
      const tangent=ray(angle+PI/2).addScaledVector(X,i<36?.0776*side:0).normalize();
      const strip=tangent.clone().cross(ray(angle)).normalize();
      const twist=PI/2*(i%2)+.113+.2*sin(i*.5);
      const wide=strip.clone().multiplyScalar(cos(twist)).addScaledVector(ray(angle),sin(twist));
      link(pos,tangent,wide,tone('#687584',.82+.29*rand()));
    }
    // Staple captures the uppermost link.
    beam(V(.193*side,1.24,0),V(.193*side,1.342,0),.042,.048,iron,steel,.008);
    pin(V(.193*side,1.34,0),Y,.034,true);
  }
  // Outboard locking ratchet and pivoted pawl.
  band(axle(1.049),X,.072,.287,.085,iron,steel,.011,24);
  for(let j=0;j<15;j++){
    const t=TAU*j/15;
    const sides=[1.017,1.079].map(x=>[R(x,t,.277),R(x,t+.066,.35),R(x,t+.164,.35),R(x,t+.399,.277)]);
    const [a,b]=sides;
    cap(iron,a.slice().reverse(),steel);cap(iron,b,steel);
    for(let k=0;k<4;k++){
      const h=(k+1)%4;
      quad(iron,a[k],a[h],b[h],b[k],k===1?bright:steel);
    }
  }
  band(axle(1.09),X,.034,.234,.173,brass,gold,.004,24);
  beam(V(1.043,1.293,-.091),V(1.043,1.236,-.297),.08,.082,iron,bright,.009);
  band(V(1.008,1.293,-.084),X,.211,.049,0,brass,gold,.006,12);
  // Six iron-bound spokes extend past the rim as turned, leather-clad grips.
  const hx=1.212;
  band(axle(hx),X,.181,.169,.078,oak,'#894321',.016,18);
  band(axle(hx),X,.111,.679,.561,oak,wood,.013,36);
  band(axle(hx),X,.121,.695,.658,iron,steel,.006,36);
  band(axle(hx+.053),X,.022,.604,.567,brass,'#ae6c32',.005,36);
  for(let k=0;k<6;k++){
    const a=TAU*k/6+.15, d=ray(a);
    beam(R(hx,a,.093),R(hx,a,.631),.085,.093,oak,'#b36832',.011);
    band(R(hx,a,.224),d,.048,.066,0,iron,steel,.005,10,false);
    band(R(hx,a,.534),d,.041,.064,0,iron,steel,.005,10,false);
    pin(R(hx+.058,a,.627),X,.031,true);
    beam(R(hx,a,.674),R(hx,a,.746),.058,.063,oak,'#a36430',.008);
    spin(axle(hx),d,[[.691,0],[.691,.052],[.72,.051],[.741,.042],[.819,.037],[.858,.042],[.876,.035],[.883,0]],wrap,'#863226',12);
    for(const s of [.713,.852])band(R(hx,a,s),d,.023,s<.8?.054:.047,.021,brass,gold,.004,12);
  }
  band(axle(1.302),X,.078,.184,.067,iron,steel,.01,24);
  for(let j=0;j<6;j++)pin(R(1.34,j*TAU/6+.15,.141),X,.017,true);
  band(axle(1.353),X,.057,.109,0,brass,gold,.008,12,false);
  band(axle(1.391),X,.047,.062,0,iron,bright,.007,8,false);
  for(const l of layers){
    const g=new THREE.BufferGeometry();
    for(const [key,arr,n] of [['position',l.pos,3],['normal',l.norm,3],['color',l.col,3],['uv',l.uv,2]])
      g.setAttribute(key,new THREE.Float32BufferAttribute(arr,n));
    g.setIndex(l.idx);
    const mesh=new THREE.Mesh(g,l.mat);mesh.name=l.mat.name;root.add(mesh);
  }
  return root;
}
