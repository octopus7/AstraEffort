import * as THREE from 'three';

const V = (x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const X=V(1), Y=V(0,1), Z=V(0,0,1), TAU=Math.PI*2;
function studio(seed){
  const group = new THREE.Group(), layers = [];
  const rnd = ()=> (seed = Math.imul(1664525,seed)+1013904223 >>> 0) / 4294967296;
  const range = (a,b)=>a+(b-a)*rnd(), pick = palette=>palette[Math.floor(rnd()*palette.length)];
  const C = (c,k=1)=>new THREE.Color(c).multiplyScalar(k);
  function surface(name, roughness=.8, metalness=0) {
    const layer = {positions:[], normals:[], colors:[], uv:[], material:new THREE.MeshStandardMaterial({name,roughness,metalness,vertexColors:true})};
    layers.push(layer);
    return layer;
  }
  function face(layer,vertices,colors,normals,uv){
    const n=V().subVectors(vertices[1],vertices[0]).cross(V().subVectors(vertices[2],vertices[0])).normalize();
    if(!n.lengthSq())return;
    const u=V().subVectors(vertices[1],vertices[0]).normalize(), v=V().crossVectors(n,u);
    const t=typeof colors==='object' && Array.isArray(colors)? colors : vertices.map(()=>colors);
    for(let i=1;i<vertices.length-1;i++){
      for(const j of [0,i,i+1]){
        const p=vertices[j], normal=normals?normals[j]:n, c=t[j].isColor?t[j]:C(t[j]);
        layer.positions.push(p.x,p.y,p.z);
        layer.normals.push(normal.x,normal.y,normal.z);
        layer.colors.push(c.r,c.g,c.b);
        layer.uv.push(...(uv?uv[j]:[u.dot(p),v.dot(p)]));
      }
    }
  }
  function finish(){
    for(const {material,positions,normals,colors,uv} of layers){
      if(!positions.length)continue;
      const geom=new THREE.BufferGeometry();
      for(const [name,arr,size] of [['position',positions,3],['normal',normals,3],['color',colors,3],['uv',uv,2]]) geom.setAttribute(name,new THREE.Float32BufferAttribute(arr,size));
      const m=new THREE.Mesh(geom,material);m.name=material.name; group.add(m);
    }
    return group;
  }
  return {group,rnd,range,pick,C,surface,face,finish};
}
// 신전 타일 바닥 · 4 m x 4 m module, walking plane at y=0, bedding to y=-0.17.
// Butt the modules on a 4 m XZ grid. All four sides share the same joint offsets.
export const view=[.39,1.52,1];
export function createProp(){
  const {group,range,pick,C,surface,face,finish}=studio(216);
  group.name='신전 타일 바닥';
  const grout=surface('Aged lime bedding',.96),marble=surface('Honed honey limestone',.79);
  const serpent=surface('Green serpentine mosaic',.55),gilt=surface('Burnished brass fillets',.42,.46);
  const stain=surface('Weathered mineral deposits',.95);
  const mortar='#524f48',dark='#334846', ivory=['#baa78c','#b4a58b','#b3a190','#cbb698','#b4a194','#b7a597'];
  const sage=['#346360','#3d6866','#466c67','#315752','#3b635d'],brass='#cb9144',gold='#dfb463';
  const add=([a,b],[x,z])=>[a+x,b+z],sub=([a,b],[x,z])=>[a-x,b-z];
  const mul=([x,z],s)=>[x*s,z*s],P=([x,z],h)=>V(x,h,z);
  const mix=(a,b,t)=>add(mul(a,1-t),mul(b,t)), polar=(a,r)=>[Math.cos(a)*r,Math.sin(a)*r];
  const unit=([x,z])=>mul([x,z],1/Math.hypot(x,z));
  const norm=([x,z])=>[-z,x];
  const rect=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]];
  const radial=(n,r,a=0)=>Array.from({length:n},(_,i)=>polar(a+TAU*i/n,r));
  const spin=(p,a)=>p.map(([x,z])=>add(polar(a,x),polar(a+TAU*.25,z)));
  const T=(poly,h,color,layer=marble)=>face(layer,poly.map(q=>P(q,h)).reverse(),Array.isArray(color)?[...color].reverse():color);
  function inset(points,k){
    return points.map((p,i)=>{
      const a=norm(unit(sub(p,points.at(i-1)))),b=norm(unit(sub(points[(i+1)%points.length],p)));
      return add(p,mul(add(a,b),k/(1+a[0]*b[0]+a[1]*b[1])));
    });
  }
  function border(layer,Q,R,y,t,c1,c2=c1){
    for(let i=0;i<Q.length;i++){
      const j=(i+1)%Q.length;
      face(layer,[P(Q[i],y),P(R[i],t),P(R[j],t),P(Q[j],y)],[c1,c2,c2,c1]);
    }
  }
  function strip(q,r,y,color,mat=marble){
    const d=unit(sub(r,q)),edge=norm(d);
    const lift=(t,w)=>add(mix(q,r,t),mul(edge,w));
    T([lift(0,0),lift(.28,-.006),lift(.83,-.004),lift(1,0),lift(.57,.008)],y,color,mat);
  }
  function chip(q,r,h,c){
    const a=mix(q,r,range(.18,.81)),d=unit(sub(r,q)),n=norm(d),scale=range(.58,1.35);
    const at=(x,z)=>add(a,add(mul(d,x*scale),mul(n,z*scale)));
    const l=at(-.039,-.015),p=at(.012,range(.007,.024)),b=at(.036,-.015);
    const mid=at(-.011,.016),e=at(.023,.003);
    T([l,b,e,p,mid],h+.00045,[C(c,.56),C(c,.66),C(c,.6),C(c,.78),C(c,.64)]);
    T([l,mid,p,at(-.017,.023)],h+.0005,C(c,1.13));
  }
  function seam(p,h,c,width=.005){
    const a=p.map((q,i)=>{
      const d=unit(sub(p[Math.min(p.length-1,i+1)],p[Math.max(0,i-1)]));
      return add(q,mul(norm(d),width*(1-i/(p.length-1))*(i%2?.82:1)));
    });
    const b=p.map((q,i)=>add(q,mul(sub(q,a[i]),.75)));
    const g=a.map((q,i)=>add(q,mul(sub(q,p[i]),1.3)));
    for(let i=1;i<p.length;i++){
      const j=i-1;
      T(i===p.length-1?[b[j],b[i],a[j]]:[b[j],b[i],a[i],a[j]],h,C(c,.22),stain);
      T(i===p.length-1?[a[j],a[i],g[j]]:[a[j],a[i],g[i],g[j]],h+.00015,C(c,1.17),stain);
    }
  }
  function crack(q,r,h,c,len=.4){
    const a=mix(q,r,range(.31,.67)),d=unit(sub(r,q)),n=norm(d);
    const at=(x,z)=>add(a,add(mul(d,x*len),mul(n,z*len)));
    const s=range(0,1)<.5?1:-1;
    const p=[at(0,-.049),at(range(-.08,.07),.12),at(.027,.23),at(s*.165,.38),at(s*range(.102,.16),.44),at(s*.167,.59),at(s*range(.22,.37),.76),at(s*.295,.93)];
    seam(p,h+.00075,c,.0116);
    seam([p[3],at(s*.29,.35),at(s*.36,.4),at(s*.52,range(.31,.536))],h+.0007,c,.0057);
  }
  function tide(q,r,center,h,c,deep){
    const base=range(0,.5),w=range(.246,.468);
    const edge=t=>mix(q,r,base+t*w);
    let last=edge(0);
    const start=last;
    for(let i=1;i<=8;i++){
      const d=i/8,a=edge(d);
      const amt=Math.sin(Math.PI*d)*range(.065,.26)*(deep?1.35:.79);
      const b=mix(a,center,amt);
      if(i===1)T([start,a,b],h+.00026,[C(c,.86),C(c,.7),C(c,.87)],stain);
      else if(i===8)T([edge(d-.125),a,last],h+.00026,[C(c,.72),C(c,.86),C(c,.88)],stain);
      else T([edge(d-.125),a,b,last],h+.00026,[C(c,.66),C(c,.66),C(c,.895),C(c,.895)],stain);
      if(deep&&i>1&&i<7){
        const stone=(t,k)=>mix(edge(t),center,k);
        const col=pick(['#797541','#727445','#8c8452','#7d7342']);
        T([stone(d-.133,0),stone(d+.01,0),stone(d,amt*.46),stone(d-.058,amt*.58),stone(d-.12,amt*.34)],h+.00039,col,stain);
        if(range(0,1)>.45)T(radial(6,range(.004,.011)).map(p=>add(p,stone(d+.054,amt*.61))),h+.00047,col,stain);
      }
      last=b;
    }
  }
  // Individual joint returns, fresh chips, hairline fractures and rolled edges.
  function slab(poly,col,mat=marble,e=.017,h=-.0022,weather=true){
    const Q=inset(poly,.007),R=inset(poly,.007+e),S=inset(poly,.007+e*1.8);
    border(mat,Q,Q,-.138,h-e*1.24,C(col,.32),C(col,.495));
    border(mat,Q,R,h-e*1.24,h-.003,C(col,.55),C(col,1.13));
    border(mat,R,S,h-.003,h,C(col,1.05),C(col,.77));
    const center=mul(S.reduce(add,[0,0]),1/S.length);
    const vals=S.map(()=>range(.71,.966));
    for(let i=0;i<S.length;i++){
      const j=(i+1)%S.length,a=S[i],b=S[j];
      T([a,b,center],h,[C(col,vals[i]),C(col,vals[j]),C(col,1.13)],mat);
      if(!weather||Math.hypot(...sub(b,a))<.25)continue;
      if(range(0,1)<.29)chip(a,b,h,col);
      if(range(0,1)<.53)tide(a,b,center,h,col,range(0,1)<.28);
      if(range(0,1)<.64){
        const t=range(.04,.41),u=mix(mix(a,b,t),center,.084),v=mix(mix(a,b,t+range(.23,.43)),center,.16);
        strip(u,v,h+.0003,C(col,range(.735,.91)),mat);
      }
    }
    return S;
  }
  const floor=rect(-2,-2,2,2);
  border(grout,floor,floor,-.17,-.047,'#423e38',mortar);
  face(grout,floor.map(q=>P(q,-.17)),mortar);
  T(floor,-.047,mortar,grout);
  for(let k=0;k<4;k++){
    const rot=p=>spin(p,k*TAU/4);
    // Broad worn curb with corner keystones.
    const curb=['#a49683','#b2a18c','#b6a488','#af9d82'];
    let a=slab(rot(rect(1.5,1.5,2,2)),pick(curb));
    if(k===3)crack(a[1],a[2],-.0022,'#b4a58b',.265);
    for(let i=0;i<4;i++){
      const x=-1.5+.75*i,e=x+.75;
      const col=pick(curb),ed=slab(rot(rect(x,1.699,e,2)),col,marble,.014);
      if(i===1&&k===1 || i===2&&k===3)crack(ed[0],ed[1],-.0022,col,.23);
      const q=rot(rect(x,1.5,e,1.699));
      slab(q,pick(sage),serpent,.009,-.0025,false);
      // Broken brass and serpentine running border.
      const band=(lo,hi,z,w,t)=>T(rot(rect(lo,z-w,hi,z+w)),-.0008,t,gilt);
      band(x+.023,e-.023,1.543,.009,brass);
      band(x+.023,e-.023,1.656,.009,gold);
      const m=x+.375;
      T(rot(radial(4,.044).map(p=>add([m,1.599],p))),-.0006,gold,gilt);
      band(x+.034,m-.079,1.599,.005,'#a88b5d');
      band(m+.079,e-.034,1.599,.005,'#b99960');
    // Three large pale flags surround each quadrant of the central panel.
      if(i===3)continue;
      const b=i===0?[[0,.75],[.61,.75],[.75,.89],[.75,1.5],[0,1.5]]:
              i===1?[[.75,.89],[.89,.75],[1.5,.75],[1.5,1.5],[.75,1.5]]:
                    [[.75,0],[1.5,0],[1.5,.75],[.89,.75],[.75,.61]];
      const c=pick(ivory),stone=slab(rot(b),c);
      if(i===0&&k===1||i===2&&k===2||i===1&&k===3) crack(stone[3],stone[4],-.0022,c,.495);
      if(i===1&&k===0||i===0&&k===3)crack(stone[2],stone[3],-.0022,c,.363);
    }
    for(const [ctr,size] of [[[.75,.75],.14],[[1.75,1.75],.182]]){
      const diamond=r=>rot(radial(4,r).map(p=>add(ctr,p)));
      if(size<.15)slab(diamond(size),pick(sage),serpent,.007,-.0025,false);
      else T(diamond(size),-.0016,'#385b57',serpent);
      T(diamond(size*.746),-.0012,gold,gilt);
      T(diamond(size*.628),-.0008,pick(sage),serpent);
      T(diamond(size*.346),-.0003,'#e1c294',marble);
    }
  }

  // Opus sectile. Rings are sectioned at their real butt joints. Each leaf
  // consists of two differently cut stone faces, optically flush with the tile.
  const panel=[[-.61,-.75],[.61,-.75],[.75,-.61],[.75,.61],[.61,.75],[-.61,.75],[-.75,.61],[-.75,-.61]];
  slab(panel,'#b5a07b',marble,.019,-.005,false);
  const ring=(r0,r1,n,col,y,mat=serpent,gap=0)=>{
    for(let i=0;i<n;i++){
      const a=TAU*i/n+gap,b=TAU*(i+1)/n-gap;
      const hue=typeof col==='function'?col(i):col;
      T([polar(a,r0),polar(a,r1),polar(b,r1),polar(b,r0)],y,[C(hue,.87),C(hue,1.07),C(hue,1.07),C(hue,.86)],mat);
    }
  };
  T(radial(64,.696),-.0047,dark,serpent);
  ring(.654,.684,64,brass,-.004,gilt);
  ring(.567,.647,32,()=>pick(sage),-.004,serpent,.006);
  ring(.528,.555,64,gold,-.004,gilt);
  ring(.101,.519,16,i=>i%2?'#325252':'#345757',-.004,serpent,.0035);
  for(let j=0;j<8;j++){
    const a=TAU*j/8;
    const F=(d,r)=>polar(a+d,r);
    const petals=j%2?['#d5a357','#fae0a9','#d8b785']:['#c58a42','#f2cc8b','#c59760'];
    const out=[F(0,.084),F(-.341,.31),F(-.126,.44),F(0,.515),F(.126,.44),F(.341,.31)];
    T(out,-.003,petals[0],gilt);
    const inner=inset(out,.012);
    T(inner.slice(0,4),-.0022,petals[1]);
    T([inner[0],...inner.slice(3)],-.0022,petals[2]);
    T([F(.393,.256),F(.299,.41),F(.393,.507),F(.487,.41)],-.003,'#73968a',serpent);
    T([F(0,.568),F(-.044,.609),F(0,.646),F(.044,.609)],-.0024,gold,gilt);
    T([F(-.014,.144),F(0,.422),F(.014,.144)].reverse(),-.0018,'#b88847',gilt);
  }
  T(radial(16,.141),-.0016,gold,gilt);
  T(radial(16,.117),-.0009,'#744523',gilt);
  T(radial(8,.101),-.0005,'#46746c',serpent);
  for(let i=0;i<8;i++){
    T([[0,0],polar(TAU*i/8,.093),polar(TAU*(i+1)/8,.093)],0,[C('#70968c'),C('#37645d'),C('#37645d')],serpent);
  }
  for(const k of [0,2,3]){
    const rot=p=>spin(p,k*TAU/4);
    seam(rot([[.587,.353],[.56,.327],[.484,.354],[.403,.334],[.366,.359],[.332,.34],[.278,.377],[.245,.372]]),-.00045,'#938473',.007);
  }
  return finish();
}
