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

export const view=[.33,.18,1];

// 1.32 m entrance broom. The lowest cut reed fixes placement at y = 0.
export function createProp(){
  const {rand,finish,shell,tube,build}=atelier(113);
  const reed=finish('Broomcorn • honey stems',.89);
  const oak=finish('Oiled cherry handle',.54);
  const thread=finish('Waxed teal and unbleached linen',.86);
  const hide=finish('Cognac leather hanging loop',.64);
  const bronze=finish('Patinated brass ferrules',.37,.68);
  const axis=y=>.007*Math.sin((y-.36)*6.8);
  const turn=(b,profile,color,n=24)=>shell(b,profile.length-1,n,(i,j,a)=>{
    const [y,r,k=1]=profile[i];
    return [V(axis(y)+r*Math.cos(a),y,r*Math.sin(a)),rgb(color,k*(.98+.035*Math.sin(a*6+.4)))];
  });
  turn(oak,[[.354,.018,.53],[.401,.020,.76],[.424,.021,.88],[.438,.02,.98],[.452,.0172,1.09],
    [.515,.0156,.95],[.65,.0152,.9],[.78,.0159,1.07],[.93,.0165,1.12],[1.018,.0169,.91],
    [1.074,.018,.84],[1.16,.018,.78],[1.174,.0217,.97],[1.191,.0226,1.15],[1.212,.0206,1.04],
    [1.22,.017,.99],[1.223,.011,1.28]],0xae6335);
  for(let i=0;i<19;i++){
    const a=i*2.4, h=.46+rand()*.39;
    const pts=[],rad=[];
    for(let j=0;j<8;j++){
      const s=j/7, y=h+.165*s, t=a+.07*Math.sin(5*s+i);
      const r=.01536+.0014*Math.max(0,(y-.67)/.35)+.0008*Math.max(0,(.53-y)/.07);
      pts.push(V(axis(y)+r*Math.cos(t),y,r*Math.sin(t)));
      rad.push(.00011+.0006*Math.sin(s*Math.PI));
    }
    tube(oak,i%3?0xc97c41:0x844323,pts,rad,4);
  }

  // Soft rectangular sheaf. The outside bundles sweep away from the neck.
  const shape=[
    [0,.181,.032,.006,.004],[.047,.168,.038,.003,.002],
    [.126,.137,.044,-.002,0],[.192,.106,.045,-.004,0],
    [.226,.087,.044,-.002,0],[.287,.057,.039,0,0],
    [.319,.046,.035,0,0],[.345,.044,.033,0,0],
    [.365,.048,.036,0,0],[.389,.040,.032,0,0],[.411,.023,.022,0,0]
  ];
  function extent(y){
    let i=1;
    while(i<shape.length-1 && shape[i][0]<y)i++;
    const x=shape[i-1],z=shape[i],t=(y-x[0])/(z[0]-x[0]);
    return x.map((a,k)=>a+(z[k]-a)*t);
  }
  const signed=(x,p=.76)=>Math.sign(x)*Math.abs(x)**p;
  function surface(y,a,extra=0){
    const [,w,d,c,f]=extent(y);
    return V(c+(w+extra)*signed(Math.cos(a),.91),y,f+(d+extra)*signed(Math.sin(a)));
  }
  const straw=[0xd89942,0xe7ae51,0xf0bd5c,0xf5c36a,0xd4913d,0xe7aa47];
  const capHeights=Array.from({length:48},(_,i)=>.013+rand()*.006+.01*Math.cos(TAU*i/48)**2);
  shell(reed,shape.length-1,48,(i,j,a)=>{
    const y=i?shape[i][0]:capHeights[j];
    return [surface(y,a),rgb(0xb56b2c,[1.2,1,.95,.71,.85,.71,.64,.58,.8,.85,.76][i]*(.94+.11*Math.sin(5*j)))];
  });
  for(let j=0;j<46;j++){
    const base=j*TAU/46, a=base+.018*(rand()-.5);
    const bend=(rand()-.5)*.083;
    const foot=j===12?0:rand()*.009+.012*Math.cos(a)**2;
    const tip=.395+.013*rand();
    const col=straw[Math.floor(rand()*straw.length)];
    const knots=[foot,foot+.006,.037,.114,.192,.226,.287,.318,.347,.365,.38,tip];
    const light=[1.17,1.16,1.02,.91,.80,.92,.84,.57,.65,1.08,1,.85];
    const outer=[];
    shell(reed,knots.length-1,8,(i,k,theta)=>{
      const y=knots[i], spin=a+bend*Math.max(0,1-y/.3)**2+.011*Math.sin(y*28+base*3);
      const r=[.0068,.009,.011,.011,.0097,.009,.0076,.0064,.006,.0068,.007,.0036][i];
      const spread=i===0?.053:i===knots.length-1?.059:.088;
      const p=surface(y,spin-spread*Math.cos(theta),r*Math.sin(theta)-.001);
      if(k===0)outer.push(surface(y,spin,r-.001));
      return [p,rgb(col,light[i]*(.90+.105*Math.sin(theta)))];
    });
    // Narrow raised split fibres break up the cut edge and show the lay.
    for(let k=0;k<2;k++){
      const u=(k?1:-1)*.037;
      const path=outer.slice(0,8).map((p,i)=>{
        const y=Math.max(.001,p.y+(i===0?rand()*.01-.004:0));
        const spin=a+bend*Math.max(0,1-y/.3)**2+.011*Math.sin(y*28+base*3)+u;
        return surface(y,spin,[.0047,.006,.0088,.009,.0076,.007,.005,.004][i]);
      });
      tube(reed,k?0xf6c877:0xca8738,path,[.00052,.00145,.0016,.0017,.00165,.0013,.001,.0002],3);
    }
  }
  // Sewn through the fan, lower and upper bindings follow the changing taper.
  function sash(y,h,col,offset=.013){
    shell(thread,5,56,(i,j,a)=>{
      const dy=[-.5,-.46,-.35,.35,.46,.5][i]*h;
      const drift=Math.sin(a*2+.4)*.0017;
      const p=surface(y+dy+drift,a,offset+[ -.005,-.002,0,0,-.002,-.005 ][i]);
      return [p,rgb(col,[.62,.89,1,1.08,1.13,.88][i])];
    });
  }
  sash(.193,.029,0x166266);
  sash(.181,.006,0xeba24a,.0145);
  sash(.205,.005,0xe9a64b,.0145);
  sash(.317,.036,0x20666a,.011);
  sash(.341,.013,0xb74423,.011);
  sash(.296,.007,0xe8a652,.0118);
  for(const [y,h,n,r] of [[.193,.009,36,.014],[.317,.014,22,.012]]){
    for(let i=0;i<n;i++){
      const pts=[];
      for(let j=0;j<=4;j++){
        const a=(i+.65*j/4)*TAU/n;
        pts.push(surface(y+(j/2-1)*h*(i%2?1:-1)+.0017*Math.sin(a*2+.4),a,r+.001*Math.sin(j*Math.PI/4)));
      }
      tube(thread,0xf3cc83,pts,.0018,5);
    }
  }
  turn(bronze,[[.395,.031,.7],[.397,.035,1],[.401,.035,.98],[.412,.028,.92],[.418,.026,1.24],[.42,.022,.9]],0xd58a38);
  turn(thread,[[.419,.022,.72],[.423,.024,1.03],[.434,.024,1.05],[.437,.021,.85]],0x266367);
  turn(bronze,[[.437,.02],[.439,.023,1.3],[.443,.023,1],[.445,.019,.9]],0xe0a453);

  // Wound grip and leather loop, riveted on both faces.
  turn(thread,[[1.027,.017,.67],[1.032,.0194,.88],[1.158,.02,1.1],[1.166,.018,.79]],0x225656);
  for(let i=0;i<14;i++){
    const y=1.031+i*.0094;
    turn(thread,[[y,.0191,.84],[y+.002,.0204,1.06],[y+.007,.0206,1],[y+.009,.0194,.8]],i===1||i===12?0xca572a:0x2b7977,16);
  }
  for(const y of [1.023,1.161])
    turn(bronze,[[y,.018,.83],[y+.001,.021,1],[y+.006,.021,1.14],[y+.008,.018,.85]],0xe2a552);
  const loop=new THREE.CatmullRomCurve3([V(-.006,1.186,.022),V(-.022,1.238,.019),V(-.035,1.288,.013),V(-.018,1.313,.004),
    V(.012,1.305,-.01),V(.025,1.271,-.018),V(.008,1.222,-.022),V(-.006,1.186,-.022)]);
  tube(hide,0xa04323,loop.getPoints(32),.0053,9);
  for(const sign of [-1,1]){
    tube(bronze,0xeeb869,[.019,.024,.029,.03].map(z=>V(-.005,1.193,z*sign)),[.008,.0088,.007,.0045],14);
  }
  return build();
}

