import * as THREE from 'three';

// 평평한 판석층 | flat-bedded slate. Ground centred, about 3.0 × 1.8 m.
// The sloping beds run uninterrupted through the separate fracture blocks.
export const view = [.49,.53,1];

export function createProp() {
  const group=new THREE.Group();
  group.name='평평한 판석층';
  const pos=[],rgb=[],uv=[],indices=[];
  const {sin,cos,abs,min,max,hypot}=Math;
  const tint=(hex,k=1)=>new THREE.Color(hex).multiplyScalar(k);
  const rand=n=>{
    const q=sin(n*72.571+3.726)*14781.075;
    return q-Math.floor(q);
  };
  const point=(x,y,z,color,u=x,v=z)=>{
    pos.push(x,y,z);
    rgb.push(color.r,color.g,color.b);
    uv.push(.5+u*.28,.5+v*.28);
    return pos.length/3-1;
  };
  const boundary=[
    [-1.49,-.06],[-1.37,.38],[-1.19,.59],[-.77,.63],[-.45,.825],
    [.16,.87],[.47,.76],[.68,.59],[1.21,.49],[1.46,.18],[1.41,-.27],
    [1.28,-.53],[.89,-.74],[.23,-.85],[-.1,-.74],[-.65,-.88],
    [-1.13,-.64],[-1.2,-.43],[-1.42,-.3]
  ];
  // A joint can cross several layers. Its lip erodes separately on each side.
  function cut(polygon,slope,offset,sign) {
    const out=[];
    const test=([x,z])=>sign*(x+z*slope-offset)-.004;
    polygon.forEach((a,i)=>{
      const b=polygon[(i+1)%polygon.length];
      const u=test(a),v=test(b);
      if(u>=0) out.push(a);
      if((u>=0)!==(v>=0)){
        const f=u/(u-v);
        out.push([a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]);
      }
    });
    const broken=[];
    out.forEach((a,i)=>{
      const b=out[(i+1)%out.length];
      broken.push(a);
      if(abs(test(a))+abs(test(b))<1e-5 && abs(a[1]-b[1])>.38) {
        const steps=Math.ceil(abs(a[1]-b[1])/.19);
        for(let j=1;j<steps;++j) {
          const [x,z]=land(a,b,j/steps);
          broken.push([x+.052*sin(7*z)+.037*cos(19*z),z]);
        }
      }
    });
    return broken;
  }
  const slope=(x,z)=>-.034*x-.019*z;
  function mineral(x,z,seed) {
    return .93+.13*sin(x*5.3+z*3.4+seed)+.064*cos(z*15-7.5*x)
      +.08*sin(10.7*x+z*13.2+seed)+.037*sin(x*33+z*22-.8*seed);
  }
  const land=(p,q,k)=>[p[0]+k*(q[0]-p[0]),p[1]+k*(q[1]-p[1])];
  const dist=(p,q)=>hypot(q[0]-p[0],q[1]-p[1]);
  const unit=(p,q)=>[(q[0]-p[0])/dist(p,q),(q[1]-p[1])/dist(p,q)];
  function rock(poly,base,height,tone,seed,width) {
    const h=height-base, dark=tint(0x272535),top=tint(tone).lerp(tint(0x868273),.14);
    const center=poly.reduce((p,q)=>[p[0]+q[0]/poly.length,p[1]+q[1]/poly.length],[0,0]);
    const outline=[];
    // Cut the corners by hand-sized, unequal amounts and break up broad faces.
    for(let i=0;i<poly.length;i++) {
      const p=poly[i],q=poly[(i+1)%poly.length],past=poly[(i+poly.length-1)%poly.length];
      const size=min(dist(p,q)*.22,dist(p,past)*.24,.024+.092*rand(seed+i*71));
      outline.push(land(p,past,size/dist(p,past)),land(p,q,size*.73/dist(p,q)));
      const edge=dist(p,q), count=Math.floor(edge/.23);
      for(let j=0;j<count;++j) {
        const v=land(p,q,(j+1)/(count+1));
        const s=.002+.018*rand(i*7+seed+j);
        outline.push(land(v,center,s));
      }
    }
    const N=outline.length;
    const shape=outline.map((p,i)=>{
      const [nx,nz]=unit(p,center);
      return {p,nx,nz,chip:rand(234*i+seed),frost:rand(i*311+3*seed),band:sin(9*p[0]+3*p[1]+seed)};
    });
    const rings=[];
    const edge=min(.046,h*.19)*width;
    const full=h>.11;
    const sections=full?[
      [0,1.43,.36],[.075,.81,.49],[.2,.28,.77],[.42,.04,.96],[.55,.1,.81],
      [.61,-.018,.99],[.83,.09,1.07],[.95,.6,1.27],[1,1.33,1.12]
    ]:[[0,1.2,.31],[.21,.41,.54],[.55,.01,.86],[.84,.23,1.08],[1,1.4,1.14]];
    for(const [t,inset,value] of sections) {
      rings.push(shape.map(({p,nx,nz,chip,frost,band},i)=>{
        const side=sin(t*Math.PI);
        const d=edge*(inset*(.45+1.11*chip)+side*(.52*band+.41*(frost-.5)));
        const x=p[0]+d*nx, z=p[1]+d*nz;
        const y=(base===0?0:base+slope(x,z))*(1-t)+(height+slope(x,z))*t
          +side*h*((chip-.5)*.187+band*.083+.066*cos(8*t+i*.3));
        const col=tint(tone).lerp(dark,(1-t)**3*.62);
        col.lerp(top,t*t).lerp(tint(0xac7953),.19*max(0,frost*2-1));
        col.multiplyScalar(value*mineral(x,z,seed)*(.83+.24*chip));
        return point(x,y,z,col,i/N,y);
      }));
    }
    function bridge(low,high) {
      for(let i=0;i<N;++i) {
        const j=(i+1)%N;
        indices.push(low[i],low[j],high[j],low[i],high[j],high[i]);
      }
    }
    for(let i=1;i<rings.length;++i) bridge(rings[i-1],rings[i]);
    const bottom=point(center[0],base===0?0:base+slope(...center),center[1],tint(tone,.48));
    for(let i=0;i<N;++i) indices.push(bottom,rings[0][(i+1)%N],rings[0][i]);
    // Shallow sweeping runs of ochre mineral, with a rubbed light rim.
    const surface=(x,z)=>{
      const warmth=sin(5.2*x+7*z-.3*seed+.76*sin(4*x-3*z));
      return top.clone().lerp(tint(0x9e8468),.24*max(0,warmth)).multiplyScalar(mineral(x,z,seed)*.94);
    };
    const rim=rings[rings.length-1];
    const coords=rim.map(i=>[pos[3*i],pos[3*i+2]]);
    let layer=rim;
    const count=h>.18 || height>.55 ? 11:2;
    for(let k=1;k<=count;++k) {
      const inner=coords.map((p,i)=>{
        const [x,z]=land(p,center,(k+.45*rand(i*6+k+seed))/(count+1));
        const col=surface(x,z);
        if(k===1) col.multiplyScalar(.94+.17*rand(i+seed));
        return point(x,height+slope(x,z),z,col);
      });
      bridge(layer,inner);
      layer=inner;
    }
    const middle=point(center[0],height+slope(...center),center[1],surface(...center));
    for(let i=0;i<N;++i) indices.push(layer[i],layer[(i+1)%N],middle);
  }
  function bed(l,w,x,z,f) {
    return boundary.map(([u,v],i)=>[u*l+x+.043*cos(f+i*2.32),v*w+z+.031*sin(f-i*5.01)]);
  }
  const lower=bed(.99,.99,.009,-.008,2);
  rock(lower,0,.159,0x4d4f59,1,1.1);
  const fill=bed(1.011,.966,0,.026,4);
  rock(cut(fill,-.39,-.99,-1),.132,.273,0x726460,6,.86);
  rock(cut(fill,-.39,-.99,1),.135,.275,0x716862,9,.89);
  rock(bed(.948,.899,-.019,-.012,7),.263,.344,0x48454b,31,1);
  const mid=bed(.973,.992,-.019,.012,8);
  const middle=cut(mid,.351,.772,-1);
  rock(cut(middle,-.52,-1.026,-1),.326,.435,0x5c5961,11,.8);
  rock(cut(middle,-.52,-1.026,1),.326,.516,0x696c72,24,1);
  rock(cut(mid,.351,.772,1),.326,.491,0x6b6661,25,1);
  const strip=cut(bed(.9,.9,.05,.003,6),-.55,-1.02,1);
  rock(cut(strip,.349,.746,-1),.51,.583,0x434147,3,1);
  rock(cut(strip,.349,.746,1),.481,.569,0x5e5551,8,1);
  const cap=cut(bed(.93,.889,.028,-.01,12),-.45,-.954,1);
  rock(cut(cap,.37,.696,1),.562,.643,0x746d63,17,1.1);
  const upper=cut(cap,.37,.696,-1);
  rock(cut(upper,.65,-.23,-1),.568,.777,0x696970,21,1.16);
  rock(cut(upper,.65,-.23,1),.569,.813,0x767575,45,.9);
  // Fine tapering cleavage lines, split into a dark side and a sun-worn lip.
  function seam(coords,elevation,width) {
    let prev;
    coords.forEach((p,i)=>{
      const vec=unit(coords[max(i-1,0)],coords[min(coords.length-1,i+1)]);
      const w=width*sin((i+.03)*Math.PI/(coords.length-.94));
      const row=[-1,.3,1].map((k,j)=>{
        const x=p[0]+k*w*vec[1],z=p[1]-k*w*vec[0];
        return point(x,elevation+slope(x,z)+.001,z,tint(j===2?0x9c8e78:0x3a3540));
      });
      if(i) for(let j=0;j<2;++j) indices.push(prev[j],row[j],row[j+1],prev[j],row[j+1],prev[j+1]);
      prev=row;
    });
  }
  seam([[-.413,.549],[-.306,.456],[-.268,.323],[-.164,.296],[-.069,.205],[.021,.199],[.086,.124]],.813,.012);
  seam([[-.246,.322],[-.19,.38],[-.14,.401],[-.151,.498]],.813,.007);
  seam([[-1.01,-.311],[-.89,-.323],[-.779,-.277],[-.722,-.309],[-.596,-.274]],.777,.01);
  // A little crustose lichen in the hollows. Flat, irregular overlapping lobes.
  function lichen(x,z,r,h,seed) {
    for(let j=0;j<14;j++) {
      const t=j*2.4,q=j/14;
      const cx=x+sin(t)*r*q*1.58,cz=z+cos(t)*r*q;
      const w=r*(.15+.5*rand(j+seed))*(1.08-.56*q);
      const y=h+.0007+j*.000085;
      const hue=tint(j%3===0?0x8e865d:0x757663,.84+.25*rand(seed*3+j));
      const c=point(cx,y+slope(cx,cz),cz,hue);
      for(let k=0;k<9;k++) {
        const a=k*2*Math.PI/9, s=w*(.7+.43*rand(7*j+k));
        const u=cx+sin(a)*s,v=cz+cos(a)*s*.8;
        point(u,y+slope(u,v),v,hue.clone().multiplyScalar(1.15));
        indices.push(c,c+k+1,c+(k+1)%9+1);
      }
    }
  }
  lichen(-.61,.024,.114,.777,2);
  lichen(-.79,-.055,.053,.777,52);
  lichen(.36,-.394,.063,.813,56);
  lichen(.815,.245,.079,.643,21);
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  // Keep the split faces of the stone legible through the softer bevels.
  const finished=geo.toNonIndexed();
  const soft=finished.getAttribute('normal').clone();
  finished.computeVertexNormals();
  const norm=finished.getAttribute('normal');
  const n=new THREE.Vector3(),v=new THREE.Vector3();
  for(let i=0;i<norm.count;i++) {
    n.fromBufferAttribute(norm,i).lerp(v.fromBufferAttribute(soft,i),.32).normalize();
    norm.setXYZ(i,n.x,n.y,n.z);
  }
  geo.dispose();
  const mat=new THREE.MeshStandardMaterial({name:'Weathered dove slate with ochre bedding',vertexColors:true,roughness:.92,metalness:0});
  group.add(new THREE.Mesh(finished,mat));
  return group;
}
