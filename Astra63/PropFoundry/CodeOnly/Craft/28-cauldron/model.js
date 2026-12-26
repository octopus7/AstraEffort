import * as THREE from 'three';

// Night orchard | a moon-brewer's travelling kettle
export const view = [0.30, 0.54, 1];

export function createProp() {
  const root = new THREE.Group();
  root.name = 'Night orchard';
  root.scale.setScalar(.01); // Dimensions below are in centimetres.
  root.rotation.y = .15;
  const V = (x,y,z) => new THREE.Vector3(x,y,z);
  const {sin, cos, PI, sqrt, pow, max, min, abs} = Math;
  const tau = 2 * PI;
  const clamp = x => max(0, min(1, x));
  const colour = c => c?.isColor ? c : new THREE.Color(c);
  const blend = (a,b,t) => colour(a).clone().lerp(colour(b),clamp(t));
  const shade = (c,t) => colour(c).clone().multiplyScalar(t);
  const radial = (r,h,a) => V(r*sin(a),h,r*cos(a));
  const group = (parent,name,x=0,y=0,z=0) => {
    const g = new THREE.Group();
    g.name = name;
    g.position.set(x,y,z);
    parent.add(g);
    return g;
  };
  function material(name,metalness,roughness,emissive=0,emissiveIntensity=0) {
    return new THREE.MeshStandardMaterial({name, vertexColors:true, metalness, roughness, emissive, emissiveIntensity});
  }
  const iron = material('Dusk blue cast iron',.49,.41);
  const blue = material('Burnished blue black iron',.57,.31);
  const gild = material('Polished honey brass',.67,.29);
  const brass = material('Antique cinnamon bronze',.57,.39);
  const inlay = material('Malachite moonstone',.22,.19,0x11bb83,.17);
  const wood = material('Curled cherrywood',.035,.39);
  const cork = material('Ivory mushroom flesh',.01,.63);
  const red = material('Persimmon fly agaric skin',.035,.37);
  const leaf = material('Velvet sage',.015,.49);
  const brew = material('Luminous green apple elixir',.04,.27,0x25cd2a,.27);
  const foam = material('Citron potion froth',.02,.29,0xadff50,.32);
  const pearl = material('Effervescent jade bubbles',.05,.22,0x27da37,.18);
  const gleam = material('Pale glints on the elixir',0,.21,0xddfff0,.42);

  function mesh(parent,mat,geo) {
    const m = new THREE.Mesh(geo,mat);
    parent.add(m);
    return m;
  }
  function grid(parent,mat,U,W,position,paint,closed=true,reverse=false) {
    const vertices=[], colors=[], uv=[], index=[], stride=U+1;
    for(let j=0; j<=W; ++j) {
      for(let i=0; i<=U; ++i) {
        const u=i/U, v=j/W, p=position(u,v,i,j);
        vertices.push(p.x,p.y,p.z);
        const col=colour(typeof paint==='function' ? paint(u,v,i,j,p) : paint);
        colors.push(col.r,col.g,col.b);
        uv.push(u,v);
        if (i && j) {
          const k=i+j*stride, a=k-stride-1, b=a+1, d=k-1;
          if(reverse) index.push(a,k,b,a,d,k);
          else index.push(a,b,k,a,k,d);
        }
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geo.setIndex(index);
    geo.computeVertexNormals();
    if (closed) {
      const normals=geo.getAttribute('normal');
      for(let j=0; j<=W; ++j) {
        const i=j*stride;
        const n=V(0,0,0).fromBufferAttribute(normals,i).add(V(0,0,0).fromBufferAttribute(normals,i+U)).normalize();
        normals.setXYZ(i,n.x,n.y,n.z);
        normals.setXYZ(i+U,n.x,n.y,n.z);
      }
    }
    return mesh(parent,mat,geo);
  }
  function lathe(parent,mat,section,segments=64,shape=null,paint=null) {
    return grid(parent,mat,segments,section.length-1,(u,v,i,j)=>{
      const [r,y] = section[j], a=tau*u;
      return shape ? shape(a,r,y,j) : radial(r,y,a);
    },(u,v,i,j,p)=>paint ? paint(tau*u,p.y,section[j][2],j) : section[j][2]);
  }
  function oval(parent,mat,pos,size,paint,U=16,W=10) {
    const geo = new THREE.SphereGeometry(1,U,W);
    const a = geo.getAttribute('position'), colors=[];
    for(let i=0;i<a.count;++i) {
      const n=V(0,0,0).fromBufferAttribute(a,i);
      const c=colour(typeof paint==='function'? paint(n):paint);
      colors.push(c.r,c.g,c.b);
    }
    geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    const m=mesh(parent,mat,geo);
    m.position.copy(pos);
    m.scale.set(...size);
    return m;
  }
  // Swept sections, with a transported frame for the wood grain and bindings.
  function spine(nodes,normal=V(0,0,1)) {
    const curve = new THREE.CatmullRomCurve3(nodes.map(q=>V(q[0],q[1],q[2])),false,'catmullrom',.48);
    const size = new THREE.CatmullRomCurve3(nodes.map(q=>V(q[3],q[4]??q[3],0)),false,'catmullrom',.38);
    return t=>{
      const p=curve.getPoint(t), tangent=curve.getTangent(t), s=size.getPoint(t);
      const b=tangent.clone().cross(normal).normalize(), n=b.clone().cross(tangent).normalize();
      return {p,n,b,w:max(.003,s.x),d:max(.003,s.y)};
    };
  }
  function tube(parent,mat,path,paint,W=24,U=12,start=0,end=1,thickness=null) {
    const frames=Array.from({length:W+1},(_,j)=>path(start+(end-start)*j/W));
    return grid(parent,mat,U,W,(u,v,i,j)=>{
      const f=frames[j], swell=thickness ? thickness(v,j):0;
      return f.p.clone().addScaledVector(f.n,(f.d+swell)*cos(tau*u)).addScaledVector(f.b,(f.w+swell)*sin(tau*u));
    },paint);
  }
  function band(parent,path,t,width,h=.32,U=16) {
    const relief=[-.06,.65,.95,1,.98,.61,-.06];
    const c=[0x793724,0xd88231,0xffcf65,0xf9ac42,0xffd575,0xc37130,0x773527];
    tube(parent,gild,path,(u,v,i,j)=>c[j],6,U,t-width/2,t+width/2,(v,j)=>relief[j]*h);
  }
  function line(parent,mat,points,paint,resolution=16,w=7,normal) {
    return tube(parent,mat,spine(points,normal),paint,resolution,w);
  }
  const vessel = group(root,'Enchanted iron pot');
  const belly=[
    [.002,11.7,0x222037],[9,11.7,0x25253b],[14,11.8,0x282a44],
    [17,12.1,0x343352],[20,13,0x383657],[23,14.3,0x3d3b5d],
    [25.7,16,0x444163],[28,18.3,0x474668],[30,21.3,0x4d5273],
    [31.4,24.6,0x505877],[32.1,28.2,0x525e7d],[32.2,31.5,0x566281],
    [31.8,34.6,0x546283],[30.9,37.2,0x4c5a76],[29.6,39.6,0x424963],
    [28.2,41.6,0x303552],[27.7,43,0x282a41],[27.9,44.8,0x202137],
    [28.5,46.4,0x28283c],[28.8,47.3,0x363750],[26,47.5,0x353245],
    [25,46,0x2b2839],[24.4,42.8,0x313045],[.002,42.4,0x262938]
  ];
  const cast = (a,y)=>1+.005*cos(10*a+.07*sin(y*.36))+.003*sin(5*a+y*.18)+.0018*sin(22*a+y*.25);
  function radius(y,a=0) {
    let j=1;
    while(j<19 && belly[j][1]<y)j++;
    const [r0,y0]=belly[j-1], [r1,y1]=belly[j];
    return (r0+(r1-r0)*clamp((y-y0)/(y1-y0||1)))*cast(a,y);
  }
  const hammer = (a,y)=>1+.041*sin(11*a+y*.36)+.03*cos(19*a-y*.41)+.018*sin(27*a+y*1.8);
  const forged=[];
  belly.forEach(([r,y,c],j)=>{
    if(j>3 && j<18) {
      const [r0,y0,c0]=belly[j-1];
      forged.push([.5*(r+r0),.5*(y+y0),blend(c,c0,.5)]);
    }
    forged.push([r,y,c]);
  });
  lathe(vessel,iron,forged,96,(a,r,y)=>radial(r*cast(a,y),y,a),(a,y,c)=>{
    const violet=blend(c,0x462e5a,.15+.10*sin(6*a+.5)+.16*clamp((28-y)*.1));
    const midtone=blend(violet,0x384387,.13+.1*cos(8*a+.23*y));
    const aura=pow(max(0,cos(a-.81)),46)*clamp((y-28)*.081);
    const fleck=.032*cos(57*a+sin(y*2.5))+.03*sin(39*a-2.1*y);
    return shade(blend(midtone,0x309883,.52*aura),(.85+fleck)*hammer(a,y));
  });
  const bottom = [
    [10.5,11.78,0x211f31],[10.5,11.25,0x43354a],[11.1,10.95,0x987044],
    [12.2,11,0xb08754],[12.6,11.4,0x483949],[12.8,11.9,0x29273b]
  ];
  lathe(vessel,brass,bottom,48);
  const neck = [
    [28.1,41.3,0x56332b],[28.75,41.7,0x92492b],[28.9,42,0xe48b3f],
    [28.8,42.45,0xffcb68],[28.3,42.85,0xa05228],[28.05,43,0x713321],
    [28.05,44.8,0x9c4e28],[28.6,45.25,0xc97632],[28.95,45.8,0xfaba55],
    [29,46.3,0x773523],[27.7,46.3,0x512c29]
  ];
  lathe(vessel,brass,neck,80,null,(a,y,c)=>shade(c,hammer(a,y)));
  const lip=[
    [27.9,45.6,0x272537],[29.3,45.74,0x2b2638],[30.9,46.09,0x343247],
    [31.8,46.86,0x515072],[32.1,47.45,0x675774],[32.22,48,0x353446],
    [32.4,49.05,0x383954],[32.1,50.35,0x5b6083],[31.34,51.48,0x69799a],
    [30.15,52.02,0x7a839e],[28.94,52.03,0x636e85],[27.83,51.68,0x415661],
    [27.02,50.95,0x375853],[26.54,50.02,0x385846],[26.5,47.3,0x353544],
    [27.9,45.6,0x272537]
  ];
  lathe(vessel,blue,lip,96,null,(a,y,c)=>shade(c,hammer(a,y)));
  lathe(vessel,gild,[[32.07,47.66,0x834326],[32.37,47.77,0xb77532],
    [32.53,48.02,0xffc359],[32.52,48.62,0xffd887],[32.34,48.9,0xab6125],[32.1,48.95,0x733627]],96);

  // Swept cabriole legs and cast leaf decorations.
  for(const a of [-.81,.81,PI]) {
    const leg=group(vessel,'Tripod leg');
    leg.rotation.y=a;
    const profile=[
      [.04,.25,23,1,0x25283f],[4.3,.25,23,1.18,0x29273b],[5.4,.5,23.1,1.2,0x39354c],
      [5.9,1.2,23.1,1.23,0x584b57],[5.98,2,23,1.23,0x675974],
      [5.5,3.3,22.7,1.22,0x4f4b67],[4.6,4.6,22.2,1.18,0x3f405b],
      [4.2,6.2,21.7,1.04,0x31334e],[4.4,8.1,21.3,1.02,0x414564],
      [5.6,10.8,21.1,.94,0x525976],[6.6,13.8,20.2,.96,0x465066],
      [6.6,16.6,19.5,1,0x322f4c],[4.5,18.5,19,1,0x25263c]
    ];
    lathe(leg,iron,profile.map(q=>[q[0],q[1],q[4]]),28,(t,r,y,j)=>{
      const f=profile[j];
      return V(r*sin(t)*(1+.22*clamp((y-2.5)*.22)),y,f[2]+r*f[3]*cos(t));
    });
    const brassToe=[[5.85,1.12,0x613223],[6.04,1.34,0xb55c2f],[6.13,1.68,0xffbd5c],
      [6.06,2.04,0xf9ab50],[5.79,2.31,0x915125]];
    lathe(leg,gild,brassToe,28,(t,r,y)=>V(r*sin(t),y,23+r*1.23*cos(t)));
    const bracket = spine([[0,5.6,26.45,.1,.12],[0,8.6,25.6,1.4,.7],[0,12.5,26.4,3.28,1.15],
      [0,15.7,27.24,4.36,1.4],[0,18.6,28.7,3.8,1.22],[0,21,30,2.6,.86],[0,24.3,31.21,.08,.09]]);
    tube(leg,brass,bracket,(u,v)=>shade(blend(0xa45124,0xfcb953,v),.8+.33*pow(cos(2*tau*u),4)),19,12);
    line(leg,gild,[[0,7,26.6,.02],[0,11.8,27.38,.33],[0,16,28.65,.44],[0,20,30.38,.27],[0,23,31.43,.025]],0xffd379,16);
    oval(leg,gild,V(0,15.9,28.55),[1.68,1.8,.84],0xffbd53).rotation.x=.38;
    oval(leg,blue,V(0,16.06,29.15),[.95,1.05,.51],0x444662,12,7).rotation.x=.38;
  }
  for(const direction of [-1,1]) {
    const ear=group(vessel,'Scalloped bronze ear');
    ear.rotation.y=direction*1.405;
    const scroll=spine([[0,32.4,30.15,2.2,3.7],[0,34.5,33.9,2.3,3],
      [0,37.1,39.1,1.93,2.53],[0,41.1,42.58,2.08,2.81],
      [0,46.1,43.67,2.53,3.46],[0,48.58,42.48,2.37,3.47],[0,48.15,39.55,2.18,3.05],
      [0,45.81,35.68,1.87,2.81],[0,44.01,31.6,1.97,3.3],[0,43.56,27.4,2.18,3.4]],V(1,0,0));
    tube(ear,brass,scroll,(u,v)=>shade(blend(0xab562e,0xffbb56,.18+.51*v-.28*cos(tau*u*2)),.96+.12*cos(5*tau*u)),40,16);
    band(ear,scroll,.196,.055,.37);
    band(ear,scroll,.743,.058,.34);
    for(const s of [-1,1]) {
      oval(ear,gild,V(3.02*s,46.56,42.96),[.82,1.96,1.91],0xffc565);
      oval(ear,blue,V(3.68*s,46.56,42.96),[.4,1.21,1.2],0x3c425e,12,8);
    }
    oval(ear,blue,V(0,33.92,31.49),[5.1,5.32,2.23],n=>blend(0x32324a,0x596782,.56+.47*n.y));
    oval(ear,brass,V(0,33.85,32.85),[4,4.09,1.44],0xbb6935);
  }

  // Bevelled relief pitched to the curved surface of the bell.
  function applique(shape,a,h,lift,mat,c,depth,bevel) {
    const geo=new THREE.ExtrudeGeometry(shape,{depth,bevelThickness:bevel,bevelSize:bevel,bevelSegments:2,curveSegments:9});
    geo.clearGroups();
    const points=geo.getAttribute('position'), rgb=[];
    for (let i=0; i<points.count; ++i) {
      const x=points.getX(i), y=points.getY(i)+h, z=points.getZ(i);
      const t=a+x/31, p=radial(radius(y,t)+lift+z,y,t);
      points.setXYZ(i,p.x,p.y,p.z);
      const col=shade(c,(.55+.56*clamp((z+bevel)/(depth+bevel*2)))*(.87+.26*clamp(.5+(y-h)*.073)));
      rgb.push(col.r,col.g,col.b);
    }
    geo.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
    geo.computeVertexNormals();
    mesh(vessel,mat,geo);
  }
  function starShape(w,h) {
    const s=new THREE.Shape();
    s.moveTo(0,h);
    s.quadraticCurveTo(w*.18,h*.14,w,0);
    s.quadraticCurveTo(w*.18,-h*.14,0,-h);
    s.quadraticCurveTo(-w*.18,-h*.14,-w,0);
    s.quadraticCurveTo(-w*.18,h*.14,0,h);
    return s;
  }
  // Two nested arcs form the inner and outer boundaries of the chased crescent.
  const tip=V(9.84,4.68,0);
  const outer=new THREE.CubicBezierCurve3(tip,V(10.94,-2.8,0),V(6.14,-8.75,0),V(0,-8.75,0));
  const inner=new THREE.CubicBezierCurve3(tip,V(7.28,-.68,0),V(4.22,-2.27,0),V(0,-2.27,0));
  const chase=[
    [0,-.1,0x8a4322],[0,.74,0xa14f27],[.022,1.13,0xe88e3b],[.061,1.32,0xffbe57],
    [.097,1.33,0xffc961],[.143,1.26,0xb55f2c],[.165,1.24,0xb86227],
    [.193,1.42,0xef9c42],[.34,1.79,0xffb749],[.58,1.95,0xffc360],
    [.83,1.76,0xffcc65],[.944,1.49,0xffd982],[.99,1.1,0xf09d41],[1,-.1,0x914125]
  ];
  for (const a of [0,PI]) {
    grid(vessel,gild,44,chase.length-1,(u,v,i,j)=>{
      const t=1-abs(u*2-1), [f,d]=chase[j];
      const p=outer.getPoint(t).lerp(inner.getPoint(t),f);
      const y=31.07+p.y, phi=a+Math.sign(u-.5)*p.x/31;
      return radial(radius(y,phi)+d*(.19+.81*clamp(t*4.5)),y,phi);
    },(u,v,i,j)=>shade(chase[j][2],.93+.09*sin(u*PI*4.6)),false);
    applique(starShape(3.64,5.31),a,34.65,.17,brass,0xbf702e,.79,.43);
    applique(starShape(3.63,5.38),a,34.65,1,gild,0xffd477,.51,.26);
    const gems=[0x298879,0x4ee69c,0xb4ff9c,0x5ffac3,0x259f93,0x197e79,0x1aba8a,0x34cf94];
    grid(vessel,inlay,8,2,(u,v,i,j)=>{
      const size=[1,.72,.006][j]*(i%2 ? .61:1), y=34.65+3.68*cos(u*tau)*size, t=a+2.21*sin(u*tau)*size/31;
      return radial(radius(y,t)+[1.5,2.15,2.75][j],y,t);
    },(u,v,i,j)=>j===2 ? 0xa3ffce:gems[i%8],true,true);
    for (const s of [-1,1]) {
      const accentPath = [[7.4,23.4,.01],[11.2,25.26,.26],[14.44,28.1,.34],[17.92,29.12,.41],[20.07,27.83,.37],[19.74,26.2,.31],[18.39,26.06,.25],[17.83,26.8,.03]];
      const nodes = accentPath.map(([x,h,w])=>{
        const t=a+s*x/31;
        const p=radial(radius(h,t)+.31,h,t);
        return [p.x,p.y,p.z,w];
      });
      line(vessel,gild,nodes,0xf4ae50,22);
      applique(starShape(1.42,2.15),a+.50*s,33.68,.07,gild,0xffc86d,.35,.16);
      for(const [x,y,r] of [[.34,29.93,.51],[.625,31.31,.46],[.66,35.37,.39],[.425,27.26,.36]]) {
        const t=a+s*x;
        oval(vessel,gild,radial(radius(y,t)+.13,y,t),[r,r,r],0xffc464,8,6);
      }
    }
  }
  for (let j=0; j<20; ++j) {
    const a=j*tau/20;
    const m=oval(vessel,gild,radial(28.14,43.84,a),[.86,.79,.46],0xffc65b,10,6);
    m.rotation.y=a;
  }

  // A shallow vortex, with the syrup swelling up against the rolled edge.
  const kettle = group(root,'Foxfire elixir');
  const wave = (x,z)=>{
    const r=Math.hypot(x,z), a=Math.atan2(x,z);
    return 50.38+.38*sin(.32*x+.16*z)+.22*cos(.31*z-.17*x)
      +.39*sin(.55*r+2*a)*clamp(r/6)+.85*pow(r/27.6,9);
  };
  const ripple = (a,r,off=0)=>{
    const x=sin(a)*r, z=cos(a)*r;
    return V(x,wave(x,z)+off,z);
  };
  grid(kettle,brew,96,37,(u,v)=>ripple(tau*u,27.91*v+.003),
    (u,v,i,j,p)=>{
      const a=tau*u,r=27.91*v;
      const current=.5+.5*sin(.54*r+2*a+.56*sin(3*a-.33*r));
      const t=clamp(.23+.46*current+.29*sin(.22*p.z-.18*p.x));
      const liquid=blend(0x009b69,0xa6fa25,pow(t,1.25));
      return blend(liquid,0xdcff80,clamp(13*(v-.89))*.88);
    },true,true);
  function froth(a,l,r1,r2,w,color){
    grid(kettle,foam,42,3,(u,v)=>{
      const t=a+l*u, r=r1+u*(r2-r1)+.46*sin(4*t)+w*pow(max(0,sin(PI*u)),.76)*(v-.5)*2;
      return ripple(t,r,.09+.08*sin(v*PI));
    },color,false,true);
  }
  froth(-.7,3.3,21.9,12.5,.65,0xbeff66);
  froth(2.79,3.13,24.3,15.16,.44,0xc6ff63);
  froth(-1.68,3.16,13.86,5.4,.56,0xbbff46);
  froth(-.2,1.39,23.68,18.49,.22,0xeaffaa);
  froth(.84,3.8,9.46,1.33,.3,0x9dff52);

  function spill(a,width,length,sway) {
    const base=[
      [22.5,49.26,.32,1.32],[26.6,50.95,1.17,1.24],[28.75,52.14,1.35,1.25],
      [30.65,52.07,1.24,1.13],[32.05,50.99,1.16,1.05],[32.44,49.08,1,.88],
      [32.35,47.21,.9,.62],[32.17,47-length*.39,.74,.42],
      [32.24,47-length*.68,.82,.46],[32.5,47-length*.84,1.11,.62],
      [32.62,47-length,.93,.49],[32.58,46.47-length,.46,.24],[32.58,46.28-length,.005,.001]
    ];
    const scroll=base.map(([r,y,w,d],i)=>{
      const p=radial(r,y,a+sway*(i/12)**1.5);
      return [p.x,p.y,p.z,w*min(1.48,width*.55),d*width];
    });
    const path=spine(scroll,V(cos(a),0,-sin(a)));
    tube(kettle,brew,path,(u,v)=>blend(0x00a965,0xbdf833,
      .25+.36*sin(tau*u)+.2*cos(v*2*tau)+.09*sin(v*27)),36,14);
    const s=path(.776);
    oval(kettle,gleam,s.p.clone().addScaledVector(s.b,s.w*.89).addScaledVector(s.n,-s.d*.34),[.2,.36,.19],0xdfff96,8,6);
  }
  spill(.779,3.13,12.9,.04);
  spill(.652,2.13,5.51,-.023);
  spill(.902,1.81,2.03,.03);
  spill(-.418,2.61,6.83,-.037);
  spill(-.515,1.55,2.59,-.01);
  spill(2.65,2.79,11.4,.08);
  spill(2.772,1.7,4.4,.04);

  // Coloured rims on each gas bubble and little paired, raised specular flecks.
  const toEye=V(.13,.51,1).normalize();
  function bubble(x,y,z,r,aspect=1) {
    const center=V(x,y,z), large=r>=1.4;
    const m=oval(kettle,pearl,center,[r,r*aspect,r],n=>{
      const angle=abs(n.dot(toEye));
      const edge=pow(clamp(1-angle*1.42),1.65);
      const c=blend(0x009d68,0xb6fb2e,.31+.48*n.y-.21*n.x+.19*sin(n.y*5.1));
      return blend(c,0xddff87,edge*.96);
    },large ? 22:10,large?14:7);
    if(large) {
      for(const [dx,dy,w,h] of [[-.38,.78,.243,.115],[.01,.873,.081,.063]]) {
        const n=V(dx,dy,sqrt(1-dx*dx-dy*dy));
        const p=V(n.x,n.y*aspect,n.z).multiplyScalar(r*.998).add(center);
        const shine=oval(kettle,gleam,p,[w*r,h*r,.038*r],0xf4ffdb,9,6);
        shine.quaternion.setFromUnitVectors(V(0,0,1),n);
        shine.rotateZ(.25);
      }
    }
    return m;
  }
  const simmer=[
    [-5,14.4,3.67],[-.1,15.8,1.48],[-8.5,17.6,1.54],[-10.6,16.65,.83],
    [-18,12.1,1.68],[-20,10.6,.94],[-20.5,-11.2,2.2],[-18.6,-15.1,1.02],
    [16,14.1,2.44],[17.9,11.48,1.12],[12.9,14.4,.81],[13.7,-13,1.36],
    [6.3,-16.5,3.27],[9.7,-15,1.29],[2.3,-19.6,.86],[-5.1,-13.7,1.93],
    [-3.54,-11.8,.82],[1.2,6.8,1.16],[.94,20.68,.75],[19.9,-3.8,2.07],
    [18.9,-7.5,.99],[23.34,2.9,.72],[-11.34,19.9,.62],[-13.1,19.34,.42]
  ];
  simmer.forEach(([x,z,r],i)=>bubble(x,wave(x,z)+r*(.09+.18*cos(i*4.76)),z,r,i%2?.73:.81));
  for (const args of [[-1.7,70.2,-5,3.54],[5.26,77.28,-6.1,1.71],
    [4.97,61.6,.5,1.9],[-1.82,57.71,7.13,1.16],[-6.17,75.25,-4.62,.93],
    [11.82,68.2,-9.5,1.08]]) bubble(...args);

  // Soft, ridged gills, a frilled stem and individual flakes of cream on each cap.
  function mushroom(x,z,r,twist,lean,pitch,k) {
    const shroom=group(root,'Embercap mushroom',x,49.24,z);
    shroom.rotation.set(pitch,twist,lean,'ZXY');
    shroom.scale.setScalar(r);
    const stalk=spine([[0,-.35,0,.29],[.08,.31,0,.32],[.05,.73,0,.217],
      [-.03,1.05,.03,.16],[-.07,1.34,.05,.19],[-.05,1.65,.04,.28]]);
    tube(shroom,cork,stalk,(u,v)=>shade(blend(0xffd791,0xfff8cd,.13+.78*sin(PI*v)),.97+.05*cos(9*tau*u+.7*v)),18,18);
    const frill=group(shroom,'Milk frill',-.03,1.03,.03);
    lathe(frill,cork,[[.13,-.06,0xca834d],[.337,-.135,0xe9a961],[.36,-.11,0xffe7a4],
      [.308,-.02,0xffefb4],[.18,.09,0xffd992]],36,(a,q,y)=>radial(q*(1+.064*cos(9*a)),y+.03*sin(9*a),a));
    const hat=group(shroom,'Vermilion cap',-.05,1.48,.045);
    hat.rotation.z=.078*k;
    const skin=[
      [1,.101,0x92232b],[.98,.218,0xbb1921],[.89,.382,0xd3251c],
      [.76,.547,0xed3024],[.604,.7,0xfd4524],[.408,.819,0xff5c33],
      [.214,.882,0xff783e],[.08,.902,0xff8843],[.0001,.905,0xff8742]
    ];
    function cap(a,q,y) {
      const p=radial(q*(1+.034*cos(3*a+.84*k)+.023*sin(5*a+.12*k)+.011*sin(8*a)),y+.048*q*q*sin(4*a+.55*k),a);
      p.x-=.106*y*y;
      p.z+=.063*y*y;
      return p;
    }
    lathe(hat,red,skin,40,cap,(a,y,c)=>shade(c,.95+.066*sin(7*a+y)+.026*sin(19*a-4*y)));
    const gills=[[.05,.135,0xc57741],[.25,.091,0xdd904f],[.67,-.054,0xe39d5b],
      [.84,-.09,0xf8bb6b],[.955,-.057,0xffdb91],[.991,.013,0xffe7ac],[1,.101,0xffc96f]];
    lathe(hat,cork,gills,56,(a,q,y,j)=>cap(a,q,y+(j<5 ? .022*cos(a*28):0)),
      (a,y,c,j)=>shade(c,j<5 ? .91-.17*cos(a*28):1));
    function patch(a,q,w,scale) {
      let j=1;
      while (j<skin.length-1 && q<skin[j][0]) j++;
      const [q1,y1]=skin[j-1], [q2,y2]=skin[j];
      const y=y1+(y2-y1)*(q-q1)/(q2-q1), p=cap(a,q,y);
      const n=cap(a+.004,q,y).sub(p).cross(cap(a,q2,y2).sub(cap(a,q1,y1))).normalize();
      const dot=oval(hat,cork,p,[w,w*scale,.025+w*.19],0xffe1a9,10,6);
      dot.quaternion.setFromUnitVectors(V(0,0,1),n);
    }
    for(let j=0;j<10;++j) patch(j*tau/10+.16*k,.88+.039*sin(j*8.4),.083+.033*sin(5.3*j+k),1+.16*cos(j*5.2));
    for(let j=0;j<7;++j) patch(j*tau/7+.36+.12*k,.58+.057*sin(j*3.54+k),.108+.038*sin(j*3+k),1+.22*sin(j*2.6));
    patch(.32*k,.21,.148,1.15);
    patch(2.83,.26,.106,.96);
    patch(4.62,.35,.046,1.2);
  }
  mushroom(-14.33,-4.96,8.39,.05,.303,-.23,1);
  mushroom(-11.81,5.5,5.69,-.1,-.42,.08,-1);

  function herb(origin,tip,width,fold,roll) {
    const base=V(...origin),end=V(...tip);
    const axis=end.clone().sub(base);
    const side=axis.clone().cross(V(.17,.26,1)).normalize().applyAxisAngle(axis.clone().normalize(),roll);
    const normal=side.clone().cross(axis).normalize();
    const p=(u,v)=>{
      const swell=pow(max(0,sin(v*PI)),.85);
      return base.clone().lerp(end,v).addScaledVector(side,width*u*swell*(1+.1*sin(28*v)))
        .addScaledVector(normal,swell*(fold-.68*abs(u)));
    };
    for(const s of [1,-1]) grid(root,leaf,4,12,(u,v)=>p((u-.5)*2,v).addScaledVector(normal,s*.115*sin(PI*u)*sin(PI*v)),
      (u,v)=>shade(blend(0x055661,0x60c774,v),.79+.34*abs(u-.5)*2),false,s<0);
    const nodes=[];
    for (let j=0;j<=7;j++) {
      const q=p(0,j/7).addScaledVector(normal,.115*sin(j*PI/7));
      nodes.push([q.x,q.y,q.z,.17*(1-j/7)+.01]);
    }
    line(root,leaf,nodes,0xb2e778,13,6);
  }
  herb([-16.95,49,-2.19],[-28.52,58.79,-.37],2.91,1.18,-.4);
  herb([-15.44,49,-1.36],[-25.58,55.42,6.28],2.34,1.03,.28);
  herb([-6.72,49.5,-6.68],[-6.36,59.12,-12.42],2.3,.88,.52);
  herb([-5.91,49.5,-6.27],[.56,57.25,-11.42],2.31,1.22,-.18);

  // The dipping spoon has a hollow cherrywood bowl edged in brass.
  const ladle=group(root,'Crook handled ladle');
  const scoop=group(ladle,'Turned bowl',10.44,52.15,1.88);
  scoop.rotation.set(.51,0,.42);
  lathe(scoop,wood,[[.01,-4.87,0x7c3023],[2.8,-4.59,0x863322],[5.45,-3.25,0xa54526],
    [7.03,-1.86,0xc26430],[8.03,-.34,0xc25d27],[7.35,.1,0xea9042],[6.81,-.91,0xe28a3b],
    [5.94,-1.68,0xc16327],[4.11,-2.74,0xab421e],[2.4,-3.29,0x732821],[.01,-3.53,0x5b2023]],40,
    (a,r,y)=>V(r*sin(a),y,r*cos(a)*1.12),(a,y,c)=>shade(c,.93+.1*cos(y*4+sin(a*3))));
  lathe(scoop,gild,[[7.69,-.94,0x883920],[8.14,-.72,0xc1682b],[8.27,-.29,0xffc857],
    [8.18,.12,0xffdd81],[7.81,.38,0xffce66],[7.46,.22,0xb15324],[7.27,-.15,0x73311d]],
    44,(a,r,y)=>V(r*sin(a),y,r*cos(a)*1.12));
  const handle=spine([[15.04,54.35,-3.75,.24,.22],[16.82,58.11,-4.03,2.21,1.71],
    [18.95,61.74,-5.52,1.85,1.4],[20.78,66.28,-7.51,1.61,1.29],
    [23.53,71.47,-9.14,1.88,1.4],[26.86,75.42,-10.18,2.27,1.6],
    [30.43,79.13,-10.96,2.52,1.88],[33.08,83.33,-11.35,2.79,2.02],
    [37.21,85.47,-11.3,2.38,1.85],[40.6,84.62,-11.31,1.99,1.67],
    [41.88,81.6,-11.39,1.73,1.46],[40.15,79.18,-11.43,1.53,1.32],
    [37.92,79.35,-11.4,1.33,1.21],[37.06,80.81,-11.36,1.03,.93],
    [37.39,81.78,-11.34,.03,.02]]);
  tube(ladle,wood,handle,(u,v)=>{
    const grain=tau*u*7+.64*sin(v*13+tau*u)+.59*sin(v*7.2+tau*u*3);
    const t=.53+.19*cos(tau*u-.6)+.12*sin(grain)+.07*cos(grain*2.1)+.11*sin(v*23);
    return blend(0x51151a,0xd96624,t);
  },86,26);
  for (const [t,w,h] of [[.072,.084,.44],[.137,.021,.28],[.275,.025,.26],[.326,.057,.39],[.389,.021,.29],[.494,.041,.31],[.856,.049,.25]]) band(ladle,handle,t,w,h,20);
  oval(ladle,gild,V(15.47,56.69,-3.15),[1.77,1.44,1.77],0xe89e43);
  oval(ladle,brass,V(14.97,57.29,-1.68),[.64,.64,.43],0xad5a2e,12,7);
  const finial=handle(.49);
  for (const s of [-1,1]) {
    const p=finial.p.clone().addScaledVector(finial.n,2.18*s);
    oval(ladle,gild,p,[1.66,1.66,.49],0xffc568,14,8);
    p.addScaledVector(finial.n,.33*s);
    oval(ladle,inlay,p,[1.11,1.1,.56],n=>blend(0x0a9376,0x83ffb1,.45+.43*n.y),14,8);
  }
  for(const t of [.056,.121,.53,.88]) {
    const grain=[];
    for (let j=0;j<=22;++j) {
      const f=handle(.149+j*.036);
      const a=tau*t+.09*sin(.6*j+t*4);
      const q=f.p.clone().addScaledVector(f.b,f.w*sin(a)).addScaledVector(f.n,f.d*cos(a));
      grain.push([q.x,q.y,q.z,.028+.065*sin(PI*j/22)]);
    }
    line(ladle,wood,grain,0x944023,55,5);
  }
  return root;
}
