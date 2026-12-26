import * as T from 'three';

export const view = [.72, .46, 1];

export function createProp() {
  const root = new T.Group();
  root.name = 'Shattered reinforced concrete column';
  let seed = 504891;
  const random = () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296;
  const between = (a,b) => a+(b-a)*random();
  const pick = array => array[Math.floor(random()*array.length)];
  const v = (x,y,z) => new T.Vector3(x,y,z);
  const sub = (a,b) => a.clone().sub(b);
  const lerp = (a,b,t) => a.clone().lerp(b,t);
  const tau = Math.PI*2;
  const X = v(1,0,0), Y = v(0,1,0), Z = v(0,0,1);

  // Batch the stone and metal facets by surface. Each triangle uses a local metric UV projection.
  const surfaces = new Map();
  function finish(name, color, roughness=.94, metalness=0) {
    const material = new T.MeshStandardMaterial({color, roughness, metalness});
    material.name = name;
    const entry = {material, positions:[], uvs:[]};
    surfaces.set(name,entry);
    return entry;
  }
  function face(mat,a,b,c) {
    const side = sub(b,a), n = side.clone().cross(sub(c,a));
    if (n.lengthSq()<1e-18) return;
    mat.positions.push(...a.toArray(), ...b.toArray(), ...c.toArray());
    const k = Math.abs(n.x)>Math.abs(n.y) ?
      (Math.abs(n.x)>Math.abs(n.z)?'x':'z') : (Math.abs(n.y)>Math.abs(n.z)?'y':'z');
    for (const p of [a,b,c]) mat.uvs.push(k==='x'?p.z:p.x, k==='y'?p.z:p.y);
  }
  function quad(mat,a,b,c,d) {
    face(mat,a,b,c);
    face(mat,a,c,d);
  }
  const cast = finish('Cast concrete',0x9d9d96);
  const chalk = finish('Powdered arrises',0xd8ceba);
  const wash = finish('Lime bloom',0xb6b4a8);
  const trail = finish('Worn cement',0x868780);
  const grit = finish('Scuffed aggregate',0x797c79);
  const chips = finish('Exposed limestone',0xc4bda9);
  const flint = finish('Broken flint',0x555b5b);
  const recess = finish('Deep spalls',0x34393b);
  const dust = finish('Concrete dust',0xb4a893);
  const silt = finish('Gravel fines',0x918b7e);
  const coating = finish('Graphite coating',0x353e44);
  const scuff = finish('Faded graphite',0x50585a);
  const safety = finish('Amber safety paint',0xe59b2f);
  const amber = finish('Oxidized amber paint',0xbb732a);
  const yellow = finish('Sunbleached yellow',0xf3b955);
  const steel = finish('Ribbed steel',0x4a3831,.74,.54);
  const rust = finish('Weathered iron',0x88472f,.83,.38);
  const patina = finish('Oxide scale',0xbd613b,.81,.29);
  const rib = finish('Rolled ribs',0x93553f,.64,.52);
  const wire = finish('Hoop ties',0x4e4945,.57,.6);
  const shear = finish('Fresh shear',0xb4a395,.42,.75);

  // A clipped-corner square in plan. Distinct break lines run up all four faces.
  const half=.47, bevel=.042, end=half-bevel;
  const along=[-end,-.38,-.293,-.184,-.106,-.042,.056,.162,.29,.368,end];
  const levels=[
    [1.24,1.31,1.16,1.12,1.16,1.03,.97,.76,.85,.706,.754],
    [.744,.865,.80,.975,.91,1.07,1.13,1.09,1.21,1.25,1.17],
    [1.20,1.28,1.17,1.11,1.23,1.20,1.34,1.43,1.57,1.47,1.51],
    [1.49,1.32,1.43,1.27,1.31,1.35,1.22,1.14,1.31,1.28,1.32]
  ];
  const count=along.length, N=4*count;
  const wall=(f,x,y,z=0)=>v(x,y,half+z).applyAxisAngle(Y,f*Math.PI/2);
  const lip=Array.from({length:N},(_,i)=>{
    const f=Math.floor(i/count), j=i%count;
    return wall(f,along[j],levels[f][j]);
  });
  const atHeight=(p,y)=>v(p.x,y,p.z);
  const circumference=end*2+bevel*Math.SQRT2;
  // Intersect the painted band with diagonal intervals, keeping paint on the actual wall.
  function band(a,b,u,lo,hi,shadow) {
    const w=a.distanceTo(b), step=.21;
    const s=(x,y)=>x-.73*y;
    const world=([x,y])=>atHeight(lerp(a,b,(x-u)/w),y);
    function clip(poly,c,sign) {
      const result=[];
      for(let i=0;i<poly.length;i++) {
        const p=poly[i], q=poly[(i+1)%poly.length];
        const m=sign*(s(...p)-c), n=sign*(s(...q)-c);
        if(m>=0) result.push(p);
        if(m*n<0) result.push(p.map((x,k)=>x+(q[k]-x)*m/(m-n)));
      }
      return result;
    }
    for(let j=Math.floor(s(u,hi)/step);j<=Math.floor(s(u+w,lo)/step);j++){
      let points=[[u,lo],[u+w,lo],[u+w,hi],[u,hi]];
      points=clip(clip(points,j*step,1),(j+1)*step,-1).map(world);
      for (let i=2;i<points.length;i++) face(j%2 ? (shadow?amber:safety) : (shadow?scuff:coating),points[0],points[i-1],points[i]);
    }
  }
  for(let i=0;i<N;i++) {
    const a=lip[i], b=lip[(i+1)%N], j=i%count, corner=j===count-1;
    const base=atHeight(a,0), next=atHeight(b,0);
    const slab=(lo,hi,m)=>quad(m,atHeight(a,lo),atHeight(b,lo),atHeight(b,hi),atHeight(a,hi));
    face(grit,v(0,0,0),next,base);
    slab(0,.105,corner?grit:silt);
    slab(.105,.16,corner?scuff:coating);
    band(base,next,circumference*Math.floor(i/count)+along[j]+end,.16,.478,corner);
    slab(.478,.505,corner?scuff:coating);
    quad(corner?wash:cast,atHeight(a,.505),atHeight(b,.505),b,a);
  }

  // The crumbling cover, shattered aggregate and depressed core have separate profiles.
  const skins=[lip];
  for (const [r,lift,noise,depth] of [[.968,-.018,.031,0],[.847,-.035,.139,.05],[.666,-.048,.21,.16],[.445,-.13,.23,.42],[.247,-.127,.19,.69],[.112,-.074,.09,.87]]) {
    skins.push(lip.map((p)=>{
      const k=r*between(.966,1.026);
      return v(p.x*k,p.y*(1-depth)+depth*1.05+between(lift,noise),p.z*k);
    }));
  }
  const exposed=[trail,cast,grit,trail,silt,cast,grit,chips];
  const aggregate=[chips,grit,flint,wash,trail];
  const shards=[];
  for(let i=0;i<N;i++) {
    const j=(i+1)%N;
    for(let k=0;k<skins.length-1;k++) {
      const a=skins[k][i], b=skins[k][j], c=skins[k+1][j], d=skins[k+1][i];
      const tone=()=>k===0?pick([chalk,wash,chips]):k===1?pick([wash,cast,trail,chips,cast]):pick(exposed);
      const pair=random()<.5?[[a,b,c],[a,c,d]]:[[b,c,d],[b,d,a]];
      for (const [p,q,r] of pair) {
        face(tone(),p,q,r);
        if(k>0 && random()<.28) {
          const loc=lerp(lerp(p,q,between(.16,.82)),r,between(.14,.56));
          shards.push([loc,between(.006,.027)*(1-k*.055)]);
        }
      }
    }
    face(pick([grit,trail,flint]),skins.at(-1)[i],skins.at(-1)[j],v(0,.969,0));
  }


  // Flaked paint, form-tie recesses and tapering fracture networks.
  function spall(f,x,y,rx,ry,m,depth=.0018,n=6) {
    const points=[];
    for (let i=0;i<n;i++) {
      const angle=i*tau/n, r=between(.63,1.15);
      points.push(wall(f,x+rx*Math.cos(angle)*r,y+ry*Math.sin(angle)*r,depth));
    }
    for(let i=0;i<n;i++) face(m,wall(f,x,y,depth),points[i],points[(i+1)%n]);
  }
  function crack(f,points,w) {
    for(let i=1;i<points.length;i++) {
      const [x,y]=points[i-1], [u,t]=points[i];
      const c=w*(1-(i-1)/points.length), d=w*(1-i/points.length);
      const h=wall(f,x-c,y,.0026),j=wall(f,u-d,t,.0026);
      quad(chips,wall(f,x-c*1.64,y,.00252),wall(f,u-d*1.64,t,.00252),j,h);
      quad(recess,h,j,wall(f,u+d,t,.0026),wall(f,x+c,y,.0026));
    }
  }
  for(let f=0;f<4;f++) {
    for(let j=0;j<2;j++){
      const x=j?.269:-.269, y=.628;
      spall(f,x,y-.041,.017,.067,trail,.0011);
      spall(f,x,y,.031,.029,wash,.0018,8);
      spall(f,x,y+.003,.023,.024,grit,.0026,9);
      spall(f,x,y+.005,.015,.016,recess,.0033,9);
    }
    for(let j=0;j<92;j++){
      const x=between(-.401,.401), y=between(.055,f===0 && x>.32?.658:.73), s=.002+Math.pow(random(),3)*.019;
      spall(f,x,y,s,s*between(.45,1.63),pick(y>.5?[wash,trail,grit,trail]:[silt,trail,cast,cast,silt]),between(.0009,.002),5);
    }
    for(let j=0;j<15;j++){
      const x=between(-.394,.394), y=pick([.505,.105])+between(-.01,.01);
      spall(f,x,y,between(.005,.031),between(.007,.028),pick([silt,cast,trail]),between(.001,.003));
    }
    for(let j=1;j<count-1;j++){
      const x=along[j], h=levels[f][j];
      for(let k=0;k<7;k++){
        const s=between(.003,.018);
        spall(f,x+between(-.016,.016),between(.58,h-.08),s,s*between(.53,1.69),pick([wash,trail,trail,cast,grit]),between(.001,.0026),5);
      }
    }
  }
  crack(0,[[-.184,1.12],[-.163,1.061],[-.207,1.006],[-.201,.927],[-.293,.84],[-.284,.72],[-.307,.694],[-.311,.595]],.013);
  crack(0,[[-.201,.927],[-.126,.874],[-.107,.825],[.009,.774]],.008);
  crack(0,[[.162,.76],[.109,.702],[.144,.664],[.086,.553],[.095,.525],[.041,.425],[-.045,.371],[-.069,.22]],.012);
  crack(0,[[.086,.553],[.176,.504],[.217,.384],[.311,.357]],.006);
  crack(1,[[-.293,.8],[-.33,.715],[-.288,.684],[-.27,.628],[-.344,.569],[-.307,.475],[-.356,.299]],.011);
  crack(1,[[.162,1.09],[.129,1.018],[.144,.98],[.043,.866],[.039,.726],[-.05,.702],[-.096,.584]],.014);
  crack(1,[[.043,.866],[.125,.799],[.194,.78],[.203,.713]],.0065);
  crack(2,[[-.184,1.11],[-.124,.974],[-.218,.926],[-.162,.846],[-.274,.671],[-.289,.581]],.014);
  crack(2,[[.29,1.551],[.265,1.414],[.305,1.368],[.231,1.27],[.252,1.211],[.182,1.109],[.199,.993]],.009);
  crack(3,[[.162,1.14],[.114,1.088],[.202,1.03],[.23,.915],[.182,.876],[.224,.728]],.016);
  crack(3,[[-.184,1.27],[-.133,1.153],[-.242,1.049],[-.261,1.02],[-.254,.839],[-.194,.694],[-.249,.557],[-.201,.433]],.012);

  // Faceted pebbles are cut flat on the ground and more irregular in the broken core.
  function fragment(center,sx,sy,sz,angle,top,body,base,n=7,embedded=false){
    const rows=[[],[],[]], dx=between(-.28,.28), dz=between(-.27,.24);
    const point=(a,y,s,bend)=>{
      const p=v((Math.cos(a)*s+dx*bend)*sx,sy*y,(-Math.sin(a)*s+dz*bend)*sz);
      return p.applyAxisAngle(Y,angle).add(center);
    };
    for(let i=0;i<n;i++){
      const a=(i+between(-.23,.23))*tau/n, r=between(.79,1.11);
      rows[0].push(point(a,embedded?-.68:0,r*.86,0));
      rows[1].push(point(a,between(.25,.57),r,.22));
      rows[2].push(point(a,between(.77,1.05),r*between(.46,.8),1));
    }
    const cap=point(0,1,.05,.89), bottom=point(0,embedded?-.68:0,0,0);
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      face(base,bottom,rows[0][j],rows[0][i]);
      for(let k=0;k<2;k++) {
        const mat=k?body:base;
        quad(mat,rows[k][i],rows[k][j],rows[k+1][j],rows[k+1][i]);
      }
      face(top,rows[2][i],rows[2][j],cap);
    }
  }
  for(const [p,s] of shards){
    const stone=pick(aggregate);
    fragment(p,s,s*1.11,s*.86,random()*tau,stone,stone,stone,5,true);
  }


  // Round the sharp kinks with short quadratic arcs. Transport a section along each path,
  // then raise oblique ribs with a steel lip and an orange oxide shoulder.
  function bend(points,r) {
    const q=points.map(a=>v(...a));
    const path=[q[0]];
    for(let i=1;i<q.length-1;i++){
      const p=q[i], u=sub(q[i-1],p), t=sub(q[i+1],p);
      const d=Math.min(r,u.length()*.46,t.length()*.46);
      const start=p.clone().add(u.setLength(d)), end=p.clone().add(t.setLength(d));
      for(let k=0;k<=3;k++){
        const f=k/3;
        path.push(lerp(lerp(start,p,f),lerp(p,end,f),f));
      }
    }
    path.push(q.at(-1));
    return path;
  }
  function rod(points,r,mat,radius=.058,isBar=false) {
    const path=bend(points,radius), sections=[0];
    for(let i=1;i<path.length;i++)sections[i]=sections.at(-1)+path[i-1].distanceTo(path[i]);
    const max=sections.at(-1), n=isBar?9:7;
    const origin=d=>{
      let i=1;
      while(i<sections.length-1 && d>sections[i])i++;
      return lerp(path[i-1],path[i],(d-sections[i-1])/(sections[i]-sections[i-1]));
    };
    let axis, prev;
    function ring(d,size,metal,skew=0,tip=false){
      const p=origin(d), t=sub(origin(d+.011),origin(d-.011)).normalize();
      if(!axis)axis=Math.abs(t.x)>.87?Z.clone():X.clone();
      axis=axis.addScaledVector(t,-t.dot(axis)).normalize();
      const perp=t.clone().cross(axis);
      const pts=[];
      for(let j=0;j<n;j++){
        const a=j*tau/n, co=Math.cos(a);
        const offset=co*skew+(tip?between(-.007,.008):0);
        pts.push(p.clone().addScaledVector(axis,co*size).addScaledVector(perp,Math.sin(a)*size).addScaledVector(t,offset));
      }
      for(let j=0;j<n;j++){
        const b=(j+1)%n;
        if(prev) {
          const m=isBar&&random()<.055?pick([steel,rust,patina]):metal;
          quad(m,prev[j],prev[b],pts[b],pts[j]);
        } else face(mat,p,pts[b],pts[j]);
        if(d===max)face(isBar?shear:metal,p,pts[j],pts[b]);
      }
      prev=pts;
    }
    if(isBar){
      ring(0,r,mat);
      for(let d=.037;d<max-.03;d+=.051) {
        ring(d-.009,r,random()<.27?rust:mat,.007);
        ring(d,r*1.218,random()<.37?patina:rib,.007);
        ring(d+.009,r,rib,.007);
      }
      ring(max,r,mat,.01,true);
    } else {
      for(const d of sections)ring(d,r,mat);
    }
  }
  const bars=[
    [[-.315,1.016,.315],[-.315,1.546,.315],[-.481,1.899,.369],[-.571,2.135,.431]],
    [[0,.894,.315],[0,1.355,.315],[.021,1.491,.422],[.189,1.604,.628]],
    [[.315,.663,.315],[.315,1.225,.315],[.417,1.371,.326],[.645,1.506,.389]],
    [[.315,.834,0],[.315,1.593,0],[.382,1.75,-.018],[.695,1.92,.008]],
    [[.315,1.062,-.315],[.315,1.874,-.315],[.355,2.028,-.287],[.336,2.282,-.249]],
    [[0,.958,-.315],[0,1.712,-.315],[-.086,1.914,-.226]],
    [[-.315,1.213,-.315],[-.315,1.89,-.315],[-.383,2.275,-.324],[-.46,2.449,-.306]],
    [[-.315,1.074,0],[-.315,1.624,0],[-.5,1.798,-.011],[-.672,1.831,-.03]]
  ];
  for (let i=0;i<bars.length;i++) rod(bars[i],i%2?.019:.022, i===0||i===5?rust:steel,.076,true);
  // Two complete, racked hoops and one torn open by the missing section.
  rod([[-.241,1.103,.349],[-.349,1.147,.349],[-.349,1.274,-.349],[.349,1.189,-.349],
       [.349,1.055,.012],[.349,.976,.349],[.082,1.025,.352],[-.247,1.107,.349]],.013,rust,.053);
  rod([[.246,1.24,.348],[.349,1.223,.348],[.349,1.346,-.349],[-.349,1.53,-.349],
       [-.349,1.387,.349],[-.024,1.32,.35],[.246,1.24,.348]],.013,wire,.059);
  rod([[-.516,1.663,.312],[-.397,1.705,.23],[-.351,1.728,-.35],[.35,1.815,-.35],
      [.426,1.723,-.175],[.456,1.549,.036]],.013,rust,.056);
  function tie(x,y,z){
    const s=Math.sign(x)||1, t=Math.sign(z)||1;
    const pts=[];
    for(let j=0;j<=18;j++) {
      const a=j/9*tau*1.65, p=.039*Math.cos(a);
      pts.push([x+s*p,y+.024*Math.sin(a)+j*.0008,z+t*p]);
    }
    rod(pts,.005,patina,.01);
  }
  tie(-.315,1.376,.315);
  tie(.315,1.219,.315);
  tie(.315,1.343,-.315);
  tie(-.315,1.71,-.315);
  tie(.315,.974,.315);


  // Broken chunks bedded into a thin, irregular drift of concrete dust.
  const piles=[[],[],[]];
  for(let i=0;i<N;i++){
    const point=lip[i];
    for(let k=0;k<3;k++) {
      const scale=k===0?.939:k===1?between(1.07,1.196):between(1.23,1.49);
      piles[k].push(v(point.x*scale,k===0?between(.075,.141):k===1?between(.024,.062):0,point.z*scale));
    }
  }
  for(let i=0;i<N;i++){
    const j=(i+1)%N;
    for(let k=0;k<2;k++){
      const a=piles[k][i], b=piles[k+1][i], c=piles[k+1][j], d=piles[k][j];
      face(pick([dust,silt,dust]),a,b,c);
      face(pick([dust,dust,silt]),a,c,d);
    }
    face(silt,v(0,.019,0),piles[2][j],piles[2][i]);
  }
  const rubble=[
    [.645,.288,.205,.238,.175,-.37], [.718,.575,.105,.107,.097,-.91],
    [.574,-.488,.155,.184,.164,.39], [.214,-.601,.143,.137,.124,.292],
    [-.454,-.604,.232,.282,.16,.41], [-.699,-.336,.171,.133,.215,.601],
    [-.565,.143,.141,.161,.214,.81], [-.533,.523,.249,.308,.193,1.024],
    [-.286,.668,.127,.119,.075,.767], [.041,.609,.126,.104,.158,1.873],
    [.389,.573,.171,.149,.149,.231], [.786,.035,.087,.086,.092,-.272],
    [-.74,.702,.109,.094,.098,.119], [.434,.848,.11,.09,.058,-.648]
  ];
  for(const [x,z,w,h,d,a] of rubble) {
    fragment(v(x,0,z),w,h,d,a,pick([chips,wash,cast,trail]),pick([cast,trail,grit,silt]),pick([flint,grit,trail]),pick([5,6,7]));
  }
  for(let i=0;i<157;i++){
    const f=i%4, s=.011+.065*random()**2;
    const p=wall(f,between(-.706,.706),0,.02+random()**1.64*.426);
    const m=pick([silt,trail,cast,wash,grit,flint,dust]);
    fragment(p,s,s*between(.51,1.39),s*between(.53,1.44),random()*tau,pick([m,m,chips,dust]),m,m,5);
  }

  for (const [name,{material,positions,uvs}] of surfaces) {
    if (!positions.length) continue;
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geometry.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));
    geometry.computeVertexNormals();
    const mesh=new T.Mesh(geometry,material);
    mesh.name=name;
    root.add(mesh);
  }
  return root;
}
