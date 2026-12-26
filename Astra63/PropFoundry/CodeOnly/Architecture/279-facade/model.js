import * as THREE from 'three';

// 현관 차양. The origin is on the ground beneath the centre of the canopy.
// Align the wall with local Z = -0.68 m. Clear door width 1.70 m, beam soffit 2.08 m.
// The two 30 degree roof slopes run across X. All construction dimensions below are cm.
export const view = [.82,.36,1];
export function createProp(){
  const awning = new THREE.Group();
  awning.name = '현관 차양';
  const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
  const Y=V(0,1,0), X=V(1,0,0), Z=V(0,0,1);
  const {sin,cos,PI,sqrt,abs}=Math;
  let seed=279;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const C=c=>new THREE.Color(c);
  const shade=(c,f)=>C(c).multiplyScalar(f);
  const tint=(a,b,t)=>C(a).lerp(C(b),t);

  function surface(name,roughness,metalness=0){
    const pos=[],uv=[],color=[],ix=[];
    function grid(n,m,fn){
      const k=pos.length/3;
      for(let i=0;i<=n;i++) for(let j=0;j<=m;j++){
        const [p,c]=fn(i/n,j/m,i,j);
        pos.push(p.x/100,p.y/100,p.z/100);
        uv.push(i/n,j/m);
        color.push(c.r,c.g,c.b);
        if(i&&j){
          const b=k+i*(m+1)+j,a=b-m-2;
          ix.push(a,b-1,b,a,b,a+1);
        }
      }
    }
    function append(g,basis,origin,base){
      const k=pos.length/3, p=g.attributes.position;
      for(let i=0;i<p.count;i++){
        const [x,y,z]=[p.getX(i),p.getY(i),p.getZ(i)];
        const v=origin.clone().addScaledVector(basis[0],x).addScaledVector(basis[1],y).addScaledVector(basis[2],z);
        const c=shade(base,.87+.0025*(y-150)+.13*sin(.035*x+.041*y));
        pos.push(v.x/100,v.y/100,v.z/100); color.push(c.r,c.g,c.b);
        uv.push(x/120,y/120); ix.push(k+i);
      }
    }
    function finish(){
      const g=new THREE.BufferGeometry();
      for(const [a,b,size] of [['position',pos,3],['color',color,3],['uv',uv,2]])
        g.setAttribute(a,new THREE.Float32BufferAttribute(b,size));
      g.setIndex(ix); g.computeVertexNormals();
      const mat=new THREE.MeshStandardMaterial({name,roughness,metalness,vertexColors:true,side:THREE.DoubleSide});
      const mesh=new THREE.Mesh(g,mat); mesh.name=name; awning.add(mesh);
    }
    return {grid,finish,append};
  }
  const wood=surface('Old honey oak',.75);
  const tile=surface('Sun baked pantiles',.67);
  const metal=surface('Forged iron and brass pins',.39,.57);
  const oak=0x78442a, chestnut=0x512c22, endgrain=0x49291e;

  // Each timber has a chamfer on all twelve edges, warmer end grain and a few
  // irregular growth lines that follow the cut on the long faces.
  function beam(a,b,up,h,depth,base,detail=true,miter=null,batch=wood){
    const length=a.distanceTo(b), dx=b.clone().sub(a).normalize();
    const dz=dx.clone().cross(up).normalize(), dy=dz.clone().cross(dx);
    const p=(x,y,z)=>a.clone().addScaledVector(dx,miter===null?x:x-(miter+y)/sqrt(3)*(1-x/length))
      .addScaledVector(dy,y).addScaledVector(dz,z);
    const hh=h/2,hw=depth/2,e=Math.min(hh*.23,hw*.23,1.17);
    const c=shade(base,.91+.18*rnd());
    const corners=[[-hh+e,hw],[hh-e,hw],[hh,hw-e],[hh,-hw+e],[hh-e,-hw],[-hh+e,-hw],[-hh,-hw+e],[-hh,hw-e]];
    function pt(j,i) {
      const [y,z]=corners[j%8];
      const d=i===0||i===3?e*.71:0;
      return p([0,e,length-e,length][i],y-Math.sign(y)*d,z-Math.sign(z)*d);
    }
    for(let j=0;j<8;j++){
      const factor=[1,1.27,1.13,1.04,.92,.87,.79,1.12][j];
      batch.grid(3,1,(u,v,i,k)=>[pt(j+k,i),shade(c,factor*[.71,.95,1.08,.91][i])]);
    }
    for(const i of [0,3]) batch.grid(8,1,(s,t,j,k)=>[
      k? pt(j,i) : p(i===0?0:length,0,0),shade(tint(c,endgrain,.31),k?.97:.77)
    ]);
    if(!detail) return;
    for(const s of [1,-1]){
      const f=Math.min(7,Math.floor(length/28)+2);
      for(let k=0;k<f;k++){
        const l=length*(.11+.44*rnd()), start=2*e+rnd()*(length-l-4*e);
        const y=(hh-e)*(.81-1.62*(k+.42*rnd())/f);
        const delta=hh*(.023+.048*rnd()), tone=shade(c,k%3?.54:1.47);
        batch.grid(5,1,(u,v)=>[p(start+l*u,y+delta*(sin(6*u+k*.73)+.51*cos(8*u)+
          (v-.5)*1.73*sin(PI*u)),s*(hw+.037)),tone]);
      }
    }
  }
  function pin(p,n,r){
    const u=(abs(n.y)>.96?X:Y).clone().cross(n).normalize(),v=n.clone().cross(u);
    const rings=[[1.17,-.055],[1.18,.095],[1.02,.23],[.71,.24],[.7,.57],[.48,.81],[.01,.84]];
    metal.grid(6,8,(s,t,i)=>{
      const [w,h]=rings[i];
      const a=t*2*PI+.33;
      const q=p.clone().addScaledVector(n,h*r).addScaledVector(u,r*w*cos(a)).addScaledVector(v,r*w*sin(a));
      return [q,shade(i<3?0x292831:0xcd9150,[.63,.74,1.08,.75,1,1.32,.98][i])];
    });
  }

  for(const side of [-1,1]){
    const x=94*side;
    beam(V(x,132,-59.85),V(x,208,-59.85),Z,16.3,17,oak);
    beam(V(x,136.5,-59.65),V(x,141.2,-59.65),Z,16.7,18.7,chestnut,false);
    beam(V(x,216,-68),V(x,216,61),Y,16,16.6,chestnut);
    // Sawn oak brackets with a scooped underside and square tenons at both ends.
    const brace=new THREE.Shape();
    brace.moveTo(-52,144);
    brace.lineTo(-52,166.2); brace.lineTo(-44,166.2);
    brace.bezierCurveTo(-29,179,3,199.4,25.8,208);
    brace.lineTo(47,208); brace.lineTo(47,200.1); brace.lineTo(39,200.1);
    brace.bezierCurveTo(9,196,-29,172.4,-35.9,150.2);
    brace.lineTo(-38.8,144); brace.closePath();
    const g=new THREE.ExtrudeGeometry(brace,{depth:11.6,steps:1,bevelEnabled:true,bevelThickness:.94,
      bevelSize:.96,bevelSegments:2,curveSegments:10});
    wood.append(g,[Z,Y,X],V(x-5.8,0,0),0x8d512e);
    g.dispose();
    for(const sign of [1,-1]){
      for(const [z,y] of [[-44,154],[34,204.1]])
        pin(V(x+sign*6.73,y,z),V(sign,0,0),2.72);
      for(const [z,y] of [[-57,216],[45,216]]) pin(V(x+sign*8.3,y,z),V(sign,0,0),2.56);
    }
    beam(V(x,209.8,61.63),V(x,222.2,61.63),Z,1.5,12.2,0x45535b,false,null,metal);
    pin(V(x,216,62.38),Z,3.03);
    pin(V(x,188,-51.7),Z,2.83);
  }
  for(const z of [-60,48]){
    beam(V(-102,231.6,z),V(102,231.6,z),Y,15.2,15.7,oak);
    beam(V(0,239.2,z),V(0,295.5,z),Z,14,15.2,chestnut);
    for(const s of [-1,1]){
      beam(V(59*s,236.1,z),V(5*s,274,z),Y,10.4,11.8,oak);
      if(z>0) for(const x of [54,84]) pin(V(x*s,231.6,z+7.85),Z,2.57);
    }
  }
  pin(V(0,231.6,55.85),Z,3.08);
  pin(V(0,269,55),Z,2.54);
  beam(V(0,290.7,-68),V(0,290.7,57),Y,14.7,17.4,chestnut);

  for(const side of [-1,1]){
    const down=V(side*sqrt(.75),-.5,0), normal=V(side*.5,sqrt(.75),0);
    const at=(s,h,z)=>V(0,311,z).addScaledVector(down,s).addScaledVector(normal,h);
    for(const z of [-60.1,0,48]){
      beam(at(0,-12,z),at(144.5,-12,z),normal,14.7,14.8,chestnut,true,-12);
    }
    for(let i=0;i<7;i++) {
      const u=i*20.6+10.3;
      beam(at(u,-2.43,-68),at(u,-2.43,57),normal,5,20.42,0xb3774d,false);
    }
    // A projecting front verge and a finer worn bead underneath.
    beam(at(0,-6.36,61.39),at(147,-6.36,61.39),normal,14.3,9.2,0x895130,true,-6.36);
    beam(at(0,-12.68,66.3),at(145.7,-12.68,66.3),normal,2.54,1.5,0xc07c41,false,-12.68);
    beam(at(0,-5.55,66.52),at(23.2,-5.55,66.52),normal,8.52,1.2,0x45535b,false,-5.55,metal);
    pin(at(15.7,-5.55,67.12),Z,2.49);
    for(const s of [70.8,135.6]) pin(at(s,-6.04,65.99),Z,2.49);
    // Hand moulded clay. Staggered courses end in half tiles. Each exposed lip
    // has a thicker bright bullnose and casts a small shadow on the course below.
    for(let row=0;row<5;row++){
      const span=136/6;
      for(let i=0;i<6+(row%2);i++){
        const l=Math.max(-68,-68+(i-(row%2)*.5)*span);
        const r=Math.min(68,-68+(i+1-(row%2)*.5)*span);
        const mid=(l+r)/2;
        const semi=(r-l)*.5-.15;
        const start=row*28.9, end=start+35.2+1.88*(rnd()-.5);
        const c=tint(0xa43824,0xe56b35,.12+.79*rnd()).multiplyScalar(.9+.16*rnd());
        const curl=.67+rnd()*.63, slope=(rnd()-.5)*1.3;
        // The profile includes the underside so eaves are finished in silhouette.
        const prof=[[-1,.45],[-.92,1],[-.61,1],[-.26,1],[.1,1],[.49,1],[.82,1],[.966,.93],
                    [1,.53],[.97,.14],[.88,0],[.44,0],[0,0],[-.45,0],[-.93,0],[-1,.16],[-1,.45]];
        function section(i,j){
          const [w,h]=prof[j];
          const a=[0,.38,.865,.969,1][i], b=[0,.32,.895,.974,1][i];
          const z=mid+w*semi*(i===4?.945:i===0?.975:1);
          const arch=(1-w*w)*2.62*curl;
          const s=start+(end-start)*a-(Math.pow(abs(w),3)*3.72-w*slope)*a*a;
          const y=.18+4.9*b+arch+h*(i===4?2.27:3.47)+(i===4?.68:0);
          const val=[.47,.81,1.05,1.14,.92][i]*(.65+.35*h)*(1-.14*w*w);
          return [at(s,y,z),shade(c,val)];
        }
        tile.grid(4,16,(s,t,i,j)=>section(i,j));
        for(const i of [0,4]) tile.grid(16,1,(s,t,j,k)=>{
          if(k) return section(i,j);
          return [at(i===0?start:end-1.06,i===0?2.69:7.62,mid),shade(c,i===0?.46:.69)];
        });
      }
    }
  }

  // Rounded ridge cap tiles with overlapping collars.
  for(let i=0;i<5;i++){
    const z=-68+i*26.47, len=30.1, color=tint(0xd35a2a,0xb23d1c,rnd());
    const profile=[[0,10.8],[.1,11.4],[.83,12.91],[.845,13.97],[.97,14.43],[1,13.89],
                   [1,10.23],[.97,9.8],[0,8.96],[0,10.8]];
    const point=(j,t)=>{
      const [s,r]=profile[j], a=PI*(t-.5)*1.1;
      return [V(sin(a)*r,312+cos(a)*r,z+s*len),
        shade(color,[.66,.86,1,1.22,1.11,.96,.72,.69,.52,.59][j]*(1-.11*abs(sin(a))))];
    };
    tile.grid(9,14,(s,t,j)=>point(j,t));
    for(const v of [0,1])tile.grid(5,1,(s,t,j,k)=>point(k?8-j:j,v));
    if(i===4) tile.grid(1,14,(s,t,j)=>{
      const a=PI*(t-.5)*1.1, r=j===0?10.68:.02;
      return [V(sin(a)*r,312+cos(a)*r,z+len-(j===0?1.13:1.57)),shade(color,j===0?.63:.83)];
    });
  }
  wood.finish(); tile.finish(); metal.finish();
  return awning;
}
