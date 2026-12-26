import * as THREE from 'three';

// 말아 둔 침낭. A padded spiral rolled around X, with two cinches at x = ±225 mm.
// Dimensions in metres. The underside is compressed where it rests on the ground.
export const view=[.82,.44,1];

export function createProp(){
  const group=new THREE.Group();
  group.name='말아 둔 침낭';
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const col=(c,k=1)=>new THREE.Color(c).multiplyScalar(k);
  const pi=Math.PI, tau=2*pi, sin=Math.sin, cos=Math.cos;
  const sat=t=>Math.min(1,Math.max(0,t)), smooth=t=>sat(t)**2*(3-2*sat(t));
  const sq=t=>t*t;
  function surface(name,roughness,metalness=0){
    return {name,roughness,metalness,pos:[],rgb:[],uv:[],tris:[]};
  }
  const cloth=surface('Petrol blue waxed cotton and honey flannel',.93);
  const trim=surface('Double-welt binding and linen stitches',.89);
  const hide=surface('Oiled russet harness leather',.66);
  const buckle=surface('Hand-finished warm brass',.35,.74);
  function vertex(m,p,c,u,t){
    m.pos.push(p.x,p.y,p.z);m.rgb.push(c.r,c.g,c.b);m.uv.push(u,t);
    return m.pos.length/3-1;
  }
  function link(m,a,b,n,flip=false,wrap=false){
    for(let i=0;i<(wrap?n:n-1);i++){
      const j=(i+1)%n;
      if(flip)m.tris.push(a+i,b+i,a+j,a+j,b+i,b+j);
      else m.tris.push(a+i,a+j,b+i,a+j,b+j,b+i);
    }
  }
  function grid(m,n,k,sample,flip=false,wrap=false){
    const B=m.pos.length/3;
    for(let i=0;i<=n;i++){
      for(let j=0;j<k;j++){
        const [p,c]=sample(i/n,j,i);
        vertex(m,p,c,j/(k-1),i/n);
      }
      if(i)link(m,B+(i-1)*k,B+i*k,k,flip,wrap);
    }
  }
  function tube(m,points,r,N,c,cap=false){
    const n=points.length-1, curve=new THREE.CatmullRomCurve3(points);
    const frames=curve.computeFrenetFrames(n,false);
    const B=m.pos.length/3;
    grid(m,n,N,(t,j,i)=>{
      const a=tau*j/N;
      return [points[i].clone().addScaledVector(frames.normals[i],cos(a)*r)
          .addScaledVector(frames.binormals[i],sin(a)*r),col(c)];
    },false,true);
    if(cap)for(let k=1;k<N-1;k++){
      const E=B+n*N;
      m.tris.push(B,B+k+1,B+k,E,E+k,E+k+1);
    }
  }
  const path=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));

  // Thickness is almost one turn of the coil. Rolling the cut edges out with a
  // semicircle leaves soft flannel ridges and a shadow in the spiral grooves.
  const finish=2.04, turns=3.12, start=finish-turns*tau, pitch=.052;
  const H=.361, strap=.225;
  const radius=a=>.021+pitch*(a-start)/tau;
  const seams=[-.3,-.15,0,.15,.3];
  const xs=[-H,-.342,-.32];
  for(const x of seams){
    for(const d of [-.014,-.005,0,.005,.014])xs.push(x+d);
    if(x<.3){
      const mid=x+.075;
      if(Math.abs(mid)>.2)for(const d of [-.045,-.025,0,.025,.045])xs.push(mid+d);
      else xs.push(mid-.021,mid+.018);
    }
  }
  xs.push(.32,.342,H);
  const compression=x=>smooth((.057-Math.abs(Math.abs(x)-strap))/.038);
  const crease=x=>Math.exp(-sq((x-.15*Math.round(x/.15))/.006));
  function puffy(x,a,r){
    const c=crease(x),b=compression(x);
    const puff=.0065*(1-c)+.0041*sq(sin(pi*x/.15));
    return r+(puff-.019*b-.0024*c+.002*sin(5*a+x*26)+.0017*cos(a*3-x*11)+.0025*sin(9*x+1.8*a))*(r/.2);
  }
  function xyz(x,a,r){
    const y=cos(a)*r;
    const ground=y<-.134?-.134+(y+.134)*.23:y;
    return V(x,ground,sin(a)*r);
  }
  function clothPoint(x,a,t=1,flare=0){
    const radiusHere=radius(a);
    const wobble=.0031*sin(2*a+4*x)+.0021*cos(7*a-6*x);
    const X=x+flare+wobble*Math.pow(Math.abs(x)/H,3);
    const A=a+(.021*sin(18*x)+.011*sin(x*37+.55))*smooth((a-finish+.66)/.66);
    const R=radiusHere+(.018+.00795*smooth((a-start)/1.47))*t;
    return xyz(X,A,puffy(x,a,Math.max(.003,R)));
  }
  const blue='#237477',gold='#eabb78',dark='#103d40',rim='#68b5a7';
  const count=106;
  const angles=[...path(56,t=>start+(finish-tau-.15-start)*t),...path(50,t=>finish-(tau+.15)*(1-t)).slice(1)];
  // Only the visible turn needs the full set of channels. On the inside, a broad
  // simple lining closes the blanket while the edge keeps its own rolled section.
  const row=[];
  for(const x of xs)row.push({x,t:1,outer:true});
  for(let i=1;i<9;i++)row.push({x:H,t:cos(i*pi/9),e:i,sign:1});
  for(let i=8;i>=0;i--)row.push({x:H*(i/4-1),t:-1});
  for(let i=8;i>0;i--)row.push({x:-H,t:cos(i*pi/9),e:i,sign:-1});
  function bodySample(a,j){
    const {x,t,outer,e,sign}=row[j];
    const shadow=.63+.37*smooth((a-start)/4.1);
    const shade=shadow*(1-.11*compression(x)+.041*cos(35*x+a*3));
    let color;
    if(e){
      const edgeColors=['#226969','#133e40','#237b76','#3d9188','#67aa91','#ffd497','#eab367','#be7840','#774128'];
      color=col(edgeColors[e],shadow*(.93+.09*sin(a*4)));
    }else if(outer){
      color=col(blue,shade*(1-.49*crease(x))*(1+.071*cos(11*x-a)));
      if(Math.abs(x)>.349)color=col(dark,shade);
      if(a>finish-.058)color=col('#155657',shade);
    }else color=col(gold,.75*shade);
    const bulge=e?sign*(.02+.0018*sin(a*3))*sin(e*pi/9):0;
    return [clothPoint(x,a,t,bulge),color];
  }
  grid(cloth,count,row.length,(_,j,i)=>bodySample(angles[i],j),true,true);
  // Soft binding at the loose end and the tucked-in leading edge.
  function lip(a,direction){
    grid(cloth,8,xs.length,(t,j)=>{
      const x=xs[j],R=radius(a),angle=a+direction*.024*sin(t*pi)/R;
      const p=clothPoint(x,angle,cos(t*pi));
      const bind=direction>0?['#144e51','#2a8581','#72b7a2','#66a78f','#376e60','#d79d59','#f5be71','#d19553','#b6723a'][Math.round(t*8)]:dark;
      return [p,col(bind,1-.14*compression(x))];
    },direction<0);
    for(let s of [-1,1]){
      // Quarter-round end patches join the two rolled hems to the edge welt.
      const B=cloth.pos.length/3;
      const tip=vertex(cloth,clothPoint(H*s,a,1),col('#27665e'),.5,0);
      for(let j=1;j<8;j++){
        const b=pi*j/8;
        for(let k=0;k<=6;k++){
          const dir=k*pi/12;
          const end=clothPoint(H*s,a+direction*.024*sin(b)*cos(dir)/radius(a),cos(b),s*.02*sin(b)*sin(dir));
          vertex(cloth,end,col(j<5?'#36877c':'#ce904d'),k/6,j/8);
        }
        if(j>1)link(cloth,B+1+(j-2)*7,B+1+(j-1)*7,7,s*direction<0);
      }
      const inner=vertex(cloth,clothPoint(H*s,a,-1),col('#a56a3d'),.5,1);
      for(let k=0;k<6;k++){
        cloth.tris.push(tip,tip+1+k,tip+2+k,inner,inner-k-1,inner-k-2);
      }
    }
  }
  lip(finish,1);lip(start,-1);

  // Bound seam on the loose flap, with tiny pale saddle stitches on the canvas.
  const surfaceAt=(x,a,d)=>clothPoint(x,a,1).addScaledVector(V(0,cos(a),sin(a)),d);
  tube(trim,path(55,t=>surfaceAt(-H+2*H*t,finish-.072,.003)),.0039,6,'#b4cb9d',true);
  for(let i=0;i<48;i++){
    const x=-.35+i*.0147;
    if(compression(x)>.35)continue;
    tube(trim,[surfaceAt(x,finish-.119,.0033),surfaceAt(x+.0081,finish-.119,.0033)],.0011,4,'#f0ce8e');
  }

  // Half a turn of the cinch bridges the free lip gradually. The band itself has
  // a dark underside, polished bevel, and a raised keeper for the tapered tail.
  const leather='#9c4d23',edge='#c97638',stitch='#f3b95b';
  function harness(x,a,d=0){
    while(a>finish+tau)a-=tau;
    while(a<=finish)a+=tau;
    let r=radius(a-tau)+.02595;
    r+=pitch*(1-smooth((a-finish-.06)/.60));
    const R=puffy(Math.sign(x)*strap,a,r);
    return xyz(x,a,R).addScaledVector(V(0,cos(a),sin(a)),.0044+d);
  }
  const leatherRow=[[-1,.0013],[-.924,.0038],[-.78,.0041],[.78,.0041],[.924,.0038],[1,.0013],[.95,-.0039],[-.95,-.0039]];
  const colorRow=['#623014',edge,leather,leather,edge,'#643219','#472017','#472017'];
  function band(steps,curve,c0=1){
    grid(hide,steps,leatherRow.length,(t,j)=>{
      const [w,d]=leatherRow[j];
      return [curve(t,w,d),col(colorRow[j],c0)];
    },true,true);
  }
  function rivet(p,x,y,n,r,c='#e8b363'){
    const steps=8;
    grid(buckle,3,steps,(t,j)=>{
      const a=tau*j/steps;
      const W=r*[.83,1,.82,.02][Math.round(t*3)];
      const D=r*[-.28,.08,.49,.66][Math.round(t*3)];
      return [p.clone().addScaledVector(x,W*cos(a)).addScaledVector(y,W*sin(a)).addScaledVector(n,D),col(c)];
    },false,true);
  }

  const brass='#dd9c49',golden='#f0bd68';
  const up=V(0,1,0),right=V(1,0,0),front=V(0,0,1);
  for(const s of [-1,1]){
    const X=s*strap,theta=1.26+s*.024;
    band(64,(t,w,d)=>harness(X+.025*w,t*tau,d));
    for(let i=0;i<61;i++){
      const a=tau*i/61;
      if(a>theta-.12&&a<theta+.88)continue;
      for(const e of [-1,1])tube(trim,[harness(X+.0194*e,a,.0044),harness(X+.0194*e,a+.055,.0044)],.00095,4,stitch);
    }
    // Rounded, slightly lifted free end, tucked beneath a darker belt loop.
    const flap=(t,w,d)=>{
      const a=theta-.077+t*(.904-.076*w*w*smooth((t-.88)/.12));
      return harness(X+w*.022*(1-.09*smooth((t-.8)/.2)),a,.009+d+.007*smooth((t-.82)/.18));
    };
    band(18,flap,1.08);
    const n=leatherRow.length;
    for(const t of [0,1]){
      const i=hide.pos.length/3;
      for(const [w,d] of leatherRow)vertex(hide,flap(t,w,d),col('#69351d'),w,d);
      for(let k=1;k<n-1;k++)hide.tris.push(i,i+k,i+k+1);
    }
    for(const a of [theta+.314,theta+.572,theta+.7]){
      const N=V(0,cos(a),sin(a)),Y=V(0,sin(a),-cos(a));
      rivet(harness(X,a,.0137),right,Y,N,.0038,'#2e1812');
    }
    for(let e of [-1,1]){
      for(let j=0;j<9;j++)tube(trim,[flap(.1+.089*j,.76*e,.0045),flap(.14+.089*j,.76*e,.0045)],.001,4,stitch);
    }
    const A=theta+.436;
    grid(hide,10,4,(t,j)=>{
      const x=X+(.061*t-.0305);
      const d=(1-smooth((Math.abs(t-.5)-.35)/.15))*.014;
      return [harness(x,A+(j<2?-.049:.049),d+[0,.005,.005,0][j]),col(j===1||j===2?'#793714':'#542418')];
    },false,true);
    // Buckle frame, bridge, pivot and tongue.
    const N=V(0,cos(theta),sin(theta)),Y=V(0,sin(theta),-cos(theta));
    band(6,(t,w,d)=>harness(X+.024*w,theta-.245+.29*t,d+.007*smooth(t*1.4)),.93);
    const p=harness(X,theta,.016);
    const local=(x,y,z)=>p.clone().addScaledVector(right,x).addScaledVector(Y,y).addScaledVector(N,z-y*y*2.53);
    const loop=[];
    for(let i=0;i<4;i++){
      const a=i*pi/2;
      for(let j=0;j<=3;j++){
        const q=a+j*pi/6;
        loop.push(local((i===0||i===3?.025:-.025)+.008*cos(q),(i<2?.023:-.023)+.008*sin(q),0));
      }
    }
    loop.push(loop[0]);
    tube(buckle,loop,.0057,8,brass);
    tube(buckle,[local(-.033,0,-.006),local(.033,0,-.006)],.0048,8,'#b37b35',true);
    tube(buckle,[local(0,.004,-.009),local(0,-.005,.002),local(0,-.026,.005),local(0,-.035,.002)],.0036,7,golden,true);
    rivet(harness(X,theta-.284,.0049),right,Y,N,.0067);
    rivet(harness(X,theta-.404,.0049),right,Y,N,.005);
    // A transverse brass bail over the cinch carries each end of the handle.
    const top=harness(X,0,.009);
    const ring=[];
    for(let i=0;i<=16;i++){
      const a=i*tau/16;
      ring.push(top.clone().add(V(-s*.008*cos(a),.015+.015*cos(a),.035*sin(a))));
    }
    tube(buckle,ring,.005,7,brass);
    for(let i of [-1,1]){
      const theta=i*.195;
      rivet(harness(X,theta,.0048),right,V(0,sin(theta),-cos(theta)),V(0,cos(theta),sin(theta)),.0066);
    }
  }

  function grip(t,w,d) {
    const x=(t*2-1)*strap, hump=Math.pow(Math.max(0,sin(t*pi)),.71);
    const y=harness(strap,0,.025).y+.088*hump;
    const width=.019+.006*hump+.004*cos(2*pi*t)*cos(2*pi*t);
    return V(x,y+d*(1+.72*hump),.001+width*w-.002*hump);
  }
  band(30,grip,.89);
  for(const e of [-1,1]){
    tube(hide,path(30,t=>grip(t,e*.96,.001)),.0027,5,'#6e3019');
    for(let i=0;i<25;i++){
      const t=i/26;
      tube(trim,[grip(t,e*.745,.0043),grip(t+.022,e*.745,.0043)],.001,4,stitch);
    }
  }
  for(const side of [-1,1]){
    const end=t=>side<0?t:1-t;
    band(8,(t,w,d)=>{
      const p=grip(end(.133*t),w*.84,d);
      p.y-=.008;
      return p;
    },.7);
    const q=grip(end(.088),0,.0037);
    rivet(q,right,V(0,0,-1),up,.0059);
  }

  let lowest=Infinity;
  const mats=[cloth,trim,hide,buckle];
  for(const m of mats)for(let i=1;i<m.pos.length;i+=3)lowest=Math.min(lowest,m.pos[i]);
  for(const m of mats){
    const g=new THREE.BufferGeometry();
    for(let i=1;i<m.pos.length;i+=3)m.pos[i]-=lowest;
    g.setAttribute('position',new THREE.Float32BufferAttribute(m.pos,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(m.rgb,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(m.uv,2));
    g.setIndex(m.tris);
    g.computeVertexNormals();
    const mat=new THREE.MeshStandardMaterial({name:m.name,vertexColors:true,roughness:m.roughness,
      metalness:m.metalness,side:THREE.DoubleSide});
    const mesh=new THREE.Mesh(g,mat);mesh.name=m.name;group.add(mesh);
  }
  return group;
}
