import * as THREE from 'three';

// 4 m factory bay, 4 m high at the west jamb. The .35 m brickwork is centered on Z=0.
// Coursing ends flush at X=+/-2. Leave space below the breach for the fallen masonry.
export const view = [.48,.30,1];

export function createProp() {
  let seed = 620062;
  function rnd(a=0,b=1) {
    seed = (Math.imul(1664525,seed)+1013904223) >>> 0;
    return a+(b-a)*seed/4294967296;
  }
  const pick = list => list[Math.floor(rnd(0,list.length))];
  const pi = Math.PI, sin = Math.sin, cos = Math.cos;
  const root = new THREE.Group(), batches = [];
  function material(name,roughness=.86,metalness=0,options={}) {
    const mat = new THREE.MeshStandardMaterial({name,roughness,metalness,vertexColors:true,...options});
    const batch = {mat, pos:[], colors:[]};
    batches.push(batch);
    return batch;
  }
  function finish() {
    for (const {mat,pos,colors} of batches) {
      if (!pos.length) continue;
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos,3));
      geo.setAttribute('color', new THREE.Float32BufferAttribute(colors,3));
      geo.computeVertexNormals();
      const obj = new THREE.Mesh(geo,mat);
      obj.name = mat.name;
      root.add(obj);
    }
    return root;
  }
  let frame = new THREE.Matrix4();
  function at(x,y,z,rx,ry,rz,build) {
    const old = frame;
    frame = old.clone().multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')).setPosition(x,y,z));
    build();
    frame = old;
  }
  function face(mat,col,points) {
    const v = points.map(p=>new THREE.Vector3(...p).applyMatrix4(frame));
    const c = new THREE.Color(col);
    for(let i=2; i<v.length; i++) {
      for(const p of [v[0],v[i-1],v[i]]) {
        mat.pos.push(p.x,p.y,p.z);
        mat.colors.push(c.r,c.g,c.b);
      }
    }
  }
  // Extrude a convex profile. Trim each arris and inset both end faces for a soft worn edge.
  function slab(points,z,d,b,m,c,trim=true) {
    if(points.reduce((s,p,i,a)=>s+p[0]*a[(i+1)%a.length][1]-p[1]*a[(i+1)%a.length][0],0)<0)
      points=points.slice().reverse();
    b=Math.min(b,d*.32);
    const body=[], cap=[];
    for (let i=0;i<points.length;i++) {
      const p=points[i], prev=points[(i+points.length-1)%points.length], next=points[(i+1)%points.length];
      const unit=q=>{
        const h=Math.hypot(q[0]-p[0],q[1]-p[1]);
        return [(q[0]-p[0])/h,(q[1]-p[1])/h,h];
      };
      const u=unit(prev), v=unit(next);
      const r=Math.min(b,u[2]*.2,v[2]*.2);
      for(const vec of (trim&&r>0?[u,v]:[[0,0]])){
        const x=p[0]+r*vec[0], y=p[1]+r*vec[1];
        body.push([x,y]);
        cap.push([x+r*(u[0]+v[0])*.75,y+r*(u[1]+v[1])*.75]);
      }
    }
    const rings = b ? [[cap,-d/2],[body,-d/2+b],[body,d/2-b],[cap,d/2]] : [[body,-d/2],[body,d/2]];
    const layers = rings.map(([pts,dz])=>pts.map(([x,y])=>[x,y,z+dz]));
    face(m,c,layers[0].slice().reverse());
    face(m,c,layers[layers.length-1]);
    for(let k=1;k<layers.length;k++){
      const low=layers[k-1], high=layers[k];
      for(let i=0;i<body.length;i++){
        const j=(i+1)%body.length;
        face(m,c,[low[i],low[j],high[j],high[i]]);
      }
    }
  }
  function block(x,y,z,w,h,d,b,m,c) {
    slab([[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]],z,d,b,m,c);
  }
  function bar(x1,y1,x2,y2,z,w,d,b,m,c) {
    at((x1+x2)/2,(y1+y2)/2,z,0,0,Math.atan2(y2-y1,x2-x1),()=>{
      block(0,0,0,Math.hypot(x2-x1,y2-y1),w,d,b,m,c);
    });
  }
  function boss(x,y,z,r,d,b,m,c,n=8) {
    slab(Array.from({length:n},(_,i)=>[x+r*cos(2*pi*i/n),y+r*sin(2*pi*i/n)]),z,d,b,m,c,false);
  }

  root.name='Breached factory light bay';
  const clay=material('Kiln fired red brick'), lime=material('Warm grey lime bedding',.98);
  const chip=material('Fresh split clay and lime inclusions',.97);
  const stone=material('Buff dressed limestone'), foot=material('Damp basalt footing');
  const enamel=material('Petrol green window enamel',.43,.39);
  const iron=material('Weathered iron fastenings',.54,.56), rust=material('Oxide blooms',.79,.22);
  const glass=material('Pale wavy cylinder glass',.22,.17,{transparent:true,opacity:.68,side:THREE.DoubleSide,depthWrite:false});
  const glint=material('Window glints',.29,.24,{side:THREE.DoubleSide});
  const reds=[0xa7543c,0xb4583c,0xa8543c,0xae593f,0xb96648,0x9b4938,0x9d4f40,0x9a4934];
  const ochres=[0xc2ab88,0xcab393,0xcfb590,0xb9a381];
  const bed=0x998e7f, teal=0x255052, patina=0x376767, burnt=0x8e5239;
  const w=-.86, spring=2.56, radius=.70;
  const west=[.95,.79,.62,.68,.38,.24,.12,.17,.04,.095,.02,.135,.27,.39,.27,.25,.45,.37,.28,.27,.08,-.07,-.15,-.20,-.40];
  const east=[1.10,1.24,1.27,1.48,1.54,1.61,1.54,1.67,1.74,1.85];
  function course(j,L,R,broken=0) {
    if(R-L<.07)return;
    const y=(j+.5)*.16;
    const margins=[L+(broken<0?.075:.017),R-(broken>0?.075:.017)];
    if(margins[1]-margins[0]>.035)block((margins[0]+margins[1])/2,y,0,margins[1]-margins[0],.16,.316,0,lime,bed);
    let x=L;
    while (R-x>.045) {
      const len=j<2?.58:.345;
      let end=Math.floor((x+2+.105)/len+(j%2)/2+1)*len-(j%2)*len/2-2;
      if(end>R-.115)end=R;
      const a=x===-2?x:x+.006, b=end===2?end:end-.006;
      const brokenEnd=(x===L&&broken<0)||(end===R&&broken>0);
      const t=brokenEnd?Math.min((b-a)*.46,rnd(.038,.145)):0;
      const k=t*rnd(.16,.65);
      const split=rnd()>.5;
      let poly=[[a,-.073],[b,-.073],[b,.073],[a,.073]];
      if(brokenEnd){
        poly=[[a,-.073],[b-(split?t:k),-.073],[b,rnd(-.03,.03)],[b-(split?k:t),.073],[a,.073]];
        if(broken<0)poly=poly.map(([u,v])=>[a+b-u,v]);
      }
      const depth=j<2?.389:rnd(.342,.354);
      at(0,y,rnd(-.002,.002),0,0,0,()=>{
        slab(poly,0,depth,rnd(.006,.010),j<2?foot:clay,j<2?pick([0x736d64,0x786e60,0x797166]):pick(reds));
        if(brokenEnd&&j>1&&rnd()>.57) {
          const u=broken>0?b-t*.7:a+t*.7;
          for(const side of [1,-1]){
            const p=(x0,y0)=>[x0,y0,side*(depth/2+.0007)];
            const pts=[p(u,rnd(-.05,-.02)),p(u-rnd(.018,.04)*broken,rnd(-.02,.03)),p(u+.007*broken,rnd(.032,.058))];
            face(chip,pick([0xdb8a60,0xca704c,0xc48665]),side*broken>0?pts.reverse():pts);
          }
        }
      });
      x=end;
    }
  }
  for(let row=0;row<25;row++) {
    const y=row*.16;
    if (row>=6&&row<22) {
      const span=row<16?radius:Math.sqrt(Math.max(0,.858**2-(y-spring)**2));
      course(row,-2,w-span);
      course(row,w+span,west[row],1);
    } else course(row,-2,west[row],1);
    if(row<east.length) course(row,east[row],2,-1);
  }
  // Dressed sill, projecting cornice and two surviving courses of the string band.
  block(w,.952,0,1.75,.149,.49,.019,stone,0xd1b997);
  block(w,.853,0,1.65,.062,.416,.009,stone,0xbba585);
  for(const x of [-1.49,-.23]){
    block(x,.765,0,.183,.14,.406,.015,stone,0xb8a07e);
    block(x,.696,0,.133,.084,.376,.008,stone,0xab9477);
  }
  for(const s of [1,-1]){
    block(-1.154,3.781,s*.187,1.69,.084,.06,.01,stone,0xb49e7d);
    for(let i=0;i<7;i++) block(-1.88+i*.218,3.649,s*.179,.13,.131,.064,.01,clay,pick(reds));
    for(let i=0;i<3;i++) block(-1.739+.531*i,3.921,s*.19,.522,.154,.085,.012,stone,pick(ochres));
  }
  function arc(a,b,r,R,z,depth,bevel,mat,tint) {
    const p=(a,r)=>[w+cos(a)*r,spring+sin(a)*r];
    slab([p(a,r),p(a,R),p(b,R),p(b,r)],z,depth,bevel,mat,tint);
  }
  for(let i=0;i<17;i++) {
    const a=i*pi/17,b=(i+1)*pi/17, key=i===8;
    arc(a,b,.71,.93,0,.373,0,lime,bed);
    arc(a+.007,b-.007,key?.633:radius,key?1.022:.944,0,key?.478:.409,.008,key?stone:clay,key?0xdbc4a0:pick([0xc06849,0xbb593d,0xb64f36,0xc66544]));
    arc(a,b,.613,.695,0,.134,.004,enamel,teal);
    arc(a,b,.61,.632,.065,.027,0,enamel,patina);
  }
  // Cast frame and the cast fanlight over an asymmetric break in the lower lights.
  for(const side of [-1,1]){
    const x=w+side*.669;
    block(x,1.795,0,.084,1.575,.125,.009,enamel,teal);
    block(x-side*.035,1.795,.066,.02,1.556,.021,.004,enamel,patina);
    block(x,spring,0,.208,.115,.44,.012,stone,0xcbb28a);
  }
  block(w,spring,0,1.308,.075,.143,.009,enamel,teal);
  block(w,spring+.026,.076,1.303,.017,.018,.003,enamel,patina);
  block(w,1.055,0,1.30,.071,.142,.009,enamel,teal);
  function pane(pts,tint) {
    face(glass,tint,pts.map(([x,y])=>[x,y,-.011]));
  }
  for(let i=0;i<6;i++){
    const a=i*pi/6,b=a+pi/6;
    if(i!==1) pane([[w,spring],...Array.from({length:5},(_,j)=>[w+.618*cos(a+j*pi/24),spring+.618*sin(a+j*pi/24)])],i%2?0x6e969c:0x86aab0);
    if(i)bar(w,spring,w+.628*cos(a),spring+.628*sin(a),0,.026,.054,.004,enamel,teal);
  }
  boss(w,spring+.012,.02,.104,.132,.008,enamel,teal,12);
  boss(w,spring+.012,.092,.059,.032,.005,iron,0xb38b56);
  const start=w-.626;
  for(let i=1;i<=3;i++) {
    const x=start+i*.313;
    if (i===3) {
      bar(x,1.066,x,1.61,0,.029,.062,.004,enamel,teal);
      bar(x,2.53,x-.006,2.06,0,.029,.062,.004,enamel,teal);
      bar(x-.006,2.06,x+.033,1.909,0,.029,.062,.004,rust,burnt);
    } else block(x,1.80,0,.034,1.479,.065,.004,enamel,teal);
  }
  for(let i=1;i<4;i++)block(w,1.08+i*.36,0,1.26,.036,.067,.004,enamel,teal);
  for(let j=0;j<4;j++)for(let i=0;i<4;i++){
    const x=start+.313*i, y=1.08+.36*j, a=x+.313,b=y+.36;
    const tint=pick([0x78a2af,0x61929e,0x8cb0b3,0x6e99a5]);
    if(j===2 && i===3) pane([[a,y],[a,b],[a-.107,b],[a-.061,y+.23],[a-.096,y+.133]],tint);
    else if(j===2 && i===2) pane([[x,y],[x+.119,y],[x+.057,y+.18],[x+.115,b],[x,b]],tint);
    else if(j===1 && i>=2) pane([[x,y],[a,y],[a,y+.137],[x+.189,y+.083],[x+.067,y+.222],[x,y+.19]],tint);
    else if(j===0&&i===1)pane([[x,y],[x+.065,y],[x+.14,y+.28],[a,b],[x,b]],tint);
    else {
      pane([[x,y],[a,y],[a,b],[x,b]],tint);
      if((i+j)%3===0)face(glint,0xb5cdd0,[[x+.028,y+.245,-.008],[x+.13,y+.326,-.008],[x+.084,y+.326,-.008]]);
    }
  }
  // Forged wall anchors, keyed with square washers.
  function anchor(x,y) {
    for(const s of [-1,1])at(x,y,s*.183,0,s===1?0:pi,0,()=>{
      block(0,0,0,.115,.395,.04,.009,iron,0x485353);
      block(0,0,.022,.184,.157,.035,.009,rust,0x85503e);
      boss(0,0,.051,.064,.036,.004,iron,0x65574b,6);
      boss(0,0,.078,.031,.024,.004,iron,0xa67b51,8);
      for(const v of [-.153,.153])boss(0,v,.026,.018,.018,.004,iron,0x967958);
    });
  }
  anchor(-1.79,1.68); anchor(1.805,.717);
  // Narrow seams where the sill fractured and the lower bond let go.
  for (const side of [-1,1]){
    function fissure(points,z){
      for (let i=1;i<points.length;i++){
        const [x1,y1]=points[i-1], [x2,y2]=points[i];
        bar(x1,y1,x2,y2,side*z,.018-i*.001,.014,0,chip,0x673b32);
      }
    }
    fissure([[.27,.88],[.18,.847],[.208,.80],[.074,.739],[.097,.68],[-.04,.598],[-.027,.532],[-.116,.48],[-.102,.389]],.175);
    fissure([[.208,.80],[.254,.73],[.348,.647]],.175);
    fissure([[-.115,1.026],[-.128,.963],[-.101,.943],[-.163,.881]],.244);
    for (let i=1;i<=3;i++){
      boss(start+i*.313,spring,side*.075,.017,.018,.002,iron,0xa17c52);
      boss(start+i*.313,1.055,side*.072,.014,.015,.002,iron,0xa17c52);
    }
  }
  // Slipped blocks stand proud of the breach. Chips lie both sides of its foot.
  function fragment(x,z,y,w,h,d,ry,rz,rx,tint) {
    at(x,y,z,rx,ry,rz,()=>slab([[-.51*w,-.43*h],[.41*w,-.49*h],[.5*w,.136*h],[.343*w,.456*h],[-.426*w,.5*h]],0,d,.008,clay,tint));
  }
  const falls=[
    [.45,.07,.118,.414,.168,.28,.23,-.088,.032],[.88,.02,.105,.32,.16,.30,-.42,-.164,.026],
    [1.07,.29,.119,.36,.164,.19,.36,-.29,.015],[.65,.14,.292,.385,.18,.28,.02,-.274,.09],
    [.35,.352,.145,.348,.161,.23,.28,.446,.022],[.565,.41,.085,.236,.14,.183,-.31,-.153,0],
    [1.29,-.25,.101,.331,.151,.194,.33,.128,.09],[.215,-.286,.112,.282,.14,.178,-.4,.185,.124],
    [1.194,.09,.276,.30,.156,.195,-.20,.41,.21],[.893,.247,.282,.311,.165,.24,.28,-.15,.12],
    [.78,.038,.433,.331,.151,.24,.18,-.28,.09],[.33,.05,.965,.314,.15,.237,.32,-.615,.045],
    [1.674,-.022,1.288,.296,.14,.229,-.19,.738,-.17]
  ];
  for (const args of falls) fragment(...args,pick(reds));
  for (let i=0;i<36;i++){
    const s=rnd(.032,.119);
    fragment(rnd(-.25,1.92),pick([-1,1])*rnd(.24,.594),s*.356,s,s*.6,s*.77,rnd(-2,2),rnd(-.17,.17),0,pick([...reds,...ochres]));
  }
  return finish();
}
