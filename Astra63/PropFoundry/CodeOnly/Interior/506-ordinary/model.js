import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// 우물가 돌대야 — freestanding one-piece stone washbasin, sitting on its
// dressed underside. A shallow overflow cut faces forward toward +Z.
export const view=[.44,.79,1];
export function createProp(){
  const root=new THREE.Group();root.name='우물가 돌대야';
  const P=(...v)=>new THREE.Vector3(...v),C=x=>new THREE.Color(x);
  const tau=2*Math.PI,{sin,cos,pow}=Math;
  const clamp=x=>Math.min(1,Math.max(0,x));
  let seed=427911;
  function f(a=0,b=1){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return a+(b-a)*seed/4294967296}
  const stone='Split grey granite',mica='Mineral flecks and tool scars',water='Well water',glint='Pale ripple reflections',wood='Carved pear wood',lash='Wound flax cord';
  const batches=new Map();
  function add(g,m,c,facet=0){
    if(g.index)g=g.toNonIndexed();
    if(c){
      const n=g.attributes.position.count,colors=[],t=C(c);
      for(let i=0;i<n;i++)colors.push(t.r,t.g,t.b);
      g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    }
    if(facet){
      const soft=g.attributes.normal.clone();
      g.computeVertexNormals();
      const hard=g.attributes.normal,v=P(),u=P();
      for(let i=0;i<soft.count;i++){
        v.fromBufferAttribute(soft,i).lerp(u.fromBufferAttribute(hard,i),facet).normalize();
        hard.setXYZ(i,v.x,v.y,v.z);
      }
    }
    if(!batches.has(m))batches.set(m,[]);
    batches.get(m).push(g);
  }
  // Sweep an arbitrary set of closed contours with shared normal seams.
  function sweep(n,h,fn,reverse=false) {
    const geo=new THREE.BufferGeometry(),idx=[],pos=[],colors=[],uv=[];
    for(let j=0;j<=h;j++)for(let i=0;i<n;i++){
      const [p,c]=fn(i,j,i*tau/n);
      pos.push(...p.toArray());colors.push(...c.toArray());uv.push(i/n,j/h);
      if(j<h){
        const a=i+n*j,b=(i+1)%n+n*j;
        if(reverse)idx.push(a,b,a+n,b,b+n,a+n);
        else idx.push(a,a+n,b,b,a+n,b+n);
      }
    }
    geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geo.setIndex(idx);geo.computeVertexNormals();return geo;
  }
  const rings=[
    // half width, half depth, height, body colour
    [.006,.004,0,'#57554c'],[.471,.253,0,'#655e51'],[.498,.272,.015,'#595649'],
    [.513,.289,.049,'#666253'],[.544,.315,.094,'#7d796b'],[.573,.342,.149,'#888277'],
    [.596,.365,.217,'#8c8a7e'],[.615,.382,.28,'#969083'],[.617,.387,.307,'#918e86'],
    [.62,.386,.333,'#99958b'],[.614,.38,.353,'#b3b0a1'],[.597,.366,.369,'#c4bdab'],
    [.56,.333,.374,'#b5af9f'],[.532,.305,.37,'#aba99d'],[.513,.287,.357,'#a59f93'],
    [.502,.277,.341,'#8f8b7e'],[.494,.269,.319,'#78766b'],[.488,.263,.291,'#494d48'],
    [.473,.244,.178,'#53554d'],[.445,.222,.117,'#5c5e52'],[.411,.198,.092,'#6a6959'],[.003,.002,.082,'#6a6959']
  ];
  const N=104;
  const ridge=Array.from({length:N},()=>f(-1,1));
  // A few broken teeth in the rim and the long drip stain below the spout.
  const dents=[[.29,.037,.013],[.95,.077,.011],[2.39,.041,.018],[2.75,.043,.009],[3.56,.06,.018],[4.72,.068,.014],[5.1,.045,.014],[5.81,.05,.013]];
  const gaussian=(t,c,s)=>Math.exp(-Math.pow((t-c)/s,2));
  function contour(i,j,a){
    const [w,d,h,paint]=rings[j];
    const u=cos(a),v=sin(a);
    const r=pow(pow(Math.abs(u),3.25)+pow(Math.abs(v),3.25),-1/3.25);
    const scale=1+.017*sin(5*a+.4)+.016*cos(3*a)+.008*cos(9*a+.7)+.005*sin(15*a)+.006*ridge[i];
    const lower=clamp((.21-h)/.22);
    const cut=gaussian(a,1.84,.087);
    const chip=dents.reduce((s,[t,b,q])=>s+q*gaussian(a,t,b),0);
    const top=clamp((h-.276)/.081);
    const broken=chip*gaussian(j,10.4,1.7);
    const delta=f(-.0036,.0036);
    const radial=j===0||j===21?0:delta-broken;
    const x=(w*scale*r+radial)*u,z=(d*scale*r+radial)*v;
    const warp=.008*sin(3*a-.72)+.005*cos(a*7+.86)+.002*sin(22*a)+.004*ridge[i];
    let y=h+(warp+delta)*clamp(h*18)-broken-(.058*cut+.3*chip)*top;
    if(j===0||j===1)y=0;
    const lichen=clamp(.51+.4*sin(6*a)+.22*sin(17*a-j*.66)+.25*ridge[i]+.38*cut);
    const wash=clamp(lower*1.18+cut*clamp(.88-.08*Math.abs(j-5)));
    const tone=C(paint).lerp(C('#506031'),wash*lichen)
      .multiply(C('#d3d6da'))
      .multiplyScalar(.957+.085*sin(8.6*z+2*x)+.067*cos(24*x+3*y)+.052*ridge[i]+f(-.067,.067)-.34*cut-.09*lower);
    return [P(x,y,z),tone];
  }
  const granite=sweep(N,rings.length-1,contour);
  add(granite,stone,null,.42);
  const G=granite.attributes.position;
  const get=(i,j)=>P().fromBufferAttribute(G,(i+N)%N+j*N);
  function cap(x,y,z,r,m,c){
    add(new THREE.CylinderGeometry(r,r,.001,12,1).translate(x,y,z),m,c);
  }
  cap(0,.0005,0,.008,stone,'#57554c');
  cap(0,.082,0,.006,stone,'#6a6959');
  // Colour chips sit on the individual facets so the rough aggregate is
  // painted into the surface and follows the tool marks at the lip.
  const speckPos=[],speckCol=[],speckUV=[];
  for(let i=0;i<N;i++)for(let k=0;k<10;k++){
    const j=Math.floor(f(3,15));
    const p=get(i,j),up=get(i,j+1),side=get(i+1,j);
    const U=up.clone().sub(p),T=side.clone().sub(p),norm=U.clone().cross(T).normalize();
    const q=p.clone().addScaledVector(U,f(.18,.44)).addScaledVector(T,f(.14,.39)).addScaledVector(norm,.00038);
    const a=f(-.012,.012),b=f(.052,.262),c=f(.028,.107);
    const shade=C().fromBufferAttribute(granite.attributes.color,j*N+i).multiplyScalar(f()<.47?1.35:.66);
    for(const [s,t] of [[-c,-b],[c,a],[c*.47,b],[-c,-b],[c*.47,b],[-c*.4,.04]]){
      speckPos.push(...q.clone().addScaledVector(U,s).addScaledVector(T,t).toArray());
      speckUV.push(t,s);speckCol.push(...shade.toArray());
    }
  }
  const sc=new THREE.BufferGeometry();
  sc.setAttribute('position',new THREE.Float32BufferAttribute(speckPos,3));
  sc.setAttribute('color',new THREE.Float32BufferAttribute(speckCol,3));
  sc.setAttribute('uv',new THREE.Float32BufferAttribute(speckUV,2));
  sc.computeVertexNormals();add(sc,mica);

  // The inside has a darker submerged band below the changing waterline.
  const level=.292,bx=-.265,bz=-.077;
  function wavy(x,z){
    const distance=Math.hypot(x-bx,z-bz);
    return level+.0017*sin(66*distance)*Math.exp(-distance*2.8)+.00053*cos(z*38-x*14);
  }
  const calm=[
    [1.021,'#164a4a'],[.995,'#1e585b'],[.975,'#52918b'],[.946,'#397e7d'],
    [.87,'#388586'],[.77,'#3f9391'],[.62,'#4c9b9a'],[.49,'#549e9e'],
    [.344,'#53a7a4'],[.205,'#5baaa8'],[.07,'#60a8a2'],[.001,'#60a8a2']
  ];
  add(sweep(N,calm.length-1,(i,j)=>{
    const p=get(i,17).multiplyScalar(calm[j][0]);
    p.y=wavy(p.x,p.z);
    const dist=Math.hypot(p.x-bx,p.z-bz);
    const col=C(calm[j][1]).multiplyScalar(.95+.079*cos(11*p.x+8*p.z)+.094*sin(17*p.z)+.06*cos(31*p.x+7*p.z));
    col.lerp(C('#174952'),clamp((.236-dist)/.145)*.81);
    return [p,col];
  }),water);
  cap(0,level,0,.002,water,'#60a8a2');
  // Slim broken arcs of reflected sky are sculpted on the surface.
  function arc(cx,cz,r,start,stop,width,tint,stretch=1) {
    const n=24,pts=[],colors=[],uv=[],idx=[];
    for(let i=0;i<=n;i++){
      const u=i/n,t=start+u*(stop-start);
      for(const s of [-1,1]){
        const d=r+width*s*pow(sin(Math.PI*u),.74);
        const x=cx+cos(t)*d,z=cz+stretch*sin(t)*d;
        pts.push(x,wavy(x,z)+.0017,z);
        colors.push(...C(tint).toArray());uv.push(u,s*.5+.5);
      }
      if(i<n)idx.push(2*i,2*i+2,2*i+1,2*i+1,2*i+2,2*i+3);
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();add(g,glint);
  }
  arc(bx,bz,.145,-.64,2.89,.0036,'#84c7bf');
  arc(bx,bz,.179,.56,2.26,.0027,'#b7e3d6');
  arc(bx,bz,.205,.43,1.26,.0017,'#8bd6cc');
  arc(.179,.082,.119,.48,2.38,.0048,'#aee5df',.62);
  arc(.179,.082,.144,1.87,2.74,.002,'#aee5df',.62);
  arc(.179,.082,.163,.256,1.15,.0018,'#8acfc5',.62);
  arc(.187,-.11,.151,3.89,5.97,.0034,'#95cfc1',.58);
  arc(.187,-.11,.173,4.7,5.75,.002,'#a6ded5',.58);

  // A long-handled pearwood dipper floats at one end and bears on the
  // opposite rim. The wide hollow was carved from a single billet.
  const cup=[
    [.002,.239,'#864319'],[.056,.241,'#703318'],[.095,.267,'#8b471b'],
    [.121,.313,'#99481e'],[.128,.341,'#ae5622'],[.134,.383,'#c27531'],
    [.132,.393,'#d29348'],[.125,.399,'#edac59'],[.116,.398,'#e4a751'],
    [.111,.391,'#b36d33'],[.107,.346,'#9c5422'],[.096,.316,'#94481c'],[.071,.287,'#76371c'],[.003,.268,'#74381d']
  ];
  add(sweep(44,cup.length-1,(i,j,a)=>{
    const [r,y,c]=cup[j];
    const p=P(bx+r*cos(a),y+.002*sin(a*3)+r*.023*cos(a),bz+r*sin(a)*.96);
    return [p,C(c).multiplyScalar(.94+.1*sin(5*a+.28*j)+.048*sin(16*a+j*.29))];
  }),wood,null,.13);
  for(const [h,r,c] of [[.345,.129,'#713315'],[.359,.131,'#8b471a']]){
    const g=new THREE.TorusGeometry(r,.0033,6,44).rotateX(Math.PI/2).scale(1,1,.96).translate(bx,h,bz);
    add(g,wood,c);
  }
  const axis=P(.955,0,.297).normalize(),side=P(-axis.z,0,axis.x);
  const shaft=[
    [.12,.368,.023,.022],[.125,.371,.035,.025],[.138,.377,.038,.021],
    [.173,.385,.031,.018],[.22,.394,.023,.016],[.322,.404,.02,.014],
    [.45,.402,.019,.014],[.613,.392,.02,.014],[.717,.385,.022,.014],
    [.825,.38,.023,.014],[.887,.383,.025,.015],[.944,.391,.03,.017],
    [.971,.392,.029,.016],[.989,.391,.019,.012],[.995,.39,.001,.001]
  ];
  function onShaft(d,h,x=0){return P(bx,h,bz).addScaledVector(axis,d).addScaledVector(side,x)}
  add(sweep(12,shaft.length-1,(i,j,a)=>{
    const [d,h,w,r]=shaft[j],spin=Math.sign(cos(a))*pow(Math.abs(cos(a)),.69);
    const y=Math.sign(sin(a))*pow(Math.abs(sin(a)),.72);
    return [onShaft(d,h+y*r,spin*w),C('#ac5926').multiplyScalar(.91+.32*y+.074*sin(11*a+.71*j)+.049*cos(4*a+.8*j))];
  }),wood,null,.18);
  function tube(points,r,m,c,n=20,k=6){
    const curve=new THREE.CatmullRomCurve3(points);
    add(new THREE.TubeGeometry(curve,n,r,k,false),m,c);
  }
  for(const s of [-1,1]){
    const line=shaft.slice(2,10).map(([d,h,w,r],j)=>onShaft(d,h+.91*r,s*w*(.44+.06*sin(2*j))));
    tube(line,.0009,wood,s===1?'#914018':'#bb722c',24,5);
  }
  for(let i=0;i<8;i++){
    const d=.853+.0093*i;
    const h=.381+.009*i/8;
    const loop=Array.from({length:15},(_,j)=>{
      const a=j*tau/14;
      return onShaft(d+.0014*cos(a),h+.0174*sin(a),(.026+.0007*i)*cos(a));
    });
    tube(loop,.0049,lash,i%3?'#d19d58':'#b17c3e',16);
  }
  const path=[[.911,.424,0],[.938,.439,.011],[.988,.43,.014],[1.021,.401,.009],[1.022,.373,-.012],[.999,.358,-.019],[.954,.37,-.015],[.914,.379,-.012]];
  tube(path.map(([d,h,x])=>onShaft(d,h-.015,x)),.0045,lash,'#bc8646',28);

  for(const [name,pieces] of batches){
    const material=new THREE.MeshStandardMaterial({name,vertexColors:true,roughness:name===water?.21:name===glint?.31:name===wood?.56:.9});
    const mesh=new THREE.Mesh(mergeGeometries(pieces,false),material);mesh.name=name;root.add(mesh);
  }
  return root;
}
