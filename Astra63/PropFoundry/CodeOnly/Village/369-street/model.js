import * as THREE from 'three';

const TAU = 2*Math.PI;
const V = (x,y,z)=>new THREE.Vector3(x,y,z);
const rgb = (color,k=1)=>new THREE.Color(color).multiplyScalar(k);

// Assemble each finish in one draw call. Rings advance along the length,
// with the angular tangents running clockwise about the longitudinal axis.
function atelier(seed) {
  const root = new THREE.Group(), bins=[];
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function finish(name,roughness=.78,metalness=0) {
    const bin = {name,roughness,metalness, xyz:[],uv:[],colors:[],faces:[]};
    bins.push(bin);
    return bin;
  }
  function vertex(b,p,c,u,v) {
    const i=b.xyz.length/3;
    b.xyz.push(p.x,p.y,p.z);
    b.colors.push(c.r,c.g,c.b);
    b.uv.push(u,v);
    return i;
  }
  function shell(b,m,n,sample,closed=true) {
    const ids=[],points=[];
    for(let i=0;i<=m;i++){
      const ring=[],row=[];
      for(let j=0;j<n;j++){
        const [p,c]=sample(i,j,TAU*j/n);
        ring.push(vertex(b,p,c,j/n,i/m));
        row.push([p,c]);
      }
      ids.push(ring); points.push(row);
      if(i)for(let j=0;j<n;j++){
        const a=ids[i-1],d=ids[i],k=(j+1)%n;
        b.faces.push(a[j],d[j],d[k],a[j],d[k],a[k]);
      }
    }
    if(closed)for(const i of [0,m]){
      const row=points[i],c=V(0,0,0);
      for(const [p] of row)c.add(p);
      const center=vertex(b,c.divideScalar(n),row[0][1],.5,.5);
      const rim=row.map(([p,col],j)=>vertex(b,p,col,.5+.5*Math.cos(TAU*j/n),.5+.5*Math.sin(TAU*j/n)));
      for(let j=0;j<n;j++){
        const k=(j+1)%n;
        b.faces.push(center,rim[i?k:j],rim[i?j:k]);
      }
    }
  }
  function tube(b,color,points,radii,sides=7) {
    const last=points.length-1;
    let u;
    const axes=points.map((p,i)=>{
      const w=points[Math.min(last,i+1)].clone().sub(points[Math.max(0,i-1)]).normalize();
      if(!u)u=Math.abs(w.x)<.85?V(1,0,0):V(0,0,1);
      u=u.clone().addScaledVector(w,-w.dot(u)).normalize();
      return [u,u.clone().cross(w)];
    });
    shell(b,last,sides,(i,j,a)=>{
      const r=Array.isArray(radii)?radii[i]:radii;
      const p=points[i].clone().addScaledVector(axes[i][0],r*Math.cos(a)).addScaledVector(axes[i][1],r*Math.sin(a));
      return [p,rgb(color,.93+.12*i/last)];
    });
  }
  function build(){
    for(const b of bins){
      if(!b.xyz.length)continue;
      const g=new THREE.BufferGeometry();
      for(const [key,data,n] of [['position',b.xyz,3],['color',b.colors,3],['uv',b.uv,2]])
        g.setAttribute(key,new THREE.Float32BufferAttribute(data,n));
      g.setIndex(b.faces);
      g.computeVertexNormals();
      const mat=new THREE.MeshStandardMaterial({name:b.name,vertexColors:true,roughness:b.roughness,metalness:b.metalness});
      const mesh=new THREE.Mesh(g,mat);
      mesh.name=b.name;
      root.add(mesh);
    }
    return root;
  }
  return {rand,finish,vertex,shell,tube,build};
}

// Hewn rectangular stock. Edge support loops retain broad flat tool marks,
// and each intermediate section has its own worn corners.
function joinery(shop) {
  const {rand,shell,tube,vertex}=shop;
  function stock(b,col,start,end,width,depth,edge,opt={}){
    const a=start.clone(),dir=end.clone().sub(a),length=dir.length();
    const w=dir.clone().normalize();
    const u=opt.across?opt.across.clone():Math.abs(w.z)>.999?V(1,0,0):V(w.y,-w.x,0).normalize();
    const v=u.clone().cross(w).normalize();
    const W=width/2,D=depth/2,R=Math.min(W*.43,D*.43,edge), bevel=R*.8/length;
    const p=(t,x,z)=>a.clone().addScaledVector(dir,t).addScaledVector(u,x).addScaledVector(v,z);
    const wearing=opt.hand||0;
    const stops=wearing?[0,bevel*.33,bevel,bevel*1.6,.18,.37,.52,.74,.89,1-bevel*1.6,1-bevel,1-bevel*.33,1]:
      [0,bevel*.33,bevel,bevel*1.5,1-bevel*1.5,1-bevel,1-bevel*.33,1];
    const last=stops.length-1;
    const corners=stops.map((t,i)=>[0,1,2,3].map(j=>{
      const l=Math.min(i,last-i),r=R*(1+wearing*(rand()-.35)*(l<2?.3:1.05));
      const sx=[1,-1,-1,1][j],sz=[1,1,-1,-1][j];
      const inset=l===0?.81*R:l===1?.20*R:0;
      const h=Math.min(r,Math.min(W,D)*.43);
      const points=[[W, D-1.34*h],[W,D-h],[W-.28*h,D-.3*h],[W-h,D],[W-1.34*h,D]];
      if(j%2)points.reverse();
      return points.map(([x,z])=>[(x-inset)*sx,(z-inset)*sz]);
    }));
    const shades=stops.map(t=>(opt.shade?opt.shade(t):1)*(.993+rand()*.014));
    shell(b,last,20,(i,j)=>{
      const [x,z]=corners[i][Math.floor(j/5)][j%5];
      const l=Math.min(i,last-i);
      const gain=[.94,1.04,1.12,1.02,1][j%5]*(l===0?.88:l===1?1.14:1);
      return [p(stops[i],x,z),rgb(col,shades[i]*gain)];
    });
    function face(sign=1,side=false){
      const f=(t,x,lift=.001)=>side?p(t,sign*(W+lift),x):p(t,x,sign*(D+lift));
      f.reverse=side?sign<0:sign>0;
      return f;
    }
    return {w,u,v,W,D,R,length,p,face};
  }
  // Paint narrow, irregular calligraphic streaks directly on a cut face.
  function brush(b,coords,points,c,k=1){
    const idx=points.map(([t,x,r,shade=1],i)=>[-1,1].map(sign=>
      vertex(b,coords(t,x+sign*r),rgb(c,k*shade),sign*.5+.5,i/points.length)));
    for(let i=1;i<idx.length;i++){
      const [a,z]=idx[i-1],[d,e]=idx[i];
      if(coords.reverse)b.faces.push(a,e,d,a,z,e);
      else b.faces.push(a,d,e,a,e,z);
    }
  }
  function grain(b,s,c,n,sign=1,side=false,knotted=false){
    const f=s.face(sign,side),r=(side?s.D:s.W)-1.9*s.R;
    const t0=.28+rand()*.44,q=(rand()-.5)*r*.98,ry=Math.min(.13,.87*r/s.length),rx=.225*r;
    for(let j=0;j<n;j++){
      const x=(((j+rand()*.62)/n)*1.88-.88)*r;
      const k=.55+rand()*.9;
      const start=.04+rand()*.74,span=Math.min(.97-start,.08+.47*rand());
      const phase=rand()*7;
      const mark=[];
      for(let i=0;i<=6;i++){
        const a=i/6,t=start+span*a;
        const rough=(rand()-.5)*.022+.049*Math.sin(5.7*a+phase);
        const bend=knotted?Math.sign(x-q)*.43*rx*Math.exp(-((t-t0)**2/(ry*ry)+(x-q)**2/(rx*rx))*.48):0;
        mark.push([t,x+rough*r+bend,r*k*(.002+.025*Math.sin(a*Math.PI)),.9+rand()*.21]);
      }
      brush(b,f,mark,c,j%3?.56+rand()*.23:1.35+rand()*.19);
    }
    if(knotted){
      for(const [a,hue,wid] of [[1,.65,.038],[.78,1.28,.052],[.5,.5,.09],[.27,.33,.27]]){
        const ids=[];
        for(let j=0;j<=16;j++){
          const t=j*TAU/16;
          ids.push([-1,1].map(m=>{
            const k=(a+wid*m)*(1+.12*Math.sin(t*3+.9)+.03*Math.sin(t*7));
            const dt=ry*k*Math.sin(t),dx=rx*k*(Math.cos(t)+Math.sin(t)*.34);
            return vertex(b,f(t0+dt,q+dx,.0021),rgb(c,hue),j/16,m*.5+.5);
          }));
          if(j){
            const [x,y]=ids[j-1],[z,w]=ids[j];
            if(f.reverse)b.faces.push(x,y,z,y,w,z);
            else b.faces.push(x,z,y,y,z,w);
          }
        }
      }
    }
  }
  function check(b,s,sign,atTop,c){
    const edge=(atTop?1:0), side=atTop?-1:1;
    const x=s.W*(rand()-.5)*.92,w=.043*s.W;
    const m=s.R/s.length;
    const f=s.face(sign);
    const steps=[[m,x,w],[m+.023,x-w*1.58,.74*w],[m+.041,x+w,.64*w],[m+.095,x+1.4*w,.49*w],
      [m+.112,x+3*w,.3*w],[m+.167+rand()*.073,x+w,.016*w]];
    brush(b,f,steps.map(([t,y,r])=>[edge+side*t,y,r]),c,.48);
  }
  function stud(b,col,center,out,size=1){
    const pts=steps=>steps.map(v=>center.clone().addScaledVector(out,v*size));
    tube(b,0x31353a,pts([-.003,.003,.011,.014]),[.049,.056,.055,.046].map(v=>v*size),10);
    tube(b,col,pts([.01,.017,.036,.041]),[.035,.037,.034,.027].map(v=>v*size),6);
  }
  return {stock,grain,brush,check,stud};
}

export const view=[.46,.205,1];

// 우물 도르래 기둥. Set the vertical timber outside the well curb.
// Hook suspension axis x=.888, z=0. The post shoe rests on y=0.
export function createProp(){
  const shop=atelier(369);
  const {finish,tube,shell,build}=shop;
  const {stock,grain,check,stud}=joinery(shop);
  const elm=finish('Elm • weathered heartwood',.81);
  const metal=finish('Oiled forged iron',.51,.69);
  const copper=finish('Verdigris • copper shoes',.53,.48);
  const gold=finish('Worn brass • axle and guides',.39,.68);
  const cord=finish('Tarred flax haul rope',.92);
  const hinoki=finish('Pulley • turned wood',.63);
  const x=-.694, center=.66,cy=1.837, r=.228;
  const green=0x327579,ink=0x41404a, brass=0xd79943;
  const post=stock(elm,0xa25a30,V(x,.025,0),V(x,2.628,0),.26,.276,.027,
    {hand:1,shade:t=>.33+.76*Math.sin((.84*t+.037)*Math.PI)});
  const arm=stock(elm,0xad6735,V(-1.035,2.392,0),V(1.035,2.392,0),.222,.239,.023,
    {hand:.95,shade:t=>.9-.22*Math.cos(7*t)});
  const knee=stock(elm,0xb17139,V(x,1.48,0),V(.145,2.324,0),.172,.16,.019,
    {hand:.83,shade:t=>.58+.4*Math.sin(t*Math.PI)});
  for(const s of [-1,1]){
    for(const p of [post,arm,knee]){
      grain(elm,p,0x8b4d28,9,s,false,true);
      grain(elm,p,0x95522f,6,s,true);
    }
    check(elm,arm,s,true,0x59311a);
    check(elm,arm,s,false,0x6c341c);
    for(const t of [.21,.83])stud(metal,brass,knee.face(s)(t,0,0),V(0,0,s),.84);
  }
  const collar=(b,y0,y1,w,d,c,e=.012)=>stock(b,c,V(x,y0,0),V(x,y1,0),w,d,e);
  collar(metal,0,.074,.401,.413,ink,.018);
  collar(copper,.055,.335,.308,.33,0x28545a,.019);
  collar(gold,.079,.103,.317,.339,brass,.008);
  collar(copper,.306,.364,.347,.36,green);
  collar(metal,1.37,1.456,.278,.305,ink);
  collar(copper,2.168,2.26,.295,.317,green);
  collar(gold,2.242,2.269,.312,.329,brass,.008);
  collar(copper,2.548,2.619,.306,.328,green);
  collar(gold,2.614,2.638,.324,.35,brass,.007);
  // A pitched rain cap on the exposed post.
  shell(copper,4,8,(i,j,a)=>{
    const w=[.173,.175,.167,.079,.023][i];
    const y=[2.63,2.652,2.663,2.726,2.746][i];
    const q=a+Math.PI/8;
    return [V(x+w*Math.sign(Math.cos(q))*Math.abs(Math.cos(q))**.19,y,1.05*w*Math.sign(Math.sin(q))*Math.abs(Math.sin(q))**.19),rgb(0x398384,[.63,.98,1.14,1.06,1.17][i])];
  });
  for(const s of [-1,1]){
    const n=V(0,0,s);
    stud(gold,0xd9b163,V(x,.203,s*.165),n,1.05);
    stud(gold,brass,V(x+s*.154,.203,0),V(s,0,0),1.04);
    stud(gold,0xf1c370,V(x,1.414,s*.154),n,.65);
    stock(metal,ink,V(x-.203,2.392,s*.141),V(x+.21,2.392,s*.141),.117,.039,.011);
    for(const p of [-.139,0,.142])stud(gold,brass,V(x+p,2.392,s*.161),n,.73);
    stud(metal,0xa49b89,V(.935,2.392,.119*s),n,.78);
  }
  // Suspension yoke and through-bolt.
  stock(copper,green,V(center-.09,2.392,0),V(center+.09,2.392,0),.261,.275,.015);
  for(const s of [-1,1]){
    const shank=[
      [cy-.071,.024,.102],[cy-.062,.052,.102],[cy-.032,.075,.102],
      [cy+.013,.077,.102],[cy+.051,.062,.102],[cy+.116,.034,.102],
      [2.115,.03,.102],[2.19,.05,.115],[2.247,.064,.126],[2.288,.065,.126],[2.329,.053,.126]
    ];
    shell(metal,shank.length-1,12,(i,j,a)=>{
      const [y,rad,z]=shank[i];
      const soft=t=>Math.sign(t)*Math.abs(t)**.51;
      return [V(center+rad*soft(Math.cos(a)),y,z*s+.016*soft(Math.sin(a))),rgb(0x494654,.92+.12*Math.cos(i))];
    });
    stud(gold,0xe4ad53,V(center,2.392,s*.138),V(0,0,s),.96);
  }
  // Turned pulley with concave groove, brass flanges and five wooden spokes.
  function axle(b,c,profile,n=32){
    shell(b,profile.length-1,n,(i,j,a)=>{
      const [z,rad,k=1]=profile[i];
      return [V(center+rad*Math.cos(a),cy-rad*Math.sin(a),z),rgb(c,k)];
    });
  }
  function rim(b,c,profile,n=40){
    shell(b,n,profile.length,(i,j,a)=>{
      const [rad,z,k=1]=profile[j],q=i*TAU/n;
      return [V(center+rad*Math.cos(q),cy+rad*Math.sin(q),z),rgb(c,k*(1-.04*Math.cos(q*5)))];
    },false);
  }
  rim(hinoki,0xc07737,[[.16,-.054,.61],[.168,-.065,.93],[.22,-.065,1.11],[.235,-.06,1.03],[.239,-.052,1],
    [.239,-.037,.92],[.205,-.027,.58],[.201,0,.47],[.205,.027,.58],[.239,.037,.92],
    [.239,.052,1],[.235,.06,1.03],[.22,.065,1.11],[.168,.065,.93],[.16,.054,.61],[.16,0,.54]]);
  for(const s of [-1,1]){
    const outline=[[.181,-.003,.79],[.185,-.005,1.01],[.199,-.005,1.15],[.203,0,1.04],[.2,.004,.98],[.185,.005,1.05],[.181,.003,.8]];
    rim(gold,brass,outline.map(([a,z,k])=>[a,z+s*.065,k]));
  }
  for(let j=0;j<5;j++){
    const theta=j*TAU/5-.22;
    const spoke=r=>V(center+r*Math.cos(theta),cy+r*Math.sin(theta),0);
    stock(hinoki,0x9b5227,spoke(.046),spoke(.174),.055,.083,.009);
  }
  axle(copper,green,[[-.091,.046],[-.075,.072],[-.065,.078],[.065,.078],[.075,.072],[.091,.046]]);
  axle(metal,ink,[[-.15,.036],[.15,.036]]);
  for(const side of [-1,1]){
    const geom=[[.118,.041,.74],[.123,.056,.92],[.133,.056,1.1],[.14,.046,.91]];
    const ring=geom.map(([z,r,k])=>[z*side,r,k]);
    axle(gold,brass,side>0?ring:ring.reverse(),20);
    tube(metal,0xb7a383,[.135,.141,.166,.174].map(z=>V(center,cy,z*side)),[.032,.038,.037,.029],6);
  }
  // Take-up rope is tangent to the wheel from the horn cleat. Two raised
  // spiral fibres follow the centerline around the top of the groove.
  function laid(points,r=.0208){
    tube(cord,0xb4824c,points,r,10);
    let length=0;
    const strands=[[],[]];
    for(let i=0;i<points.length;i++){
      const p=points[i],t=points[Math.min(i+1,points.length-1)].clone().sub(points[Math.max(i-1,0)]).normalize();
      const a=V(-t.y,t.x,0).normalize(),b=a.clone().cross(t);
      if(i)length+=p.distanceTo(points[i-1]);
      for(let j=0;j<2;j++){
        const q=length*TAU/.098+j*Math.PI;
        strands[j].push(p.clone().addScaledVector(a,r*.876*Math.cos(q)).addScaledVector(b,r*.876*Math.sin(q)));
      }
    }
    for(const strand of strands)tube(cord,0xe9bd78,strand,.0051,4);
  }
  const pts=[],left=V(x+.094,1.028,.194),dx=left.x-center,dy=left.y-cy;
  const theta=Math.atan2(dy,dx)+TAU-Math.acos(r/Math.hypot(dx,dy));
  const wheel=t=>V(center+r*Math.cos(t),cy+r*Math.sin(t),0);
  for(let i=0;i<92;i++)pts.push(left.clone().lerp(wheel(theta),i/92));
  for(let i=0;i<39;i++)pts.push(wheel(theta*(1-i/39)));
  for(let i=0;i<=69;i++)pts.push(V(center+r,cy+( .728-cy)*i/69,0));
  laid(pts);
  const cx=center+r;
  for(const y of [.718,.735,.752,.769])
    tube(cord,0xc77e37,[V(cx,y,0),V(cx,y+.004,0),V(cx,y+.012,0),V(cx,y+.016,0)],[.025,.031,.031,.024],11);
  // Blacksmith's hook with tapered tip and a swaged top eye.
  tube(metal,ink,[.65,.678,.702,.714,.726].map(y=>V(cx,y,0)),[.021,.039,.04,.037,.027],12);
  tube(gold,brass,[V(cx,.68,0),V(cx,.687,0),V(cx,.699,0)],[.038,.043,.039],14);
  const path=new THREE.CatmullRomCurve3([[0,.678],[-.004,.637],[-.045,.60],[-.061,.55],[-.039,.495],[.016,.48],[.067,.51],[.078,.572],[.065,.59]].map(([x,y])=>V(cx+x,y,0)));
  tube(metal,0x4b5056,path.getPoints(30),Array.from({length:31},(_,i)=>i<23?.021:.021-.017*(i-23)/7),10);
  // Horn cleat, two figure-eight turns and a short knotted free end.
  stock(metal,ink,V(x, .817,.153),V(x,1.092,.153),.092,.048,.009);
  for(const s of [-1,1])stud(gold,brass,V(x,.954+.105*s,.176),V(0,0,1),.57);
  tube(metal,0x56433a,[V(x,.961,.156),V(x,.961,.235)],[.036,.033],10);
  const horn=new THREE.CatmullRomCurve3([V(x-.171,1.009,.227),V(x-.1,.969,.227),V(x,.959,.227),V(x+.105,.969,.227),V(x+.17,1.009,.227)]);
  tube(copper,green,horn.getPoints(14),.023,9);
  for(let i=0;i<3;i++){
    const wrap=[];
    for(let j=0;j<=36;j++){
      const a=j*TAU/36;
      wrap.push(V(x+.104*Math.cos(a),.969+.037*Math.sin(2*a)+.024*(i-1),.224+.046*Math.sin(a)));
    }
    tube(cord,0xd8a862,wrap,.015,7);
  }
  const tail=new THREE.CatmullRomCurve3([V(x-.065,.975,.268),V(x-.101,.897,.236),V(x-.098,.765,.209),V(x-.114,.722,.202)]);
  tube(cord,0xc79351,tail.getPoints(12),.016,8);
  tube(cord,0xb9854e,[V(x-.123,.698,.202),V(x-.109,.718,.202),V(x-.108,.747,.203),V(x-.104,.756,.204)],[.024,.028,.028,.014],8);
  return build();
}

