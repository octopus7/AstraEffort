import * as THREE from 'three';

// 쇠스랑 • hand-forged, four curved tines. Stands on its ash handle, 1.47 m to the tips.
export const view=[.41,.305,1];

export function createProp() {
  const root=new THREE.Group();
  root.name='쇠스랑';
  const {sin,cos,PI,abs,max,min}=Math, tau=PI*2;
  const v=(x,y,z)=>new THREE.Vector3(x,y,z);
  const clamp=t=>min(1,max(0,t));
  const mix=(a,b,t,k=1)=>new THREE.Color(a).lerp(new THREE.Color(b),clamp(t)).multiplyScalar(k);
  const pools=[];
  function metalwork(name,roughness,metalness=0) {
    const xyz=[],rgb=[],uv=[],index=[];
    function pt(p,c,u=0,w=0) {
      xyz.push(p.x,p.y,p.z); rgb.push(c.r,c.g,c.b); uv.push(u,w); return xyz.length/3-1;
    }
    function tri(a,b,c) { index.push(a,b,c); }
    function bridge(a,b,wrap=true) {
      for(let j=0;j<a.length-(wrap?0:1);++j) {
        const k=(j+1)%a.length;
        tri(a[j],b[j],b[k]);tri(a[j],b[k],a[k]);
      }
    }
    function lid(row,p,c,end) {
      const center=pt(p,c,.5,.5);
      row.forEach((j,i)=>{
        const k=row[(i+1)%row.length];
        if(end)tri(center,k,j);else tri(center,j,k);
      });
    }
    pools.push(()=>{
      const g=new THREE.BufferGeometry();
      g.setIndex(index);
      g.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
      g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
      g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();
      const mat=new THREE.MeshStandardMaterial({name,roughness,metalness,vertexColors:true,side:THREE.DoubleSide});
      const mesh=new THREE.Mesh(g,mat);mesh.name=name;root.add(mesh);
    });
    return {pt,tri,bridge,lid};
  }
  const wood=metalwork('Oiled ash and worn grain',.58);
  const steel=metalwork('Forged spring steel with ground edges',.42,.53);
  const brass=metalwork('Peened and tarnished brass',.46,.65);
  const binding=metalwork('Faded teal linen grip',.86);
  const hide=metalwork('Chestnut rawhide',.69);
  const cord=metalwork('Flax whipping',.88);
  const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i,tau*i/n));
  const shaft=y=>v(.009*sin(y*4.8)+.008*y,y,-.017*sin(y*3.14)+.0034*sin(y*8));
  const radius=y=>.0224+.003*sin(PI*(y+.12))+.0049*Math.exp(-((y-.03)**2)/.005)+.002*y*y;
  function axis(y,r,a) {return shaft(y).add(v(r*cos(a),0,r*sin(a)));}

  // Lathe fitted to the slight natural sweep of the handle.
  function sleeve(pool,levels,base,high,n=24) {
    let old;
    levels.forEach(([y,r,k],j)=>{
      const row=repeat(n,(i,a)=>{
        const stripe=.057*sin(7*a+y*8)+.083*cos(3*a+y*12);
        return pool.pt(axis(y,r,a),mix(base,high,k+stripe),i/n,j/(levels.length-1));
      });
      if(old)pool.bridge(old,row);
      else pool.lid(row,shaft(y),new THREE.Color(base),false);
      if(j===levels.length-1)pool.lid(row,shaft(y),new THREE.Color(base),true);
      old=row;
    });
  }
  function stain(a,y) {
    const g=a+.065*sin(11*y+3*a)+.03*cos(a*5-y*16);
    const grain=.14*sin(7*g)+.10*cos(13*g+3*y)+.04*cos(23*g+y*24);
    const oiled=.41+.20*sin(y*7-1.7)-.24*Math.exp(-((y-.89)**2)/.002);
    return mix(0x7f3b20,0xe8a64d,oiled+grain+.19*sin(a+.622));
  }
  let old;
  for(let j=0;j<=41;++j) {
    const y=.007+j*.978/41;
    const row=repeat(40,(i,a)=>wood.pt(axis(y,radius(y),a),stain(a,y),i/40,j/41));
    if(old)wood.bridge(old,row);
    else wood.lid(row,shaft(y),new THREE.Color(0x985228),false);
    old=row;
  }
  function fiber(y0,y1,angle,w,curve,c) {
    let prior;
    for(let j=0;j<=14;++j) {
      const t=j/14,y=y0+(y1-y0)*t;
      const a=angle+curve(t,y);
      const width=w*(.07+.93*sin(t*PI)**.64);
      const row=[-1,1].map(s=>wood.pt(axis(y,radius(y)+.00023,a+s*width),stain(a,y).lerp(new THREE.Color(c),.61),s*.5+.5,t));
      if(prior)wood.bridge(prior,row,false);prior=row;
    }
  }
  repeat(45,(i,a)=>{
    const y=.29+.47*(.5+.5*sin(i*7.491));
    fiber(y,min(.888,y+.16+.12*sin(i*33)),a+.3*cos(9*a),.013+.023*abs(cos(6*a)),
      (t,h)=>.072*sin(13*h+i*7.71)+.04*sin(19*h+5*a)+.042*t,
      i%3?0x733825:0xf9b965);
  });
  for (const [y,a] of [[.521,1.27],[.77,.36],[.387,-2.17],[.635,-.79]]) {
    for (let i=1;i<=3;++i)for(const sign of [-1,1]) {
      fiber(y-.016*i,y+.016*i,a,.024,(t)=>sign*.077*i*sin(PI*t)**1.54+.085*t,
        i===2?0xf2af57:0x672916);
    }
    fiber(y-.008,y+.011,a+.035,.056,()=>0,0x4e2a19);
  }

  // General small section sweep, axes are parallel transported between samples.
  function strand(pool,pts,r,sides,c0,c1,flat=1,twist=0) {
    let old,ax;
    pts.forEach((p,i)=>{
      const t=i/(pts.length-1);
      const tangent=pts[min(pts.length-1,i+1)].clone().sub(pts[max(0,i-1)]).normalize();
      if(!ax)ax=abs(tangent.z)<.82?v(0,0,1):v(1,0,0);
      ax.addScaledVector(tangent,-ax.dot(tangent)).normalize();
      const ay=ax.clone().cross(tangent);
      const row=repeat(sides,(j,a)=>{
        const radius=r*(1+twist*.077*cos(3*a+i*1.62));
        const q=p.clone().addScaledVector(ax,cos(a)*radius).addScaledVector(ay,sin(a)*radius*flat);
        return pool.pt(q,mix(c0,c1,.34+.31*cos(a)+.16*cos(t*13)+.13*sin(a*3+i)),j/sides,t);
      });
      if(old)pool.bridge(old,row);
      else pool.lid(row,p,new THREE.Color(c0),false);
      if(i===pts.length-1)pool.lid(row,p,new THREE.Color(c1),true);
      old=row;
    });
  }
  function wind(y,n,rx,s) {
    const m=n*22;
    strand(cord,repeat(m+1,(i)=>{
      const t=i/m,a=-PI*.5+t*tau*n;
      return axis(y+s*1.85*n*t+.0008*cos(a*2),rx+.0004*sin(5*a+t),a);
    }),s,7,0x88562e,0xe7b76d,1,1);
  }
  // Capped heel, linen tape and two sets of cord whipping.
  sleeve(steel,[[0,.023,.33],[.003,.029,.72],[.013,.03,.3],[.019,.03,.17],[.022,.028,.52]],0x283139,0x95a098);
  sleeve(brass,[[.021,.027,.1],[.022,.03,.68],[.029,.03,.51],[.031,.0285,.75]],0x78452a,0xe7ad58);
  sleeve(binding,[[.076,.027,.17],[.079,.03,.52],[.257,.029,.29],[.266,.027,.21]],0x124942,0x719583);
  for(let j=0;j<8;++j) {
    let prev;
    for(const [bump,k,r] of [[0,.01,.029],[.002,.35,.031],[.007,.8,.0316],[.019,.57,.0317],[.024,.28,.0322],[.026,.03,.029]]) {
      const row=repeat(29,(i,a)=>{
        const y=.07+.0225*j+bump+.0041*cos(a+.26*j)+.001*sin(2*a-j);
        return binding.pt(axis(y,r+.00046*sin(a*4+j*3),a),mix(0x143f40,0x549482,k+.1*cos(j*4+a)),i/29,bump/.026);
      });
      if(prev)binding.bridge(prev,row);prev=row;
    }
  }
  wind(.063,3,.0293,.0038);
  wind(.245,3,.031,.0037);
  const thong=new THREE.CatmullRomCurve3([
    [-.016,.252,.031],[-.035,.225,.039],[-.067,.173,.033],[-.076,.105,.02],[-.061,.067,.014],
    [-.044,.076,.009],[-.039,.113,.005],[-.043,.168,.003],[-.025,.246,.009]
  ].map(p=>v(...p)));
  strand(hide,thong.getPoints(46),.0037,10,0x53291d,0xbc7135,1.65);
  strand(hide,[[-.022,.243,.026],[-.014,.235,.035],[-.018,.247,.04],[-.029,.252,.03],
    [-.033,.245,.02],[-.023,.238,.016],[-.016,.236,.028]].map(p=>v(...p)),
    .0048,8,0x502717,0xbf7339,1.12);
  // Tapered rolled socket, pinned through the tang.
  wind(.894,7,.0266,.00355);
  sleeve(steel,[[.936,.027,.11],[.941,.033,.72],[.947,.034,.58],[.956,.034,.23],[.961,.0315,.15],
    [.976,.031,.56],[1.036,.028,.38],[1.09,.027,.33],[1.109,.03,.49],[1.117,.036,.67],[1.139,.042,.28],[1.162,.032,.52]],0x222b35,0x92a3b1);
  for(const y of [.946,1.093]) {
    const r=y<1?.035:.031;
    sleeve(brass,[[y-.004,r-.003,.27],[y-.002,r,.91],[y+.004,r,.53],[y+.006,r-.003,.3]],0x784828,0xefb559);
  }
  function rivet(y,r,d) {
    const base=shaft(y);
    let old;
    for(const [s,z,k] of [[1,-.002,.1],[1,.001,.31],[.8,.003,.8],[.43,.005,.93],[.08,.0055,.88]]) {
      const row=repeat(12,(i,a)=>brass.pt(base.clone().add(v(.009*s*cos(a),.009*s*sin(a),d*(r+z))),
        mix(0x523627,0xeab264,k+.088*cos(a*4)),i/12,s));
      if(old)brass.bridge(old,row);
      old=row;
    }
    brass.lid(old,base.clone().add(v(0,0,d*(r+.0055))),new THREE.Color(0xd69c53),true);
  }
  for(const d of [-1,1]) {rivet(.996,.030,d);rivet(1.056,.028,d);}
  strand(steel,repeat(10,(j)=>axis(.958+.0145*j,.0303-.00035*j,-PI/2+.06*sin(.48*j))),.0019,5,0x1a2229,0x3f494f);

  // Forged bar with a broad arris on each face. Outer tines turn continuously out of the bar.
  const section=[[1,0,.16],[.98,.48,.36],[.8,.72,.98],[.44,.805,.25],[.15,.935,.39],[0,1,.81],
    [-.15,.935,.39],[-.44,.805,.25],[-.8,.72,.98],[-.98,.48,.36],[-1,0,.16],
    [-.97,-.49,.34],[-.81,-.77,.84],[-.49,-.884,.31],[0,-.95,.53],[.49,-.884,.3],[.81,-.77,.84],[.97,-.49,.34]];
  function tine(sign,outer) {
    const path=[];
    for(let j=0;j<=24;++j) {
      const t=j/24;
      const x=sign*((outer?.161:.054)+(outer?.042:.014)*(1-(1-t)**2)+.002*sin(t*5+sign));
      const y=(outer?1.189:1.139)+(outer?.281:.332)*(sin(t*1.29)/sin(1.29));
      const z=.009+.02*t+.153*t**2.72+.006*sign*t;
      const broad=outer?1.08:1;
      const width=broad*(.015+.0035*(1-t)**2+.002*sin(PI*t))*(1-.97*t**5)+(!outer?.009*Math.exp(-t*19):0);
      const depth=.022*(1-.973*t**2.7)*(1-.16*t);
      path.push({p:v(x,y,z),width,depth,wear:t});
    }
    return path;
  }
  function forge(path) {
    let old;
    path.forEach(({p,width,depth,wear},i)=>{
      const t=path[min(i+1,path.length-1)].p.clone().sub(path[max(0,i-1)].p).normalize();
      const right=v(t.y,-t.x,0).normalize();
      const front=right.clone().cross(t);
      const row=section.map(([u,w,k],j)=>{
        const q=p.clone().addScaledVector(right,u*width*(1+.028*cos(5*i+3*j))).addScaledVector(front,depth*w);
        const patina=.43+.37*sin(32*q.y+q.x*51)+.18*cos(18*q.x+q.z*10);
        const c=mix(0x233244,0xa4bac7,k+.08*cos(3*j+5*i));
        c.lerp(new THREE.Color(0x985833),clamp((patina-.53)*1.13)*(1-wear));
        c.lerp(new THREE.Color(0xe5ede8),clamp((wear-.54)*2.1+k*.24+.092*sin(q.x*420+q.z*26)));
        if(wear>.12 && (j===2||j===8))c.lerp(new THREE.Color(0xd9e7ed),.47+.18*cos(52*wear+j));
        return steel.pt(q,c,j/section.length,i/(path.length-1));
      });
      if(old)steel.bridge(old,row);
      else steel.lid(row,p,new THREE.Color(0xcad5cf),false);
      if(i===path.length-1)steel.lid(row,p,new THREE.Color(0xcad5cf),true);
      old=row;
    });
  }
  const shoulders=[[-.154,1.17,.019],[-.143,1.155,.019],[-.12,1.149,.02],[-.094,1.146,.019],
    [-.077,1.143,.021],[-.055,1.142,.024],[-.033,1.139,.025],[0,1.136,.029]];
  const bar=[...shoulders,...shoulders.slice(0,-1).reverse().map(([x,y,w])=>[-x,y,w])]
    .map(([x,y,w])=>({p:v(x,y,.009),width:w,depth:w+.001,wear:0}));
  forge([...tine(-1,true).reverse(),...bar,...tine(1,true)]);
  for(const s of [-1,1])forge(tine(s,false));
  pools.forEach(f=>f());
  return root;
}
