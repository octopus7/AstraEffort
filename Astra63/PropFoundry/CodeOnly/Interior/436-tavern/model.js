import * as THREE from 'three';

// 포도주 병 선반. Free-standing oak bottle rack. Feet on Y=0, front +Z.
// The lower bins take long bottles horizontally, cork first at the aisle.
export const view=[.435,.32,1];

export function createProp() {
  const root=new THREE.Group();
  root.name='포도주 병 선반';
  const {abs,cos,sin,PI,sqrt,max,min,exp,floor}=Math,TAU=2*PI;
  let state=124399;
  const rand=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
  const rgb=n=>new THREE.Color(n);
  const mix=(a,b,t)=>a+(b-a)*t;
  const sq=a=>a*a;
  const clamp=a=>max(0,min(1,a));

  // Quartersawn stock. Light earlywood, darker latewood, occasional knots.
  function cutOak() {
    const n=384, pixels=new Uint8Array(n*n*4);
    const knots=[[.23,.61,.057,.026],[.76,.29,.043,.022],[.54,.89,.032,.018]];
    for(let j=0;j<n;j++) for(let i=0;i<n;i++) {
      const u=i/n,v=j/n;
      let a=v+.012*sin(TAU*(u+v*2))+.008*sin(TAU*(2*u-v*3))+.004*sin(TAU*(u+v*5));
      let dark=0;
      for(const [x,y,w,h] of knots) {
        const d=sq((u-x)/w)+sq((v-y)/h);
        if(d<40) {
          a+=1.5*(v-y)*exp(-d*.19);
          const r=sqrt(d);
          dark+=exp(-d*1.6)*78+exp(-sq((r-1.1)*8))*35+exp(-sq((r-1.52)*9))*20;
        }
      }
      const grain=a*26+sin(TAU*(a*5+u))*.32+.35*cos(TAU*a*9);
      const f=sin(TAU*grain),t=sin(TAU*(grain*2+.2*cos(TAU*2*u)));
      const p=223+f*10+t*5-28*exp(-sq((f-.91)*10))-dark+6*cos(TAU*15*a)
        +3.7*sin(TAU*(a*117-u*2))+5*cos(TAU*5*a);
      const k=4*(j*n+i);
      pixels[k]=min(255,p+6);
      pixels[k+1]=min(255,p);
      pixels[k+2]=min(255,p-7);
      pixels[k+3]=255;
    }
    const map=new THREE.DataTexture(pixels,n,n,THREE.RGBAFormat);
    map.name='Hand-planed oak figure';
    map.colorSpace=THREE.SRGBColorSpace;
    map.wrapS=map.wrapT=THREE.RepeatWrapping;
    map.magFilter=THREE.LinearFilter;
    map.minFilter=THREE.LinearMipmapLinearFilter;
    map.generateMipmaps=true;
    map.anisotropy=4;
    map.needsUpdate=true;
    return map;
  }
  const pools=[];
  function coat(name,roughness,metalness=0,map=null) {
    const material=new THREE.MeshStandardMaterial({name,roughness,metalness,map,vertexColors:true});
    const b={material,p:[],c:[],uv:[],idx:[]};
    pools.push(b);
    return b;
  }
  const wood=coat('Oiled oak and toasted end grain',.63,.035,cutOak());
  const strap=coat('Forged iron, brass and worn fasteners',.38,.52);
  const glass=coat('Deep-tinted blown bottle glass',.196,.245);
  const foil=coat('Dipped sealing wax and foil necks',.343,.21);
  const cork=coat('Pressed cork stoppers',.94);
  const paper=coat('Stamped rag-paper bottle wraps',.77);
  const glint=coat('Thin reflective edges on curved glass',.205,.18);
  function point(b,pos,col,u=0,v=0) {
    b.p.push(...pos);
    b.c.push(col.r,col.g,col.b);
    b.uv.push(u,v);
    return b.p.length/3-1;
  }
  function surface(b,ni,nj,fn,flip=false) {
    const base=b.p.length/3;
    for(let j=0;j<=nj;j++) for(let i=0;i<=ni;i++) {
      const u=i/ni,v=j/nj;
      const [p,c]=fn(u,v,i,j);
      point(b,p,c,u,v);
      if(i===ni||j===nj) continue;
      const a=base+j*(ni+1)+i,d=a+ni+1;
      if(flip) b.idx.push(a,d,a+1,d,d+1,a+1);
      else b.idx.push(a,a+1,d,d,a+1,d+1);
    }
  }
  const honey=0xc47d43,oak=0xa7562a,toffee=0x874427;
  const iron=0x3d4550, edge=0x73828b, brass=0xe3a14d;
  // Flat cuttings have clean joint faces and independent bevel planes.
  function stock(poly,depth,b,center,tint,options={}) {
    const {rz=0,ry=0,grain='x',material=wood,value=1}=options;
    const shape=new THREE.Shape(poly.map(([x,y])=>new THREE.Vector2(x,y)));
    const g=new THREE.ExtrudeGeometry(shape,{depth:depth-2*b,bevelThickness:b,bevelSize:b,
      bevelEnabled:b>0,bevelSegments:1,curveSegments:3});
    g.translate(0,0,-depth*.5+b);
    const p=g.attributes.position,n=g.attributes.normal;
    const du=rand(),dv=rand(),chroma=rgb(tint);
    const [cx,cy,cz]=center;
    for(let i=0;i<p.count;i++) {
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      const X=x*cos(rz)-y*sin(rz),Y=x*sin(rz)+y*cos(rz);
      const v=[cx+X*cos(ry)+z*sin(ry),cy+Y,cz-X*sin(ry)+z*cos(ry)];
      const nx=n.getX(i),ny=n.getY(i),nz=n.getZ(i);
      const bevel=abs(nz)>.08&&abs(nz)<.96;
      const u=grain==='x'?x:grain==='y'?y:z;
      const t=grain==='x'?y+.84*z:grain==='y'?x+.84*z:y+.84*x;
      const endgrain=grain==='x'?abs(nx):grain==='y'?abs(ny):abs(nz);
      const tone=1+(bevel?.22:0)-.13*endgrain+.04*ny+.05*cos(u*18+du*26);
      const near=material===wood ? .91+.12*clamp(.5+v[2]*3)+.09*sin(v[1]*3.7-.8) : 1;
      const id=point(material,v,chroma.clone().multiplyScalar(tone*near*value),u*.83+du,t*1.62+dv);
      material.idx.push(id);
    }
    g.dispose();
  }
  function beam(x,y,z,w,h,d,tint,b=.004,options={}) {
    const l=w/2-b,t=h/2-b,r=min(.003,.36*l,.36*t);
    stock([[-l+r,-t],[l-r,-t],[l,-t+r],[l,t-r],[l-r,t],[-l+r,t],[-l,t-r],[-l,-t+r]],
      d,b,[x,y,z],tint,options);
  }
  function boss(x,y,z,r,tint,yaw=0) {
    const c=rgb(tint);
    const steps=[[1,-.003,.65],[1,.002,.93],[.72,.005,1.19],[.001,.006,1.03]];
    surface(strap,8,3,(u,v,i,j)=>{
      const [k,d,t]=steps[j],a=u*TAU+.26;
      const X=r*k*cos(a);
      return [[x+X*cos(yaw)+d*sin(yaw),y+r*k*sin(a),z-X*sin(yaw)+d*cos(yaw)],
        c.clone().multiplyScalar(t)];
    });
  }

  // Uprights are continuous from the iron foot caps into the top ledge.
  for(const side of [-1,1]) {
    const x=.489*side;
    for(const face of [-1,1]) {
      const z=.161*face;
      beam(x,.526,z,.091,1.052,.092,oak,.007,{grain:'y',value:1+.08*side});
      beam(x,.031,z,.098,.062,.101,iron,.004,{material:strap});
      beam(x,.061,z,.099,.012,.103,edge,.002,{material:strap});
      boss(x,.035,face*.213,.012,brass,face>0?0:PI);
      boss(side*.54,.035,z,.011,brass,side*PI/2);
      for(const y of [.127,.575,.982]) {
        beam(x,y,z,.099,.052,.099,iron,.004,{material:strap});
        boss(x,y,face*.211,.012,brass,face>0?0:PI);
        boss(side*.539,y,z,.011,edge,side*PI/2);
      }
    }
    for(let i=0;i<2;i++) {
      beam(.479*side,.547,(i-.5)*.116,.051,.917,.114,i?toffee:oak,.003,{grain:'y'});
    }
    for(const y of [.125,.568,.978]) {
      beam(side*.502,y,0,.043,.067,.299,oak,.005,{grain:'z'});
    }
    // Thick cheeks lift into a round rear shoulder, keeping bottles captive.
    const cheek=[[-.193,1.021],[.193,1.021],[.193,1.082],[.186,1.099],[.173,1.105],
      [.111,1.113],[.07,1.126],[.038,1.143],[.003,1.172],[-.029,1.204],[-.055,1.224],
      [-.091,1.239],[-.139,1.239],[-.174,1.231],[-.19,1.217]];
    stock(cheek,.069,.006,[.485*side,0,0],oak,{ry:-PI/2});
    for(const z of [-.138,.148]) boss(.52*side,1.07,z,.012,brass,side*PI/2);
  }
  // Shiplap back with a gently arched crown, locked by two rear rails.
  function crown(x) {
    return 1.198+.105*cos(min(1,abs(x)/.46)*PI/2)**2;
  }
  for(let i=0;i<9;i++) {
    const x=(i-4)*.1;
    const pts=[[-.046,.11],[.046,.11],[.046,crown(x+.046)],[0,crown(x)],[-.046,crown(x-.046)]];
    stock(pts,.029,.003,[x,0,-.174],i%2?0x703621:0x783925,{grain:'y',value:.83+rand()*.18});
  }
  const rail=[];
  for(let i=0;i<=20;i++) {
    const x=(i-10)*.045;
    rail.push([x,crown(x)+.005]);
  }
  for(let i=20;i>=0;i--) {
    const x=(i-10)*.045;
    rail.push([x,crown(x)-.035]);
  }
  stock(rail,.051,.004,[0,0,-.174],honey);
  for(const y of [.126,.572,.98]) {
    beam(0,y,-.2,.907,.058,.035,toffee,.004);
    for(const s of [-1,1]) boss(.388*s,y,-.22,.011,edge,PI);
  }

  const ledges=[.147,.604,1.014];
  for(const y of ledges) {
    beam(0,y-.024,.013,.898,.048,.351,oak,.005);
    beam(0,y-.032,.191,.905,.064,.047,oak,.005);
    beam(0,y-.011,.206,.914,.024,.033,honey,.003);
    beam(0,y-.053,.215,.877,.008,.007,toffee,.0015);
    if(y>.2) {
      beam(0,y+.014,.172,.897,.035,.027,toffee,.003);
      beam(0,y+.031,.171,.905,.009,.032,honey,.0018);
    }
    for(const side of [-1,1]) {
      boss(side*.405,y-.033,.216,.008,iron);
      if(y>.2) {
        const cheek=[[0,0],[.091,0],[.091,.01],[.056,.022],[.031,.041],[.014,.07],[0,.085]];
        stock(cheek.map(([x,d])=>[side*(.444-x),y-.062-d]),.046,.003,[0,0,.163],toffee);
      }
    }
  }
  // Diagonal half-lap dividers. Narrow front fillets reveal the cross joint.
  beam(0,.341,.009,.037,.395,.337,toffee,.003,{grain:'y'});
  const bins=[-.229,.229];
  for(const x of bins) {
    for(const k of [-1,1]) {
      const a=k*Math.atan2(.386,.414);
      beam(x,.343,.004,.562,.023,.33,oak,.0025,{rz:a});
      // Only the rising board goes through the crossing at the front.
      if(k>0) beam(x,.343,.17,.562,.025,.013,honey,.002,{rz:a});
      else for(const s of [-1,1]) {
        beam(x+s*.147*cos(a),.343+s*.147*sin(a),.17,.265,.025,.013,honey,.002,{rz:a});
      }
    }
    boss(x,.343,.178,.012,iron);
  }
  // Selective small tool marks and worn edges on the face rails.
  for(const y of ledges) for(let i=0;i<8;i++) {
    const x=rand()*.72-.36,d=.01+rand()*.047;
    const Y=y-.027-.018*rand();
    stock([[x-d,Y],[x,Y+.0019],[x+d,Y+.0027],[x+.01,Y-.0013]],
      .0013,0,[0,0,.2147],i%3?toffee:honey);
  }

  // Each vintner has a different glass tint, shoulder and dipped neck.
  const types=[
    {body:0x126655,wax:0xaa2631,wrap:0xf5d79a,stamp:0x9b3032,neck:.61},
    {body:0x64273f,wax:0xcf822d,wrap:0xeec799,stamp:0x6e263b,neck:.547},
    {body:0x48703a,wax:0x742439,wrap:0xf1d999,stamp:0x6d3530,neck:.59},
    {body:0x9a4919,wax:0x286058,wrap:0xe9b769,stamp:0x514433,neck:.627},
    {body:0x174554,wax:0xb92939,wrap:0xffe2b0,stamp:0x973039,neck:.578},
    {body:0x315f34,wax:0xbe7030,wrap:0xf4dcb0,stamp:0x374d35,neck:.68}
  ];
  function bottle(type,x,y,z,r,h,yaw,flat=false,label=true) {
    const recipe=types[type];
    const {body,wax,wrap,stamp,neck}=recipe;
    const sides=flat?12:16;
    const ca=cos(yaw),sa=sin(yaw);
    function local(X,Y,Z) {
      if(flat) return [x+X,y-Z,z+Y];
      return [x+X*ca+Z*sa,y+Y,z+Z*ca-X*sa];
    }
    function cyl(a,H,R) {
      return local(r*sin(a)*R,H*h,r*cos(a)*R);
    }
    function turn(b,tint,profile,n=sides) {
      const c=rgb(tint);
      surface(b,n,profile.length-1,(u,v,i,j)=>{
        const [H,R,K]=profile[j],a=(u-.5)*TAU;
        const f=b===glass ?
          .88+.135*cos(a*3+.6)+.19*sin(a*5+2*H)+.76*exp(-sq((a+.53)*6)) :
          1+.064*sin(3*a);
        return [cyl(a,H,R),c.clone().multiplyScalar(f*K)];
      });
    }
    const shoulder=type===1||type===4?.158:.106;
    const inside=neck+shoulder;
    turn(glass,body,[
      [.02,.0002,.43],[0,.73,.36],[.012,.932,.5],[.033,.995,.74],
      [.064,1,1.28],[.13,1,.8],[neck-.062,1,.77],[neck,.998,1.18],
      [neck+.27*shoulder,.941,1.37],[neck+.65*shoulder,.61,1.16],
      [inside,.379,.71],[inside+.016,.348,.61],[.92,.348,.87],
      [.93,.459,.69],[.951,.459,1.13],[.96,.342,.9],[.96,.243,.5]
    ]);
    const lower=.86+.012*cos(x*44);
    turn(foil,wax,[[lower,.344,.65],[lower+.004,.374,1.22],[lower+.014,.377,1.07],
      [.919,.372,.91],[.925,.461,1.02],[.935,.461,.67],[.94,.477,1.17],[.966,.475,.96],
      [.972,.412,.9],[.973,.315,.67]],12);
    turn(foil,0xe6ad52,[[lower+.014,.382,.85],[lower+.026,.382,1.15]],12);
    turn(cork,0xd19a61,[[.956,.322,.51],[.989,.322,.98],[.998,.286,1.2],[1,.0001,.83]],10);
    if(flat) {
      turn(cork,0x985f3a,[[.9986,.22,.83],[1,.188,1.18]],10);
    }
    // Thin soft reflections follow the shape of the glass, including
    // the shoulder, to preserve the glass reading at a distance.
    function reflection(path,tint) {
      const pale=rgb(tint);
      surface(glint,2,path.length-1,(u,v,i,j)=>{
        const [t,k,w,amount]=path[j],a=-.565+(u-.5)*w;
        return [cyl(a,t,k),rgb(body).lerp(pale,amount*(.63+.37*(i===1)))];
      });
    }
    reflection([[neck-.077,.997,.044,.08],[neck-.024,1.002,.123,.38],
      [neck+.012,.991,.153,.55],[neck+.24*shoulder,.954,.113,.47],
      [neck+.625*shoulder,.646,.077,.13]],0xc3e5c1);
    if(flat) return;
    reflection([[.072,1.003,.044,.24],[.09,1.003,.117,.3],[.163,1.003,.051,.14]],0x94cab3);
    if(!label) return;
    // Physical paper band, ink rules and a small woodblock bunch of grapes.
    const lo=.154+rand()*.033,hi=min(.496,neck-.058),w=1.20+.38*rand();
    const h0=(lo+hi)*.5;
    function strip(b,l,t,rad,tint,tone) {
      const c=rgb(tint);
      surface(b,16,1,(u,v)=>{
        const a=(u-.5)*2*w;
        return [cyl(a,mix(l,t,v)+.006*sin(a+.65),rad),
          c.clone().multiplyScalar((.88+.15*cos(1.6*a))*(.88+.12*v)*tone)];
      });
    }
    strip(paper,lo-.01,hi+.006,1.015,0x754529,.82);
    strip(paper,lo,hi,1.023,wrap,1);
    for(const [a,b] of [[lo+.016,lo+.028],[hi-.026,hi-.016]])
      strip(paper,a,b,1.028,stamp,.9);
    function print(t,bx,by,rx,ry,slope) {
      const c=rgb(t);
      surface(paper,7,1,(u,v)=>{
        const dx=cos(u*TAU)*rx*v,dy=sin(u*TAU)*ry*v;
        const a=bx+dx;
        return [cyl(a,h0+by+(dy+dx*slope)*r/h+.006*sin(a+.65),1.039),c];
      },true);
    }
    for(const [xx,yy] of [[-.202,.04],[.017,.04],[.231,.045],[-.091,-.146],[.133,-.149],[.035,-.33]])
      print(stamp,xx,yy*r/h,.119,.121,0);
    print(0x556036,-.12,.281*r/h,.212,.088,-.38);
    print(0x556036,.122,.319*r/h,.153,.057,.88);
  }
  // Cases below the counter. Side bottles bear on both the upright and
  // the diagonal. A few vacant spaces make the storage pattern legible.
  for(const [i,X,Y,R,type] of [
    [0,-.078,.185,.038,0],[0,0,.185,.038,1],[0,.078,.185,.038,2],
    [0,-.172,.257,.043,3],[0,.167,.262,.043,4],[0,0,.419,.043,0],
    [1,-.051,.191,.044,2],[1,.047,.191,.044,1],[1,.171,.26,.044,2],[1,0,.424,.046,1]
  ]) bottle(type,bins[i]+X,Y,-.149+rand()*.018,R,.347+rand()*.026,0,true);
  for(const [t,x,z,r,h,a,label] of [
    [4,-.365,.023,.052,.304,.26,true],[1,-.244,.035,.053,.292,-.23,true],
    [0,-.15,-.062,.046,.313,.43,false],[2,-.071,.039,.048,.31,.17,true],
    [3,.118,.018,.056,.294,.48,true],[1,.245,-.017,.054,.306,-.12,false],
    [4,.354,.047,.048,.307,.27,true]
  ]) bottle(t,x,ledges[1],z,r,h,a,false,label);
  for(const [t,x,z,r,h,a,label] of [
    [5,-.367,-.037,.05,.36,.17,false],[0,-.273,.052,.054,.365,.29,true],
    [2,-.178,-.034,.048,.349,-.12,true],[1,.01,.059,.059,.318,.08,true],
    [4,.124,-.041,.051,.348,.13,false],[3,.23,.048,.049,.296,.36,true],
    [0,.347,.017,.053,.361,-.22,true]
  ]) bottle(t,x,ledges[2],z,r,h,a,false,label);

  for(const b of pools) {
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    geo.setIndex(b.idx);
    geo.computeVertexNormals();
    const m=new THREE.Mesh(geo,b.material);
    m.name=b.material.name;
    root.add(m);
  }
  return root;
}
