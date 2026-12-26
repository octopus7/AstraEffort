import * as T from 'three';

export const view = [.785, 1.065, .843];

export function createProp() {
  const root = new T.Group();
  root.name = 'M060 • Overturned field hauler';
  const paint = {};
  function mat(k, color, roughness=.76, metalness=.12) {
    const m = new T.MeshStandardMaterial({color,roughness,metalness});
    m.name = k;
    paint[k] = m;
  }

  mat('field',0x687653); mat('sun',0x889264); mat('shadow',0x404b38);
  mat('loden',0x505e42); mat('dark',0x2c3732);
  mat('wheel',0x23292b,.94,0); mat('tread',0x353936,.96,0);
  mat('dust',0x514e42,.91,0); mat('rim',0x737d58,.57,.28);
  mat('frame',0x303b40,.63,.41); mat('iron',0x4f5c5d,.6,.46);
  mat('alloy',0x96a499,.49,.49); mat('edge',0xc3c5ab,.53,.36);
  mat('void',0x151e21,.94,.01); mat('char',0x232e33,.74,.26);
  mat('oxide',0x9c5736,.74,.23); mat('umber',0x634435,.85,.15);
  mat('glass',0x284c5a,.23,.4); mat('blue',0x447688,.26,.41);
  mat('shine',0x85adb2,.23,.41); mat('lamp',0xffe8aa,.24,.25);
  mat('amber',0xf39833,.4,.18); mat('red',0xbe4330,.43,.23);
  mat('ivory',0xe8dbb2); mat('canvas',0x908354,.96,.01);
  mat('fold',0x776d47,.94,.02); mat('cloth',0xb3a16c,.91,.02);
  mat('strap',0x453f32); mat('wood',0xa77949,.88,.01);
  mat('slat',0xc79a5c,.84,.01); mat('board',0x78563a);
  const V=(a)=>new T.Vector3(...a), PI=Math.PI, TAU=2*PI;
  const x=[1,0,0], y=[0,1,0], z=[0,0,1], sides=[-1,1];
  const add=(a,b)=>a.map((v,i)=>v+b[i]), mul=(a,k)=>a.map(v=>v*k);
  const sub=(a,b)=>add(a,mul(b,-1)), mid=(a,b)=>mul(add(a,b),.5);
  const cross=(a,b)=>V(a).cross(V(b)).toArray();
  const unit=a=>V(a).normalize().toArray();
  const dot=(a,b)=>V(a).dot(V(b));
  const point=(p,v,h)=>add(p,mul(v,h));
  const turn=(angles)=>{const e=new T.Euler(...angles); return p=>V(p).applyEuler(e).toArray();};
  const offset=(p,r)=>{const f=r?turn(r):v=>v; return q=>add(p,f(q));};
  // Work in an upright vehicle frame. The port side at x=-1.24 rests on the ground.
  let title, surfaces=new Map(), pose=v=>v;
  // The port-side wheel caps and fittings are pressed inward at the contact plane.
  const impact=([a,b,d])=>[a < -1.179 ? -1.179+(a+1.179)*(.061/.16) : a,b,d];
  function section(next, transform=impact) {
    if (surfaces.size) {
      const group=new T.Group(); group.name=title;
      for (const [k,positions] of surfaces) {
        const geo=new T.BufferGeometry(), uv=[];
        const pos=new T.Float32BufferAttribute(positions,3);
        geo.setAttribute('position',pos);
        geo.computeVertexNormals();
        const n=geo.attributes.normal;
        for (let i=0;i<pos.count;i++){
          const a=Math.abs(n.getX(i)),b=Math.abs(n.getY(i)),c=Math.abs(n.getZ(i));
          if (a>=b && a>=c) uv.push(pos.getZ(i),pos.getY(i));
          else if (b>=c) uv.push(pos.getX(i),pos.getZ(i));
          else uv.push(pos.getX(i),pos.getY(i));
        }
        geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
        const mesh=new T.Mesh(geo,paint[k]); mesh.name=title+' / '+k; group.add(mesh);
      }
      root.add(group); surfaces.clear();
    }
    title=next;
    pose=transform;
  }
  function face(k,pts,normal) {
    if (!surfaces.has(k)) surfaces.set(k,[]);
    const list=surfaces.get(k);
    for (let i=2;i<pts.length;i++) {
      let a=pts[0],b=pts[i-1],c=pts[i];
      const n=cross(sub(b,a),sub(c,a));
      if (dot(n,n)<1e-16) continue;
      if (normal && dot(n,normal)<0) [b,c]=[c,b];
      list.push(...pose(a),...pose(b),...pose(c));
    }
  }
  function solid(k,rings,center) {
    const top=rings.at(-1),bottom=rings[0];
    for (const a of [top,bottom]) face(k,a,sub(a[0],center));
    for (let j=1;j<rings.length;j++) {
      const a=rings[j-1],b=rings[j];
      for (let i=0;i<a.length;i++){
        const h=(i+1)%a.length;
        face(k,[a[i],a[h],b[h],b[i]],sub(mid(a[i],b[h]),center));
      }
    }
  }
  function box(k,p,size,bev=0,rotation) {
    const [w,h,d]=mul(size,.5),tr=offset(p,rotation);
    const b=Math.min(bev,.84*w,.84*h,.84*d);
    function layer(Y,W,D,r) {
      return (r?[[-W+r,-D],[W-r,-D],[W,-D+r],[W,D-r],[W-r,D],[-W+r,D],[-W,D-r],[-W,-D+r]]:
        [[-W,-D],[W,-D],[W,D],[-W,D]]).map(([X,Z])=>tr([X,Y,Z]));
    }
    const rings=sides.map(s=>layer(s*(h-b),w,d,b));
    if (b) {
      rings.unshift(layer(-h,w-b,d-b,b*.13));
      rings.push(layer(h,w-b,d-b,b*.13));
    }
    solid(k,rings,p);
  }
  function basis(a,b,ref) {
    const dir=unit(sub(b,a));
    let u=cross(dir,ref||x);
    if (dot(u,u)<.001) u=cross(dir,z);
    u=unit(u);
    return [unit(cross(u,dir)),u];
  }
  function beam(k,a,b,w,d=w,ref) {
    const [v,u]=basis(a,b,ref);
    const rings=[a,b].map(p=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([s,t])=>point(point(p,v,w*s*.5),u,d*t*.5)));
    solid(k,rings,mid(a,b));
  }
  function bar(k,a,b,r,segments=8,rEnd=r) {
    const [u,v]=basis(a,b);
    const rings=[a,b].map((p,j)=>Array.from({length:segments},(_,i)=>{
      const t=(i+.5)*TAU/segments, radius=j?rEnd:r;
      return point(point(p,u,radius*Math.cos(t)),v,radius*Math.sin(t));
    }));
    solid(k,rings,mid(a,b));
  }
  const tube=(k,a,b,r,n=8)=>bar(k,a,b,r,n);
  function path(k,pts,r,segments=7) {
    for(let i=1;i<pts.length;i++) {
      const a=pts[i-1],b=pts[i],v=unit(sub(b,a));
      tube(k,point(a,v,-r*.28),point(b,v,r*.28),r,segments);
    }
  }
  // Thin sheet with cut edges. Supplied normal sets its thickness and outward face.
  function sheet(k,pts,normal,thickness=.026,inside=k) {
    const back=pts.map(p=>point(p,normal,-thickness));
    const [v,u]=basis([0,0,0],normal);
    const poly=pts.map(p=>new T.Vector2(dot(p,v),dot(p,u)));
    const triangles=T.ShapeUtils.triangulateShape(poly,[]);
    for (const tri of triangles) {
      face(k,tri.map(i=>pts[i]),normal);
      face(inside,tri.map(i=>back[i]),mul(normal,-1));
    }
    const sign=T.ShapeUtils.isClockWise(poly)?-1:1;
    for(let i=0;i<pts.length;i++) {
      const j=(i+1)%pts.length;
      face(inside,[pts[i],back[i],back[j],pts[j]],mul(cross(sub(pts[j],pts[i]),normal),sign));
    }
  }
  const sideSheet=(k,X,yz,t=.025,inside=k)=>sheet(k,yz.map(([Y,Z])=>[X,Y,Z]),[Math.sign(X),0,0],t,inside);
  const pinX=(k,X,Y,Z,h,r,n=8)=>bar(k,[X-h*.5,Y,Z],[X+h*.5,Y,Z],r,n);
  const pinY=(k,X,Y,Z,h,r,n=8)=>bar(k,[X,Y-h*.5,Z],[X,Y+h*.5,Z],r,n);
  const pinZ=(k,X,Y,Z,h,r,n=8)=>bar(k,[X,Y,Z-h*.5],[X,Y,Z+h*.5],r,n);

  const axles=[2.27,-1.48,-2.86], R=.625;
  for (let i=0;i<3;i++) {
    section(['Steered wheels','Tandem lead wheels','Tandem trailing wheels'][i]);
    const Z=axles[i];
    for (const s of sides) {
      const X=s*1.007, Y=R, t0=i*.2+s*.1;
      const profile=[[-.214,.322],[-.231,.37],[-.232,.48],[-.191,.547],[-.14,.582],[.14,.582],[.191,.547],[.232,.48],[.231,.37],[.214,.322]];
      const radial=(dx,r,t)=>[X+dx,Y+r*Math.cos(t),Z+r*Math.sin(t)];
      for(let j=0;j<20;j++) {
        const a=j*TAU/20+t0,b=a+TAU/20;
        for(let k=1;k<profile.length;k++) {
          const from=profile[k-1],to=profile[k];
          face(k==5?'void':'wheel',[radial(...from,a),radial(...from,b),radial(...to,b),radial(...to,a)]);
        }
        for (const h of sides) {
          const theta=a+h*.048;
          const dx=.103*h;
          const tread=offset(radial(dx,.579,theta),[theta,h*.31,0]);
          const layers=[[-.033,.225,.159],[.045,.203,.119]].map(([dy,w,d])=>
            [[-1,-1],[-1,1],[1,1],[1,-1]].map(([u,v])=>tread([u*w/2,dy,v*d/2])));
          solid((j+3*i+h)%9===0?'dust':'tread',layers,tread([0,0,0]));
        }
      }
      const hub=(col,dx,w,r,n=16)=>pinX(col,X+s*dx,Y,Z,w,r,n);
      hub('shadow',-.026,.501,.344);
      hub('iron',-.232,.043,.232,10);
      hub('rim',.204,.052,.342);
      hub('char',.232,.018,.283);
      hub('loden',.24,.028,.232,12);
      hub('field',.262,.052,.147,10);
      hub('iron',.297,.039,.106,8);
      hub('shadow',.321,.022,.068,8);
      for(let j=0;j<8;j++) {
        const a=j*PI/4+t0;
        pinX(j===i?'oxide':'alloy',X+s*.264,Y+.186*Math.cos(a),Z+.186*Math.sin(a),.039,.025,6);
      }
      for (let j=0;j<4;j++) {
        const a=j*PI/2+t0+.15;
        box(j==1?'ivory':'dust',radial(s*.232,.421,a),[.008,.024,.07],0,[a,0,0]);
      }
    }
  }
  section('Ladder frame and crossmembers');
  for (const s of sides) {
    for (const dy of [-.113,.113]) box('iron',[s*.54,1.056+dy,.02],[.183,.039,7.24]);
    box('frame',[s*.54,1.06,.02],[.108,.23,7.24]);
    for (let j=0;j<10;j++) pinY(j%3?'alloy':'oxide',s*.54,.91,-3.37+j*.746,.035,.036,6);
  }
  for(const Z of [-3.48,-2.29,-.79,.11,1.25,2.81,3.46]) {
    box('frame',[0,1.07,Z],[1.04,.18,.14]);
    box('iron',[0,.97,Z],[1.12,.03,.18]);
  }
  for(const s of sides) beam('iron',[.51*s,1.011,-.65],[-.51*s,1.011,.98],.085,.087);
  section('Live axles and spring packs');
  axles.forEach((Z,i)=>{
    pinX('char',0,R,Z,1.88,.121,10);
    pinX('iron',0,R,Z,.57,.171,10);
    pinX('char',0,R,Z,.373,.234,12);
    pinY('iron',0,.452,Z,.109,.191,10);
    pinY('frame',0,.39,Z,.052,.145,10);
    pinY('alloy',0,.354,Z,.028,.055,6);
    for (const s of sides) {
      const X=.625*s;
      pinX('iron',s*.76,R,Z,.126,.176,10);
      box('frame',[X,.721,Z],[.165,.174,.325]);
      box('iron',[X,.498,Z],[.167,.05,.32]);
      for (const j of [-1,1]) {
        const len=i?.585:.864;
        box('shadow',[X,.961,Z+len*j],[.157,.19,.109]);
        for(let n=0;n<3;n++) beam(n===1?'iron':'frame',[X,.78+.042*n,Z],[X,.917+.04*n,Z+j*(len-.056*(2-n))],.111,.037);
        pinY('alloy',X,.651,Z+j*.123,.349,.025,6);
      }
      bar('shadow',[X*.64,.603,Z-.13],[X*.76,.959,Z-.486],.052,8);
      bar('oxide',[X*.64,.603,Z-.13],[X*.69,.759,Z-.281],.069,8);
    }
  });
  section('Propeller shaft and gearbox');
  for(const [a,b] of [[-2.78,-1.49],[-1.44,.62],[.73,2.16]]) {
    const p=[0,R,a],q=[0,b===.62?.702:R,b];
    bar('iron',p,q,.088);
    for (const k of [.168,.292]) {
      for(const j of [k,1-k]) {
        const v=point(p,sub(q,p),j);
        pinZ(k===.168?'frame':'alloy',...v,.071,k===.168?.12:.1);
      }
    }
  }
  box('frame',[.06,.784,.633],[.529,.395,.643],.075);
  box('iron',[.06,.582,.633],[.463,.077,.535],.039);
  for(let i=0;i<5;i++) box('char',[-.084+i*.074,.541,.613],[.037,.043,.391]);
  box('frame',[0,.866,2.783],[.816,.423,1.534],.097);
  box('char',[0,.725,3.027],[.738,.323,.841],.061);
  box('iron',[0,.543,3.027],[.616,.116,.671],.042);
  for(let i=0;i<6;i++) box('frame',[0,.475,2.794+i*.093],[.536,.043,.047]);
  for(const s of sides) {
    beam('iron',[s*.451,.927,3.417],[s*.391,.558,2.773],.086,.069);
    box('shadow',[s*.444,.796,1.749],[.142,.236,.676]);
  }
  section('Saddles, tank and equipment locker');
  box('loden',[.905,.849,.145],[.53,.667,1.476],.117);
  for (const Z of [-.322,.561]) {
    box('frame',[.916,.843,Z],[.56,.708,.097],.04);
    box('alloy',[.944,.483,Z],[.222,.033,.113]);
    beam('iron',[.542,1.13,Z],[.937,1.214,Z],.156,.144);
  }
  pinX('iron',1.173,.933,.155,.047,.115);
  pinX('char',1.201,.933,.155,.034,.086);
  box('alloy',[1.224,.927,.154],[.028,.045,.137]);
  for (const dz of [-.118,.152,.374]) box('sun',[.987,.515,dz],[.189,.023,.022],0,[0,.22,0]);
  box('shadow',[-.941,.889,.167],[.551,.6,1.721],.043);
  for (const Z of [-.244,.581]) {
    box('field',[-1.212,.891,Z],[.037,.524,.78]);
    for (let j=0;j<3;j++) box('dark',[-1.231,.763+j*.079,Z],[.015,.036,.563]);
    box('iron',[-.931,.588,Z],[.36,.037,.647]);
  }
  section('Heat-stained exhaust and lines');
  path('umber',[[.321,.735,2.43],[.328,.812,1.296],[.36,.775,.662],[.348,.735,-.473],[.38,.868,-1.106],[.393,.908,-2.682],[.365,.812,-3.376],[.81,.729,-3.633]],.051);
  pinZ('iron',.348,.756,.14,1.003,.116,10);
  for(const Z of [-.249,.473]) pinZ('oxide',.348,.756,Z,.063,.133,10);
  path('oxide',[[.72,.745,-3.58],[.999,.673,-3.733]],.074);
  bar('void',[.995,.673,-3.733],[1.023,.666,-3.747],.058);
  for (let j=0;j<2;j++) {
    const X=-.325-j*.083;
    path(j?'oxide':'iron',[[X,.913,-2.918],[X,.841,-2.032],[X,.883,-1.416],[X,.641,-.674],[X,.677,.17],[X,.861,1.22],[X,.806,2.34]],.026,5);
  }
  section('Cab armor and pressed steel roof');
  function shell(k,layers) {
    const rings=layers.map(([Y,w,a,b,r])=>[[-w+r,a],[w-r,a],[w,a+r],[w,b-r],[w-r,b],[-w+r,b],[-w,b-r],[-w,a+r]].map(([X,Z])=>[X,Y,Z]));
    solid(k,rings,[0,(layers[0][0]+layers.at(-1)[0])*.5,(layers[0][2]+layers[0][3])*.5]);
  }
  shell('field',[[1.28,1.021,1.19,2.642,.096],[1.405,1.137,1.122,2.689,.107],[1.854,1.137,1.122,2.689,.107],[2.687,1.137,1.122,2.475,.107],[2.757,1.062,1.16,2.396,.094]]);
  shell('loden',[[2.685,1.155,1.104,2.519,.123],[2.75,1.183,1.061,2.524,.114],[2.836,1.121,1.126,2.451,.15]]);
  for(let i=-3;i<=3;i++) box('field',[i*.291,2.832,1.768],[.1,.043,1.014]);
  box('dark',[.338,2.865,1.759],[.925,.067,.87],.029,[0,.048,0]);
  box('field',[.338,2.899,1.759],[.86,.064,.817],.03,[0,.048,0]);
  for(const X of [.146,.543]) box('shadow',[X,2.929,1.367],[.17,.081,.089]);
  path('alloy',[[.225,2.918,2.024],[.225,2.976,2.024],[.426,2.976,2.024],[.426,2.918,2.024]],.02);
  shell('loden',[[.989,.756,2.484,3.55,.122],[1.157,.783,2.43,3.639,.123],[1.674,.783,2.43,3.639,.089],[1.779,.731,2.51,3.608,.062]]);
  shell('field',[[1.738,.804,2.577,3.658,.069],[1.804,.81,2.577,3.66,.069],[1.866,.734,2.577,3.596,.067]]);
  box('sun',[0,1.866,3.087],[.099,.039,.874]);
  for(const s of sides) {
    for(let i=0;i<6;i++) box('shadow',[s*.422,1.868,2.82+i*.081],[.339,.023,.042]);
    box('iron',[s*.788,1.711,3.383],[.046,.189,.067]);
    for(let i=0;i<6;i++) box('dark',[s*.788,1.561,2.859+i*.072],[.027,.209,.033],0,[.245,0,0]);
  }
  section('Divided windscreen and shattered glass');
  const glassPt=(X,Y,q=0)=>[X,Y,2.689-(Y-1.854)*.257+q];
  for(const s of sides) {
    const pane=(c,u,v,t)=>face(c,[[.044+u,1.918+v],[1.004-u,1.918+v],[.993-u,2.619-v],[.928-u,2.661-v],[.044+u,2.661-v]].map(([X,Y])=>glassPt(s*X,Y,t)),[0,.257,1]);
    pane('void',0,0,.009); pane(s==1?'blue':'glass',.044,.045,.015);
    const shard=(k,coords,t=.02)=>face(k,coords.map(([X,Y])=>glassPt(X*s,Y,t)),[0,.257,1]);
    shard(s==1?'glass':'blue',[[.097,2.529],[.946,2.13],[.946,1.977],[.097,1.977]]);
    shard('shine',[[.193,2.6],[.449,2.6],[.946,2.391],[.946,2.345]],.023);
    beam('char',glassPt(.141*s,1.908,.047),glassPt(.478*s,2.132,.047),.028);
    beam('void',glassPt(.291*s,2.054,.064),glassPt(.872*s,2.241,.064),.032,.028);
  }
  const hit=glassPt(.627,2.377,.032);
  for(let i=0;i<7;i++) {
    const angle=i*.894,dx=.094*Math.cos(angle),dy=.09*Math.sin(angle);
    const a=glassPt(.627+dx,2.377+dy,.032),b=glassPt(.627+2.48*dx+.043,2.377+2.39*dy-.05,.032);
    beam('shine',hit,a,.014,.009); beam('shine',a,b,.008,.007);
  }
  pinZ('void',hit[0],hit[1],hit[2],.028,.048,7);
  section('Worn convoy stripes and chipped edges');
  for (const X of [.278,.566]) {
    const L=X-.209,R=X+.073;
    face('ivory',[[L,1.872,3.377],[L+.121,1.872,3.377],[R,1.872,3.586],[R-.129,1.872,3.586]],y);
    face('ivory',[[R,1.872,3.586],[R-.129,1.872,3.586],[R-.112,1.805,3.666],[R+.017,1.805,3.666]],z);
    face('loden',[[L+.036,1.877,3.432],[L+.146,1.877,3.477],[L+.048,1.877,3.461]],y);
  }
  for(const s of sides) {
    for(const i of [0,1]) {
      const Z=1.794+.124*i;
      sideSheet('ivory',s*1.198,[[1.559,Z],[1.559,Z+.062],[1.714,Z+.148],[1.714,Z+.085]],.009);
    }
    box('iron',[s*1.201,1.031,3.479],[.043,.067,.24]);
    for(const Z of [3.414,3.547]) pinX('alloy',s*1.218,1.032,Z,.027,.018,6);
    for(let j=0;j<4;j++) {
      const k=2.032+.143*j;
      sideSheet(j%2?'oxide':'edge',s*1.236,[[1.302,k],[1.309,k+.103],[1.329,k+.057]],.018);
    }
  }
  for(const s of sides) {
    section((s===1?'Exposed':'Crushed')+' cab door');
    const door=(k,w,yz,t=.029)=>sideSheet(k,s*w,yz,t);
    door('dark',1.148,[[1.421,1.207],[1.421,2.539],[1.907,2.539],[2.611,2.363],[2.611,1.207]]);
    door('field',1.165,[[1.456,1.238],[1.456,2.502],[1.893,2.502],[2.575,2.334],[2.575,1.238]]);
    door('char',1.179,[[1.893,1.318],[1.893,2.421],[2.521,2.269],[2.521,1.318]]);
    door('glass',1.189,[[1.942,1.364],[1.942,2.372],[2.473,2.237],[2.473,1.364]]);
    door('blue',1.192,[[2.449,1.378],[2.449,2.219],[1.969,2.346],[1.969,2.179]],.004);
    door('shine',1.196,[[2.448,1.517],[2.448,1.732],[2.127,2.311],[2.036,2.332]],.004);
    box('shadow',[s*1.206,2.209,2.05],[.035,.616,.041]);
    box('sun',[s*1.188,1.848,1.861],[.058,.053,1.252]);
    box('shadow',[s*1.17,1.632,1.866],[.026,.249,.727]);
    box('loden',[s*1.183,1.634,1.857],[.026,.187,.674]);
    box('iron',[s*1.19,1.742,1.431],[.088,.074,.195]);
    box('alloy',[s*1.224,1.76,1.417],[.031,.048,.172]);
    for(const Y of [1.51,1.763]) box('rim',[s*1.181,Y,2.487],[.061,.086,.107]);
    for (const Y of [.851,1.08]) {
      box('iron',[s*1.016,Y,1.231],[.421,.077,.412]);
      for(let i=0;i<3;i++) box('alloy',[s*1.196,Y+.038,1.119+i*.095],[.047,.035,.052]);
    }
    for (const Z of [1.046,1.417]) beam('frame',[s*.948,1.341,Z],[s*1.167,.822,Z],.053,.069);
    if(s===1){
      path('iron',[[1.132,1.912,2.515],[1.398,2.008,2.577],[1.433,2.424,2.457],[1.133,2.534,2.419]],.025);
      box('char',[1.451,2.234,2.484],[.196,.371,.098],.041,[-.202,-.21,.099]);
      box('shine',[1.461,2.221,2.435],[.146,.3,.015],0,[-.202,-.21,.099]);
      for(let i=0;i<4;i++) beam(i%2?'sun':'umber',[1.199,1.531+i*.042,1.718+i*.107],[1.199,1.564+i*.041,1.909+i*.084],.009,.016);
    }
  }
  section('Bent front arches and armored radiator');
  for(const s of sides) {
    const arch=[[1.005,1.512],[1.328,1.814],[1.348,2.731],[1.232,3.396],[1.124,3.64]];
    for(let i=1;i<arch.length;i++){
      const a=arch[i-1],b=arch[i];
      beam('field',[s*.977,...a],[s*.977,...b],.505,.084);
      beam('rim',[s*1.192,...a],[s*1.192,...b],.073,.139);
    }
    box('loden',[s*.913,1.204,3.356],[.473,.491,.648],.052);
    box('frame',[s*.91,1.247,3.656],[.44,.375,.108],.035);
    pinZ('char',s*.913,1.25,3.738,.086,.144,12);
    pinZ('alloy',s*.913,1.25,3.783,.04,.124,12);
    pinZ(s===1?'lamp':'void',s*.913,1.25,3.808,.021,.099,12);
    if (s<0) beam('shine',[-1.002,1.24,3.821],[-.892,1.327,3.821],.026,.019);
    box('amber',[s*1.069,1.485,3.614],[.151,.088,.124],.019);
    for(const Q of [-.061,.061]) box('iron',[s*.907+Q,1.253,3.839],[.018,.326,.021]);
  }
  box('char',[0,1.306,3.651],[1.316,.834,.13],.052);
  box('void',[0,1.298,3.723],[1.219,.736,.03]);
  for(let i=-5;i<=5;i++) {
    const u=i===2?-.116:i===3?.052:0;
    box(i===-3?'iron':'rim',[i*.103,1.313,3.751],[.049,.721,.074],0,[0,0,u]);
  }
  for(const Y of [.976,1.646]) box('field',[0,Y,3.779],[1.256,.063,.059]);
  box('iron',[0,1.338,3.778],[1.237,.046,.054]);
  section('Battered bumper and towing eyes');
  box('frame',[0,.793,3.699],[2.423,.351,.292],.058);
  box('iron',[0,.927,3.736],[2.378,.083,.258]);
  box('shadow',[0,.796,3.848],[1.127,.208,.062]);
  box('void',[0,.796,3.883],[.596,.103,.039]);
  for(const s of sides) {
    box('oxide',[s*.813,.74,3.864],[.117,.224,.125]);
    path('oxide',[[s*.813,.719,3.895],[s*.813,.641,3.993],[s*.813,.508,3.956],[s*.813,.513,3.854],[s*.813,.703,3.823]],.036,7);
    for (let i=0;i<2;i++) box(i?'ivory':'amber',[s*(1.126-.125*i),.772,3.853],[.063,.21,.014],0,[0,0,.329*s]);
    for(const Y of [.683,.881]) pinZ('alloy',s*.657,Y,3.858,.043,.033,6);
    box('amber',[s*.887,2.76,2.507],[.179,.082,.08]);
  }
  for (let i=0;i<5;i++) {
    const X=.143*i-.422;
    beam(i%2?'alloy':'oxide',[X,.637,3.832],[X+.097,.665,3.837],.038,.032);
  }

  // Cargo body

  section('Cargo floor and sills');
  for(let i=0;i<8;i++) {
    const Z=.888-i*.632;
    box('shadow',[0,1.26,Z],[2.334,.149,.14]);
    for(const s of sides) beam('iron',[s*.653,1.123,Z],[s*.984,1.287,Z],.052,.064);
  }
  for (let i=0;i<13;i++) box(i%3?'board':'wood',[-1.005+i*.1675,1.38,-1.31],[.164,.111,4.586]);
  for (const s of sides) {
    box('loden',[s*1.146,1.362,-1.316],[.166,.192,4.633]);
    box('rim',[s*1.18,1.282,-1.303],[.107,.046,4.61]);
    for (const Z of [-.83,-2.166,-3.491]) {
      box('shadow',[s*.961,1.23,Z],[.496,.048,.126]);
    }
    box('char',[s*.959,.933,-3.513],[.505,.664,.053],0,[.07,-.056*s,0]);
    box('iron',[s*.959,.606,-3.539],[.485,.052,.061],0,[0,-.056*s,0]);
  }
  box('iron',[0,1.103,-3.609],[2.286,.318,.218],.044);
  box('frame',[0,1.128,-3.71],[2.205,.212,.068]);
  for(const s of sides) {
    box('red',[s*.904,1.136,-3.758],[.223,.142,.053],.021);
    box('amber',[s*.727,1.136,-3.755],[.097,.138,.046]);
    box('shadow',[s*.441,.989,-3.751],[.238,.176,.092]);
    pinX('oxide',s*.43,.89,-3.8,.154,.067);
  }
  box('shadow',[0,1.849,.989],[2.274,.93,.079]);
  for (let i=0;i<3;i++) {
    box('field',[0,1.564+i*.299,1.042],[2.171,.27,.048]);
    box('field',[0,1.564+i*.299,.94],[2.159,.264,.043]);
  }
  box('rim',[0,2.313,.989],[2.33,.062,.113]);

  // Deform each stake, wall rib, rail and tiedown with a common impact profile.
  const stations=[.946,.432,-.178,-.782,-1.356,-1.836,-2.214,-2.475,-2.814,-3.132,-3.574];
  const dents=[0,.011,.018,.034,.069,.172,.302,.591,.277,.377,.754];
  const crushed=[0,.007,-.013,.024,.076,.129,.339,.583,.217,.301,.603];
  function wall(s,i,t,edge=0) {
    const buckle=s>0?dents[i]:.038*dents[i];
    const loss=s>0?crushed[i]:.397*crushed[i];
    return [s*(1.164-buckle*t+edge),1.419+(.864-loss)*t,stations[i]+t*(s>0?.23:0)*loss];
  }
  for(const s of sides) {
    section(s>0?'Folded bed wall and torn rail':'Impact-side bed wall');
    for(let i=0;i<stations.length-1;i++){
      for(let j=0;j<3;j++){
        if (s>0 && i===6 && j===2) continue;
        const a=(j+.048)/3,b=(j+.956)/3;
        const corners=[wall(s,i,a),wall(s,i,b),wall(s,i+1,b),wall(s,i+1,a)];
        sheet(j==1?'loden':'field',corners,[s,0,0],.059,'shadow');
        beam(j===2?'sun':'rim',wall(s,i,a+.039,.01),wall(s,i+1,a+.039,.01),.026,.023);
        if (j===1) beam('shadow',wall(s,i,b-.081,.009),wall(s,i+1,b-.081,.009),.034,.016);
      }
      if(s===1 && i===6) {
        const q=wall(1,i,1);
        const lip=add(q,[.157,.222,-.292]);
        beam('oxide',q,lip,.08,.083);
        sheet('sun',[wall(1,i,.677),q,lip,add(lip,[-.084,-.156,.131]),add(lip,[-.081,-.223,-.063])],[1,0,0],.033,'umber');
      } else beam(i===7?'oxide':'rim',wall(s,i,1),wall(s,i+1,1),.089,.077);
    }
    for(const i of [0,2,4,6,8,10]) {
      beam('shadow',wall(s,i,-.07,.025),wall(s,i,1.036,.025),.084,.129,z);
      beam('loden',wall(s,i,.026,.048),wall(s,i,1.014,.048),.053,.08,z);
      for(const t of [.107,.851]) pinX(t<.2?'oxide':'alloy',...wall(s,i,t,.066),.02,.027,6);
      box('iron',wall(s,i,.027,.014),[.103,.081,.165]);
    }
    for (const i of [0,4,8]) box(i===8?'red':'amber',[s*1.231,1.367,stations[i]-.065],[.015,.057,.104]);
    for (const i of [1,3,5,9]) {
      const a=wall(s,i,.87,.009),b=wall(s,i+1,.87,.009);
      const p=point(a,sub(b,a),.21),q=point(a,sub(b,a),.65);
      beam(i===9?'oxide':'sun',p,q,.01,.018);
    }
  }
  section('Tailgate twisted from its top catches');
  const gate=(X,t)=>[X,1.396+t*(.736-.24*X),-3.587-t*(.335+.236*X)];
  for(let i=0;i<3;i++){
    const a=(i+.029)/3,b=(i+.969)/3;
    sheet(i===1?'field':'loden',[gate(-1.105,a),gate(1.058,a),gate(1.058,b),gate(-1.105,b)],[0,0,-1],.083,'shadow');
    beam('sun',gate(-1.105,b),gate(1.058,b),.031,.039);
  }
  for(const X of [-1.1,-.41,.41,1.075]) {
    beam('rim',gate(X,-.011),gate(X,1.03),.096,.096);
    pinX('iron',X,1.386,-3.657,.194,.056);
  }
  for(const s of sides) {
    box('ivory',[s*.74,1.481,-3.682],[.237,.079,.029],0,[-.32,.06*s,0]);
  }
  section('Torn tie-down and bed markings');
  const loose=[[.811,1.657,-2.434],[1.082,1.426,-2.349],[1.262,1.439,-2.301],[1.292,1.216,-2.139],
    [1.162,1.054,-2.139],[.811,.887,-2.158],[.633,.567,-2.109],[.524,.412,-2.026]];
  for(let i=1;i<loose.length;i++) {
    beam(i%3===0?'oxide':'amber',loose[i-1],loose[i],.086,.024,z);
  }
  box('frame',[1.281,1.312,-2.206],[.054,.117,.154],0,[-.545,0,0]);
  box('alloy',[1.308,1.313,-2.208],[.018,.067,.127],0,[-.545,0,0]);
  for(let i=0;i<3;i++) {
    const a=wall(1,1,.041+i/3,.025),b=wall(1,1,.308+i/3,.025);
    for(const dz of [0,.174]) {
      const p=add(a,[0,0,dz+.119*i]),q=add(b,[0,0,dz+.117*(i+1)]);
      beam('ivory',p,q,.026,.082,x);
    }
  }
  for(const i of [3,5,8]) {
    const from=wall(1,i,.067,.028),to=wall(1,i,.958,.028);
    for(let j=1;j<=2;j++) {
      const a=point(from,sub(to,from),.083*j);
      const b=point(from,sub(to,from),.723+.09*j);
      beam(j===1?'oxide':'edge',add(a,[0,0,-.066*j]),add(b,[0,0,.069-.086*j]),.016,.019);
    }
  }
  path('iron',[wall(-1,10,.84),[-1.147,1.856,-3.648],gate(-1.092,.743)],.021,6);
  path('oxide',[wall(1,10,.93),[.472,1.517,-3.791],[.585,1.399,-3.968]],.021,6);

  section('Bent bows and torn canvas');
  const bowIndex=[0,2,4,6,8,10];
  function bow(j) {
    const i=bowIndex[j],a=wall(-1,i,1),b=wall(1,i,1);
    const drop=[0,.017,.051,.137,.393,.592][j];
    return [a,add(a,[.038,.419-.433*drop,.083*drop]),[-.823,2.976-drop*.47,stations[i]],
      [-.256,3.059-drop*.45,stations[i]-.159*drop],[.377-.481*drop,3.036-drop*1.21,stations[i]+.1*drop],
      [.866-.347*drop,2.922-drop*1.49,stations[i]+.28*drop],add(b,[-.026,.43-.406*drop,.12*drop]),b];
  }
  for(let j=0;j<6;j++) {
    const pts=bow(j);
    if(j===4) {
      path('iron',pts.slice(0,4).concat([[-.142,2.578,-2.657]]),.045);
      path('rim',[[.098,2.756,-2.969],...pts.slice(4)],.044);
    } else path(j<3?'shadow':'iron',pts,.042);
  }
  const folds=[.966,.501,-.179,-.717,-1.317,-1.656];
  const hems=[-1.948,-1.788,-1.736,-1.517,-1.895,-1.585,-1.541,-1.856];
  const cloth=folds.map((Z,j)=>bow(Math.min(2,Math.floor(j/2))).map(([X,Y],i)=>{
    const sag=(j%2?.067:0)+(j===5?.124:0);
    const angle=(i-3.5)*.433;
    const dx=Math.sin(angle)*(.068-(j===5?sag*.35:0));
    const dy=Math.cos(angle)*.077-sag*(Math.cos(angle)+.11);
    return [X+dx,Y+dy-(i===0||i===7?.139:0),j===5?hems[i]:Z];
  }));
  for(let j=1;j<cloth.length;j++){
    for(let i=1;i<8;i++) {
      const a=cloth[j-1],b=cloth[j];
      const normal=[Math.sin((i-4)*.45),Math.cos((i-4)*.45),0];
      const pts=[a[i-1],a[i],b[i],b[i-1]];
      const center=point(mid(mid(pts[0],pts[1]),mid(pts[2],pts[3])),normal,j===5?-.045:.023);
      for(let n=0;n<4;n++){
        const tri=[pts[n],pts[(n+1)%4],center];
        face(n===3 && (i<2||i>5)?'fold':'canvas',tri,normal);
        face('fold',tri,mul(normal,-1));
      }
      if(j===5) beam(i===4?'strap':'cloth',b[i],b[i-1],.024,.021);
    }
    for (const i of [0,7]) beam('cloth',cloth[j-1][i],cloth[j][i],.05,.054);
  }
  for(const j of [0,2,4]){
    const rib=cloth[j];
    for(let i=1;i<8;i++){
      const out=p=>[p[0]*1.018,p[1]+.027,p[2]];
      beam('strap',out(rib[i-1]),out(rib[i]),.079,.036,z);
    }
    for(const s of sides) {
      const p=rib[s>0?7:0];
      beam('strap',p,wall(s,j,.16,.053),.078,.022,z);
      box('alloy',mid(p,wall(s,j,.61,.053)),[.046,.095,.117]);
    }
  }
  // Shifted cargo

  function loadFrame(Y,Z,angle,base=-1.24) {
    const c=Math.cos(angle),s=Math.sin(angle);
    return ([a,b,d])=>[base+b,Y-a*c-d*s,Z+d*c-a*s];
  }
  function crate(n,Y,Z,angle,hue,base) {
    section(n,loadFrame(Y,Z,angle,base));
    const army=hue==='field',trim=army?'sun':'slat',body=army?'shadow':'board';
    box(body,[0,.281,0],[.891,.48,.536],.029);
    for(let i=-1;i<=1;i++){
      box(hue,[0,.522,i*.176],[.887,.043,.17]);
      for (const s of sides) box(hue,[0,.288+i*.14,s*.266],[.873,.134,.037]);
    }
    for(const s of sides) {
      for(const j of sides) {
        box(trim,[.402*j,.28,.293*s],[.079,.472,.057]);
        box(trim,[0,.281+j*.218,.299*s],[.883,.065,.064]);
      }
      box(trim,[s*.369,.04,0],[.107,.08,.583]);
      box('strap',[s*.299,.548,0],[.062,.021,.656]);
      box(hue,[s*.444,.289,0],[.054,.43,.52]);
      box(body,[s*.477,.34,0],[.025,.086,.216]);
      for(const j of sides) {
        box('strap',[s*.299,.288,j*.327],[.062,.535,.022]);
        box('iron',[s*.299,.428,j*.344],[.085,.09,.025]);
        box('alloy',[s*.299,.459,j*.359],[.072,.023,.019]);
      }
    }
    box('ivory',[-.126,.548,-.021],[.201,.013,.133],0,[0,.06,0]);
    box('red',[.183,.548,.012],[.044,.012,.511]);
    for(const s of sides) {
      beam(trim,[-.247,.102,s*.295],[.243,.465,s*.295],.049,.051);
      box('ivory',[-.108,.335,s*.29],[.16,.11,.02]);
    }
  }
  crate('Shifted case under the canvas',1.988,-.768,.04,'field',-1.086);
  crate('Tilted packing case',1.974,-1.63,-.069,'wood',-1.086);
  crate('Case at the broken side',1.954,-2.604,.076,'wood',-1.075);
  crate('Spilled ration chest',-.356,-3.563,-.379,'wood');
  crate('Spilled supply case',1.666,-4.349,.325,'field');

  function drum(n,Y,Z,angle,base,tone) {
    section(n,loadFrame(Y,Z,angle,base));
    pinZ(tone,0,.305,0,.838,.278,14);
    for (const s of sides) {
      pinZ('iron',0,.305,s*.409,.044,.293,14);
      pinZ('shadow',0,.305,s*.434,.018,.253,14);
      pinZ(tone,0,.305,s*.448,.021,.223,14);
      pinZ('dark',.116,.405,s*.466,.024,.044,8);
      pinZ('ivory',0,.305,s*.273,.066,.282,14);
      pinZ('frame',0,.305,s*.164,.046,.313,14);
    }
    box('amber',[0,.581,0],[.12,.019,.088]);
  }
  drum('Loose fuel drum',.487,-4.202,.921,-1.232,'oxide');
  drum('Rolled drum in the bed',1.935,-2.579,.081,-.519,'loden');

  section('Splintered skids around the spill',v=>v);
  function chip(Y,Z,a,len,w,k) {
    const tr=loadFrame(Y,Z,a);
    const t=.025+.16*w;
    const pts=[[-.51,.35],[-.411,-.29],[.25,-.52],[.511,-.281],[.272,.05],[.452,.39],[-.234,.487]].map(([u,v])=>tr([len*u,t,w*v]));
    sheet(k,pts,x,t,k==='wood'?'board':'umber');
  }
  chip(-.625,-2.337,-.862,1.16,.136,'slat');
  chip(-.243,-2.56,.144,.354,.099,'wood');
  chip(-.793,-3.017,.317,.364,.146,'board');
  chip(.164,-3.513,.074,.524,.081,'wood');
  chip(.941,-4.273,-.524,.56,.131,'slat');
  chip(1.238,-3.927,-.8,.317,.087,'wood');
  chip(2.463,-3.871,.865,.623,.114,'board');
  for (let i=0;i<10;i++) {
    const Y=1.833+.445*Math.sin(i*1.584),Z=2.881+.643*Math.cos(i*2.387)+.037*i;
    const u=.052+.024*(i%3);
    sheet(i%3?'blue':'shine',[[-1.223,Y-u,Z],[-1.223,Y+.027,Z-u],[-1.223,Y+u,Z+.063]],x,.017,'glass');
  }
  section();
  // Bake the quarter turn in the positions to leave an identity placement transform.
  root.traverse(o=>{
    if (o.isMesh) o.geometry.rotateZ(PI/2);
  });
  const bounds=new T.Box3().setFromObject(root,true);
  const center=bounds.getCenter(new T.Vector3());
  root.traverse(o=>{
    if (o.isMesh) o.geometry.translate(-center.x,-bounds.min.y,-center.z);
  });
  return root;
}
