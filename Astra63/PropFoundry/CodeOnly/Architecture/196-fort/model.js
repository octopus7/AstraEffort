import * as THREE from 'three';

// 성벽 사각 망루. Centre on a 4 m wall bay. Wall ends land at x = ±2,
// z = ±0.5, with their walkways level with the two side doors at y = 4.
// The projecting foot is interrupted on those sides. The lookout deck is at 7.38 m.
export const view = [.65,.48,1];

export function createProp(){
  const group=new THREE.Group();
  group.name='성벽 사각 망루';
  const v=(x,y,z)=>new THREE.Vector3(x,y,z), c=x=>new THREE.Color(x);
  const tint=(color,n)=>c(color).multiplyScalar(n);
  let seed=86196, side=0;
  const rnd=()=> (seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296;
  const pick=a=>a[Math.floor(rnd()*a.length)];
  const surface=(name,roughness,metalness=0)=>({name,roughness,metalness,p:[],rgb:[],uv:[],idx:[]});
  const lime=surface('Warm chisel-faced limestone',.92);
  const mortar=surface('Recessed taupe lime mortar',.98);
  const boards=surface('Quarter-sawn chestnut oak',.78);
  const iron=surface('Scale-blackened forged iron',.51,.64);
  const bronze=surface('Worn heads and door pulls',.39,.67);
  const walls=['#9d988a','#938f83','#aaa594','#9f9b90','#a49d8c','#aaa392','#958e81','#928e82'];
  const pale=['#b1aa97','#b8b29f','#ada798','#c0b9a4','#bab19a'];
  const foot=['#807c72','#8d887a','#867f6d','#8c8574'];
  const oak=['#784328','#6b361e','#81492a','#8d5030','#884e2b'];
  const grout='#5b5650';
  const steel='#424148';
  const world=(x,y,z)=>side===0?v(x,y,z):side===1?v(z,y,-x):side===2?v(-x,y,-z):v(-z,y,x);

  // The faces are independent to keep small cut planes crisp and UVs planar.
  function face(m,points,color,shade=1){
    const k=m.p.length/3;
    const n=points[1].clone().sub(points[0]).cross(points[2].clone().sub(points[0])).normalize();
    const u=points[1].clone().sub(points[0]).normalize(), w=n.clone().cross(u);
    for(let i=0;i<points.length;i++){
      const p=points[i];
      const q=world(p.x,p.y,p.z);
      m.p.push(q.x,q.y,q.z);
      const f=tint(color,shade*(m===lime ? 1-.15*Math.max(0,1-p.y/1.9) : 1));
      m.rgb.push(f.r,f.g,f.b);
      m.uv.push(p.dot(u),p.dot(w));
      if(i>=2)m.idx.push(k,k+i-1,k+i);
    }
  }
  function join(m,a,b,col,f){
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length;
      face(m,[a[i],a[j],b[j],b[i]],col,f);
    }
  }
  // Inset the two faces of a convex ashlar, retaining its individual silhouette.
  function solid(m,poly,z,d,color,bevel=0){
    const outer=(depth)=>poly.map(([x,y])=>v(x,y,depth));
    const inset=poly.map(([x,y],i)=>{
      const [x0,y0]=poly[(i+poly.length-1)%poly.length], [x1,y1]=poly[(i+1)%poly.length];
      const a=v(y0-y,x-x0,0).normalize(), b=v(y-y1,x1-x,0).normalize();
      return v(x,y,0).addScaledVector(a.clone().add(b),bevel/(1+a.dot(b)));
    });
    const F=inset.map(p=>p.clone().setZ(z)), B=inset.map(p=>p.clone().setZ(z-d));
    const r=outer(z-bevel), s=outer(z-d+bevel);
    face(m,F,color);
    face(m,B.slice().reverse(),color,.94);
    join(m,s,r,color,.89);
    if(bevel){
      join(m,r,F,color,1.07);
      join(m,B,s,color,1);
    }
  }
  function box(m,x,y,z,w,h,d,col,b=0,cut=0){
    const l=x-w/2,r=x+w/2,a=y-h/2,e=y+h/2;
    const k=()=>Math.max(b*.9,cut*(.65+.65*rnd()));
    const [u,q,t,g]=cut?[k(),k(),k(),k()]:[0,0,0,0];
    const poly=cut>.045?[[l+u,a],[r-q,a],[r,a+q],[r,e-t],[r-t,e],[l+g,e],[l,e-g],[l,a+u]]:
      !cut?[[l,a],[r,a],[r,e],[l,e]]:q>t?
      [[l+u,a],[r,a],[r,e-t],[r-t,e],[l,e],[l,a+u]]:
      [[l,a],[r-q,a],[r,a+q],[r,e],[l+g,e],[l,e-g]];
    const first=m.rgb.length;
    solid(m,poly,z,d,col,b);
    if(m===lime){
      // Subtle weather stains at the beds of the stones.
      const strength=.09+.16*(.5+.5*Math.sin(77*x-5*y));
      for(let i=first;i<m.rgb.length;i+=3){
        const wet=strength*(e-m.p[i+1])/h;
        m.rgb[i]*=1-.84*wet;m.rgb[i+1]*=1-wet;m.rgb[i+2]*=1-1.19*wet;
      }
    }
  }
  function block(l,r,lo,hi,z,d,palette=walls,b=.033){
    const e=.007+rnd()*.008;
    b=Math.min(b,(r-l-2*e)*.23);
    box(lime,(l+r)/2,(lo+hi)/2-(lo===0?.0055:0),z+.018*(rnd()-.45),r-l-2*e,hi-lo-(lo===0?.011:.022),d,
        pick(palette),b*(.8+.3*rnd()),b*1.3);
  }
  function run(l,r,y,h,z,d,palette=walls,wide=1){
    const n=Math.max(1,Math.round((r-l)/wide));
    let x=l;
    for(let j=1;j<=n;j++){
      const q=j===n?r:l+(r-l)*j/n+(rnd()-.5)*.24;
      block(x,q,y,y+h,z,d,palette);
      x=q;
    }
  }
  const disk=(m,x,y,z,r,depth,color,n=8)=>{
    const poly=Array.from({length:n},(_,i)=>[x+Math.cos(i*2*Math.PI/n)*r,y+Math.sin(i*2*Math.PI/n)*r]);
    solid(m,poly,z,depth,color,r*.23);
  };

  // Arched oak leaves with individual planks, forged pintles and a hinged pull.
  function door(y,rad,shoulder,jamb) {
    const start=rad-jamb, spring=y+shoulder;
    const arc=(r,t)=>[r*Math.cos(t),spring+r*Math.sin(t)];
    const n=11;
    box(mortar,0,y+(shoulder+rad)/2,1.874,rad*2+.03,shoulder+rad,.15,'#514133');
    const spandrel=pick(walls);
    // Stone spandrels meeting the upper arc. Keep the arch dark inside the reveal.
    for(let k=0;k<n;k++){
      const t0=Math.PI*k/n,t1=Math.PI*(k+1)/n;
      const [x0,y0]=arc(rad,t0),[x1,y1]=arc(rad,t1);
      const ht=y+(y===0?3:2.5);
      solid(lime,[[x1,y1],[x0,y0],[x0,ht-.012],[x1,ht-.012]],1.965,.35,spandrel,0);
      const a=t0+.013,b=t1-.013;
      const key=k===5;
      solid(lime,[arc(start-(key?.035:0),a),arc(rad+(key?.081:0),a),
        arc(rad+(key?.081:0),b),arc(start-(key?.035:0),b)],key?2.195:2.12,.36,
        key?'#cfc0a1':pick(pale),.022);
    }
    for(const sign of [-1,1]){
      const top=y+(y===0?3:2.5);
      for(const [a,b] of [[top-.5,top],[top-1,top-.5],[top-1.5,top-1]]){
        if(b<=spring)continue;
        const cutoff=Math.max(spring,a);
        const X=Y=>Math.sqrt(Math.max(0,rad*rad-(Y-spring)*(Y-spring)));
        const near=X(b),far=X(cutoff);
        const corners=[[near+.011,b-.012],[rad-.009,b-.012],[rad-.009,cutoff+.012]];
        if(far<rad-.036)corners.push([far+.011,cutoff+.012]);
        if(b>spring+rad+.035)corners.push([.011,spring+rad]);
        const profile=corners.map(([x,y])=>[x*sign,y]);
        if(sign>0)profile.reverse();
        if(near<rad-.064)solid(lime,profile,2.005,.095,pick(walls),.012);
      }
      for(let j=0;j<4;j++) {
        const b=y+shoulder*j/4;
        const f=sign<0?-rad:start;
        block(f,f+jamb,b,b+shoulder/4,2.105,.36,pale,.021);
      }
      box(lime,sign*(rad-jamb*.5),spring-.045,2.16,jamb+.093,.113,.39,pick(pale),.018,.023);
    }
    const R=start-.032, N=8;
    const height=x=>spring+Math.sqrt(Math.max(0,R*R-x*x));
    for(let i=0;i<N;i++){
      const l=-R+2*R*i/N+.007,r=-R+2*R*(i+1)/N-.007,mid=(l+r)/2;
      solid(boards,[[l,y+.054],[r,y+.054],[r,height(r)],[mid,height(mid)],[l,height(l)]],1.939,.108,pick(oak),.009);
      for(let j=0;j<2;j++){
        const X=l+(r-l)*(.21+j*.51),Y=y+.15+rnd()*.96;
        solid(boards,[[X,Y],[X+.009,Y+.16],[X-.003,Y+.47]],1.941,.007,'#593522');
      }
    }
    box(lime,0,y+.0415,2.101,start*2+.15,.083,.4,pick(foot),.013);
    for(const sign of [-1,1]){
      for(const t of [.24,.88]){
        const Y=y+t*shoulder;
        const cx=sign*R*.58;
        box(iron,cx,Y,1.982,R*.89,.091,.069,steel,.012);
        disk(iron,sign*R*.185,Y,1.989,.064,.065,steel);
        box(iron,sign*R*.961,Y,2.02,.086,.181,.092,'#494442',.014);
        for(const f of [.19,.58,.83])disk(bronze,sign*R*f,Y,2,.018,.026,'#bd8947',6);
      }
    }
    const cy=y+shoulder*.59;
    disk(iron,0,cy,1.994,.102,.078,steel);
    disk(bronze,0,cy,2.046,.043,.062,'#af773d');
    const loop=[];
    for(let i=0;i<12;i++){
      const t=i*Math.PI/6;
      const p=[];
      for(let j=0;j<5;j++){
        const a=j*2*Math.PI/5,r=.091+.016*Math.cos(a);
        p.push(v(r*Math.cos(t),cy-.078+r*Math.sin(t),2.042+.016*Math.sin(a)));
      }
      loop.push(p);
    }
    for(let i=0;i<12;i++)join(bronze,loop[(i+1)%12],loop[i],'#cca15d',1);
  }

  function slit(x,y){
    box(mortar,x,y+.75,1.852,.55,1.5,.21,'#262631');
    for(let s of [-1,1]){
      const a=x+s*.079, b=x+s*.254;
      const q=[v(a,y+.122,1.855),v(b,y+.122,1.979),v(b,y+1.378,1.979),v(a,y+1.378,1.855)];
      face(lime,s>0?q:q.reverse(),'#766c5e');
    }
    box(lime,x,y+.071,2.092,.837,.155,.37,pick(pale),.024,.032);
    box(lime,x,y+1.43,2.069,.757,.145,.34,pick(pale),.022,.03);
  }
  box(mortar,0,3.36,1.84,3.68,6.72,3.68,grout);
  for(side=0;side<4;side++){
    const across=side%2===1;
    for(let k=0;k<14;k++){
      const y=k*.5, front=k===0?2.13:k===1?2.053:k===7?2.06:2;
      const wrap=(k%2===side%2);
      const end=wrap?front:front-.52;
      const cut=side===0&&k<6?.96:((k>=8&&k<13)?1.187:(wrap?end-.96:end-.48));
      const base=k<2;
      for(let s of [-1,1]){
        const x=s<0?-end:cut;
        block(x,x+end-cut,y,y+.5,front,.515,base?foot:pale);
      }
      const z=across&&y<4?1.99:front;
      const segment=(a,b,avg=1)=>run(a,b,y,.5,z,.48,base?foot:(k===7&&!across?pale:walls),avg);
      if(side===0&&k<6){
        // The ground-floor voussoirs meet the two broad quoins directly.
      }else if(across&&k>=8&&k<13){
        segment(-cut,-.816); segment(.816,cut);
      }else if(!across&&k>=9&&k<12){
        segment(-cut,-.892); segment(-.395,.395);segment(.892,cut);
      }else if(side===2&&k>=3&&k<6){
        segment(-cut,-.248);segment(.248,cut);
      }else {
        segment(-cut,cut,k%2===0?.95:.78);
      }
    }
    if(side===0)door(0,.96,1.63,.293);
    if(across)door(4,.816,1.446,.246);
    if(!across){
      slit(-.644,4.5);slit(.644,4.5);
      if(side===2)slit(0,1.5);
      for(let i=-2;i<=2;i++){
        box(lime,.788*i,3.954,2.124,.777,.117,.32,pick(pale),.021,.022);
      }
    }
    // Stepped stone brackets below the projecting walk.
    for(let i=-2;i<=2;i++){
      const x=i*.879;
      box(lime,x,6.399,2.126,.345,.312,.31,pick(walls),.032,.032);
      box(lime,x,6.637,2.267,.398,.236,.4,pick(pale),.035,.039);
      box(lime,x,6.877,2.386,.472,.25,.51,pick(pale),.033,.034);
    }
    const ext=across?1.877:2.427;
    run(-ext,ext,7,.38,2.427,.55,pale,.86);
    const end=across?2.366:1.771;
    run(-end,end,7.38,.405,2.367,.596,walls,.92);
    box(mortar,0,7.522,2.247,4.495,.365,.397,grout);
    for(let i=0;i<4;i++){
      // Four merlons per elevation, shared at the returning corners.
      if(i===3)continue;
      const corner=i===0;
      const x=(i-1.5)*1.32;
      const d=corner?.78:.59;
      box(lime,x,8.038,2.37,.773,.544,d,pick(walls),.041,.061);
      box(lime,x,8.378,2.427,.887,.169,d+.114,pick(pale),.029,.04);
    }
  }
  side=0;
  // Slightly recessed terrace with paving joints and a strapped roof hatch.
  box(mortar,0,7.129,2.3,4.6,.426,4.60,grout);
  for(let i=0;i<5;i++)for(let j=0;j<5;j++){
    box(lime,(i-2)*.722,7.344,1.805-j*.722,.711,.071,.711,pick(walls),.013,.021);
  }
  const hatchX=-.756;
  for(let i=0;i<6;i++)box(boards,hatchX+(i-2.5)*.173,7.425,.11,.17,.091,1.184,pick(oak),.012);
  for(let i of [-1,1])box(iron,hatchX,7.48,-.423+i*.374,1.118,.048,.102,steel,.011);

  for(const mat of [lime,mortar,boards,iron,bronze]){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(mat.p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(mat.rgb,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(mat.uv,2));
    g.setIndex(mat.idx); g.computeVertexNormals();
    const m=new THREE.MeshStandardMaterial({name:mat.name,roughness:mat.roughness,
      metalness:mat.metalness,vertexColors:true});
    const obj=new THREE.Mesh(g,m);
    obj.name=mat.name;
    group.add(obj);
  }
  return group;
}
