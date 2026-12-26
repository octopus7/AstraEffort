import * as THREE from 'three';

// 성벽 계단. X = +2 at the foot, -2 at the wall walk, Z +/- 0.5.
// Twenty 200 mm rises on a 4 m run. Top and bottom are at Y = 4 and 0.
export const view = [0.82, 0.53, 1];

export function createProp() {
  const root = new THREE.Group();
  root.name = '성벽 계단';
  let seed = 19714;
  const rng = () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const choose = a => a[Math.floor(rng()*a.length)];
  const C = (hex,k=1) => new THREE.Color(hex).multiplyScalar(k);
  const batches = [];
  function material(name,roughness) {
    const batch={ name, roughness, pos:[], color:[], uv:[] };
    batches.push(batch);
    return batch;
  }
  const ashlar=material('Hand hewn warm grey limestone',.91);
  const trim=material('Rubbed limestone nosings and arch dressings',.8);
  const mortar=material('Cool recessed lime mortar',1);
  const flaws=material('Chisel marks and hairline splits',.98);
  const green=material('Stonecrop and crevice moss',.94);

  function tri(m,a,b,c,A,B=A,D=A){
    const n=new THREE.Vector3().subVectors(new THREE.Vector3(...b),new THREE.Vector3(...a))
      .cross(new THREE.Vector3().subVectors(new THREE.Vector3(...c),new THREE.Vector3(...a)));
    if(n.lengthSq()<1e-15) return;
    const plane=Math.abs(n.z)>=Math.max(Math.abs(n.x),Math.abs(n.y))?2:Math.abs(n.y)>Math.abs(n.x)?1:0;
    for(const [p,col] of [[a,A],[b,B],[c,D]]){
      m.pos.push(...p);m.color.push(col.r,col.g,col.b);
      m.uv.push(plane===0?p[2]:p[0],plane===1?p[2]:p[1]);
    }
  }
  const quad=(m,a,b,c,d,A,B=A,D=A,E=A)=>{
    tri(m,a,b,c,A,B,D);tri(m,a,c,d,A,D,E);
  };
  const mix=(a,b,f)=>[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f];
  const len=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  const toward=(a,b,d)=>mix(a,b,Math.min(.35,d/len(a,b)));
  const rect=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]];
  function clip(poly,dist){
    const out=[];
    poly.forEach((a,i)=>{
      const b=poly[(i+1)%poly.length],da=dist(a),db=dist(b);
      if(da>=0)out.push(a);
      if((da>0&&db<0)||(da<0&&db>0))out.push(mix(a,b,da/(da-db)));
    });
    return out.filter((a,i)=>len(a,out[(i+1)%out.length])>.0001);
  }
  function inset(poly,d){
    const normals=poly.map((a,i)=>{
      const b=poly[(i+1)%poly.length],l=len(a,b);
      return [(a[1]-b[1])/l,(b[0]-a[0])/l];
    });
    return poly.map(([x,y],i)=>{
      const [a,b]=normals[(i+poly.length-1)%poly.length],[c,e]=normals[i],
        s=d/Math.max(.34,1+a*c+b*e);
      return [x+s*(a+c),y+s*(b+e)];
    });
  }
  // A stone has two independently toned faces, chipped corners and a bright
  // cut arris. Keep the fractured margins irregular without moving the beds.
  function block(poly,z,hue,m=ashlar,bevel=.028,gap=.005,wear=true){
    if(poly.length<3)return;
    const vectors=p=>p.map(v=>new THREE.Vector2(...v));
    const area=THREE.ShapeUtils.area(vectors(poly));
    if(Math.abs(area)<.001)return;
    if(area<0)poly.reverse();
    const short=Math.min(...poly.map((a,i)=>len(a,poly[(i+1)%poly.length])));
    bevel=Math.min(bevel,short*.21,Math.sqrt(Math.abs(area))*.106);
    let edge=inset(poly,Math.min(gap,short*.06));
    if(bevel)edge=edge.flatMap((a,i)=>{
      const b=edge[(i+1)%edge.length],c=edge[(i+edge.length-1)%edge.length];
      const d=bevel*(.63+rng()*.9);
      return [toward(a,c,d),toward(a,b,d*(.75+.65*rng()))];
    });
    const face=inset(edge,bevel*.86);
    const faces=THREE.ShapeUtils.triangulateShape(vectors(face),[]);
    const bottom=Math.min(...poly.map(p=>p[1])),top=Math.max(...poly.map(p=>p[1]));
    const grade=face.map(p=>.69+.245*(p[1]-bottom)/(top-bottom)+.039*Math.min(2,p[1])+.105*rng());
    const depth=z-bevel;
    const pt=(a,d)=>[...a,d];
    for(let i=0;i<edge.length;i++){
      const j=(i+1)%edge.length,a=edge[i],b=edge[j],u=face[i],v=face[j];
      quad(m,pt(a,depth),pt(a,-depth),pt(b,-depth),pt(b,depth),C(hue,grade[i]*.9),C(hue,grade[i]*.89),C(hue,grade[j]*.88),C(hue,grade[j]*.9));
      if(!bevel)continue;
      const k=(b[0]-a[0])/len(a,b);
      const h=1.08-.1*k+rng()*.055;
      quad(m,pt(a,depth),pt(b,depth),pt(v,z),pt(u,z),C(hue,grade[i]*.79),C(hue,grade[j]*.79),C(hue,grade[j]*h),C(hue,grade[i]*h));
      quad(m,pt(b,-depth),pt(a,-depth),pt(u,-z),pt(v,-z),C(hue,grade[j]*.82),C(hue,grade[i]*.8),C(hue,grade[i]*h),C(hue,grade[j]*h));
    }
    for(const sign of [-1,1]){
      const p=face.map(a=>pt(a,sign*z)),cols=grade.map(g=>C(hue,g*(.979+.041*rng())));
      for(const f of faces){
        const [i,j,k]=sign>0?f:[f[2],f[1],f[0]];
        tri(m,p[i],p[j],p[k],cols[i],cols[j],cols[k]);
      }
      if(!wear)continue;
      for(let i=0;i<face.length;i++){
        const a=face[i],b=face[(i+1)%face.length],L=len(a,b);
        if(L<.202||rng()>.61)continue;
        const t=.18+.6*rng(),w=Math.min(.09/L,.21)*(.3+.7*rng()),d=.018+.027*rng();
        const mark=(t,s)=>{const [x,y]=mix(a,b,t);return [x+s*(a[1]-b[1])/L,y+s*(b[0]-a[0])/L,sign*(z+.0008)]};
        const chip=[mark(t-w,0),mark(t+w*.45,0),mark(t+w,d*.43),mark(t,d)];
        if(sign<0)chip.reverse();
        quad(flaws,...chip,C(hue,.78),C(hue,.59),C(hue,.83),C(hue,.91));
        if(L>.34&&rng()<.42) {
          const split=[mark(t,d*.84),mark(t+.016,d*.81),mark(t-.04,d*1.8),mark(t-.055,d*1.84)];
          const tip=mark(t-.016,d*3.12);
          if(sign===1){
            quad(flaws,...split,C(hue,.57));
            tri(flaws,split[3],split[2],tip,C(hue,.63));
          } else {
            tri(flaws,split[2],split[3],tip,C(hue,.61));
            quad(flaws,...split.reverse(),C(hue,.53));
          }
        }
      }
    }
  }

  const shades=['#928e82','#878782','#aaa594','#939185','#807d75','#a19786','#8e8d82'];
  const fine=['#aaa390','#9d988b','#b5ae9b','#a6a190','#b8af99'];
  const cx=-1.014,r=.54,R=.823,spring=1.50;
  const arc=(radius,angle)=>[cx+radius*Math.cos(angle),spring+radius*Math.sin(angle)];
  const backing=p=>block(p,.393,'#55554e',mortar,0,0,false);
  const cut=(p,v=1.747)=>clip(p,([x,y])=>v-x-y);
  const masonry=p=>block(p,.435+.012*rng(),choose(shades),ashlar,.031+.009*rng());
  const course=(x0,x1,y0,y1)=>masonry(cut(rect(x0,y0,x1,y1)));
  const dressed=(x0,x1,y0,y1,z,b=.023)=>block(cut(rect(x0,y0,x1,y1)),z,choose(fine),trim,b,.004);
  // Clear barrel vault. The wedge of mortar ends behind the inner ring.
  backing(cut(rect(-1.96,.038,cx-r-.042,1.5)));
  backing(cut(rect(cx+r+.042,.038,2,1.5)));
  const vault=[[-2,spring],...Array.from({length:12},(_,i)=>arc(r+.045,Math.PI*(1-i/11))),[.265,spring],[-2,3.765]];
  backing(clip(vault,([x])=>x+1.965));
  // Coursed footings, striped jambs and springers.
  for(const side of [-1,1]){
    const a=side<0?-2:cx+r,b=side<0?cx-r:cx+.88;
    dressed(a,b,0,.18,.491,.026);
    dressed(a,b,.18,.25,.479,.013);
    for(const [lo,hi] of [[.25,.59],[.59,.99],[.99,1.345]])
      block(rect(a,lo,b,hi),.457+.012*rng(),choose(shades),ashlar,.026);
    dressed(a,b,1.345,1.402,.478,.012);
    dressed(a,b,1.402,1.50,.494,.017);
  }
  const j=cx+.88;
  dressed(j,.58,0,.18,.469);
  dressed(.58,1.37,0,.18,.469);
  dressed(1.37,2,0,.18,.469);
  course(j,.83,.18,.5);course(.83,2,.18,.5);
  course(j,.43,.5,1);course(.43,1.45,.5,1);
  course(j,1,1,1.5);
  // Spandrels follow the arch extrados. Each has an actual cut stone face.
  const alpha=Math.asin(.5/R);
  const rightA=arc(R,alpha),leftA=arc(R,Math.PI-alpha);
  masonry([[-2,1.5],arc(R,Math.PI),arc(R,Math.PI*8/9),leftA,[-2,2]]);
  masonry(cut([arc(R,0),[.35,1.5],[.35,2],rightA,arc(R,Math.PI/9)]));
  masonry([[-2,2],leftA,arc(R,Math.PI*7/9),arc(R,Math.PI*6/9),arc(R,Math.PI*5/9),
    [cx,spring+R],[cx,2.5],[-2,2.5]]);
  masonry(cut([rightA,[.2,2],[.2,2.5],[cx,2.5],[cx,spring+R],
    arc(R,Math.PI*4/9),arc(R,Math.PI*3/9),arc(R,Math.PI*2/9)]));
  course(-2,-1.32,2.5,3);course(-1.32,-.57,2.5,3);
  course(-2,-1,3,3.5);course(-2,-1.3,3.5,4);
  for(let i=0;i<9;i++){
    const a=i*Math.PI/9,b=(i+1)*Math.PI/9,key=i===4;
    const ri=r-(key?.038:0),ro=R+(key?.088:.009);
    const arch=[arc(ri,a),arc(ro,a),arc(ro,b),arc(ri,b)];
    block(arch,key?.499:.477+rng()*.008,key?'#cdbfa3':choose(fine),trim,.022,.004);
  }
  // Staggered corbels under separately dressed, overhanging tread slabs.
  for(let i=0;i<20;i++){
    const x=-2+.2*i,end=x+.2,y=4-.2*i;
    const support=clip([[x,y-.261],[end,y-.461],[end,y-.117],[x,y-.117]],p=>p[1]);
    if(i<19)block(support,.459,choose(shades),ashlar,.023,.003);
    const right=Math.min(end+.023,2);
    block(rect(x,i===19?0:y-.117,right,y),.5,choose(fine),trim,.017,0,false);
  }

  // Small pillows of moss hug a few stone joints. Leaves have a folded midrib.
  function crevice(x,y,z,size,side){
    size*=1.32;
    for(let k=0;k<9;k++){
      const u=k/8,dx=(u-.5)*size,rr=size*(.055+rng()*.066)*(1.25-Math.abs(u-.5));
      const px=x+dx,py=y+rng()*.009,pz=side*(z+.004);
      const p=(a,h,d)=>[px+a*rr,py+h*rr,side*Math.min(.499,Math.abs(pz)+d*rr)];
      const rim=Array.from({length:7},(_,i)=>p(Math.cos(i*6.283/7),Math.sin(i*6.283/7)*.55,.05));
      for(let i=0;i<7;i++){
        const a=rim[i],b=rim[(i+1)%7];
        const c=C(choose(['#879348','#697a40','#9da44e','#728442']),.84+rng()*.2);
        tri(green,...(side>0?[a,b]:[b,a]),p(0,.17,.62),c.clone().multiplyScalar(.76),c,c.clone().multiplyScalar(1.12));
      }
      if(k%4===1){
        for(let f=-1;f<=1;f+=2){
          const a=p(0,0,.1),b=p(f*1.17,1.1,1.3),d=p(f*.6,2,1.15),tip=p(f*2,2.36,1.38),mid=p(f*.85,1.6,1.64);
          const hull=[a,b,tip,d];
          for(let j=0;j<4;j++){
            const l=hull[j],n=hull[(j+1)%4];
            tri(green,l,n,mid,C('#82953d'),C('#b6b952'),C('#91a347'));
            tri(green,n,l,mid,C('#78883b'),C('#98a143'),C('#6d8535'));
          }
        }
      }
    }
  }
  for(const side of [-1,1]){
    crevice(-1.79,.247,.461,.227,side);
    crevice(.074,.18,.45,.31,side);
    crevice(.47,1,.435,.18,side);
    crevice(-1.665,1.496,.473,.217,side);
    crevice(-1.75,3,.435,.161,side);
  }
  for(const b of batches){
    const g=new THREE.BufferGeometry();
    for(const [key,ar,n] of [['position',b.pos,3],['color',b.color,3],['uv',b.uv,2]])g.setAttribute(key,new THREE.Float32BufferAttribute(ar,n));
    g.computeVertexNormals();
    const mat=new THREE.MeshStandardMaterial({name:b.name,roughness:b.roughness,vertexColors:true});
    const o=new THREE.Mesh(g,mat);o.name=b.name;root.add(o);
  }
  return root;
}
