import * as THREE from 'three';

export const view = [.398,.353,1];

// 나무고사리 | A tree fern with a skirt of old stipe bases, arching
// bipinnate fronds and two croziers unfurling above the central crown.
export function createProp() {
  const plant=new THREE.Group();
  plant.name='나무고사리';
  const {sin,cos,PI,abs,min,max,pow}=Math,T=2*PI;
  const V=(...a)=>new THREE.Vector3(...a),C=c=>new THREE.Color(c);
  const up=V(0,1,0),radial=a=>V(cos(a),0,sin(a));
  const mix=(a,b,t)=>a+(b-a)*t;
  const lerp=(a,b,t)=>a.clone().lerp(b,t);
  const sat=t=>min(1,max(0,t));
  const seq=n=>Array.from({length:n+1},(_,i)=>i/n);
  let seed=189751;
  const sample=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const jitter=()=>2*sample()-1;
  const batch=(name,r)=>({name,r,p:[],color:[],uv:[],index:[],wind:[]});
  const bark=batch('Tree fern | fibrous cinnamon trunk',.93);
  const stems=batch('Tree fern | ochre stipes and green rachises',.69);
  const fronds=batch('Tree fern | jade and lime pinnules',.714);
  const shoots=batch('Tree fern | bronze down and tender croziers',.76);
  function vertex(m,p,c,wind,u,v) {
    m.p.push(p.x,p.y,p.z);m.color.push(c.r,c.g,c.b);
    m.uv.push(u,v);m.wind.push(sat(wind));
    return m.p.length/3-1;
  }
  function patch(m,U,W,fn,flip=false) {
    for(let j=0;j<W.length;j++)for(let i=0;i<U.length;i++){
      const [p,c,w]=fn(U[i],W[j],i,j);
      const d=vertex(m,p,c,w,U[i],W[j]),a=d-U.length-1;
      if(i===0||j===0)continue;
      if(flip)m.index.push(a,d-1,a+1,a+1,d-1,d);
      else m.index.push(a,a+1,d-1,a+1,d,d-1);
    }
  }
  function tube(m,curve,n,s,rad,col,wind,first) {
    let last=first;
    const frames=seq(n).map(t=>{
      const a=curve.getTangent(t);
      last=last.clone().addScaledVector(a,-a.dot(last)).normalize();
      return [curve.getPoint(t),last,a.clone().cross(last)];
    });
    patch(m,seq(s),seq(n),(u,t,i,j)=>{
      const [p,b,c]=frames[j],ang=u*T,r=rad(t,u);
      return [p.clone().addScaledVector(b,r*cos(ang)).addScaledVector(c,r*sin(ang)),col(t,ang),wind(t)];
    });
  }

  // The dark trunk consists of roots and persistent leaf bases. Alternating
  // grooves run continuously into the buttressed foot, without a ground disc.
  function spine(t) {return V(.083*sin(t*5.18),2.36*t,.069*sin(t*6.47)+.118*t);}
  const girth=t=>.168+.197*pow(1-t,9)+.072*pow(t,4)+.021*sin(t*7.4);
  const sway=t=>.047*t*t;
  const rootHues=[0x312022,0x593020,0x743c21,0x7b4a27,0x915b31];
  const theight=[0,.027,.104,.218,.36,.521,.698,.836,.93,1];
  patch(bark,seq(32),theight,(u,t,i,j)=>{
    const a=T*u+.139*sin(5*t+.51)+.028*sin(9*t+21*u);
    const rib=cos(16*T*u),flute=sin(a*7+.23*sin(t*PI));
    const r=girth(t)*(1+.081*rib+.067*sin(a*3.017)+.021*cos(a*12+t*5)+.095*(1-t)*flute);
    let col=C(rootHues[(i*13%32+5)%5]).lerp(C(0x583222),.44)
      .multiplyScalar((.724+.413*rib+.097*flute)*(.72+.58*sin(t*PI)));
    if(t<.33)col.lerp(C(0x4d5523),sat((.36-t)*2.6+flute*.17));
    return [spine(t).addScaledVector(radial(a),r),col,sway(t)];
  },true);
  for(let k=0;k<9;k++){
    const a=k*T/9+.12*jitter(),b=radial(a),s=radial(a+PI/2);
    const top=.17+.19*sample(),size=.125+.069*sample(),bend=.062*jitter();
    patch(bark,seq(5),[0,.129,.382,.73,1],(u,v)=>{
      const t=top*v,w=size*(1-.58*v);
      const p=spine(t).addScaledVector(b,girth(t)+(.077+.136*sin(u*PI))*pow(1-v,2.6)-.067+.038*sin(u*PI))
        .addScaledVector(s,(2*u-1)*w+bend*sin(PI*v));
      return [p,C(0x754223).lerp(C(0x526129),.28+.31*(1-v))
        .multiplyScalar(.4+.457*sin(PI*u)+.099*cos(5*u*PI)),sway(t)];
    });
  }
  // Each old stipe is individually chamfered, leaving a paler broken end.
  for(let i=0;i<49;i++){
    const t=.346+.643*i/48,a=i*2.39996323+.074*jitter();
    const b=radial(a),s=radial(a+PI/2);
    const size=.062+.039*t+.014*jitter(),r=girth(t);
    const rise=.073+.079*t+.025*jitter(),reach=.025+.071*t*t+.017*jitter();
    const tint=C(0x733821).lerp(C(0xb97230),sample()*.726);
    const base=spine(t).addScaledVector(b,r-.028);
    patch(bark,[0,.389,.611,1],[0,.62,.817,1],(u,v,x,y)=>{
      const w=[.042,.969,.797,.176][y];
      const p=base.clone().addScaledVector(b,reach*[.09,.978,.89,.068][y]+.051*sin(PI*u)*w)
        .addScaledVector(up,rise*[-1.183,.099,.522,.744][y]-.066*abs(u-.5))
        .addScaledVector(s,size*w*(u*2-1));
      const c=tint.clone().multiplyScalar([.18,.637,1.144,.39][y]*(.432+.608*sin(PI*u)));
      return [p,c,sway(t)];
    });
  }
  const crown=spine(1);
  patch(bark,seq(16),[0,.61,1],(u,t)=>{
    const p=crown.clone().addScaledVector(up,-.095+.128*t)
      .addScaledVector(radial(T*u),.237*(1-.995*t*t));
    return [p,C(0x693921).multiplyScalar(1-.4*t),.047];
  },true);

  // Each frond carries two staggered rows of pinnae. The midrib of a pinna
  // is shared by all its scalloped pinnules. Only the little cuts between
  // them need extra geometry, so the foliage remains legible from below.
  const greens=[0x175238,0x1f633b,0x287349,0x3b7937,0x448d34,0x5f9729];
  function fern(tier,k,count,phase) {
    const angle=phase+T*k/count+.118*jitter()-(tier===2&&k===1?.648:0),d=radial(angle),b=radial(angle+PI/2);
    const length=[2.272,2.036,1.294][tier]*(1+.082*jitter());
    const lift=[1.015,1.361,1.574][tier]+.128*jitter();
    const drop=[-.36,.556,1.19][tier]+.284*jitter();
    const bias=.292*jitter(),roll=.365*jitter(),cup=.092*jitter();
    const origin=crown.clone().addScaledVector(up,-.147+.072*tier);
    const f=(r,y,s)=>origin.clone().addScaledVector(d,r).addScaledVector(up,y).addScaledVector(b,s);
    const curve=new THREE.CubicBezierCurve3(f(.157-.035*tier,0,0),
      f(length*.213,lift*.818,bias*.589),f(length*.792,lift*1.27,bias*.181),
      f(length,drop,bias));
    const stemWeight=t=>.047+.942*pow(t,1.51);
    const heel=C(0x87502b).lerp(C(0xbb752e),sample()*.783);
    const stemTip=C(0xacbe4b);
    tube(stems,curve,13,4,t=>.003+.0301*pow(1-t,1.236),
      (t,a)=>heel.clone().lerp(stemTip,sat(t*1.31)).multiplyScalar(.741+.19*sin(a)),stemWeight,b);

    const pairs=[12,11,9][tier];
    const baseTone=C(greens[tier*2+(k%2)]).multiplyScalar(.856+.198*sample());
    const highlight=C([0x619034,0x8db535,0xafc738][tier]);
    const shade=C([0x09332e,0x104634,0x23652e][tier]);
    const baseWidth=[.604,.55,.403][tier]*(1+.083*jitter());
    const gap=.811/(pairs+.68);
    const sideAt=(t,axis)=>b.clone().addScaledVector(axis,-axis.dot(b)).normalize()
      .applyAxisAngle(axis,roll*sin(PI*t)+.146*sin(7.01*t+angle));
    for(let i=0;i<pairs;i++)for(const sign of [-1,1]){
      const t=.166+gap*(i+(sign>0?.44:0)+.035*jitter());
      const q=(t-.16)/.844,mask=pow(max(.001,sin(PI*(.086+.914*q))),.578)*(1-.381*q);
      const mid=curve.getPoint(t),axis=curve.getTangent(t),side=sideAt(t,axis),n=side.clone().cross(axis);
      const span=baseWidth*mask*(1+.089*jitter()),rise=.151+cup+.101*jitter();
      const back=.241+.278*q+.081*jitter();
      const half=curve.getPoint(t+gap*.491).distanceTo(mid)*1.039*pow(mask,.257);
      const tint=baseTone.clone().multiplyScalar(.905+.155*sample()).lerp(highlight,q*q*.377);
      const knots=2+Math.round(4.147*mask);
      const rootWind=stemWeight(t);
      const point=(s,w,ridge=0)=>{
        const perp=span*(rise*sin(PI*s)-.189*s*s+.031*sin(s*5.693)*sign);
        const p=mid.clone().addScaledVector(side,span*sign*s)
          .addScaledVector(n,perp-.136*abs(w)+ridge)
          .addScaledVector(axis,span*(back*s+.075*s*s)+w);
        p.y-=.13*span*s*s;
        return p;
      };
      const leafVertex=(s,w,h,tone)=>{
        const wght=rootWind+(1-rootWind)*(.224*s+.242*s*s+.052*abs(w)/half);
        return vertex(fronds,point(s,w,h),tone,wght,.5+.39*w/half,s);
      };
      const width=s=>half*pow(max(.004,sin(PI*(.121+.879*sat(s)))),.661)*(1-.194*s);
      const rib=[];
      for(const s of seq(knots)){
        const tone=tint.clone().lerp(highlight,.209+.471*s).multiplyScalar(.617+.406*s);
        rib.push(leafVertex(s,0,.0071*sin(s*PI),tone));
      }
      for(const direction of [1,-1]){
        let notch=leafVertex(0,direction*.004,-.001,shade);
        for(let h=0;h<knots;h++){
          const start=h/knots,end=(h+1)/knots,wp=width(start+.522/knots);
          const v1=start+.153/knots,v2=start+(.956+.082*jitter())/knots;
          const strength=1+.117*jitter();
          const dark=shade.clone().lerp(tint,.365+.504*start);
          const edge=tint.clone().lerp(highlight,.084+.38*v2).multiplyScalar(strength);
          const p=rib[h],q0=rib[h+1];
          const a=leafVertex(v1,direction*wp*.651,.0019,dark);
          const ids=[p,notch,a];
          if(h===knots-1) ids.push(p,a,q0);
          else {
            const c=leafVertex(v2,direction*wp*strength*(1-.164*start),-.004,edge);
            const next=leafVertex(end,direction*width(end)*.19,.0015,tint);
            ids.push(p,a,c,p,c,q0,c,next,q0);
            notch=next;
          }
          if(direction!==sign)ids.reverse();
          fronds.index.push(...ids);
        }
      }
    }
    // The soft terminal leaflet bridges the two tapering rows.
    patch(fronds,[0,.5,1],seq(10),(u,v,i,j)=>{
      const t=.914+.086*v,axis=curve.getTangent(t),s=sideAt(t,axis);
      const width=.002+.069*pow(sin(PI*v),.76)*(j%2?.911:.421)*(1-.448*v);
      const p=curve.getPoint(t).addScaledVector(s,(u*2-1)*width);
      return [p,baseTone.clone().lerp(highlight,.52*v+.254*sin(u*PI)),stemWeight(t)];
    });
  }
  [[6,.489],[4,.212],[3,1.921]].forEach(([count,phase],tier)=>{
    for(let k=0;k<count;k++)fern(tier,k,count,phase);
  });

  // Copper-coloured scales clothe two unfurling, tightly rolled croziers.
  function crozier(angle,r,height,hand) {
    const horizontal=radial(angle).multiplyScalar(hand),across=radial(angle+PI/2);
    const ctr=crown.clone().addScaledVector(horizontal,.117).addScaledVector(up,height);
    const path=[crown.clone().addScaledVector(horizontal,.069),
      crown.clone().addScaledVector(up,height*.357).addScaledVector(horizontal,.188),
      ctr.clone().addScaledVector(up,-height*.24).addScaledVector(horizontal,r*.943)];
    for(const t of seq(24)){
      const a=t*PI*3.144,radius=r*(1-.896*t);
      path.push(ctr.clone().addScaledVector(horizontal,cos(a)*radius)
        .addScaledVector(up,sin(a)*radius).addScaledVector(across,.041*t));
    }
    const curve=new THREE.CatmullRomCurve3(path);
    const weight=t=>.047+.77*pow(t,.614);
    const radius=t=>.014+.024*pow(1-t,.581);
    tube(shoots,curve,36,6,radius,(t,a)=>
      C(0xad6430).lerp(C(0xacc43a),t).multiplyScalar(.925+.127*sin(a*3)),weight,across);
    for(let k=0;k<15;k++) {
      const t=.071+k*.0287,d=curve.getTangent(t),p=curve.getPoint(t);
      const b=d.clone().cross(across).multiplyScalar(hand),s=k%2?1:-1;
      const reach=.069+.047*sample();
      patch(shoots,[0,.5,1],[0,.32,.69,1],(u,v)=>{
        const pos=p.clone().addScaledVector(b,.008+.049*sin(PI*v*.679))
          .addScaledVector(d,reach*(v-.34))
          .addScaledVector(across,(2*u-1)*.029*sin(PI*v)+s*.024*v);
        return [pos,C(0x894327).lerp(C(0xd9a343),v*.675+t*.46),weight(t)];
      });
    }
  }
  crozier(-.36,.212,1.528,-1);
  crozier(-.841,.157,1.235,1);

  for(const m of [bark,stems,fronds,shoots]) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(m.p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(m.color,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(m.uv,2));
    g.setAttribute('windWeight',new THREE.Float32BufferAttribute(m.wind,1));
    g.setIndex(m.index);
    g.computeVertexNormals();
    const mat=new THREE.MeshStandardMaterial({name:m.name,roughness:m.r,vertexColors:true,side:THREE.DoubleSide});
    const mesh=new THREE.Mesh(g,mat);
    mesh.name=m.name;
    plant.add(mesh);
  }
  return plant;
}
