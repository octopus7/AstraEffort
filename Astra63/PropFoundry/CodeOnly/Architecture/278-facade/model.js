import * as THREE from 'three';

// 빗물 홈통. One closed 2 m run, for half a 4 m timber facade.
// x = ±1 m at the caps, y = 3 m at the eave. Seat the bracket backs
// against the wall at z = 0 with the pivot on the ground. Units below in cm.
export const view = [.51, .39, 1];

export function createProp() {
  const root = new THREE.Group();
  root.name = '빗물 홈통';
  const {cos,sin,PI,abs,max,min} = Math, tau=2*PI;
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const X=V(1,0,0), Y=V(0,1,0), Z=V(0,0,1), down=V(0,-1,0);
  const add=(p,u,t=1)=>p.clone().addScaledVector(u,t);
  const sub=(p,q)=>p.clone().sub(q);
  const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
  const blend=(a,b,t)=>new THREE.Color(a).lerp(new THREE.Color(b),t);
  const batch=(name,metalness,roughness)=>({name,metalness,roughness,p:[],c:[],uv:[],idx:[]});
  const copper=batch('Hammered copper | streaked verdigris',.67,.39);
  const lining=batch('Rainwater channel | dark oxidised copper',.4,.58);
  const iron=batch('Forged brackets | blue-black iron',.62,.47);
  const brass=batch('Worn bronze | rolled edges and bolt heads',.71,.36);
  const dark=0x69352a, red=0xa95735, warm=0xcd7646, peach=0xf1a569, light=0xf6bc73;
  const rust=0x633b2c, bronze=0xb57542, patina=0x42847f, moss=0x639585;
  const black=0x29343a,steel=0x495967,edge=0x819199;
  function v(m,p,c,u,vv) {
    const {x,y,z}=p;
    let col=new THREE.Color(c);
    if(m===copper || m===lining) {
      // Water stains lengthen in the vertical direction. The rolled edges
      // receive a separate, brighter burnish where the copper stays clean.
      const s=.35*sin(x*.25+z*.16+cos(y*.074))+.32*cos(z*.37+y*.12-x*.22)+.24*sin(y*.23+x*.57)+.09*sin(y+x*1.2);
      const verdigris=min(1,max(0,s-.14)*1.57);
      col.lerp(new THREE.Color(s>.65?moss:patina),verdigris);
      col.multiplyScalar(.94+.06*cos(x*.43+z*.68+y*.24));
      if(m===lining) col.multiplyScalar(.25);
    }
    m.p.push(.01*x,.01*y,.01*z);
    m.c.push(col.r,col.g,col.b);
    m.uv.push(u??(x*.004+.5),vv??y/305);
    return m.p.length/3-1;
  }
  const quad=(m,a,b,c,d)=>m.idx.push(a,b,c,a,c,d);
  function join(m,a,b,closed=true) {
    for(let i=0;i<a.length-(closed?0:1);i++) {
      const j=(i+1)%a.length;
      quad(m,a[i],a[j],b[j],b[i]);
    }
  }
  function cap(m,row,rev) {
    for(let j=2;j<row.length;j++) m.idx.push(row[0],row[rev?j:j-1],row[rev?j-1:j]);
  }
  function axisBasis(normal) {
    const a=abs(normal.x)>.9?Y:X;
    const w=normal.clone().cross(a).normalize();
    return [w.clone().cross(normal),w];
  }
  const polar=(u,w,t)=>u.clone().multiplyScalar(cos(t)).addScaledVector(w,sin(t));
  function ring(m,p,u,w,r,c,n,along=0) {
    return seq(n,i=>v(m,add(p,polar(u,w,tau*i/n),r),c,i/n,along));
  }
  // Spun fittings. Hollow profiles turn back inwards to keep the outlet open.
  function spin(m,p,axis,profile,n=20,hollow=false) {
    const [u,w]=axisBasis(axis);
    let last,first;
    profile.forEach(([s,r,c],i)=>{
      const row=ring(m,add(p,axis,s),u,w,r,c,n,i/(profile.length-1));
      if(last) join(m,last,row);
      else first=row;
      last=row;
    });
    if(hollow) join(m,last,first);
    else {cap(m,first,true);cap(m,last,false);}
  }
  function bolt(p,axis,r=1.27) {
    spin(brass,p,axis,[[-.42*r,r,bronze],[0,1.12*r,light],[r*.24,.98*r,bronze],[r*.31,.8*r,rust],
      [.67*r,.76*r,peach],[.85*r,.55*r,light]],8);
  }
  function beam(m,p,q,width,depth,color,rim,preferred=X) {
    const ax=sub(q,p).normalize();
    const w=ax.clone().cross(preferred).normalize(),u=w.clone().cross(ax);
    const r=min(width*.2,depth*.23);
    let last;
    for(const [o,s,d,c] of [[p,0,r*.7,rim],[p,r,0,color],[q,-r,0,color],[q,0,r*.7,rim]]) {
      const a=width*.5-d,b=depth*.5-d,k=r*.75;
      const pts=[[-a+k,-b],[a-k,-b],[a,-b+k],[a,b-k],[a-k,b],[-a+k,b],[-a,b-k],[-a,-b+k]];
      const row=pts.map(([h,j],i)=>v(m,add(add(add(o,ax,s),u,h),w,j),i===0||i===5?blend(c,rim,.42):c));
      if(last) join(m,last,row);
      else cap(m,row,true);
      last=row;
    }
    cap(m,last,false);
  }
  // A folded ogee cross-section. Two of the faces are split around a real
  // rectangular drain hole. The edge caps are separate soldered sheets.
  const section=[[18.4,287,dark],[17.7,299,red],[17.7,300,peach],[19.3,300,peach],
    [19.7,298,bronze],[20.4,287,patina],[21.5,283.1,0x455c56],[24,280.6,0x344749],[27,279.65,0x343533],
    [43,279.65,0x302e29],[46,280.6,0x354a48],[48.5,283,0x4c645c],[49.4,286.4,0x6d6249],
    [49.68,289.8,patina],[50.74,292.3,rust],[53,294.63,red],[53.7,295.64,warm],[55.5,295.1,peach],
    [55.12,293,warm],[52.96,291.12,warm],[52.31,289.5,red],[52.04,285.8,dark],
    [51.13,282.57,warm],[49.44,280.21,peach],[46.34,278.18,red],[43,277.42,dark],
    [27,277.42,dark],[23.42,278.24,red],[20.36,280.66,warm],[18.99,283.48,red]];
  const drain=55;
  const cuts=[-100,-97,...seq(35,i=>-94+i*4),46.8,63.2,...seq(8,i=>68+i*4),98,100];
  let prev;
  for(const x of cuts) {
    const row=section.map(([z,y,c],j)=>v(copper,V(x,y,z),c,(x+100)/200,j/section.length));
    if(prev) for(let j=0;j<section.length;j++) {
      if(x===63.2 && (j===8||j===25)) continue;
      const k=(j+1)%section.length;
      quad(copper,prev[j],prev[k],row[k],row[j]);
    }
    prev=row;
  }
  for(const s of [-1,1]) {
    const x=drain+8.2*s;
    const q=[[x,279.65,27],[x,279.65,43],[x,277.42,43],[x,277.42,27]].map(a=>v(lining,V(...a),0x4b4134));
    if(s>0) q.reverse();
    quad(lining,...q);
    const z=35+8*s;
    const strip=[[46.8,279.65,z],[46.8,277.42,z],[63.2,277.42,z],[63.2,279.65,z]].map(a=>v(lining,V(...a),0x354240));
    if(s>0) strip.reverse();
    quad(lining,...strip);
  }
  for(const [z,y,r] of [[54.36,295.54,2.02],[18.7,299.51,1.29],[52.12,287.92,.53]]) {
    spin(copper,V(0,y,z),X,[[-100,r*.8,red],[-99,r,peach],[-92,r,warm],[-65,r,peach],[-42,r,warm],[-17,r,red],
      [11,r,peach],[32,r,warm],[68,r,peach],[97,r,warm],[100,r,peach]],10);
  }
  const endShape=[[18.4,287],[17.8,299.62],[54.86,296.88],[55.32,293],[52.96,291.12],[52.31,289.5],
    [52.04,285.8],[51.13,282.57],[49.44,280.21],[46.34,278.18],[43,277.42],[27,277.42],[23.42,278.24],[20.36,280.66],[18.99,283.48]];
  const endTri=THREE.ShapeUtils.triangulateShape(endShape.map(([z,y])=>new THREE.Vector2(y,z)),[]);
  for(const s of [-1,1]) {
    let last;
    for(const [x,shrink,c] of [[97.92,.99,dark],[98.51,1.03,red],[99.54,1.032,peach],[100,.954,warm]]) {
      const row=endShape.map(([z,y])=>v(copper,V(s*x,288+(y-288)*shrink,36+(z-36)*shrink),c));
      if(last) s>0?join(copper,last,row):join(copper,row,last);
      if(!last||x===100) for(const [a,b,c] of endTri)
        copper.idx.push(...((!last)===(s>0)?[row[c],row[b],row[a]]:[row[a],row[b],row[c]]));
      last=row;
    }
    for(const z of [24,46]) bolt(V(s*99.88,291.5,z),X.clone().multiplyScalar(s),1.48);
  }
  // Bent strip hangers, their top hooks curled over the rolled nose.
  const hook=[[1.18,298.79],[13,298.79],[16.43,296.28],[17.45,285.91],[18.12,282.58],[20.5,278.78],[25.12,276.65],
    [43.7,276.51],[48.1,277.85],[51.16,280.62],[52.81,284.9],[53.48,289.94],[55.3,292],
    [57.07,293.81],[57.47,296.61],[55.64,298.49],[52.82,298.3],[51.12,296.91],[51.19,295.39]];
  for(const x of [-87,-35,17,86]) {
    beam(iron,V(x,268,1.4),V(x,299.86,1.4),7.7,2.8,steel,edge);
    beam(iron,V(x,269.6,2),V(x,276.66,28.04),3.65,2.95,steel,edge);
    bolt(V(x,274.1,2.62),Z);
    bolt(V(x,293,2.62),Z);
    let last;
    hook.forEach(([z,y],j)=>{
      const q=hook[max(0,j-1)],b=hook[min(j+1,hook.length-1)];
      const dir=V(0,b[1]-q[1],b[0]-q[0]).normalize();
      const w=dir.clone().cross(X);
      const section=[[-2.27,-.94],[2.27,-.94],[2.62,-.54],[2.62,.54],[2.21,.94],[-2.21,.94],[-2.62,.54],[-2.62,-.54]];
      const row=section.map(([u,f],i)=>v(iron,add(V(x+u,y,z),w,f),i%4===1?edge:i%4===3?black:steel));
      if(last) join(iron,last,row);
      else cap(iron,row,true);
      last=row;
    });
    cap(iron,last,false);
    bolt(V(x,286.83,54.05),Z,1.55);
  }

  const mouth=V(drain,0,35);
  spin(copper,mouth,Y,[[250.5,9.28,dark],[251.2,9.62,warm],[254.1,9.83,red],[255.23,10.11,dark],
    [258.3,10.59,warm],[262.1,12.31,peach],[267.5,16.43,warm],[270.57,17.32,red],[273.82,17.35,red],
    [276.23,17.71,patina],[278.68,17.84,dark],[278.68,16.3,0x433e31],[272.14,14.85,0x384340],
    [258.6,8.39,0x3b3532],[250.5,7.3,rust]],24,true);
  for(const [y,r] of [[254.44,10.28],[272.04,17.83],[276.72,18.05]]) {
    spin(brass,V(drain,y,35),Y,[[-1.16,r-.83,rust],[-.72,r+.15,bronze],[0,r+.36,light],[.71,r,peach],[1.1,r-.42,rust],[1.1,r-1.25,dark],[-1.16,r-1.25,dark]],24,true);
  }
  for(let j=0;j<10;j++) {
    const axis=V(sin(tau*j/10),0,cos(tau*j/10));
    bolt(add(V(drain,274.44,35),axis,17.35),axis,.91);
  }
  // Tangential offsets bring the outlet back to the wall and return it
  // forward at the foot. The profile continues inside the shoe to the bend.
  const path=[];
  function trace(a,b,c,d,count) {
    const curve=new THREE.CubicBezierCurve3(a,b,c,d);
    for(let j=path.length?1:0;j<=count;j++) path.push([curve.getPoint(j/count),curve.getTangent(j/count)]);
  }
  trace(V(drain,253,35),V(drain,228,35),V(drain,238,13),V(drain,212,13),18);
  for(let j=1;j<=43;j++) path.push([V(drain,212-4*j,13),down]);
  const outlet=V(39.5,11.5,57.5);
  trace(V(drain,40,13),V(drain,19,13),V(46.39,14.4,37.72),outlet,14);
  const frames=path.map(([p,n])=>[p,...axisBasis(n)]);
  let outer,inner,seam;
  frames.forEach(([p,u,w],i)=>{
    const shade=1-.54*Math.exp(-((p.y-186)**2)/32)-.55*Math.exp(-((p.y-64)**2)/32)-.44*Math.exp(-((p.y-132)**2)/23);
    const r=8.37+max(0,i-69)*.29;
    const row=seq(22,j=>{
      const t=tau*j/22;
      const c=blend(red,peach,.5+.285*sin(t*3+.35)+.186*cos(p.y*.155+t));
      return v(copper,add(p,polar(u,w,t),r),c.multiplyScalar(shade),j/22,i/frames.length);
    });
    const inside=ring(lining,p,u,w,r-1,i>73?0x784633:0x302827,22,i/frames.length);
    if(outer) {join(copper,outer,row);join(lining,inside,inner);}
    // Turned standing seam with a polished ridge and a darker solder line.
    const ridge=[[1.639,-.11,dark],[1.658,.19,red],[1.691,.33,peach],[1.739,.32,warm],[1.769,.15,dark],[1.789,-.09,rust]]
      .map(([t,d,c])=>v(copper,add(p,polar(u,w,t),r+d),c));
    if(seam) join(copper,seam,ridge,false);
    seam=ridge;
    outer=row;inner=inside;
  });
  const joint=(pos,n,r=8.92)=>{
    spin(copper,pos,n,[[-3.71,r-.57,dark],[-3.1,r+.27,peach],[-2.15,r+.38,warm],[-1.7,r,red],[1.91,r,warm],
      [2.26,r+.4,dark],[3.17,r+.42,peach],[3.66,r-.16,red],[3.66,r-1.01,dark],[-3.71,r-1.01,dark]],22,true);
  };
  joint(...path[10]);joint(V(drain,132,13),down);joint(...path[70]);
  spin(brass,outlet,path[path.length-1][1],[[-2.06,9.51,rust],[-1.5,10.74,bronze],[-.1,11.03,peach],
    [1.02,10.59,light],[1.26,9.65,bronze],[.77,9.03,dark],[-1.37,8.89,rust]],22,true);
  for(const y of [187,65]) {
    const p=V(drain,y,13);
    beam(iron,V(drain,y-9.42,1.14),V(drain,y+9.42,1.14),10.1,2.28,steel,edge);
    beam(iron,V(drain,y-3,3.21),V(drain,y+3,3.21),22.54,4.05,steel,edge);
    for(const s of [-1,1]) {
      bolt(V(drain,y+s*6.61,2.17),Z,1.41);
      beam(iron,V(drain+s*10.65,y,4),V(drain+s*10.65,y,14.39),2.78,6.07,steel,edge);
      bolt(V(drain+s*10.65,y,14.35),Z,1.33);
    }
    spin(iron,p,Y,[[-3.95,8.24,black],[-3.48,9.65,edge],[-2.98,9.99,steel],
      [2.79,9.99,steel],[3.51,9.72,edge],[3.87,8.3,black],[3.87,8.07,black],[-3.95,8.07,black]],22,true);
    for(const x of [-10.32,10.32]) beam(iron,V(drain+x*.68,y,13),V(drain+x,y,13),6.08,3.3,steel,edge,Y);
    bolt(V(drain,y,22.81),Z,1.9);
  }
  for(const b of [copper,lining,iron,brass]) {
    const g=new THREE.BufferGeometry();
    for(const [key,values,n] of [['position',b.p,3],['color',b.c,3],['uv',b.uv,2]]) g.setAttribute(key,new THREE.Float32BufferAttribute(values,n));
    g.setIndex(b.idx);
    g.computeVertexNormals();
    const mat=new THREE.MeshStandardMaterial({name:b.name,vertexColors:true,roughness:b.roughness,metalness:b.metalness});
    const mesh=new THREE.Mesh(g,mat);
    mesh.name=b.name;
    root.add(mesh);
  }
  return root;
}
