import * as THREE from 'three';

// 목책 끝단. Right end module, 2 m from -X to +X, ground at y=0.
// Join the next run at x=-1. Rail axes are y=.315/.725, z=.143.
export const view = [.48,.325,1];
const {sin,cos,PI,abs,pow,min,max} = Math;
const tau=2*PI;
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const X=V(1),Y=V(0,1),Z=V(0,0,1);
const C=(hex)=>new THREE.Color(hex);
const lerp=(a,b,t)=>a.clone().lerp(b,t);
const stain=(a,t)=>a.clone().multiplyScalar(t);
const clamp=n=>min(1,max(0,n));

export function createProp(){
  const group = new THREE.Group();
  group.name = '목책 끝단';
  const batches=[];
  let state=291;
  const rnd=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
  function finish(name,roughness,metalness=0,flatShading=false) {
    const b={name,p:[],uv:[],c:[],ix:[],seams:[],
      mat:new THREE.MeshStandardMaterial({name,roughness,metalness,flatShading,vertexColors:true,side:THREE.DoubleSide})};
    batches.push(b);
    return b;
  }
  const oak=finish('Split oak • adze marks and bark',.85);
  const end=finish('Axe-cut sapwood',.82,0,true);
  const fir=finish('Red pine • hand-hewn rails',.81);
  const iron=finish('Blued iron hoops and forged nails',.46,.61,true);
  const hemp=finish('Sunlit flax rope',.92);
  const dark=C(0x492320),bark=C(0x6b3622),red=C(0xa6582d),oakTone=C(0xb16c36);
  const tan=C(0xcd894b),fresh=C(0xf2ba72),heart=C(0xb66a36),sap=C(0xffda96);
  const lichen=C(0x58552d),black=C(0x232734),blue=C(0x536370),silver=C(0x9cabb2);
  const tawny=C(0xba793d),wheat=C(0xf1c276);

  function grid(b,n,m,fn,wrap=false,reverse=false) {
    const base=b.p.length/3;
    for(let j=0;j<=m;j++) {
      for(let i=0;i<=n;i++) {
        const [p,tint]=fn(i/n,j/m,i,j);
        b.p.push(p.x,p.y,p.z);
        b.c.push(tint.r,tint.g,tint.b);
        b.uv.push(i/n,j/m);
        if(i===n||j===m)continue;
        const a=base+j*(n+1)+i,d=a+n+1;
        if(reverse)b.ix.push(a,d,a+1,a+1,d,d+1);
        else b.ix.push(a,a+1,d,a+1,d+1,d);
      }
      if(wrap)b.seams.push([base+j*(n+1),base+(j+1)*(n+1)-1]);
    }
  }

  function nail(center,n,x,y,size) {
    const rings=[[1.18,-.13,black],[1.23,.08,blue],[1.10,.19,silver],[.82,.19,black],
      [.71,.21,black],[.77,.36,blue],[.66,.57,silver],[.002,.62,blue]];
    grid(iron,8,rings.length-1,(u,t,i,j)=>{
      const [r,z,color]=rings[j],a=tau*u+PI/8;
      return [center.clone().addScaledVector(x,size*r*sin(a)).addScaledVector(y,size*r*cos(a))
        .addScaledVector(n,size*z),stain(color,.78+.23*cos(a+.4))];
    },true,true);
  }
  function grain(b,at,u0,t0,w,h,shade,seed){
    grid(b,3,6,(u,t,i)=>{
      const s=pow(sin(PI*t),.67);
      const q=u0+w*(.41*sin(seed+t*5)+.93*t+(u-.5)*s);
      return [at(q,t0+h*t,.0012+s*(i===2?.0015:0)),
        stain(shade,i===2?1.36:.88)];
    });
  }
  function burl(b,at,u0,t0,w,h) {
    const rings=[[1,bark],[.88,tan],[.72,red],[.52,dark],[.38,bark],[.20,dark],[.001,bark]];
    grid(b,14,6,(u,t,i,j)=>{
      const a=tau*u,[r,tint]=rings[j];
      const s=u0+w*r*cos(a)*(1+.18*sin(a)),q=t0+h*r*sin(a);
      return [at(s,q,.0028+.0021*sin(t*PI*2)),stain(tint,.83+.15*sin(2*a))];
    },true);
  }
  function pole(id,x,r,height,shoulder,lean,heavy=false){
    const n=heavy?32:20;
    const phase=1.6*id+.29;
    const main=heavy?red:lerp(lerp(red,oakTone,.71+.24*cos(id*4)),tan,.28+.33*sin(phase));
    const drift=.012*sin(id*2);
    const z0=heavy?0:.006*cos(phase);
    const angle=tau/n;
    function column(i,t) {
      const theta=i*angle;
      const a=theta+(heavy?0:.025*sin(4*t+phase));
      const shape=heavy?1/pow(pow(abs(sin(a)),5)+pow(abs(cos(a)),5),.2):1;
      const roll=1-.037*t+.014*sin(phase+t*5)+.014*cos(3*theta+phase)
        +.017*sin(theta*5+phase+1.7*t)+.009*sin(theta*8+2.3*t);
      const rad=r*shape*roll;
      const y=shoulder*t+(heavy?.006:.027)*pow(t,7)*(sin(theta*3+phase)+.39*cos(5*theta));
      return V(x+lean*t+.005*sin(t*PI+phase)*sin(PI*t)+rad*sin(a),y,
        z0+drift*t*(heavy?0:1)+rad*cos(a));
    }
    function at(u,t,d=0) {
      const p=Math.floor(u*n);
      const a=u*tau;
      return column(p,t).lerp(column(p+1,t),u*n-p).add(V(d*sin(a),0,d*cos(a)));
    }
    const levels=[0,.024,.083,.151,.249,.351,.506,.693,.841,.95,1];
    grid(oak,n,levels.length-1,(u,v,i,j)=>{
      const t=levels[j],a=tau*u,p=at(u,t);
      const f=.72+.14*cos(4*a+phase+.41*t)+.12*sin(7*a+2*t)+.09*cos(3*a+.34*t);
      const w=.77+.16*t+.11*sin(7*t+phase)+.045*cos(3*t-a*2);
      const tint=stain(main,f*w);
      tint.lerp(lichen,clamp(.79-p.y*5+.24*cos(3*a+phase)));
      const shadow=clamp(1.05-min(abs(p.y-.315),abs(p.y-.725))*7);
      tint.multiplyScalar((.64+.36*clamp(p.y*5))*(1-.39*shadow*clamp(cos(a)*2)));
      if(j===levels.length-1)tint.lerp(heart,.4);
      return [p,tint];
    },true);
    const apex=V(x+lean+(heavy?0:.036*sin(phase)),height,z0+(heavy?0:drift+.023*cos(phase)));
    const cuts=heavy?[0,.08,.13,.35,.8,1]:[0,.055,.13,.55,.92,1];
    const cap=(u,s)=>{
      const a=u*tau;
      const p=at(u,1);
      const f=s*(heavy?.742:.9+.055*sin(phase*3));
      const q=p.lerp(apex,f);
      q.y=THREE.MathUtils.lerp(at(u,1).y,height,s);
      const ridge=(heavy?.005:.012)*sin(PI*s)*sin(a*5+phase);
      return q.add(V(sin(a)*ridge,0,cos(a)*ridge));
    };
    grid(end,n,cuts.length-1,(u,v,i,j)=>{
      const t=cuts[j],a=tau*u;
      const tint=lerp(heart,heavy?tan:fresh,clamp(.15+t));
      const shade=.88+.13*sin(5*a+phase)+.09*cos(4*a+3*t+phase);
      return [cap(u,t),stain(tint,shade)];
    },true);
    grid(end,n,3,(u,t,i,j)=>{
      const p=cap(u,1).lerp(apex,j===3?.999:t);
      return [p,j===1?heart:fresh];
    },true);
    grid(oak,n,1,(u,t)=>[at(u,0).lerp(V(x,0,z0),t*.999),dark],true,true);
    for(let k=0;k<(heavy?24:15);k++) {
      const u=(k+.2+rnd()*.51)/(heavy?24:15),t0=.02+rnd()*.66;
      grain(oak,at,u,t0,(.012+rnd()*.014)*(heavy?.7:1),min(.98-t0,.15+rnd()*.56),
        k%4===2?tan:lerp(bark,red,rnd()*.45),phase+k);
    }
    for(const u0 of [.015+.09*sin(phase),.48+.02*cos(phase)]) {
      grid(oak,2,5,(u,t)=>{
        const w=.02*t,q=u0+.014*sin(t*4.2)+w*(u-.5);
        return [at(q,.873+t*.127,.0014),bark];
      });
    }
    if(id===0)burl(oak,at,-.025,.544,.029,.033);
    if(id===4)burl(oak,at,.061,.611,.044,.052);
    if(id===6)burl(oak,at,-.082,.153,.036,.058);
    if(heavy)burl(oak,at,-.046,.502,.031,.037);
    if(id%3===1)burl(oak,at,.468,.59,.039,.045);
    if(!heavy)return;
    for(const [y,h] of [[.104,.088],[.977,.081]]) {
      const bands=[[0,.001,black],[.06,.009,blue],[.13,.014,silver],[.23,.013,blue],
        [.34,.011,black],[.74,.012,blue],[.86,.014,silver],[.96,.012,blue],[1,.001,black]];
      grid(iron,n,bands.length-1,(u,t,i,j)=>{
        const [s,d,col]=bands[j];
        return [at(u,(y+(s-.5)*h)/shoulder,d),stain(col,.82+.16*sin(tau*u*3+phase))];
      },true);
      for(let i=0;i<4;i++) {
        const a=i*PI/2, normal=V(sin(a),0,cos(a));
        nail(at(i/4,y/shoulder,.012),normal,V(cos(a),0,-sin(a)),Y,.017);
      }
    }
  }

  const heights=[1.054,1.128,1.091,1.012,1.065,1.129,1.075];
  const leans=[.01,.016,-.006,-.012,.01,.019,-.007];
  const centers=heights.map((_,i)=>-.882+i*.234);
  for(let i=0;i<7;i++){
    const h=heights[i],r=[.102,.105,.097,.099,.106,.1,.097][i];
    pole(i,centers[i],r,h,h-.185-.032*sin(i*2.9),leans[i]);
  }
  pole(7,.828,.151,1.2,1.041,0,true);

  // Chamfered rails have a slight hand-hewn warp while retaining flat end cuts.
  function rail(y,seed) {
    const left=-1,right=.939,len=right-left;
    const ring=[[.061,.058],[.052,.06],[-.052,.06],[-.064,.056],[-.073,.045],
      [-.073,-.042],[-.068,-.052],[-.053,-.06],[.053,-.06],[.068,-.053],
      [.073,-.042],[.073,.045]];
    function beamPoint(t,dy=0,dz=0) {
      const wave=sin(PI*t);
      return V(left+len*t,y+dy*(1+.053*wave*cos(t*13+seed))+.007*wave*sin(8*t+seed),
        .143+dz+.004*wave*sin(11*t+seed));
    }
    const point=(u,t,h=0)=>beamPoint(t,(u-.5)*.104,.06+h);
    const rowColors=[tan,red,bark,red,dark,bark,bark,red,bark,red,tan,tan];
    grid(fir,ring.length,24,(u,t,i)=>{
      const k=i%ring.length,[dy,dz]=ring[k];
      const tint=stain(rowColors[k],.86+.09*sin(t*12+seed)+.1*cos(t*18+k*.72));
      return [beamPoint(t,dy,dz),tint];
    },true);
    for(const t of [0,1]) {
      grid(end,ring.length,5,(u,v,i,j)=>{
        const [dy,dz]=ring[i%ring.length],s=1-.999*v;
        return [beamPoint(t,dy*s,dz*s),[heart,tan,heart,tan,heart,red][j]];
      },true,t===0);
    }
    for(let i=0;i<17;i++) {
      const t0=rnd()*.84;
      grain(fir,point,.125+rnd()*.74,t0,.024+rnd()*.061,
        min(.98-t0,.06+rnd()*.26),i%4===2?tan:lerp(dark,red,.39*rnd()),seed+i);
    }
    burl(fir,point,.52,seed<1?.354:.578,.199,.028);
    for(let i=0;i<centers.length;i++) {
      const x=centers[i]+leans[i]*y;
      const p=beamPoint((x-left)/len,.006*sin(i*9+seed),.06);
      nail(p,Z,X,Y,.024+.0017*cos(i*5+seed));
    }
  }
  rail(.315,.31);
  rail(.725,2.43);

  // A three-strand crossing lashing wraps each mortise and turns behind the end post.
  function cord(points,r,turns,closed=true,steps=76) {
    const path=new THREE.CatmullRomCurve3(points,closed);
    const frames=path.computeFrenetFrames(steps,closed);
    const centers=Array.from({length:steps+1},(_,i)=>path.getPointAt(i/steps));
    grid(hemp,12,steps,(u,t,i,j)=>{
      const a=tau*u,b=3*a-turns*tau*t;
      const q=r*(1+.123*cos(b));
      const p=centers[j].clone().addScaledVector(frames.normals[j],q*cos(a))
        .addScaledVector(frames.binormals[j],q*sin(a));
      return [p,lerp(tawny,wheat,.49+.4*cos(b))];
    },true);
  }
  for (const y of [.315,.725]) {
    for(const s of [1,-1]){
      const z=s===1?.222:.254;
      const loop=[
        [.656,.106,.143],[.672,.109,.204],[.724,.089,.221],[.831,0,z],
        [.925,-.078,.219],[.975,-.101,.184],[.99,-.106,.086],[.996,-.093,-.076],
        [.957,-.074,-.139],[.873,-.027,-.162],[.767,.039,-.168],
        [.69,.087,-.136],[.659,.106,-.06],[.656,.116,.039]
      ];
      cord(loop.map(([x,d,z])=>V(x,y+d*s,z)),.015,15);
    }
  }
  const loose=[V(.953,.629,.212),V(.991,.599,.204),V(.985,.554,.217),
    V(.958,.505,.208),V(.97,.466,.206)];
  cord(loose,.013,2,false,20);
  for(let i=0;i<3;i++){
    const a=i*tau/3;
    cord([V(.969,.47,.206),V(.971+.007*cos(a),.452,.206+.008*sin(a)),
      V(.977+.012*cos(a),.43+.006*sin(a),.21+.013*sin(a))],.0057,1,false,7);
  }
  // Seat the outside rope strand precisely on the +1 m end of the module.
  let outer=1;
  for(const b of batches)for(let i=0;i<b.p.length;i+=3)outer=max(outer,b.p[i]);
  for(const b of batches) {
    for(let i=0;i<b.p.length;i+=3) {
      if(b.p[i]>.7)b.p[i]=.7+.3*(b.p[i]-.7)/(outer-.7);
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    geo.setIndex(b.ix);
    geo.computeVertexNormals();
    const normals=geo.attributes.normal;
    for(const [i,j] of b.seams) {
      const n=V().fromBufferAttribute(normals,i).add(V().fromBufferAttribute(normals,j)).normalize();
      normals.setXYZ(i,n.x,n.y,n.z);
      normals.setXYZ(j,n.x,n.y,n.z);
    }
    const mesh=new THREE.Mesh(geo,b.mat);
    mesh.name=b.name;
    group.add(mesh);
  }
  return group;
}
