import * as THREE from 'three';

// 비어 있는 소쿠리 · shallow split-bamboo draining basket, about 57 cm across.
// The checker weave continues from the base up the flared sides and into the lip.
export const view=[.37,.78,1];

export function createProp(){
  const model=new THREE.Group();
  model.name='비어 있는 소쿠리';
  const pi=Math.PI, tau=2*pi, V=(x,y,z)=>new THREE.Vector3(x,y,z);
  let seed=74919;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const choose=xs=>xs[Math.floor(rand()*xs.length)];
  const bucket=()=>({p:[],n:[],uv:[],c:[]});
  const splints=bucket(), hoops=bucket();
  function tri(b,a,d,e){
    const n=d.p.clone().sub(a.p).cross(e.p.clone().sub(a.p));
    if(n.lengthSq()<1e-20)return;
    n.normalize();
    for(const v of [a,d,e]) {
      b.p.push(...v.p.toArray()); b.uv.push(...v.uv);
      b.c.push(...v.c.toArray());
      b.n.push(...v.n.clone().lerp(n,.26).normalize().toArray());
    }
  }
  function finish(b,name,roughness,map){
    const g=new THREE.BufferGeometry();
    for(const [key,values] of [['position',b.p],['normal',b.n],['color',b.c],['uv',b.uv]]){
      g.setAttribute(key,new THREE.Float32BufferAttribute(values,key==='uv'?2:3));
    }
    const m=new THREE.MeshStandardMaterial({name,vertexColors:true,roughness,map});
    const mesh=new THREE.Mesh(g,m);
    mesh.name=name;
    model.add(mesh);
  }
  // A small tile of fibres runs along the grain of every individual strip.
  const canvas=document.createElement('canvas');
  canvas.width=512;canvas.height=128;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#f1ecdd'; ctx.fillRect(0,0,512,128);
  for(let j=0;j<380;j++){
    const x=rand()*512,y=rand()*128,l=rand()*175+9;
    ctx.fillStyle=rand()<.57?'#fffcd6':'#7f4921';
    ctx.globalAlpha=.04+.19*rand();
    const w=rand()*(j<30?6:1.75);
    for(const dx of [0,-512]){
      ctx.beginPath();
      ctx.moveTo(x+dx,y);ctx.lineTo(x+dx+l*.28,y-w*.6);
      ctx.lineTo(x+dx+l,y+rand());ctx.lineTo(x+dx+l*.66,y+w*.74);
      ctx.fill();
    }
  }
  const fibre=new THREE.CanvasTexture(canvas);
  fibre.wrapS=fibre.wrapT=THREE.RepeatWrapping;
  fibre.colorSpace=THREE.SRGBColorSpace;
  fibre.anisotropy=4;

  // Bend a flat repeat into a circular mould using arc length, so the splints
  // keep their width and the weave closes gently as it reaches the rim.
  const R=.322,flat=.093,bend=.17,base=.0077;
  const phi=(R-flat)/bend;
  const rim=flat+bend*Math.sin(phi),top=base+bend*(1-Math.cos(phi));
  const wobble=a=>.0023*Math.sin(3*a+.7)+.0018*Math.cos(5*a-.3);
  const lift=a=>.0024*Math.sin(4*a+.23)+.0012*Math.sin(7*a);
  function mould(x,z,h) {
    const r=Math.hypot(x,z);
    if(r<=flat)return V(x*1.064,base+h,z*.958);
    const a=Math.atan2(x,z),b=(r-flat)/bend;
    const w=(b/phi)**2;
    const ratio=(flat+(bend-h)*Math.sin(b)+w*wobble(a))/r;
    const y=base+bend-(bend-h)*Math.cos(b)+w*lift(a);
    return V(x*ratio*1.064,y,z*ratio*.958);
  }
  // Two half-pitch samples per crossing give a level crown and a soft crimp.
  // The hexagonal cut of each cane catches a narrow highlight on both edges.
  const count=10,pitch=R/(count+.5);
  const section=[[-1,0],[-.904,1],[.904,1],[1,0],[.904,-1],[-.904,-1]];
  const straw=['#e9ac5d','#e4a252','#f2bf74','#d79449','#e8b160','#f2c585','#f0b75e'];
  function cane(axis,index) {
    const sign=(index%2===0?1:-1)*(axis===0?1:-1);
    const half=pitch*(.4+.019*rand());
    const thick=.00088,amp=.00252;
    const offset=index*pitch+(.5-rand())*.00076;
    const phase=rand();
    const tint=Math.abs(index)===7?'#b36b37':Math.abs(index)===8?'#d1883b':choose(straw);
    function P(t,u,h) {
      return axis===0?mould(t,offset-u,h):mould(offset+u,t,h);
    }
    function crimp(t){
      return sign*THREE.MathUtils.clamp(Math.cos(pi*t/pitch)*Math.SQRT2,-1,1);
    }
    function vertex(t,i) {
      const [w,d]=section[i];
      const u=half*w,b=axis===0?offset-u:offset+u;
      const end=Math.sqrt(Math.max(0,R*R-b*b));
      t=THREE.MathUtils.clamp(t,-end,end);
      const bendoff=crimp(t), h=amp*bendoff+thick*d;
      const eps=.0005;
      const T=P(t+eps,u,h+amp*(crimp(t+eps)-bendoff)).sub(P(t-eps,u,h+amp*(crimp(t-eps)-bendoff))).normalize();
      const W=P(t,u+eps,h).sub(P(t,u-eps,h)).normalize();
      const N=T.clone().cross(W).normalize();
      N.multiplyScalar(d).addScaledVector(W,w*(d===0?1:.17)).normalize();
      const height=Math.hypot(t,b)/R;
      const brightness=(.73+.29*height**2)*(d===0?.83:.90+.13*d*bendoff);
      const c=new THREE.Color(tint).multiplyScalar(brightness);
      return {p:P(t,u,h),n:N,uv:[phase+t*5.1,.5+w*.49],c};
    }
    let prev;
    const max=Math.sqrt(R*R-Math.max(0,Math.abs(offset)-half)**2);
    for(let k=-2*count-2;k<=2*count+1;k++) {
      const t=pitch*(k*.5+.25);
      if(Math.abs(t)>max+pitch*.5)continue;
      const next=section.map((_,i)=>vertex(t,i));
      if(prev)for(let j=0;j<6;j++){
        const i=(j+1)%6;
        tri(splints,prev[j],next[j],next[i]);tri(splints,prev[j],next[i],prev[i]);
      }
      prev=next;
    }
  }
  for(let axis=0;axis<2;axis++) for(let i=-count;i<=count;i++)cane(axis,i);

  // A rolled bamboo rim with a green lacquer stripe. The flat lashings bend
  // around the complete section, including its underside and inside return.
  function band(cols,rows,point,color,tex) {
    let prev;
    for(let i=0;i<=cols;i++){
      const row=[];
      for(let j=0;j<=rows;j++) {
        const u=i/cols,v=j/rows;
        const p=point(u,v);
        const t=point(u+.0001,v).sub(point(u-.0001,v));
        const across=point(u,v+.0001).sub(point(u,v-.0001));
        const n=t.cross(across).normalize();
        row.push({p,n,c:color(u,v),uv:tex(u,v)});
      }
      if(prev)for(let j=0;j<rows;j++) {
        tri(hoops,prev[j],row[j],row[j+1]);
        tri(hoops,prev[j],row[j+1],prev[j+1]);
      }
      prev=row;
    }
  }
  function lip(a,b,extra=0) {
    const r=rim+wobble(a)-(.014+extra)*Math.sin(b);
    const y=top+lift(a)+(.0135+extra)*Math.cos(b);
    return V(r*1.064*Math.sin(a),y,r*.958*Math.cos(a));
  }
  const lipColours=['#ffd68a','#eeb469','#d49142','#b77134','#8c4824','#64351e',
    '#8a4725','#8c4d2d','#276b5d','#297763','#db8d36','#f8c061','#ffd68a'];
  band(96,12,(u,v)=>lip(tau*u,tau*v),
    (u,v)=>new THREE.Color(lipColours[Math.round(v*12)]).multiplyScalar(.94+.043*Math.cos(6.28*u*13)),
    (u,v)=>[u*8,v]);
  for(let k=0;k<14;k++) {
    const center=(k+.13+rand()*.054)*tau/14;
    const lean=(rand()-.5)*.021;
    const dyed=k%2===0;
    for(let m=-1;m<=1;m++){
      const shade=m===0?(dyed?'#288578':'#a84626'):(dyed?'#226459':'#f6c776');
      const a=center+.031*m;
      band(3,12,(u,v)=>{
        const b=tau*v;
        const theta=a+(u-.5)*.029+lean*Math.cos(b)+.005*Math.sin(b);
        return lip(theta,b,.0025*Math.sin(pi*u)-.00016);
      },(u,v)=>new THREE.Color(shade).multiplyScalar((.85+.15*Math.cos(tau*v))*(.77+.34*Math.sin(pi*u))),
      (u,v)=>[v,u]);
    }
  }

  // Low cane foot, just tall enough to keep the weave off the table.
  band(56,8,(u,v)=>{
    const angle=u*tau,b=v*tau;
    const r=.091-.0065*Math.sin(b);
    return V(1.064*r*Math.sin(angle),.004+.004*Math.cos(b),.958*r*Math.cos(angle));
  },(u,v)=>new THREE.Color('#bd793d').multiplyScalar(.7-.16*Math.cos(tau*v)),
  (u,v)=>[u*4,v]);
  finish(splints,'Sun-dried split bamboo',.69,fibre);
  finish(hoops,'Bound cane rim with dyed reed lashings',.52,fibre);
  return model;
}
