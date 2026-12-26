import * as THREE from 'three';

export const view=[.72,1.29,1];

export function createProp(){
  const root=new THREE.Group();
  root.name='Cart horse tracks in rain softened mud';
  const {sin,cos,PI,abs,sqrt,hypot,pow,min,max}=Math, tau=PI*2;
  let state=6327;
  const rand=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);
  const C=h=>new THREE.Color(h), V=(...p)=>new THREE.Vector3(...p);
  const clamp=x=>min(1,max(x,0));
  function ease(lo,hi,x){
    const f=clamp((x-lo)/(hi-lo));return f*f*(3-2*f);
  }
  function noise(x,z){
    return sin(72*x+11*z)*cos(81*z-23*x)*.49+sin(126*z+152*x)*.22+
      cos(189*z-142*x)*.16+sin(448*x+221*z)*.13;
  }
  const batches=[];
  function batch(name,roughness){
    const p=[],colors=[],uv=[],faces=[];
    batches.push(()=>{
      if(!faces.length)return;
      const geo=new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
      geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
      geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
      geo.setIndex(faces);
      geo.computeVertexNormals();
      const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness,side:THREE.DoubleSide});
      mat.name=name;
      const o=new THREE.Mesh(geo,mat);o.name=name;root.add(o);
    });
    return {
      point(q,c,u=.5+q.x/.6,v=.5+q.z/.92){
        p.push(...q.toArray());colors.push(...c.toArray());uv.push(u,v);return p.length/3-1;
      },
      face(...t){faces.push(...t)}
    };
  }
  const clay=batch('Rolled umber street mud',.51);
  const water=batch('Rain collected in hoof depressions',.115);
  const grit=batch('Displaced clods and grit',.89);
  const straw=batch('Trampled golden straw',.92);
  const tracks=[
    {x:-.054,z:-.231,a:-.23,s:.984,p:.0088},
    {x:.062,z:.002,a:.18,s:1.05,p:.013},
    {x:-.056,z:.223,a:-.12,s:.96,p:.0067}
  ];
  function place(track,x,z){
    const c=cos(track.a)*track.s,s=sin(track.a)*track.s;
    return [track.x+x*c-z*s,track.z+x*s+z*c];
  }
  function extent(x,z){
    const a=Math.atan2(z/.421,x/.243);
    const r=pow(pow(abs(x)/.241,2.67)+pow(abs(z)/.416,2.67),1/2.67);
    return r/(1+.062*sin(a*5)+.048*sin(a*9+.3)+.027*cos(17*a)+.018*sin(a*37));
  }
  // Local shoe coordinates run from a round toe to two slightly converging heels.
  // The shoe, frog and nail heads displace the actual continuous ground surface.
  function sample(x,z){
    const grain=noise(x,z),coarse=noise(x*.5+.057,z*.48);
    const e=extent(x,z),fall=1-ease(.72,1,e);
    let y=.029+.0049*grain+.0048*coarse+.0022*sin(17*x+29*z);
    let paint=C(0x4c3227).lerp(C(0x94613c),clamp(.37+.57*grain+.46*coarse));
    let pool=false;
    for(const track of tracks){
      const u=(x-track.x)/track.s,v=(z-track.z)/track.s;
      if(abs(u)>.154||abs(v)>.155)continue;
      const px=abs(u*cos(track.a)+v*sin(track.a)),pz=-u*sin(track.a)+v*cos(track.a);
      const f=clamp((pz+.016)/.085);
      const width=.064-.011*f*f;
      const radial=pz<-.016?hypot(px,pz+.016)-.064:px-width;
      const d=hypot(radial,max(0,pz-.069))+.0017*grain+.00043*sin(655*px+402*pz);
      const back=1-ease(.057,.082,pz);
      const belly=back*(1-ease(-.012,.018,radial));
      const press=1-ease(.009,.016,d);
      const edge=(1-ease(.019,.041+.008*grain,d))*ease(.0105,.0205,d);
      const frog=max(0,.54*(pz+.012));
      const channel=(1-ease(.001,.006,abs(px-frog)))*ease(-.019,.012,pz)*(1-ease(.05,.074,pz));
      y-=belly*(.009+.003*coarse)+channel*.0055;
      y+=edge*(.009+.0065*grain+.004*coarse)*(radial>0?1:.42);
      const floor=.0083+.0018*grain+.0026*sin(pz*39+track.a*16)+.001*cos(px*240);
      y=y*(1-press)+floor*press;
      paint.lerp(C(0x5c382a),.57*belly);
      paint.lerp(C(0x39251c),channel*.71);
      paint.lerp(C(0xaa7847),edge*clamp(.5+.46*grain));
      paint.lerp(C(0x291a14),press*.92);
      // Raised nail dimples survive along both arms of each stamp.
      for(const [nx,nz] of [[.031,-.072],[.054,-.05],[.064,-.017],[.063,.015]]){
        const mark=1-ease(.0034,.0068,hypot(px-nx,pz-nz));
        y+=mark*.0058;
        paint.lerp(C(0x634028),mark);
      }
      if(y<track.p&&press>.65){
        y=track.p;
        pool=true;
        paint=C(0x322822).lerp(C(0x617171),.38+.26*grain);
      }
    }
    y=max(.002,y);
    paint.multiplyScalar(.81+.21*grain+.12*coarse+.14*fall);
    return {p:V(x,.00065+(y-.00065)*fall,z),paint,pool};
  }

  // Adaptively sample the rolled margins, heel cleats, nail heads and frog.
  const sites=[];
  const occupied=new Set();
  function site(x,z){
    if(extent(x,z)>1.00001)return;
    const key=Math.round(2000*x)+','+Math.round(2000*z);
    if(occupied.has(key))return;
    occupied.add(key); sites.push({x,z});
  }
  for(let j=0;j<220;j++){
    const a=tau*j/220,x=.241*cos(a),z=.416*sin(a),scale=1/extent(x,z);
    site(scale*x,scale*z);
  }
  for(let i=-25;i<=25;i++)for(let j=-39;j<=39;j++){
    const x=(i+.67*(rand()-.5))*.0116,z=(j+.67*(rand()-.5))*.0116;
    site(x,z);
  }
  for(const track of tracks){
    const at=(x,z)=>site(...place(track,x,z));
    const distances=[-.034,-.025,-.020,-.016,-.013,-.010,-.006,0,.007,.010,.013,.016,.020,.025,.031,.042];
    for(let i=-16;i<=16;i++){
      const a=i*PI/32;
      for(const d of distances)at((.064+d)*sin(a),-.016-(.064+d)*cos(a));
    }
    for(const s of [-1,1]){
      for(let j=1;j<=14;j++){
        const t=j/14;
        for(const d of distances)at(s*(.064-.011*t*t+d),-.016+.085*t);
      }
      for(let j=1;j<12;j++){
        const a=j*PI/12;
        for(const r of [.008,.011,.014,.017,.021,.026,.033])at(s*(.053+r*cos(a)),.069+r*sin(a));
      }
      for(let j=0;j<=10;j++){
        const z=-.003+j*.0066;
        for(const w of [-.005,0,.005])at(s*(.54*(z+.012)+w),z);
      }
      for(const [x,z] of [[.031,-.072],[.054,-.05],[.064,-.017],[.063,.015]]){
        at(s*x,z);
        for(let j=0;j<8;j++)for(const r of [.0032,.007]){
          at(s*x+r*cos(j*PI/4),z+r*sin(j*PI/4));
        }
      }
    }
  }

  // Incremental triangulation. Circumcircles behind the sweep no longer need testing.
  // The local refinements around the impressions meet the coarse margin seamlessly.
  function triangulate(sites){
    sites.sort((a,b)=>a.x-b.x||a.z-b.z);
    const count=sites.length;
    sites.push({x:-3,z:-2},{x:3,z:-2},{x:0,z:4});
    function tri(i,j,k){
      const a=sites[i],b=sites[j],c=sites[k];
      const u=b.x-a.x,v=b.z-a.z,s=c.x-a.x,t=c.z-a.z;
      const cross=2*(u*t-v*s);
      if(abs(cross)<1e-13)return null;
      const w=u*u+v*v,h=s*s+t*t;
      const x=(t*w-v*h)/cross,z=(u*h-s*w)/cross;
      return {i:cross<0?i:j,j:cross<0?j:i,k,x:a.x+x,z:a.z+z,r:x*x+z*z};
    }
    let active=[tri(count,count+1,count+2)];
    const done=[];
    function save(t){
      if(max(t.i,t.j,t.k)>=count)return;
      const a=sites[t.i],b=sites[t.j],c=sites[t.k];
      if(extent((a.x+b.x+c.x)/3,(a.z+b.z+c.z)/3)<1)done.push([t.i,t.j,t.k]);
    }
    for(let i=0;i<count;i++){
      const p=sites[i],edges=new Map(),survivors=[];
      function edge(a,b){
        const key=min(a,b)*(count+4)+max(a,b);
        if(edges.has(key))edges.delete(key);else edges.set(key,[a,b]);
      }
      for(const t of active){
        const dx=p.x-t.x,dz=p.z-t.z;
        if(dx>0&&dx*dx>t.r+1e-13){save(t);continue}
        if(dx*dx+dz*dz>t.r+1e-13){survivors.push(t);continue}
        edge(t.i,t.j);edge(t.j,t.k);edge(t.k,t.i);
      }
      for(const [a,b] of edges.values()){
        const next=tri(a,b,i);
        if(next)survivors.push(next);
      }
      active=survivors;
    }
    for(const t of active)save(t);
    sites.length=count;
    return done;
  }

  const faces=triangulate(sites);
  const samples=sites.map(q=>sample(q.x,q.z)),border=new Map();
  const mudIds=new Map(),waterIds=new Map();
  function add(index,isWater){
    const ids=isWater?waterIds:mudIds;
    if(!ids.has(index)){
      const q=samples[index];
      ids.set(index,(isWater?water:clay).point(q.p,q.paint));
    }
    return ids.get(index);
  }
  function rim(a,b){
    const key=min(a,b)*sites.length+max(a,b);
    if(border.has(key))border.delete(key);else border.set(key,[a,b]);
  }
  for(const [i,j,k] of faces){
    const pool=samples[i].pool&&samples[j].pool&&samples[k].pool;
    (pool?water:clay).face(add(i,pool),add(j,pool),add(k,pool));
    rim(i,j);rim(j,k);rim(k,i);
  }
  const base=clay.point(V(0,0,0),C(0x503326));
  for(const [i,j] of border.values()){
    const a=samples[i].p,b=samples[j].p;
    const p=clay.point(V(a.x,0,a.z),C(0x5c3927)),q=clay.point(V(b.x,0,b.z),C(0x583421));
    clay.face(add(j,false),add(i,false),p,add(j,false),p,q,base,q,p);
  }

  // Small displaced lumps sit on the high side of the compressed hoof wall.
  function clod(x,z,r,stone=false){
    const h=sample(x,z).p.y-.0013;
    const paint=stone?C(0x665951).lerp(C(0x968360),rand()):C(0x493023).lerp(C(0x885830),rand());
    const phase=rand()*tau,flatten=.6+.45*rand();
    const tip=grit.point(V(x,h+.76*r,z),paint.clone().multiplyScalar(1.11));
    const low=grit.point(V(x,max(.0003,h-r*.65),z),paint.clone().multiplyScalar(.52));
    let last;
    for(const [y,s] of [[-.29,.84],[.23,1],[.59,.56]]){
      const row=[];
      for(let j=0;j<7;j++){
        const a=phase+tau*j/7,rr=r*s*(.76+rand()*.41);
        const p=V(x+cos(a)*rr,max(.0003,h+r*(y+.095*rand())),z+flatten*rr*sin(a));
        row.push(grit.point(p,paint.clone().multiplyScalar(.91+y*.25)));
      }
      for(let j=0;j<7;j++){
        const k=(j+1)%7;
        if(last)grit.face(last[j],row[j],row[k],last[j],row[k],last[k]);
        else grit.face(low,row[j],row[k]);
        if(y>.5)grit.face(tip,row[k],row[j]);
      }
      last=row;
    }
  }
  for(const t of tracks){
    for(let i=0;i<24;i++){
      const a=rand()*tau,r=.104+.035*rand();
      const [x,z]=place(t,r*cos(a),r*sin(a)-.006);
      if(extent(x,z)<.9)clod(x,z,.003+.009*rand());
    }
  }
  for(let i=0;i<87;i++){
    const x=rand()*.55-.275,z=rand()*.88-.44;
    const e=extent(x,z);
    if(e<.55||e>1.06||tracks.some(t=>hypot(t.x-x,t.z-z)<.111))continue;
    clod(x,z,.003+rand()*.014,rand()<.43);
  }

  function reed(x,z,angle,len){
    let last;
    const width=.0017+.0011*rand();
    for(let j=0;j<=7;j++){
      const t=j/7,a=angle+.22*sin(PI*t);
      const cx=x+len*t*cos(a),cz=z+len*t*sin(a);
      const h=sample(cx,cz).p.y+.0006+.002*sin(PI*t);
      const row=[];
      for(const side of [-1,0,1]){
        const w=width*side*(1-.62*t*t);
        const p=V(cx-sin(a)*w,h+(side===0?.0011:0),cz+cos(a)*w);
        row.push(straw.point(p,C(side===0?0xe2b561:0x926130)));
      }
      if(last)for(let k=0;k<2;k++)straw.face(last[k],last[k+1],row[k+1],last[k],row[k+1],row[k]);
      last=row;
    }
  }
  for(const r of [[-.16,.062,1.66,.077],[-.183,.093,.67,.041],[.158,-.087,-1.23,.082],
    [.11,-.219,.47,.056],[.073,.302,-1.25,.07],[.081,.31,-.79,.036],[-.137,-.118,2.85,.042]])reed(...r);

  for(const build of batches)build();
  return root;
}
