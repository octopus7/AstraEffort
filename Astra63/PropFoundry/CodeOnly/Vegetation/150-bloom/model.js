import * as THREE from 'three';

// 민들레 홀씨. Place the root at ground level. Dimensions are drawn in cm.
export const view = [.27, .32, 1];

export function createProp() {
  const group = new THREE.Group();
  group.name = '민들레 홀씨';
  const { cos, sin, PI, max } = Math, tau = 2*PI;
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const add=(p,v,r=1)=>p.clone().addScaledVector(v,r);
  const diff=(a,b)=>a.clone().sub(b);
  const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
  const tint=(a,b,t)=>new THREE.Color(a).lerp(new THREE.Color(b),t);
  let seed=3817;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const mat=(name,side=THREE.FrontSide,roughness=.7)=>({name,side,roughness,p:[],i:[],c:[],uv:[]});
  const blade=mat('Dandelion greens | folded toothed leaves',THREE.DoubleSide);
  const stem=mat('Flower scape | sage and chartreuse',THREE.FrontSide,.47);
  const fruit=mat('Ripe seed | amber brown and straw',THREE.DoubleSide);
  const down=mat('Silk parachutes | pale ivory',THREE.DoubleSide,.84);
  function vertex(m,a,color,u=.5+a.x*.03,v=a.y*.03) {
    m.p.push(a.x*.01,max(0,a.y)*.01,a.z*.01);
    const c=new THREE.Color(color).multiplyScalar(m===down ? .76 : m===blade ? .84 : .91);
    m.c.push(c.r,c.g,c.b);
    m.uv.push(u,v);
    return m.p.length/3-1;
  }
  const tri=(m,a,b,c)=>m.i.push(a,b,c);
  function band(m,a,b,loop=true) {
    for(let j=0;j<a.length-(loop?0:1);j++) {
      const k=(j+1)%a.length;
      m.i.push(a[j],a[k],b[j],b[j],a[k],b[k]);
    }
  }
  const axes=n=>{
    const u=V(0,0,0).crossVectors(n,Math.abs(n.y)>.92?V(0,0,1):V(0,1,0)).normalize();
    return [u,n.clone().cross(u)];
  };
  const radial=(u,v,a)=>u.clone().multiplyScalar(cos(a)).addScaledVector(v,sin(a));
  function tube(m,rows,n) {
    let u,prev;
    rows.forEach(([p,r,c],i)=>{
      const w=diff(rows[Math.min(rows.length-1,i+1)][0],rows[max(i-1,0)][0]).normalize();
      if(!u) u=axes(w)[0];
      const v=w.clone().cross(u).normalize();
      u=v.clone().cross(w);
      const row=seq(n,j=>vertex(m,add(p,radial(u,v,j*tau/n),r),c,j/n,i/(rows.length-1)));
      if(prev) band(m,prev,row);
      else for(let j=2;j<n;j++) tri(m,row[0],row[j],row[j-1]);
      prev=row;
    });
    for(let j=2;j<n;j++) tri(m,prev[0],prev[j-1],prev[j]);
  }
  // Successive edge lobes point back down the rib rather than straight out.
  const shape=[[0,0,.038],[.12,.09,.10],[.24,.17,.45],[.29,.29,.18],[.39,.305,.67],[.44,.442,.27],
    [.54,.438,.87],[.59,.582,.35],[.69,.601,.98],[.746,.74,.4],[.822,.728,1.01],[.89,.884,.69],[1,1,.014]];
  function leaf(az,length,height,arch,width,hue,twist) {
    const dir=V(sin(az),0,cos(az)), side=V(cos(az),0,-sin(az));
    const bend=(rand()-.5)*.38;
    const base=t=>add(add(V(0,.12+height*t+arch*sin(PI*t),0),dir,t*length),side,t*t*bend*length);
    const deep=tint(0x175141,0x346738,hue),light=tint(0x55a055,0xb7ce49,hue);
    const vein=tint(0xa4c458,0xf4da72,hue);
    let last;
    shape.forEach(([t,st,q],j)=>{
      const mid=base(t), rib=.115*(1-t*.93),wid=q*width;
      const col=tint(deep,light,.14+.73*t);
      const wings=[-1,1].map(s=>{
        const irregular=s*.009*sin(az*2+j*1.13)*sin(PI*t);
        const w=wid*(.87+.22*rand());
        const edge=add(base(st+irregular),side,s*w);
        edge.y=max(.13,edge.y+w*(.16+s*twist*(.33+t)+.12*sin(t*12+az)));
        const fold=mid.clone().lerp(edge,.65);
        fold.y-=w*.11;
        return [vertex(blade,add(mid,side,s*rib),col,.5+s*.022,t),
          vertex(blade,fold,tint(col,light,.08+(s+1)*.11),.5+s*.33,t),
          vertex(blade,edge,tint(col,0xd7d855,.045+q*q*.24),.5+s*.5,st)];
      });
      const midline=mid.clone(); midline.y+=rib*.77;
      const row=[...wings[0].reverse(),vertex(blade,midline,tint(deep,vein,.61+.32*t),.5,t),...wings[1]];
      if(last) band(blade,last,row,false);
      last=row;
    });
  }
  for(let j=0;j<12;j++) {
    const a=j*2.4+.24;
    leaf(a,9.5+rand()*4.2,j%3===0?.38:1.5+rand()*2.6,1.36+rand()*1.8,1.13+rand()*.99,rand(),.43*sin(j*7));
  }
  for(let j=0;j<5;j++) leaf(j*tau/5+.7,4.4+rand()*2,5+rand()*4.4,1.6,1.07,.57+rand()*.35,.35*sin(j*2));

  function scape(points,r) {
    const line=new THREE.CubicBezierCurve3(...points);
    const rows=seq(14,j=>{
      const t=j/13, c=t<.67?tint(0x467526,0xc1d95f,t/.67):tint(0xc1d95f,0x819b36,(t-.67)/.33);
      return [line.getPoint(t),r*(1.32-.48*t+.17*t**12),c];
    });
    tube(stem,rows,8);
    return [points[3],line.getTangent(1)];
  }
  // The radiating achenes taper to a fine hair and splay into miniature,
  // curved parachutes. Everything is cut geometry, including the fringes.
  function tuft(origin,axis,scale,spread,wind) {
    const [u,v]=axes(axis);
    const f=rand(), len=scale*(.88+rand()*.19);
    const core=add(origin,axis,.79*scale);
    const shoulder=add(origin,axis,1.51*len);
    const apex=add(add(origin,axis,len*3.09),V(1,.3,0),wind*len);
    const gold=tint(0xa46b31,0xe5bb67,f);
    const rim=tint(0xffefcf,0xe4f2ff,rand());
    const base=tint(0xceb78a,0xfff1c3,.21+.72*f);
    const phase=rand()*tau;
    const cross=radial(u,v,phase);
    const cross2=axis.clone().cross(cross);
    // Crossed ribbons preserve the silhouette of the individual seed stalks.
    for(const d of [cross,cross2]) {
      const heel=vertex(fruit,core,0x775126);
      const l=vertex(fruit,add(shoulder,d,-.076*scale),gold);
      const r=vertex(fruit,add(shoulder,d,.076*scale),gold);
      const t=vertex(fruit,add(shoulder,axis,.14*scale),base);
      tri(fruit,heel,r,l);tri(fruit,l,r,t);
      const a=vertex(fruit,add(shoulder,d,-.027*scale),base);
      const b=vertex(fruit,add(shoulder,d,.027*scale),base);
      const z=vertex(fruit,add(apex,d,.02*scale),rim);
      const w=vertex(fruit,add(apex,d,-.02*scale),rim);
      fruit.i.push(a,b,z,a,z,w);
    }
    const center=vertex(down,apex,base,.5,.5);
    const count=16;
    for(let j=0;j<count;j++) {
      const a=phase+tau*(j+.16*rand())/count;
      const d=radial(u,v,a),tan=axis.clone().cross(d);
      const len=spread*scale*(.81+rand()*.3);
      const hump=add(add(apex,d,len*.51),axis,len*.22);
      const tip=add(add(add(apex,d,len),axis,len*(.36+.25*rand())),tan,(rand()-.5)*len*.3);
      const halfwidth=(.052+.035*rand())*len;
      const l=vertex(down,add(hump,tan,-halfwidth),rim,.5+cos(a)*.26,.5+sin(a)*.26);
      const r=vertex(down,add(hump,tan,halfwidth),rim,.5+cos(a)*.26,.5+sin(a)*.26);
      const o=vertex(down,tip,0xfffcf1,.5+cos(a)*.5,.5+sin(a)*.5);
      down.i.push(center,l,r,r,l,o);
    }
  }
  function head([p,axis],scale,count,blown) {
    const [u,v]=axes(axis);
    const pos=h=>add(p,axis,h*scale);
    tube(stem,[[pos(-.55),.27*scale,0x639534],[pos(-.24),.79*scale,0x98b445],[pos(.28),.93*scale,0x879239],
      [pos(.53),.92*scale,0xc7b574],[pos(1.07),.82*scale,0xe1cb8d],[pos(1.44),.38*scale,0xf9e4b6],[pos(1.5),.16*scale,0xf4da9f]],11);
    for(let j=0;j<13;j++) {
      const d=radial(u,v,tau*j/13),tan=axis.clone().cross(d);
      const b=vertex(blade,add(pos(.38),d,.77*scale),0x66722d);
      const k=add(pos(.18),d,1.26*scale);
      const l=vertex(blade,add(k,tan,-.25*scale),0x97b54c);
      const r=vertex(blade,add(k,tan,.25*scale),0x6c9934);
      const end=vertex(blade,add(pos(-(.68+.91*rand())),d,(1.24+.33*rand())*scale),0xc6bb54);
      blade.i.push(b,l,r,r,l,end);
    }
    for(let j=0;j<count;j++) {
      const a=j*2.399963, h=1-1.905*(j+.5)/count;
      const d=add(axis.clone().multiplyScalar(h),radial(u,v,a),Math.sqrt(1-h*h)).normalize();
      if(blown && (d.x+.33*d.y-.24*d.z>.04+.38*rand() || rand()<.12)) continue;
      tuft(pos(.68),d,scale,blown?1.28:1.18,blown ? .11 : .023);
    }
  }
  head(scape([V(.1,0,.08),V(.15,11,-.47),V(5.83,17,-.05),V(3.67,24.08,-.44)],.225),1,108,false);
  head(scape([V(-.16,0,.09),V(-1.72,9,1.31),V(-4.29,7.44,.84),V(-5.72,15.04,2.17)],.18),.817,77,true);

  for(const m of [stem,blade,fruit,down]) {
    const geometry=new THREE.BufferGeometry();
    for(const [key,values,size] of [['position',m.p,3],['color',m.c,3],['uv',m.uv,2]])
      geometry.setAttribute(key,new THREE.Float32BufferAttribute(values,size));
    geometry.setIndex(m.i);
    geometry.computeVertexNormals();
    const material=new THREE.MeshStandardMaterial({name:m.name,vertexColors:true,side:m.side,roughness:m.roughness});
    const mesh=new THREE.Mesh(geometry,material);
    mesh.name=m.name;
    group.add(mesh);
  }
  return group;
}
