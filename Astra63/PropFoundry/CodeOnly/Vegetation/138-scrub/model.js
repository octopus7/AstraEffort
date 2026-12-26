import * as THREE from 'three';

// 작은 고사리 — the rhizome sits on the XZ plane. Dimensions in metres.
export const view = [.46,.55,1];
export function createProp() {
  const fern=new THREE.Group();
  fern.name='작은 고사리';
  const {PI,sin,cos,pow}=Math, V=(...a)=>new THREE.Vector3(...a);
  const Y=V(0,1,0),C=a=>new THREE.Color(a);
  const lerp=(a,b,t)=>C(a).lerp(C(b),THREE.MathUtils.clamp(t,0,1));
  const batches=new Map();
  function patch(name,n,m,vertex,reverse=false){
    if(!batches.has(name)) batches.set(name,{p:[],c:[],uv:[],ix:[]});
    const {p,c,uv,ix}=batches.get(name);
    const base=p.length/3;
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
      const u=i/n,v=j/m,[q,col]=vertex(u,v,i,j);
      p.push(q.x,q.y,q.z); c.push(col.r,col.g,col.b); uv.push(u,v);
      if(i<n&&j<m) {
        const a=base+j*(n+1)+i,b=a+1,d=b+n,e=d+1;
        if(reverse) ix.push(a,d,b,d,e,b); else ix.push(a,b,d,d,b,e);
      }
    }
  }
  const foliage='Folded fern leaflets', stalk='Green-gold midribs',bud='Spring fiddleheads';
  function tube(name,at,radius,colour,side,steps,n=6) {
    const rows=[];
    for(let j=0;j<=steps;j++){
      const t=j/steps,T=at(t+.0001).sub(at(t-.0001)).normalize();
      const B=side.clone().cross(T).normalize(),A=T.clone().cross(B);
      rows.push([at(t),A,B,radius(t),colour(t)]);
    }
    patch(name,n,steps,(u,t,i,j)=>{
      const [q,A,B,r,c]=rows[j],a=2*PI*u;
      return [q.clone().addScaledVector(A,r*sin(a)).addScaledVector(B,r*cos(a)),c];
    });
  }
  const leafColours=[
    [0x0b2f2a,0x08734c,0x90c843],[0x0c382f,0x2d8042,0xb8d548],
    [0x0c322c,0x086451,0x60b450],[0x0e422f,0x369a43,0xcbdd4a]
  ];
  // The two rows are offset. Their folds open towards the growing tip.
  function pinna(p,T,L,N,len,width,root,tip,s,lift,tilt,terminal=false) {
    const normal=N.clone().applyAxisAngle(T,tilt);
    const blade=terminal?T.clone():L.clone().multiplyScalar(s);
    const breadth=terminal?L:T;
    const bladeWidths=[.14,.82,1,.76,.53,.008];
    patch(foliage,3,5,(u,v,i,j)=>{
      const edge=[-1,-.065,.065,1][i],dist=Math.abs(edge);
      const l=len*v, slant=terminal?.06:.35+.31*v;
      const w=width*bladeWidths[j]*edge;
      const pos=p.clone().addScaledVector(blade,l-(terminal?0:w*.36))
        .addScaledVector(breadth,l*slant+w)
        .addScaledVector(normal,len*(lift*v+.098*sin(PI*v)-.118*v*v*v)-.29*Math.abs(w));
      if(!terminal) pos.addScaledVector(N,edge*width*.14*sin(PI*v));
      const col=root.clone().lerp(tip,.91*v);
      if(dist<.1)col.lerp(C(0xb9cf55),.104+.07*v);
      col.multiplyScalar((i===0?.86:i===3?1.13:1.04)*(.73+.26*sin(PI*v*.72)));
      return [pos,col];
    },!terminal&&s>0);
  }
  function frond(k,az,reach,h,dip,length,bend,count,palette){
    const R=V(cos(az),0,sin(az)),E=R.clone().cross(Y);
    const [shadow,middle,light]=leafColours[palette];
    const at=t=>R.clone().multiplyScalar(.006+reach*(.18*t+.82*t*Math.abs(t)**.63))
      .addScaledVector(Y,.0004+h*sin(1.67*t)-dip*t*t*t)
      .addScaledVector(E,bend*sin(t*PI));
    tube(stalk,at,t=>.00268*(1-.938*t),t=>lerp(0x385527,0xcad852,.08+.84*t),E,13,5);
    tube(stalk,t=>at(t*.091).addScaledVector(R,.004*t*t),t=>.00385*(1.007-t*t),t=>lerp(0x603f25,0xae873c,t),E,4,5);
    for(const s of [-1,1]) for(let j=0;j<=count;j++){
      if(j===count&&s===-1) continue;
      const end=j===count, r=j/count, t=end?.922:.184+.778*(j+(s<0?.35:0))/count;
      const T=at(t+.001).sub(at(t-.001)).normalize();
      const spin=.31*sin(3.34*t+k*1.727)+.115*sin(3.2*j+k)+bend*2;
      const L=E.clone().addScaledVector(T,-T.dot(E)).normalize().applyAxisAngle(T,spin);
      const N=L.clone().cross(T).normalize(),wobble=sin(k*21+j*48+s*2.45);
      const len=length*(end?.799:(.59+.55*sin(PI*(.98*r+.1))-.19*r))*(1+.067*wobble);
      const width=length*(end?.125:.163+.039*sin(r*PI)-.048*r)*(1+.09*wobble);
      const start=lerp(shadow,middle,.24+.72*t);
      const tip=lerp(middle,light,.06+.54*t*t+.073*wobble);
      start.multiplyScalar(.85+.139*sin(j*5.33+k)+.13*t);
      pinna(at(t),T,L,N,len,width,start,tip,s,.192+.066*wobble,.32*wobble,end);
    }
  }
  // Outer fronds first, then the recent upright growth.
  [
    [-.18,.214,.201,.117,.056,.019,10,1],
    [.73,.17,.137,.078,.044,-.012,8,2],
    [1.65,.225,.149,.102,.054,.018,10,1],
    [2.5,.186,.158,.079,.05,-.02,9,0],
    [3.12,.224,.211,.119,.056,-.006,10,2],
    [3.98,.193,.182,.082,.049,.017,9,1],
    [5.175,.211,.193,.109,.054,-.013,10,0],
    [5.92,.137,.242,.051,.05,.013,10,0],
    [3.44,.126,.257,.034,.053,-.018,10,3],
    [1.034,.102,.211,.041,.043,.009,9,3]
  ].forEach((args,k)=>frond(k,...args));

  function crozier(origin,dir,y,rad) {
    const side=dir.clone().cross(Y),base=origin.clone().setY(0);
    const loop=(t)=>{
      const angle=PI+t*PI*3.62,r=rad*(1-.934*t);
      return origin.clone().addScaledVector(dir,rad+cos(angle)*r).addScaledVector(Y,-sin(angle)*r);
    };
    tube(bud,t=>base.clone().multiplyScalar(.2+.8*sin(PI*t*.5)).setY(.002+y*t).addScaledVector(dir,-.009*sin(t*PI)),
      t=>.0034-.001*t,t=>lerp(0x518133,0xc6de54,t),side,10,6);
    tube(bud,loop,t=>.00248+.00058*t,t=>lerp(0xb9d74a,0x7fab30,t),side,25,7);
    for(let j=1;j<=7;j++){
      const p=loop(j*.073),T=loop(j*.073+.003).sub(p).normalize(),N=T.clone().cross(side).normalize();
      const m=.0123-.000786*j;
      tube(bud,t=>p.clone().addScaledVector(T,m*t).addScaledVector(N,m*(.42*sin(PI*t)+.202*t)),
        t=>.00362*(.019+sin(PI*t)),t=>lerp(0x48872e,0xe3f068,t),side,4,5);
    }
  }
  crozier(V(.018,.262,-.006),V(.93,0,-.367).normalize(),.262,.018);
  crozier(V(-.04,.172,.058),V(-.8,0,.6),.172,.013);
  for(const [name,b] of batches) {
    const geo=new THREE.BufferGeometry();
    for(const [key,a,n] of [['position',b.p,3],['color',b.c,3],['uv',b.uv,2]])
      geo.setAttribute(key,new THREE.Float32BufferAttribute(a,n));
    geo.setIndex(b.ix);
    geo.computeVertexNormals();
    const mat=new THREE.MeshStandardMaterial({name,vertexColors:true,side:THREE.DoubleSide,metalness:0,roughness:.72});
    const mesh=new THREE.Mesh(geo,mat); mesh.name=name; fern.add(mesh);
  }
  return fern;
}
