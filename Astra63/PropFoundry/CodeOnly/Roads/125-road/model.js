import * as THREE from 'three';

// 포장길 삼거리 • 4 m square, finished paving at y=0; sockets ±X and +Z,
// 3 m wide including the 0.26 m kerbs. Centre of the crossing is the origin.
export const view = [0.26, 1.88, 1];

export function createProp() {
  const root = new THREE.Group();
  root.name = '포장길 삼거리';
  let seed = 989034;
  const rand = () => ((seed = Math.imul(seed,1664525)+1013904223 >>> 0) / 4294967296);
  const pick = a => a[Math.floor(rand()*a.length)];
  const range = (lo,hi) => lo+(hi-lo)*rand();
  const {sin,cos,PI,hypot} = Math;
  const color = s => new THREE.Color(s);
  const shade = (c,s) => c.clone().multiplyScalar(s);
  const mix = ([x,z],[u,v],t) => [x+(u-x)*t,z+(v-z)*t];
  const len = ([x,z],[u,v]) => hypot(u-x,v-z);
  const at = ([x,z],y,c) => [x,y,z,c];
  const rect = (a,b,c,d) => [[a,b],[c,b],[c,d],[a,d]];
  const arc = (r,a,x=0,z=0) => [x+r*cos(a),z+r*sin(a)];
  const batch = (name,roughness) => ({name,roughness,p:[],c:[],uv:[]});
  const paving = batch('Honed granite setts & honey limestone edging',.79);
  const earth = batch('Loam and fine stone bedding',.99);
  const verge = batch('Creeping thyme and stonecrop',.87);
  function tri(b,...vertices) {
    for (const [x,y,z,c] of vertices) {
      b.p.push(x,y,z);
      b.c.push(c.r,c.g,c.b);
      b.uv.push(x*.25+.5,z*.25+.5+y*.1);
    }
  }
  function skirt(b,l,h) {
    for (let i=0;i<l.length;i++){
      const j=(i+1)%l.length;
      tri(b,l[i],h[i],h[j]);
      tri(b,l[i],h[j],l[j]);
    }
  }
  function cap(b,ring,up=true){
    const pts=ring.map(([x,y,z])=>new THREE.Vector2(x,z));
    for(const [i,j,k] of THREE.ShapeUtils.triangulateShape(pts,[])){
      if(up) tri(b,ring[k],ring[j],ring[i]);
      else tri(b,ring[i],ring[j],ring[k]);
    }
  }
  function slab(path,top,bottom,tint) {
    const c=color(tint);
    const a=path.map(p=>at(p,bottom,shade(c,.58))), b=path.map(p=>at(p,top,c));
    skirt(earth,a,b);
    cap(earth,b);
    cap(earth,a,false);
  }
  slab(rect(-2,-2,2,2),-.064,-.18,'#695e51');
  // Cut away a quarter-circle of each turf corner for the return kerb.
  const v=1.78;
  const turf=[rect(-2,-2,2,-1.5)];
  for(const s of [-1,1]){
    const poly = [[1.5,2],[1.5,v]];
    for(let i=1;i<=8;i++) poly.push(arc(.28,PI+i*PI/16,v,v));
    poly.push([2,1.5],[2,2]);
    const p=poly.map(([x,z])=>[s*x,z]);
    turf.push(s<0?p.reverse():p);
  }
  for(const p of turf) slab(p,-.039,-.065,'#575a38');
  const setts=['#7a7c7b','#838683','#87857e','#697379','#767e80','#827f77','#6c7177','#928c82'];
  const honey=['#be9863','#b99775','#c0a681','#bd965f','#b59d74'];
  const coping=['#b9a586','#ac9475','#b5a68d','#a6947a','#baa17b'];
  // A few fine compression cracks with a sun-bleached lip and a short fork.
  function fissure(poly,top,c) {
    const candidates=poly.map((a,i)=>[a,poly[(i+1)%poly.length]])
      .filter(([a,b])=>len(a,b)>.23);
    if(!candidates.length) return;
    const [a,b]=pick(candidates),L=len(a,b),x=(b[0]-a[0])/L,z=(b[1]-a[1])/L;
    const origin=mix(a,b,range(.34,.66));
    const slope=sin(origin[0]*10+origin[1]*8)*.31, size=.84+.15*cos(origin[1]*9);
    const point=(u,v)=>[origin[0]+(x*(u+v*slope)-z*v)*size,origin[1]+(z*(u+v*slope)+x*v)*size];
    const path=[[0,0],[-.017,.037],[.003,.057],[-.034,.093],[-.028,.111],[-.061,.154]];
    function split(pts,w) {
      const line=(u,v,i,k,light)=>at(point(u+w*k*(1-i/(pts.length-1)),v),top+.00038,shade(c,light));
      for(let i=0;i<pts.length-1;i++){
        const a=pts[i],b=pts[i+1];
        for(const [m,n,s] of [[-1,0,.42],[0,.63,1.28]]){
          const p=line(...a,i,m,s), q=line(...b,i+1,m,s);
          tri(paving,p,q,line(...a,i,n,s));
          if(i+2<pts.length) tri(paving,line(...a,i,n,s),q,line(...b,i+1,n,s));
        }
      }
    }
    split(path,.011);
    split([path[2],[.029,.053],[.042,.073],[.069,.077]],.006);
  }
  // Mitred insets keep the joints even on the curves. Each hewn corner has
  // its own run-out, and the two chamfers pick up a pale band of wear.
  function offset(poly,d) {
    const n=poly.length;
    const normals=poly.map((a,i)=>{
      const b=poly[(i+1)%n], L=len(a,b);
      return [(a[1]-b[1])/L,(b[0]-a[0])/L];
    });
    return poly.map(([x,z],i)=>{
      const [u,w]=normals[(i+n-1)%n], [r,t]=normals[i];
      const k=d/(1+u*r+w*t);
      return [x+(u+r)*k,z+(w+t)*k];
    });
  }
  function block(path,palette=setts,trim=.019,top=range(-.006,-.0016)) {
    const n=path.length;
    const inset=offset(path,range(.004,.0065)), outline=[];
    for(let i=0;i<n;i++) {
      const pt=inset[i], l=inset[(i+n-1)%n], r=inset[(i+1)%n];
      const a=len(l,pt), b=len(r,pt);
      const cs=((l[0]-pt[0])*(r[0]-pt[0])+(l[1]-pt[1])*(r[1]-pt[1]))/(a*b);
      if(cs<-.92) { outline.push(pt); continue; }
      const chip=trim*range(.65,1.52)*(rand()<.14?1.6:1);
      outline.push(mix(pt,l,Math.min(.25,chip/a)),mix(pt,r,Math.min(.25,chip*range(.54,1.35)/b)));
    }
    const c=shade(color(pick(palette)),range(.91,1.025));
    for(let i=outline.length-1;i>=0;i--){
      const a=outline[i], b=outline[(i+1)%outline.length];
      if(len(a,b)<.22 || rand()>.27) continue;
      const m=range(.26,.74);
      outline.splice(i+1,0,mix(a,b,m-.096),mix(a,b,m-.024),mix(a,b,m+.09));
    }
    const f=offset(outline,trim*.33), t=offset(outline,trim*.85);
    for(let i=0;i<outline.length;i++){
      const a=outline[(i+outline.length-1)%outline.length],b=outline[(i+1)%outline.length];
      if(Math.abs(len(a,b)-len(a,outline[i])-len(outline[i],b))<.00001){
        t[i]=mix(outline[i],t[i],range(.85,1.92));
      }
    }
    const base=outline.map(p=>at(p,-.083,shade(c,.44)));
    const low=outline.map(p=>at(p,top-trim*range(.91,1.48),shade(c,range(.72,.87))));
    const bevel=f.map(p=>at(p,top-trim*range(.21,.51),shade(c,range(.96,1.05))));
    const face=t.map(p=>at(p,top,shade(c,range(.94,1.135))));
    skirt(paving,base,low);
    skirt(paving,low,bevel);
    skirt(paving,bevel,face);
    cap(paving,face);
    cap(paving,base,false);
    if(top<-.001 && rand()<.109) fissure(t,top,c);
    return top;
  }
  // Dressed flags graduating to a round turn in the centre, with staggered
  // radial joints. Each annulus uses common angular sampling on both sides.
  const circle=(r,start,end)=>{
    const a=[];
    for(let i=start;i<=end;i++) a.push(arc(r,i*PI/24));
    return a;
  };
  const rings=[[.206,.526,8,0],[.526,.872,12,2]];
  block(circle(.206,0,47).filter((_,i)=>i%3===0),honey,.016,0);
  for(const [r,R,n,shift] of rings){
    const step=48/n;
    for(let i=0;i<n;i++){
      const k=i*step+shift;
      block([...circle(R,k,k+step),...circle(r,k,k+step).reverse()]);
    }
  }
  for(let side=0;side<4;side++){
    const turn=([x,z])=>[[x,z],[-z,x],[-x,-z],[z,-x]][side];
    const cuts=[-1.24,-.774,-.35,0,.35,.774,1.24];
    for(let i=0;i<6;i++){
      const k=side*12-6+2*i;
      const edge=[turn([1.24,cuts[i]]),turn([1.24,cuts[i+1]])];
      block([...edge,...circle(.872,k,k+2).reverse()]);
    }
  }
  // Narrow rectangular soldiers at each of the three tile interfaces.
  for(const side of [0,1,2]){
    const turn=([x,z])=>[[x,z],[-z,x],[-x,-z]][side];
    for(let j=0;j<2;j++) {
      const seams=j ? [-1.24,-.85,-.41,0,.41,.85,1.24] : [-1.24,-.65,-.19,.24,.75,1.24];
      for(let i=1;i<seams.length;i++){
        block(rect(j?1.605:1.24,seams[i-1],j?2:1.605,seams[i]).map(turn));
      }
    }
  }
  // Half-round returns continue the straight back edge around the two turns.
  const joints=[-2,-1.51,-.97,-.42,.16,.64,1.03,1.49,2];
  for(let i=1;i<joints.length;i++) {
    block(rect(joints[i-1],-1.5,joints[i],-1.24),coping,.016,0);
  }
  for(const s of [-1,1]){
    const onSide=(p,palette=coping)=>{
      const path=p.map(([x,z])=>[s*x,z]);
      block(s<0?path.reverse():path,palette,.015,0);
    };
    onSide(rect(v,1.24,2,1.5));
    onSide(rect(1.24,v,1.5,2));
    const corner=(r,i)=>arc(r,PI+i*PI/24,v,v);
    for(let i=0;i<12;i+=4){
      const p=[];
      for(let j=i;j<=i+4;j++) p.push(corner(.54,j));
      for(let j=i+4;j>=i;j--) p.push(corner(.28,j));
      onSide(p);
    }
    onSide([[1.24,1.24],[1.62,1.24],corner(.54,9),corner(.54,6),
      corner(.54,3),[1.24,1.62]],setts);
  }
  // Little low mounds, chipped gravel and pairs of folded, lanceolate leaves.
  function mound(x,z,w,d,h,tone,y=-.039,n=8) {
    const c=color(tone), top=at([x,z],y+h,shade(c,1.16));
    const rim=Array.from({length:n},(_,i)=>{
      const a=2*PI*i/n,k=range(.82,1);
      return at([x+w*cos(a)*k,z+d*sin(a)*k],y-.001,shade(c,range(.7,.93)));
    });
    for(let i=0;i<n;i++) tri(verge,top,rim[(i+1)%n],rim[i]);
  }
  function tuft(x,z,sz){
    const h=range(.017,.027);
    for(let j=0;j<7;j++){
      const a=j*2.4+x*13+z, w=range(.008,.021), r=sz*range(.35,.98);
      const c=color(pick(['#a4ae57','#99a645','#b8bb68','#829844','#93a151']));
      const p=(t,b,f,s)=>at([x+cos(a)*r*t-sin(a)*w*b,z+sin(a)*r*t+cos(a)*w*b],-.039+f*h,shade(c,s));
      const base=p(0,0,-.05,.49), tip=p(1,0,1,1.21),mid=p(.48,0,.7,.93);
      for(const k of [-1,1]){
        const edge=p(.52,k,.45,k===1?.76:1.08);
        if(k>0){tri(verge,base,edge,mid);tri(verge,mid,edge,tip);}
        else{tri(verge,base,mid,edge);tri(verge,mid,tip,edge);}
      }
    }
  }
  function bank(cx,cz,w,d,n) {
    for(let i=0;i<n;i++){
      const x=cx+range(-w,w),z=cz+range(-d,d);
      mound(x,z,range(.072,.142),range(.058,.11),range(.007,.02),pick(['#707d3e','#667337','#828543','#6f7236','#808245']));
      if(rand()<.47) tuft(x,z,range(.069,.108));
      else if(rand()<.57) {
        for(let j=0;j<3;j++){
          const k=range(.008,.033);
          mound(x+range(-.06,.06),z+range(-.06,.06),k*1.3,k,k*.8,pick(['#b4a384','#a5906c','#948164']),-.034,6);
        }
      }
    }
  }
  bank(0,-1.75,1.853,.138,119);
  for(const s of [-1,1]) bank(1.746*s,1.75,.109,.128,17);
  for(const b of [paving,earth,verge]){
    const g=new THREE.BufferGeometry();
    for(const [key,v,size] of [['position',b.p,3],['color',b.c,3],['uv',b.uv,2]]){
      g.setAttribute(key,new THREE.Float32BufferAttribute(v,size));
    }
    g.computeVertexNormals();
    const mat=new THREE.MeshStandardMaterial({name:b.name,vertexColors:true,roughness:b.roughness});
    const mesh=new THREE.Mesh(g,mat);
    mesh.name=b.name;
    root.add(mesh);
  }
  return root;
}
