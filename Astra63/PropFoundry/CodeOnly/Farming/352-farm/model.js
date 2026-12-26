import * as THREE from 'three';

// 당근 수확 바구니. Plaited oval willow creel with a pair of bent handles.
export const view=[.43,.58,1];
export function createProp(){
  const group=new THREE.Group();
  group.name='당근 수확 바구니';
  const TAU=Math.PI*2;
  const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
  const X=V(1),Y=V(0,1),Z=V(0,0,1);
  const C=(hex,t=1)=>new THREE.Color(hex).multiplyScalar(t);
  const pile=Array.from({length:3},()=>({p:[],uv:[],rgb:[],index:[],joins:[]}));
  let seed=352083;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const pick=a=>a[Math.floor(rand()*a.length)];
  const circles=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i));
  const willow=['#b27a42','#bf844a','#c38646','#b57638','#a36433','#c68744'];
  const greens=['#448443','#589442','#529039','#639936','#487f3a','#7ca340'];
  const rootTones=['#e86619','#eb701d','#d34613','#e55115','#de5913','#e46b19'];
  const oval=(a,t,d=0)=>V(
    (.196+.066*t+.022*Math.sin(t*Math.PI)+d)*Math.cos(a),
    .01+.181*t+.0025*t*Math.sin(3*a+.34),
    (.14+.05*t+.016*Math.sin(t*Math.PI)+d)*Math.sin(a)
  );
  function vertex(m,p,c,u,v) {
    const b=pile[m]; b.p.push(...p.toArray()); b.rgb.push(...c.toArray());b.uv.push(u,v);
    return b.p.length/3-1;
  }
  const face=(m,...idx)=>pile[m].index.push(...idx);
  const disk=n=>Array.from({length:n},(_,j)=>[Math.cos(TAU*j/n),Math.sin(TAU*j/n)]);
  const reed=[[.73,-1],[1,0],[.73,1],[-.73,1],[-1,0],[-.73,-1]];
  function basis(d,normal){
    const v=d.clone().cross(normal).normalize();
    const u=v.clone().cross(d).normalize();
    return [u,v];
  }
  // Sweep closed profiles along hand-shaped paths. Frames can be set explicitly
  // to keep each over-under reed flat against the basket.
  function sweep(m,rows,profile,closed=false,cap=true){
    const n=profile.length,b=pile[m],first=b.p.length/3;
    for(let i=0;i<rows.length;i++){
      const {p,u,v,r,h=r,c}=rows[i],idx=b.p.length/3;
      for(let j=0;j<=n;j++){
        const [x,y]=profile[j%n];
        const at=p.clone().addScaledVector(u,r*x).addScaledVector(v,h*y);
        const tint=c.clone().multiplyScalar(1+.044*x+.044*y);
        const k=vertex(m,at,tint,j/n,i/(rows.length-1));
        if(i>0&&j>0) {
          const a=k-n-2;
          face(m,a,a+1,k-1,a+1,k,k-1);
        }
        if(closed && i===rows.length-1)b.joins.push([first+j,k]);
      }
      b.joins.push([idx,idx+n]);
    }
    if(!closed&&cap)for(let side=0;side<2;side++){
      const i=side?rows.length-1:0,{p,c}=rows[i],idx=first+i*(n+1);
      const k=vertex(m,p,c,.5,.5);
      for(let j=0;j<n;j++)side?face(m,k,idx+j,idx+j+1):face(m,k,idx+j+1,idx+j);
    }
  }
  function pipe(m,points,res,axis,rad,paint){
    const rings=points.map((p,i)=>{
      const t=i/(points.length-1);
      const d=points[Math.min(i+1,points.length-1)].clone().sub(points[Math.max(0,i-1)]).normalize();
      const [u,v]=basis(d,axis);
      return {p,u,v,r:rad(t),c:paint(t)};
    });
    sweep(m,rings,disk(res));
  }
  function band(t,r,h,offset,tint,steps=72,profile=disk(8)){
    sweep(0,circles(steps,f=>{
      const a=f*TAU,d=V(Math.cos(a),0,Math.sin(a));
      return {p:oval(a,t,offset),u:V(0,-1),v:d,r,h,c:C(tint,.95+.05*Math.cos(3*a))};
    }),profile,true);
  }
  // Recessed woven base with concentric runners on its underside.
  const floorShape=[[.024,.001],[.025,.09],[.022,.23],[.019,.47],[.012,.72],[.01,.963],[.007,.974],[.006,.77],[.006,.45],[.006,.001]];
  const foot=floorShape.map(([y,r],i)=>({p:V(0,y,0),u:X,v:Z,r:.201*r,h:.14*r,c:C(i<5?'#75411f':'#8d552d')}));
  sweep(0,foot,disk(40));
  for(const f of [.31,.48,.64,.8]){
    sweep(0,circles(32,t=>({p:V(.201*f*Math.cos(t*TAU),.006,.14*f*Math.sin(t*TAU)),u:V(0,-1),v:V(Math.cos(t*TAU),0,Math.sin(t*TAU)),r:.003,h:.007,c:C('#ab7039')})),disk(5),true);
  }
  band(0,.01,.012,0,'#905634',56);
  // A dark inner braid seals the small glimpses between reeds.
  sweep(0,[.99,.71,.36,.01].map(t=>({
    p:V(0,.01+.181*t,0),u:Z,v:X,r:oval(Math.PI*.5,t,-.008).z,h:oval(0,t,-.008).x,c:C('#6f3a21')
  })),disk(40),false,false);
  const stakes=26;
  for(let i=0;i<stakes;i++){
    const a=i*TAU/stakes;
    const tangent=V(-Math.sin(a),0,Math.cos(a)),out=V(Math.cos(a),0,Math.sin(a));
    const tint=pick(willow);
    sweep(0,circles(7,t=>({
      p:oval(a,t),u:tangent,v:out,r:.0086+.0026*t,h:.0038,c:C(tint,.77+.18*t)
    })),reed);
  }
  for(let j=0;j<9;j++){
    const t=(j+.5)/9;
    const tint=j===6?'#377570':j===5||j===7?'#d39e58':pick(willow);
    sweep(0,circles(stakes*4,f=>{
      const a=f*TAU,out=V(Math.cos(a),0,Math.sin(a));
      const snake=Math.cos(a*stakes*.5+j*Math.PI);
      const p=oval(a,t,.0069*snake+.0008);
      p.y+=.00075*Math.sin(a*6+j*.5);
      const warm=.87+.1*t+.10*Math.sin(4*a+j*.83)+.12*snake;
      return {p,u:V(0,-1),v:out,r:.01035,h:.0033,c:C(tint,warm)};
    }),reed,true);
  }
  // A double strand lip with individual binding stitches.
  band(.996,.0128,.0132,.001,'#986032',78);
  band(.938,.0047,.0046,.007,'#cc924e');
  for(let i=0;i<stakes*2;i++){
    const a=(i+.5)*TAU/(stakes*2),tangent=V(-Math.sin(a),0,Math.cos(a)),out=V(Math.cos(a),0,Math.sin(a));
    const tone=C(i%5?'#d19c54':'#e2bc77');
    const p=oval(a,1,.001);
    const arc=circles(5,t=>{
      const k=-.24+t*(Math.PI+.83);
      return p.clone().addScaledVector(out,Math.cos(k)*.0128).addScaledVector(Y,.0131*Math.sin(k)).addScaledVector(tangent,(t-.5)*.015);
    });
    pipe(0,arc,4,tangent,()=>.0024,()=>tone);
  }
  for(const s of [-1,1]){
    const handle=t=>V(s*(.242+.061*Math.sin(t*Math.PI)),.149+.126*Math.sin(t*Math.PI),.087*Math.cos(t*Math.PI));
    const points=circles(20,handle);
    pipe(0,points,9,X,t=>.0117+.0037*Math.sin(Math.PI*t),t=>C('#a56932',.81+.24*Math.sin(t*Math.PI)));
    for(const f of [.096,.132,.168,.208,.792,.832,.868,.904]){
      const p=handle(f),d=handle(f+.01).sub(handle(f-.01)).normalize(),[u,v]=basis(d,X);
      const c=C(f<.12||f>.88?'#daac60':'#326361');
      sweep(0,[-.006,.006].map(t=>({p:p.clone().addScaledVector(d,t),u,v,r:.016,c})),disk(8));
    }
  }
  // Tapered roots with subtly off-axis tips. Each scar follows the local skin,
  // with a russet cut and a narrow apricot highlight on its lower lip.
  function carrot(from,to,r,tone,detail=true){
    const base=V(...from),end=V(...to),axis=end.clone().sub(base),d=axis.clone().normalize();
    const [u,v]=basis(d,Math.abs(d.y)>.85?Z:Y);
    const bend=r*(rand()-.5)*.64;
    const shape=[[0,.19],[.016,.59],[.049,.858],[.104,.984],[.225,1],[.35,.93],[.48,.815],[.636,.641],[.79,.445],[.88,.297],[.95,.174],[1,.034]];
    const phase=rand()*TAU;
    function point(t){
      return base.clone().addScaledVector(axis,t).addScaledVector(u,r*.172*Math.sin(t*Math.PI)).addScaledVector(v,bend*Math.sin(t*t*Math.PI));
    }
    const loops=detail?shape:shape.filter((_,j)=>[0,2,3,5,7,9,11].includes(j));
    const rings=loops.map(([t,h])=>({
      p:point(t),u,v,r:r*h,h:r*h*(.972+.038*Math.sin(t*11+phase)),
      c:C(tone,.765+.337*t+.269*Math.sin(3.05*t)).lerp(C('#ffd086'),Math.pow(t,4)*.44)
    }));
    sweep(1,rings,disk(detail?12:9));
    if(!detail)return;
    for(let i=0;i<17;i++){
      const k=2+(i%8);
      const a=phase+i*2.413;
      const span=(.15+rand()*.4)*(i<13?1:.52);
      const theta=k%2?.018:-.016;
      const start=rings[k];
      const next=rings[k+1];
      let last;
      for(let j=0;j<=5;j++){
        const f=j/5,b=a+(f-.5)*span*2;
        const row=[];
        const width=(i<13?.046:.023)*Math.sin(Math.PI*(.01+.98*f));
        for(const h of [0,.54,1]){
          const t=.29+theta*(j-2)+h*width*2.31;
          const radius=THREE.MathUtils.lerp(start.r,next.r,t);
          const depth=THREE.MathUtils.lerp(start.h,next.h,t);
          const p=start.p.clone().lerp(next.p,t)
            .addScaledVector(u,Math.cos(b)*(radius+.00056)).addScaledVector(v,Math.sin(b)*(depth+.00056));
          row.push(vertex(1,p,h<1?C(tone,.52):C('#ffb34c'),f,h));
        }
        if(last)for(let l=0;l<2;l++)face(1,last[l],row[l],last[l+1],row[l],row[l+1],last[l+1]);
        last=row;
      }
    }
    const collar=circles(3,t=>base.clone().addScaledVector(d,.004-t*.011));
    pipe(2,collar,8,u,t=>r*(.35-.18*t),t=>C('#8c9a2f',.69+t*.3));
  }
  // Paired, folded leaflets. Each has a small side lobe and an elongated tip.
  function leaflet(p,forward,side,r,c){
    const at=(t,w,h=.04)=>p.clone().addScaledVector(forward,t).addScaledVector(side,r*w).addScaledVector(Y,r*h);
    const verts=[[0,0,0],[.39,1,-.13],[.44,.47,0],[.71,.68,.076],[1,0,-.07],[.66,-.69,-.13],[.43,-.46,-.08],[.35,-.99,-.21]];
    const points=verts.map(([t,w,h])=>vertex(2,at(t,w,h),c.clone().multiplyScalar(.64+.69*t),.5+.5*w,t));
    const center=vertex(2,at(.51,0,.47),c.clone().multiplyScalar(1.17),.5,.51);
    for(let i=0;i<points.length;i++)face(2,center,points[i],points[(i+1)%points.length]);
  }
  function crown(from,vectors){
    const start=V(...from);
    for(const delta of vectors){
      const run=V(...delta),green=C(pick(greens)),s=run.length()/.19;
      const mid=start.clone().addScaledVector(run,.47).addScaledVector(Y,.026+.042*rand());
      const path=new THREE.QuadraticBezierCurve3(start,mid,start.clone().add(run));
      const side=run.clone().cross(Y).normalize();
      pipe(2,circles(7,t=>path.getPoint(t)),5,side,t=>(.0042-.0024*t),t=>C('#809c34',.72+t*.5));
      for(let j=0;j<3;j++){
        const t=.265+j*.204,q=path.getPoint(t);
        for(const sign of [-1,1]){
          const len=.038*(1.12-j*.16)*s;
          const f=path.getTangent(t).multiplyScalar(len).addScaledVector(side,sign*len*(.86+.37*rand())).addScaledVector(Y,rand()*.019);
          const b=f.clone().cross(Y).normalize();
          leaflet(q,f,b,len*.421,green.clone().multiplyScalar(.82+.096*j));
        }
      }
      leaflet(path.getPoint(.72),path.getTangent(.82).multiplyScalar(.064*s),side,.014*s,green);
    }
  }
  // Lower layer fills the creel. Upper bunches alternate root directions.
  for(let i=0;i<4;i++){
    const k=i%2===0?-1:1,z=-.108+i*.071;
    carrot([k*.18,.156,z],[-k*.179,.158,z-.012],.054,pick(rootTones),false);
  }
  carrot([.11,.205,-.131],[-.129,.219,-.118],.05,'#db5010',false);
  carrot([-.147,.223,.05],[.124,.222,.004],.049,'#dd5016');
  carrot([.139,.241,-.053],[-.176,.232,-.087],.056,'#e7781f');
  carrot([-.126,.314,-.135],[.047,.158,-.101],.051,'#d95410');
  carrot([.136,.237,.127],[-.179,.223,.11],.057,'#e45c13');
  carrot([-.112,.335,.005],[.179,.286,.061],.054,'#eb701c');
  crown([-.15,.223,.05],[[-.195,.028,.091],[-.139,.085,.109],[-.169,.082,-.01]]);
  crown([.14,.241,-.053],[[.166,.09,-.078],[.156,.046,.015],[.069,.162,-.15]]);
  crown([-.126,.314,-.135],[[-.103,.15,-.04],[.015,.185,-.039],[.084,.137,-.11],[-.119,.098,-.123]]);
  crown([.136,.237,.127],[[.181,.091,.057],[.201,.033,.025],[.18,.005,.12],[.092,.132,.083]]);
  crown([-.112,.335,.005],[[-.199,.072,-.05],[-.123,.15,.033],[-.173,.047,.112],[-.099,.123,-.106]]);
  for(const [i,name] of ['Willow and dyed plait','Fresh carrot skin','Feathered carrot tops'].entries()){
    const b=pile[i];
    const g=new THREE.BufferGeometry();
    g.setIndex(b.index);
    g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    g.setAttribute('color',new THREE.Float32BufferAttribute(b.rgb,3));
    g.computeVertexNormals();
    const normals=g.attributes.normal;
    for (const [a,z] of b.joins){
      const n=V().fromBufferAttribute(normals,a).add(V().fromBufferAttribute(normals,z)).normalize();
      normals.setXYZ(a,n.x,n.y,n.z);normals.setXYZ(z,n.x,n.y,n.z);
    }
    const mesh=new THREE.Mesh(g,new THREE.MeshStandardMaterial({name,vertexColors:true,roughness:[.76,.63,.85][i],side:i===2?THREE.DoubleSide:THREE.FrontSide}));
    mesh.name=name;group.add(mesh);
  }
  return group;
}
