import * as THREE from 'three';

// 빛나는 잠자리 날개 꽃. The four long outer petals grow in two unequal pairs.
// The same venation rolls up inside the bud. All distances are in metres.
export const view=[.235,.225,1];

export function createProp(){
  const plant=new THREE.Group();
  plant.name='빛나는 잠자리 날개 꽃';
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const C=(c,k=1)=>new THREE.Color(c).multiplyScalar(k);
  const {sin,cos,PI,pow}=Math,TAU=2*PI;
  const clamp=x=>THREE.MathUtils.clamp(x,0,1);
  const mix=(x,y,t)=>x+(y-x)*t;
  let seed=634092;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const range=(a,b)=>mix(a,b,random());
  const palette=(t,stops)=>{
    const v=clamp(t)*(stops.length-1),i=Math.min(stops.length-2,Math.floor(v));
    return C(stops[i]).lerp(C(stops[i+1]),v-i);
  };
  const up=V(0,1,0);
  const batch=()=>({p:[],c:[],uv:[],w:[],i:[]});
  const foliage=batch(), petals=batch(), tissue=batch(), gold=batch(), lamps=batch();
  function patch(b,steps,across,sample,wrap=false,flip=false){
    const base=b.w.length,n=wrap?across:across+1;
    for(let i=0;i<=steps;i++) for(let j=0;j<n;j++) {
      const u=i/steps,v=j/across;
      const [p,c,w,x=u,y=v]=sample(u,v,i,j);
      b.p.push(p.x,p.y,p.z);b.c.push(c.r,c.g,c.b);b.w.push(clamp(w));b.uv.push(x,y);
      if(i<steps && j<across){
        const a=base+i*n+j, d=base+i*n+(j+1)%n;
        if(flip)b.i.push(a,d,d+n,a,d+n,a+n);
        else b.i.push(a,a+n,d+n,a,d+n,d);
      }
    }
  }
  function mesh(b,name,opts){
    const g=new THREE.BufferGeometry();
    for(const [key,items,size] of [['position',b.p,3],['color',b.c,3],['uv',b.uv,2],['windWeight',b.w,1]]){
      g.setAttribute(key,new THREE.Float32BufferAttribute(items,size));
    }
    g.setIndex(b.i);g.computeVertexNormals();
    const mat=new THREE.MeshStandardMaterial({name,vertexColors:true,side:THREE.DoubleSide,...opts});
    const m=new THREE.Mesh(g,mat);m.name=name;plant.add(m);
  }
  const cubic=(...p)=>new THREE.CubicBezierCurve3(...p);
  function frame(dir){
    const x=(Math.abs(dir.y)>.9?V(0,0,1):up).clone().cross(dir).normalize();
    return [x,dir.clone().cross(x).normalize()];
  }
  function stem(path,radius,color,weight,n=15,k=8,base=false){
    const frames=path.computeFrenetFrames(n,false);
    const start=foliage.w.length;
    patch(foliage,n,k,(t,u,i)=>{
      const a=u*TAU,r=radius(t),p=path.getPointAt(t)
        .addScaledVector(frames.normals[i],r*cos(a))
        .addScaledVector(frames.binormals[i],r*sin(a));
      if(base&&i===0)p.y=0;
      return [p,color(t).multiplyScalar(.91+.12*cos(a+.65*t)+.06*sin(3*a)),weight(t)];
    },true,true);
    if(base){
      const center=foliage.w.length;
      foliage.p.push(0,0,0);foliage.c.push(...color(0).toArray());
      foliage.uv.push(.5,.5);foliage.w.push(0);
      for(let j=0;j<k;j++)foliage.i.push(center,start+(j+1)%k,start+j);
    }
  }
  function orb(b,center,axis,r,h,tones,w,n=9,k=6){
    const [X,Z]=frame(axis);
    patch(b,k,n,(t,u)=>{
      const a=TAU*u,beta=PI*(t-.5)*.985;
      const p=center.clone().addScaledVector(axis,h*sin(beta))
        .addScaledVector(X,r*cos(a)*cos(beta)).addScaledVector(Z,r*sin(a)*cos(beta));
      return [p,palette(t,tones),w];
    },true,true);
  }

  // The membrane atlas is drawn once in petal coordinates. Each row has its
  // own nodal spacing, giving long cells at the shoulder and fine ones at the tip.
  function venation(){
    const surface=document.createElement('canvas'),lum=surface.cloneNode();
    surface.width=lum.width=768;surface.height=lum.height=224;
    const g=surface.getContext('2d'),l=lum.getContext('2d');
    g.fillStyle='#f8ffff';g.fillRect(0,0,768,224);
    l.fillStyle='#081317';l.fillRect(0,0,768,224);
    const rail=(x,i)=>[0,27+6*sin(3*x),56+25*x,105+17*sin(4*x),
      151+11*sin(4.8*x),192+4*cos(5*x),224][i];
    function trace(ctx,points,col,width,close=false,fill=false){
      ctx.lineJoin='round';ctx.lineCap='round';
      ctx.beginPath();
      for(const [x,y] of points)ctx.lineTo(x*768,y);
      if(close)ctx.closePath();
      if(fill){ctx.fillStyle=col;ctx.fill();}
      else {ctx.strokeStyle=col;ctx.lineWidth=width;ctx.stroke();}
    }
    for(let i=0;i<6;i++){
      let x=0,j=0,d=0;
      while(x<1){
        const e=Math.min(1,x+range(.047,.093)*(1.2-.4*x));
        const f=e===1?0:range(.007,.022)*(j%2===0?1:-1);
        const cell=[[x,rail(x,i)],[e,rail(e,i)],[e+f,rail(e+f,i+1)],[x+d,rail(x+d,i+1)]];
        const c=['#e6e7fc','#e4fbf8','#e0eff1','#fffaf1','#f0ffff'][Math.floor(5*random())];
        trace(g,cell,c,0,true,true);
        trace(g,cell,'#365279',2.4,true);
        trace(l,cell,'#417da2',1.8,true);
        x=e;d=f;j++;
      }
    }
    for(let i=0;i<7;i++) {
      const pts=Array.from({length:36},(_,k)=>[k/35,rail(k/35,i)]);
      const wide=i===0||i===6?13:i===1||i===3?7:5;
      trace(g,pts,'#284970',wide);
      trace(g,pts,'#c0eff0',wide*.4);
      trace(l,pts,i===0||i===6?'#d5ffff':'#74c5db',wide*.58);
    }
    const node=[[.786,7],[.905,7],[.883,28],[.805,30]];
    trace(g,node,'#22213c',0,true,true);
    trace(g,node,'#133558',3,true);
    trace(l,node,'#170910',0,true,true);
    trace(l,[[.804,12],[.886,12],[.875,24],[.814,24]],'#ffa027',0,true,true);
    for(let k=0;k<11;k++){
      const x=range(.17,.955),y=range(37,204);
      l.beginPath();l.arc(768*x,y,range(1.3,3.6),0,TAU);l.fillStyle='#ecffff';l.fill();
    }
    // A line of luminous glands follows the lower longitudinal vein.
    for(let i=0;i<6;i++){
      const t=.172+.041*i, x=768*t,y=rail(t,4)-10;
      const r=9.8-1.05*i;
      const haze=l.createRadialGradient(x,y,0,x,y,r*2.6);
      haze.addColorStop(0,'#ffe3ff');haze.addColorStop(.44,'#ff94ba93');haze.addColorStop(1,'#fa9af000');
      l.fillStyle=haze;l.fillRect(x-r*2.6,y-r*2.6,5.2*r,5.2*r);
      l.beginPath();l.ellipse(x,y,r,r*.64,.13,0,TAU);l.fillStyle='#fff6a2';l.fill();
    }
    return [surface,lum].map(c=>{
      const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
      return t;
    });
  }
  const [membrane,glow]=venation();

  // Cluster of pleated, long-pointed leaves. Each leaf twists around its own
  // curved midrib, so it casts a thin fast-moving silhouette from the side.
  function blade(path,width,phase,turn,w,tip,red=false,steps=12){
    const stops=red?['#302742','#683356','#a3496c','#e39880']:
      ['#152939','#13605a','#26856a','#79b65b','#d0dd71'];
    const margins=[-1,-.73,-.063,0,.063,.73,1];
    patch(foliage,steps,6,(t,s,i,j)=>{
      const u=margins[j],a=phase+turn*t;
      const tangent=path.getTangent(t);
      const side=V(cos(a),0,-sin(a));
      side.addScaledVector(tangent,-side.dot(tangent)).normalize();
      side.applyAxisAngle(tangent,sin(PI*t)*(.52*sin(phase*4.2+.45)+.24*sin(6*t+phase)));
      const height=side.clone().cross(tangent).normalize();
      const b=width*(.025+.975*pow(Math.max(0,sin(PI*t)),.72))*(1.19-.41*t);
      const lift=(-.47*Math.abs(u)+.15*sin(8*t+u)*u*u+(j===3?-.055:0))*b;
      const p=path.getPoint(t).addScaledVector(side,b*u).addScaledVector(height,lift);
      const c=palette(t,stops);
      const fade=[1.05,.73,.72,1.34,1,.91,1.1][j];
      if(j===3)c.lerp(C(red?'#ffbb78':'#cde579'),.20+.22*t);
      if(j===0||j===6)c.lerp(C(red?'#ef8e75':'#92c85f'),t*.24);
      return [p,c.multiplyScalar(fade),mix(w,tip,t**1.4)];
    });
  }
  function sprout(origin,angle,reach,crest,h,width,bend,w,tip,red=false,steps=12){
    const out=(r,y,a=angle)=>origin.clone().add(V(r*sin(a),y,r*cos(a)));
    blade(cubic(origin,out(.12*reach,.68*crest),out(.68*reach,crest,angle+bend*.42),out(reach,h,angle+bend)),
      width,angle,bend*1.45,w,tip,red,steps);
  }
  for(let k=0;k<9;k++){
    const a=k*2.4+.27;
    sprout(V(0,.012+k*.002,0),a,range(.131,.217),range(.145,.228),range(.012,.067),
      range(.026,.042),range(-.71,.72),0,range(.71,.97));
  }
  for(let k=0;k<5;k++){
    const a=k*2.4+.83;
    sprout(V(0,.021,0),a,range(.093,.151),range(.19,.297),range(.102,.238),
      range(.02,.029),range(-.64,.76),0,.96,k===3);
  }

  const spine=cubic(V(0,0,0),V(.021,.222,.012),V(-.104,.472,-.062),V(.022,.608,-.014));
  const w0=t=>.675*pow(t,1.28);
  const stemTones=['#1f403d','#366e57','#549964','#6eb478','#6e4267'];
  stem(spine,t=>.0062+.0079*(1-t)**3+.004*t**15,t=>palette(t,stemTones),w0,23,9,true);

  function branch(start,p,q,end,weight){
    const o=spine.getPointAt(start);
    const path=cubic(o,p,q,end),w=t=>mix(w0(start),weight,t);
    stem(path,t=>.007-.0032*t+.0032*t**15,t=>palette(t,stemTones),w,15,7);
    return {path,w};
  }
  const left=branch(.23,V(-.057,.255,.018),V(-.21,.204,.038),V(-.214,.348,.064),.631);
  const right=branch(.31,V(.032,.275,-.005),V(.133,.239,-.005),V(.184,.354,.034),.596);
  sprout(spine.getPointAt(.23),-1.35,.152,.191,.095,.026,.57,w0(.23),.76,false,11);
  sprout(spine.getPointAt(.31),1.19,.163,.171,.062,.023,.7,w0(.31),.81,false,10);
  sprout(spine.getPointAt(.54),1.06,.128,.139,.081,.024,.27,w0(.54),.83,false,12);
  sprout(spine.getPointAt(.615),-1.3,.061,.103,.088,.016,.04,w0(.615),.76,true,9);
  sprout(left.path.getPointAt(.63),-2.06,.107,.094,.022,.016,-.39,left.w(.63),.85,false,8);
  sprout(right.path.getPointAt(.59),1.03,.145,.083,.027,.018,.33,right.w(.59),.81,false,9);
  sprout(V(0,.015,0),-1.01,.209,.115,.039,.034,-.64,0,.87,false,12);
  sprout(V(0,.017,0),.67,.228,.152,.025,.03,.51,0,.93,false,12);

  function axes(f,roll){
    const [A,B]=frame(f);
    const X=A.clone().multiplyScalar(cos(roll)).addScaledVector(B,sin(roll));
    return [X,f.clone().cross(X)];
  }
  function wing(root,face,along,side,length,width,fore,baseWeight,bud=false){
    const sweep=range(.03,.087),curl=range(.052,.128),twist=range(-.23,.31);
    const colors=fore?
      ['#683677','#a0409f','#6453d9','#12a1ce','#0bc6be','#7defc7','#6197ed']:
      ['#7f387a','#cc56aa','#6964dd','#2284dd','#1cb2d8','#48ead1','#d0f19d'];
    const columns=[-1,-.925,-.58,-.12,.23,.63,.834,.952,1];
    patch(petals,bud?10:17,8,(f,v,i,j)=>{
      const t=.5-.5*cos(PI*f),s=columns[j],q=sin(PI*t);
      const shape=.009+pow(q,fore?.563:.606)*(fore?.64+.612*t:1.04-.16*t);
      const breadth=width*shape;
      const bias=(fore?.48:.85)*sin(PI*t);
      const rise=(fore?-.025:.021)*bias*length;
      const apex=length*(curl*t*t+sweep*q);
      const cup=breadth*(.239*s*s+.067*Math.abs(s)+s*twist*(2*t-1));
      const p=root.clone().addScaledVector(along,length*t)
        .addScaledVector(side,s*breadth+rise)
        .addScaledVector(face,apex+cup);
      const c=palette(t,colors);
      c.multiplyScalar([.59,.87,1.03,.87,1.12,.96,.88,.97,.52][j]);
      if(j===0||j===8)c.lerp(C('#224088'),.52);
      return [p,c,mix(baseWeight,bud?.91:1,t**1.26),t,(s+1)*.5];
    });
  }

  function bloom(root,face,roll,scale,w){
    face.normalize();
    const [X,Y]=axes(face,roll);
    const radial=a=>X.clone().multiplyScalar(cos(a)).addScaledVector(Y,sin(a));
    orb(foliage,root.clone().addScaledVector(face,-.007*scale),face,.026*scale,.027*scale,
      ['#305057','#2b8570','#88b858'],w);
    for(let k=0;k<6;k++){
      const a=TAU*k/6-.35,out=radial(a),side=radial(a+PI/2);
      patch(foliage,6,4,(t,v)=>{
        const s=2*v-1;
        const p=root.clone().addScaledVector(face,scale*(-.036+.03*t-.008*sin(t*PI)*(1-s*s)))
          .addScaledVector(out,scale*(.004+.047*t))
          .addScaledVector(side,s*scale*(.0004+.012*sin(PI*t)));
        return [p,palette(t,['#1d4946','#367662','#79bd6b','#fed083']),w+.044*t];
      });
    }
    for(const fore of [true,false]) for(const side of [-1,1]){
      const angle=(fore?.62:-.379)+range(-.046,.042);
      const d=X.clone().multiplyScalar(side*cos(angle)).addScaledVector(Y,sin(angle));
      const b=X.clone().multiplyScalar(-side*sin(angle)).addScaledVector(Y,cos(angle));
      wing(root,face,d,b,scale*(fore?.282:.231)*range(.97,1.035),
        scale*(fore?.041:.049),fore,w);
    }
    // Short open corolla and a crown of amber pollen on hair-thin stamens.
    const center=root.clone().addScaledVector(face,.012*scale);
    for(let k=0;k<7;k++){
      const a=TAU*k/7+.13;
      const out=radial(a),side=radial(a+PI/2);
      const len=range(.052,.067)*scale;
      patch(tissue,7,4,(t,v)=>{
        const u=2*v-1;
        const p=center.clone().addScaledVector(out,t*len)
          .addScaledVector(side,(.018*sin(t*PI)**.63+.00025)*scale*u)
          .addScaledVector(face,scale*(.007+.017*sin(t*PI)+.012*t+.006*u*u*sin(t*PI)));
        return [p,palette(t,['#6d2355','#e53479','#ff84a1','#ffda96']).multiplyScalar(.82+.18*(1-u*u)),
          mix(w,w+.06,t)];
      });
    }
    orb(gold,center.clone().addScaledVector(face,.018*scale),face,.028*scale,.019*scale,
      ['#ad342b','#ed721c','#ffc845','#fff6a2'],w+.023,12,7);
    for(let k=0;k<8;k++){
      const a=TAU*k/8+.31,ray=radial(a);
      const foot=center.clone().addScaledVector(face,.024*scale).addScaledVector(ray,.015*scale);
      const tip=center.clone().addScaledVector(face,range(.045,.063)*scale)
        .addScaledVector(ray,range(.024,.039)*scale);
      const path=cubic(foot,foot.clone().addScaledVector(face,.018*scale),
        tip.clone().addScaledVector(ray,-.01*scale),tip);
      stem(path,t=>scale*(.00155-.00084*t),t=>palette(t,['#a25228','#ffc74e']),t=>w+.028+.082*t,4,5);
      orb(lamps,tip,face,.0049*scale,.006*scale,['#ff7028','#ffd235','#fff9ad'],w+.11,7,4);
    }
    orb(lamps,center.clone().addScaledVector(face,.036*scale),face,.011*scale,.009*scale,
      ['#ffb726','#ffe85b','#ffffbe'],w+.045,9,5);
  }
  bloom(spine.getPointAt(1),V(.153,.412,1),.086,1,w0(1));
  bloom(left.path.getPointAt(1),V(-.413,.37,.96),.306,.597,left.w(1));

  // An unopened third flower, with the coloured seams peeking between its sepals.
  const bud=right.path.getPointAt(1),axis=V(.59,1,.155).normalize();
  const [U,W]=frame(axis);
  orb(tissue,bud.clone().addScaledVector(axis,.046),axis,.015,.038,
    ['#8c4865','#de4f88','#ffb883','#ffe6ab'],.734);
  for(let k=0;k<5;k++){
    const a=k*TAU/5,dir=U.clone().multiplyScalar(cos(a)).addScaledVector(W,sin(a));
    const side=axis.clone().cross(dir);
    const stemDir=axis.clone().addScaledVector(dir,range(.07,.225)).normalize();
    wing(bud,dir,stemDir,side,range(.085,.109),.02,k%2===0,right.w(1),true);
    patch(foliage,8,4,(t,v)=>{
      const s=2*v-1;
      const p=bud.clone().addScaledVector(axis,.067*t-.007)
        .addScaledVector(dir,.004+.013*sin(PI*t)+.017*t+.003*(1-s*s))
        .addScaledVector(side,(.001+.015*sin(PI*t)**.74)*s);
      return [p,palette(t,['#265e4f','#59a36c','#9f466f','#ff9684']),mix(right.w(1),.78,t)];
    });
  }

  mesh(foliage,'Pleated jade leaves and stems',{roughness:.64});
  mesh(petals,'Iridescent dragonfly membranes',{map:membrane,roughness:.43,metalness:.12,
    emissive:'#ffffff',emissiveMap:glow,emissiveIntensity:.78});
  mesh(tissue,'Rose silk corolla',{roughness:.48,emissive:'#8b1640',emissiveIntensity:.31});
  mesh(gold,'Amber pollen cushion',{roughness:.42,emissive:'#ff7315',emissiveIntensity:.37});
  mesh(lamps,'Bioluminescent anthers',{roughness:.32,emissive:'#ffae20',emissiveIntensity:1.26});
  return plant;
}
