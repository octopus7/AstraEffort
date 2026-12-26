import * as THREE from 'three';

export const view=[.45,.29,1];

// A boiler stoker's square-mouth scoop. The flared cheeks, three pressed ribs
// and the rolled head are all formed from the same sheet of steel.
export function createProp(){
  const root=new THREE.Group();
  const material=(name,color,metalness,roughness,vertexColors=false)=>new THREE.MeshStandardMaterial({name,color,metalness,roughness,vertexColors});
  const sheet=material('Coal dust on blued sheet steel',0xffffff,.53,.53,true);
  const ash=material('Oiled straight grain ash',0xffffff,.01,.54,true);
  const worn=material('Scoured silver iron',0xadb4b2,.72,.35);
  const dark=material('Forged socket iron',0x3a4756,.62,.45);
  const rim=material('Rolled steel bead',0x72808c,.7,.41);
  const red=material('Iron oxide enamel',0xa3422e,.34,.38);
  const rust=material('Faded red undercoat',0x773426,.4,.53);
  const brass=material('Warm brass fasteners',0xd59950,.7,.35);
  const teak=material('Smooth worn elm handgrip',0xaf6436,.03,.49);
  const ebony=material('Blackened washers',0x263039,.54,.5);
  const honey=material('Amber end grain',0xcf8c4d,.04,.61);
  const V=a=>new THREE.Vector3(...a);
  const C=c=>new THREE.Color(c);
  const mesh=(g,m)=>{const o=new THREE.Mesh(g,m);root.add(o);return o};
  const surface=(pts,ix,col,m)=>{
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
    if(col)g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
    g.setIndex(ix);g.computeVertexNormals();return mesh(g,m);
  };
  const turn=(profile,x,z,m,n=24)=>{
    const g=new THREE.LatheGeometry(profile.map(([h,r])=>new THREE.Vector2(r,h)),n);
    // A lathe cap collapses one side of each quad onto the axis.
    // Keep the triangular fan and discard the zero-area half.
    const indices=g.index.array,triangles=[],p=g.attributes.position;
    const onAxis=i=>p.getX(i)===0&&p.getZ(i)===0;
    for(let i=0;i<indices.length;i+=3){
      const a=indices[i],b=indices[i+1],c=indices[i+2];
      if(onAxis(a)+onAxis(b)+onAxis(c)<2)triangles.push(a,b,c);
    }
    g.setIndex(triangles);
    g.translate(x,0,z);return mesh(g,m);
  };
  function rod(a,b,r,m,n=16,e=.0013){
    const A=V(a),delta=V(b).sub(A),h=delta.length();
    e=Math.min(e,r*.38,h*.29);
    const o=turn([[0,0],[0,r-e],[e,r],[h-e,r],[h,r-e],[h,0]],0,0,m,n);
    o.position.copy(A);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());
    return o;
  }
  function curve(pts,r,m,n,k=9){
    const path=new THREE.CatmullRomCurve3(pts.map(V));
    return mesh(new THREE.TubeGeometry(path,n,r,k,false),m);
  }
  function rivet(x,y,z,r,m){
    const g=new THREE.SphereGeometry(r,12,7);
    g.scale(1,1,.55);g.translate(x,y,z);mesh(g,m);
  }
  const smooth=(x)=>{x=THREE.MathUtils.clamp(x,0,1);return x*x*(3-2*x)};
  const wave=(x,s)=>Math.exp(-x*x/(s*s));
  // The blade is described in width and length fractions. The outer margins
  // turn up sharply to hold small pieces of coal without a heavy box rim.
  function pan(u,t,face=1){
    const q=Math.abs(u),k=smooth(t/.61),edge=smooth((q-.685)/.36);
    const width=.163+.006*Math.sin(t*Math.PI)-.015*t*t;
    const x=width*u;
    const y=t*(.353-.036*q*q-.037*q**12)+.008*(q**28)*(1-t);
    const ribs=(.010*wave(u,.082)+.0075*wave(q-.43,.061))*smooth((t-.115)/.22)*smooth((.96-t)/.25);
    const z=.017-.078*(1-(1-t)**2.5)+.009*q*q*k+.102*edge*k
      +ribs+.005*smooth((t-.86)/.14)+face*(.0024-.0014*wave(t,.018));
    return [x,y,z];
  }
  const rows=[0,.012,.028,.061,.074,.082,.093,.11,.13,.15,.18,.21,.24,.27,.31,.36,.42,.48,.54,.60,.66,.71,.75,.79,.84,.89,.93,.96,.98,1];
  const N=86;
  for(const s of [1,-1]){
    const p=[],idx=[],c=[];
    rows.forEach((t,i)=>{
      for(let j=0;j<=N;j++){
        const u=2*j/N-1,q=Math.abs(u),v=p.length/3;
        const [x,y,z]=pan(u,t,s);
        p.push(x,y,z);
        // Polished lip fading into heavily used, darker steel above it.
        const shade=.84+.085*Math.sin(u*12+t*4)+.05*Math.cos(52*u-2*t)+.03*Math.sin(103*u+t);
        const trail=.18*wave(q-.43,.047)+.19*wave(q,.06)+.085*Math.cos(46*u);
        const color=C(0x445465).lerp(C(0x6c8293),.32+trail+.32*(1-t));
        color.multiplyScalar(shade*(s>0?1:.84)*(1-.26*wave(q-.69,.054)));
        const wear=wave(t,.175)*(.64+.24*Math.cos(76*u)+.08*Math.cos(115*u));
        color.lerp(C(0x95a4aa),wear);
        if(t<=.074) color.copy(C(t<.02?0xbac1bb:0x89929b)).multiplyScalar(shade+.08);
        if(t===.082)color.multiplyScalar(.41);
        if(q>.97)color.lerp(C(0x919e9c),.34);
        c.push(...color.toArray());
        if(i&&j){
          const a=v-N-2,b=v-N-1,d=v-1;
          if(s>0)idx.push(a,b,v,a,v,d);else idx.push(a,v,b,a,d,v);
        }
      }
    });
    surface(p,idx,c,sheet);
  }
  // Close the sheet at its perimeter, then roll the three non-cutting edges.
  const perimeter=[];
  for(let i=0;i<=N;i++)perimeter.push([2*i/N-1,0]);
  for(const t of rows.slice(1))perimeter.push([1,t]);
  for(let i=N-1;i>=0;i--)perimeter.push([2*i/N-1,1]);
  for(const t of rows.slice(0,-1).reverse())perimeter.push([-1,t]);
  {
    const p=[],ix=[];
    for(const [u,t] of perimeter){
      const v=p.length/3;p.push(...pan(u,t),...pan(u,t,-1));
      if(v)ix.push(v-2,v-1,v,v,v-1,v+1);
    }
    surface(p,ix,null,rim);
  }
  for(const s of [-1,1]){
    const edge=rows.slice(1).map(t=>pan(s,t,0));
    curve(edge,.0041,rim,34,8);
    curve(Array.from({length:20},(_,i)=>pan(s*(1-i/19),1,0)),.0059,dark,28);
    for(const q of [.2,.56,.85]){
      const [x,y,z]=pan(s*q,.046,0);
      rivet(x,y,z,.0058,dark);
      rivet(x,y,z+.0019,.0038,worn);
    }
  }
  // Scrape trails along the loading direction left by lumps of hard coal.
  for(const face of [-1,1]){
    const points=[],ix=[];
    for(let j=0;j<24;j++){
      const u=.64*Math.sin(j*13.59),t=.105+.063*(1+Math.cos(j*17.32))+(j%4===0?.26:0);
      const v=points.length/3;
      for(const [a,b] of [[u-.005,t],[u+.004,t+.026],[u+.017*Math.cos(j),t+.105+.045*Math.sin(j)]]){
        const [x,y,z]=pan(a,b,face);points.push(x,y,z+face*.00075);
      }
      if(face>0)ix.push(v,v+1,v+2);else ix.push(v,v+2,v+1);
    }
    surface(points,ix,null,rim);
  }

  const Z=-.066;
  const band=(y,h,r,m,n=20)=>{
    const t=(y-.437)/.397;
    const z=Z+.01*Math.sin(Math.PI*t)*smooth(t/.16)*smooth((1-t)/.16);
    return rod([0,y-h*.5,z],[0,y+h*.5,z],r,m,n);
  };
  // Socket straps spread the load to the shoulders, fastened through the pan.
  for(const s of [-1,1]){
    const uv=[[s*.06,.995],[s*.18,.932],[s*.38,.862],[s*.57,.794]];
    const pts=uv.map(([u,t])=>{const [x,y,z]=pan(u,t,-1);return [x,y,z-.001]});
    curve(pts,.0089,dark,10);
    for(const [u,t] of uv.slice(2)){
      const [x,y,z]=pan(u,t,0);
      rivet(x,y,z+.0025,.009,dark);
      rivet(x,y,z+.0053,.0058,brass);
      rivet(x,y,z-.009,.0065,worn);
    }
  }
  turn([[.222,0],[.233,.011],[.281,.022],[.333,.031],[.354,.031],[.374,.024],
    [.428,.022],[.442,.024],[.45,.024],[.45,0]],0,Z,dark);
  const heel=turn([[.215,0],[.232,.009],[.28,.015],[.338,.019],[.344,.018],[.351,0]],0,0,rim,16);
  heel.scale.z=.54;heel.position.z=-.051;
  for(const h of [.264,.322]){
    rivet(0,h,-.041,.0075,dark);
    rivet(0,h,-.039,.0053,brass);
  }
  band(.363,.009,.032,worn);band(.409,.069,.026,red);
  band(.377,.008,.028,rust);band(.439,.006,.0278,brass);band(.449,.009,.027,dark);
  rod([0,.403,Z-.029],[0,.403,Z+.029],.0058,brass);
  // Subtle sweep in the working haft and striping in the varnished ash.
  {
    const p=[],ix=[],c=[],n=62;
    for(let i=0;i<=32;i++)for(let j=0;j<n;j++){
      const a=j/n*Math.PI*2,t=i/32,wobble=.036*Math.sin(t*7+Math.sin(a*2))+.014*Math.sin(19*t+a);
      const r=.0185+.005*(2*t-1)**2;
      p.push(r*Math.sin(a+wobble),.437+t*.397,Z+.01*Math.sin(Math.PI*t)*smooth(t/.16)*smooth((1-t)/.16)+r*Math.cos(a+wobble));
      const color=C(0xb26e39).lerp(C(0xe7ae65),.5+.32*Math.sin(a*9)+.15*Math.sin(a*19+2*t));
      color.multiplyScalar((.89+.11*Math.sin(t*Math.PI))*(j%11===0?.74:1));
      c.push(...color.toArray());
      const v=i*n+j,w=i*n+(j+1)%n;
      if(i)ix.push(v-n,w-n,w,v-n,w,v);
    }
    surface(p,ix,c,ash);
  }
  band(.468,.012,.025,red);band(.48,.005,.024,brass);
  band(.783,.006,.024,rust);band(.797,.012,.025,red);
  band(.832,.048,.026,red);band(.811,.008,.027,brass);
  band(.85,.009,.028,rust);
  rod([0,.831,Z-.029],[0,.831,Z+.029],.0058,worn);
  // Split red enamel D socket and turned elm cross grip.
  for(const s of [-1,1]){
    const pts=[[.009,.85],[.03,.865],[.058,.895],[.076,.926],[.08,.954],[.08,.979]].map(([x,y])=>[s*x,y,Z]);
    const arm=curve(pts,.0115,red,24,14);
    arm.geometry.translate(0,0,-Z);arm.geometry.scale(.84,1,1.29);arm.geometry.translate(0,0,Z);
    const axle=(a,b,r,m,n=20)=>rod([a*s,.979,Z],[b*s,.979,Z],r,m,n);
    axle(.058,.068,.0225,brass);axle(.068,.088,.024,red);
    axle(.087,.092,.016,dark);axle(.092,.096,.009,brass,6);
    axle(.048,.053,.020,honey);
  }
  const grip=turn([[-.063,0],[-.063,.021],[-.055,.021],[-.046,.019],[-.028,.020],[0,.021],
    [.028,.020],[.046,.019],[.055,.021],[.063,.021],[.063,0]],0,0,teak);
  grip.rotation.z=Math.PI/2;grip.position.set(0,.979,Z);
  const center=new THREE.Box3().setFromObject(root,true).getCenter(new THREE.Vector3());
  for(const o of root.children) {o.position.x-=center.x;o.position.z-=center.z;}
  return root;
}
