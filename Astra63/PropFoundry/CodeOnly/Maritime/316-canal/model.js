import * as THREE from 'three';

// 둑길 배수구. Recess the -Z back into an embankment. The outlet at z=+0.75
// mates to a canal end, centered on X, with a 2 m span and .8 m parapets.
// Bed y=.16, 1.2 m clear between caps, water y=.54. Ground pivot at y=0.
export const view=[.381,.442,1];
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const C=c=>new THREE.Color(c);
const {PI,sin,cos,sqrt,abs,max,min}=Math;
const clamp=t=>max(0,min(1,t));

class Batch {
  constructor(name,roughness,metalness=0,doubleSide=false){
    this.material=new THREE.MeshStandardMaterial({name,roughness,metalness,vertexColors:true,
      side:doubleSide?THREE.DoubleSide:THREE.FrontSide});
    this.positions=[];this.colors=[];this.uv=[];this.indices=[];
  }
  vert(p,c,u=0,v=0){
    this.positions.push(p.x,p.y,p.z);this.colors.push(c.r,c.g,c.b);this.uv.push(u,v);
    return this.positions.length/3-1;
  }
  band(a,b,colA,colB,reverse=false,loop=true){
    const n=a.length;
    for(let i=0;i<n-(loop?0:1);i++){
      const j=(i+1)%n;
      const p=this.vert(a[i],colA[i],0,0),q=this.vert(a[j],colA[j],1,0);
      const r=this.vert(b[j],colB[j],1,1),s=this.vert(b[i],colB[i],0,1);
      if(reverse)this.indices.push(p,s,q,q,s,r);
      else this.indices.push(p,q,s,q,r,s);
    }
  }
  cap(ring,colors,reverse=false){
    const center=V(0,0,0),color=C(0);
    for(let i=0;i<ring.length;i++){center.add(ring[i]);color.add(colors[i]);}
    center.divideScalar(ring.length);color.multiplyScalar(1/ring.length);
    const mid=this.vert(center,color,.5,.5);
    const ids=ring.map((p,i)=>this.vert(p,colors[i],p.x,p.y+p.z));
    ids.forEach((p,i)=>{
      const q=ids[(i+1)%ring.length];
      if(reverse)this.indices.push(mid,q,p);else this.indices.push(mid,p,q);
    });
  }
  build(root) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(this.positions,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(this.colors,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(this.uv,2));
    g.setIndex(this.indices);g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,this.material);
    mesh.name=this.material.name;root.add(mesh);
  }
}

export function createProp(){
  const root=new THREE.Group();root.name='둑길 배수구';
  let seed=316;
  const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const choice=arr=>arr[Math.floor(random()*arr.length)];
  const stone=new Batch('Weathered ashlar limestone',.818);
  const grout=new Batch('Deep hydraulic mortar',.934);
  const iron=new Batch('Patinated wrought iron grate',.47,.586);
  const hardware=new Batch('Burnished iron rivets and rusted cuffs',.432,.507);
  const water=new Batch('Shaded turquoise canal water',.226,.164,true);
  const glints=new Batch('Ripples from the outlet',.277,.124,true);
  const moss=new Batch('Velvet moss at the joints',.927);
  const masonry=[0x928e82,0xa7a28e,0x887f71,0x9a9785,0xaaa594];
  const capitals=[0xb6ae96,0xc9bea7,0xaeaa92,0xafa68f];
  const rect=(l,r,b,t)=>[V(l,b,0),V(r,b,0),V(r,t,0),V(l,t,0)];
  const ortho=(p,z)=>V(p.x,p.y,z);
  function extrude(surface,poly,back,front,bevel,pigment,options={}){
    const {rough=false,arch=false,wet=false,shade=true,axis=ortho}=options;
    const tint=C(pigment);
    const outline=[],inset=[];
    const center=poly.reduce((a,p)=>a.add(p),V(0,0,0)).divideScalar(poly.length);
    poly.forEach((p,i)=>{
      const prev=poly[(i+poly.length-1)%poly.length],next=poly[(i+1)%poly.length];
      const pre=prev.clone().sub(p).normalize(),post=next.clone().sub(p).normalize();
      const length=bevel*(rough?1.2+random()*1.26:.84);
      const towards=center.clone().sub(p).normalize();
      for(const d of [pre,post]){
        const point=p.clone().addScaledVector(d,length);
        if(rough) point.addScaledVector(towards,.003*random());
        outline.push(point);
        const dst=point.clone().addScaledVector(pre,bevel*.51).addScaledVector(post,bevel*.51);
        inset.push(dst);
      }
      if(rough) {
        const mid=p.clone().lerp(next,.285+.404*random());
        const normal=V(-post.y,post.x,0);
        outline.push(mid);
        inset.push(mid.clone().addScaledVector(normal,bevel*(.62+random()*.77)));
      }
    });
    const loops=[
      [inset,back,.68],[outline,back+bevel,.765],[outline,front-bevel,.954],[inset,front,1]
    ];
    let lastPts,lastCols;
    for(let j=0;j<loops.length;j++){
      const [points,z,brightness]=loops[j];
      const positions=points.map(p=>axis(p,z));
      const colors=positions.map(p=>{
        const c=tint.clone().multiplyScalar(brightness);
        if(!shade)return c;
        if(rough)c.multiplyScalar(.92+.117*random());
        if(arch){
          const rad=Math.hypot(p.x,p.y-.8);
          const lip=clamp((rad-.589)/.36);
          c.multiplyScalar(.702+.333*lip);
          if(p.z<.13)c.multiplyScalar(.505+.5*lip);
          c.lerp(C(0x575c3d),.265*clamp((1-lip)*2)*clamp(.45-p.x));
        }
        if(wet){
          const film=clamp((.65-p.y)*6.7);
          const damp=clamp((.82-p.y)*2.94);
          c.lerp(C(0x415e52),damp*(.28+.22*abs(sin(p.z*18))));
          c.multiplyScalar(1-.333*film);
        }
        return c;
      });
      if(j===0)surface.cap(positions,colors,true);
      if(j>0) {
        const old=lastCols.map(c=>c.clone().multiplyScalar(j===3?1.095:1));
        const next=colors.map(c=>c.clone().multiplyScalar(j===3?1.052:1));
        surface.band(lastPts,positions,old,next);
      }
      if(j===3)surface.cap(positions,colors);
      lastPts=positions;lastCols=colors;
    }
  }
  function box(surface,x1,x2,y1,y2,z1,z2,b,c,extra={}){
    extrude(surface,rect(x1,x2,y1,y2),z1,z2,b,c,extra);
  }
  // A three-part stone invert. The channel is open to the matching canal.
  box(grout,-.969,.969,.018,.139,-.729,.73,.004,0x484941);
  for(let i=0;i<3;i++)box(stone,-1+i*.67,-.34+i*.67,0,.16,-.75,.75,.016,
    choice(masonry),{rough:true,wet:true});
  for(const sign of [-1,1]){
    const outer=sign===1;
    box(grout,outer ? .64 : -.96,outer ? .96 : -.64,.145,.76,-.725,.727,.007,0x45473d);
    for(let i=0;i<3;i++){
      const cap=i===2;
      const lo=[.161,.403,.642][i],hi=[.396,.638,.799][i];
      const x0=cap ? .6 : .62,x1=cap ? 1 : .98;
      const joints=[-.75,[-.244,-.049,-.136][i],[.185,.3,.218][i],.75];
      if(i===1)joints.splice(2,1);
      for(let j=1;j<joints.length;j++) {
        const front=joints[j]-(j===joints.length-1?0:.004);
        const back=joints[j-1]+(j===1?0:.004);
        box(stone,outer?x0:-x1,outer?x1:-x0,lo,hi,back,front,.015+random()*.006,
          choice(cap?capitals:masonry),{rough:true,wet:true});
      }
    }
  }

  const polar=(a,r)=>V(r*cos(a),.8+r*sin(a),0);
  const block=(a,b,inner,outer)=>[polar(a,inner),polar(a,outer),polar(b,outer),polar(b,inner)];
  const segment=PI/11;
  const faceDepth=[];
  for(let i=0;i<11;i++){
    const a=i*segment,b=(i+1)*segment;
    const key=i===5;
    extrude(grout,block(a,b,.625,.967),-.729,.185,.005,0x484640);
    const radius=key?1.044:.993+random()*.016;
    const inner=key ? .568 : .597+random()*.01;
    const front=key ? .308 : .233+random()*.017;
    faceDepth.push(front);
    extrude(stone,block(a+.006,b-.006,inner,radius),-.75,front,.021+random()*.008,
      key?0xc7b590:choice(masonry),{rough:true,arch:true});
  }
  // Thin mineral fractures at the joints of a few individual voussoirs.
  function crack(index,points){
    const line=[],lip=[],lit=[],shadow=[],cream=[];
    points.forEach(([u,r],i)=>{
      const point=polar(segment*(index+u),r);
      point.z=faceDepth[index]+.001;
      const f=1-i/(points.length-1);
      const d=polar(segment*index,1).sub(V(0,.8,0));
      line.push(point);
      lip.push(point.clone().addScaledVector(d,.007*f));
      lit.push(point.clone().addScaledVector(d,-.0035*f));
      shadow.push(C(0x575044).lerp(C(0x8e8979),1-f));
      cream.push(C(0xb8b198));
    });
    stone.band(line,lip,shadow,shadow,true,false);
    stone.band(lit,line,cream,cream,true,false);
  }
  crack(1,[[.11,.878],[.353,.853],[.333,.816],[.48,.805],[.561,.759]]);
  crack(6,[[.116,.747],[.23,.767],[.397,.763],[.403,.819],[.653,.864]]);
  crack(8,[[.233,.956],[.412,.915],[.364,.886],[.476,.852]]);
  // Dark concave falloff down the barrel, with the end well behind the bars.
  const back=[V(-.64,.162,-.685),V(.64,.162,-.685)];
  for(let j=0;j<=19;j++)back.push(V(.638*cos(j*PI/19),.8+.638*sin(j*PI/19),-.685));
  const throat=back.map(p=>C(0x0f1c29).lerp(C(0x215151),clamp((.83-p.y)*2.36)));
  grout.cap(back,throat);
  const rear=back.map(p=>V(p.x,p.y,-.746));
  grout.cap(rear,rear.map(()=>C(0x3b403d)),true);
  grout.band(rear,back,throat,throat);

  function post(x,y0,y1,z,r,material,hex,count=8){
    let prev,prevC;
    const profiles=[[0,.868],[.017,1],[.243,.985],[.54,1.038],[.81,.99],[.973,1],[1,.836]];
    for(const [t,scale] of profiles){
      const y=y0+(y1-y0)*t;
      const ring=[],cols=[];
      for(let i=0;i<count;i++){
        const a=PI*2*(i+.5)/count;
        const p=V(x+sin(a)*r*scale+.0032*sin(5*t+11*x),y,z+cos(a)*r*scale);
        const tint=C(hex).multiplyScalar(.76+.23*cos(a-.33));
        tint.lerp(C(0x9b542c),clamp((.757-y)*4.4)*(.56+.38*sin(a*3+4*x)));
        tint.lerp(C(0x1a343a),clamp((y-1.13)*2.9));
        ring.push(p);cols.push(tint);
      }
      if(prev)material.band(prev,ring,prevC,cols);
      else material.cap(ring,cols,true);
      prev=ring;prevC=cols;
    }
    material.cap(prev,prevC);
  }
  function bolt(x,y,z,rad) {
    let prev,cols;
    for(const [dz,r,hex] of [[0,1,0x402c24],[.011,1,0x8e542f],[.021,.721,0xc38342],[.026,.48,0x9e6745]]){
      const ring=[],colors=[];
      for(let i=0;i<8;i++){
        const a=(i+.5)*PI*.25;
        ring.push(V(x+rad*r*cos(a),y+rad*r*sin(a),z+dz));
        colors.push(C(hex).multiplyScalar(.83+.205*sin(a)));
      }
      if(prev)hardware.band(prev,ring,cols,colors);
      prev=ring;cols=colors;
    }
    hardware.cap(prev,cols);
  }
  box(iron,-.626,.626,.828,.944,.087,.161,.012,0x39464a);
  for(let i=-2;i<=2;i++){
    const x=i*.223;
    const top=.806+sqrt(.603*.603-x*x);
    post(x,.147,top,.074,.042,iron,0x526264);
    post(x,top-.087,top-.033,.074,.0535,hardware,0x885c3b);
    box(hardware,x-.048,x+.048,.797,.837,.023,.128,.006,0x915631);
    bolt(x,.884,.155,.035);
  }

  // Opaque turquoise surface, continuous at the far end of the apron.
  let prev,old;
  for(const [z,shade] of [[-.681,.137],[-.15,.251],[.076,.434],[.235,.737],[.469,1],[.75,1]]){
    const line=[],colors=[];
    for(let i=0;i<=16;i++){
      const x=(i/8-1)*.65;
      line.push(V(x,.54,z));
      const c=C(0x309c9b).lerp(C(0x246865),clamp((abs(x)-.43)*5.32));
      colors.push(c.multiplyScalar(shade));
    }
    if(prev)water.band(prev,line,old,colors,true,false);
    prev=line;old=colors;
  }
  const below=prev.map(p=>V(p.x,.153,.7493));
  water.band(prev,below,old,below.map(()=>C(0x164248)),true,false);
  function ripple(x,z,dx,dz,width,shade,start=0,end=PI){
    const colors=[],outer=[],inner=[];
    for(let i=0;i<=12;i++){
      const s=i/12,a=start+s*(end-start),f=width*sin(s*PI);
      const px=x+cos(a)*dx,pz=z+sin(a)*dz+.003*cos(4*a);
      outer.push(V(px,.542,pz));inner.push(V(px-f*cos(a),.542,pz-f*sin(a)));
      colors.push(C(0x99e0ce).multiplyScalar(shade*(1.02+.237*sin(a*3))));
    }
    glints.band(outer,inner,colors,colors,false,false);
  }
  for(let i=-2;i<=2;i++){
    ripple(i*.223,.085,.09,.092,.016,.436,.16,2.85);
    ripple(i*.223,.099,.062,.055,.013,.653,.25,2.34);
  }
  ripple(-.158,.11,.421,.343,.022,.678,.23,2.19);
  ripple(.056,.114,.54,.476,.019,.743,.61,2.876);
  ripple(.213,.329,.331,.293,.012,.735,.21,1.307);
  ripple(-.112,.095,.417,.547,.012,.822,1.347,2.47);

  function tuft(center,x,y,z) {
    let prev,prevColors;
    const hue=C(0x758344).lerp(C(0x96a24c),random());
    for(const [h,w,brightness] of [[-.63,.54,.356],[-.09,1,.592],[.575,.88,.871],[.89,.503,1]]){
      const ring=[],colors=[];
      for(let i=0;i<7;i++){
        const a=PI*2*i/7;
        ring.push(center.clone().add(V(x*w*sin(a),y*(h+.132*random()),z*w*cos(a))));
        colors.push(hue.clone().multiplyScalar(brightness*(.923+.12*random())));
      }
      if(prev)moss.band(prev,ring,prevColors,colors);
      else moss.cap(ring,colors,true);
      prev=ring;prevColors=colors;
    }
    moss.cap(prev,prevColors);
  }
  for(const [angle,count,z] of [[2.162,13,.135],[2.41,8,-.156],[.854,9,.123],[1.075,5,-.502]]){
    for(let i=0;i<count;i++){
      const a=angle+.255*(random()-.5);
      const p=polar(a,.983+random()*.016);
      p.z=z+.224*(random()-.5);
      const r=.035+.058*random();
      tuft(p,r,r*.47,r*.852);
    }
  }
  for(const [i,drip] of [[7,.135],[8,.076],[2,.078]]){
    for(let k=0;k<10;k++){
      const u=i+(i===7 ? .72 : .27)+.25*(random()-.5);
      const size=.029+.014*random()-.016*k/10;
      const p=polar(segment*u,.993-drip*k/10);
      p.z=faceDepth[i]-.01;
      tuft(p,size*1.21,size,size*.73);
    }
  }
  for(const side of [-1,1]){
    for(let i=0;i<(side>0?5:8);i++){
      const p=V((.693+.235*random())*side,.795,.247+.1*random());
      tuft(p,.034+.046*random(),.021+.017*random(),.06*random()+.024);
    }
  }
  for(const batch of [stone,grout,iron,hardware,water,glints,moss])batch.build(root);
  return root;
}
