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
  function loft(layer,rows,col,cap=true){
    for(let i=1;i<rows.length;i++){
      const a=rows[i-1],b=rows[i];
      for(let j=0;j<a.length;j++){
        const k=(j+1)%a.length;
        face(layer,[a[j],b[j],b[k],a[k]],typeof col==='function'?col(i-1,j):col);
      }
    }
    if(cap){
      face(layer,rows[0],typeof col==='function'?col(-1,0):col);
      face(layer,[...rows.at(-1)].reverse(),typeof col==='function'?col(rows.length-1,0):col);
    }
  }
  // A plank's local +Y follows the grain. Its local +Z is the broad face.
  function beam(layer,a,b,width,depth,color,cut=.012,ref=Z,taper=1) {
    const axis=b.clone().sub(a),L=axis.length(),y=axis.normalize();
    const x=V().crossVectors(y,Math.abs(ref.dot(y))>.999?X:ref).normalize(),z=V().crossVectors(x,y);
    const P=(u,h,v)=>a.clone().addScaledVector(x,u).addScaledVector(y,h).addScaledVector(z,v);
    let e=Math.min(cut,width*.23,depth*.23,L*.26);
    function row(h,inset){
      const t=1+(taper-1)*h/L,w=width*.5*t-inset,d=depth*.5*t-inset,r=e-inset*.52;
      return [[-w+r,-d],[w-r,-d],[w,-d+r],[w,d-r],[w-r,d],[-w+r,d],[-w,d-r],[-w,-d+r]].map(q=>P(q[0],h,q[1]));
    }
    const rows=[row(0,e*.68),row(e,0),row(L-e,0),row(L,e*.68)];
    loft(layer,rows,(s,j)=>{
      const tone=C(color,range(.98,1.02)*(j%2?1.13:1));
      return s===1?[C(tone,.83),tone,tone,C(tone,.83)]:C(tone,s===2?1.15:s===0?.89:1);
    });
    return {P,L,x,y,z};
  }
  const box=(layer,x,y,z,w,h,d,c,e)=>beam(layer,V(x,y-h/2,z),V(x,y+h/2,z),w,d,c,e);
  // Revolve an ordered section, from lower outside towards upper inside.
  function turn(layer,origin,profile,n,col,up=Y,smooth=true){
    const axis=up.clone().normalize(), u=V().crossVectors(axis,Math.abs(axis.z)<.99?Z:X).normalize(),v=V().crossVectors(u,axis);
    const ray=k=>u.clone().multiplyScalar(Math.cos(TAU*k/n)).addScaledVector(v,Math.sin(TAU*k/n));
    const p=(j,k)=>origin.clone().addScaledVector(ray(k),profile[j][0]).addScaledVector(axis,profile[j][1]);
    for(let i=0;i<profile.length-1;i++){
      if(!profile[i][0]&&!profile[i+1][0])continue;
      const dr=profile[i+1][0]-profile[i][0],dy=profile[i+1][1]-profile[i][1];
      const normal=k=>ray(k).multiplyScalar(dy).addScaledVector(axis,-dr).normalize();
      for(let j=0;j<n;j++){
        let ids=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]];
        if(!profile[i][0])ids.pop();
        if(!profile[i+1][0])ids.splice(1,1);
        face(layer,ids.map(([h,k])=>p(h,k)),typeof col==='function'?col(i,j):col,
          smooth?ids.map(([,k])=>normal(k)):undefined,ids.map(([h,k])=>[k/n,h/(profile.length-1)]));
      }
    }
  }
  function rod(layer,a,b,r,color,n=8,r2=r){
    const d=b.clone().sub(a);
    turn(layer,a,[[0,0],[r,0],[r2,d.length()],[0,d.length()]],n,color,d,false);
  }
  function cord(layer,pts,r,c,steps=16,sides=6){
    const path=new THREE.CatmullRomCurve3(pts), frames=path.computeFrenetFrames(steps,false);
    const rows=Array.from({length:steps+1},(_,i)=>Array.from({length:sides},(_,j)=>path.getPointAt(i/steps)
      .addScaledVector(frames.normals[i],r*Math.cos(TAU*j/sides)).addScaledVector(frames.binormals[i],-r*Math.sin(TAU*j/sides))));
    loft(layer,rows,c);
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
  return {group,rnd,range,pick,C,surface,face,loft,beam,box,turn,rod,cord,finish};
}
// 겨울 곡물 저장통 · raised stave bin. Place on level ground, chute to +Z.
export const view=[.48,.34,1];
export function createProp(){
  const {group,range,pick,C,surface,face,loft,beam,box,turn,rod,cord,finish}=studio(3441);
  group.name='겨울 곡물 저장통';
  const timber=surface('Riven oak staves',.83), iron=surface('Oiled steel hoops and staple iron',.48,.56);
  const paint=surface('Oxide red sliding gate',.83),brass=surface('Tarnished brass fasteners',.46,.5);
  const snow=surface('Powder snow',.94),ice=surface('Blue meltwater ice',.23,.08),feed=surface('Wheat and straw',.81);
  const wood=['#93552f','#ac673b','#985633','#a96337','#844026','#ba7441','#a05c33'];
  const coal='#30353a',steel='#47585a',amber='#b78142',rust='#85432a';
  const polar=(a,r,y)=>V(Math.sin(a)*r,y,Math.cos(a)*r);
  const point=(a,u,y,r)=>polar(a,r,y).add(polar(a+Math.PI/2,u,0));
  const nail=(p,axis,r=.013,shade='#87908a',layer=iron)=>turn(layer,p,[[r,0],[r,.005],[.69*r,.009],[0,.012]],7,shade,axis,false);
  // Cross bearers keep the bin above wet ground.
  for(const s of [-1,1]){
    beam(timber,V(s*.342,.065,-.514),V(s*.342,.065,.514),.13,.166,'#663724',.019,X);
    beam(timber,V(-.554,.169,s*.315),V(.554,.169,s*.315),.101,.136,'#8a4b2d',.014);
    for(const t of [-1,1]){
      box(iron,.343*s,.064,.439*t,.17,.085,.048,coal,.007);
      nail(V(s*.342,.065,t*.515),Z.clone().multiplyScalar(t),.019);
    }
  }
  const radius=y=>.525+y*.085+.038*Math.sin(y*2.19);
  const n=18,half=Math.PI/n,ys=[.206,.223,.429,.766,1.062,1.301,1.322];
  turn(timber,V(),[[0,.203],[.529,.203],...ys.map(y=>[radius(y)-.031,y]),[0,1.322]],36,'#49261a',Y,false);
  for(let j=0;j<n;j++){
    const a=j*TAU/n, col=pick(wood),delta=range(-.003,.004);
    const sections=ys.map((y,i)=>{
      const bevel=i===0||i===ys.length-1?.013:0, r=radius(y)+delta;
      const w=r*Math.sin(half)-.0024-bevel,d=r*Math.cos(half)-bevel;
      const map=([u,v])=>point(a,u,y,v);
      return [[-w+.016,d-.069],[w-.016,d-.069],[w,d-.016],[w-.012,d],[-w+.012,d],[-w,d-.016]].map(map);
    });
    const factors=[.63,.83,1.03,.89,.95,.73,.53];
    loft(timber,sections,(i,k)=>{
      if(i<0||i>5)return C(col,.62);
      const c=C(col,k===3?1:k===2||k===4?1.19:.66);
      return [C(c,factors[i]),C(c,factors[i+1]),C(c,factors[i+1]),C(c,factors[i])];
    });
    function on(u,y){
      let i=1;while(ys[i]<y)i++;
      const t=(y-ys[i-1])/(ys[i]-ys[i-1]);
      const p=sections[i-1][3].clone().lerp(sections[i][3],t);
      return point(a,u,y,p.dot(polar(a,1,0))+.00083);
    }
    // Long open grain, split fibres and knots drawn on the stave's own plane.
    for(let i=1;i<=4;i++){
      for(let k=0;k<5;k++){
        const u=range(-.068,.068),y0=range(ys[i],ys[i]+.063),y1=range(y0+.026,ys[i+1]);
        const w=range(.001,.0057);
        face(timber,[on(u,y0),on(u+w,(y0+y1)*.5),on(u+range(-.007,.007),y1),on(u-w,y0+.27*(y1-y0))],C(col,k%3?.65:1.22));
      }
    }
    if(j%3===2||j===4){
      const u=range(-.04,.04),h=range(.51,.635);
      for(const q of [1,.82,.495]){
        const ring=Array.from({length:9},(_,i)=>{
          const t=TAU*i/9;
          const x=.018*Math.cos(t)+.003*Math.sin(t*2);
          return on(u+q*x,h+q*(Math.sin(t)*.048+Math.cos(t)*.015)).add(polar(a,.0009*(1-q),0));
        });
        face(timber,ring,C(col,q===1?.68:q===.82?.927:.43));
      }
    }
  }
  for(const [y,width] of [[.292,.094],[.731,.057],[1.219,.103]]){
    const lo=y-width/2,hi=y+width/2;
    const edge=(h,k)=>[radius(h)+k,h];
    const p=[edge(lo,-.012),edge(lo,.003),edge(lo+.01,.012),edge(hi-.009,.012),edge(hi,.006),edge(hi,-.012)];
    turn(iron,V(),p,54,i=>['#293234','#67777b',steel,'#738184',coal][i]);
    for(let i=0;i<n;i++){
      const a=i*TAU/n;
      nail(polar(a,radius(y)+.011,y),polar(a,1,0),width<.07?.011:.016,i%6===0?amber:'#8a8d83',i%6===0?brass:iron);
      if(i%6===0){
        const x=a+.11;
        const pts=[[x-.06,lo-.005],[x-.06,hi+.005],[x+.059,hi+.005],[x+.059,lo-.005]];
        const poly=pts.map(([t,h])=>polar(t,radius(h)+.016,h));
        face(iron,poly.reverse(),'#657372');
        nail(polar(x,radius(y)+.014,y),polar(x,1,0),.014,amber,brass);
      }
    }
  }
  // Forged side handles on punched escutcheons.
  for(const s of [-1,1]){
    const U=X.clone().multiplyScalar(s);
    for(const t of [-1,1]){
      box(iron,.64*s,1.022,.115*t,.047,.146,.071,steel,.009);
      nail(V(.664*s,1.059,.115*t),U,.013,amber,brass);
      rod(iron,V(.641*s,1.001,.115*t),V(.708*s,1.001,.115*t),.024,coal);
      nail(V(.709*s,1.001,.115*t),U,.025);
    }
    cord(iron,[V(s*.691,1.001,-.115),V(s*.732,.943,-.114),V(s*.74,.902,-.089),V(s*.74,.901,.085),V(s*.73,.944,.114),V(s*.691,1.001,.115)],.015,'#46595c',15,7);
    rod(timber,V(s*.74,.901,-.078),V(s*.74,.901,.078),.026,'#9d5529',10);
    // The paired iron rats' tails sit just below the rim.
    box(iron,.119*s,1.272,-.642,.083,.166,.06,coal,.01);
    rod(iron,V(.12*s-.061,1.32,-.684),V(.12*s+.061,1.32,-.684),.031,steel,10);
    nail(V(.119*s,1.231,-.676),V(0,0,-1),.018,amber,brass);
  }

  // Sliding measuring gate. Its small open toe exposes the grain in the chute.
  box(timber,0,.729,.61,.419,.749,.108,'#452618',.014);
  for(const s of [-1,1]){
    box(timber,s*.209,.748,.616,.079,.783,.17,'#9e5831',.011);
    box(timber,s*.197,.746,.694,.099,.772,.056,'#bd7240',.01);
    for(const h of [.539,1.078]){
      box(iron,s*.211,h,.663,.105,.061,.125,steel,.005);
      nail(V(s*.211,h,.726),Z,.014,amber,brass);
    }
    box(timber,s*.204,.346,.719,.066,.149,.382,'#9a552c',.012);
    beam(timber,V(s*.188,.215,.513),V(s*.188,.289,.842),.063,.077,'#6d351e',.008,X);
  }
  box(timber,0,1.116,.646,.516,.079,.143,'#8e4926',.011);
  box(timber,0,.301,.714,.44,.046,.369,'#713b21',.007);
  box(timber,0,.337,.895,.482,.123,.048,'#b66f3b',.009);
  box(iron,0,.298,.919,.476,.035,.012,steel,.004);
  for(const s of [-1,1]){
    box(iron,s*.209,.336,.9,.037,.124,.046,steel,.005);
    nail(V(s*.209,.365,.925),Z,.011,amber,brass);
    nail(V(s*.209,.306,.925),Z,.011,amber,brass);
  }
  for(let i=-1;i<=1;i++){
    box(paint,.105*i,.786,.673,.104,.563,.037,i===0?'#9c3826':'#aa3a24',.004);
  }
  box(iron,0,.523,.694,.324,.045,.024,steel,.005);
  for(const s of [-1,1]){
    box(iron,.092*s,.612,.704,.046,.087,.023,coal,.006);
    rod(brass,V(.092*s,.612,.714),V(.092*s,.612,.751),.016,amber);
    nail(V(.092*s,.637,.716),Z,.009);
  }
  rod(brass,V(-.116,.612,.749),V(.116,.612,.749),.018,'#db9c4a',10);
  // Deliberately broad wheat stencil and its abraded paint edge.
  const leaf=(a,b,w,front,shade)=>{
    const d=b.clone().sub(a),ln=V().crossVectors(front,d).normalize().multiplyScalar(w),middle=a.clone().lerp(b,.47);
    const q=middle.clone().add(ln),r=middle.clone().sub(ln),crest=middle.clone().addScaledVector(front,.004);
    const chain=[a,r,b,q];
    for(let i=0;i<4;i++)face(feed,[chain[i],chain[(i+1)%4],crest],C(shade,[.8,.98,1.23,.96][i]));
  };
  box(feed,0,.816,.693,.008,.246,.005,'#eab453',.0017);
  for(const s of [-1,1]){
    for(let j=0;j<4;j++){
      const h=.743+j*.049;
      leaf(V(0,h,.696),V(s*(.082-j*.008),h+.056,.696),.017,Z,'#f5c46b');
    }
    leaf(V(0,.695,.695),V(.111*s,.773,.695),.011,Z,'#e9ad4b');
    leaf(V(s*.043,.919,.694),V(.081*s,.996,.694),.004,Z,'#e9ad4b');
    for(let k=0;k<9;k++){
      const h=range(.688,1.055),u=range(.075,.141)*s;
      leaf(V(u,h,.692),V(u+.003,h+range(.009,.031),.692),.0021,Z,pick(['#86261b','#bf6330','#e39954']));
    }
  }
  leaf(V(0,.938,.695),V(-.004,1.019,.695),.018,Z,'#ffcf77');
  const heap=(x,z)=>.384+.104*Math.exp(-Math.pow((z-.639)/.125,2))-.7*x*x;
  const heapPoint=(i,j)=>{
    const x=-.178+.0445*i,z=.638+.03*j;
    return V(x,heap(x,z),z);
  };
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
    const a=heapPoint(i,j),b=heapPoint(i+1,j),c=heapPoint(i+1,j+1),d=heapPoint(i,j+1);
    face(feed,[a,d,b],'#c17a27');face(feed,[d,c,b],'#be7723');
    for(let k=0;k<2;k++){
      const x=a.x+range(.006,.04),z=a.z+range(.002,.028),p=V(x,heap(x,z)+.005,z);
      const shade=pick(['#f4b33e','#e69e37','#f1b94e','#f5ce73','#c78630']);
      const theta=range(-1.1,1.1);
      turn(feed,p,[[0,-.023],[.009,-.01],[.009,.009],[0,.024]],6,shade,V(Math.cos(theta),range(-.19,.14),Math.sin(theta)),false);
    }
  }

  // Slight cone to shed rain, built out of segmented cedar boards.
  turn(timber,V(),[[0,1.296],[.702,1.296],[.711,1.321],[.666,1.383],[0,1.515]],40,'#52291a');
  for(let i=0;i<22;i++){
    const t=i*TAU/22,c=pick(wood),r=.736+range(-.006,.007);
    const f=(height,tuck)=>[[-1,.11],[1,.11],[1,r-tuck],[-1,r-tuck]].map(([s,R])=>polar(t+s*(Math.PI/22-.0027),R,1.298+.195*(r-R)+height));
    loft(timber,[f(0,.009),f(.009,0),f(.085,0),f(.099,.009)],(j,k)=>C(c,j===1?1.06:j===2?1.33:j===3?.89:.68));
    nail(polar(t,r-.003,1.343),polar(t,1,0),.012);
  }
  turn(iron,V(),[[.723,1.305],[.741,1.305],[.745,1.312],[.745,1.331],[.74,1.336],[.727,1.336]],44,i=>i===2?steel:coal);
  // A continuous rounded snow cornice, including the cold blue undercut.
  const snowMat=['#698aa6','#7fa1b6','#99bcd6','#bedceb','#deedf4','#e1f4ff','#c2d9ec','#e5f4ff','#c3daed'];
  function powder(rows,segments,palette){
    const points=rows.map(f=>Array.from({length:segments},(_,i)=>f(-i*TAU/segments)));
    const normals=points.map((row,k)=>row.map((p,i)=>{
      const tangent=row[(i+1)%segments].clone().sub(row.at(i-1));
      const vertical=points[Math.min(points.length-1,k+1)][i].clone().sub(points[Math.max(0,k-1)][i]);
      return V().crossVectors(vertical,tangent).normalize();
    }));
    for(let k=1;k<points.length;k++)for(let j=0;j<segments;j++){
      const j1=(j+1)%segments,ids=[[k-1,j],[k,j],[k,j1],[k-1,j1]];
      const colors=ids.map(([i,x])=>C(palette[i],(i>2?.61:.78)+.029*Math.cos(8*x*TAU/segments)));
      face(snow,ids.map(([i,x])=>points[i][x]),colors,ids.map(([i,x])=>normals[i][x]));
    }
    face(snow,[...points.at(-1)].reverse(),C(palette.at(-1),.61));
  }
  const degrees=(t,a)=>Math.atan2(Math.sin(t-a),Math.cos(t-a));
  const drift=(t,a,w)=>Math.exp(-Math.pow(degrees(t,a)/w,2));
  const cover=t=>.751+.016*Math.sin(7*t)+.012*Math.cos(12*t)-.2*drift(t,.358,.395)-.127*drift(t,2.28,.32)-.105*drift(t,-1.95,.35);
  const drip=t=>.116*drift(t,-.594,.15)+.046*drift(t,.977,.18)+.103*drift(t,1.26,.13)+.07*drift(t,3,.27)+.054*drift(t,-1.4,.18);
  const lift=t=>1.393+.195*(.736-cover(t))+.015*Math.sin(6*t)+.008*Math.cos(11*t);
  powder([
    t=>polar(t,cover(t)-.06,lift(t)-.027),
    t=>polar(t,cover(t)-.014,lift(t)-drip(t)-.012),
    t=>polar(t,cover(t)+.025,lift(t)-drip(t)+.002),
    t=>polar(t,cover(t)+.034,lift(t)-drip(t)*.46+.049),
    t=>polar(t,cover(t)+.014,lift(t)+.081),
    t=>polar(t,cover(t)-.041,lift(t)+.109),
    t=>polar(t,.421+.047*Math.sin(4*t),1.562+.018*Math.sin(5*t)),
    t=>polar(t,.31+.024*Math.cos(3*t),1.606+.014*Math.sin(6*t)),
    t=>polar(t,.11,1.634+.003*Math.sin(4*t))
  ],88,snowMat);
  const patch=(x,y,z,w,d,h)=>{
    powder([[.62,-.023],[.935,-.008],[1,h*.34],[.77,h*.79],[.37,h]].map(([scale,v])=>a=>{
      const k=scale*(1+.088*Math.cos(5*a)+.068*Math.cos(3*a));
      return V(x+Math.sin(a)*w*k,y+v,z+Math.cos(a)*d*k);
    }),20,['#8eafc0','#b4cddd','#d1e5f0','#e7f2f9','#e3eef9']);
  };
  patch(-.1,1.153,.683,.174,.048,.048);patch(.083,1.154,.684,.052,.036,.023);
  patch(-.197,.421,.783,.044,.114,.041);patch(.197,.417,.835,.039,.081,.023);
  patch(-.143,.395,.906,.055,.021,.018);
  for(const s of [-1,1])patch(.728*s,.926,.012,.021,.063,.012);
  for(const [t,length] of [[-.58,.16],[-.67,.103],[1.23,.134],[1.31,.069],[2.97,.155],[-1.4,.085]]){
    const a=polar(t,cover(t)+.011,lift(t)-drip(t)+.018);
    turn(ice,a,[[0,-length],[.009,-length*.68],[.017,-.024],[.026,-.01],[.021,.031],[0,.04]],6,'#a8d2e1',Y,false);
  }
  for(const s of [-1,1]){
    box(iron,s*.152,1.649,0,.052,.238,.068,steel,.012);
    nail(V(s*.152,1.714,.034),Z,.015,amber,brass);
    rod(iron,V(s*.196,1.758,0),V(s*.119,1.758,0),.031,coal,9);
  }
  rod(timber,V(-.141,1.758,0),V(.141,1.758,0),.037,'#af5f2f',12);
  patch(-.029,1.791,0,.118,.028,.021);
  return finish();
}
