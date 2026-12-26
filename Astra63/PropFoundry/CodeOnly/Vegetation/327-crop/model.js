import * as THREE from 'three';

// 버섯 재배목 · metre-long horizontal oak billet. The pale plugs are sealed
// inoculation sites. Place with the lowest bark ridges resting on the soil.
export const view=[.684,.354,1];
const {sin,cos,PI}=Math, tau=2*PI, C=THREE.Color,V=THREE.Vector3;
const Y=new V(0,1,0), X=new V(1,0,0);
const polar=(a)=>new V(0,sin(a),cos(a));
const lerp=(a,b,u)=>a+(b-a)*u;

export function createProp(){
  const group=new THREE.Group();
  group.name='버섯 재배목';
  let seed=32761;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const range=(a,b)=>lerp(a,b,rnd());
  const bark={name:'Chestnut oak bark and pale wax plugs',rough:.96};
  const wood={name:'Checked oak end grain',rough:.85};
  const cap={name:'Shiitake caps with torn flecks',rough:.73};
  const flesh={name:'Ivory gills and fibrous stems',rough:.92};
  const bits=[bark,wood,cap,flesh];
  for(const b of bits) Object.assign(b,{p:[],c:[],uv:[],f:[]});

  // A parametric patch. Column seams are welded for the circular sweeps.
  function patch(b,m,n,at,flip=false,loop=false,centrePoint=null) {
    const base=b.p.length/3, stride=m+(loop?0:1);
    for(let j=0;j<=n;j++)for(let i=0;i<stride;i++){
      const [v,color]=at(i/m,j/n,i,j);
      b.p.push(v.x,v.y,v.z); b.c.push(color.r,color.g,color.b);
      b.uv.push(i/m,j/n);
      if(!j||i===m) continue;
      const a=base+(j-1)*stride+i,d=base+(j-1)*stride+(i+1)%stride;
      if(flip)b.f.push(a,a+stride,d,d,a+stride,d+stride);
      else b.f.push(a,d,a+stride,d,d+stride,a+stride);
    }
    if(centrePoint) {
      const j=b.p.length/3;
      b.p.push(...centrePoint.toArray());
      b.c.push(...b.c.slice(3*base,3*base+3));
      b.uv.push(.5,0);
      for(let i=0;i<m;i++){
        const a=base+i,d=base+(i+1)%m;
        if(flip)b.f.push(j,a,d);
        else b.f.push(j,d,a);
      }
    }
  }
  function dot(b,o,x,y,z,color,n=8) {
    patch(b,n,4,(u,v)=>{
      const t=u*tau, h=(v-.5)*3.115;
      return [o.clone().addScaledVector(x,cos(h)*cos(t)).addScaledVector(z,cos(h)*sin(t))
        .addScaledVector(y,sin(h)),new C(color).multiplyScalar(.77+v*.33)];
    },true,true);
  }
  const centre=x=>new V(x,.15-.009*x+.007*cos(x*7.9),.009*sin(7*x+.11));
  const radius=(x,a)=>.134-.009*x+.0035*cos(5*a+1+x*2)+.003*sin(a*9-4*x)
    +.0028*sin(6*x-a*2)+.0021*cos(15*a+5*x);
  const log=(x,a,h=0)=>centre(x).addScaledVector(polar(a),radius(x,a)+h);
  const bevel=(x,a)=>.13*sin(a*3+x*3)*cos(a*4)*Math.min(.23,Math.abs(x));
  patch(bark,14,40,(u,v)=>{
    const a=v*tau,x=u-.5;
    return [log(x,a,.002),new C(0x3e241e).multiplyScalar(.84+.18*sin(a))];
  });
  // Interlock long shield-like plates along the grain. The entire outer
  // surface follows the same twisted centre line as the underlying billet.
  const count=22;
  const phase=(x,t)=>tau*t/count+.045*sin(13*x+t*2.2)+.108*cos(4.35*x+t*.29)
    +bevel(x,t*tau/count);
  for(let s=0;s<count;s++){
    let start=-.5;
    while(start<.499){
      const end=Math.min(.5,start+range(.15,.45));
      const stop=.5-end<.082?.5:end;
      const tone=new C(0x46241f).lerp(new C(0x945831),rnd()*.92);
      const high=range(.012,.022);
      const jag=range(-.048,.048),jag2=range(-.049,.049);
      const us=[0,.06,.36,.64,.955,1];
      const vs=[.004,.12,.38,.55,.87,.998];
      patch(bark,5,5,(u,v,i,j)=>{
        const a=us[i],w=vs[j], tip=.5-Math.abs(w-.5);
        const l=start+(start===-.5?0:.002+tip*jag);
        const r=stop-(stop===.5?0:.003+tip*jag2);
        const x=lerp(l,r,a);
        const angle=lerp(phase(x,s),phase(x,s+1),w);
        const t=[0,.65,.99,.71,.82,0][j]*[0,.88,1,.95,.84,0][i];
        const d=t*high*(1+.19*sin(x*31+j*.64));
        const k=.41+.41*t+.21*(j===2)+.145*rnd();
        const moss=sin(x*14+angle*2)*.38+.39*cos(angle*4-7*x)+.24*sin(angle*13+x*23);
        const color=tone.clone().lerp(new C(0x6e813d),Math.min(1,Math.max(0,2.5*(moss-.39))))
          .multiplyScalar(k*(.88+.2*sin(angle)));
        return [log(x,angle,.001+d),color];
      });
      start=stop;
    }
  }

  // Cambium and irregular growth rings run around an off-centre pith.
  for(const side of [1,-1]){
    const x=side*.5,mid=centre(x),heart=mid.clone().add(new V(0,-.012,.017*side));
    function face(a,t,h){
      const edge=log(x,a,.002);
      const q=t+.023*sin(4*a+t*4)*sin(PI*t)+.013*cos(7*a-t)*sin(PI*t);
      return heart.clone().lerp(edge,q).addScaledVector(X,h*side);
    }
    const rings=[
      [.001,0x935035],[.089,0xac6240],[.118,0xd39456],[.226,0xd68d50],
      [.235,0xb1713d],[.266,0xe2a165],[.38,0xd58848],[.397,0xb1693e],
      [.42,0xd78e52],[.585,0xd49a5a],[.608,0xb77242],[.624,0xe5a961],
      [.774,0xd99d5d],[.786,0xb37745],[.815,0xe6aa63],
      [.89,0xedb978],[.926,0xd59257],[.939,0x704232],[1,0x422925]];
    patch(wood,32,rings.length-1,(u,v,i,j)=>{
      const [t,color]=rings[j],a=u*tau;
      return [face(a,t,0),new C(color).multiplyScalar(.97+.055*cos(7*a+t*3))];
    },side<0,true,heart);
    for(const [a,t,w] of [[.22,.46,.033],[2.02,.68,.029],[3.82,.29,.038],[5.43,.79,.026]]){
      patch(wood,1,4,(u,v,i,j)=>{
        const angle=a+side*[0,.045,-.036,-.014,0][j]+(u-.5)*(.003+w*v);
        return [face(angle,lerp(t,.955,v),.0007),new C(0x623728)];
      },side<0);
    }
  }

  // A staggered line of waxed inoculation holes, each with a bark collar.
  for(let j=0;j<7;j++) for(let k=0;k<5;k++){
    const x=-.423+.19*k+.074*(j%2),a=j*.60-.078;
    const normal=polar(a),o=log(x,a,.011);
    const side=new V().crossVectors(X,normal).normalize();
    dot(bark,o,X.clone().multiplyScalar(.015),normal.clone().multiplyScalar(.007),
      side.clone().multiplyScalar(.015),0x41271c,9);
    dot(bark,o.clone().addScaledVector(normal,.006),X.clone().multiplyScalar(.01),
      normal.clone().multiplyScalar(.004),side.clone().multiplyScalar(.01),0xd8a065,9);
  }

  function mushroom(x,a,rise,R,lean,tilt,age) {
    const phase=range(0,tau);
    const base=log(x,a,-.005);
    const normal=polar(a);
    const bend=base.clone().addScaledVector(normal,rise*.59);
    const o=bend.clone().add(new V(lean,rise*.58,.009*cos(a)));
    const dir=new V(lean*.9/rise,1,tilt).normalize();
    const rot=new THREE.Quaternion().setFromUnitVectors(Y,dir);
    const radial=t=>new V(cos(t),0,sin(t)).applyQuaternion(rot);
    const stem=new THREE.QuadraticBezierCurve3(base,bend,o.clone().addScaledVector(dir,.02));
    const stripes=[1.01,1.19,.99,.84,.80,.91,1.19,1.05];
    patch(flesh,12,7,(u,v,i,j)=>{
      const n=stem.getTangent(v),q=stem.getPoint(v),t=u*tau;
      const axis=new V(cos(t),0,sin(t));
      axis.addScaledVector(n,-axis.dot(n)).normalize();
      const w=R*(age?.207:.33)*stripes[j]*(1+.08*sin(5*t+phase));
      const c=new C(0x835338).lerp(new C(0xffdda1),Math.min(.9,v*1.48));
      c.multiplyScalar((.91+.077*cos(6*t+2*v))*(1-v**3*.5));
      return [q.addScaledVector(axis,w),c];
    },true,true);
    const ripple=(t,p)=>1+p*(.045*sin(t*3+phase)+.022*cos(t*7+phase)+.031*sin(t*2+3));
    const sag=(t,p)=>p*p*(.042*sin(t*3+phase)+.033*cos(6*t+phase)+.012*sin(11*t));
    const at=(t,p,y)=>o.clone().addScaledVector(radial(t),R*p*ripple(t,p))
      .addScaledVector(dir,R*(y+sag(t,p)));
    const segments=age?24:16;
    patch(flesh,segments*2,3,(u,v,i,j)=>{
      const t=u*tau,p=[.15,.35,.71,.943][j],rib=(i%2)*.031;
      const y=[.05,-.035,-.112,-.069][j]+rib;
      return [at(t,p,y),new C(i%2?0xc18d61:0xf0cf92).multiplyScalar(.63+.4*v)];
    },true,true);
    const mature=[
      [.003,.483,0x8f3e22],[.235,.497,0xa94d20],[.5,.452,0xb75b26],
      [.71,.353,0xbf6025],[.872,.242,0xc66d30],[.966,.111,0xc57a3f],
      [1,.012,0xdf9b5c],[.985,-.055,0xf7d9ac],[.934,-.084,0xf1cea0],[.881,-.067,0xc19066]
    ];
    const button=[
      [.003,.854,0x77331e],[.36,.804,0x974119],[.66,.679,0x9c491e],
      [.881,.43,0xaa5220],[.976,.22,0xb9652b],[1,.05,0xc87a3f],
      [.957,-.098,0xdfa15c],[.841,-.143,0xf5cd93],[.71,-.084,0xc58a5d]
    ];
    const profile=age?mature:button;
    const tint=range(.60,.97);
    patch(cap,segments,profile.length-1,(u,v,i,j)=>{
      const [p,h,col]=profile[j],t=u*tau;
      const c=new C(col).multiplyScalar(tint*(1+.081*sin(5*t+phase)+.052*cos(11*t+2*v)));
      return [at(t,p,h),c];
    },false,true,at(0,0,profile[0][1]));
    if(!age) return;
    // Small curled tears on the cap skin, following the local slope.
    for(let k=0;k<17;k++) {
      const t=(k+rnd()*.56)*tau/17;
      const p=range(.34,.955);
      let i=1;
      while(profile[i][0]<p)i++;
      const [p0,y0]=profile[i-1],[p1,y1]=profile[i];
      const slope=(y1-y0)/(p1-p0);
      const h=y0+slope*(p-p0),width=range(.041,.126),length=range(.059,.116);
      const col=new C(0xe5a568).lerp(new C(0xffdc9c),rnd()*.66);
      patch(cap,2,2,(u,v)=>{
        const t1=t+(u-.5)*width*(v===0?1.13:v===1?.12:1.6);
        const p2=p+(v-.5)*length;
        const lift=(u===.5 && v===.5)?.022:.003;
        return [at(t1,p2,h+slope*(p2-p)+lift),col];
      });
    }
  }
  // Fruiting clusters at different stages. X, position around log, rise,
  // cap radius, lateral growth, outward tilt, open cap.
  mushroom(-.387,1.61,.118,.127,-.015,-.49,true);
  mushroom(-.30,.73,.101,.085,.008,.32,true);
  mushroom(-.175,.38,.057,.048,-.003,.39,false);
  mushroom(-.139,2.11,.079,.10,-.02,-.39,true);
  mushroom(.009,1.11,.155,.131,.0,.01,true);
  mushroom(-.058,.098,.069,.071,-.011,.47,true);
  mushroom(.091,.235,.056,.05,.008,.41,false);
  mushroom(.245,1.77,.082,.076,.011,-.08,true);
  mushroom(.382,1.24,.054,.051,-.007,.10,false);
  mushroom(.335,.55,.111,.111,.006,.21,true);
  mushroom(.25,2.86,.094,.089,.015,-.51,true);
  mushroom(-.34,2.84,.082,.074,.005,-.43,true);
  mushroom(-.218,2.99,.051,.044,.014,-.55,false);

  let bottom=Infinity;
  for(const b of bits) for(let i=1;i<b.p.length;i+=3) bottom=Math.min(bottom,b.p[i]);
  for(const b of bits) {
    const g=new THREE.BufferGeometry();
    for(const [k,arr,n] of [['position',b.p,3],['color',b.c,3],['uv',b.uv,2]])
      g.setAttribute(k,new THREE.Float32BufferAttribute(arr,n));
    g.setIndex(b.f);
    g.translate(0,-bottom,0); g.computeVertexNormals();
    const m=new THREE.MeshStandardMaterial({name:b.name,vertexColors:true,
      roughness:b.rough,side:THREE.DoubleSide});
    const mesh=new THREE.Mesh(g,m);
    mesh.name=b.name;
    group.add(mesh);
  }
  return group;
}
